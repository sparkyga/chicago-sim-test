import * as THREE from 'three';
import { DISPLAY, paint } from '../../game/art';
import { lambert } from '../../render/materials';
import { SONGS } from '../../core/music';
import { JOBS } from './spots';

/** The records as things: black vinyl whose grooves catch the light as real ones do, labels, and eight sleeves in two colors each. Labels and sleeves are on one sheet, painted once. */
type C = CanvasRenderingContext2D;
const { sin, cos, PI, min, max } = Math, TAU = PI * 2;
/** Radius of a record, its label and its hole; edge of a sleeve. */
export const R = 0.151, LABEL = 0.05, HOLE = 0.0037, SLEEVE = 0.315;
export const title = (n: number) => SONGS.find((s) => s.id === JOBS[n - 1].song)?.title ?? 'Side A';

/** Paper and ink of each. */
const INK: [paper: string, ink: string][] = [['#f3ead2', '#2b6f8f'], ['#f2b89a', '#4b2c5e'], ['#e8792b', '#1d1c20'], ['#0f6f73', '#f4efe0'], ['#2f7a45', '#f7f2de'], ['#1d2f55', '#f1c64a'], ['#c9352b', '#f6ead0'], ['#d9a441', '#3a2118']];
/** What is on the sleeves. Each shows how its song is made; nobody has to notice. */
const ART: ((c: C, s: number) => void)[] = [
  // Drops that fall nearer and nearer to where they should.
  (c, s) => { for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const e = (1 - j / 6) * 0.055, x = s * (0.14 + i * 0.12 + e * sin(i * 7.1 + j * 3.3)), y = s * (0.12 + j * 0.115 + e * cos(i * 4.7 + j * 5.9)), r = s * 0.026; c.beginPath(); c.arc(x, y, r, 0, PI); c.lineTo(x, y - r * 2.4); c.closePath(); c.fill(); } },
  // Two who take turns.
  (c, s) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(s * (0.155 + i * 0.23), s * (0.155 + j * 0.23), s * 0.1, (i + j) % 2 ? 0 : PI, (i + j) % 2 ? PI : TAU); c.fill(); } },
  // Around the block, and around the next.
  (c, s) => { c.lineWidth = s * 0.05; c.beginPath(); let x = 0.14, y = 0.86, l = 0.72; c.moveTo(s * x, s * y); for (let i = 0; i < 9; i++) { const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][i % 4]; x += d[0] * l; y += d[1] * l; c.lineTo(s * x, s * y); if (i % 2) l -= 0.15; } c.stroke(); },
  // A bridge that opens for one sail.
  (c, s) => { for (const k of [1, -1]) { c.save(); c.translate(s * (0.5 + k * 0.4), s * 0.66); c.rotate(k * 0.95); c.fillRect(k > 0 ? -s * 0.36 : 0, -s * 0.03, s * 0.36, s * 0.06); c.restore(); } c.beginPath(); c.moveTo(s * 0.5, s * 0.2); c.lineTo(s * 0.5, s * 0.64); c.lineTo(s * 0.63, s * 0.64); c.fill(); for (let i = 0; i < 4; i++) c.fillRect(s * 0.1, s * (0.72 + i * 0.05), s * 0.8, s * 0.018); },
  // Nine innings and one ball.
  (c, s) => { for (let i = 0; i < 9; i++) c.fillRect(s * (0.1 + i * 0.091), s * (0.86 - 0.045 * i), s * 0.055, s * 0.045 * i + s * 0.04); c.beginPath(); c.arc(s * 0.74, s * 0.22, s * 0.085, 0, TAU); c.fill(); c.lineWidth = s * 0.012; c.setLineDash([s * 0.03, s * 0.03]); c.beginPath(); c.moveTo(s * 0.1, s * 0.72); c.quadraticCurveTo(s * 0.42, s * 0.1, s * 0.66, s * 0.2); c.stroke(); c.setLineDash([]); },
  // Rings on the water, and a line that waits.
  (c, s) => { c.lineWidth = s * 0.016; for (let i = 1; i < 7; i++) { c.beginPath(); c.ellipse(s * 0.56, s * 0.6, s * 0.062 * i, s * 0.036 * i, 0, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(s * 0.1, s * 0.08); c.quadraticCurveTo(s * 0.5, s * 0.16, s * 0.56, s * 0.6); c.stroke(); },
  // Three buckets from above.
  (c, s) => { c.lineWidth = s * 0.03; for (const [x, y, r] of [[0.32, 0.36, 0.21], [0.7, 0.3, 0.15], [0.62, 0.7, 0.24]]) for (let q = r; q > 0.03; q -= 0.062) { c.beginPath(); c.arc(s * x, s * y, s * q, 0, TAU); c.stroke(); } },
  // The other side.
  (c, s) => { c.beginPath(); c.arc(s * 0.5, s * 0.5, s * 0.39, 0, TAU); c.fill(); c.fillStyle = INK[7][0]; c.beginPath(); c.arc(s * 0.5, s * 0.5, s * 0.13, 0, TAU); c.fill(); c.fillStyle = INK[7][1]; c.beginPath(); c.arc(s * 0.5, s * 0.5, s * 0.016, 0, TAU); c.fill(); c.strokeStyle = INK[7][0]; c.lineWidth = s * 0.02; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 0.5, s * 0.5); c.lineTo(s * 0.5, s * 0.2); c.moveTo(s * 0.5, s * 0.5); c.lineTo(s * 0.68, s * 0.6); c.stroke(); c.lineCap = 'butt'; },
];
const CELL = 256;
/** A title on as many lines as it takes, each as wide as there is room. */
function lines(c: C, text: string, x: number, y: number, w: number, h: number) {
  const words = text.toUpperCase().split(' '), rows: string[] = [];
  for (const q of words) { const l = rows[rows.length - 1]; if (l && (l + q).length < 11) rows[rows.length - 1] = `${l} ${q}`; else rows.push(q); }
  const size = min(h / rows.length, h * 0.5); c.textAlign = 'center'; c.textBaseline = 'middle';
  rows.forEach((l, i) => { c.font = `800 ${size}px ${DISPLAY}`; const k = min(1, w / c.measureText(l).width); c.font = `800 ${size * k}px ${DISPLAY}`; c.fillText(l, x, y + (i - (rows.length - 1) / 2) * size * 0.98); });
}
function label(c: C, n: number, s: number) {
  const [paper, ink] = INK[n - 1], m = s / 2;
  c.fillStyle = paper; c.fillRect(0, 0, s, s); c.fillStyle = c.strokeStyle = ink;
  c.lineWidth = s * 0.012; c.beginPath(); c.arc(m, m, s * 0.465, 0, TAU); c.stroke();
  lines(c, title(n), m, s * 0.265, s * 0.7, s * 0.27);
  c.fillRect(s * 0.1, s * 0.445, s * 0.27, s * 0.012); c.fillRect(s * 0.63, s * 0.445, s * 0.27, s * 0.012);
  c.font = `700 ${s * 0.095}px ${DISPLAY}`; c.fillText('33⅓', s * 0.22, s * 0.525); c.fillText(n === 8 ? 'B' : 'A', s * 0.78, s * 0.525);
  c.font = `700 ${s * 0.062}px ${DISPLAY}`; c.fillText('PROPERTY OF MAXINE', m, s * 0.7); c.fillText('614 W BELMONT', m, s * 0.775); c.font = `700 ${s * 0.05}px ${DISPLAY}`; c.fillText('PLEASE RETURN', m, s * 0.85);
}
function sleeve(c: C, n: number, s: number) {
  const [paper, ink] = INK[n - 1]; c.fillStyle = paper; c.fillRect(0, 0, s, s); c.fillStyle = c.strokeStyle = ink;
  c.save(); ART[n - 1](c, s); c.restore();
  // Forty years in a shelf: a ring of wear where the record pressed against the paper, and soft corners.
  c.strokeStyle = 'rgba(255,250,235,0.13)'; c.lineWidth = s * 0.02; c.beginPath(); c.arc(s / 2, s / 2, s * 0.45, 0.4, 5.2); c.stroke();
  c.fillStyle = paper; c.fillRect(0, s * 0.9, s, s * 0.1); c.fillStyle = ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `800 ${s * 0.075}px ${DISPLAY}`; c.fillText(title(n).toUpperCase(), s * 0.05, s * 0.952);
}
let sheet: THREE.CanvasTexture | null = null;
/** Two rows of labels, two of sleeves. */
function art() {
  if (sheet) return sheet;
  sheet = paint(CELL * 4, CELL * 4, (c) => { for (let n = 1; n < 9; n++) for (const [k, f] of [[0, label], [2, sleeve]] as const) { c.save(); c.translate(((n - 1) % 4) * CELL, (k + Math.floor((n - 1) / 4)) * CELL); c.beginPath(); c.rect(0, 0, CELL, CELL); c.clip(); f(c, n, CELL); c.restore(); } });
  sheet.colorSpace = THREE.SRGBColorSpace; sheet.userData.shared = true; sheet.anisotropy = 8;
  return sheet;
}
/** The painted parts, once lettering has loaded: called when somebody is near for the first time. */
const cell = (n: number, row: 0 | 2, u: number, v: number): [number, number] => { const e = 0.006; return [(((n - 1) % 4) + e + u * (1 - 2 * e)) / 4, 1 - (row + Math.floor((n - 1) / 4) + e + (1 - v) * (1 - 2 * e)) / 4]; };

/** Something to put on the shelf: a record or a sleeve, and where. In its own frame it lies flat, label up, the top of the label toward -z. `spin` records turn with `turn`. */
export interface Piece { n: number; what: 'record' | 'sleeve'; at?: THREE.Matrix4; spin?: boolean; /** Hands on it instead of a title, and no label to see: see the clock. */ blank?: boolean }
export interface Looks { /** Turn of all that spin, in radians. */ uTurn: { value: number }; /** 0 to 1: how much years lie on it. */ uDust: { value: number }; /** 0 to 1: a flash of light on the grooves. */ uFlash: { value: number } }
const N = 44;
const P = new THREE.Vector3(), Q = new THREE.Vector3(), O = new THREE.Vector3(), X = new THREE.Vector3();

/** Any number of records and sleeves in one mesh and one draw call. */
export function pressing(pieces: Piece[], over: Partial<Looks> = {}): { mesh: THREE.Mesh; looks: Looks } {
  const pos: number[] = [], nrm: number[] = [], uv: number[] = [], tan: number[] = [], kind: number[] = [], piv: number[] = [], axis: number[] = [], hush: number[] = [], idx: number[] = [], looks: Looks = { uTurn: { value: 0 }, uDust: { value: 0 }, uFlash: { value: 0 }, ...over };
  const I = new THREE.Matrix4();
  for (const p of pieces) {
    const M = p.at ?? I, c = O.setFromMatrixPosition(M).clone(), up = X.set(0, 1, 0).transformDirection(M).clone();
    const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, tx: number, tz: number, k: number, r: number) => {
      P.set(x, y, z).applyMatrix4(M); pos.push(P.x, P.y, P.z); Q.set(nx, ny, nz).transformDirection(M); nrm.push(Q.x, Q.y, Q.z); Q.set(tx, 0, tz).transformDirection(M); tan.push(Q.x, Q.y, Q.z); uv.push(u, v); kind.push(k, r);
      piv.push(c.x, c.y, c.z, p.spin ? 1 : 0); axis.push(up.x, up.y, up.z); hush.push(p.blank ? 1 : 0);
    };
    if (p.what === 'sleeve') {
      const h = SLEEVE / 2, t = 0.003;
      for (const s of [1, -1]) { const b = pos.length / 3; for (const [a, e] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const [u, v] = cell(p.n, 2, s > 0 ? (a + 1) / 2 : 0.02, s > 0 ? (1 - e) / 2 : 0.02); put(a * h, s * t, e * h, 0, s, 0, u, v, 1, 0, 1, 0); } if (s > 0) idx.push(b, b + 1, b + 2, b, b + 2, b + 3); else idx.push(b, b + 2, b + 1, b, b + 3, b + 2); }
      const e = pos.length / 3, o = [[-h, h], [h, h], [h, -h], [-h, -h]], [eu, ev] = cell(p.n, 2, 0.02, 0.02); o.forEach(([a, b], i) => { const [f, g] = o[(i + 1) % 4], nx = i === 1 ? 1 : i === 3 ? -1 : 0, nz = i === 0 ? 1 : i === 2 ? -1 : 0; for (const [q, w, y] of [[a, b, -t], [f, g, -t], [f, g, t], [a, b, t]]) put(q, y, w, nx, 0, nz, eu, ev, 1, 0, 1, 0); });
      for (let i = 0; i < 4; i++) { const b = e + i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      continue;
    }
    // Rings from the hole to the rim: label, a smooth land, grooves, the bead at the edge. A little warped, like everything that has lain in the sun.
    const warp = (r: number, a: number) => 0.0022 * (r / R) ** 2 * cos(2 * a + 0.6);
    const rings: [r: number, y: number, kind: number][] = [[HOLE, 0.0012, 1], [LABEL, 0.0012, 1], [LABEL, 0.0011, 0], [0.1, 0.0009, 0], [R - 0.004, 0.0010, 0], [R, 0.0004, 0]];
    for (const s of [1, -1]) {
      const b = pos.length / 3;
      rings.forEach(([r, y, k]) => { for (let i = 0; i <= N; i++) { const a = (i / N) * TAU, x = cos(a), z = sin(a), l = min(1, r / LABEL) * 0.485, [u, v] = k ? cell(p.n, 0, 0.5 + x * l * s, 0.5 - z * l) : [x * r * 40, z * r * 40]; put(x * r, s * y + warp(r, a), z * r, r === R ? x * 0.7 : 0, s * (r === R ? 0.7 : 1), r === R ? z * 0.7 : 0, u, v, -z, x, k && p.blank ? 2 : k, r / R); } });
      for (let j = 0; j + 1 < rings.length; j++) { if (rings[j][0] === rings[j + 1][0]) continue; for (let i = 0; i < N; i++) { const q = b + j * (N + 1) + i, w = q + N + 1; if (s > 0) idx.push(q, q + 1, w, w, q + 1, w + 1); else idx.push(q, w, q + 1, w, w + 1, q + 1); } }
    }
  }
  const g = new THREE.BufferGeometry(), F = (n: string, a: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  F('position', pos, 3); F('normal', nrm, 3); F('uv', uv, 2); F('tang', tan, 3); F('kind', kind, 2); F('piv', piv, 4); F('axis', axis, 3); F('hush', hush, 1); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, vinyl(looks)); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'record';
  return { mesh, looks };
}

/** Grooves are thousands of tiny rings, so light does not make a spot on them but two bright wedges that point at the middle and turn with the eye. White light comes apart in them. */
function vinyl(looks: Looks) {
  const m = lambert({
    name: 'vinyl', uniforms: { ...looks },
    vHead: 'attribute vec3 tang, axis;\nattribute vec2 kind;\nattribute vec4 piv;\nuniform float uTurn;\nattribute float hush;\nvarying vec3 vT;\nvarying vec2 vK;\nvarying float vH;\nvec3 spun(vec3 v, vec3 k, float a) { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }',
    vBegin: 'vK = kind; vH = hush; vec3 tg = tang; if (piv.w > 0.5) { transformed = piv.xyz + spun(position - piv.xyz, axis, uTurn); tg = spun(tang, axis, uTurn); } vT = mat3(modelMatrix) * tg;',
    fHead: 'uniform float uDust, uFlash;\nvarying vec3 vT;\nvarying vec2 vK;\nvarying float vH;',
    color: `if (vK.x < 0.5 || vK.x > 1.5) {
        vec3 T = normalize(vT), day = normalize(uSunDir + vec3(0.0, 0.25, 0.0)), L = normalize(mix(day, vec3(0.35, 0.85, 0.4), max(uNight, gDry))), H = normalize(L + V);
        // Only the part of the light that runs along the record finds a groove to stand across: hence two wedges, not a spot.
        vec3 Hp = H - n * dot(n, H), rad = cross(n, T); float hl = length(Hp), ca = dot(rad, Hp / max(hl, 1e-3)), th = 1.0 - abs(ca), some = 0.35 + 0.65 * smoothstep(0.02, 0.25, hl), sp = pow(abs(ca), 70.0) * some, wide = pow(abs(ca), 9.0) * some, r = vK.y;
        // Between two songs the groove runs wider, and by the label there is none.
        float gap = smoothstep(0.012, 0.0, abs(r - 0.56)) + smoothstep(0.012, 0.0, abs(r - 0.76)) + smoothstep(0.012, 0.0, abs(r - 0.42)), fine = 0.80 + 0.20 * sin(r * 260.0);
        vec3 hue = 0.5 + 0.5 * cos(6.2832 * (th * 3.2 + r * 0.9 + vec3(0.0, 0.33, 0.67)));
        float lum = mix(mix(0.62, 0.30, uNight), 0.10 + dot(rm.rgb, vec3(0.45)), gDry), f = pow(1.0 - abs(dot(n, V)), 4.0);
        diffuseColor.rgb = vK.x > 1.5 ? vec3(0.012) : vec3(0.010 + 0.012 * gap);
        glow = (vec3(0.55) + hue * 0.45) * sp * fine * lum * (1.0 - 0.6 * gap) + hue * wide * lum * 0.05 + skyAt(reflect(-V, n)) * (0.035 + 0.35 * f) * (1.0 - 0.7 * gDry) + (hue * 0.8 + 0.1) * pow(abs(ca), 16.0) * uFlash * fine * 0.8;
        vec2 q = vMapUv * 1.7, i0 = floor(q), f0 = fract(q); f0 = f0 * f0 * (3.0 - 2.0 * f0);
        #define HQ(o) fract(sin(dot(i0 + o, vec2(12.9898, 78.233))) * 43758.5453)
        float d = uDust * (0.35 + 0.65 * mix(mix(HQ(vec2(0.0)), HQ(vec2(1.0, 0.0)), f0.x), mix(HQ(vec2(0.0, 1.0)), HQ(vec2(1.0)), f0.x), f0.y));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.25, 0.19), d * 0.75); glow *= (1.0 - 0.85 * uDust) * (vH < 0.5 ? 1.0 : 0.22);
      } else diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.36, 0.28), uDust * 0.45);`,
  }, { map: art(), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); // what it lies on may be a decal
  m.userData.own = true;
  return m;
}
/** One record by itself, flat, label up. */
export const record = (n: number, o: Omit<Piece, 'n' | 'what'> = {}, over: Partial<Looks> = {}) => pressing([{ n, what: 'record', ...o }], over);
/** The whole sheet, for anybody who needs a sleeve elsewhere, such as the journal. */
export const sheetOf = () => art();
export const clampK = (v: number) => max(0, min(1, v));
