// scripts/render-pcb.mjs
// Render a Gerber ZIP (as exported by EasyEDA) into what the 3D PCB viewer needs:
//   <out>/top.svg, <out>/bottom.svg  board artwork from pcb-stackup
//   <out>/board.json                 viewBox + board outline polygon (mm)
//
// Usage: node scripts/render-pcb.mjs <gerber.zip> <out-dir> [mask-color]
// e.g.   node scripts/render-pcb.mjs "3D model/Gerber_....zip" public/pcb/micromouse
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import pcbStackup from 'pcb-stackup';

const [zip, outDir, mask = 'rgba(0, 66, 20, 0.88)'] = process.argv.slice(2);
if (!zip || !outDir) {
  console.error('usage: node scripts/render-pcb.mjs <gerber.zip> <out-dir> [mask-color]');
  process.exit(1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gerber-'));
execFileSync('unzip', ['-oq', zip, '-d', tmp]);
const files = fs
  .readdirSync(tmp)
  .filter((f) => /\.(g[a-z0-9]{2}|drl|xln)$/i.test(f) && !/\.gdl$/i.test(f)); // skip document layer

const layers = files.map((filename) => ({
  filename,
  gerber: fs.readFileSync(path.join(tmp, filename), 'utf8'),
}));

const stackup = await pcbStackup(layers, {
  outlineGapFill: 0.05,
  color: {
    fr4: '#5c4a1e',
    cu: '#c8a14b',
    cf: '#d9b45a', // exposed copper finish (pads)
    sm: mask,
    ss: '#f4f4f4',
    sp: 'rgba(0,0,0,0)', // hide paste, pads look like real ENIG/HASL instead
    out: '#000000',
  },
});

// Board outline in mm, straight from the outline layer (EasyEDA uses G01 segments).
// Each D02 move starts a new closed loop: the largest is the board edge, the rest
// are cut-outs (mounting slots etc.).
const outlineFile = files.find((f) => /\.gko$/i.test(f));
const loops = [];
if (outlineFile) {
  const src = fs.readFileSync(path.join(tmp, outlineFile), 'utf8');
  const fmt = src.match(/%FSLAX(\d)(\d)Y\d\d\*%/);
  const scale = 10 ** Number(fmt ? fmt[2] : 5);
  let x = 0;
  let y = 0;
  for (const m of src.matchAll(/(?:X(-?\d+))?(?:Y(-?\d+))?D0([12])\*/g)) {
    if (m[1] !== undefined) x = Number(m[1]) / scale;
    if (m[2] !== undefined) y = Number(m[2]) / scale;
    if (m[3] === '2' || !loops.length) loops.push([]);
    const pts = loops[loops.length - 1];
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(last[0] - x, last[1] - y) > 1e-4) pts.push([x, y]);
  }
}
const area = (p) =>
  Math.abs(p.reduce((a, [x1, y1], i) => {
    const [x2, y2] = p[(i + 1) % p.length];
    return a + x1 * y2 - x2 * y1;
  }, 0)) / 2;
const sorted = loops.filter((p) => p.length > 2).sort((a, b) => area(b) - area(a));
const [pts = [], ...holes] = sorted;

// The viewer works in mm (board thickness is 1.6 mm), so convert inch exports.
const k = stackup.top.units === 'in' ? 25.4 : 1;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'top.svg'), stackup.top.svg);
fs.writeFileSync(path.join(outDir, 'bottom.svg'), stackup.bottom.svg);
fs.writeFileSync(
  path.join(outDir, 'board.json'),
  JSON.stringify({
    units: 'mm',
    // pcb-stackup viewBox is in 1/1000 of the units: [x, y, width, height]
    viewBox: stackup.top.viewBox.map((v) => (v / 1000) * k),
    thickness: 1.6,
    outline: pts.map(([px, py]) => [+(px * k).toFixed(4), +(py * k).toFixed(4)]),
    holes: holes.map((h) => h.map(([px, py]) => [+(px * k).toFixed(4), +(py * k).toFixed(4)])),
  }),
);
fs.rmSync(tmp, { recursive: true, force: true });

const kb = (f) => (fs.statSync(path.join(outDir, f)).size / 1024).toFixed(0);
console.log(
  `rendered ${layers.length} layers -> ${outDir} (top ${kb('top.svg')} KB, bottom ${kb('bottom.svg')} KB, ` +
    `${pts.length} outline points, ${holes.length} cut-outs, ${stackup.top.units})`,
);
