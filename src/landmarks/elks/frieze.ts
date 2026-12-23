import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { decalMaterial } from '../../render/materials';
import { dice } from '../halls/form';
import { R } from './plan';

const { sin, cos, PI } = Math;
/** Strip round the outside of the base, from s0 to s1 metres right of the door (negative is left). */
function strip(t: THREE.Texture, r: number, s0: number, s1: number, y0: number, y1: number, u0: number, u1: number, n: number) {
  const g = new THREE.BufferGeometry(), pos: number[] = [], nrm: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) { const k = i / n, a = -(s0 + (s1 - s0) * k) / r, u = u0 + (u1 - u0) * k; for (const [y, v] of [[y0, 0], [y1, 1]]) { pos.push(cos(a) * r, y, sin(a) * r); nrm.push(cos(a), 0, sin(a)); uv.push(u, v); } if (i) { const q = i * 2; idx.push(q - 2, q, q + 1, q - 2, q + 1, q - 1); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, decalMaterial(t));
  g.userData.shared = true;
  m.receiveShadow = true;
  return m;
}

/** Name over the door. */
export function title() {
  const text = 'ELKS NATIONAL MEMORIAL', t = paint(2048, 156, (c, w, h) => {
    c.fillStyle = '#cfc6b1'; c.fillRect(0, 0, w, h); c.fillStyle = '#b4aa94'; c.fillRect(0, 0, w, 4); c.fillRect(0, h - 4, w, 4); c.fillRect(0, 0, 4, h); c.fillRect(w - 4, 0, 4, h);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 124px ${DISPLAY}`; c.letterSpacing = '19px';
    // Cut into the stone: light on the lower edge, shade in the groove.
    c.fillStyle = '#eee7d6'; c.fillText(text, w / 2 + 13, h * 0.545 + 4, w * 0.94); c.fillStyle = '#5f5544'; c.fillText(text, w / 2 + 10, h * 0.545, w * 0.94);
  });
  return strip(t, R.base + 0.03, -4.7, 4.7, 15.36, 16.08, 0, 1, 12);
}

/** The carved band: people on their way from war to peace, in low relief. Drawn once and run round both sides. */
export function frieze() {
  const L = 24.25, t = paint(2048, 136, relief);
  t.wrapS = THREE.RepeatWrapping;
  const a = strip(t, R.base + 0.025, 2.4, PI * R.base - 0.01, 13.3, 14.9, 0, (PI * R.base - 2.4) / L, 46), b = strip(t, R.base + 0.025, -PI * R.base + 0.01, -2.4, 13.3, 14.9, (PI * R.base - 2.4) / L, 0, 46);
  // One mesh for both halves.
  const g = a.geometry, q = b.geometry, n = g.getAttribute('position').count;
  for (const k of ['position', 'normal', 'uv']) { const x = g.getAttribute(k), y = q.getAttribute(k), z = new Float32Array(x.array.length + y.array.length); z.set(x.array); z.set(y.array, x.array.length); g.setAttribute(k, new THREE.BufferAttribute(z, x.itemSize)); }
  g.setIndex([...Array.from(g.getIndex()!.array), ...Array.from(q.getIndex()!.array).map((i) => i + n)]);
  g.computeBoundingSphere();
  b.material.dispose(); q.dispose();
  return a;
}

function relief(c: CanvasRenderingContext2D, w: number, h: number) {
  const rnd = dice(77);
  c.fillStyle = '#c2b9a3'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#d3cbb7'; c.fillRect(0, 0, w, 7); c.fillRect(0, h - 9, w, 9); c.fillStyle = '#9d9480'; c.fillRect(0, 7, w, 2); c.fillRect(0, h - 11, w, 2);
  const foot = h - 11;
  /** Cut a shape: dark edge to the lower left, light body, a brighter ridge. */
  const cut = (f: () => void) => { for (const [dx, dy, col] of [[-3, 2, '#8d846f'], [0, 0, '#dcd5c3']] as const) { c.save(); c.translate(dx, dy); c.fillStyle = c.strokeStyle = col; f(); c.restore(); } };
  const limb = (p: number[][], lw: number) => { c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const person = (x: number, k: number, step: number, arm: number[][], robe: boolean, extra?: (x: number, y: number) => void) => cut(() => {
    const y = foot, H = 104 * k;
    if (robe) { c.beginPath(); c.moveTo(x - 7 * k, y - H * 0.8); c.quadraticCurveTo(x - 13 * k, y - H * 0.35, x - 17 * k, y); c.lineTo(x + 17 * k, y); c.quadraticCurveTo(x + 9 * k, y - H * 0.4, x + 9 * k, y - H * 0.8); c.fill(); } else { limb([[x, y - H * 0.45], [x + step * 0.55, y - H * 0.22], [x + step, y - 2]], 9 * k); limb([[x, y - H * 0.45], [x - step * 0.4, y - H * 0.24], [x - step, y - 2]], 9 * k); c.beginPath(); c.moveTo(x - 9 * k, y - H * 0.8); c.lineTo(x + 10 * k, y - H * 0.8); c.lineTo(x + 8 * k, y - H * 0.38); c.lineTo(x - 9 * k, y - H * 0.38); c.fill(); }
    limb([[x + 2 * k, y - H * 0.76], ...arm.map(([a, b]) => [x + a * k, y - b * k])], 6.5 * k);
    c.beginPath(); c.ellipse(x + 1.5 * k, y - H * 0.91, 7.6 * k, 9.4 * k, 0.15, 0, 7); c.fill();
    extra?.(x, y);
  });
  const folds = (x: number, k: number) => { c.strokeStyle = '#a89f8a'; c.lineWidth = 1.6; for (const d of [-8, -2, 4, 10]) { c.beginPath(); c.moveTo(x + d * 0.4 * k, foot - 74 * k); c.quadraticCurveTo(x + d * 0.8 * k, foot - 40 * k, x + d * 1.3 * k, foot - 3); c.stroke(); } };
  const horse = (x: number) => cut(() => {
    const y = foot; c.beginPath(); c.ellipse(x, y - 56, 35, 17, -0.05, 0, 7); c.fill(); limb([[x + 28, y - 62], [x + 44, y - 88]], 17); limb([[x + 44, y - 88], [x + 62, y - 80]], 11); limb([[x - 34, y - 58], [x - 45, y - 34]], 6);
    for (const [a, b, d] of [[-24, -34, -26], [-16, -8, -16], [20, 32, 24], [26, 46, 48]]) limb([[x + a, y - 48], [x + b, y - 26], [x + d, y - 2]], 7.5);
  });
  const stag = (x: number) => { cut(() => { const y = foot; c.beginPath(); c.ellipse(x, y - 47, 30, 14, -0.08, 0, 7); c.fill(); limb([[x + 24, y - 52], [x + 34, y - 76]], 12); limb([[x + 34, y - 77], [x + 49, y - 72]], 8); for (const [a, b] of [[-22, -26], [-15, -11], [16, 20], [22, 30]]) limb([[x + a, y - 40], [x + (a + b) / 2, y - 20], [x + b, y - 2]], 5); for (const s of [0, 6]) { limb([[x + 33 + s, y - 82], [x + 24 + s * 1.6, y - 98], [x + 28 + s * 2, y - 116]], 3); limb([[x + 27 + s * 1.5, y - 94], [x + 38 + s, y - 104]], 2.4); limb([[x + 26 + s * 1.8, y - 106], [x + 37 + s, y - 114]], 2.4); } }); };
  const sheaf = (x: number) => cut(() => { for (let i = -5; i <= 5; i++) limb([[x + i * 1.4, foot], [x + i * 0.9, foot - 30], [x + i * 4.2, foot - 62 - (i % 2) * 5]], 3.4); limb([[x - 7, foot - 30], [x + 7, foot - 30]], 6); });
  const tree = (x: number) => cut(() => { limb([[x, foot], [x + 2, foot - 50], [x - 3, foot - 84]], 8); for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = rnd() * 30; c.beginPath(); c.ellipse(x + cos(a) * r, foot - 88 + sin(a) * r * 0.62, 8, 4.5, a, 0, 7); c.fill(); } });
  let x = 46;
  const spear = (q: number, y: number) => limb([[q + 21, y], [q + 13, y - 118]], 3.4), shield = (q: number, y: number) => { c.beginPath(); c.arc(q + 17, y - 56, 18, 0, 7); c.fill(); };
  for (let i = 0; i < 3; i++) { person(x, 1, 15, [[14, 62], [18, 60]], false, i % 2 ? spear : (q, y) => { spear(q, y); shield(q, y); }); x += 62; }
  horse(x + 18); person(x + 10, 0.8, 2, [[20, 58], [34, 60]], false, (q, y) => limb([[q + 26, y - 40], [q + 40, y - 122]], 3)); x += 128;
  for (let i = 0; i < 2; i++) { person(x, 1, 14, [[17, 86], [30, 104]], false, (q, y) => { c.beginPath(); c.moveTo(q + 30, y - 108); c.lineTo(q + 52, y - 118); c.lineTo(q + 52, y - 98); c.fill(); }); x += 66; }
  person(x, 1, 12, [[22, 74], [38, 90]], true, (q, y) => { limb([[q + 38, y - 40], [q + 38, y - 122]], 3.4); c.beginPath(); c.moveTo(q + 38, y - 122); c.quadraticCurveTo(q + 62, y - 126, q + 82, y - 112); c.lineTo(q + 80, y - 82); c.quadraticCurveTo(q + 60, y - 92, q + 38, y - 86); c.fill(); }); folds(x, 1); x += 122;
  stag(x + 20); x += 104; tree(x); x += 74;
  person(x, 1, 8, [[14, 60], [20, 44]], true); folds(x, 1); person(x + 30, 0.62, 5, [[-10, 66], [-14, 74]], true); folds(x + 30, 0.62); x += 88;
  for (const d of [0, 1]) { person(x + d * 46, 1, 10, d ? [[-14, 66], [-24, 70]] : [[14, 66], [24, 70]], !!d); if (d) folds(x + 46, 1); } x += 108;
  sheaf(x); x += 46; person(x, 1, 13, [[16, 64], [28, 52]], false, (q, y) => { c.beginPath(); c.arc(q + 36, y - 66, 17, 2.2, 5.2); c.lineWidth = 5; c.stroke(); }); x += 62; sheaf(x + 6); x += 64;
  horse(x + 24); limb([[0, 0], [0, 0]], 1); cut(() => limb([[x - 22, foot - 50], [x - 64, foot - 14], [x - 88, foot - 6]], 5)); person(x - 0 + 92, 1, 15, [[12, 60], [22, 58]], false); x += 168;
  for (let i = 0; i < 3; i++) { person(x, 0.94 + (i % 2) * 0.06, 8, [[16, 72], [22, 96 - i * 8]], true, (q, y) => { for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(q + 22 + k * 3, y - 98 - k * 5 + i * 8, 7, 3, -0.7, 0, 7); c.fill(); } }); folds(x, 1); x += 62; }
  tree(x + 6); x += 74; stag(x + 14); x += 96;
  person(x, 1, 8, [[-14, 70], [-18, 84]], true, (q, y) => { c.beginPath(); c.arc(q - 20, y - 92, 8, 0, 7); c.fill(); }); folds(x, 1); x += 58;
  while (x < w - 130) { person(x, 1, 12, [[15, 62], [24, 70]], x % 3 < 1.5); x += 60; } sheaf(Math.min(x, w - 60)); if (x < w - 120) tree(x + 60);
}
