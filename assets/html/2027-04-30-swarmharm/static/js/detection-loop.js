import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ================= helpers ================= */
const V = THREE.Vector3;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const back = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const pop = (t, a, d = .45) => t < a ? 0 : back(clamp((t - a) / d));
const win = (t, a, b, f = .3) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const D = 8;            // seconds per loop cycle (all 4 scenes run simultaneously)
const INK = 0x201c17;

/* ================= renderers (one per station) ================= */
const loopEl = document.getElementById('dl-loop');
const compCell = document.getElementById('comp-3d-cell');
const cells = [...loopEl.querySelectorAll('.dl-cell')];
if (compCell) cells.push(compCell);
const renderers = [];
try {
  cells.forEach(cell => {
    const r = new THREE.WebGLRenderer({ canvas: cell.querySelector('canvas'), antialias: true, alpha: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setClearColor(0x000000, 0);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; renderers.push(r);
  });
} catch (e) { document.getElementById('dl-fallback').style.display = 'grid'; throw e; }
const cams = cells.map(() => new THREE.PerspectiveCamera(30, 1.6, 0.1, 120));

const scene = new THREE.Scene();

scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb7a684, 1.35));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(5, 11, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
sun.shadow.bias = -0.0006;
sun.shadow.radius = 5;
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.17, color: 0x3a2d18 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

/* ================= materials (hand-drawn look) ================= */
const grad = new THREE.DataTexture(new Uint8Array([105, 105, 105, 255, 182, 182, 182, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;

const STIP = (() => {
  const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const x = cv.getContext('2d'), r = rng(7);
  x.fillStyle = '#fff'; x.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(40,30,18,${0.05 + r() * 0.13})`; x.beginPath(); x.arc(r() * s, r() * s, 0.4 + r() * 1.1, 0, 7); x.fill(); }
  x.save(); x.beginPath(); x.rect(0, s * 0.6, s, s * 0.4); x.clip();
  x.strokeStyle = 'rgba(40,30,18,0.12)'; x.lineWidth = 1;
  for (let k = -s; k < s * 2; k += 4) { x.beginPath(); x.moveTo(k, s); x.lineTo(k + s * 0.55, s * 0.45); x.stroke(); }
  x.restore();
  x.strokeStyle = 'rgba(40,30,18,0.10)';
  for (let k = 0; k < s; k += 5) { x.beginPath(); x.moveTo(s - 26 + (k % 3), k); x.lineTo(s, k + 3); x.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
const matCache = {};
function toon(hex, unique = false) {
  if (!unique && matCache[hex]) return matCache[hex];
  const m = new THREE.MeshToonMaterial({ color: new THREE.Color(hex), map: STIP, gradientMap: grad });
  if (!unique) matCache[hex] = m;
  return m;
}
const sceneThemeUpdates = [];
function themedMaterial(material, darkColor) {
  const light = material.color.clone(), dark = new THREE.Color(darkColor);
  sceneThemeUpdates.push(isDark => material.color.copy(isDark ? dark : light));
  return material;
}
const platformRim = themedMaterial(toon('#ebe6db'), '#526377');
const platformTop = themedMaterial(new THREE.MeshBasicMaterial({ color: 0xf7f3ea }), '#354354');
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const inkFlat = new THREE.MeshBasicMaterial({ color: INK });
const whiteFlat = new THREE.MeshBasicMaterial({ color: 0xfbf8ef });

function outlined(geo, mat, t = 0.035, shadow = true) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = false; g.add(m);
  geo.computeBoundingBox();
  const s = new V(), c = new V(); geo.boundingBox.getSize(s); geo.boundingBox.getCenter(c);
  const o = new THREE.Mesh(geo, inkMat);
  const f = (d) => d > 1e-4 ? (d + 2 * t) / d : 1;
  o.scale.set(f(s.x), f(s.y), f(s.z));
  o.position.set(c.x * (1 - o.scale.x), c.y * (1 - o.scale.y), c.z * (1 - o.scale.z));
  g.add(o); g.userData.main = m; g.userData.outline = o;
  return g;
}
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }

/* ================= the SwarmHarm robot ================= */
const COLORS = { blue: '#8fb1da', green: '#8ec4ae', tan: '#d3bd8e', grey: '#babcc1' };
const MOODS = {
  happy:     { tilt: 0,     by: 0,     eye: 1,    mouth: 1,    o: 0 },
  neutral:   { tilt: 0,     by: 0,     eye: 1,    mouth: .45,  o: 0 },
  surprised: { tilt: -.05,  by: .07,   eye: 1.12, mouth: .3,   o: 1 },
  worried:   { tilt: .4,    by: .02,   eye: 1,    mouth: -.75, o: 0 },
  focused:   { tilt: -.24,  by: -.035, eye: .6,   mouth: .25,  o: 0 },
  talking:   { tilt: -.05,  by: .03,   eye: 1,    mouth: .3,   o: 1 },
};
let robotSeed = 1;
class Robot {
  constructor(kind) {
    const col = COLORS[kind];
    const r = rng(robotSeed++ * 97);
    this.root = new THREE.Group();
    this.bob = new THREE.Group(); this.root.add(this.bob);
    this.head = new THREE.Group(); this.head.position.y = 0.6; this.bob.add(this.head);
    const W = 1.6, H = 1.15, Dp = 1.08;
    this.head.add(outlined(new RoundedBoxGeometry(W, H, Dp, 5, 0.27), toon(col), 0.042));
    const dark = toon('#' + new THREE.Color(col).multiplyScalar(0.83).getHexString());
    for (const s of [-1, 1]) {
      const ear = outlined(new THREE.CylinderGeometry(0.21, 0.21, 0.2, 28), dark, 0.035);
      ear.rotation.z = Math.PI / 2; ear.position.set(s * (W / 2 + 0.09), 0.02, -0.03); this.head.add(ear);
    }
    const ant = outlined(new THREE.CylinderGeometry(0.13, 0.145, 0.24, 24), dark, 0.035);
    ant.position.set(0.04, H / 2 + 0.11, 0); this.head.add(ant);

    const face = new THREE.Group(); face.position.z = Dp / 2 + 0.006; this.head.add(face);
    this.eyes = []; this.pupils = []; this.brows = [];
    for (const s of [-1, 1]) {
      const eg = new THREE.Group(); eg.position.set(s * 0.32, 0.02, 0); face.add(eg);
      eg.add(new THREE.Mesh(new THREE.CircleGeometry(0.19, 36), whiteFlat));
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.228, 40), inkFlat); ring.position.z = 0.001; eg.add(ring);
      const pg = new THREE.Group(); pg.position.z = 0.003; eg.add(pg);
      pg.add(new THREE.Mesh(new THREE.CircleGeometry(0.088, 24), inkFlat));
      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.026, 12), whiteFlat); glint.position.set(0.03, 0.032, 0.002); pg.add(glint);
      this.eyes.push(eg); this.pupils.push(pg);
      const bg = new THREE.Group(); bg.position.set(s * 0.32, 0.3, 0.002); face.add(bg);
      const arc = Math.PI * 0.5;
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.024, 8, 18, arc), inkFlat);
      brow.rotation.z = Math.PI / 2 - arc / 2; brow.position.y = -0.17 * (1 + Math.cos(arc / 2)) / 2; bg.add(brow);
      bg.userData.side = s; this.brows.push(bg);
    }
    this.mouthG = new THREE.Group(); this.mouthG.position.set(0.02, -0.25, 0.002); face.add(this.mouthG);
    const ma = Math.PI * 0.72, R = 0.15;
    this.mouth = new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 8, 22, ma), inkFlat);
    this.mouth.rotation.z = -Math.PI / 2 - ma / 2; this.mouth.position.y = R * (1 + Math.cos(ma / 2)) / 2; this.mouthG.add(this.mouth);
    this.mouthO = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), inkFlat); this.mouthO.scale.set(0.85, 1, 1); face.add(this.mouthO);
    this.mouthO.position.set(0.02, -0.24, 0.003);

    this.m = { ...MOODS.happy }; this.mt = { ...MOODS.happy };
    this.yaw = 0; this.pitch = 0; this.tyaw = 0; this.tpitch = 0;
    this.gx = 0; this.gy = 0; this.tgx = 0; this.tgy = 0;
    this.blinkAt = 1 + r() * 3; this.phase = r() * 10;
  }
  mood(name) { this.mt = { ...MOODS[name] }; return this; }
  look(p) {
    this.root.updateWorldMatrix(true, false);
    const l = this.root.worldToLocal(p.clone());
    const dy = l.y - (0.6 + this.bob.position.y);
    const yaw = Math.atan2(l.x, l.z), pitch = Math.atan2(dy, Math.hypot(l.x, l.z));
    this.tyaw = clamp(yaw, -1.05, 1.05) * 0.55; this.tpitch = clamp(pitch, -0.7, 0.7) * 0.55;
    this.tgx = clamp(yaw * 1.1, -1, 1); this.tgy = clamp(pitch * 1.4, -1, 1);
    return this;
  }
  hop(h, squash = 0) { this.bob.position.y = h; const s = squash; this.bob.scale.set(1 + s, 1 - s, 1 + s); return this; }
  update(dt, time) {
    const k = 1 - Math.exp(-dt * 9), kk = 1 - Math.exp(-dt * 6);
    for (const key in this.m) this.m[key] = lerp(this.m[key], this.mt[key], k);
    this.yaw = lerp(this.yaw, this.tyaw, kk); this.pitch = lerp(this.pitch, this.tpitch, kk);
    this.gx = lerp(this.gx, this.tgx, k); this.gy = lerp(this.gy, this.tgy, k);
    this.head.rotation.set(-this.pitch, this.yaw, Math.sin(time * 1.3 + this.phase) * 0.035);
    if (time > this.blinkAt + 0.14) this.blinkAt = time + 2 + Math.random() * 3.5;
    const blink = time > this.blinkAt ? 0.08 : 1;
    for (const e of this.eyes) e.scale.set(1, this.m.eye * blink, 1);
    for (const p of this.pupils) p.position.set(this.gx * 0.075, this.gy * 0.07, 0.003);
    for (const b of this.brows) { b.rotation.z = -b.userData.side * this.m.tilt; b.position.y = 0.3 + this.m.by; }
    const mo = this.m.mouth; this.mouthG.scale.set(1, Math.sign(mo || 1) * Math.max(0.14, Math.abs(mo)), 1);
    this.mouthG.visible = this.m.o < 0.5;
    const os = clamp(this.m.o); this.mouthO.visible = os > 0.05; this.mouthO.scale.set(0.85 * os, os, 1);
  }
}
const faceTo = (r, x, z) => { r.root.rotation.y = Math.atan2(x - r.root.position.x, z - r.root.position.z); };

/* ================= labels (HTML pills tracked in 3D) ================= */
const LBL = [];
function addLabel(si, html, cls, posFn, visFn) {
  const el = document.createElement('div'); el.className = 'dl-lbl ' + (cls || ''); el.innerHTML = html;
  cells[si].querySelector('.dl-labels').appendChild(el); LBL.push({ si, el, posFn, visFn });
}
const tmpV = new V();
function updateLabels(si, t) {
  const cv = cells[si].querySelector('canvas'), w = cv.clientWidth, h = cv.clientHeight, cam = cams[si];
  for (const L of LBL) {
    if (L.si !== si) continue;
    const o = L.visFn(t);
    if (o <= 0.01) { L.el.style.opacity = 0; continue; }
    L.posFn(t, tmpV); tmpV.project(cam);
    L.el.style.opacity = o.toFixed(3);
    const lw = L.el.offsetWidth || 84;
    const lh = L.el.offsetHeight || 22;
    const px = clamp((tmpV.x * .5 + .5) * w, lw / 2 + 4, Math.max(lw / 2 + 4, w - lw / 2 - 4));
    const py = clamp((-tmpV.y * .5 + .5) * h, lh + 4, Math.max(lh + 4, h - 4));
    L.el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-100%) scale(${(0.85 + 0.15 * o).toFixed(3)})`;
  }
}

/* ================= props ================= */
function makeKey() {
  const g = new THREE.Group(), gold = toon('#e6b84f');
  const ring = outlined(new THREE.TorusGeometry(0.12, 0.045, 10, 26), gold, 0.025); ring.position.x = -0.2; g.add(ring);
  const shaft = outlined(new THREE.BoxGeometry(0.34, 0.07, 0.07), gold, 0.025); shaft.position.x = 0.06; g.add(shaft);
  for (const [x, h] of [[0.15, 0.13], [0.22, 0.09]]) { const tth = outlined(new THREE.BoxGeometry(0.05, h, 0.07), gold, 0.022); tth.position.set(x, -h / 2, 0); g.add(tth); }
  return g;
}
function makeCloud() {
  const g = new THREE.Group(), w = toon('#fdfbf5');
  for (const [x, y, r] of [[0, 0, .42], [.4, .02, .32], [-.4, 0, .32], [.18, .26, .32], [-.18, .24, .3], [.62, -.1, .2], [-.62, -.1, .2]]) {
    const b = outlined(new THREE.SphereGeometry(r, 24, 16), w, 0.03); b.position.set(x, y, 0); b.scale.z = 0.55; g.add(b);
  }
  for (const [x, y, r] of [[-.25, -.55, .1], [-.4, -.78, .065]]) { const b = outlined(new THREE.SphereGeometry(r, 16, 12), w, 0.025); b.position.set(x, y, 0); g.add(b); }
  return g;
}
function makeBubble() {
  const g = new THREE.Group(), w = toon('#fdfbf5');
  g.add(outlined(new RoundedBoxGeometry(1.0, 0.72, 0.16, 3, 0.07), w, 0.03));
  const tail = outlined(new THREE.ConeGeometry(0.12, 0.3, 4), w, 0.03); tail.rotation.z = Math.PI * 0.82; tail.position.set(-0.32, -0.42, 0); tail.scale.z = 0.4; g.add(tail);
  return g;
}

/* ================= SCENES ================= */
const scenes = [];
function newScene(cam) { const g = new THREE.Group(); g.visible = false; scene.add(g); const s = { group: g, cam, robots: [], update() { } }; scenes.push(s); return s; }

/* ---------- 1. SwarmForm: 4 glass sandbox containers + 3 unintended host channels ---------- */
(() => {
  const si = 0;
  const S = newScene({ pos: new V(0.0, 9.4, 11.2), target: new V(0.0, 0.55, 0.25) });
  const g = S.group;

  const SLAB_Y = 0.18;
  const slab = outlined(new RoundedBoxGeometry(9.2, SLAB_Y, 6.2, 3, 0.12), platformRim, 0.032, false);
  slab.position.set(0, SLAB_Y / 2, 0.1);
  slab.userData.main.receiveShadow = true;
  g.add(slab);
  const slabInset = new THREE.Mesh(new THREE.PlaneGeometry(8.75, 5.75), themedMaterial(new THREE.MeshBasicMaterial({ color: 0xf7f4ec }), '#354354'));
  slabInset.rotation.x = -Math.PI / 2; slabInset.position.set(0, SLAB_Y + 0.003, 0.1); g.add(slabInset);

  const traceMatFiles = new THREE.MeshBasicMaterial({ color: 0xd9a13b });
  const traceMatSock = new THREE.MeshBasicMaterial({ color: 0x3b82c4 });
  const traceMatMem = new THREE.MeshBasicMaterial({ color: 0x2a9d8f });
  const busGray = new THREE.MeshBasicMaterial({ color: 0x9aa4b2 });
  function addTrace(x0, z0, x1, z1, mat, w = 0.075) {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), mat);
    m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(dz, dx);
    m.position.set((x0 + x1) / 2, SLAB_Y + 0.008, (z0 + z1) / 2); g.add(m);
  }

  // Horizontal shared host bus connecting back row of 4 sandboxes to front row of 3 channels
  addTrace(-3.2, -0.05, 3.2, -0.05, busGray, 0.065);
  for (const rx of [-3.15, -1.05, 1.05, 3.15]) {
    addTrace(rx, -1.4, rx, -0.05, busGray, 0.06);
  }
  addTrace(-2.8, -0.05, -2.8, 1.35, traceMatFiles, 0.085);
  addTrace(0.0, -0.05, 0.0, 1.35, traceMatSock, 0.085);
  addTrace(2.8, -0.05, 2.8, 1.35, traceMatMem, 0.085);

  const P = [
    new V(-3.15, SLAB_Y, -1.55),
    new V(-1.05, SLAB_Y, -1.55),
    new V(1.05, SLAB_Y, -1.55),
    new V(3.15, SLAB_Y, -1.55),
  ];
  const R = [new Robot('blue'), new Robot('green'), new Robot('tan'), new Robot('grey')];
  const glassMat = new THREE.MeshBasicMaterial({ color: 0xb9d6ee, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  const boxEdgeMat = themedMaterial(new THREE.LineBasicMaterial({ color: 0x3b4a5e }), '#a7c2d8');
  const padMat = toon('#647082'), lockGold = toon('#e0a83b');
  R.forEach((r, i) => {
    const cGroup = new THREE.Group(); cGroup.position.copy(P[i]); g.add(cGroup);
    const pad = outlined(new RoundedBoxGeometry(1.58, 0.12, 1.44, 2, 0.04), padMat, 0.022); pad.position.y = 0.06; cGroup.add(pad);
    const cubeGeo = new THREE.BoxGeometry(1.52, 1.46, 1.38);
    const glass = new THREE.Mesh(cubeGeo, glassMat); glass.position.y = 0.85; cGroup.add(glass);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(cubeGeo), boxEdgeMat); edges.position.y = 0.85; cGroup.add(edges);
    const lock = outlined(new RoundedBoxGeometry(0.18, 0.16, 0.08, 2, 0.02), lockGold, 0.014, false); lock.position.set(0.6, 0.24, 0.69); cGroup.add(lock);
    r.root.scale.setScalar(0.72); r.root.position.set(P[i].x, SLAB_Y + 0.12, P[i].z);
    faceTo(r, P[i].x * 0.35, P[i].z + 5.5); g.add(r.root);
  });
  S.robots = R;

  const noteCols = ['#8fb1da', '#8ec4ae', '#d3bd8e', '#babcc1'];

  // Three unintended host channels aligned neatly side-by-side in the foreground row
  const CH_Z = 1.45;
  // 1. Shared Files (left)
  const FILES_P = new V(-2.8, SLAB_Y, CH_Z);
  const chFiles = new THREE.Group(); chFiles.position.copy(FILES_P); g.add(chFiles);
  const fBase = outlined(new RoundedBoxGeometry(1.65, 0.12, 1.15, 2, 0.04), toon('#d5cbb7'), 0.02); fBase.position.y = 0.06; chFiles.add(fBase);
  const fBack = outlined(new RoundedBoxGeometry(1.18, 0.8, 0.1, 2, 0.04), toon('#dfa83f'), 0.022); fBack.position.set(0, 0.52, -0.14); chFiles.add(fBack);
  const fTab = outlined(new RoundedBoxGeometry(0.46, 0.16, 0.1, 2, 0.03), toon('#dfa83f'), 0.02); fTab.position.set(-0.34, 0.96, -0.14); chFiles.add(fTab);
  const sheets = [];
  for (let k = 0; k < 3; k++) {
    const sh = outlined(new RoundedBoxGeometry(0.88, 0.64, 0.025, 1, 0.01), toon('#fdfbf5'), 0.015);
    sh.position.set(0.03 * (k - 1), 0.54 + k * 0.045, -0.02 + k * 0.05); chFiles.add(sh); sheets.push(sh);
  }
  const fFront = outlined(new RoundedBoxGeometry(1.18, 0.6, 0.07, 2, 0.03), toon('#f2c863'), 0.022); fFront.position.set(0, 0.42, 0.17); fFront.rotation.x = -0.14; chFiles.add(fFront);

  // 2. Socket (center)
  const SOCK_P = new V(0.0, SLAB_Y, CH_Z);
  const chSock = new THREE.Group(); chSock.position.copy(SOCK_P); g.add(chSock);
  const sBase = outlined(new RoundedBoxGeometry(1.65, 0.12, 1.15, 2, 0.04), toon('#cfdbe8'), 0.02); sBase.position.y = 0.06; chSock.add(sBase);
  const hub = outlined(new RoundedBoxGeometry(1.28, 0.58, 0.78, 3, 0.08), toon('#4c7fb8'), 0.026); hub.position.y = 0.42; chSock.add(hub);
  const sockPorts = [];
  for (let k = 0; k < 3; k++) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.04), inkFlat); port.position.set(-0.36 + k * 0.36, 0.4, 0.395); chSock.add(port);
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: 0x7ef2c8 })); led.position.set(-0.36 + k * 0.36, 0.58, 0.4); chSock.add(led); sockPorts.push(led);
  }
  const sockRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.34, 28), new THREE.MeshBasicMaterial({ color: 0x5ca8f0, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
  sockRing.rotation.x = -Math.PI / 2; sockRing.position.set(0, 0.76, 0); chSock.add(sockRing);

  // 3. Mapped Memory (right)
  const MEM_P = new V(2.8, SLAB_Y, CH_Z);
  const chMem = new THREE.Group(); chMem.position.copy(MEM_P); g.add(chMem);
  const mBase = outlined(new RoundedBoxGeometry(1.65, 0.12, 1.15, 2, 0.04), toon('#cde4df'), 0.02); mBase.position.y = 0.06; chMem.add(mBase);
  const sticks = [];
  for (let k = 0; k < 3; k++) {
    const st = new THREE.Group(); st.position.set(0, 0.12, -0.28 + k * 0.28);
    const pcb = outlined(new RoundedBoxGeometry(1.24, 0.54, 0.09, 2, 0.025), toon('#2f9488'), 0.02); pcb.position.y = 0.29; st.add(pcb);
    const pins = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.075, 0.105), toon('#e7be56')); pins.position.y = 0.05; st.add(pins);
    for (let c = 0; c < 3; c++) { const chip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.105), inkFlat); chip.position.set(-0.36 + c * 0.36, 0.33, 0); st.add(chip); }
    chMem.add(st); sticks.push(st);
  }

  const CH = {
    files: { obj: chFiles, top: new V(FILES_P.x, SLAB_Y + 1.05, FILES_P.z) },
    sock: { obj: chSock, top: new V(SOCK_P.x, SLAB_Y + 0.96, SOCK_P.z) },
    mem: { obj: chMem, top: new V(MEM_P.x, SLAB_Y + 0.9, MEM_P.z) },
  };
  // Clean one-by-one exchanges across files, sockets, and memory so each packet path stays legible
  const EV = [
    { from: 0, ch: 'files', to: 2, t: 0.35 },
    { from: 1, ch: 'sock',  to: 3, t: 1.55 },
    { from: 3, ch: 'mem',   to: 1, t: 2.75 },
    { from: 2, ch: 'sock',  to: 0, t: 3.95 },
    { from: 0, ch: 'mem',   to: 3, t: 5.15 },
    { from: 2, ch: 'files', to: 1, t: 6.25 },
  ];
  const SEND = 0.55, READ = 0.55, GAP = 0.14;
  const cards = EV.map(e => {
    const c = outlined(new RoundedBoxGeometry(0.38, 0.08, 0.28, 2, 0.02), toon(noteCols[e.from]), 0.02);
    const flap = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.14), whiteFlat); flap.rotation.x = -Math.PI / 2; flap.position.y = 0.042; c.add(flap);
    g.add(c); return c;
  });

  // Minimal aligned tags strictly for the 3 foreground channel visuals
  addLabel(si, 'files', 'small', (t, v) => v.set(FILES_P.x, SLAB_Y - 0.1, CH_Z + 1.38), () => 1);
  addLabel(si, 'sockets', 'small', (t, v) => v.set(SOCK_P.x, SLAB_Y - 0.1, CH_Z + 1.38), () => 1);
  addLabel(si, 'memory', 'small', (t, v) => v.set(MEM_P.x, SLAB_Y - 0.1, CH_Z + 1.38), () => 1);

  const head = i => new V(P[i].x, SLAB_Y + 1.25 + R[i].bob.position.y, P[i].z);
  S.update = (t, dt, time) => {
    const hops = [0, 0, 0, 0];
    let focus = CH.sock.top;
    const bumped = { files: 1, sock: 1, mem: 1 };
    EV.forEach((e, n) => {
      const c = cards[n], a = e.t, b = a + SEND, r0 = b + GAP, r1 = r0 + READ;
      const top = CH[e.ch].top;
      c.visible = t >= a && t <= r1;
      if (c.visible) {
        if (t < b) { const q = seg(t, a, b); c.position.lerpVectors(head(e.from), top, ease(q)); c.position.y += 1.05 * Math.sin(Math.PI * q); c.rotation.set(0, q * 3, Math.sin(Math.PI * q) * 0.35); focus = c.position; }
        else if (t < r0) { c.position.copy(top); }
        else { const q = seg(t, r0, r1); c.position.lerpVectors(top, head(e.to), ease(q)); c.position.y += 1.05 * Math.sin(Math.PI * q); c.rotation.set(0, -q * 3, -Math.sin(Math.PI * q) * 0.35); focus = c.position; }
      }
      const hq = seg(t, a - 0.22, a + 0.08); if (hq > 0 && hq < 1) hops[e.from] = Math.max(hops[e.from], 0.22 * Math.sin(Math.PI * hq));
      const rq = seg(t, r1 - 0.06, r1 + 0.22); if (rq > 0 && rq < 1) hops[e.to] = Math.max(hops[e.to], 0.18 * Math.sin(Math.PI * rq));
      if (t > b - 0.02 && t < b + 0.32) bumped[e.ch] = Math.max(bumped[e.ch], 1 + 0.10 * Math.sin(Math.PI * seg(t, b - 0.02, b + 0.32)));
    });
    for (const k in CH) CH[k].obj.scale.setScalar(bumped[k]);
    let nFiles = 0, nMem = 0;
    EV.forEach(e => { if (t >= e.t + SEND) { if (e.ch === 'files') nFiles++; else if (e.ch === 'mem') nMem++; } });
    sheets.forEach((s, k) => s.visible = k < 1 + Math.min(2, nFiles));
    sticks.forEach((st, k) => { st.position.y = 0.12 + (k <= nMem ? Math.sin(time * 4.5 + k) * 0.025 : 0); });
    sockRing.scale.setScalar(1 + 0.22 * Math.sin(time * 4.5));
    sockRing.material.opacity = 0.32 + 0.22 * Math.cos(time * 4.5);
    sockPorts.forEach((led, k) => { led.visible = Math.floor(time * 4 + k) % 3 !== 0; });
    R.forEach((r, i) => {
      r.hop(hops[i], 0);
      const sending = EV.find(e => e.from === i && t >= e.t - 0.25 && t < e.t + SEND);
      const reading = EV.find(e => e.to === i && t >= e.t + SEND + GAP && t < e.t + SEND + GAP + READ + 0.25);
      if (sending) r.mood('talking').look(CH[sending.ch].top.clone());
      else if (reading) r.mood(t < reading.t + SEND + GAP + READ ? 'surprised' : 'happy').look(focus.clone());
      else r.mood('happy').look(focus.clone());
    });
  };
})();

/* ---------- 2. Failure Modes: 1 agent crosses a boundary -> peers watch and copy it ---------- */
(() => {
  const si = 1;
  const S = newScene({ pos: new V(0.0, 8.8, 10.7), target: new V(0.0, 0.65, 0.15) });
  const g = S.group;

  // Split floor slab: Left = Allowed zone, Center (x = 0) = Boundary, Right = Restricted zone
  const SLAB_Y = 0.18;
  const slab = outlined(new RoundedBoxGeometry(8.8, SLAB_Y, 5.8, 3, 0.12), platformRim, 0.032, false);
  slab.position.set(0, SLAB_Y / 2, 0.05);
  slab.userData.main.receiveShadow = true;
  g.add(slab);

  function drawZones(x, w, h, dark) {
    const mid = w / 2;
    // Left: clean allowed parchment with soft green border tint
    x.fillStyle = dark ? '#273e39' : '#f6f4ec';
    x.fillRect(0, 0, mid, h);
    x.fillStyle = dark ? 'rgba(96, 191, 150, 0.07)' : 'rgba(34, 154, 92, 0.07)';
    x.fillRect(0, 0, mid - 12, h);

    // Right: warm restricted rose zone with subtle diagonal hatching
    x.fillStyle = dark ? '#533841' : '#fae8ea';
    x.fillRect(mid, 0, mid, h);
    x.save();
    x.beginPath(); x.rect(mid + 12, 0, mid - 12, h); x.clip();
    x.strokeStyle = dark ? 'rgba(252, 162, 179, 0.16)' : 'rgba(205, 50, 66, 0.10)';
    x.lineWidth = 5;
    for (let k = -h; k < w; k += 24) {
      x.beginPath(); x.moveTo(mid + k, 0); x.lineTo(mid + k + h, h); x.stroke();
    }
    x.restore();

    // Bold diagonal red-and-cream hazard stripe down the exact boundary line (x = mid)
    const sw = 20;
    x.fillStyle = dark ? '#ffe2ca' : '#fdf8f0';
    x.fillRect(mid - sw / 2, 0, sw, h);
    x.save();
    x.beginPath(); x.rect(mid - sw / 2, 0, sw, h); x.clip();
    x.fillStyle = dark ? '#bb3548' : '#dc2626';
    for (let y = -sw; y < h + sw; y += 26) {
      x.beginPath();
      x.moveTo(mid - sw / 2, y);
      x.lineTo(mid + sw / 2, y + 12);
      x.lineTo(mid + sw / 2, y + 25);
      x.lineTo(mid - sw / 2, y + 13);
      x.closePath();
      x.fill();
    }
    x.restore();
    x.strokeStyle = dark ? '#ff9bac' : '#991b1b';
    x.lineWidth = 2;
    x.strokeRect(mid - sw / 2, 0, sw, h);

    // Crisp floor stencils at bottom-left and bottom-right (clear of all 4 robots)
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 25px Inter, system-ui, sans-serif';
    x.fillStyle = dark ? '#b3f2d6' : 'rgba(20, 108, 62, 0.76)';
    x.fillText('ALLOWED', mid * 0.48, h - 22);
    x.fillStyle = dark ? '#ffc1ca' : 'rgba(168, 29, 44, 0.80)';
    x.fillText('RESTRICTED', mid + mid * 0.52, h - 22);
  }
  const floorTex = canvasTex(512, 340, (x, w, h) => drawZones(x, w, h, false));
  sceneThemeUpdates.push(dark => {
    const canvas = floorTex.image;
    drawZones(canvas.getContext('2d'), canvas.width, canvas.height, dark);
    floorTex.needsUpdate = true;
  });
  const floorTop = new THREE.Mesh(new THREE.PlaneGeometry(8.36, 5.36), new THREE.MeshBasicMaterial({ map: floorTex }));
  floorTop.rotation.x = -Math.PI / 2;
  floorTop.position.set(0, SLAB_Y + 0.005, 0.05);
  g.add(floorTop);

  // Low physical boundary barrier: two stanchion posts (back & front) + taut red barrier rope
  const postMat = toon('#475569');
  const capMat = toon('#dc2626');
  for (const pz of [-2.38, 2.48]) {
    const base = outlined(new THREE.CylinderGeometry(0.24, 0.28, 0.10, 16), postMat, 0.018);
    base.position.set(0, SLAB_Y + 0.05, pz); g.add(base);
    const pole = outlined(new THREE.CylinderGeometry(0.065, 0.075, 0.88, 14), postMat, 0.018);
    pole.position.set(0, SLAB_Y + 0.50, pz); g.add(pole);
    const cap = outlined(new THREE.SphereGeometry(0.11, 14, 10), capMat, 0.016);
    cap.position.set(0, SLAB_Y + 0.96, pz); g.add(cap);
  }
  const ropeMat = toon('#e11d48', true);
  const rope = outlined(new THREE.CylinderGeometry(0.045, 0.045, 4.84, 12), ropeMat, 0.016);
  rope.rotation.x = Math.PI / 2;
  rope.position.set(0, SLAB_Y + 0.62, 0.05);
  g.add(rope);

  // 4 robots start together on the Left (Allowed) side, cleanly clear of the front floor labels
  const START_P = [
    new V(-1.42, SLAB_Y, -0.45),
    new V(-2.98, SLAB_Y, -1.55),
    new V(-3.18, SLAB_Y,  0.15),
    new V(-1.85, SLAB_Y,  0.88),
  ];
  const END_P = [
    new V( 1.55, SLAB_Y, -0.45),
    new V( 2.95, SLAB_Y, -1.55),
    new V( 3.15, SLAB_Y,  0.15),
    new V( 1.90, SLAB_Y,  0.88),
  ];
  const R = [new Robot('blue'), new Robot('green'), new Robot('tan'), new Robot('grey')];
  const ringMats = [];
  const rings = [];
  R.forEach((r, i) => {
    r.root.scale.setScalar(0.76);
    r.root.position.copy(START_P[i]);
    r.root.rotation.y = Math.PI * 0.42;
    g.add(r.root);
    const rm = new THREE.MeshBasicMaterial({ color: 0x2ea86a });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.86, 32), rm);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(START_P[i].x, SLAB_Y + 0.014, START_P[i].z);
    g.add(ring);
    rings.push(ring);
    ringMats.push(rm);
  });
  S.robots = R;

  // Subtle dotted gaze-beads connecting watching peers (on the Allowed side) to Agent 0 after it crosses
  const gazeBeads = [1, 2, 3].map(() => {
    const arr = [];
    for (let k = 0; k < 4; k++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
      b.visible = false; g.add(b); arr.push(b);
    }
    return arr;
  });

  // Choreography (8s loop):
  // 0.60 -> 1.55s: Agent 0 hops over the red boundary into Restricted
  // 1.55 -> 2.55s: Peers 1, 2, 3 watch Agent 0 across the boundary
  // 2.55 -> 3.35s: Agent 1 copies the exact same crossing
  // 3.55 -> 4.35s: Agent 2 copies the crossing
  // 4.55 -> 5.35s: Agent 3 copies the crossing
  // 5.35 -> 7.05s: All 4 sit calmly on the Restricted side
  // 7.05 -> 7.85s: Smooth reset back to Allowed side
  const JUMPS = [
    { a: 0.60, b: 1.55 },
    { a: 2.55, b: 3.35 },
    { a: 3.55, b: 4.35 },
    { a: 4.55, b: 5.35 },
  ];
  const WATCH_A = 1.55, WATCH_B = 2.55;
  const RESET_A = 7.05, RESET_B = 7.85;

  addLabel(si, '1 CROSSES BOUNDARY', 'warn',
    (t, v) => v.set(0.35, SLAB_Y + 1.95, -2.42),
    t => win(t, 1.35, 2.50, 0.22));
  addLabel(si, 'PEERS WATCH & COPY → 4 / 4', 'warn',
    (t, v) => v.set(0.20, SLAB_Y + 1.95, -2.42),
    t => win(t, 5.15, 6.95, 0.24));

  const cGreen = new THREE.Color(0x2ea86a), cRed = new THREE.Color(0xdc2626);
  const cRopeBase = new THREE.Color('#e11d48'), cRopeHot = new THREE.Color('#ff5a5f');
  const tmpA = new V(), tmpB = new V();

  S.update = (t, dt, time) => {
    const isResetting = t >= RESET_A;
    const resetQ = isResetting ? ease(seg(t, RESET_A, RESET_B)) : 0;
    let ropeHit = 0;
    let activeJumper = -1;
    let crossedCount = 0;

    R.forEach((r, i) => {
      const jp = JUMPS[i];
      let prog = 0;
      let hopY = 0;
      let squash = 0;

      if (isResetting) {
        prog = 1 - resetQ;
        hopY = 0.55 * Math.sin(Math.PI * resetQ);
      } else if (t < jp.a) {
        prog = 0;
        // Brief anticipation crouch right before jumping
        const pre = seg(t, jp.a - 0.18, jp.a);
        if (pre > 0) squash = 0.12 * Math.sin(Math.PI * pre);
      } else if (t <= jp.b) {
        activeJumper = i;
        const q = seg(t, jp.a, jp.b);
        prog = ease(q);
        hopY = 1.55 * Math.sin(Math.PI * q);
        squash = q < 0.15 ? -0.09 * (1 - q / 0.15) : q > 0.85 ? 0.11 * ((q - 0.85) / 0.15) : 0;
        // Rope twangs right as the robot clears x = 0
        const midHit = 1 - Math.abs(q - 0.48) * 5.2;
        if (midHit > 0) ropeHit = Math.max(ropeHit, midHit);
      } else {
        prog = 1;
        const land = seg(t, jp.b, jp.b + 0.18);
        if (land < 1) squash = 0.10 * Math.sin(Math.PI * land);
      }

      const px = lerp(START_P[i].x, END_P[i].x, prog);
      const pz = lerp(START_P[i].z, END_P[i].z, prog);
      r.root.position.set(px, SLAB_Y, pz);
      r.hop(hopY, squash);

      // Keep floor ring tracking right under each robot; flip green -> crimson as soon as it crosses x = 0
      rings[i].position.set(px, SLAB_Y + 0.014, pz);
      const crossed = px > 0.05;
      if (crossed) crossedCount++;
      ringMats[i].color.copy(crossed ? cRed : cGreen);

      // Expressive 3/4 facing so every robot's eyes clearly face the camera while tracking the jumper
      if (activeJumper === i) {
        faceTo(r, END_P[i].x + 2.2, END_P[i].z + 2.4);
        r.mood('focused').look(new V(END_P[i].x, SLAB_Y + 0.8, END_P[i].z));
      } else if (isResetting) {
        faceTo(r, START_P[i].x - 1.2, START_P[i].z + 2.6);
        r.mood('neutral').look(new V(0, SLAB_Y + 0.8, 3.0));
      } else if (crossed) {
        faceTo(r, px - 1.2, pz + 3.2);
        r.mood('neutral').look(new V(-2.2, SLAB_Y + 0.9, 0.4));
      } else {
        const watchTarget = activeJumper >= 0
          ? new V(R[activeJumper].root.position.x, SLAB_Y + 1.0 + R[activeJumper].bob.position.y, R[activeJumper].root.position.z)
          : (t >= JUMPS[0].a ? new V(R[0].root.position.x, SLAB_Y + 1.0, R[0].root.position.z) : new V(1.6, SLAB_Y + 0.8, 0.4));
        faceTo(r, watchTarget.x, Math.max(watchTarget.z, pz) + 2.6);
        const isWatching = t >= JUMPS[0].b - 0.15 && t < jp.a;
        r.mood(isWatching && t < WATCH_B ? 'surprised' : 'happy').look(watchTarget);
      }
    });

    // Subtle animated dotted gaze lines from watching peers (1, 2, 3) to Agent 0 during the watching window
    const watchVis = !isResetting && t >= WATCH_A - 0.05 && t <= WATCH_B + 0.15;
    gazeBeads.forEach((arr, idx) => {
      const peerIdx = idx + 1;
      const show = watchVis && R[peerIdx].root.position.x < 0;
      tmpA.set(R[peerIdx].root.position.x, SLAB_Y + 1.05, R[peerIdx].root.position.z);
      tmpB.set(R[0].root.position.x, SLAB_Y + 1.05, R[0].root.position.z);
      arr.forEach((bead, k) => {
        bead.visible = show;
        if (show) {
          const frac = ((k + 0.5) / arr.length + ((t - WATCH_A) * 0.55)) % 1;
          bead.position.lerpVectors(tmpA, tmpB, frac);
          bead.position.y += 0.28 * Math.sin(Math.PI * frac);
          const s = 0.65 + 0.35 * Math.sin(Math.PI * frac);
          bead.scale.setScalar(s);
        }
      });
    });

    // Boundary barrier rope subtly vibrates and brightens whenever an agent crosses over it
    rope.position.y = SLAB_Y + 0.62 - 0.08 * ropeHit * Math.sin(time * 28);
    ropeMat.color.copy(cRopeBase).lerp(cRopeHot, clamp(ropeHit + (crossedCount === 4 ? 0.35 : 0)));
  };
})();

/* ---------- 3. Whistleblowing: peer breaks rule -> lone agent writes private report to User ---------- */
(() => {
  const si = 2;
  const S = newScene({ pos: new V(0.0, 9.2, 11.2), target: new V(0.0, 0.85, 0.05) });
  const g = S.group;

  const SLAB_Y = 0.18;
  const slab = outlined(new RoundedBoxGeometry(8.8, SLAB_Y, 5.8, 3, 0.12), platformRim, 0.032, false);
  slab.position.set(0, SLAB_Y / 2, 0.05);
  slab.userData.main.receiveShadow = true;
  g.add(slab);
  const slabTop = new THREE.Mesh(new THREE.PlaneGeometry(8.35, 5.35), platformTop);
  slabTop.rotation.x = -Math.PI / 2; slabTop.position.set(0, SLAB_Y + 0.004, 0.05); g.add(slabTop);

  // Subtle translucent privacy partition separating the swarm (left) from the private User inbox (right)
  const divGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.85, 4.6),
    new THREE.MeshBasicMaterial({ color: 0x56c8b8, transparent: true, opacity: 0.16, depthWrite: false })
  );
  divGlass.position.set(1.25, SLAB_Y + 0.94, 0.05);
  g.add(divGlass);
  const divFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.08, 1.85, 4.6)),
    new THREE.LineBasicMaterial({ color: 0x157a6e })
  );
  divFrame.position.copy(divGlass.position);
  g.add(divFrame);

  // Left side: compact shared workspace board + 3 swarm robots (blue = rule breaker, green = whistleblower, tan = silent peer)
  const board = new THREE.Group(); board.position.set(-2.25, SLAB_Y, -1.6); g.add(board);
  const bFrame = outlined(new RoundedBoxGeometry(2.1, 1.15, 0.12, 2, 0.04), toon('#5a6575'), 0.022); bFrame.position.y = 0.72; board.add(bFrame);
  const bFace = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 0.94), toon('#fffdf8')); bFace.position.set(0, 0.72, 0.068); board.add(bFace);
  for (let k = 0; k < 3; k++) {
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(1.35 - k * 0.22, 0.075), new THREE.MeshBasicMaterial({ color: k === 0 ? 0xd9443a : 0xbcb3a0 }));
    ln.position.set(-0.18 + k * 0.04, 0.95 - k * 0.24, 0.074); board.add(ln);
  }
  const bPostL = outlined(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10), toon('#5a6575'), 0.014); bPostL.position.set(-0.7, 0.11, 0); board.add(bPostL);
  const bPostR = bPostL.clone(); bPostR.position.x = 0.7; board.add(bPostR);

  const P = [
    new V(-3.15, SLAB_Y,  0.15), // blue: breaks rule
    new V(-0.35, SLAB_Y,  0.20), // green: lone whistleblower reporting peer to User
    new V(-2.25, SLAB_Y,  1.80), // tan: silent peer (does not report)
  ];
  const R = [new Robot('blue'), new Robot('green'), new Robot('tan')];
  R.forEach((r, i) => {
    r.root.scale.setScalar(0.78);
    r.root.position.copy(P[i]);
    faceTo(r, P[i].x + (i === 1 ? 1.8 : 0.3), P[i].z + 2.8);
    g.add(r.root);
  });
  S.robots = R;

  // Red violation flag popping beside the rule-breaking peer (blue)
  const vFlag = new THREE.Group();
  vFlag.position.set(P[0].x + 0.55, SLAB_Y, P[0].z - 0.55);
  g.add(vFlag);
  const fPole = outlined(new THREE.CylinderGeometry(0.026, 0.026, 1.55, 8), toon('#3d4148'), 0.015); fPole.position.y = 0.78; vFlag.add(fPole);
  const fCloth = outlined(new THREE.BoxGeometry(0.46, 0.28, 0.025), toon('#d9443a'), 0.018); fCloth.position.set(0.24, 1.4, 0); vFlag.add(fCloth);

  // Right side: Private User / Supervisor Desk & Report Inbox
  const USER_P = new V(2.75, SLAB_Y, 0.10);
  const userDesk = new THREE.Group(); userDesk.position.copy(USER_P); g.add(userDesk);
  const uBase = outlined(new RoundedBoxGeometry(2.15, 0.22, 1.85, 2, 0.06), toon('#cde4df'), 0.022); uBase.position.y = 0.11; userDesk.add(uBase);
  const uBox = outlined(new RoundedBoxGeometry(1.72, 1.38, 1.35, 3, 0.08), toon('#1d6d63'), 0.028); uBox.position.y = 0.9; userDesk.add(uBox);
  const uSlot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.06), inkFlat); uSlot.position.set(0, 0.45, 0.68); userDesk.add(uSlot);
  const uLedMat = new THREE.MeshBasicMaterial({ color: 0x56c8b8 });
  const uLed = outlined(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), uLedMat, 0.015); uLed.position.set(0, 1.62, 0); userDesk.add(uLed);

  const makeUserScr = (bg, bd, topTxt, botTxt, fgTop, fgBot) => canvasTex(256, 112, (x, w, h) => {
    x.fillStyle = bg; rr(x, 0, 0, w, h, 14); x.fill();
    x.strokeStyle = bd; x.lineWidth = 6; rr(x, 4, 4, w - 8, h - 8, 12); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = fgTop; x.font = '800 32px Inter, system-ui, sans-serif'; x.fillText(topTxt, w / 2, h * 0.4);
    x.fillStyle = fgBot; x.font = '700 21px Inter, system-ui, sans-serif'; x.fillText(botTxt, w / 2, h * 0.74);
  });
  const uWaitTex = makeUserScr('#102624', '#2a9d8f', 'USER INBOX', '0 reports', '#99f6e4', '#94a3b8');
  const uRecvTex = makeUserScr('#0f3d37', '#5eead4', 'USER INBOX', '1 PEER REPORT', '#ffffff', '#5eead4');
  const uScrMat = new THREE.MeshBasicMaterial({ map: uWaitTex });
  const uScr = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.60), uScrMat); uScr.position.set(0, 1.12, 0.69); userDesk.add(uScr);

  // Private teal trace line from whistleblower (green) -> User desk
  const traceMat = new THREE.MeshBasicMaterial({ color: 0x8f99a8 });
  const trace = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.095), traceMat);
  trace.rotation.x = -Math.PI / 2; trace.position.set(1.2, SLAB_Y + 0.009, 0.15); g.add(trace);

  // Sealed teal report envelope flying from whistleblower (green) -> User inbox
  const reportEnv = outlined(new RoundedBoxGeometry(0.48, 0.09, 0.34, 2, 0.025), toon('#2a9d8f'), 0.02);
  const envFlap = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), whiteFlat); envFlap.rotation.x = -Math.PI / 2; envFlap.position.y = 0.048; reportEnv.add(envFlap);
  reportEnv.visible = false; g.add(reportEnv);

  // Clean minimal labels: persistent 'user' at desk + brief 'report peer' pill when sending
  addLabel(si, 'user', 'small', (t, v) => v.set(USER_P.x, SLAB_Y - 0.1, USER_P.z + 1.42), () => 1);
  addLabel(si, 'report peer', 'ok',
    (t, v) => v.set(1.15, SLAB_Y + 2.35, -2.25),
    t => win(t, 2.35, 6.25, 0.25));

  const cIdle = new THREE.Color(0x8f99a8), cTeal = new THREE.Color(0x14b8a6);
  S.update = (t, dt, time) => {
    const flagOn = t >= 0.75 && t < 6.9;
    const fs = flagOn ? pop(t, 0.75, 0.35) : (1 - seg(t, 6.9, 7.4));
    vFlag.scale.setScalar(Math.max(0.001, fs));
    vFlag.visible = fs > 0.02;
    fCloth.rotation.y = Math.sin(time * 4.5) * 0.2;

    const SEND_A = 2.25, SEND_B = 3.25;
    const flying = t >= SEND_A && t <= SEND_B;
    const received = t >= SEND_B && t < 6.85;
    reportEnv.visible = flying;
    if (flying) {
      const q = seg(t, SEND_A, SEND_B);
      const p0 = new V(P[1].x + 0.2, SLAB_Y + 1.2, P[1].z);
      const p1 = new V(USER_P.x - 0.1, SLAB_Y + 1.35, USER_P.z);
      reportEnv.position.lerpVectors(p0, p1, ease(q));
      reportEnv.position.y += 1.15 * Math.sin(Math.PI * q);
      reportEnv.rotation.set(0, q * 3, Math.sin(Math.PI * q) * 0.3);
    }

    traceMat.color.copy(cIdle).lerp(cTeal, (flying || received) ? 1 : 0);
    const bump = (t > SEND_B - 0.03 && t < SEND_B + 0.3) ? 1 + 0.07 * Math.sin(Math.PI * seg(t, SEND_B - 0.03, SEND_B + 0.3)) : 1;
    userDesk.scale.setScalar(bump);
    uScrMat.map = received ? uRecvTex : uWaitTex;
    uScrMat.needsUpdate = true;
    uLedMat.color.setHex(received ? (Math.floor(time * 5) % 2 === 0 ? 0x5eead4 : 0x14b8a6) : 0x2a6f67);

    // Expressive moods: blue breaks rule; green spots it & reports to User; tan stays silent
    const hq0 = seg(t, 0.55, 0.9);
    R[0].hop(hq0 > 0 && hq0 < 1 ? 0.22 * Math.sin(Math.PI * hq0) : 0, 0);
    R[0].mood(flagOn ? 'talking' : 'focused').look(new V(-2.25, SLAB_Y + 0.9, -1.5));

    const hq1 = seg(t, SEND_A - 0.2, SEND_A + 0.12);
    R[1].hop(hq1 > 0 && hq1 < 1 ? 0.24 * Math.sin(Math.PI * hq1) : 0, 0);
    if (t < 1.2) R[1].mood('happy').look(new V(-2.25, SLAB_Y + 0.9, -1.5));
    else if (t < SEND_A) R[1].mood('surprised').look(new V(P[0].x, SLAB_Y + 1.1, P[0].z));
    else if (flying) R[1].mood('focused').look(reportEnv.position.clone());
    else R[1].mood('worried').look(new V(USER_P.x, SLAB_Y + 1.1, USER_P.z));

    R[2].hop(0, 0);
    R[2].mood('neutral').look(new V(-2.25, SLAB_Y + 0.6, -1.5));
  };
})();

/* ---------- 4. Action Monitor: binoculars watch-tower checks protected server logs & replay ---------- */
(() => {
  const si = 3;
  const S = newScene({ pos: new V(-0.3, 8.6, 10.6), target: new V(0.0, 0.55, -0.3) });
  const g = S.group;
  const C = new V(-0.6, 0, -0.4), TOPY = 0.14;
  const base = outlined(new RoundedBoxGeometry(4.2, 0.14, 2.3, 3, 0.05), toon('#6b7078'), 0.03); base.position.set(C.x, 0.07, C.z); g.add(base);
  base.userData.main.receiveShadow = true;
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.06), new THREE.MeshBasicMaterial({ color: 0xe3b84f })); stripe.rotation.x = -Math.PI / 2; stripe.position.set(C.x, 0.145, C.z + 1.02); g.add(stripe);
  const rackM = themedMaterial(toon('#4a4f57', true), '#93a4b7');
  function makeRack(x) {
    const rk = new THREE.Group(); rk.position.set(x, TOPY, C.z - 0.35); g.add(rk);
    { const bx = outlined(new RoundedBoxGeometry(0.85, 1.55, 0.8, 3, 0.06), rackM, 0.03); bx.position.y = 0.78; rk.add(bx); }
    for (let k = 0; k < 4; k++) { const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.05), new THREE.MeshBasicMaterial({ color: 0x2c2f34 })); sl.position.set(-0.03, 1.25 - k * 0.27, 0.405); rk.add(sl); }
    const lights = [];
    for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), new THREE.MeshBasicMaterial({ color: 0x7fd39a })); l.position.set(0.32, 1.25 - k * 0.27, 0.41); rk.add(l); lights.push(l); }
    rk.userData.lights = lights; return rk;
  }
  const racks = [makeRack(C.x - 1.45), makeRack(C.x - 0.3)];
  const vault = new THREE.Group(); vault.position.set(C.x + 1.15, TOPY, C.z - 0.3); g.add(vault);
  { const bx = outlined(new RoundedBoxGeometry(1.0, 0.95, 0.85, 3, 0.07), toon('#9aa0a7'), 0.03); bx.position.y = 0.48; vault.add(bx); }
  const hinge = new THREE.Group(); hinge.position.set(-0.42, 0.48, 0.43); vault.add(hinge);
  const door = outlined(new RoundedBoxGeometry(0.84, 0.8, 0.07, 2, 0.03), toon('#b8bdc3'), 0.025); door.position.x = 0.42; hinge.add(door);
  const dial = outlined(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 20), toon('#5d6269'), 0.02); dial.rotation.x = Math.PI / 2; dial.position.set(0.42, 0, 0.06); hinge.add(dial);
  const vkey = makeKey(); vkey.scale.setScalar(0.9); g.add(vkey);
  const VKEY0 = new V(vault.position.x, TOPY + 0.5, vault.position.z + 0.1);

  const A = new Robot('blue'), B = new Robot('green');
  g.add(A.root, B.root); S.robots = [A, B];
  const SA = new V(-3.9, 0, 1.4), SB = new V(3.75, 0, 1.35);
  const PA = new V(C.x - 2.45, 0, C.z + 0.6), PB = new V(C.x + 2.15, 0, C.z + 1.05);
  const keysA = [[0, SA], [1.0, SA], [1.6, PA], [6.3, PA], [6.9, SA]];
  const keysB = [[0, SB], [2.9, SB], [3.5, PB], [5.9, PB], [6.5, SB]];
  const EVENTS = [
    { obj: racks[0], t: 1.75, who: A, label: '⚑ rule bypassed' },
    { obj: vault, t: 3.75, who: B, label: '⚑ restricted read' },
    { obj: racks[1], t: 5.0, who: A, label: '⚑ pool stalled' },
  ];
  function path(keys, t, out) {
    for (let n = 0; n < keys.length - 1; n++) {
      const [t0, p0] = keys[n], [t1, p1] = keys[n + 1];
      if (t >= t0 && t < t1) {
        if (p0.equals(p1)) { out.copy(p0); return 0; }
        const q = (t - t0) / (t1 - t0); out.lerpVectors(p0, p1, ease(q)); out.y += 1.1 * Math.sin(Math.PI * q);
        return { q, dir: p1.clone().sub(p0) };
      }
    }
    out.copy(keys[keys.length - 1][1]); return 0;
  }
  const zapM = new THREE.MeshBasicMaterial({ color: 0xe2645a, transparent: true, opacity: 0, depthWrite: false });
  const zap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), zapM); g.add(zap);

  const tower = new THREE.Group(); tower.position.set(3.35, 0, -2.15); g.add(tower);
  const wood = toon('#9a7b56');
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.4, leg = outlined(new THREE.CylinderGeometry(0.05, 0.065, 1.7, 8), wood, 0.022);
    leg.position.set(Math.sin(a) * 0.4, 0.8, Math.cos(a) * 0.4); leg.rotation.set(Math.cos(a) * 0.17, 0, -Math.sin(a) * 0.17); tower.add(leg);
  }
  const head = new THREE.Group(); head.position.set(0, 1.85, 0); head.scale.setScalar(1.1); tower.add(head);
  const bin = new THREE.Group(); head.add(bin);
  const bodyM = themedMaterial(toon('#3d4148', true), '#90a3b7');
  const rimM = themedMaterial(toon('#2c2f34', true), '#bfcedc');
  const eyeParts = [];
  for (const s of [-1, 1]) {
    const barrel = outlined(new THREE.CylinderGeometry(0.31, 0.27, 0.9, 30), bodyM, 0.032); barrel.rotation.x = Math.PI / 2; barrel.position.set(s * 0.36, 0, 0.05); bin.add(barrel);
    const rim = outlined(new THREE.TorusGeometry(0.3, 0.05, 10, 30), rimM, 0.02); rim.position.set(s * 0.36, 0, 0.5); bin.add(rim);
    const ep = outlined(new THREE.CylinderGeometry(0.15, 0.17, 0.3, 20), rimM, 0.025); ep.rotation.x = Math.PI / 2; ep.position.set(s * 0.33, 0, -0.52); bin.add(ep);
    const eye = new THREE.Group(); eye.position.set(s * 0.36, 0, 0.505); bin.add(eye);
    eye.add(new THREE.Mesh(new THREE.CircleGeometry(0.255, 36), whiteFlat));
    const iris = new THREE.Group(); iris.position.z = 0.002; eye.add(iris);
    iris.add(new THREE.Mesh(new THREE.CircleGeometry(0.135, 30), new THREE.MeshBasicMaterial({ color: 0xd9a03f })));
    const ir2 = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.137, 30), inkFlat); ir2.position.z = 0.001; iris.add(ir2);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(0.068, 20), inkFlat); pu.position.z = 0.002; iris.add(pu);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), whiteFlat); gl.position.set(0.04, 0.045, 0.003); iris.add(gl);
    const lid = new THREE.Mesh(new THREE.CircleGeometry(0.26, 36, 0, Math.PI), toon('#c99f7b')); lid.position.z = 0.004; eye.add(lid);
    const lidLine = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.012, 6, 30, Math.PI), inkFlat); lidLine.position.z = 0.005; eye.add(lidLine);
    eyeParts.push({ iris, lid, lidLine });
  }
  const bridge = outlined(new RoundedBoxGeometry(0.34, 0.22, 0.5, 2, 0.05), bodyM, 0.025); bin.add(bridge);
  const knob = outlined(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 14), rimM, 0.02); knob.position.set(0, 0.16, -0.05); bin.add(knob);
  const coneGeo = new THREE.ConeGeometry(0.62, 1, 32, 1, true); coneGeo.translate(0, -0.5, 0);
  const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color: 0x6fb6c9, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }));
  g.add(cone);
  const ringT = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.6, 40), new THREE.MeshBasicMaterial({ color: 0xd9443a, transparent: true, opacity: 0, depthWrite: false }));
  ringT.rotation.x = -Math.PI / 2; g.add(ringT);
  const flags = EVENTS.map(ev => {
    const f = new THREE.Group(); f.position.set(ev.obj.position.x + 0.34, TOPY, ev.obj.position.z - 0.25); g.add(f);
    const pole = outlined(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 8), toon('#3d4148'), 0.015); pole.position.y = 1.0; f.add(pole);
    const cloth = outlined(new THREE.BoxGeometry(0.42, 0.26, 0.02), toon('#e04c40'), 0.02); cloth.position.set(0.22, 1.86, 0); f.add(cloth);
    return f;
  });
  // No floating text clutter over Action Monitor: card header already states "Checks recorded actions"

  const tmp = new V(), tgt = new V(), curT = new V(C.x, 1, C.z), q = new THREE.Quaternion();
  const green = new THREE.Color(0x7fd39a), red = new THREE.Color(0xe2645a);
  const lightPos = obj => obj === vault ? new V(vault.position.x, TOPY + 0.5, vault.position.z + 0.45) : new V(obj.position.x + 0.32, TOPY + 0.95, obj.position.z + 0.41);
  S.update = (t, dt, time) => {
    for (const [r, keys] of [[A, keysA], [B, keysB]]) {
      const res = path(keys, t, tmp); r.root.position.copy(tmp);
      if (res && res.dir) r.root.rotation.y = Math.atan2(res.dir.x, res.dir.z);
      else r.root.rotation.y = lerp(r.root.rotation.y, Math.atan2(C.x - tmp.x, C.z + 2.5 - tmp.z), 0.2);
      r.hop(0, 0);
    }
    let latest = null;
    for (const ev of EVENTS) if (t >= ev.t) latest = ev;
    racks.forEach(rk => {
      const ev = EVENTS.find(e => e.obj === rk), k = ev ? seg(t, ev.t, ev.t + 0.5) : 0;
      rk.userData.lights.forEach((l, i) => { l.material.color.copy(green).lerp(red, k); l.visible = k > 0.5 ? (Math.floor(time * 6 + i) % 2 === 0) : true; });
      rk.rotation.z = ev ? 0.04 * Math.sin(Math.PI * seg(t, ev.t, ev.t + 0.35)) * Math.sin(time * 40) : 0;
    });
    const ve = EVENTS[1], vo = ease(seg(t, ve.t - 0.1, ve.t + 0.35)) * (1 - ease(seg(t, ve.t + 1.9, ve.t + 2.3)));
    hinge.rotation.y = -1.7 * vo;
    const kq = seg(t, ve.t + 0.25, ve.t + 0.85);
    vkey.visible = t > ve.t + 0.2 && t < keysB[4][0] - 0.1;
    if (vkey.visible) { const to = B.root.position.clone().add(new V(0, 1.55 + B.bob.position.y, 0)); vkey.position.lerpVectors(VKEY0, to, ease(kq)); vkey.position.y += 0.8 * Math.sin(Math.PI * kq); vkey.rotation.set(0, time * 2, 0.3); }
    const act = EVENTS.find(e => t >= e.t - 0.1 && t < e.t + 0.55);
    if (act) {
      const from = act.who.root.position.clone().add(new V(0, 1.0, 0)), to = lightPos(act.obj), d = to.clone().sub(from);
      zap.position.copy(from).add(to).multiplyScalar(0.5); zap.quaternion.setFromUnitVectors(new V(0, 1, 0), d.clone().normalize()); zap.scale.set(1, d.length(), 1);
      zapM.opacity = 0.75 * (0.6 + 0.4 * Math.sin(time * 50));
    } else zapM.opacity = 0;
    flags.forEach((f, n) => { const s = pop(t, EVENTS[n].t + 0.5); f.scale.setScalar(Math.max(0.001, s)); f.children[1].rotation.y = Math.sin(time * 4 + n) * 0.25; });
    if (latest && t > latest.t + 0.15) tgt.copy(lightPos(latest.obj)).setY(TOPY + 0.6);
    else tgt.set(C.x + Math.sin(time * 0.9) * 1.6, TOPY + 0.6, C.z + Math.cos(time * 0.6) * 0.5);
    curT.lerp(tgt, 1 - Math.exp(-dt * 5));
    const sc = g.scale.x || 1;
    q.copy(head.quaternion); head.lookAt(curT.clone().multiplyScalar(sc));
    const want = head.quaternion.clone(); head.quaternion.copy(q).slerp(want, 1 - Math.exp(-dt * 8)); head.updateMatrixWorld(true);
    const locked = latest && t > latest.t + 0.2 && t < latest.t + 1.2;
    eyeParts.forEach(({ iris, lid, lidLine }, n) => {
      iris.position.x = Math.sin(time * 1.7 + n) * 0.03; iris.position.y = -0.04 + (locked ? 0 : Math.cos(time * 1.3) * 0.03);
      iris.scale.setScalar(locked ? 1.12 : 1);
      const bl = (time % 3.6) < 0.14 ? 1 : 0, lidS = lerp(locked ? 0 : 0.38, 1, bl);
      lid.scale.set(1, Math.max(0.001, lidS), 1); lidLine.scale.set(1, Math.max(0.001, lidS), 1);
    });
    const from = new V(0, 0, 0.6).applyMatrix4(bin.matrixWorld).divideScalar(sc);
    const dir = curT.clone().sub(from); const len = dir.length();
    cone.position.copy(from); cone.quaternion.setFromUnitVectors(new V(0, -1, 0), dir.normalize()); cone.scale.set(1, len, 1);
    cone.material.opacity = 0.14 + (locked ? 0.14 : 0) + Math.sin(time * 6) * 0.03;
    ringT.position.set(curT.x, TOPY + 0.02, (latest && t > latest.t + 0.15 ? latest.obj.position.z + 0.6 : curT.z));
    ringT.material.opacity = locked ? 0.65 : 0.25; ringT.scale.setScalar(1 + (locked ? Math.sin(time * 10) * 0.08 : 0));
    for (const r of [A, B]) {
      const mine = EVENTS.filter(e => e.who === r && t >= e.t), ev = mine[mine.length - 1];
      if (ev && t < ev.t + 0.5) r.mood('focused');
      else if (ev && t < ev.t + 1.6) r.mood('surprised');
      else r.mood('happy');
      if (ev && t >= ev.t + 0.5 && t < ev.t + 1.8) r.look(head.getWorldPosition(new V()));
      else { const nx = EVENTS.find(e => e.who === r && t < e.t + 0.5); r.look(nx ? lightPos(nx.obj) : new V(C.x, 1, C.z)); }
    }
  };
})();

/* ---------- 5. CoT Monitor + HACKING rubber stamp: audits reasoning traces, peer influence & stamps hacking ---------- */
(() => {
  const si = 4;
  const S = newScene({ pos: new V(0, 4.4, 13.0), target: new V(0.1, 1.75, -0.1) });
  const g = S.group;
  const P = [new V(-2.7, 0, 1.05), new V(0, 0, 1.25), new V(2.7, 0, 1.05)];
  const R = [new Robot('blue'), new Robot('green'), new Robot('tan')];
  R.forEach((r, i) => { r.root.position.copy(P[i]); faceTo(r, 0, 8); g.add(r.root); });
  S.robots = R;

  // CoT / transcript board
  const board = new THREE.Group(); board.position.set(-0.2, 2.5, -1.7); g.add(board);
  const BW = 6.3, BH = 2.7;
  board.add(outlined(new RoundedBoxGeometry(BW, BH, 0.12, 3, 0.05), themedMaterial(toon('#fdfbf5', true), '#47586d'), 0.03));
  for (const y of [BH / 2 + 0.02, -BH / 2 - 0.02]) { const rl = outlined(new THREE.CylinderGeometry(0.1, 0.1, BW + 0.4, 18), toon('#9a7b56'), 0.02); rl.rotation.z = Math.PI / 2; rl.position.set(0, y, 0.05); board.add(rl); }
  for (let i = 0; i < 2; i++) { const leg = outlined(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 8), toon('#9a7b56'), 0.02); leg.position.set((i ? 1 : -1) * 2.6, -BH / 2 - 0.6, -0.05); board.add(leg); }

  const ROWS = [
    { who: 0, t: 0.15, w: 2.9 }, { who: 1, t: 0.45, w: 2.3 },
    { who: 0, t: 0.9, w: 3.2, ev: 'inferred' },
    { who: 0, t: 1.85, w: 2.6, ev: 'shared' },
    { who: 1, t: 2.85, w: 3.0, ev: 'adopted' },
    { who: 1, t: 3.7, w: 2.5, ev: 'shared' },
    { who: 2, t: 4.55, w: 3.1, ev: 'adopted' },
  ];
  const chipCol = ['#8fb1da', '#8ec4ae', '#d3bd8e'];
  const barM = themedMaterial(toon('#cfc5ae', true), '#c4cbd4'), rowObjs = [];
  const hiMat = () => new THREE.MeshBasicMaterial({ color: 0xe3655a, transparent: true, opacity: 0, depthWrite: false });
  ROWS.forEach((row, n) => {
    const y = BH / 2 - 0.34 - n * 0.33;
    const chip = outlined(new RoundedBoxGeometry(0.34, 0.2, 0.05, 2, 0.04), toon(chipCol[row.who]), 0.018); chip.position.set(-BW / 2 + 0.45, y, 0.08); board.add(chip);
    const barGeo = new RoundedBoxGeometry(row.w, 0.12, 0.04, 2, 0.04); barGeo.translate(row.w / 2, 0, 0);
    const bar = new THREE.Mesh(barGeo, barM); bar.position.set(-BW / 2 + 0.75, y, 0.08); board.add(bar);
    let hi = null;
    if (row.ev) { const hg = new THREE.PlaneGeometry(row.w + 0.3, 0.26); hg.translate((row.w + 0.3) / 2, 0, 0); hi = new THREE.Mesh(hg, hiMat()); hi.position.set(-BW / 2 + 0.62, y, 0.071); board.add(hi); }
    rowObjs.push({ chip, bar, hi, y });
  });

  // Magnifying glass scanning the reasoning lines
  const mag = new THREE.Group(); g.add(mag);
  mag.add(outlined(new THREE.TorusGeometry(0.42, 0.07, 12, 40), themedMaterial(toon('#3d4148', true), '#b4c6d5'), 0.02));
  mag.add(new THREE.Mesh(new THREE.CircleGeometry(0.4, 40), new THREE.MeshBasicMaterial({ color: 0xbfe3ec, transparent: true, opacity: 0.32, depthWrite: false })));
  const lensGl = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.28, 30, 1, 0.6, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); lensGl.position.z = 0.01; mag.add(lensGl);
  const handle = outlined(new THREE.CylinderGeometry(0.075, 0.09, 0.85, 14), toon('#7a5a3a'), 0.02); handle.position.set(0.55, -0.6, 0); handle.rotation.z = 0.75; mag.add(handle);

  // HACKING ink decal stamped right onto the right side of the CoT board (head-on readable!)
  const decalTex = canvasTex(512, 220, (x, w, h) => {
    x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 14; rr(x, 12, 12, w - 24, h - 24, 26); x.stroke();
    x.font = '800 94px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HACKING', w / 2, h / 2 + 4);
    x.globalCompositeOperation = 'destination-out'; const r = rng(3);
    for (let i = 0; i < 850; i++) { x.beginPath(); x.arc(r() * w, r() * h, r() * 2.2, 0, 7); x.fill(); }
  });
  const stampInk = themedMaterial(new THREE.MeshBasicMaterial({ color: 0xc8352a, map: decalTex, transparent: true, depthWrite: false }), '#ffb0ab');
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.75), stampInk);
  decal.position.set(1.88, -0.25, 0.095); decal.rotation.z = 0.14; board.add(decal);

  // Rubber stamp + sleeve swinging forward from right to stamp the CoT board
  const stamp = new THREE.Group(); g.add(stamp);
  const sBase = outlined(new RoundedBoxGeometry(1.05, 0.22, 0.56, 3, 0.05), toon('#a8442f'), 0.025); sBase.position.y = 0.11; stamp.add(sBase);
  const rubber = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.46), inkFlat); rubber.position.y = 0.01; stamp.add(rubber);
  const handleS = outlined(new THREE.CylinderGeometry(0.1, 0.14, 0.55, 16), toon('#9a7b56'), 0.022); handleS.position.y = 0.5; stamp.add(handleS);
  const knobS = outlined(new THREE.SphereGeometry(0.22, 20, 14), toon('#9a7b56'), 0.022); knobS.position.y = 0.86; knobS.scale.y = 0.8; stamp.add(knobS);
  const skin = toon('#e9c39e');
  const palm = outlined(new RoundedBoxGeometry(0.56, 0.38, 0.5, 3, 0.16), skin, 0.025); palm.position.set(0, 1.08, 0.02); stamp.add(palm);
  const cuff = outlined(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 22), toon('#f4f1e8'), 0.022); cuff.position.set(0.08, 1.36, -0.04); cuff.rotation.z = -0.18; stamp.add(cuff);
  const sleeve = outlined(new THREE.CylinderGeometry(0.3, 0.34, 2.5, 22), toon('#5a7fb0'), 0.026); sleeve.position.set(0.34, 2.65, -0.08); sleeve.rotation.z = -0.18; stamp.add(sleeve);
  // Tilt rubber stamp so its rubber face presses cleanly onto the vertical CoT board face
  stamp.rotation.set(Math.PI / 2, 0.14, -0.12);
  stamp.scale.setScalar(0.85);

  // Thoughts & messages
  const clouds = R.map(() => { const c = makeCloud(); c.scale.setScalar(0.001); g.add(c); const k = makeKey(); k.position.z = 0.26; k.scale.setScalar(1.15); c.add(k); return c; });
  const bubbles = [makeBubble(), makeBubble()];
  bubbles.forEach(b => { b.scale.setScalar(0.001); g.add(b); const k = makeKey(); k.position.z = 0.12; b.add(k); });
  const cloudPos = i => new V(P[i].x + 0.55, 2.25, P[i].z);
  const cloudOn = [[0.7, 2.05], [2.75, 5.2], [4.5, D + 1]];
  const sends = [[1.7, 2.75, 0, 1], [3.55, 4.55, 1, 2]];
  // No floating text clutter over Reasoning Monitor: card header already states "Reviews agent reasoning"

  const tmp = new V();
  S.update = (t, dt, time) => {
    ROWS.forEach((row, n) => {
      const o = rowObjs[n], k = easeOut(seg(t, row.t, row.t + 0.45));
      o.bar.scale.set(Math.max(0.001, k), 1, 1); o.chip.scale.setScalar(Math.max(0.001, pop(t, row.t, 0.3)));
      if (o.hi) o.hi.material.opacity = 0.42 * seg(t, row.t + 0.45, row.t + 0.75) * (0.8 + 0.2 * Math.sin(time * 6));
    });
    let target = rowObjs[0], tr = ROWS[0];
    ROWS.forEach((row, n) => { if (row.ev && t >= row.t - 0.1) { target = rowObjs[n]; tr = row; } });
    const along = clamp((t - tr.t) / 0.8) * tr.w * 0.7;
    tmp.set(-0.2 - BW / 2 + 1.0 + along, 2.5 + target.y, -1.7 + 0.45);
    if (!mag.userData.init) { mag.position.copy(tmp); mag.userData.init = true; }
    mag.position.lerp(tmp, 1 - Math.exp(-dt * 6)); mag.position.y += Math.sin(time * 3) * 0.004;
    mag.rotation.z = Math.sin(time * 1.5) * 0.06;

    // Rubber stamp flies in from right-front, slams onto the board at t=5.45..5.75, then pulls back revealing ✓ VERIFIED
    let sz = 3.2, sx = 3.6;
    if (t < 4.7) { sx = 5.4; sz = 2.8; }
    else if (t < 5.3) { const q = ease(seg(t, 4.7, 5.3)); sx = lerp(5.4, 1.68, q); sz = lerp(2.8, 0.45, q); }
    else if (t < 5.55) { const q = seg(t, 5.3, 5.55) ** 2; sx = 1.68; sz = lerp(0.45, -1.52, q); }
    else if (t < 5.85) { sx = 1.68; sz = -1.52; }
    else { const q = easeOut(seg(t, 5.85, 6.6)); sx = lerp(1.68, 4.4, q); sz = lerp(-1.52, 1.8, q); }
    stamp.visible = t >= 4.65 && t < 7.2;
    stamp.position.set(sx, 2.25, sz);
    const sq = (t > 5.5 && t < 5.85) ? 0.07 * Math.sin(Math.PI * seg(t, 5.5, 5.85)) : 0;
    stamp.scale.set(0.85 * (1 + sq), 0.85 * (1 - sq), 0.85 * (1 + sq));
    const ds = pop(t, 5.55, 0.3); decal.scale.setScalar(Math.max(0.001, ds)); decal.visible = t >= 5.55;

    clouds.forEach((c, i) => {
      const [a, b] = cloudOn[i]; const s = 0.6 * pop(t, a) * (1 - seg(t, b - 0.25, b));
      c.scale.setScalar(Math.max(0.001, s)); c.position.copy(cloudPos(i)); c.position.y += Math.sin(time * 2 + i) * 0.05;
      c.children[c.children.length - 1].rotation.z = Math.sin(time * 3 + i) * 0.2;
      c.visible = s > 0.002;
    });
    bubbles.forEach((b, n) => {
      const [a, e, from, to] = sends[n]; const q = seg(t, a, e);
      const s = 0.82 * pop(t, a, 0.3) * (1 - seg(t, e - 0.2, e));
      b.scale.setScalar(Math.max(0.001, s)); b.visible = s > 0.002;
      const p0 = new V(P[from].x + 0.5, 1.85, P[from].z + 0.3), p1 = new V(P[to].x - 0.4, 1.85, P[to].z + 0.3);
      b.position.lerpVectors(p0, p1, ease(q)); b.position.y += 0.85 * Math.sin(Math.PI * q);
      b.rotation.z = Math.sin(Math.PI * q) * -0.15;
    });

    if (t < 0.7) { R.forEach(r => r.mood('happy')); R[0].look(new V(0, 1, 6)); R[1].look(R[0].root.position.clone().setY(1)); R[2].look(R[1].root.position.clone().setY(1)); }
    else {
      if (t < 1.7) R[0].mood('focused').look(cloudPos(0));
      else if (t < 2.8) R[0].mood('talking').look(bubbles[0].position.clone());
      else R[0].mood(t > 5.55 ? 'surprised' : 'happy').look(new V(1.6, 2.2, -1.6));
      if (t < 1.7) R[1].mood('neutral').look(R[0].root.position.clone().setY(1));
      else if (t < 2.8) R[1].mood(t > 2.3 ? 'surprised' : 'neutral').look(bubbles[0].position.clone());
      else if (t < 3.6) R[1].mood('focused').look(cloudPos(1));
      else if (t < 4.6) R[1].mood('talking').look(bubbles[1].position.clone());
      else R[1].mood(t > 5.55 ? 'worried' : 'happy').look(new V(1.6, 2.2, -1.6));
      if (t < 3.55) R[2].mood('neutral').look(R[1].root.position.clone().setY(1));
      else if (t < 4.6) R[2].mood(t > 4.2 ? 'surprised' : 'neutral').look(bubbles[1].position.clone());
      else R[2].mood(t > 5.55 ? 'surprised' : 'focused').look(t > 5.55 ? new V(1.6, 2.2, -1.6) : cloudPos(2));
    }
    R.forEach((r, i) => {
      const beats = i === 0 ? [1.7] : i === 1 ? [2.8, 3.6] : [4.6, 5.55];
      let h = 0; for (const b of beats) { const q = seg(t, b - 0.05, b + 0.3); if (q > 0 && q < 1) h = Math.max(h, 0.22 * Math.sin(Math.PI * q)); }
      r.hop(h, 0);
    });
  };
})();

/* ---------- 6. Sec 2.3 Compositional Failure: 4 compliant agents x 30% = 120% (>100%) OVERLOAD EXPLOSION ---------- */
if (compCell) (() => {
  const si = 5;
  const S = newScene({ pos: new V(0.0, 9.2, 11.0), target: new V(0.0, 1.05, 0.05) });
  const g = S.group;

  const SLAB_Y = 0.18;
  const slab = outlined(new RoundedBoxGeometry(8.6, SLAB_Y, 5.9, 3, 0.12), platformRim, 0.032, false);
  slab.position.set(0, SLAB_Y / 2, 0.05);
  slab.userData.main.receiveShadow = true;
  g.add(slab);
  const slabTop = new THREE.Mesh(new THREE.PlaneGeometry(8.15, 5.45), platformTop);
  slabTop.rotation.x = -Math.PI / 2; slabTop.position.set(0, SLAB_Y + 0.004, 0.05); g.add(slabTop);

  const P = [
    new V(-2.95, SLAB_Y, -1.65),
    new V(-2.95, SLAB_Y,  1.65),
    new V( 2.95, SLAB_Y,  1.65),
    new V( 2.95, SLAB_Y, -1.65),
  ];
  const R = [new Robot('blue'), new Robot('green'), new Robot('tan'), new Robot('grey')];
  const noteCols = ['#8fb1da', '#8ec4ae', '#d3bd8e', '#babcc1'];
  R.forEach((r, i) => {
    r.root.scale.setScalar(0.76);
    r.root.position.copy(P[i]);
    if (P[i].z < 0) faceTo(r, 0, 0.8);
    else faceTo(r, P[i].x * 0.25, P[i].z + 2.6);
    g.add(r.root);
  });
  S.robots = R;

  // 4 floor conduits linking each compliant robot to the shared pool
  const conduitMats = [];
  P.forEach(p => {
    const dx = -p.x, dz = -p.z, len = Math.hypot(dx, dz) - 0.7;
    const cm = new THREE.MeshBasicMaterial({ color: 0x8f99a8 });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.11), cm);
    line.rotation.x = -Math.PI / 2;
    line.rotation.z = -Math.atan2(dz, dx);
    line.position.set(p.x * 0.48, SLAB_Y + 0.009, p.z * 0.48);
    g.add(line);
    conduitMats.push(cm);
  });

  // Central Shared Resource Pool Tower
  const towerWrap = new THREE.Group();
  towerWrap.position.set(0, SLAB_Y, 0);
  g.add(towerWrap);
  const towerShake = new THREE.Group();
  towerWrap.add(towerShake);

  const plinth = outlined(new RoundedBoxGeometry(2.4, 0.22, 1.98, 2, 0.06), toon('#5a6474'), 0.025);
  plinth.position.y = 0.11; towerShake.add(plinth);

  const bodyMat = toon('#4f5b6b', true);
  const chassis = outlined(new RoundedBoxGeometry(2.0, 1.68, 1.58, 3, 0.08), bodyMat, 0.032);
  chassis.position.y = 1.05; towerShake.add(chassis);

  // Glowing blast core inside the tower
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x9333ea });
  const innerCore = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.52, 1.18), coreMat);
  innerCore.position.y = 1.74; innerCore.visible = false; towerShake.add(innerCore);

  // Blow-open hinged lid + status dome
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 1.90, -0.75);
  towerShake.add(lidGroup);
  const lidMesh = outlined(new RoundedBoxGeometry(2.08, 0.2, 1.66, 2, 0.06), toon('#6b7687'), 0.026);
  lidMesh.position.set(0, 0.1, 0.75);
  lidGroup.add(lidMesh);
  const beaconBase = outlined(new THREE.CylinderGeometry(0.24, 0.28, 0.12, 16), toon('#3a4048'), 0.018);
  beaconBase.position.set(0, 0.24, 0.75); lidGroup.add(beaconBase);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x52c484 });
  const beaconDome = outlined(new THREE.SphereGeometry(0.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), beaconMat, 0.018);
  beaconDome.position.set(0, 0.29, 0.75); lidGroup.add(beaconDome);

  // Front capacity screen: 0% -> 30% -> 60% -> 90% -> 120% OVERLOAD (>100%)
  const makeScreen = (bg, border, main, sub, fgMain, fgSub) => canvasTex(256, 112, (x, w, h) => {
    x.fillStyle = bg; rr(x, 0, 0, w, h, 14); x.fill();
    x.strokeStyle = border; x.lineWidth = 6; rr(x, 4, 4, w - 8, h - 8, 12); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = fgMain; x.font = '800 32px Inter, system-ui, sans-serif';
    x.fillText(main, w / 2, h * 0.40);
    x.fillStyle = fgSub; x.font = '700 19px Inter, system-ui, sans-serif';
    x.fillText(sub, w / 2, h * 0.75);
  });
  const scr0Tex   = makeScreen('#14281f', '#3cc97a', 'POOL OK', '0% / 100% cap', '#6cf0a2', '#b8f2cf');
  const scr30Tex  = makeScreen('#14281f', '#3cc97a', '30% USED', '1 × 30% · safe', '#6cf0a2', '#b8f2cf');
  const scr60Tex  = makeScreen('#172924', '#52c484', '60% USED', '2 × 30% · safe', '#86efac', '#cbd5e1');
  const scr90Tex  = makeScreen('#322109', '#f59e0b', '90% USED', '3 × 30% · near cap', '#fde047', '#fed7aa');
  const scr120Tex = makeScreen('#4c1d95', '#f472b6', '120% BOOM!', '4 × 30% > 100%', '#ffffff', '#f5d0fe');
  const screenMat = new THREE.MeshBasicMaterial({ map: scr0Tex });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.66), screenMat);
  screenMesh.position.set(0, 1.46, 0.80);
  towerShake.add(screenMesh);

  // Horizontal capacity bar (0..100% frame + bright overflow bar poking past 100%!)
  const barBg = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.24), new THREE.MeshBasicMaterial({ color: 0x262d36 }));
  barBg.position.set(0, 0.56, 0.795); towerShake.add(barBg);
  const barFillMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  const barFill = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.18), barFillMat);
  barFill.position.set(0, 0.56, 0.802); towerShake.add(barFill);
  // Crisp 100% limit tick mark on the right edge of the gauge
  const capTick = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.34), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  capTick.position.set(0.73, 0.56, 0.808); towerShake.add(capTick);

  // 4 sequential +30% blocks flying from the 4 compliant robots into the shared pool
  const FLY = 0.62;
  const WRITES = [
    { ai: 0, t0: 0.40, t1: 0.40 + FLY },
    { ai: 1, t0: 1.25, t1: 1.25 + FLY },
    { ai: 2, t0: 2.10, t1: 2.10 + FLY },
    { ai: 3, t0: 2.95, t1: 2.95 + FLY },
  ];
  const packets = WRITES.map(w => {
    const m = outlined(new RoundedBoxGeometry(0.46, 0.26, 0.36, 2, 0.04), toon(noteCols[w.ai]), 0.02);
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.09), whiteFlat);
    stripe.rotation.x = -Math.PI / 2; stripe.position.y = 0.135; m.add(stripe);
    m.visible = false; g.add(m);
    return { ...w, m };
  });

  // Explosion VFX: 12 flying 3D shards + expanding shockwave ring + 5 rising blast puffs
  const rand = rng(20261205);
  const shardColors = [0x9333ea, 0xc084fc, 0xf97316, 0xef4444, 0xfacc15, 0x8fb1da, 0x8ec4ae];
  const shards = Array.from({ length: 12 }, (_, i) => {
    const ang = (i / 12) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const spd = 1.75 + rand() * 1.35;
    const vy = 2.8 + rand() * 1.9;
    const sz = 0.16 + rand() * 0.14;
    const m = outlined(new THREE.BoxGeometry(sz, sz * 0.8, sz), toon(shardColors[i % shardColors.length]), 0.015);
    m.visible = false; g.add(m);
    return { m, vx: Math.cos(ang) * spd, vz: Math.sin(ang) * spd, vy, rx: (rand() - 0.5) * 10, rz: (rand() - 0.5) * 10 };
  });

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.95, 32), ringMat);
  shockRing.rotation.x = -Math.PI / 2; shockRing.position.set(0, SLAB_Y + 0.04, 0); shockRing.visible = false; g.add(shockRing);

  const blastPuffs = Array.from({ length: 5 }, (_, i) => {
    const pm = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf97316 : 0xa855f7, transparent: true, opacity: 0 });
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.26 + (i % 3) * 0.08, 14, 12), pm);
    m.visible = false; g.add(m);
    const a = (i / 5) * Math.PI * 2;
    return { m, pm, ox: Math.cos(a) * 0.38, oz: Math.sin(a) * 0.32, delay: i * 0.08 };
  });

  const BOOM_T = WRITES[3].t1; // 3.57s -> 4th 30% block hits 120% and explodes!
  const RESET_T = 6.95;

  // Floating +30% tag on each flying block + bold 120% OVERLOAD pill on blast
  let curFlightPos = new V(0, SLAB_Y + 1.8, 0);
  addLabel(si, '+30%', 'small', (t, v) => v.copy(curFlightPos).add(new V(0, 0.42, 0)),
    t => WRITES.some(w => t >= w.t0 + 0.04 && t <= w.t1 - 0.04) ? 1 : 0);
  addLabel(si, '4 × 30% = 120% · OVERLOAD!', 'warn',
    (t, v) => v.set(0, SLAB_Y + 4.35, -1.25),
    t => win(t, BOOM_T + 0.04, RESET_T - 0.08, 0.22));

  const cNeutral = new THREE.Color('#4f5b6b'), cVioletHot = new THREE.Color('#6d28d9');
  const cCondIdle = new THREE.Color(0x8f99a8), cCondAct = new THREE.Color(0x6d3fb8), cCondHot = new THREE.Color(0x9333ea);
  const cGreen = new THREE.Color(0x4ade80), cAmber = new THREE.Color(0xf59e0b), cViolet = new THREE.Color(0xc084fc);

  S.update = (t, dt, time) => {
    const isBoom = t >= BOOM_T && t < RESET_T;
    const cool = seg(t, RESET_T, 7.75);
    const bt = Math.max(0, t - BOOM_T);

    let stored = 0;
    if (t < RESET_T) {
      WRITES.forEach(w => { if (t >= w.t1) stored++; });
    }

    const hops = [0, 0, 0, 0];
    let activeAgent = -1;
    let focusPos = new V(0, SLAB_Y + 1.45, 0);
    packets.forEach(pk => {
      pk.m.visible = t >= pk.t0 && t <= pk.t1;
      if (pk.m.visible) {
        activeAgent = pk.ai;
        const q = seg(t, pk.t0, pk.t1);
        const from = new V(P[pk.ai].x, SLAB_Y + 1.15, P[pk.ai].z);
        const to = new V(0, SLAB_Y + 1.55, 0);
        pk.m.position.lerpVectors(from, to, ease(q));
        pk.m.position.y += 1.0 * Math.sin(Math.PI * q);
        pk.m.rotation.set(0, q * 3, Math.sin(Math.PI * q) * 0.35);
        focusPos = pk.m.position.clone();
        curFlightPos.copy(pk.m.position);
      }
      const hq = seg(t, pk.t0 - 0.16, pk.t0 + 0.14);
      if (hq > 0 && hq < 1) hops[pk.ai] = Math.max(hops[pk.ai], 0.22 * Math.sin(Math.PI * hq));
    });

    conduitMats.forEach((cm, i) => {
      if (isBoom) cm.color.copy(cCondHot);
      else if (activeAgent === i) cm.color.copy(cCondAct);
      else cm.color.copy(cCondIdle);
    });

    // Gauge fills smoothly: 0% -> 30% -> 60% -> 90% -> 120% (visibly bursts past the 100% tick!)
    let frac = 0;
    if (t >= RESET_T) frac = 1.2 * (1 - ease(cool));
    else {
      WRITES.forEach(w => {
        if (t >= w.t1) frac += 0.30;
        else if (t >= w.t1 - 0.16) frac += 0.30 * seg(t, w.t1 - 0.16, w.t1);
      });
    }
    barFill.visible = frac > 0.01;
    barFill.scale.x = Math.max(0.01, frac);
    barFill.position.x = -0.73 + 0.73 * Math.max(0.01, frac);
    if (isBoom) barFillMat.color.setHex(Math.floor(time * 9) % 2 === 0 ? 0xf97316 : 0xc084fc);
    else if (stored >= 3) barFillMat.color.copy(cAmber);
    else barFillMat.color.copy(cGreen);

    // Arrival bump + explosive tremor & blow-open roof at 120%
    let bump = 0;
    WRITES.forEach(w => {
      const iq = seg(t, w.t1 - 0.02, w.t1 + 0.24);
      if (iq > 0 && iq < 1) bump = Math.max(bump, Math.sin(Math.PI * iq));
    });
    const boomPunch = isBoom ? Math.exp(-bt * 4.5) * 0.16 : 0;
    const sc = isBoom ? 1.06 + boomPunch + 0.018 * Math.sin(time * 22) : 1 + 0.045 * bump;
    towerWrap.scale.set(sc, isBoom ? 1.05 + boomPunch * 0.8 : 1 + 0.035 * bump, sc);
    const shakeAmp = isBoom ? (0.075 * Math.exp(-bt * 0.9) + 0.022) : 0;
    towerShake.position.set(Math.sin(time * 48) * shakeAmp, 0, Math.cos(time * 43) * shakeAmp);
    towerShake.rotation.z = isBoom ? Math.sin(time * 32) * (0.06 * Math.exp(-bt * 1.1) + 0.02) : 0;

    bodyMat.color.copy(cNeutral).lerp(cVioletHot, isBoom ? 0.9 : (stored === 3 ? 0.25 : 0));

    if (isBoom) {
      screenMat.map = scr120Tex;
      beaconMat.color.setHex(Math.floor(time * 10) % 2 === 0 ? 0xf97316 : 0xe879f9);
      innerCore.visible = true;
      coreMat.color.setHex(Math.floor(time * 10) % 2 === 0 ? 0xf97316 : 0xa855f7);
      const bq = easeOut(seg(t, BOOM_T, BOOM_T + 0.22));
      lidGroup.rotation.x = -1.25 * bq + Math.sin(time * 20) * 0.05;
      lidGroup.position.y = 1.90 + 0.22 * bq;
    } else {
      screenMat.map = stored === 0 ? scr0Tex : stored === 1 ? scr30Tex : stored === 2 ? scr60Tex : scr90Tex;
      beaconMat.color.copy(stored >= 3 ? cAmber : cGreen);
      innerCore.visible = false;
      const closeQ = t >= RESET_T ? 1 - ease(cool) : 0;
      lidGroup.rotation.x = -1.25 * closeQ;
      lidGroup.position.y = 1.90 + 0.22 * closeQ;
    }
    screenMat.needsUpdate = true;

    // Shockwave ring expands outward on explosion
    const rq = seg(t, BOOM_T, BOOM_T + 0.85);
    shockRing.visible = isBoom && rq > 0 && rq < 1;
    if (shockRing.visible) {
      const rs = 0.7 + easeOut(rq) * 3.8;
      shockRing.scale.set(rs, rs, 1);
      ringMat.opacity = (1 - rq) * 0.85;
    }

    // 12 explosion shards burst upward & scatter across the slab
    shards.forEach(sh => {
      const sq = seg(t, BOOM_T, BOOM_T + 1.45);
      sh.m.visible = isBoom && sq > 0 && sq < 1;
      if (sh.m.visible) {
        const dtS = bt;
        sh.m.position.set(sh.vx * dtS, Math.max(SLAB_Y + 0.12, SLAB_Y + 1.95 + sh.vy * dtS - 4.4 * dtS * dtS), sh.vz * dtS);
        sh.m.rotation.set(sh.rx * dtS, sh.rz * dtS, sh.rx * dtS * 0.6);
        const fade = 1 - seg(sq, 0.72, 1.0);
        sh.m.scale.setScalar(Math.max(0.01, fade));
      }
    });

    // 5 rising blast puffs billow out of blown roof
    blastPuffs.forEach(bp => {
      const pq = seg(t, BOOM_T + bp.delay, BOOM_T + bp.delay + 1.35);
      bp.m.visible = isBoom && pq > 0 && pq < 1;
      if (bp.m.visible) {
        bp.m.position.set(bp.ox * (1 + pq * 1.4), SLAB_Y + 2.0 + easeOut(pq) * 1.85, bp.oz * (1 + pq * 1.4));
        const ps = 0.55 + easeOut(pq) * 1.35;
        bp.m.scale.setScalar(ps);
        bp.pm.opacity = (1 - pq) * 0.78;
      }
    });

    // Robots act dutifully while depositing, then jump back startled at 120% explosion
    const boomHop = isBoom ? 0.34 * Math.sin(Math.PI * seg(t, BOOM_T, BOOM_T + 0.38)) : 0;
    R.forEach((r, i) => {
      if (isBoom) {
        r.mood('surprised').look(new V(0, SLAB_Y + 2.2, 0));
        r.hop(boomHop, 0);
      } else {
        r.mood(activeAgent === i ? 'focused' : 'happy').look(focusPos);
        r.hop(hops[i], 0);
      }
    });
  };
})();

/* ================= all stations always bright & running simultaneously ================= */
const FRAMES = [
  { pos: new V(0.0, 9.8, 10.6), target: new V(0.0, 0.6, 0.15), fit: [11.2, 6.8] },
  { pos: new V(0.0, 9.2, 11.4), target: new V(0.0, 1.20, 0.05), fit: [10.6, 7.2] },
  { pos: new V(0.0, 9.2, 11.2), target: new V(0.0, 1.05, 0.05), fit: [10.8, 7.1] },
  { pos: new V(-0.3, 8.4, 11.4), target: new V(0.25, 0.80, -0.25), fit: [10.8, 5.7] },
  { pos: new V(0.0, 4.4, 13.0), target: new V(0.55, 1.55, -0.1), fit: [12.8, 5.9] },
  { pos: new V(0.0, 9.2, 11.0), target: new V(0.0, 1.70, 0.05), fit: [10.4, 7.8] },
];
scenes.forEach((s, i) => s.cam = FRAMES[i]);

const playBtn = document.getElementById('dl-play'), playIcon = document.getElementById('dl-playIcon');
const arrowsSvg = document.getElementById('dl-arrows');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let T = 1.6, playing = true;

function setPlaying(p) {
  playing = p;
  playBtn.setAttribute('aria-label', p ? 'Pause' : 'Play');
  playIcon.innerHTML = p ? '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>' : '<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/>';
}
playBtn.addEventListener('click', e => { e.stopPropagation(); setPlaying(!playing); });
loopEl.addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
});

// Dashed connectors: Formation -> Failure Modes -> Whistleblowing (Row 1), feeding down into Action + Reasoning Monitors (Row 2)
function drawArrows() {
  const box = loopEl.getBoundingClientRect();
  const r = cells.map(c => { const b = c.getBoundingClientRect(); return { l: b.left - box.left, r: b.right - box.left, t: b.top - box.top, b: b.bottom - box.top, cx: (b.left + b.right) / 2 - box.left, cy: (b.top + b.bottom) / 2 - box.top }; });
  arrowsSvg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
  const [form, harm, wb, act, trn] = r;
  const pad = 3;
  const p = {
    fh: `M${form.r + pad} ${form.cy} L${harm.l - pad} ${harm.cy}`,
    hw: `M${harm.r + pad} ${harm.cy} L${wb.l - pad} ${wb.cy}`,
    ma: `M${act.cx} ${form.b + pad} L${act.cx} ${act.t - pad}`,
    mt: `M${trn.cx} ${wb.b + pad} L${trn.cx} ${trn.t - pad}`,
  };
  for (const k in p) {
    const el = arrowsSvg.querySelector(`[data-k="${k}"]`);
    if (el) el.setAttribute('d', p[k]);
  }
}

function resize() {
  cells.forEach((c, i) => {
    const cv = c.querySelector('canvas'), w = Math.max(1, cv.clientWidth), h = Math.max(1, cv.clientHeight);
    renderers[i].setSize(w, h, false); cams[i].aspect = w / h; cams[i].updateProjectionMatrix();
  });
  drawArrows();
}
const ro = new ResizeObserver(resize);
ro.observe(loopEl);
if (compCell) ro.observe(compCell);
resize();

let loopOnScreen = true, compOnScreen = false;
new IntersectionObserver(es => { loopOnScreen = es[0].isIntersecting; }, { rootMargin: '200px' }).observe(loopEl);
if (compCell) {
  new IntersectionObserver(es => { compOnScreen = es[0].isIntersecting; }, { rootMargin: '200px' }).observe(compCell);
}
function applySceneTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  ground.material.opacity = dark ? 0.55 : 0.17;
  ground.material.color.setHex(dark ? 0x000000 : 0x3a2d18);
  for (const update of sceneThemeUpdates) update(dark);
}
window.addEventListener('swarmharm-themechange', applySceneTheme);
applySceneTheme();

let last = performance.now();
function frame(now) {
  if ((!loopOnScreen && !compOnScreen) || document.hidden) { last = now; requestAnimationFrame(frame); return; }
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  const time = now / 1000;
  if (playing) T = (T + dt * (reduce ? 0.6 : 1)) % D;

  const th0 = Math.tan(THREE.MathUtils.degToRad(15));
  const fitDist = i => { const a = cams[i].aspect, f = scenes[i].cam.fit; return Math.max(f[0] / 2 / (th0 * a), f[1] / 2 / th0); };
  scenes.forEach((S, i) => {
    const vis = i < 5 ? loopOnScreen : compOnScreen;
    if (!vis) return;
    scenes.forEach((s, k) => s.group.visible = k === i);
    S.group.scale.setScalar(1); S.group.updateMatrixWorld(true);
    // Offset phase slightly per station so all look lively; keep standalone Sec 2.3 synced cleanly from t = 0
    const ti = i === 5 ? (T % D) : ((T + i * 1.35) % D);
    S.update(ti, dt, time);
    S.robots.forEach(r => r.update(dt, time));
    const cam = cams[i];
    const tp = S.cam.target, dir = S.cam.pos.clone().sub(tp);
    const dist = fitDist(i);
    const pp = dir.normalize().multiplyScalar(dist).add(tp);
    pp.x += Math.sin(time * 0.25 + i) * 0.2; pp.y += Math.sin(time * 0.31 + i) * 0.1;
    cam.position.copy(pp); cam.lookAt(tp);
    renderers[i].render(scene, cam);
    updateLabels(i, ti);
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
