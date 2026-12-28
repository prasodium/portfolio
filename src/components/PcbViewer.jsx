// src/components/PcbViewer.jsx
// Auto-rotating, drag-to-spin 3D PCB built from Gerber renders.
// Expects <src>/board.json, <src>/top.svg and <src>/bottom.svg (see scripts/render-pcb.mjs),
// plus an optional components GLB named in board.json (see scripts/obj-to-glb.mjs).
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const loadComponents = (url) => {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  return loader.loadAsync(url).then((gltf) => gltf.scene);
};

const TEXTURE_WIDTH = 2048;

// Rasterise an SVG into a crisp canvas texture (Image alone would use the SVG's tiny mm size).
const loadSvgTexture = async (url, aspect, maxAnisotropy) => {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_WIDTH;
  canvas.height = Math.round(TEXTURE_WIDTH * aspect);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
};

// Board-face geometry whose UVs map the outline (in Gerber mm) onto the rendered artwork.
const faceGeometry = (shape, [vx, vy, vw, vh], mirror) => {
  const geo = new THREE.ShapeGeometry(shape, 24);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i += 1) {
    const u = (pos.getX(i) - vx) / vw;
    uv.setXY(i, mirror ? 1 - u : u, (pos.getY(i) - vy) / vh);
  }
  return geo;
};

const PcbViewer = ({ src, label }) => {
  const mountRef = useRef(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 1, 2000);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(60, 140, 90);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x64ffda, 0.9);
    rim.position.set(-90, -40, -120);
    scene.add(rim);
    const under = new THREE.DirectionalLight(0xffffff, 1.6); // so the bottom side isn't dark
    under.position.set(40, -140, -60);
    scene.add(under);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false; // keep page scrolling working over the canvas
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2.4;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    let disposed = false;
    const disposables = [];

    (async () => {
      const board = await fetch(`${src}/board.json`).then((r) => r.json());
      const [vx, vy, vw, vh] = board.viewBox;
      const aniso = renderer.capabilities.getMaxAnisotropy();
      const [topTex, bottomTex, parts] = await Promise.all([
        loadSvgTexture(`${src}/top.svg`, vh / vw, aniso),
        loadSvgTexture(`${src}/bottom.svg`, vh / vw, aniso),
        board.components ? loadComponents(`${src}/${board.components}`).catch(() => null) : null,
      ]);
      if (disposed) return;

      const toPts = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
      const shape = new THREE.Shape(toPts(board.outline));
      (board.holes ?? []).forEach((h) => shape.holes.push(new THREE.Path(toPts(h))));
      const t = board.thickness;

      const faceMat = (map) =>
        new THREE.MeshStandardMaterial({
          map,
          alphaTest: 0.5, // drill holes and the area outside the outline are transparent
          side: THREE.DoubleSide,
          roughness: 0.42,
          metalness: 0.08,
        });
      const top = new THREE.Mesh(faceGeometry(shape, board.viewBox, false), faceMat(topTex));
      top.position.z = t / 2 + 0.01;
      const bottom = new THREE.Mesh(faceGeometry(shape, board.viewBox, true), faceMat(bottomTex));
      bottom.position.z = -t / 2 - 0.01;

      // Board edge: extrude the outline and show only its sides (FR4 colour).
      const edgeGeo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 24 });
      edgeGeo.translate(0, 0, -t / 2);
      const edge = new THREE.Mesh(edgeGeo, [
        new THREE.MeshBasicMaterial({ visible: false }),
        new THREE.MeshStandardMaterial({ color: 0x7a6a3a, roughness: 0.8 }),
      ]);

      const pcb = new THREE.Group();
      pcb.add(top, bottom, edge);
      if (parts) pcb.add(parts); // already in the board's mm frame
      // Centre the board and lay it flat (Gerber +Y becomes "away from the viewer").
      pcb.position.set(-(vx + vw / 2), -(vy + vh / 2), 0);
      const holder = new THREE.Group();
      holder.add(pcb);
      holder.rotation.x = -Math.PI / 2;
      scene.add(holder);
      disposables.push(topTex, bottomTex);

      // Fit the whole board, plus any parts that overhang it (e.g. wheels), in view from a
      // 3/4 angle, whatever the card's aspect ratio.
      const box = new THREE.Box3().setFromObject(holder);
      const ext = box.getSize(new THREE.Vector3());
      const size = Math.max(Math.hypot(vw, vh, t), Math.hypot(ext.x, ext.y, ext.z));
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const dist = (size / 2 / Math.tan(fov / 2)) * Math.max(1, 1.05 / camera.aspect);
      camera.position.copy(new THREE.Vector3(0.35, 0.8, 0.75).normalize().multiplyScalar(dist));
      controls.target.set(0, 0, 0);
      controls.update();
      setStatus('ready');
    })().catch(() => !disposed && setStatus('error'));

    // Only render while the canvas is on screen.
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(mount);
    renderer.setAnimationLoop(() => {
      if (!visible) return;
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      disposed = true;
      io.disconnect();
      ro.disconnect();
      renderer.setAnimationLoop(null);
      controls.dispose();
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          [].concat(o.material).forEach((m) => m.dispose());
        }
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, [src]);

  return (
    <div className="pcb-viewer" ref={mountRef} role="img" aria-label={label}>
      {status !== 'ready' && (
        <span className="pcb-viewer-status">
          {status === 'loading' ? 'loading 3D board…' : '3D board unavailable'}
        </span>
      )}
      {status === 'ready' && <span className="pcb-viewer-hint">drag to rotate</span>}
    </div>
  );
};

export default PcbViewer;
