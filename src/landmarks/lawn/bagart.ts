import * as THREE from 'three';
import { DISPLAY, paint, star } from '../../game/art';
import { lambert } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { clamp, cos, max, min, PI, seeded, sin, type V3 } from './kit';

/** What is painted on boards and sewn on bags. The same drawings are used for the things on the grass and for the picture of the board on the screen. */
export type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

const fill = (c: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const disc = (c: CanvasRenderingContext2D, col: string, x: number, y: number, r: number) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const shape = (c: CanvasRenderingContext2D, col: string, ...p: [number, number][]) => { c.fillStyle = col; c.beginPath(); for (const [x, y] of p) c.lineTo(x, y); c.fill(); };

// ------------------------------------------------------------------ bags
export interface Pattern { id: string; name: string; draw: Draw }
/** A seam all round, so that a bag looks sewn. */
const seam = (c: CanvasRenderingContext2D, s: number, col: string) => { c.strokeStyle = col; c.lineWidth = s * 0.028; c.setLineDash([s * 0.07, s * 0.045]); c.strokeRect(s * 0.075, s * 0.075, s * 0.85, s * 0.85); c.setLineDash([]); };
const quilt: Draw = (c, w, h) => { const K = ['#c8452f', '#e9b44c', '#3f7f8c', '#f1e4c8', '#7a4a7d', '#5f8f55'], n = 4, u = w / n, v = u, m = Math.round(h / v); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = K[(i * 2 + j * 3) % 6], b = K[(i * 5 + j * 2 + 3) % 6], x = i * u, y = j * v; fill(c, a, x, y, u + 1, v + 1); if ((i + j) % 2) shape(c, b, [x, y], [x + u, y], [x, y + v]); else shape(c, b, [x + u / 2, y], [x + u, y + v / 2], [x + u / 2, y + v], [x, y + v / 2]); } c.strokeStyle = '#fff8'; c.lineWidth = w * 0.012; for (let i = 1; i < n; i++) { c.beginPath(); c.moveTo(i * u, 0); c.lineTo(i * u, h); c.stroke(); } for (let j = 1; j < m; j++) { c.beginPath(); c.moveTo(0, j * v); c.lineTo(w, j * v); c.stroke(); } };
/** The first two are everybody's: red for the player, blue for the other one when both would throw the same. Then the nine that are won. */
export const PATTERNS: Pattern[] = [
  { id: 'red', name: 'Red', draw: (c, s) => { fill(c, '#cf2239', 0, 0, s, s); seam(c, s, '#f6c9cd'); } },
  { id: 'blue', name: 'Blue', draw: (c, s) => { fill(c, '#3f93c6', 0, 0, s, s); seam(c, s, '#d6ecf8'); } },
  { id: 'beach', name: 'Life ring', draw: (c, s) => { fill(c, '#2c6f95', 0, 0, s, s); c.lineWidth = s * 0.19; for (let i = 0; i < 8; i++) { c.strokeStyle = i % 2 ? '#d8392f' : '#f8f4ea'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.29, (i * PI) / 4 - 0.39, ((i + 1) * PI) / 4 - 0.37); c.stroke(); } seam(c, s, '#a9cfe2'); } },
  { id: 'hamlin', name: 'School bus', draw: (c, s) => { fill(c, '#f0b323', 0, 0, s, s); for (const y of [0.3, 0.56]) fill(c, '#1f1d1a', 0, s * y, s, s * 0.09); for (let i = 0; i < 4; i++) fill(c, '#38434a', s * (0.13 + i * 0.2), s * 0.12, s * 0.14, s * 0.14); disc(c, '#d43328', s * 0.86, s * 0.78, s * 0.06); disc(c, '#d43328', s * 0.14, s * 0.78, s * 0.06); } },
  { id: 'wicker', name: 'Barber pole', draw: (c, s) => { fill(c, '#f7f3ea', 0, 0, s, s); for (let i = -3; i < 5; i++) shape(c, i % 2 ? '#c92c36' : '#2b5a9b', [i * s * 0.34, 0], [i * s * 0.34 + s * 0.17, 0], [i * s * 0.34 + s * 0.67, s], [i * s * 0.34 + s * 0.5, s]); fill(c, '#d9b25c', 0, 0, s, s * 0.07); fill(c, '#d9b25c', 0, s * 0.93, s, s * 0.07); } },
  { id: 'oz', name: 'Daisy', draw: (c, s) => { fill(c, '#4f8d57', 0, 0, s, s); for (let i = 0; i < 10; i++) { c.save(); c.translate(s / 2, s / 2); c.rotate((i * PI) / 5); c.fillStyle = '#fbf8ee'; c.beginPath(); c.ellipse(0, -s * 0.25, s * 0.075, s * 0.15, 0, 0, 7); c.fill(); c.restore(); } disc(c, '#f0b92f', s / 2, s / 2, s * 0.13); seam(c, s, '#a6cf9f'); } },
  { id: 'tracks', name: 'Brown Line', draw: (c, s) => { fill(c, '#5f3a22', 0, 0, s, s); c.strokeStyle = '#f3e8d2'; c.lineWidth = s * 0.11; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, s * 0.72); c.lineTo(s * 0.4, s * 0.72); c.lineTo(s * 0.62, s * 0.3); c.lineTo(s, s * 0.3); c.stroke(); for (const [x, y] of [[0.14, 0.72], [0.4, 0.72], [0.62, 0.3], [0.86, 0.3]]) { disc(c, '#f3e8d2', s * x, s * y, s * 0.095); disc(c, '#5f3a22', s * x, s * y, s * 0.05); } } },
  { id: 'oak', name: 'Sprinkles', draw: (c, s) => { fill(c, '#e58fae', 0, 0, s, s); const r = seeded(41), K = ['#fff7ec', '#5fb7c9', '#f3c33c', '#8a5bb0', '#6fb765']; c.lineCap = 'round'; c.lineWidth = s * 0.045; for (let i = 0; i < 34; i++) { const x = (0.08 + 0.84 * r()) * s, y = (0.08 + 0.84 * r()) * s, a = r() * 3.2; c.strokeStyle = K[i % 5]; c.beginPath(); c.moveTo(x - cos(a) * s * 0.035, y - sin(a) * s * 0.035); c.lineTo(x + cos(a) * s * 0.035, y + sin(a) * s * 0.035); c.stroke(); } c.lineCap = 'butt'; } },
  { id: 'salt', name: 'Gaffer tape', draw: (c, s) => { fill(c, '#26282b', 0, 0, s, s); for (const a of [0.785, -0.785]) { c.save(); c.translate(s / 2, s / 2); c.rotate(a); fill(c, '#e8d23a', -s * 0.4, -s * 0.085, s * 0.8, s * 0.17); fill(c, '#cdb92c', -s * 0.4, s * 0.05, s * 0.8, s * 0.02); c.restore(); } seam(c, s, '#5b6066'); } },
  { id: 'gallagher', name: 'Pinstripes', draw: (c, s) => { fill(c, '#f6f3ea', 0, 0, s, s); for (let i = 0; i < 9; i++) fill(c, '#2a53a0', s * (0.05 + i * 0.112), 0, s * 0.022, s); disc(c, '#c8313a', s / 2, s / 2, s * 0.2); disc(c, '#f6f3ea', s / 2, s / 2, s * 0.1); } },
  { id: 'walsh', name: 'Quilt', draw: (c, s) => { quilt(c, s, s); seam(c, s, '#fff9'); } },
];
export const patternOf = (id: string) => max(0, PATTERNS.findIndex((p) => p.id === id));

const CELLS = 4, PX = 128;
let sheet: THREE.Texture | null = null;
const uBags = { value: null as THREE.Texture | null };
const BAGS = lambert({
  name: 'lawn-bags', uniforms: { uBags },
  vHead: 'attribute vec2 at2;\nattribute vec2 tile;\nvarying vec2 vT;', vBegin: 'vT = (tile + at2) / 4.0;',
  fHead: 'varying vec2 vT;\nuniform sampler2D uBags;',
  // They glow a little after dark, so that nobody loses one.
  color: 'vec3 c = texture2D(uBags, vT).rgb; glow = c * (0.05 + 0.42 * uNight); diffuseColor.rgb = c;',
});

/** Square bags of corn, slightly puffed, each with a pattern of its own. One draw call. */
export class BagSet {
  readonly mesh: THREE.InstancedMesh;
  private tile: THREE.InstancedBufferAttribute;
  private m = new THREE.Matrix4(); private p = new THREE.Vector3(); private s = new THREE.Vector3(); private q = new THREE.Quaternion(); private e = new THREE.Euler();
  constructor(readonly n: number) {
    if (!sheet) { sheet = paint(CELLS * PX, CELLS * PX, (c) => PATTERNS.forEach((t, i) => { c.save(); c.translate((i % CELLS) * PX, Math.floor(i / CELLS) * PX); c.beginPath(); c.rect(0, 0, PX, PX); c.clip(); t.draw(c, PX, PX); c.restore(); })); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 8; sheet.userData.shared = true; }
    uBags.value = sheet;
    const g = geometry(cushion().done()), P = g.getAttribute('position'), uv = new Float32Array(P.count * 2);
    for (let i = 0; i < P.count; i++) { uv[i * 2] = clamp(0.5 + P.getZ(i) / 0.154, 0.02, 0.98); uv[i * 2 + 1] = clamp(0.5 + P.getX(i) / 0.154, 0.02, 0.98); }
    g.setAttribute('at2', new THREE.BufferAttribute(uv, 2));
    this.tile = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('tile', this.tile);
    this.mesh = new THREE.InstancedMesh(g, BAGS, n);
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    for (let i = 0; i < n; i++) this.hide(i);
  }
  look(i: number, pattern: number) { this.tile.setXY(i, pattern % CELLS, CELLS - 1 - Math.floor(pattern / CELLS)); this.tile.needsUpdate = true; }
  /** Place, turn about the upright axis or a whole turn, and how puffed it is. */
  put(i: number, x: number, y: number, z: number, turn: number | THREE.Quaternion, puff = 1) { this.m.compose(this.p.set(x, y, z), typeof turn === 'number' ? this.q.setFromEuler(this.e.set(0, turn, 0)) : turn, this.s.set(1, puff, 1)); this.mesh.setMatrixAt(i, this.m); this.mesh.instanceMatrix.needsUpdate = true; }
  hide(i: number) { this.m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, this.m); this.mesh.instanceMatrix.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.dispose(); }
}
function cushion() {
  const S = new Shape(), n = 4, r = 0.077, y = (x: number, z: number) => 0.0165 * (1 - (x / r) ** 4) ** 0.5 * (1 - (z / r) ** 4) ** 0.5 + 0.002, f = (k: number) => clamp(-1 + (2 * k) / n, -0.999, 0.999) * r;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const s of [1, -1]) { const a = f(i), b = f(i + 1), c = f(j), d = f(j + 1), p = (x: number, z: number): V3 => [x, s * y(x, z), z]; if (s > 0) S.quad(p(a, d), p(b, d), p(b, c), p(a, c), 0xffffff); else S.quad(p(a, c), p(b, c), p(b, d), p(a, d), 0xffffff); }
  return S;
}

// ---------------------------------------------------------------- boards
/** Artwork on the boards, back edge at the top. The hole sits at a fifth of the way down. */
const planks = (c: CanvasRenderingContext2D, w: number, h: number, base: string, line: string, n: number) => { fill(c, base, 0, 0, w, h); const r = seeded(17); for (let j = 0; j < n; j++) { fill(c, `rgba(${r() > 0.5 ? '255,240,210' : '40,25,10'},${0.04 + r() * 0.1})`, 0, (j * h) / n, w, h / n); c.strokeStyle = line; c.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const y = ((j + r()) * h) / n; c.globalAlpha = 0.35; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 5 * r(), w * 0.6, y - 5 * r(), w, y + 2); c.stroke(); } c.globalAlpha = 1; fill(c, '#2a1c10', 0, (j * h) / n, w, 2.5); } };
export const ART: Record<string, Draw> = {
  beach: (c, w, h) => { fill(c, '#f7f5ee', 0, 0, w, h); fill(c, '#8fcbe8', w * 0.12, 0, w * 0.17, h); fill(c, '#8fcbe8', w * 0.71, 0, w * 0.17, h); for (let i = 0; i < 4; i++) star(c, w / 2, h * (0.41 + i * 0.155), w * 0.135); },
  oz: (c, w, h) => { fill(c, '#2f7d4f', 0, 0, w, h); fill(c, '#8a6a1c', w * 0.09, h * 0.045, w * 0.82, h * 0.91); const n = 13; for (let j = 0; j < n; j++) for (let i = -1; i < 4; i++) { const bw = (w * 0.82) / 3, x = w * 0.09 + (i + (j % 2) * 0.5) * bw, y = h * 0.045 + (j * h * 0.91) / n, a = max(x, w * 0.09), b = min(x + bw, w * 0.91); if (b - a > 6) fill(c, ['#eec23a', '#e6b52c', '#f3cd55'][(i * 7 + j * 5 + 20) % 3], a + 2, y + 2, b - a - 4, (h * 0.91) / n - 4); } },
  wicker: (c, w, h) => { fill(c, '#20262b', 0, 0, w, h); c.lineWidth = w * 0.13; c.lineJoin = 'round'; c.strokeStyle = '#2f7fc1'; c.beginPath(); c.moveTo(w * 0.24, h); c.lineTo(w * 0.24, h * 0.66); c.lineTo(w * 0.74, h * 0.42); c.lineTo(w * 0.74, 0); c.stroke(); for (const [x, y] of [[0.24, 0.92], [0.24, 0.76], [0.4, 0.585], [0.6, 0.487], [0.74, 0.34], [0.74, 0.08]]) disc(c, '#fff', w * x, h * y, w * 0.04); c.strokeStyle = '#f7f5ee'; c.lineWidth = w * 0.03; c.strokeRect(w * 0.03, w * 0.03, w * 0.94, h - w * 0.06); },
  hamlin: (c, w, h) => { fill(c, '#d9b27c', 0, 0, w, h); c.strokeStyle = '#c79d64'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo((i / 26) * w, 0); c.bezierCurveTo((i / 26) * w + 9, h * 0.3, (i / 26) * w - 9, h * 0.7, (i / 26) * w + 3, h); c.stroke(); } for (const [k, col] of [[1, '#24406e'], [0.84, '#f3ead2'], [0.72, '#24406e']] as const) shape(c, col, [w * (0.5 - 0.46 * k), h], [w * (0.5 + 0.46 * k), h], [w * 0.5, h * (1 - 0.94 * k)]); },
  gallagher: (c, w, h) => { fill(c, '#1f4794', 0, 0, w, h); for (let i = 1; i < 10; i++) fill(c, '#e9edf5', (i / 10) * w - 1.5, 0, 3, h); c.strokeStyle = '#c62f34'; c.lineWidth = w * 0.09; c.strokeRect(w * 0.045, w * 0.045, w * 0.91, h - w * 0.09); disc(c, '#f7f5ee', w / 2, h * 0.19, w * 0.25); },
  // Girders with rivets, and the deck they carry.
  tracks: (c, w, h) => { fill(c, '#d8c9a8', 0, 0, w, h); c.strokeStyle = '#5a3a26'; c.lineWidth = w * 0.075; c.strokeRect(w * 0.0375, w * 0.0375, w * 0.925, h - w * 0.075); const y0 = h * 0.36, n = 4, d = (h - y0) / n; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(w * 0.06, y0 + i * d); c.lineTo(w * 0.94, y0 + (i + 1) * d); c.moveTo(w * 0.94, y0 + i * d); c.lineTo(w * 0.06, y0 + (i + 1) * d); c.stroke(); } c.lineWidth = w * 0.06; c.beginPath(); c.moveTo(0, y0); c.lineTo(w, y0); c.stroke(); for (let i = 0; i <= n; i++) for (const x of [0.04, 0.5, 0.96]) if (x !== 0.5 || i < n) { disc(c, '#2f1f15', w * x, y0 + (x === 0.5 ? (i + 0.5) * d : i * d), w * 0.036); disc(c, '#a98a63', w * x - 1, y0 + (x === 0.5 ? (i + 0.5) * d : i * d) - 1.5, w * 0.014); } },
  // A beach towel: the lake in the upper part, sand and a towel's stripes below.
  oak: (c, w, h) => { fill(c, '#f3e6c4', 0, 0, w, h); fill(c, '#3b8fb0', 0, 0, w, h * 0.42); for (let j = 0; j < 5; j++) { c.strokeStyle = j % 2 ? '#8fd0dd' : '#d9f1f2'; c.lineWidth = h * 0.012; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo((i / 40) * w, h * (0.1 + j * 0.075) + sin(i * 0.63 + j * 1.7) * h * 0.012); c.stroke(); } for (let i = 0; i < 6; i++) fill(c, ['#e8683f', '#fbf6e9', '#efb733'][i % 3], 0, h * (0.5 + i * 0.075), w, h * 0.055); fill(c, '#f3e6c4', 0, h * 0.42, w, h * 0.03); },
  // The bottoms of old crates, stencilled.
  salt: (c, w, h) => { planks(c, w, h, '#a98253', '#6f4f2c', 9); c.save(); c.translate(w / 2, h * 0.6); c.fillStyle = '#3a2a1cd9'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${w * 0.4}px ${DISPLAY}`; c.fillText('SALT', 0, 0); c.font = `700 ${w * 0.115}px ${DISPLAY}`; c.fillText('KEEP DRY. NET 50 LB', 0, w * 0.27); c.lineWidth = w * 0.014; c.strokeStyle = '#3a2a1cd9'; c.strokeRect(-w * 0.42, -w * 0.24, w * 0.84, w * 0.61); c.restore(); for (let j = 0; j < 9; j++) for (const x of [0.05, 0.95]) for (const y of [0.25, 0.75]) disc(c, '#43474a', w * x, ((j + y) * h) / 9, w * 0.011); },
  walsh: (c, w, h) => { quilt(c, w, h); c.strokeStyle = '#7a3b2d'; c.lineWidth = w * 0.07; c.strokeRect(w * 0.035, w * 0.035, w * 0.93, h - w * 0.07); },
};
