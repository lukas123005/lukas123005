// CRT promo – deterministic 3D scene. window.renderAt(t) draws the frame at time t (s).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1920, H = 1080;
const GREEN = new THREE.Color(0x19c37d), RED = new THREE.Color(0xe5484d);
const GOLD = new THREE.Color(0xd8b46a), BLUE = new THREE.Color(0x4f8dff);
const FLOOR = -0.4;
const CUTS = [19.0, 27.0, 33.0];

// ---------------------------------------------------------------- helpers
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const eo = p => 1 - Math.pow(1 - clamp(p), 3);
const eio = p => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const prog = (t, s, d) => clamp((t - s) / d);
const smooth = p => { p = clamp(p); return p * p * (3 - 2 * p); };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function keyed(keys, vals, u) {           // smoothstep-interpolated path
  if (u <= keys[0]) return vals[0];
  for (let i = 1; i < keys.length; i++) if (u <= keys[i]) return lerp(vals[i - 1], vals[i], smooth((u - keys[i - 1]) / (keys[i] - keys[i - 1])));
  return vals[vals.length - 1];
}
function camPath(t, keys) {                // keys: [time, [px,py,pz], [tx,ty,tz]]
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const p = eio((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
    const a = keys[i - 1], b = keys[i];
    return [a[1].map((v, k) => lerp(v, b[1][k], p)), a[2].map((v, k) => lerp(v, b[2][k], p))];
  }
  const k = keys[keys.length - 1]; return [k[1], k[2]];
}

// ---------------------------------------------------------------- renderer
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const BG = new THREE.Color(0x05060a);
scene.background = BG; scene.fog = new THREE.FogExp2(0x05060a, 0.028);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 400);

scene.add(new THREE.AmbientLight(0x8090b0, 0.25));
const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(4, 9, 6); scene.add(key);
const rimG = new THREE.PointLight(0xd8b46a, 30, 30, 2); rimG.position.set(-6, 4, -4); scene.add(rimG);
const rimB = new THREE.PointLight(0x3c6bff, 26, 30, 2); rimB.position.set(7, 3, -5); scene.add(rimB);

// floor: real mirror reflections, darkened by a translucent vignette sheet + faint grid
const mirror = new Reflector(new THREE.PlaneGeometry(400, 400), { textureWidth: W / 2, textureHeight: H / 2, color: 0x3a3d46, clipBias: 0.003 });
mirror.rotation.x = -Math.PI / 2; mirror.position.y = FLOOR; scene.add(mirror);
const dimMat = new THREE.MeshBasicMaterial({ color: 0x05060a, transparent: true, opacity: 0.68, depthWrite: false });
const dim = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), dimMat); dim.rotation.x = -Math.PI / 2; dim.position.y = FLOOR + 0.002; scene.add(dim);
const grid = new THREE.GridHelper(400, 400, 0x2a2e38, 0x161920);
grid.material.transparent = true; grid.material.opacity = 0.5; grid.position.y = FLOOR + 0.004; scene.add(grid);

// ---------------------------------------------------------------- materials & sprites
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

function makePoints(n, color, size) {     // per-point alpha + size, additive, soft discs
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(n), 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color.clone().multiplyScalar(2.2) }, uSize: { value: size }, uMap: { value: dot } },
    vertexShader: `attribute float aAlpha; attribute float aSize; varying float vA; uniform float uSize;
      void main(){ vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=uSize*aSize*(300./-mv.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform sampler2D uMap; varying float vA;
      void main(){ float a=texture2D(uMap,gl_PointCoord).a*vA; if(a<.003) discard; gl_FragColor=vec4(uColor*a,a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false
  });
  const p = new THREE.Points(geo, mat); p.frustumCulled = false; return p;
}

function textSprite(text, { color = '#e9c983', size = 64, weight = 800, height = 0.32, track = 6, glow = true } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `${weight} ${size}px Inter`;
  const chars = [...text]; let w = 0; for (const ch of chars) w += g.measureText(ch).width + track; w -= track;
  c.width = Math.ceil(w + size); c.height = Math.ceil(size * 1.6);
  g.font = `${weight} ${size}px Inter`; g.textBaseline = 'middle'; g.fillStyle = color;
  if (glow) { g.shadowColor = color; g.shadowBlur = size * 0.35; }
  let x = size / 2; for (const ch of chars) { g.fillText(ch, x, c.height / 2); x += g.measureText(ch).width + track; }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false });
  const s = new THREE.Sprite(m); s.scale.set(height * c.width / c.height, height, 1); s.userData.aspect = c.width / c.height; return s;
}

// ---------------------------------------------------------------- candle
class Candle {
  constructor(w = 0.9, wick = 0.04) {
    this.g = new THREE.Group(); this.w = w;
    this.mat = new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.18, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x000000, emissiveIntensity: 0.6, transparent: true });
    this.body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), this.mat);
    this.edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true });
    this.edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), this.edgeMat);
    this.wickMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true });
    this.wick = new THREE.Mesh(new THREE.CylinderGeometry(wick, wick, 1, 14), this.wickMat);
    this.g.add(this.body, this.edges, this.wick);
  }
  set(o, c, h, l, alpha = 1, glow = 1) {
    const col = c >= o ? GREEN : RED, bh = Math.max(Math.abs(c - o), 0.025), y = (o + c) / 2;
    this.mat.color.copy(col).multiplyScalar(0.28); this.mat.emissive.copy(col); this.mat.emissiveIntensity = 0.42 * glow;
    this.edgeMat.color.copy(col).multiplyScalar(2.6 * glow); this.wickMat.color.copy(col).multiplyScalar(1.9 * glow);
    this.mat.opacity = this.edgeMat.opacity = this.wickMat.opacity = alpha;
    for (const m of [this.body, this.edges]) { m.scale.set(this.w, bh, this.w); m.position.y = y; }
    this.wick.scale.y = Math.max(h - l, 0.001); this.wick.position.y = (h + l) / 2;
    this.g.visible = alpha > 0.001;
  }
}
// candle that "trades" along a price path f(u)
function liveOHLC(keys, vals, u) {
  const o = vals[0]; let h = o, l = o;
  for (let i = 0; i <= 48; i++) { const v = keyed(keys, vals, u * i / 48); h = Math.max(h, v); l = Math.min(l, v); }
  return [o, keyed(keys, vals, u), h, l];
}
function crossTime(keys, vals, level, t0, dur, dir) {
  let prev = keyed(keys, vals, 0);
  for (let i = 1; i <= 400; i++) { const v = keyed(keys, vals, i / 400); if ((dir > 0 && prev < level && v >= level) || (dir < 0 && prev > level && v <= level)) return t0 + dur * i / 400; prev = v; }
  return t0 + dur;
}

// ---------------------------------------------------------------- level line (laser + light sheet + label)
function makeLevel(color, label, len = 14) {
  const g = new THREE.Group();
  const laser = new THREE.Mesh(new THREE.BoxGeometry(len, 0.022, 0.022), new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(4), toneMapped: false, transparent: true }));
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 64; const sg = sc.getContext('2d');
  const gr = sg.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  sg.fillStyle = gr; sg.fillRect(0, 0, 256, 64);
  const gx = sg.getImageData(0, 0, 256, 64); for (let x = 0; x < 256; x++) { const f = Math.sin(Math.PI * x / 255); for (let y = 0; y < 64; y++) gx.data[(y * 256 + x) * 4 + 3] *= f; } sg.putImageData(gx, 0, 0);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(len, 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), color: color.clone().multiplyScalar(0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  sheet.rotation.x = -Math.PI / 2;
  const s = textSprite(label, { color: '#' + color.getHexString(), size: 56, height: 0.26 });
  s.position.set(-len / 2 + 0.2 + s.scale.x / 2, 0.28, 0);
  g.add(laser, sheet, s); g.userData = { laser, sheet, label: s, len };
  g.setReveal = (p, inten = 1) => {
    p = clamp(p); g.visible = p > 0.001; laser.scale.x = Math.max(p, 0.001); sheet.scale.x = Math.max(p, 0.001);
    laser.material.opacity = Math.min(1, p * 3) * inten; sheet.material.opacity = 0.9 * p * inten;
    s.material.opacity = clamp((p - 0.5) * 2) * Math.min(inten, 1);
  };
  return g;
}

// ---------------------------------------------------------------- impact (shock ring + sparks)
class Impact {
  constructor(color, n = 260, seed = 1) {
    this.g = new THREE.Group();
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 128), new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    this.ring2 = this.ring.clone(); this.ring2.material = this.ring.material.clone();
    this.pts = makePoints(n, color, 0.09);
    this.g.add(this.ring, this.ring2, this.pts);
    const r = mulberry(seed); this.seeds = [];
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = (r() - 0.3) * 1.2, sp = 1.2 + r() * 4.5; this.seeds.push([Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 1.0, Math.sin(a) * Math.cos(e) * sp, 0.4 + r() * 0.9]); }
  }
  update(t, t0, pos, scale = 1, vertical = false) {
    const d = t - t0; const on = d >= 0 && d < 2.2; this.g.visible = on; if (!on) return;
    this.g.position.copy(pos);
    const rot = vertical ? [0, 0, 0] : [-Math.PI / 2, 0, 0];
    for (const [ring, delay, k] of [[this.ring, 0, 1], [this.ring2, 0.12, 0.7]]) {
      const dd = Math.max(0, d - delay); ring.rotation.set(...rot);
      const s = (0.15 + eo(dd / 1.1) * 3.6 * k) * scale; ring.scale.set(s, s, s);
      ring.material.opacity = dd > 0 ? Math.pow(1 - clamp(dd / 1.1), 2) : 0;
    }
    const P = this.pts.geometry.attributes.position.array, A = this.pts.geometry.attributes.aAlpha.array;
    for (let i = 0; i < this.seeds.length; i++) {
      const [vx, vy, vz, life] = this.seeds[i]; const k = 1 - Math.exp(-d * 2.6);
      P[i * 3] = vx * k * 0.55 * scale; P[i * 3 + 1] = (vy * k * 0.55 - 0.9 * d * d * 0.35) * scale; P[i * 3 + 2] = vz * k * 0.55 * scale;
      A[i] = Math.pow(clamp(1 - d / (life * 1.6)), 1.5);
    }
    this.pts.geometry.attributes.position.needsUpdate = true; this.pts.geometry.attributes.aAlpha.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- ambient gold dust
const DUSTN = 1400, dust = makePoints(DUSTN, GOLD, 0.05); scene.add(dust);
const dustSeed = []; { const r = mulberry(7); for (let i = 0; i < DUSTN; i++) dustSeed.push([r() * 60 - 30, r() * 9 - 0.3, r() * 26 - 18, r(), r() * 6.28]); }
function updateDust(t, cx) {
  const P = dust.geometry.attributes.position.array, A = dust.geometry.attributes.aAlpha.array, S = dust.geometry.attributes.aSize.array;
  for (let i = 0; i < DUSTN; i++) {
    const [x, y, z, s, ph] = dustSeed[i];
    let xx = ((x + t * (0.08 + s * 0.12) - cx + 30) % 60 + 60) % 60 - 30 + cx;
    P[i * 3] = xx; P[i * 3 + 1] = (y + t * 0.05 * (s + .3)) % 9 - 0.3 + Math.sin(t * .6 + ph) * .08; P[i * 3 + 2] = z;
    A[i] = (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.7 + s) + ph), 3)) * 0.6; S[i] = 0.6 + s * 1.6;
  }
  for (const k of ['position', 'aAlpha', 'aSize']) dust.geometry.attributes[k].needsUpdate = true;
}

// ================================================================ SCENE A – CRT three candles (0–19 s)
const A = new THREE.Group(); scene.add(A);
const HI = 4.0, LO = 0.3, EQ = (HI + LO) / 2;
const c1 = new Candle(1.0), c2 = new Candle(1.0), c3 = new Candle(1.0);
c1.g.position.x = -2.7; c2.g.position.x = 0; c3.g.position.x = 2.7; A.add(c1.g, c2.g, c3.g);
const C1 = { k: [0, .2, .75, 1], v: [0.9, 0.3, 4.0, 3.3], t0: 0.8, d: 2.6 };
const C2 = { k: [0, .14, .5, .6, 1], v: [3.3, 3.1, 5.05, 4.7, 2.6], t0: 8.2, d: 3.3 };
const C3 = { k: [0, .14, .8, 1], v: [2.6, 2.85, 0.12, 0.45], t0: 12.2, d: 3.0 };
const tSweep = crossTime(C2.k, C2.v, HI, C2.t0, C2.d, 1);
const tTarget = crossTime(C3.k, C3.v, LO, C3.t0, C3.d, -1);
const lvHi = makeLevel(BLUE, 'CRT HIGH'), lvLo = makeLevel(BLUE, 'CRT LOW'), lvEq = makeLevel(GOLD, 'EQ 50%');
lvHi.position.y = HI; lvLo.position.y = LO; lvEq.position.y = EQ; A.add(lvHi, lvLo, lvEq);
const impSweep = new Impact(new THREE.Color(0xff5a5a), 320, 11), impTarget = new Impact(GOLD, 320, 12), impOpen = new Impact(GOLD, 200, 13);
A.add(impSweep.g, impTarget.g, impOpen.g);
const tagA = [textSprite('1 · RANGE', { color: '#e9c983', size: 52, height: 0.24 }), textSprite('2 · MANIPULIM', { color: '#ff7b7b', size: 52, height: 0.24 }), textSprite('3 · DISTRIBUIM', { color: '#e9c983', size: 52, height: 0.24 })];
tagA.forEach((s, i) => { s.position.set(-2.7 + i * 2.7, -0.05, 1.0); A.add(s); });
const sweepTag = textSprite('SWEEP', { color: '#ff7b7b', size: 60, height: 0.3 }); sweepTag.position.set(0.95, 5.15, 0); A.add(sweepTag);
const targetTag = textSprite('OBJEKTIVI', { color: '#e9c983', size: 60, height: 0.3 }); targetTag.position.set(4.05, 0.62, 0); A.add(targetTag);
// light beam that follows the price of the live candle
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.0, 0.7, 7, 32, 1, true), new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(0.18), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
A.add(beam); beam.visible = false;

function shake(t, events) {
  let x = 0, y = 0;
  for (const [t0, amp] of events) { const d = t - t0; if (d > 0 && d < 1.2) { const e = amp * Math.exp(-d * 5); x += e * Math.sin(d * 63); y += e * Math.sin(d * 47 + 1.3); } }
  return [x, y];
}

function updateA(t) {
  // candles
  const u1 = prog(t, C1.t0, C1.d), u2 = prog(t, C2.t0, C2.d), u3 = prog(t, C3.t0, C3.d);
  const o1 = liveOHLC(C1.k, C1.v, eio(u1)); c1.set(...o1, t > C1.t0 ? 1 : 0, 1 + 0.6 * Math.exp(-Math.max(0, t - C1.t0 - C1.d) * 2));
  const o2 = liveOHLC(C2.k, C2.v, u2); c2.set(...o2, t > C2.t0 ? 1 : 0, 1 + 1.2 * Math.exp(-Math.abs(t - tSweep) * 3));
  const o3 = liveOHLC(C3.k, C3.v, eio(u3)); c3.set(...o3, t > C3.t0 ? 1 : 0, 1 + 1.0 * Math.exp(-Math.abs(t - tTarget) * 3));
  // levels
  const pulseLo = t > C3.t0 && t < tTarget + 0.3 ? 1 + 0.8 * (0.5 + 0.5 * Math.sin(t * 14)) : 1;
  lvHi.setReveal(eo(prog(t, 3.5, 1.2)), 1 + 1.4 * Math.exp(-Math.max(0, t - tSweep) * 2) * (t > tSweep ? 1 : 0));
  lvLo.setReveal(eo(prog(t, 3.7, 1.2)), pulseLo + 1.4 * Math.exp(-Math.max(0, t - tTarget) * 2) * (t > tTarget ? 1 : 0));
  lvEq.setReveal(eo(prog(t, 12.0, 1.0)) * 0.9);
  // impacts
  impOpen.update(t, 3.55, new THREE.Vector3(-2.7, HI, 0), 0.8);
  impSweep.update(t, tSweep, new THREE.Vector3(0, HI, 0), 1.0);
  impTarget.update(t, tTarget, new THREE.Vector3(2.7, LO, 0), 1.1);
  // tags
  sweepTag.material.opacity = clamp((t - tSweep) / 0.3) * (1 - prog(t, 15.5, 0.6));
  targetTag.material.opacity = clamp((t - tTarget) / 0.3) * (1 - prog(t, 18.0, 0.6));
  tagA.forEach((s, i) => s.material.opacity = eo(prog(t, 16.6 + i * 0.25, 0.5)));
  // beam over the active candle
  let bx = -2.7, by = o1[1], ba = (t > C1.t0 && t < C1.t0 + C1.d + 0.3) ? 1 : 0;
  if (t > C2.t0 - 0.2 && t < C2.t0 + C2.d + 0.4) { bx = 0; by = o2[1]; ba = 1; }
  if (t > C3.t0 - 0.2 && t < C3.t0 + C3.d + 0.4) { bx = 2.7; by = o3[1]; ba = 1; }
  beam.visible = false;

  const [p, tg] = camPath(t, [
    [0.0, [-1.2, 0.6, 5.6], [-2.7, 1.9, 0]],
    [3.2, [-0.4, 2.0, 7.0], [-2.7, 2.2, 0]],
    [5.6, [0.4, 2.6, 8.4], [-1.8, 2.3, 0]],
    [8.0, [1.0, 2.9, 11.4], [-1.0, 2.4, 0]],
    [11.6, [2.4, 3.4, 10.8], [-0.7, 2.6, 0]],
    [15.4, [-1.6, 3.0, 11.6], [0.2, 2.0, 0]],
    [19.0, [-5.4, 5.0, 12.0], [0.6, 2.1, 0]],
  ]);
  const [sx, sy] = shake(t, [[tSweep, 0.12], [tTarget, 0.14], [3.55, 0.04]]);
  camera.position.set(p[0] + sx, p[1] + sy, p[2]); camera.lookAt(tg[0], tg[1], tg[2]);
  camera.fov = 38 - 3 * Math.exp(-Math.max(0, t - tSweep) * 4) * (t > tSweep ? 1 : 0) - 3 * Math.exp(-Math.max(0, t - tTarget) * 4) * (t > tTarget ? 1 : 0);
  return 0;
}

// ================================================================ SCENE B – chart fly-over + liquidity sweep (19–27 s)
const B = new THREE.Group(); scene.add(B);
const NB = 180, SP = 0.38, X0 = -31;
const ohlc = []; {
  const r = mulberry(42); const g = () => { let s = 0; for (let i = 0; i < 4; i++) s += r(); return (s - 2) * 1.1; };
  let c = 1.6;
  for (let i = 0; i < 140; i++) { const o = c; c = o + g() * 0.2 + (2.0 - o) * 0.035 + 0.006; const h = Math.max(o, c) + Math.abs(g()) * 0.13, l = Math.min(o, c) - Math.abs(g()) * 0.13; ohlc.push([o, c, h, l]); }
}
const EQH = 3.9;
{ const path = [[139, ohlc[139][1]], [150, 3.72], [154, 3.05], [158, 3.74], [162, 3.25], [164, 3.62]];
  for (let i = 140; i <= 164; i++) {
    let j = 1; while (path[j][0] < i) j++; const [i0, v0] = path[j - 1], [i1, v1] = path[j];
    const o = ohlc[i - 1][1], c = lerp(v0, v1, smooth((i - i0) / (i1 - i0))) + Math.sin(i * 2.3) * 0.05;
    let h = Math.max(o, c) + 0.06 + Math.abs(Math.sin(i * 1.7)) * 0.06, l = Math.min(o, c) - 0.08;
    if (i === 150 || i === 158) h = EQH; else h = Math.min(h, EQH - 0.03);
    ohlc.push([o, c, h, l]);
  }
  ohlc.push([3.62, 3.3, EQH + 0.95, 3.22]);                     // 165: the sweep candle
  let c = 3.3; for (let i = 166; i < NB; i++) { const o = c; c = o - 0.12 - Math.abs(Math.sin(i * 1.9)) * 0.16 + (i % 4 === 0 ? 0.14 : 0); ohlc.push([o, c, Math.max(o, c) + 0.06, Math.min(o, c) - 0.07]); }
}
const IDX_SWEEP = 165, XS = X0 + IDX_SWEEP * SP;
const bodyGeo = new THREE.BoxGeometry(1, 1, 1);
const mk = col => new THREE.MeshPhysicalMaterial({ color: col.clone().multiplyScalar(0.3), emissive: col, emissiveIntensity: 0.95, roughness: 0.2, clearcoat: 1, metalness: 0.1 });
const bodiesG = new THREE.InstancedMesh(bodyGeo, mk(GREEN), NB), bodiesR = new THREE.InstancedMesh(bodyGeo, mk(RED), NB);
const wicks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NB);
wicks.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NB * 3), 3);
for (const m of [bodiesG, bodiesR, wicks]) { m.frustumCulled = false; B.add(m); }
const eqLine = makeLevel(BLUE, 'EQUAL HIGHS · LIKUIDITET', 26 * SP + 1.2); eqLine.position.set(X0 + 152.5 * SP, EQH, 0); B.add(eqLine);
const LQN = 2200, liq = makePoints(LQN, new THREE.Color(0x6fa8ff), 0.06); B.add(liq);
const liqSeed = []; { const r = mulberry(99); for (let i = 0; i < LQN; i++) liqSeed.push([X0 + (138 + r() * 27) * SP, EQH + 0.05 + Math.pow(r(), 1.6) * 1.0, (r() - 0.5) * 1.6, r(), r() * 6.28]); }
const impB = new Impact(new THREE.Color(0x8fb8ff), 360, 21); B.add(impB.g);
const tSweepB = 23.9;
const sweepTagB = textSprite('SWEEP', { color: '#ff7b7b', size: 60, height: 0.32 }); sweepTagB.position.set(XS + 0.9, EQH + 1.15, 0); B.add(sweepTagB);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();

function updateB(t) {
  let ng = 0, nr = 0;
  for (let i = 0; i < NB; i++) {
    let [o, c, h, l] = ohlc[i];
    let rv = i < IDX_SWEEP ? eo(prog(t, 18.6 + i / IDX_SWEEP * 4.2, 0.45)) : i === IDX_SWEEP ? eo(prog(t, 23.2, 0.4)) : eo(prog(t, 24.5 + (i - 166) * 0.13, 0.35));
    if (i === IDX_SWEEP) { const u = prog(t, 23.25, 1.4); const pk = keyed([0, .45, 1], [o, h, c], u); h = Math.max(o, keyed([0, .45, 1], [o, h, c], Math.min(u, .45))); c = pk; l = Math.min(l, c); }
    const x = X0 + i * SP; const mid = (o + c) / 2, bh = Math.max(Math.abs(c - o), 0.02) * rv;
    _s.set(SP * 0.62, bh, SP * 0.62); _p.set(x, FLOOR + (mid - FLOOR) * rv, 0); _m.compose(_p, _q, _s);
    if (c >= o) bodiesG.setMatrixAt(ng++, _m); else bodiesR.setMatrixAt(nr++, _m);
    _s.set(1, Math.max((h - l) * rv, 0.001), 1); _p.set(x, FLOOR + ((h + l) / 2 - FLOOR) * rv, 0); _m.compose(_p, _q, _s); wicks.setMatrixAt(i, _m);
    _c.copy(c >= o ? GREEN : RED).multiplyScalar(i === IDX_SWEEP ? 2.6 : 1.2); wicks.setColorAt(i, _c);
  }
  bodiesG.count = ng; bodiesR.count = nr;
  for (const m of [bodiesG, bodiesR, wicks]) { m.instanceMatrix.needsUpdate = true; }
  wicks.instanceColor.needsUpdate = true;
  eqLine.setReveal(eo(prog(t, 21.4, 1.4)), 1 + 1.5 * (t > tSweepB ? Math.exp(-(t - tSweepB) * 2) : 0));
  // liquidity pool → absorbed into the sweep wick
  const tip = new THREE.Vector3(XS, EQH + 0.95, 0);
  const P = liq.geometry.attributes.position.array, AL = liq.geometry.attributes.aAlpha.array, SZ = liq.geometry.attributes.aSize.array;
  for (let i = 0; i < LQN; i++) {
    const [x, y, z, s, ph] = liqSeed[i];
    const bx = x + Math.sin(t * 0.8 + ph) * 0.05, by = y + Math.sin(t * 1.3 + ph * 2) * 0.06, bz = z + Math.cos(t * 0.9 + ph) * 0.05;
    const ta = 23.55 + s * 0.85 + (XS - x) * 0.02; const k = eio(prog(t, ta, 0.75));
    const sw = (1 - k) * k * 1.6;
    P[i * 3] = lerp(bx, tip.x, k) + Math.cos(ph + k * 9) * sw; P[i * 3 + 1] = lerp(by, tip.y, k) + Math.sin(ph + k * 9) * sw * 0.5; P[i * 3 + 2] = lerp(bz, tip.z, k);
    AL[i] = eo(prog(t, 20.6 + s * 1.2, 0.8)) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3 + ph))) * (1 - smooth(prog(k, 0.85, 0.15))); SZ[i] = 0.7 + s * 1.4 + k * 1.5;
  }
  for (const k of ['position', 'aAlpha', 'aSize']) liq.geometry.attributes[k].needsUpdate = true;
  impB.update(t, tSweepB, new THREE.Vector3(XS, EQH, 0), 0.6);
  sweepTagB.material.opacity = eo(prog(t, tSweepB + 0.1, 0.3));

  const [p, tg] = camPath(t, [
    [19.0, [-24, 3.0, 4.6], [-17, 1.7, 0]],
    [21.6, [4.0, 3.2, 5.4], [10.5, 2.0, 0]],
    [23.0, [16.0, 3.6, 5.6], [22.5, 2.9, 0]],
    [24.6, [23.2, 4.6, 6.0], [XS, EQH, 0]],
    [27.0, [27.4, 3.6, 5.6], [XS + 1.6, 2.7, 0]],
  ]);
  const [sx, sy] = shake(t, [[tSweepB, 0.13]]);
  camera.position.set(p[0] + sx, p[1] + sy, p[2]); camera.lookAt(...tg);
  camera.fov = 40 - 4 * (t > tSweepB ? Math.exp(-(t - tSweepB) * 3.5) : 0);
  return p[0];
}

// ================================================================ SCENE C – the 4H clock (27–33 s)
const Cg = new THREE.Group(); Cg.position.set(0, 3.1, 0); scene.add(Cg);
const R = 3.2; const th = h => Math.PI / 2 - h / 24 * Math.PI * 2;
Cg.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 12, 240), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9aa3b5).multiplyScalar(0.9), toneMapped: false })));
Cg.add(new THREE.Mesh(new THREE.TorusGeometry(R + 0.5, 0.008, 8, 240), new THREE.MeshBasicMaterial({ color: 0x3a4050 })));
for (let h = 0; h < 24; h++) {
  const big = h % 6 === 0, a = th(h);
  const tk = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.34 : 0.18, big ? 0.05 : 0.025, 0.03), new THREE.MeshBasicMaterial({ color: big ? 0xe9e4d8 : 0x8a90a0, toneMapped: false }));
  tk.position.set(Math.cos(a) * (R - 0.28), Math.sin(a) * (R - 0.28), 0); tk.rotation.z = a; Cg.add(tk);
  if (big) { const s = textSprite(String(h).padStart(2, '0'), { color: '#8a90a0', size: 44, weight: 600, height: 0.22, glow: false }); s.position.set(Math.cos(a) * (R - 0.75), Math.sin(a) * (R - 0.75), 0); Cg.add(s); }
}
const segMat = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(3.2), toneMapped: false, transparent: true }));
const segs = [null, null, null];
const SEG = [[1, 5, 28.35], [5, 9, 29.55], [9, 13, 30.75]];
const segLbl = ['01:00', '05:00', '09:00'].map((s, i) => { const sp = textSprite(s, { color: '#e9c983', size: 64, height: 0.42 }); const a = th(SEG[i][0]); sp.position.set(Math.cos(a) * (R + 1.05), Math.sin(a) * (R + 0.85), 0.1); Cg.add(sp); return sp; });
const center = textSprite('4H · NY', { color: '#f4efe3', size: 72, height: 0.5 }); Cg.add(center);
const hand = new THREE.Mesh(new THREE.BoxGeometry(R - 0.45, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(2.5), toneMapped: false }));
hand.geometry.translate((R - 0.45) / 2, 0, 0); hand.position.z = 0.05; Cg.add(hand);
const hub = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(3), toneMapped: false })); Cg.add(hub);
const clockCandles = [new Candle(0.34, 0.02), new Candle(0.34, 0.02), new Candle(0.34, 0.02)];
const ccData = [{ k: [0, .3, 1], v: [-.5, -.7, .5] }, { k: [0, .45, 1], v: [.5, .95, -.2] }, { k: [0, .2, 1], v: [-.2, -.05, -1.0] }];
clockCandles.forEach((c, i) => { const a = th((SEG[i][0] + SEG[i][1]) / 2); c.g.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75 - 0.0, 0.15); Cg.add(c.g); });
const impC = [0, 1, 2].map(i => { const im = new Impact(GOLD, 160, 31 + i); Cg.add(im.g); return im; });

function updateC(t) {
  let hh = 0;
  if (t < 28.35) hh = eio(prog(t, 27.2, 1.15)) * 1;
  else { hh = 1; for (const [h0, h1, ts] of SEG) if (t >= ts) hh = lerp(h0, h1, eio(prog(t, ts, 1.15))); }
  hand.rotation.z = th(hh);
  SEG.forEach(([h0, h1, ts], i) => {
    const f = eio(prog(t, ts, 1.15));
    if (segs[i]) { Cg.remove(segs[i]); segs[i].geometry.dispose(); segs[i] = null; }
    if (f > 0.002) { const arc = (h1 - h0) / 24 * Math.PI * 2 * f; const m = new THREE.Mesh(new THREE.TorusGeometry(R, 0.085, 12, 64, arc), segMat[i]); m.rotation.z = th(h0) - arc; Cg.add(m); segs[i] = m; }
    segMat[i].color.copy(GOLD).multiplyScalar(2.4 + 2.5 * Math.exp(-Math.max(0, t - ts - 1.15) * 3) * (t > ts + 1.15 ? 1 : 0));
    segLbl[i].material.opacity = eo(prog(t, ts - 0.1, 0.4));
    const a = th(h0); impC[i].update(t, ts, new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0), 0.45, true);
    const u = prog(t, ts + 0.1, 1.1); const o = liveOHLC(ccData[i].k, ccData[i].v, u); clockCandles[i].set(...o, t > ts + 0.1 ? 1 : 0, 1.3);
  });
  center.material.opacity = eo(prog(t, 27.4, 0.6));
  Cg.rotation.y = Math.sin(t * 0.4) * 0.05;
  const [p, tg] = camPath(t, [[27.0, [-5.6, 1.6, 10.0], [-2.4, 3.1, 0]], [33.0, [-3.2, 3.8, 12.0], [-3.4, 3.0, 0]]]);
  camera.position.set(...p); camera.lookAt(...tg); camera.fov = 44; return 0;
}

// ================================================================ SCENE D – the book (33–46 s)
const D = new THREE.Group(); scene.add(D);
const BW = 2.1, BH = 2.97, BD = 0.34;
const book = new THREE.Group(); D.add(book);
const coverTex = new THREE.TextureLoader().load('./assets/cover-01.png'); coverTex.colorSpace = THREE.SRGBColorSpace; coverTex.anisotropy = 16;
const boardMat = new THREE.MeshPhysicalMaterial({ color: 0x15171c, roughness: 0.45, metalness: 0.2, clearcoat: 0.5 });
const coverMat = new THREE.MeshPhysicalMaterial({ map: coverTex, roughness: 0.55, metalness: 0.0, clearcoat: 0.35, clearcoatRoughness: 0.4 });
const spineTex = (() => { const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#121418'; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#d8b46a'; g.fillRect(60, 118, 120, 4); g.fillRect(1868, 118, 120, 4);
  g.font = '800 92px Inter'; g.fillStyle = '#f5f1e6'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('CANDLE RANGE THEORY', 1024, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; })();
const pagesTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#efe8d8'; g.fillRect(0, 0, 64, 512); for (let y = 0; y < 512; y += 3) { g.fillStyle = `rgba(120,105,80,${0.08 + (y * 7 % 5) * 0.025})`; g.fillRect(0, y, 64, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const pagesMatV = new THREE.MeshStandardMaterial({ map: pagesTex, roughness: 0.85 });
const pagesMatH = new THREE.MeshStandardMaterial({ color: 0xece4d2, roughness: 0.85 });
const spineMat = new THREE.MeshPhysicalMaterial({ map: spineTex, roughness: 0.4, clearcoat: 0.6 });
const pages = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.07, BH - 0.08, BD - 0.07), [pagesMatH, pagesMatH, pagesMatH, pagesMatH, pagesMatH, pagesMatH]);
pages.material[0] = pagesMatV; pages.position.x = 0.02; book.add(pages);
// texture on the fore-edge: rotate stripes so they run along the height
const front = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, 0.035), [boardMat, boardMat, boardMat, boardMat, coverMat, boardMat]); front.position.z = BD / 2 - 0.0175; book.add(front);
const back = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, 0.035), boardMat); back.position.z = -BD / 2 + 0.0175; book.add(back);
const spineGeo = new THREE.BoxGeometry(0.04, BH, BD);
const spine = new THREE.Mesh(spineGeo, [boardMat, spineMat, boardMat, boardMat, boardMat, boardMat]); spine.position.x = -BW / 2 + 0.02; book.add(spine);
{ // spine texture runs vertically: rotate UVs of the -x face
  const uv = spineGeo.attributes.uv; for (let i = 4; i < 8; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v, 1 - u); } uv.needsUpdate = true; }
book.position.set(-1.6, FLOOR + BH / 2, 0);
const bookKey = new THREE.SpotLight(0xfff0d8, 0, 25, 0.45, 0.6, 1.2); bookKey.position.set(2, 6, 6); bookKey.target = book; D.add(bookKey);
const sweepLight = new THREE.PointLight(0xffe2a8, 0, 6, 2); D.add(sweepLight);
const impD = new Impact(GOLD, 380, 41); D.add(impD.g);
const ghost = [new Candle(1.6, 0.06), new Candle(1.6, 0.06), new Candle(1.6, 0.06)];
ghost.forEach((c, i) => { c.g.position.set(3.0 + i * 3.6, 0, -15); D.add(c.g); });
const tLand = 35.0;

function updateD(t) {
  // drop + spin + settle
  const u = prog(t, 33.0, tLand - 33.0);
  const y0 = FLOOR + BH / 2;
  const fall = u < 1 ? lerp(7.5, 0, u * u) : 0;
  const bounce = t > tLand ? 0.18 * Math.exp(-(t - tLand) * 6) * Math.abs(Math.sin((t - tLand) * 14)) : 0;
  book.position.y = y0 + fall + bounce;
  book.rotation.y = lerp(Math.PI * 2.5, 0.42, eo(u)) + (t > tLand ? Math.sin((t - tLand) * 0.35) * 0.08 - (t - tLand) * 0.03 : 0);
  book.rotation.z = (1 - eo(u)) * 0.5; book.rotation.x = (1 - eo(u)) * -0.3;
  impD.update(t, tLand, new THREE.Vector3(-1.6, FLOOR + 0.02, 0.6), 1.0);
  bookKey.intensity = 9 * eo(prog(t, 33.2, 1.5));
  const sw = prog(t, 36.0, 3.2); sweepLight.intensity = 1.2 * Math.sin(Math.PI * sw); sweepLight.position.set(lerp(-4.5, 1.5, sw), lerp(3.5, 0.5, sw), 2.2);
  ghost.forEach((c, i) => { const o = [[0.4, 3.4, 4.2, 0.1], [3.4, 2.6, 5.4, 2.3], [2.6, 0.2, 2.8, -0.2]][i]; const r = eo(prog(t, 34.0 + i * 0.35, 1.2)); c.set(o[0], lerp(o[0], o[1], r), lerp(o[0], o[2], r), lerp(o[0], o[3], r), r * 0.45, 0.4); });

  const [p, tg] = camPath(t, [
    [33.0, [2.6, 4.2, 11.0], [-1.6, 4.4, 0]],
    [35.2, [1.6, 2.2, 7.6], [-0.2, 1.1, 0]],
    [41.0, [-2.4, 1.6, 7.0], [0.3, 1.15, 0]],
    [46.5, [-1.6, 2.4, 8.6], [-1.6, 0.9, 0]],
  ]);
  const [sx, sy] = shake(t, [[tLand, 0.09]]);
  const fy = lerp(book.position.y, tg[1], eio(prog(t, 34.2, 1.2)));
  camera.position.set(p[0] + sx, p[1] + sy, p[2]); camera.lookAt(tg[0], fy, tg[2]); camera.fov = 36;
  return -1.6;
}

// ---------------------------------------------------------------- post: bloom + grade (vignette, grain, CA, flash, fade)
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.85, 0.55, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uSeed: { value: 0 }, uFlash: { value: 0 }, uFade: { value: 1 }, uCA: { value: 0.0012 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uSeed,uFlash,uFade,uCA; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uSeed)*43758.5453); }
    void main(){ vec2 d=vUv-.5; float r2=dot(d,d);
      vec3 c; c.r=texture2D(tDiffuse,vUv+d*uCA*(1.+r2*8.)).r; c.g=texture2D(tDiffuse,vUv).g; c.b=texture2D(tDiffuse,vUv-d*uCA*(1.+r2*8.)).b;
      c*=mix(1.,.38,smoothstep(.08,.62,r2*1.6));
      c=mix(c,vec3(1.,.93,.78),uFlash);
      c+= (h(vUv*1000.)-.5)*.035;
      c=pow(max(c,0.),vec3(.98,1.,1.03));
      gl_FragColor=vec4(c*uFade,1.); }`
});
composer.addPass(grade);

// ---------------------------------------------------------------- DOM captions
const cues = [...document.querySelectorAll('.cue')].map(el => {
  const [a, b] = el.dataset.t.split(',').map(Number);
  const chars = [];
  el.querySelectorAll('.split').forEach(node => {
    const walk = n => { for (const ch of [...n.childNodes]) { if (ch.nodeType === 3) { const frag = document.createDocumentFragment(); for (const word of ch.textContent.split(/(\s+)/)) { if (!word) continue; if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(' ')); continue; } const w = document.createElement('span'); w.style.whiteSpace = 'nowrap'; w.style.display = 'inline-block'; for (const c of [...word]) { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); chars.push(s); } frag.appendChild(w); } ch.replaceWith(frag); } else if (ch.nodeName !== 'BR') walk(ch); } };
    walk(node);
  });
  return { el, a, b, chars, extra: [...el.querySelectorAll('.chip,.bar')] };
});
function updateCues(t) {
  for (const c of cues) {
    const on = t > c.a - 0.05 && t < c.b + 0.05; c.el.style.opacity = on ? 1 : 0; if (!on) continue;
    const out = eio(prog(t, c.b - 0.45, 0.45));
    c.el.style.transform = `translateY(${-30 * out}px)`; c.el.style.filter = `blur(${out * 14}px)`; c.el.style.opacity = 1 - out;
    c.chars.forEach((s, i) => { const p = eo(prog(t, c.a + i * 0.018, 0.55)); s.style.opacity = p; s.style.transform = `translateY(${(1 - p) * 38}px) scale(${1 + (1 - p) * 0.25})`; s.style.filter = `blur(${(1 - p) * 10}px)`; });
    c.extra.forEach((e, i) => { const p = eo(prog(t, c.a + 0.5 + i * 0.12, 0.6)); e.style.opacity = p; e.style.transform = e.classList.contains('bar') ? `scaleX(${p})` : `translateY(${(1 - p) * 20}px)`; });
  }
  document.getElementById('shade').style.opacity = eo(prog(t, 41.0, 1.0));
}

// ---------------------------------------------------------------- main
window.renderAt = function (t) {
  const sA = t < CUTS[0], sB = t >= CUTS[0] && t < CUTS[1], sC = t >= CUTS[1] && t < CUTS[2], sD = t >= CUTS[2];
  A.visible = sA; B.visible = sB; Cg.visible = sC; D.visible = sD;
  let cx = 0;
  if (sA) cx = updateA(t); else if (sB) cx = updateB(t); else if (sC) cx = updateC(t); else cx = updateD(t);
  camera.updateProjectionMatrix();
  updateDust(t, cx);
  mirror.visible = dim.visible = grid.visible = true;
  // transitions: gold-white flash cut + chromatic punch
  let fl = 0; for (const c of CUTS) { const d = t - c; fl = Math.max(fl, d < 0 ? Math.pow(clamp(1 + d / 0.22), 3) : Math.pow(clamp(1 - d / 0.45), 2)); }
  for (const ti of [tSweep, tTarget, tSweepB, tLand]) { const d = t - ti; if (d >= 0) fl = Math.max(fl, 0.28 * Math.exp(-d * 9)); }
  grade.uniforms.uFlash.value = fl * 0.92;
  grade.uniforms.uCA.value = 0.0012 + fl * 0.012;
  grade.uniforms.uFade.value = eo(prog(t, 0, 0.8)) * (1 - eio(prog(t, 45.3, 1.1)));
  grade.uniforms.uSeed.value = Math.floor(t * 30) * 1.618;
  bloom.strength = 0.85 + fl * 0.8; bloom.threshold = sD ? 0.97 : 0.82;
  composer.render();
  updateCues(t);
};
window.DURATION = 46.5;
window.ready = (async () => {
  await document.fonts.load('800 64px Inter'); await document.fonts.load('900 64px "Inter Display"');
  await new Promise(r => { if (coverTex.image) r(); else coverTex.onUpdate = r; setTimeout(r, 3000); });
  window.renderAt(0.01); return true;
})();
