// scripts/obj-to-glb.mjs
// Turn an EasyEDA 3D OBJ export into a compact components.glb for the PCB viewer.
// The bare board (material mtl1) is dropped: the viewer draws the board itself from
// the Gerber artwork, and the components are placed on it in the same mm frame as
// board.json (written by render-pcb.mjs, which must run first).
//
// Usage: node scripts/obj-to-glb.mjs <obj.zip> <out-dir>
// e.g.   node scripts/obj-to-glb.mjs "3D model/OBJ_....zip" public/pcb/esp32-f450-fc
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { dedup, meshopt, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';

const [zip, outDir] = process.argv.slice(2);
if (!zip || !outDir) {
  console.error('usage: node scripts/obj-to-glb.mjs <obj.zip> <out-dir>');
  process.exit(1);
}
const BOARD_MTL = 'mtl1';
const board = JSON.parse(fs.readFileSync(path.join(outDir, 'board.json'), 'utf8'));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'obj-'));
execFileSync('unzip', ['-oq', zip, '-d', tmp]);
const objFile = fs.readdirSync(tmp).find((f) => /\.obj$/i.test(f));
const mtlFile = fs.readdirSync(tmp).find((f) => /\.mtl$/i.test(f));
const lines = fs.readFileSync(path.join(tmp, objFile), 'utf8').split('\n');

// Materials: diffuse colour + a rough metalness guess from the specular term.
const mats = {};
let cur;
for (const l of fs.readFileSync(path.join(tmp, mtlFile), 'utf8').split('\n')) {
  const p = l.trim().split(/\s+/);
  if (p[0] === 'newmtl') mats[(cur = p[1])] = { kd: [0.6, 0.6, 0.6], ks: 0 };
  else if (p[0] === 'Kd') mats[cur].kd = p.slice(1, 4).map(Number);
  else if (p[0] === 'Ks') mats[cur].ks = Math.max(...p.slice(1, 4).map(Number));
}

const v = [];
const vn = [];
const groups = new Map(); // material -> { pos, nrm }
let mtl = null;
for (const l of lines) {
  if (l.startsWith('v ')) v.push(l.slice(2).trim().split(/\s+/).map(Number));
  else if (l.startsWith('vn ')) vn.push(l.slice(3).trim().split(/\s+/).map(Number));
  else if (l.startsWith('usemtl ')) mtl = l.slice(7).trim();
  else if (l.startsWith('f ') && mtl !== BOARD_MTL) {
    const idx = l.slice(2).trim().split(/\s+/).map((t) => t.split('/'));
    if (!groups.has(mtl)) groups.set(mtl, { pos: [], nrm: [] });
    const g = groups.get(mtl);
    for (let i = 1; i + 1 < idx.length; i += 1) {
      for (const [a, , n] of [idx[0], idx[i], idx[i + 1]]) {
        g.pos.push(...v[Number(a) - 1]);
        g.nrm.push(...(n ? vn[Number(n) - 1] : [0, 0, 1]));
      }
    }
  }
}

// Board-relative frame: the bare board's footprint maps onto the Gerber outline's extent,
// its top face (OBJ z = top) onto the viewer's board top (+thickness/2).
let minX = Infinity, maxX = -Infinity, maxY = -Infinity, zTop = -Infinity, zBot = Infinity;
{
  let m = null;
  let vi = 0;
  for (const l of lines) {
    if (l.startsWith('usemtl ')) m = l.slice(7).trim();
    else if (l.startsWith('v ')) {
      if (m === BOARD_MTL) {
        const [x, y, z] = v[vi];
        minX = Math.min(minX, x); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
        zTop = Math.max(zTop, z); zBot = Math.min(zBot, z);
      }
      vi += 1;
    }
  }
}
const ox = board.outline.map((p) => p[0]);
const oy = board.outline.map((p) => p[1]);
const gMinX = Math.min(...ox);
const gMaxY = Math.max(...oy);
const s = (Math.max(...ox) - gMinX) / (maxX - minX); // mm per OBJ unit
const half = board.thickness / 2;
const mapZ = (z) => {
  if (z >= zTop) return half + (z - zTop) * s;
  if (z <= zBot) return -half + (z - zBot) * s;
  return -half + ((z - zBot) / (zTop - zBot)) * board.thickness;
};

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene();
for (const [name, g] of groups) {
  const pos = new Float32Array(g.pos.length);
  for (let i = 0; i < g.pos.length; i += 3) {
    pos[i] = gMinX + (g.pos[i] - minX) * s;
    pos[i + 1] = gMaxY + (g.pos[i + 1] - maxY) * s;
    pos[i + 2] = mapZ(g.pos[i + 2]);
  }
  const m = mats[name] ?? { kd: [0.6, 0.6, 0.6], ks: 0 };
  const material = doc
    .createMaterial(name)
    .setBaseColorFactor([...m.kd, 1])
    .setMetallicFactor(m.ks > 0.3 ? 0.7 : 0.05)
    .setRoughnessFactor(m.ks > 0.3 ? 0.35 : 0.6);
  const prim = doc
    .createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(pos).setBuffer(buffer))
    .setAttribute(
      'NORMAL',
      doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.nrm)).setBuffer(buffer),
    )
    .setMaterial(material);
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
}

doc.createExtension(KHRMeshQuantization);
doc.createExtension(EXTMeshoptCompression).setRequired(true);
await MeshoptEncoder.ready;
await doc.transform(weld(), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
const out = path.join(outDir, 'components.glb');
await new NodeIO()
  .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
  .write(out, doc);
fs.rmSync(tmp, { recursive: true, force: true });

board.components = 'components.glb';
fs.writeFileSync(path.join(outDir, 'board.json'), JSON.stringify(board));
console.log(
  `${groups.size} materials -> ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB, scale ${s.toFixed(4)} mm/unit)`,
);
