import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function noiseTex(w, h, fn, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); return t;
}

const CREAM = '#e9e2d3', NAVY = '#16213f', GOLD = '#b48a4a';

function labelTexture(facts) {
  const W = 2048, H = 900, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  const ctr = (t, x, y, f, col, ls = 0) => { g.font = f; g.fillStyle = col; g.textAlign = 'center'; g.letterSpacing = ls + 'px'; g.fillText(t, x, y); };
  const left = (t, x, y, f, col) => { g.font = f; g.fillStyle = col; g.textAlign = 'left'; g.letterSpacing = '0px'; g.fillText(t, x, y); };
  const F = 'Helvetica, Arial, sans-serif';
  // panel 0: front (0-512)
  let cx = 256;
  ctr('NEXTYOU', cx, 150, `300 46px ${F}`, NAVY, 14);
  ctr('PERFORMANCE WELLNESS', cx, 190, `300 18px ${F}`, NAVY, 5);
  ctr('CIRCADEN', cx, 300, `500 74px ${F}`, GOLD, 8);
  g.fillStyle = NAVY; g.beginPath(); g.roundRect(60, 335, 392, 44, 22); g.fill();
  ctr('SLEEP ARCHITECTURE & RECOVERY FORMULA', cx, 364, `500 14px ${F}`, '#fff', 1);
  [['Magnesium Bisglycinate', 'Muscle & Nervous System Support*'], ['L-Theanine', 'Relaxation & Calm*'], ['Melatonin', 'Sleep Support*']].forEach(([a, b], i) => {
    const y = 450 + i * 90;
    g.strokeStyle = NAVY; g.lineWidth = 2; g.beginPath(); g.arc(92, y - 10, 20, 0, 7); g.stroke();
    left(a, 130, y - 8, `600 22px ${F}`, NAVY); left(b, 130, y + 20, `400 16px ${F}`, '#444');
  });
  // panel 1: side (512-1024)
  cx = 768;
  ctr('CIRCADEN', cx, 150, `500 40px ${F}`, GOLD, 6);
  ctr('Nightly formula', cx, 200, `300 20px ${F}`, NAVY, 3);
  ['Magnesium', 'L-Theanine', 'Melatonin'].forEach((t, i) => {
    g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.arc(768, 300 + i * 120, 8, 0, 7); g.stroke();
    ctr(t, cx, 350 + i * 120 - 20, `400 22px ${F}`, NAVY, 2);
  });
  // panel 2: back, Supplement Facts (1024-1536)
  const x0 = 1024 + 56, x1 = 1536 - 56;
  g.fillStyle = '#fff'; g.fillRect(x0 - 12, 70, x1 - x0 + 24, 560);
  g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeRect(x0 - 12, 70, x1 - x0 + 24, 560);
  left('Supplement Facts', x0, 120, `800 34px ${F}`, '#000');
  left('Serving size: 2 capsules', x0, 160, `600 18px ${F}`, '#000');
  g.fillRect(x0, 176, x1 - x0, 8);
  left('Amount per serving', x0, 212, `700 14px ${F}`, '#000');
  facts.forEach(([n, a, s], i) => {
    const y = 260 + i * 100;
    left(n, x0, y, `700 20px ${F}`, '#000');
    g.textAlign = 'right'; g.font = `700 20px ${F}`; g.fillText(a, x1, y);
    if (s) left('(elemental Magnesium 110 mg)'.replace(/.*/, s.startsWith('elemental') ? `providing ${s}` : s), x0 + 14, y + 28, `400 15px ${F}`, '#000');
    g.fillStyle = '#000'; g.fillRect(x0, y + 44, x1 - x0, 1.5);
  });
  left('[Directions, warnings and other label text', x0, 580, `400 13px ${F}`, '#555');
  left(' pending final approved label]', x0, 598, `400 13px ${F}`, '#555');
  // panel 3: side 2 (1536-2048)
  cx = 1792;
  ctr('FOOD SUPPLEMENT', cx, 260, `600 26px ${F}`, NAVY, 4);
  ctr('NIGHTLY FORMULA', cx, 305, `400 18px ${F}`, NAVY, 4);
  ctr('[Batch, expiry and manufacturer', cx, 460, `400 14px ${F}`, '#666');
  ctr('details pending]', cx, 482, `400 14px ${F}`, '#666');
  // bottom band
  g.fillStyle = NAVY; g.fillRect(0, H - 120, W, 120);
  for (let k = 0; k < 4; k++) ctr('FOOD SUPPLEMENT   |   NIGHTLY FORMULA', 256 + k * 512, H - 52, `500 17px ${F}`, '#fff', 3);
  const id = g.getImageData(0, 0, W, H), dd = id.data;
  for (let i = 0; i < dd.length; i += 4) { const n = (Math.random() - .5) * 7; dd[i] += n; dd[i + 1] += n; dd[i + 2] += n; }
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function Bottle3DInner({ facts, auto = true, className = '' }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(r.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 1.1, 11.2); cam.lookAt(0, -0.1, 0);
    const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x333344, 0.5));
    const grain = noiseTex(256, 256, (g, w, h) => { for (let i = 0; i < 9000; i++) { const v = 100 + Math.random() * 60; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } }, [6, 6]);
    const ribs = noiseTex(256, 8, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#202020'); gr.addColorStop(.5, '#f0f0f0'); gr.addColorStop(1, '#202020'); g.fillStyle = gr; g.fillRect(x, 0, 8, h); } }, [6, 1]);
    const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(3, 4, 6); scene.add(key);
    const rim = new THREE.DirectionalLight(0xb9c6ff, 1.0); rim.position.set(-4, 2, -3); scene.add(rim);
    const grp = new THREE.Group(); scene.add(grp);
    const R = 0.92;
    const tex = labelTexture(facts);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 2.9, 96, 1, true), new THREE.MeshPhysicalMaterial({ map: tex, roughness: .4, clearcoat: .3, clearcoatRoughness: .45, bumpMap: tex, bumpScale: .9 }));
    body.position.y = -0.25; grp.add(body);
    const cream = new THREE.MeshPhysicalMaterial({ color: CREAM, roughness: .38, clearcoat: .35, clearcoatRoughness: .4, bumpMap: grain, bumpScale: .25 });
    const bp = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; bp.push(new THREE.Vector2(Math.max(.001, Math.sin(t) * R), -1.7 + (1 - Math.cos(t)) * .3)); }
    const base = new THREE.Mesh(new THREE.LatheGeometry(bp, 96), cream); grp.add(base);
    const sp = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI / 2; sp.push(new THREE.Vector2(.5 + (R - .5) * Math.cos(t), 1.2 + .7 * Math.sin(t))); }
    const shoulder = new THREE.Mesh(new THREE.LatheGeometry(sp, 96), cream); shoulder.material.side = THREE.DoubleSide; grp.add(shoulder);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .3, 64), cream); neck.position.y = 2.05; grp.add(neck);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .66, 96), new THREE.MeshPhysicalMaterial({ color: NAVY, roughness: .5, bumpMap: ribs, bumpScale: 1.2, clearcoat: .15 })); cap.position.y = 2.45; grp.add(cap);
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .5, 96, 1, true), new THREE.MeshStandardMaterial({ color: '#0f1830', roughness: .8, wireframe: false })); ridge.position.y = 2.3; ridge.visible = false; grp.add(ridge);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(.5, .03, 12, 64), new THREE.MeshPhysicalMaterial({ color: '#d8cfbd', roughness: .4 })); lip.rotation.x = Math.PI / 2; lip.position.y = 1.92; grp.add(lip);
    const sc = document.createElement('canvas'); sc.width = sc.height = 256; const sg = sc.getContext('2d'); const gr = sg.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 256, 256);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.3; scene.add(shadow);
    grp.position.y = -0.58; grp.scale.setScalar(1);
    let rot = -0.2, vel = 0, drag = false, lx = 0, hover = false, raf;
    const size = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(el);
    const dn = e => { drag = true; lx = e.clientX; el.setPointerCapture(e.pointerId); };
    const mv = e => { if (drag) { vel = (e.clientX - lx) * .01; rot += vel; lx = e.clientX; } };
    const up = () => { drag = false; };
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
    el.addEventListener('pointerenter', () => hover = true); el.addEventListener('pointerleave', () => hover = false);
    const q = new URLSearchParams(location.search).get('rot');
    if (q) rot = Number(q);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = () => { if (!drag && !q && !reduce && (auto || hover)) rot += 0.008; grp.rotation.y = rot - 0.74; r.render(scene, cam); raf = requestAnimationFrame(loop); };
    loop();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); r.dispose(); el.innerHTML = ''; };
  }, []);
  return <div ref={ref} className={'nx-b3d ' + className} role="img" aria-label="Rotatable 3D Circaden bottle. Drag or swipe to turn." />;
}

// Start the WebGL scene only when the bottle is near the viewport, so the page above it is not blocked by scene setup.
export default function Bottle3D(props) {
  const hold = useRef();
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (on) return;
    const el = hold.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setOn(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setOn(true); io.disconnect(); } }, { rootMargin: '300px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [on]);
  if (on) return <Bottle3DInner {...props} />;
  return <div ref={hold} className={'nx-b3d ' + (props.className || '')} role="img" aria-label="Rotatable 3D Circaden bottle. Drag or swipe to turn." />;
}
