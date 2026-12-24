import { dice, mix } from '../halls/form';

/** Drawing kit for all the art of the memorial. The same pen paints in colour (murals, mosaics) or carves: then every
 *  shape is a rounded height on a grey map, which `emboss` lights like stone or bronze. */
export type C = CanvasRenderingContext2D;
export type P = [number, number];
const { sin, cos, PI, max, min, hypot, round } = Math;

/** One colour lighter (k > 1) or darker. */
export const tone = (h: string, k: number) => `#${[1, 3, 5].map((i) => round(min(255, parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('')}`;
export const SERIF = "'Times New Roman', Georgia, serif";

/** How a person stands, in heads from the middle of the hips, facing right, y up: head, neck, near elbow and hand, far elbow and hand, near knee and foot, far knee and foot. */
const POSES = {
  stand: [0.12, 3.95, 0, 3, 0.72, 1.75, 0.95, 0.65, -0.62, 1.75, -0.5, 0.6, 0.2, -1.95, 0.25, -3.95, -0.15, -1.95, -0.3, -3.9],
  sway: [0.42, 3.8, 0.12, 2.95, 0.95, 1.95, 1.65, 2.55, -0.7, 1.85, -1.15, 0.85, 0.5, -1.8, 0.1, -3.8, -0.05, -1.95, -0.2, -3.95],
  reach: [0.35, 3.8, 0.1, 2.95, 0.95, 3.65, 1.35, 4.95, -0.35, 3.75, 0.25, 5.0, 0.25, -1.95, 0.35, -3.95, -0.15, -1.9, -0.55, -3.8],
  give: [0.4, 3.85, 0.15, 2.98, 0.95, 2.05, 1.95, 1.95, 0.5, 1.75, 1.55, 1.5, 0.25, -1.95, 0.3, -3.95, -0.2, -1.95, -0.45, -3.85],
  walk: [0.5, 3.8, 0.25, 2.95, 0.9, 1.85, 1.6, 1.45, -0.45, 1.75, -0.95, 0.95, 0.95, -1.7, 0.8, -3.75, -0.4, -1.95, -1.45, -3.55],
  stride: [0.75, 3.6, 0.4, 2.8, 1.25, 2.1, 2.1, 2.6, -0.4, 2.0, -1.2, 1.5, 1.35, -1.45, 1.3, -3.6, -0.75, -1.8, -2.1, -3.2],
  kneel: [0.85, 3.55, 0.5, 2.72, 1.2, 1.9, 2.05, 2.55, 0.85, 1.65, 1.8, 2.1, 1.4, -0.35, 1.3, -2.1, 0.15, -1.95, -1.6, -2.1],
  bow: [1.6, 2.6, 0.95, 2.15, 1.45, 1.05, 2.2, 0.75, 1.1, 0.95, 1.85, 0.35, 0.85, -1.4, -1.0, -1.7, 0.6, -1.55, -1.3, -1.75],
  sit: [0.35, 3.75, 0.1, 2.9, 0.75, 1.75, 1.55, 1.35, -0.5, 1.75, 0.25, 0.75, 1.75, 0.2, 1.75, -1.85, 1.5, -0.1, 1.15, -1.95],
  lie: [2.65, 2.45, 2.05, 1.8, 2.45, 0.45, 3.35, 0.35, 1.25, 1.25, 0.35, 1.0, -1.6, 0.85, -3.1, -0.2, -1.85, 0.05, -3.8, -0.3],
  fly: [2.55, 2.75, 1.95, 2.05, 2.95, 1.95, 3.95, 2.5, 2.6, 1.2, 3.45, 0.75, -1.65, -0.85, -3.3, -1.9, -1.45, -1.3, -3.4, -1.35],
  soar: [0.75, 3.85, 0.45, 3.0, 1.3, 2.4, 2.25, 2.9, -0.2, 1.95, -0.55, 1.05, -0.45, -1.85, -1.55, -3.55, -0.85, -1.6, -2.35, -3.05],
} as const;
export type PoseName = keyof typeof POSES;
export interface Look { skin?: string; robe?: string; /** Bare to the waist. */ bare?: boolean; hair?: string; halo?: string; /** Wing colours: the edge, the feathers. */ wings?: [string, string]; scarf?: string; /** Short tunic: legs to be seen. */ short?: boolean; beard?: boolean; crown?: string }

/** Points of a smooth curve through `pts`, with their normals and the widths in between. */
function run(pts: P[], w: number[], k = 5) {
  const o: { x: number; y: number; w: number; nx: number; ny: number }[] = [], N = pts.length;
  for (let i = 0; i < N - 1; i++) {
    const a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(N - 1, i + 2)];
    for (let j = 0; j < k + (i === N - 2 ? 1 : 0); j++) {
      const t = j / k, u = t * t, v = u * t, h = [-0.5 * v + u - 0.5 * t, 1.5 * v - 2.5 * u + 1, -1.5 * v + 2 * u + 0.5 * t, 0.5 * v - 0.5 * u];
      o.push({ x: a[0] * h[0] + b[0] * h[1] + c[0] * h[2] + d[0] * h[3], y: a[1] * h[0] + b[1] * h[1] + c[1] * h[2] + d[1] * h[3], w: mix(w[i], w[i + 1], t * t * (3 - 2 * t)), nx: 0, ny: 0 });
    }
  }
  o.forEach((q, i) => { const a = o[max(0, i - 1)], b = o[min(o.length - 1, i + 1)], l = hypot(b.x - a.x, b.y - a.y) || 1; q.nx = (b.y - a.y) / l; q.ny = -(b.x - a.x) / l; });
  return o;
}

export class Pen {
  /** Where the ground of a relief lies, 0 to 1. */
  floor = 0.12;
  /** How far shapes stand out, for rows further back. */
  lift = 1;
  constructor(readonly c: C, /** Carve instead of painting. */ readonly relief = false, readonly ink = '#4b3222', /** Width of the outlines. */ readonly lw = 1.1) {}

  private outline(R: ReturnType<typeof run>, k: number, ends = true, off = 0) {
    const { c } = this, a = R[0], z = R[R.length - 1];
    c.beginPath(); R.forEach((q, i) => { const e = q.w * (k + off), x = q.x + q.nx * e, y = q.y + q.ny * e; if (i) c.lineTo(x, y); else c.moveTo(x, y); });
    if (ends) c.arc(z.x, z.y, max(0.01, z.w * k), Math.atan2(z.ny, z.nx), Math.atan2(-z.ny, -z.nx), false);
    for (let i = R.length - 1; i >= 0; i--) { const q = R[i], e = q.w * (k - off); c.lineTo(q.x - q.nx * e, q.y - q.ny * e); }
    if (ends) c.arc(a.x, a.y, max(0.01, a.w * k), Math.atan2(-a.ny, -a.nx), Math.atan2(a.ny, a.nx), false);
    c.closePath();
  }
  /** Round limb, branch or cloth through points, with a half width at each. `folds` lays pleats along it. */
  tube(pts: P[], w: number[], col: string, o: { folds?: number; high?: number; ends?: boolean; bare?: boolean } = {}) {
    const { c } = this, R = run(pts, w), { folds = 0, ends = true } = o, high = (o.high ?? 0.8) * this.lift;
    if (this.relief) {
      const g = (v: number) => { const q = round(255 * v); return `rgb(${q},${q},${q})`; };
      // A groove round the shape keeps it apart from what is behind it.
      this.outline(R, 1, ends); c.strokeStyle = g(this.floor * 0.5); c.lineWidth = this.lw * 2.6; c.lineJoin = 'round'; c.stroke();
      for (let i = 0; i < 5; i++) { const e = i / 4; this.outline(R, 1 - e * 0.8, ends); c.fillStyle = g(mix(this.floor + 0.22, high, 1 - (1 - e) ** 2)); c.fill(); }
      for (let j = 0; j < folds; j++) { const f = ((j + 0.5) / folds) * 2 - 1; for (const [d, v] of [[-0.07, high * 0.52], [0.07, min(1, high * 1.16)]]) this.line(R.map((q) => [q.x + q.nx * q.w * (f + d) * 0.86, q.y + q.ny * q.w * (f + d) * 0.86]), g(v), max(1, this.lw * 1.1)); }
      return;
    }
    this.outline(R, 1, ends); c.strokeStyle = this.ink; c.lineWidth = this.lw * 2; c.lineJoin = 'round'; c.stroke(); c.fillStyle = col; c.fill();
    c.save(); c.clip();
    // Light comes from the upper left: the lower right side of everything lies in shade.
    const side = R[R.length >> 1].nx * 0.7 + R[R.length >> 1].ny > 0 ? 1 : -1;
    this.outline(R, 0.62, true, side * 0.55); c.fillStyle = tone(col, 0.8); c.fill(); this.outline(R, 0.3, true, side * 0.85); c.fillStyle = tone(col, 0.64); c.fill(); this.outline(R, 0.2, true, side * -0.5); c.fillStyle = tone(col, 1.13); c.fill();
    for (let j = 0; j < folds; j++) { const f = ((j + 0.5) / folds) * 2 - 1; for (const [d, k] of [[0, 0.6], [0.09, 1.2]]) this.line(R.map((q, i) => [q.x + q.nx * q.w * (f + d) * (0.8 + 0.2 * sin(i * 0.9 + j)), q.y + q.ny * q.w * (f + d) * (0.8 + 0.2 * sin(i * 0.9 + j))]), tone(col, k), this.lw * 0.9); }
    c.restore();
  }
  line(p: P[], col: string, w: number) { const { c } = this; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
  /** Filled shape; carved ones have a flat top. */
  poly(p: P[], col: string, high = 0.5) { const { c } = this; high *= this.lift; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (this.relief) { const q = round(255 * high); c.strokeStyle = `rgb(${q >> 2},${q >> 2},${q >> 2})`; c.fillStyle = `rgb(${q},${q},${q})`; } else { c.strokeStyle = this.ink; c.fillStyle = col; } c.lineWidth = this.lw * 2; c.lineJoin = 'round'; c.stroke(); c.fill(); }
  ball(x: number, y: number, r: number, col: string, ry = r, turn = 0, high = 0.85) {
    high *= this.lift; const { c } = this, e = (k: number, dx = 0, dy = 0) => { c.beginPath(); c.ellipse(x + dx, y + dy, max(0.1, r * k), max(0.1, ry * k), turn, 0, PI * 2); };
    if (this.relief) { const g = (v: number) => { const q = round(255 * v); return `rgb(${q},${q},${q})`; }; e(1); c.strokeStyle = g(this.floor * 0.5); c.lineWidth = this.lw * 2.4; c.stroke(); for (let i = 0; i < 5; i++) { e(1 - (i / 4) * 0.85); c.fillStyle = g(mix(this.floor + 0.2, high, 1 - (1 - i / 4) ** 2)); c.fill(); } return; }
    e(1); c.strokeStyle = this.ink; c.lineWidth = this.lw * 2; c.stroke(); c.fillStyle = tone(col, 0.82); c.fill(); c.save(); c.clip(); e(0.86, -r * 0.16, -ry * 0.16); c.fillStyle = col; c.fill(); e(0.4, -r * 0.3, -ry * 0.35); c.fillStyle = tone(col, 1.12); c.fill(); c.restore();
  }
  /** Wing from the shoulder: `a` is where its leading edge points (radians, y down), `f` which way the feathers fall. */
  wing(x: number, y: number, a: number, len: number, f: number, cols: [string, string]) {
    const n = 8, at = (k: number): P => [x + cos(a) * len * k + cos(a - f * 1.2) * len * 0.2 * sin(k * PI), y + sin(a) * len * k + sin(a - f * 1.2) * len * 0.2 * sin(k * PI)];
    for (const [row, l0, w0] of [[0, 0.8, 0.075], [1, 0.42, 0.07]] as const) for (let i = n - 1; i >= 0; i--) {
      const k = (i + 0.6) / n, b = at(k), d = a + f * mix(1.75, 0.62, k), l = len * l0 * mix(0.55, 1, k);
      this.tube([b, [b[0] + cos(d) * l * 0.55, b[1] + sin(d) * l * 0.55], [b[0] + cos(d + f * 0.18) * l, b[1] + sin(d + f * 0.18) * l]], [len * w0 * 0.7, len * w0, len * w0 * 0.35], row ? tone(cols[0], i % 2 ? 1 : 1.12) : tone(cols[1], i % 2 ? 1 : 0.9), { high: row ? 0.75 : 0.55 });
    }
    this.tube([[x, y], at(0.5), at(1)], [len * 0.06, len * 0.055, len * 0.02], cols[0], { high: 0.85 });
  }
  /** A person. (x, y) is the middle of the hips, s the height of a head, `flip` -1 looks left, `turn` leans the whole figure. */
  person(x: number, y: number, s: number, pose: PoseName, l: Look = {}, flip = 1, turn = 0) {
    const Q = POSES[pose], ca = cos(turn), sa = sin(turn), at = (i: number): P => { const a = Q[i] * flip * s, b = -Q[i + 1] * s; return [x + a * ca - b * sa, y + a * sa + b * ca]; }, md = (a: P, b: P, k: number, ox = 0, oy = 0): P => [mix(a[0], b[0], k) + ox * s, mix(a[1], b[1], k) + oy * s];
    const { skin = '#e6d3ac', robe = '#efe7cf', hair = '#5a3b24' } = l, H = at(0), N = at(2), E1 = at(4), W1 = at(6), E2 = at(8), W2 = at(10), K1 = at(12), F1 = at(14), K2 = at(16), F2 = at(18), O: P = [x, y], dressed = l.bare ? skin : robe;
    if (l.halo) { if (this.relief) this.ball(H[0], H[1], s * 0.95, l.halo, s * 0.95, 0, 0.35); else { this.c.fillStyle = l.halo; this.c.beginPath(); this.c.arc(H[0], H[1], s * 1.02, 0, 7); this.c.fill(); this.c.strokeStyle = tone(l.halo, 0.62); this.c.lineWidth = this.lw * 1.5; this.c.stroke(); } }
    if (l.wings) { const b = md(N, O, 0.12); this.wing(b[0], b[1], (flip > 0 ? PI + 0.62 : -0.62) + turn, s * 3.6, -flip, l.wings); this.wing(b[0], b[1], (flip > 0 ? -1.15 : PI + 1.15) + turn, s * 3.2, flip, l.wings); }
    if (l.scarf) { const a = md(N, E2, 0.4), d = -flip; this.tube([W2, a, md(a, [a[0] + d * s * 2.2, a[1] - s * 0.9], 1), [a[0] + d * s * 3.4, a[1] + s * 0.4], [a[0] + d * s * 4.4, a[1] - s * 0.2]], [s * 0.12, s * 0.2, s * 0.34, s * 0.3, s * 0.12], l.scarf, { folds: 2, high: 0.5 }); }
    const arm = (e: P, w: P, far: boolean) => { const sh = md(N, O, 0.12, (far ? -0.34 : 0.34) * flip * ca), c = far ? tone(skin, 0.86) : skin; this.tube([sh, md(sh, e, 0.5), e, md(e, w, 0.55), w], [s * 0.27, s * 0.25, s * 0.2, s * 0.19, s * 0.12], c, { high: far ? 0.55 : 0.85 }); this.ball(w[0], w[1], s * 0.17, c, s * 0.15, 0, far ? 0.55 : 0.85); };
    const leg = (k: P, f: P, far: boolean) => { const c = far ? tone(skin, 0.86) : skin; this.tube([O, md(O, k, 0.5), k, md(k, f, 0.35), f], [s * 0.42, s * 0.4, s * 0.28, s * 0.29, s * 0.15], c, { high: far ? 0.5 : 0.75 }); this.tube([f, [f[0] + flip * s * 0.32 * ca, f[1] + s * 0.08 + flip * s * 0.32 * sa]], [s * 0.15, s * 0.1], c, { high: 0.6 }); };
    arm(E2, W2, true); leg(K2, F2, true); leg(K1, F1, false);
    this.tube([md(N, O, -0.02), md(N, O, 0.16), md(N, O, 0.42), md(N, O, 0.74), md(N, O, 1.04)], [s * 0.3, s * 0.68, s * 0.62, s * 0.47, s * 0.56], dressed, { folds: l.bare ? 0 : 3, high: 0.82, ends: false });
    // Robe: from the waist over both knees to the feet, wider at the hem.
    if (l.short) this.tube([md(N, O, 0.74), O, md(O, md(K1, K2, 0.5), 0.78)], [s * 0.48, s * 0.64, s * 0.8], robe, { folds: 4, ends: false });
    else { const kn = md(K1, K2, 0.42), ft = md(F1, F2, 0.45), lie = pose === 'lie' || pose === 'fly' || pose === 'soar', e = md(kn, ft, lie ? 1.14 : 0.98); this.tube([md(N, O, 0.74), O, md(O, kn, 0.62), kn, e], [s * 0.48, s * 0.68, s * 0.76, s * 0.74, s * (lie ? 0.6 : 0.98)], robe, { folds: 5, ends: false }); }
    if (l.bare) this.tube([md(N, O, 0.72, -0.5 * flip), md(N, O, 0.86), md(N, O, 0.8, 0.55 * flip)], [s * 0.16, s * 0.2, s * 0.16], robe, { folds: 2 });
    this.tube([md(N, H, -0.1), md(N, H, 0.45)], [s * 0.24, s * 0.2], tone(skin, 0.88), { high: 0.65 });
    // Head: an oval with the hair behind it and a knot at the nape.
    this.ball(H[0] - flip * s * 0.12, H[1] - s * 0.08, s * 0.47, hair, s * 0.54, turn, 0.7); this.ball(H[0] - flip * s * 0.44, H[1] + s * 0.1, s * 0.22, hair, s * 0.2, turn, 0.65); this.ball(H[0] + flip * s * 0.09, H[1] + s * 0.06, s * 0.35, skin, s * 0.46, turn - flip * 0.12, 0.9);
    if (l.beard) this.ball(H[0] + flip * s * 0.2, H[1] + s * 0.42, s * 0.26, hair, s * 0.3, 0, 0.8);
    if (!this.relief && s > 9) { this.line([[H[0] + flip * s * 0.2, H[1] - s * 0.02], [H[0] + flip * s * 0.33, H[1] - s * 0.01]], this.ink, max(0.8, s * 0.05)); this.line([[H[0] + flip * s * 0.26, H[1] + s * 0.28], [H[0] + flip * s * 0.36, H[1] + s * 0.26]], '#a4553f', max(0.7, s * 0.05)); }
    if (l.crown) for (let i = -3; i <= 3; i++) { const a = -PI / 2 + i * 0.36; this.line([[H[0] + cos(a) * s * 0.55, H[1] + sin(a) * s * 0.55], [H[0] + cos(a) * s * (i % 2 ? 0.95 : 1.2), H[1] + sin(a) * s * (i % 2 ? 0.95 : 1.2)]], l.crown, s * 0.12); }
    arm(E1, W1, false);
    return { hand: W1, far: W2, head: H, foot: F1 };
  }
  horse(x: number, y: number, s: number, col: string, flip = 1, rear = 0) {
    const q = (a: number, b: number): P => { const c = cos(-rear * flip), d = sin(-rear * flip), u = a * s * flip, v = -b * s; return [x + u * c - v * d, y + u * d + v * c]; }, dk = tone(col, 0.82);
    for (const [L, c] of [[[[-1.6, 0.4], [-1.5, -1.0], [-2.1, -1.9], [-1.9, -3.1]], dk], [[[1.5, 0.3], [2.4, -0.4], [2.2, -1.5], [2.6, -2.1]], dk]] as const) this.tube(L.map((p) => q(p[0], p[1])), [s * 0.6, s * 0.36, s * 0.2, s * 0.15], c, { high: 0.45 });
    this.tube([q(-2.0, 0.9), q(-2.7, 0.7), q(-3.1, -0.4), q(-2.9, -1.6)], [s * 0.15, s * 0.3, s * 0.36, s * 0.08], tone(col, 0.7), { folds: 2, high: 0.5 });
    this.tube([q(-1.9, 0.45), q(-0.9, 0.5), q(0.5, 0.35), q(1.6, 0.6)], [s * 0.85, s * 0.98, s * 0.95, s * 0.85], col);
    for (const L of [[[-1.7, 0.2], [-1.0, -1.1], [-1.6, -2.0], [-1.3, -3.1]], [[1.5, 0.3], [1.9, -1.2], [1.5, -2.1], [1.8, -3.0]]]) this.tube(L.map((p) => q(p[0], p[1])), [s * 0.66, s * 0.38, s * 0.22, s * 0.16], col);
    this.tube([q(1.4, 0.7), q(2.1, 1.7), q(2.5, 2.5), q(2.8, 2.9)], [s * 0.72, s * 0.52, s * 0.4, s * 0.34], col);
    for (let i = 0; i < 6; i++) { const k = i / 5; this.tube([q(1.2 + k * 1.3, 1.4 + k * 1.75), q(0.7 + k * 1.25, 1.2 + k * 1.7), q(0.35 + k * 1.2, 0.7 + k * 1.75)], [s * 0.16, s * 0.15, s * 0.05], tone(col, 0.68), { high: 0.75 }); }
    this.tube([q(2.6, 3.0), q(3.1, 2.7), q(3.75, 2.0)], [s * 0.38, s * 0.33, s * 0.2], col, { high: 0.9 }); this.tube([q(2.55, 3.2), q(2.5, 3.65)], [s * 0.13, s * 0.04], col);
    if (!this.relief) this.ball(...q(3.0, 2.85), s * 0.07, this.ink);
  }
  lamb(x: number, y: number, s: number, flip = 1, col = '#efe6cd') {
    const q = (a: number, b: number): P => [x + a * s * flip, y - b * s]; for (const a of [-0.8, -0.45, 0.5, 0.8]) this.tube([q(a, 0), q(a, -1.1)], [s * 0.15, s * 0.1], '#4a3a30');
    for (let i = 0; i < 9; i++) this.ball(x + (-0.95 + (i % 5) * 0.46) * s * flip, y - (i > 4 ? 0.45 : -0.05) * s, s * 0.42, col); this.tube([q(0.9, 0.6), q(1.25, 0.95), q(1.65, 0.7)], [s * 0.32, s * 0.3, s * 0.16], tone(col, 0.78)); this.tube([q(1.05, 1.1), q(0.75, 0.95)], [s * 0.12, s * 0.07], tone(col, 0.7));
  }
  bird(x: number, y: number, s: number, col: string, flip = 1, spread = 1) {
    const q = (a: number, b: number): P => [x + a * s * flip, y - b * s]; this.tube([q(-1.5, -0.35), q(-0.6, 0), q(0.35, 0.15), q(0.95, 0.3)], [s * 0.3, s * 0.28, s * 0.34, s * 0.16], col); this.ball(...q(1.0, 0.36), s * 0.23, col); this.tube([q(1.15, 0.36), q(1.42, 0.24)], [s * 0.08, s * 0.03], '#d99a3a');
    for (const [a, b] of [[-0.5, 1.7], [0.35, 1.9]]) this.tube([q(0.2, 0.2), q(a * 0.6, b * 0.6 * spread), q(a * 2.0, b * spread)], [s * 0.32, s * 0.36, s * 0.05], tone(col, a < 0 ? 0.88 : 1), { folds: 3 });
  }
  /** Tree of rounded clumps on a bent stem. */
  tree(x: number, y: number, h: number, cols: string[], seed: number, wide = 0.42) {
    const r = dice(seed); this.tube([[x, y], [x + h * 0.03, y - h * 0.3], [x - h * 0.04, y - h * 0.62]], [h * 0.045, h * 0.03, h * 0.02], '#5b4030'); for (const a of [-1, 1]) this.tube([[x, y - h * 0.36], [x + a * h * 0.14, y - h * 0.55], [x + a * h * 0.22, y - h * 0.7]], [h * 0.02, h * 0.016, h * 0.008], '#5b4030');
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()), e = h * (0.055 + r() * 0.03); this.ball(x + cos(a) * q * h * wide, y - h * 0.74 + sin(a) * q * h * 0.24, e, cols[i % cols.length], e * 0.72, a, 0.7); }
  }
  /** Olive or laurel branch. */
  branch(p: P[], s: number, col: string, n = 9) { this.tube(p, p.map(() => s * 0.12), tone(col, 0.7), { high: 0.6 }); const R = run(p, p.map(() => 1), 8); for (let i = 1; i < n; i++) { const q = R[round((i / n) * (R.length - 1))], b = R[max(0, round((i / n) * (R.length - 1)) - 1)], a = Math.atan2(q.y - b.y, q.x - b.x); for (const d of [-0.75, 0.75]) this.tube([[q.x, q.y], [q.x + cos(a + d) * s * 0.7, q.y + sin(a + d) * s * 0.7], [q.x + cos(a + d * 0.8) * s * 1.4, q.y + sin(a + d * 0.8) * s * 1.4]], [s * 0.1, s * 0.3, s * 0.06], d > 0 ? col : tone(col, 1.15), { high: 0.75 }); } }
  wreath(x: number, y: number, r: number, s: number, col: string) { for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2, d = a + PI / 2; for (const k of [-0.5, 0.5]) this.tube([[x + cos(a) * r, y + sin(a) * r], [x + cos(a) * (r + k * s) + cos(d) * s * 0.7, y + sin(a) * (r + k * s) + sin(d) * s * 0.7], [x + cos(a) * (r + k * s * 1.3) + cos(d) * s * 1.5, y + sin(a) * (r + k * s * 1.3) + sin(d) * s * 1.5]], [s * 0.1, s * 0.34, s * 0.05], k > 0 ? col : tone(col, 0.85), { high: 0.8 }); } }
  /** Billow of cloud, smoke or drapery: rounded lobes along a line. */
  cloud(x: number, y: number, w: number, h: number, col: string, seed: number) { const r = dice(seed); for (let i = 0; i < 9; i++) { const k = i / 8, e = h * (0.32 + 0.3 * sin(k * PI) + r() * 0.12); this.ball(x + (k - 0.5) * w, y - sin(k * PI) * h * 0.3 + (r() - 0.5) * h * 0.3, e * 1.15, tone(col, 0.92 + r() * 0.16), e * 0.8, 0, 0.45); } }
  waves(x0: number, x1: number, y: number, s: number, cols: string[], rows = 3) { for (let j = 0; j < rows; j++) for (let x = x0; x < x1; x += s * 1.6) { const q = x + (j % 2) * s * 0.8, v = y + j * s * 0.55; this.tube([[q, v + s * 0.4], [q + s * 0.55, v - s * 0.15], [q + s * 1.1, v + s * 0.05], [q + s * 1.65, v + s * 0.42]], [s * 0.12, s * 0.28, s * 0.24, s * 0.08], cols[j % cols.length], { high: 0.4 + j * 0.08 }); } }
  rays(x: number, y: number, r0: number, r1: number, n: number, col: string, a0 = 0, a1 = PI * 2) { for (let i = 0; i < n; i++) { const a = mix(a0, a1, i / n), w = r0 * 0.13, e = i % 2 ? r1 * 0.74 : r1; this.tube([[x + cos(a) * r0, y + sin(a) * r0], [x + cos(a) * e, y + sin(a) * e]], [w, w * 0.5], col, { high: 0.5 }); } }
}

/** Light a grey height map as if it were carved, a few rows at a time. `lo` and `hi` are the colours in the depths and on the lit edges, `mid` that of a flat place; k is how steep it looks. */
export function* emboss(c: C, x: number, y: number, w: number, h: number, o: { lo: number[]; hi: number[]; mid?: number[]; k?: number; wrap?: boolean }): Generator<void> {
  const { lo, hi, mid = lo.map((v, i) => (v + hi[i]) / 2), k = 2.4, wrap = false } = o, I = c.getImageData(x, y, w, h), d = I.data, H = new Float32Array(w * h), B = new Float32Array(w * h);
  if (d.length < w * h * 4) return;
  for (let i = 0; i < H.length; i++) H[i] = d[i * 4] / 255;
  // A soft copy of the map: what lies below its surroundings is in the shade.
  const X = (i: number) => (wrap ? (i + w) % w : max(0, min(w - 1, i))), Y = (j: number) => max(0, min(h - 1, j)), T = new Float32Array(w * h), n = 4;
  const rest = (j: number) => ((j + 1) * w) % 65536 < w;
  for (let j = 0; j < h; j++) { if (rest(j)) yield; let s = 0; for (let i = -n; i <= n; i++) s += H[j * w + X(i)]; for (let i = 0; i < w; i++) { T[j * w + i] = s / (2 * n + 1); s += H[j * w + X(i + n + 1)] - H[j * w + X(i - n)]; } }
  yield;
  for (let i = 0; i < w; i++) { let s = 0; for (let j = -n; j <= n; j++) s += T[Y(j) * w + i]; for (let j = 0; j < h; j++) { B[j * w + i] = s / (2 * n + 1); s += T[Y(j + n + 1) * w + i] - T[Y(j - n) * w + i]; } }
  for (let j = 0; j < h; j++) { if (rest(j)) yield; for (let i = 0; i < w; i++) {
    const q = j * w + i, dx = H[j * w + X(i + 1)] - H[j * w + X(i - 1)], dy = H[Y(j + 1) * w + i] - H[Y(j - 1) * w + i], s = max(0, min(1, 0.56 + k * (dx * 0.34 + dy * 0.5) + (H[q] - B[q]) * 0.9 + (H[q] - 0.4) * 0.28));
    for (let e = 0; e < 3; e++) d[q * 4 + e] = s < 0.5 ? lo[e] + (mid[e] - lo[e]) * s * 2 : mid[e] + (hi[e] - mid[e]) * (s * 2 - 1);
    d[q * 4 + 3] = 255;
  } }
  c.putImageData(I, x, y);
}
