import * as THREE from 'three';
import { DISPLAY } from '../../game/art';
import { lambert } from '../../render/materials';
import { cos, letters, max, min, PI, seeded, sin, type V3 } from './kit';

/** What hangs on the walls of the third floor of the Flat Iron. Every piece has a side for the day and one that only shows under black light. */
export type Draw = (c: CanvasRenderingContext2D, W: number, H: number) => void;
/** 0 by day; 1 when the lamps are off and only the black light is left. */
export const BLACK = { value: 0 };

export interface Stamp { w: number; h: number; u: [number, number, number, number] }

/** Artwork on two canvases of the same layout, day and dark, in one draw call. Where nothing is painted the wall shows. */
export class Walls {
  private pos: number[] = []; private nrm: number[] = []; private uv: number[] = []; private idx: number[] = [];
  private jobs: [number, number, number, number, Draw | null, Draw | null][] = [];
  private x = 0; private y = 0; private row = 0;
  constructor(readonly size = 2048) {}
  /** Reserve w by h metres, `px` pixels each. */
  art(w: number, h: number, px: number, day: Draw | null, ink: Draw | null = null): Stamp {
    const W = Math.ceil(w * px), H = Math.ceil(h * px), s = this.size;
    if (this.x + W + 4 > s) { this.x = 0; this.y += this.row; this.row = 0; }
    if (this.y + H + 4 > s) throw new Error('the pictures do not fit');
    const x = this.x + 2, y = this.y + 2;
    this.x += W + 4; this.row = max(this.row, H + 4); this.jobs.push([x, y, W, H, day, ink]);
    return { w, h, u: [(x + 0.5) / s, 1 - (y + H - 0.5) / s, (x + W - 0.5) / s, 1 - (y + 0.5) / s] };
  }
  /** Corners counter-clockwise from the front, beginning at the lower left. */
  quad(s: Stamp, a: V3, b: V3, c: V3, d: V3, at?: number[][]) {
    const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], w = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1, k = this.pos.length / 3, [u0, v0, u1, v1] = s.u;
    this.pos.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) this.nrm.push(n[0] / l, n[1] / l, n[2] / l);
    for (const [e, f] of at ?? [[0, 0], [1, 0], [1, 1], [0, 1]]) this.uv.push(u0 + (u1 - u0) * e, v0 + (v1 - v0) * f);
    this.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  /** Hang it with its middle at a point, facing the turn `a` as in Shape.at: 0 looks east, a quarter turn north. `tilt` turns it in its own plane. */
  hang(s: Stamp, x: number, y: number, z: number, a: number, tilt = 0) {
    const c = cos(a), n = sin(a), e = cos(tilt), f = sin(tilt), p = (u: number, v: number): V3 => { const k = (u * e - v * f), h = u * f + v * e; return [x - n * k, y + h, z - c * k]; };
    this.quad(s, p(-s.w / 2, -s.h / 2), p(s.w / 2, -s.h / 2), p(s.w / 2, s.h / 2), p(-s.w / 2, s.h / 2));
  }
  /** Lay it on the floor, its top edge toward the turn `a`. */
  lay(s: Stamp, x: number, y: number, z: number, a: number, k = 1) {
    const c = cos(a), n = sin(a), p = (u: number, v: number): V3 => [x + (c * v + n * u) * k, y, z + (-n * v + c * u) * k];
    this.quad(s, p(-s.w / 2, -s.h / 2), p(s.w / 2, -s.h / 2), p(s.w / 2, s.h / 2), p(-s.w / 2, s.h / 2));
  }
  mesh() {
    const sheet = (k: 4 | 5) => {
      const e = document.createElement('canvas'); e.width = e.height = this.size;
      const c = e.getContext('2d')!; if (k === 5) { c.fillStyle = '#000'; c.fillRect(0, 0, this.size, this.size); }
      for (const j of this.jobs) { const f = j[k]; if (!f) continue; c.save(); c.beginPath(); c.rect(j[0] - 1, j[1] - 1, j[2] + 2, j[3] + 2); c.clip(); c.translate(j[0], j[1]); f(c, j[2], j[3]); c.restore(); }
      const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    };
    const day = sheet(4), ink = sheet(5), g = new THREE.BufferGeometry();
    for (const [n, a, k] of [['position', this.pos, 3], ['normal', this.nrm, 3], ['uv', this.uv, 2]] as const) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    g.setIndex(this.idx); g.computeBoundingSphere();
    const m = lambert({
      name: 'flatiron-art', uniforms: { uInk: { value: ink }, uBlack: BLACK }, fHead: 'uniform sampler2D uInk;\nuniform float uBlack;', glow: '',
      color: `vec3 ink = texture2D(uInk, vMapUv).rgb; float s = clamp(max(ink.r, max(ink.g, ink.b)) * 1.7, 0.0, 1.0) * uBlack;
        glow = ink * uBlack * 1.25 + diffuseColor.rgb * vec3(0.05, 0.04, 0.22) * uBlack;
        diffuseColor.rgb *= smoothstep(0.0, 0.5, diffuseColor.a); diffuseColor.a = max(diffuseColor.a, s);
        if (diffuseColor.a < 0.02) discard;`,
    }, { map: day, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    m.userData.own = true; const o = new THREE.Mesh(g, m);
    o.renderOrder = 2; o.userData.ink = ink; return o;
  }
}

// ------------------------------------------------------------------ brushes --
const neon = (c: CanvasRenderingContext2D, color: string, w: number, path: () => void) => { c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = color; c.beginPath(); path(); c.globalAlpha = 0.22; c.lineWidth = w * 3.6; c.stroke(); c.globalAlpha = 1; c.lineWidth = w; c.stroke(); c.restore(); };
const fill = (c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
const dot = (c: CanvasRenderingContext2D, color: string, x: number, y: number, r: number) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
/** A curve through points given as shares of the picture. */
const through = (c: CanvasRenderingContext2D, W: number, H: number, p: number[][], shut = false) => {
  const q = p.map(([x, y]) => [x * W, y * H]), n = q.length, at = (i: number) => (shut ? q[(i + n) % n] : q[max(0, min(n - 1, i))]);
  c.moveTo(q[0][0], q[0][1]);
  for (let i = 0; i < (shut ? n : n - 1); i++) { const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
};
const PAPER = '#f8f6f0', INK = '#17181a';
/** The skyline from the lake in one line, 0 to 1 across and up. */
export const SKY: number[][] = [[0, 0.06], [0.05, 0.06], [0.05, 0.22], [0.1, 0.22], [0.1, 0.14], [0.15, 0.14], [0.15, 0.44], [0.165, 0.44], [0.165, 0.56], [0.185, 0.56], [0.185, 0.4], [0.22, 0.4], [0.22, 0.3], [0.27, 0.3], [0.27, 0.62], [0.285, 0.62], [0.285, 0.8], [0.3, 0.8], [0.3, 0.97], [0.303, 0.8], [0.322, 0.8], [0.325, 0.97], [0.327, 0.8], [0.34, 0.8], [0.34, 0.52], [0.37, 0.52], [0.37, 0.34], [0.42, 0.34], [0.42, 0.5], [0.44, 0.56], [0.46, 0.5], [0.46, 0.26], [0.52, 0.26], [0.52, 0.42], [0.56, 0.42], [0.56, 0.64], [0.575, 0.64], [0.575, 0.7], [0.6, 0.7], [0.6, 0.36], [0.64, 0.36], [0.64, 0.2], [0.68, 0.2], [0.69, 0.76], [0.7, 0.76], [0.7, 0.94], [0.703, 0.76], [0.727, 0.76], [0.73, 0.94], [0.73, 0.76], [0.74, 0.76], [0.755, 0.2], [0.8, 0.2], [0.8, 0.38], [0.84, 0.38], [0.84, 0.24], [0.9, 0.24], [0.9, 0.12], [0.95, 0.12], [0.95, 0.06], [1, 0.06]];
const sky = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => SKY.forEach(([u, v], i) => { if (i) c.lineTo(x + u * w, y + h - v * h); else c.moveTo(x, y + h - v * h); });

/** One hot dog, w wide, dragged through the garden. With `red` it is the wrong one. */
function dog(c: CanvasRenderingContext2D, x: number, y: number, w: number, red: boolean, day = true) {
  c.save(); c.translate(x, y); c.rotate(-0.22); c.lineCap = 'round';
  const line = (col: string, lw: number, dy: number, half: number) => { c.strokeStyle = col; c.lineWidth = lw * w; c.beginPath(); c.moveTo(-half * w, dy * w); c.quadraticCurveTo(0, (dy + 0.05) * w, half * w, dy * w); c.stroke(); };
  const zig = (col: string, lw: number) => { c.strokeStyle = col; c.lineWidth = lw * w; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 12; i++) { const u = -0.36 + (i / 12) * 0.72, v = (i % 2 ? 0.035 : -0.035) + 0.02; if (i) c.lineTo(u * w, v * w); else c.moveTo(u * w, v * w); } c.stroke(); };
  if (day) { line('#c98f4c', 0.27, 0.06, 0.33); line('#e3b26c', 0.2, 0.02, 0.33); line('#8e2f22', 0.15, 0.0, 0.42); line('#b8452f', 0.06, -0.025, 0.4); if (!red) { for (let i = 0; i < 9; i++) dot(c, '#3f9a4a', (-0.32 + i * 0.08) * w, 0.075 * w, 0.028 * w); for (const u of [-0.22, 0.05, 0.28]) dot(c, '#d8432f', u * w, -0.075 * w, 0.045 * w); } }
  zig(red ? '#e4201c' : '#f3c32c', red ? 0.05 : 0.035); c.restore();
}

// ----------------------------------------------------------------- the pieces --
type Piece = { w: number; h: number; px: number; day: Draw; ink: Draw; frame?: number };
export const PIECES = {
  /** White on white. After dark there is a bear in it. */
  white: { w: 3.2, h: 1.95, px: 100, frame: 0xf0ede4, day: (c, W, H) => { fill(c, '#fbfaf6', 0, 0, W, H); const r = seeded(5); for (let i = 0; i < 260; i++) { c.fillStyle = r() < 0.5 ? '#ffffff66' : '#efece455'; c.fillRect(r() * W, r() * H, 6 + r() * 40, 1 + r() * 2); } },
    ink: (c, W, H) => { const r = seeded(9); for (let i = 0; i < 130; i++) dot(c, `rgba(190,220,255,${0.25 + r() * 0.6})`, r() * W, r() * H, 0.8 + r() * 2); neon(c, '#cfe6ff', 3, () => { through(c, W, H, [[0.16, 0.84], [0.17, 0.62], [0.2, 0.44], [0.32, 0.31], [0.46, 0.31], [0.58, 0.36], [0.68, 0.33], [0.725, 0.27], [0.755, 0.3], [0.8, 0.33], [0.86, 0.42], [0.875, 0.48], [0.83, 0.52], [0.76, 0.52], [0.7, 0.57], [0.67, 0.66], [0.68, 0.84]]); c.moveTo(0.61 * W, 0.84 * H); c.lineTo(0.585 * W, 0.68 * H); c.quadraticCurveTo(0.45 * W, 0.74 * H, 0.34 * W, 0.67 * H); c.lineTo(0.3 * W, 0.84 * H); }); dot(c, '#cfe6ff', 0.785 * W, 0.4 * H, 3.4); dot(c, '#cfe6ff', 0.872 * W, 0.455 * H, 4.6); } },
  /** A socket in a gold frame. */
  outlet: { w: 0.62, h: 0.74, px: 260, frame: 0xc69a3f, day: (c, W, H) => { fill(c, PAPER, 0, 0, W, H); c.strokeStyle = '#d8d2c2'; c.lineWidth = 2; c.strokeRect(W * 0.16, H * 0.15, W * 0.68, H * 0.7); fill(c, '#e9e6dc', W * 0.38, H * 0.32, W * 0.24, H * 0.34); for (const y of [0.4, 0.55]) { for (const x of [0.455, 0.545]) fill(c, '#26282b', W * x - 1.5, H * (y - 0.018), 3, H * 0.036); dot(c, '#26282b', W / 2, H * (y + 0.038), 2.2); } },
    ink: (c, W, H) => { neon(c, '#7cffb2', 2.5, () => { c.arc(W / 2, H * 0.5, W * 0.33, 0.35 * PI, 0.65 * PI); for (const x of [0.33, 0.67]) { c.moveTo(W * x + 9, H * 0.36); c.arc(W * x, H * 0.36, 9, 0, 7); } }); for (const x of [0.33, 0.67]) dot(c, '#7cffb2', W * x + 2, H * 0.365, 3.6); } },
  /** A face in one line. At night it winks. */
  line: { w: 1.15, h: 1.5, px: 200, frame: 0x2a2623, day: (c, W, H) => { fill(c, PAPER, 0, 0, W, H); c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.beginPath(); through(c, W, H, FACE); c.stroke(); dot(c, INK, W * 0.4, H * 0.42, 5); dot(c, INK, W * 0.635, H * 0.41, 5); },
    ink: (c, W, H) => { neon(c, '#ff5fa8', 4, () => through(c, W, H, FACE)); dot(c, '#ff5fa8', W * 0.4, H * 0.42, 6); neon(c, '#ff5fa8', 4, () => { c.moveTo(W * 0.585, H * 0.415); c.quadraticCurveTo(W * 0.635, H * 0.44, W * 0.69, H * 0.405); }); } },
  /** Blue, very early. After dark somebody is out there in a boat. */
  blue: { w: 3.3, h: 1.95, px: 100, frame: 0xe8e4da, day: (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); for (const [k, v] of [[0, '#1b3f8f'], [0.46, '#2f62bd'], [0.5, '#7fb0de'], [0.54, '#234f9f'], [1, '#112a63']] as const) g.addColorStop(k, v); c.fillStyle = g; c.fillRect(0, 0, W, H); const r = seeded(3); for (let i = 0; i < 420; i++) { c.fillStyle = r() < 0.5 ? '#ffffff0d' : '#00104014'; c.fillRect(r() * W, r() * H, 10 + r() * 60, 1.5); } },
    ink: (c, W, H) => { neon(c, '#58d8ff', 3, () => { c.moveTo(W * 0.6, H * 0.55); c.quadraticCurveTo(W * 0.66, H * 0.66, W * 0.72, H * 0.55); c.closePath(); c.moveTo(W * 0.66, H * 0.55); c.lineTo(W * 0.66, H * 0.36); }); dot(c, '#ffd76a', W * 0.66, H * 0.34, 7); c.globalAlpha = 0.3; dot(c, '#ffd76a', W * 0.66, H * 0.34, 20); c.globalAlpha = 1; for (let i = 0; i < 7; i++) neon(c, '#ffd76a', 2, () => { const y = H * (0.66 + i * 0.04), w = W * (0.03 - i * 0.003); c.moveTo(W * 0.66 - w, y); c.lineTo(W * 0.66 + w * 0.7, y); }); for (const [x, y, k] of [[0.2, 0.74, 1], [0.32, 0.84, 0.7], [0.42, 0.7, 0.55]]) neon(c, '#58d8ff', 2.4, () => { c.moveTo(W * x - 20 * k, H * y); c.quadraticCurveTo(W * x, H * y - 15 * k, W * x + 20 * k, H * y); c.lineTo(W * x + 32 * k, H * y - 9 * k); c.lineTo(W * x + 32 * k, H * y + 9 * k); c.lineTo(W * x + 20 * k, H * y); c.quadraticCurveTo(W * x, H * y + 15 * k, W * x - 20 * k, H * y); }); } },
  /** Rings that will not hold still. */
  rings: { w: 1.95, h: 1.95, px: 170, frame: 0x1c1d1f, day: (c, W, H) => rings(c, W, H, (i) => (i % 2 ? '#101113' : '#fbfaf5')), ink: (c, W, H) => rings(c, W, H, (i) => (i % 2 ? '#000' : ['#ff3b7f', '#ffb02e', '#7cff5a', '#38d6ff', '#a06bff'][(i / 2) % 5 | 0])) },
  /** Thirty-two hot dogs. One is wrong. */
  dogs: { w: 3.0, h: 1.72, px: 175, frame: 0xf4f1e8, day: (c, W, H) => { fill(c, PAPER, 0, 0, W, H); const col = ['#f2c7c2', '#cfe3ee', '#f5e3a9', '#cfe5c8', '#e2d3ea', '#f6d3b0']; for (let i = 0; i < 32; i++) { const x = i % 8, y = Math.floor(i / 8), w = W / 8, h = H / 4; fill(c, col[(x * 5 + y * 7) % 6], x * w + 2, y * h + 2, w - 4, h - 4); dog(c, (x + 0.5) * w, (y + 0.5) * h, w * 0.86, i === 21); } },
    ink: (c, W, H) => { for (let i = 0; i < 32; i++) dog(c, ((i % 8) + 0.5) * (W / 8), (Math.floor(i / 8) + 0.5) * (H / 4), (W / 8) * 0.86, i === 21, false); neon(c, '#ff3a30', 4, () => { const x = 5.5 * (W / 8), y = 2.5 * (H / 4), r = W / 17; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); } },
  /** The smallest picture in the building, on a wall of its own. */
  tiny: { w: 0.13, h: 0.1, px: 620, frame: 0xc69a3f, day: (c, W, H) => { fill(c, '#9cc7e0', 0, 0, W, H * 0.55); fill(c, '#6f9a4e', 0, H * 0.55, W, H * 0.45); dot(c, '#f3d34a', W * 0.75, H * 0.24, 6); c.fillStyle = '#4c6f3a'; c.beginPath(); c.moveTo(W * 0.1, H * 0.6); c.lineTo(W * 0.35, H * 0.25); c.lineTo(W * 0.6, H * 0.6); c.fill(); }, ink: (c, W, H) => { fill(c, '#000', 0, 0, W, H); letters(c, 'HI', W / 2, H / 2, W * 0.8, H * 0.8, '#ffe14a', 800); } },
  /** Seven stripes, two of them the same. */
  stripes: { w: 2.6, h: 1.7, px: 100, frame: 0xf4f1e8, day: (c, W, H) => STRIPES.forEach((s, i) => fill(c, s, (W / 7) * i, 0, W / 7 + 1, H)), ink: (c, W, H) => { for (const i of [1, 5]) fill(c, '#ff7a2f', (W / 7) * i + 3, 3, W / 7 - 6, H - 6); } },
  /** Somebody from behind. After dark she has turned round. */
  back: { w: 1.15, h: 1.5, px: 180, frame: 0x8a6a34, day: (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#54685a'); g.addColorStop(1, '#2f3f36'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#26364f'; c.beginPath(); c.moveTo(0, H); c.quadraticCurveTo(W * 0.06, H * 0.72, W * 0.38, H * 0.68); c.lineTo(W * 0.62, H * 0.68); c.quadraticCurveTo(W * 0.94, H * 0.72, W, H); c.fill(); fill(c, '#c99a78', W * 0.42, H * 0.56, W * 0.16, H * 0.14); c.fillStyle = '#3a2418'; c.beginPath(); c.ellipse(W / 2, H * 0.42, W * 0.2, H * 0.19, 0, 0, 7); c.fill(); dot(c, '#4a2e1e', W / 2, H * 0.24, W * 0.1); c.strokeStyle = '#5c3a26'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(W * (0.34 + i * 0.04), H * 0.56); c.quadraticCurveTo(W * (0.4 + i * 0.025), H * 0.36, W / 2, H * 0.27); c.stroke(); } },
    ink: (c, W, H) => { neon(c, '#ffb46b', 3, () => { c.ellipse(W / 2, H * 0.43, W * 0.2, H * 0.19, 0, 0, 7); c.moveTo(W * 0.42, H * 0.51); c.quadraticCurveTo(W / 2, H * 0.57, W * 0.58, H * 0.51); c.moveTo(W * 0.5, H * 0.41); c.lineTo(W * 0.485, H * 0.465); c.lineTo(W * 0.51, H * 0.468); for (const x of [0.42, 0.58]) { c.moveTo(W * x - 9, H * 0.365); c.quadraticCurveTo(W * x, H * 0.345, W * x + 9, H * 0.365); } }); for (const x of [0.42, 0.58]) dot(c, '#ffb46b', W * x, H * 0.395, 4.5); } },
  /** The lakefront on a Sunday, all in dots. At night the windows come on. */
  sunday: { w: 3.5, h: 1.85, px: 170, frame: 0xf4f1e8, day: (c, W, H) => dots(c, W, H, false), ink: (c, W, H) => dots(c, W, H, true) },
  /** A black square, four degrees off. */
  square: { w: 1.5, h: 1.5, px: 130, frame: 0xf4f1e8, day: (c, W, H) => { fill(c, PAPER, 0, 0, W, H); c.translate(W / 2, H / 2); c.rotate(0.07); fill(c, '#111214', -W * 0.34, -H * 0.34, W * 0.68, H * 0.68); }, ink: (c, W, H) => { neon(c, '#7cff5a', 3, () => c.rect(W * 0.16, H * 0.16, W * 0.68, H * 0.68)); neon(c, '#7cff5a', 5, () => { c.moveTo(W * 0.38, H * 0.52); c.lineTo(W * 0.47, H * 0.62); c.lineTo(W * 0.66, H * 0.38); }); } },
  /** Thrown, not painted. */
  drips: { w: 6.2, h: 1.9, px: 125, frame: 0xe8e4da, day: (c, W, H) => { fill(c, '#f3eee0', 0, 0, W, H); const r = seeded(41), P = ['#17181a', '#d8432f', '#e8b23a', '#2f62a8', '#f8f6f0', '#17181a', '#4d8a5a']; c.lineCap = 'round'; for (let i = 0; i < 74; i++) { const col = P[Math.floor(r() * P.length)]; c.strokeStyle = col; let x = r() * W, y = r() * H, a = r() * 7; for (let k = 0; k < 9; k++) { c.lineWidth = 0.6 + r() * r() * 7; c.beginPath(); c.moveTo(x, y); a += (r() - 0.5) * 2.2; const l = 14 + r() * 54, u = x + cos(a) * l, v = y + sin(a) * l; c.quadraticCurveTo(x + cos(a + 0.8) * l * 0.6, y + sin(a + 0.8) * l * 0.6, u, v); c.stroke(); x = u; y = v; if (r() < 0.3) dot(c, col, x, y, 2 + r() * 6); } for (let k = 0; k < 7; k++) dot(c, col, x + (r() - 0.5) * 60, y + (r() - 0.5) * 60, r() * 2.6); } }, ink: (c, W, H) => { neon(c, '#ff5fa8', 3, () => sky(c, W * 0.04, H * 0.12, W * 0.92, H * 0.74)); const r = seeded(8); for (let i = 0; i < 60; i++) dot(c, ['#ffb02e', '#38d6ff', '#7cff5a'][i % 3], r() * W, H * (0.1 + r() * 0.8), 0.8 + r() * 2.2); } },
  /** Two people in front of their house, for whoever wants to put a face in it. The faces are holes. */
  people: { w: 1.72, h: 2.0, px: 175, day: (c, W, H) => { fill(c, '#a9c3cf', 0, 0, W, H); fill(c, '#9a5a45', W * 0.12, H * 0.1, W * 0.76, H * 0.9); c.fillStyle = '#87a06a'; c.fillRect(0, H * 0.9, W, H * 0.1); for (const [x, y] of [[0.2, 0.16], [0.44, 0.16], [0.68, 0.16]]) { fill(c, '#e9e2cf', W * x - 3, H * y - 3, W * 0.12 + 6, H * 0.13 + 6); fill(c, '#3a4a55', W * x, H * y, W * 0.12, H * 0.13); }
      const body = (x: number, col: string, dark: string, scarf: string) => { c.fillStyle = col; c.beginPath(); c.moveTo(W * (x - 0.2), H); c.quadraticCurveTo(W * (x - 0.21), H * 0.56, W * (x - 0.07), H * 0.53); c.lineTo(W * (x + 0.07), H * 0.53); c.quadraticCurveTo(W * (x + 0.21), H * 0.56, W * (x + 0.2), H); c.fill(); c.strokeStyle = dark; c.lineWidth = 3; c.beginPath(); c.moveTo(W * x, H * 0.56); c.lineTo(W * x, H); c.stroke(); for (let i = 0; i < 4; i++) dot(c, dark, W * (x + 0.035), H * (0.64 + i * 0.09), 4); c.fillStyle = scarf; c.beginPath(); c.ellipse(W * x, H * 0.53, W * 0.115, H * 0.035, 0, 0, 7); c.fill(); fill(c, scarf, W * (x - 0.09), H * 0.53, W * 0.06, H * 0.19); };
      body(0.29, '#25364f', '#18222f', '#c9402f'); body(0.71, '#b98a52', '#7a5a33', '#3f6f8a');
      for (const [x, hat] of [[0.29, '#1f2a38'], [0.71, '#8d3d3a']] as const) { dot(c, '#d9a985', W * x, H * 0.415, W * 0.108); c.fillStyle = hat; c.beginPath(); c.arc(W * x, H * 0.375, W * 0.112, PI, 0); c.fill(); fill(c, hat, W * (x - 0.125), H * 0.362, W * 0.25, H * 0.026); if (x > 0.5) dot(c, '#f3efe4', W * x, H * 0.27, W * 0.03); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(W * x, H * 0.445, W * 0.078, H * 0.062, 0, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; } },
    ink: (c, W, H) => { for (const x of [0.29, 0.71]) { neon(c, '#fff27a', 3, () => { c.moveTo(W * (x - 0.045), H * 0.455); c.quadraticCurveTo(W * x, H * 0.5, W * (x + 0.045), H * 0.455); c.closePath(); }); for (const s of [-1, 1]) dot(c, '#fff27a', W * (x + s * 0.03), H * 0.425, 4); } } },
} satisfies Record<string, Piece>;

/** Ear, forehead, nose, lips, chin and back again. */
const FACE = [[0.1, 0.92], [0.22, 0.8], [0.24, 0.64], [0.17, 0.5], [0.2, 0.28], [0.38, 0.13], [0.6, 0.12], [0.78, 0.25], [0.8, 0.45], [0.74, 0.62], [0.6, 0.76], [0.45, 0.77], [0.36, 0.68], [0.47, 0.645], [0.52, 0.665], [0.58, 0.64], [0.66, 0.66], [0.55, 0.7], [0.44, 0.665], [0.5, 0.56], [0.565, 0.545], [0.53, 0.44], [0.55, 0.36], [0.7, 0.34], [0.5, 0.35], [0.33, 0.35], [0.27, 0.39], [0.31, 0.3], [0.5, 0.2], [0.72, 0.32], [0.84, 0.62], [0.72, 0.8], [0.9, 0.92]];
const STRIPES = ['#a8432f', '#d98a3a', '#e3c14e', '#5d7f56', '#2f5f7c', '#d98a3a', '#6a3f5c'];
function rings(c: CanvasRenderingContext2D, W: number, H: number, color: (i: number) => string) {
  for (let i = 0; i < 30; i++) { const r = W * 0.76 * (1 - i / 30) ** 1.25; c.fillStyle = color(i); c.beginPath(); for (let k = 0; k <= 72; k++) { const a = (k / 72) * PI * 2, q = r * (1 + 0.07 * sin(a * 5 + i * 0.42)), x = W / 2 + cos(a) * q + W * 0.05 * sin(i * 0.21), y = H / 2 + sin(a) * q + H * 0.04 * cos(i * 0.17); if (k) c.lineTo(x, y); else c.moveTo(x, y); } c.fill(); }
}
function dots(c: CanvasRenderingContext2D, W: number, H: number, night: boolean) {
  const r = seeded(17), pick = (l: string[]) => l[Math.floor(r() * l.length)], put = (x: number, y: number, l: string[], k = 1) => dot(c, pick(l), x + (r() - 0.5) * 5, y + (r() - 0.5) * 5, (2.1 + r() * 1.6) * k);
  if (night) {
    for (let i = 0; i < 90; i++) dot(c, '#7aa8ff', r() * W, r() * H * 0.28, 0.7 + r());
    SKY.forEach(([u, v], i) => { if (!i) return; const [p, q] = SKY[i - 1]; for (let k = 0; k < 6; k++) { const f = k / 6; dot(c, '#ffcf6a', W * (0.5 + (p + (u - p) * f) * 0.5), H * (0.5 - (q + (v - q) * f) * 0.34), 1.6); } });
    for (let i = 0; i < 120; i++) dot(c, '#ffcf6a', W * (0.52 + r() * 0.46), H * (0.42 + r() * 0.08), 1.3); for (let i = 0; i < 80; i++) dot(c, '#ff9f4a', W * (0.5 + r() * 0.5), H * (0.52 + r() * 0.14), 1.1); for (let i = 0; i < 46; i++) dot(c, '#b6ff6a', r() * W * 0.8, H * (0.62 + r() * 0.34), 2.2); return;
  }
  fill(c, '#efe7d3', 0, 0, W, H); const S = 6.2;
  for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) {
    const u = x / W, v = y / H, shore = 0.5 + 0.34 * (1 - u) ** 1.7;
    const l = v < 0.44 ? ['#a9cfe6', '#c3dfee', '#8fbfe0', '#f2e6c4', '#b7cfe8'] : v < shore ? ['#3f78ad', '#5c97c4', '#2f5f97', '#8fc3dc', '#e9f0ea'] : v < shore + 0.05 ? ['#ecd9a0', '#e2c27c', '#f4e8c2'] : ['#7fae52', '#5f9142', '#a5c662', '#3f7a3a', '#d8cf5a'];
    put(x, y, l);
  }
  const blob = (x: number, y: number, a: number, b: number, l: string[]) => { for (let i = 0; i < a * b * 0.13; i++) { const t = r() * 7, q = Math.sqrt(r()); put(x + cos(t) * a * q, y + sin(t) * b * q, l); } };
  for (const [x, y, a, b] of [[0.08, 0.32, 54, 58], [0.2, 0.26, 40, 44], [0.93, 0.6, 26, 60]]) blob(W * x, H * y, a, b, ['#2f6b3a', '#4b8a3f', '#1f5233', '#78a648', '#2d4f6b']);
  for (const [x, y, l] of [[0.34, 0.66, ['#c4402f', '#e06a4a', '#8f2a2a']], [0.52, 0.74, ['#e9b23c', '#f3d06a', '#c98a2a']], [0.7, 0.8, ['#3f5f9f', '#6f8fcf', '#2a3f70']], [0.82, 0.68, ['#b45a9a', '#d98ac2', '#7f3a70']]] as const) { // people under parasols
    for (let i = 0; i < 150; i++) { const t = PI + r() * PI, q = Math.sqrt(r()) * 34; put(W * x + cos(t) * q, H * y + sin(t) * q * 0.62, [...l]); } for (let i = 0; i < 22; i++) put(W * x, H * y + i * 2.6, ['#4a3a2a', '#6a553a'], 0.7); blob(W * x + 15, H * y + 38, 9, 24, ['#2a2f45', '#4a4f6a', '#1f2233']); blob(W * x + 15, H * y + 10, 6, 6, ['#c99a78', '#e0b591']);
  }
  for (const [x, y, k] of [[0.72, 0.52, 1], [0.6, 0.48, 0.7], [0.88, 0.47, 0.55]]) for (let i = 0; i < 50 * k; i++) { const q = r(); put(W * x + (r() - 0.3) * 26 * k * (1 - q), H * y - q * 40 * k, ['#fbf7ea', '#e9e2cc', '#fff'], 0.8); }
}

/** A card beside a piece: its name, and one more line. */
export const label = (title: string, text: string): Draw => (c, W, H) => {
  fill(c, '#fdfcf8', 0, 0, W, H); c.strokeStyle = '#d6d2c6'; c.lineWidth = 1; c.strokeRect(0.5, 0.5, W - 1, H - 1); c.textBaseline = 'middle'; c.textAlign = 'left';
  const line = (t: string, y: number, h: number, w: number, col: string) => { c.font = `${w} ${h}px ${DISPLAY}`; const k = min(1, (W * 0.9) / c.measureText(t).width); c.font = `${w} ${h * k}px ${DISPLAY}`; c.fillStyle = col; c.fillText(t, W * 0.05, y); };
  const words = text.split(' '), two = text.length > 34; let a = text, b = '';
  if (two) { let cut = 1, best = 99; for (let i = 1; i < words.length; i++) { const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length); if (d < best) { best = d; cut = i; } } a = words.slice(0, cut).join(' '); b = words.slice(cut).join(' '); }
  line(title, H * (two ? 0.23 : 0.33), H * 0.27, 800, INK); line(a, H * (two ? 0.55 : 0.68), H * 0.22, 550, '#3b3d40'); if (b) line(b, H * 0.8, H * 0.22, 550, '#3b3d40');
};
export const written = (t: string, color: string, weight = 800): Draw => (c, W, H) => letters(c, t, W / 2, H / 2, W * 0.98, H * 0.94, color, weight);
/** Only there after dark: the skyline along a wall, the moon over the water, somebody's footprints. */
export const HIDDEN = {
  sky: ((c, W, H) => { neon(c, '#58e0ff', 2.6, () => sky(c, 0, H * 0.04, W, H * 0.9)); const r = seeded(77); for (let i = 0; i < 70; i++) { const u = r() * W; dot(c, '#ffe48a', u, H * (0.62 + r() * 0.3), 1.2 + r()); } }) as Draw,
  moon: ((c, W, H) => { neon(c, '#fff0a8', 3, () => { c.arc(W * 0.72, H * 0.34, H * 0.2, 0, 7); }); for (const [x, y, r] of [[0.7, 0.3, 0.035], [0.745, 0.38, 0.05], [0.735, 0.26, 0.022]]) neon(c, '#fff0a8', 1.6, () => c.arc(W * x, H * y, H * r, 0, 7)); for (let i = 0; i < 4; i++) neon(c, ['#38d6ff', '#5f8bff', '#38d6ff', '#7cffd8'][i], 2.4, () => { const y = H * (0.68 + i * 0.075); for (let k = 0; k <= 40; k++) { const x = (k / 40) * W, v = y + sin(k * 0.62 + i * 1.7) * H * 0.018; if (k) c.lineTo(x, v); else c.moveTo(x, v); } }); }) as Draw,
  foot: ((c, W, H) => { c.fillStyle = '#7cff5a'; c.beginPath(); c.ellipse(W * 0.5, H * 0.3, W * 0.36, H * 0.24, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * 0.52, H * 0.78, W * 0.26, H * 0.14, 0, 0, 7); c.fill(); }) as Draw,
};
