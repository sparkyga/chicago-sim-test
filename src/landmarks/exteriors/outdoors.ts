import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import { dice } from '../shows/kit';
import { box, SERIF, write, type Place } from './kit';

/** Things that stand around outside: palms in boxes, pots of flowers, tables, racks for bikes. All take the frame of a place, heights included. */
type P3 = [number, number, number];
/** What can be drawn without turning the frame works for a builder of its own as well. */
type Things = Pick<Builder, 'draw' | 'thin' | 'box' | 'post'>;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Feather palm: a curved trunk and a crown of long leaves, every one with its leaflets. */
export function palm(p: Things, x: number, y: number, z: number, h: number, seed = 1, o: { fronds?: number; len?: number } = {}) {
  const { fronds = 14, len = 2.1 } = o, D = p.draw, T = p.thin, r = dice(seed * 7919 + 13), az0 = r() * 6.28, bow = h * (0.05 + r() * 0.08), c = Math.cos(az0) * bow, s = Math.sin(az0) * bow, top: P3 = [x + c, y + h, z + s];
  D.tube([[x, y - 0.1, z], [x + c * 0.25, y + h * 0.35, z + s * 0.25], [x + c * 0.62, y + h * 0.72, z + s * 0.62], top], [0.15, 0.105, 0.09, 0.1], 7, 0x9b8569, M.BOARDS);
  D.ball(top[0], top[1], top[2], 0.17, 0.26, 0.17, 7, 0x7f7443, M.FOLIAGE); for (let i = 0; i < 4; i++) D.ball(top[0] + Math.cos(i * 1.7) * 0.17, top[1] - 0.2, top[2] + Math.sin(i * 1.7) * 0.17, 0.1, 0.12, 0.1, 6, 0xc08a2e);
  for (let i = 0; i < fronds; i++) {
    const az = az0 + i * 2.4 + r() * 0.4, el = mix(1.25, -0.05, Math.pow(i / fronds, 0.85)), L = len * (0.85 + r() * 0.3), droop = mix(0.35, 0.75, i / fronds), ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el), at = (t: number): P3 => [top[0] + ca * ce * t * L, top[1] + 0.12 + (se * t - droop * t * t) * L, top[2] + sa * ce * t * L], green = [0x4c8a3a, 0x5f9a42, 0x3f7a35, 0x7fa646][(i * 5) % 4], N = 8;
    T.beam(at(0), at(0.5), 0.035, 0x8f9a4c); T.beam(at(0.5), at(1), 0.022, 0x8f9a4c);
    for (let j = 1; j <= N; j++) for (const e of [1, -1]) { const t = j / (N + 0.6), a = at(t - 0.055), b = at(t + 0.055), w = L * 0.3 * Math.sin(Math.PI * Math.min(0.97, 0.12 + t * 0.86)) ** 0.7, q: P3 = [b[0] - sa * e * w + ca * w * 0.55, b[1] - w * 0.42, b[2] + ca * e * w + sa * w * 0.55]; T.quad(a, b, q, q, green); }
  }
  p.post(x, z, 0.16, y - 0.2, y + h);
}

/** Box of planks with earth in it. Gives the height of the earth. */
export function crate(p: Things, x: number, y: number, z: number, w: number, h: number, wood = 0xa98a5f, d = w) {
  const D = p.draw; p.box(x, y + h / 2 - 0.1, z, w, h + 0.2, d, wood, M.BOARDS, 'tb'); D.box(x, y + h - 0.03, z, w + 0.1, 0.07, d + 0.1, 0xbfa074, M.BOARDS); D.box(x, y + h + 0.012, z, w - 0.14, 0.02, d - 0.14, 0x4d3b2b, 0, 'b'); return y + h;
}

/** A heap of flowers and leaves, `r` wide. */
export function blooms(p: Things, x: number, y: number, z: number, r: number, h: number, colors: number[], seed = 1, n = Math.max(5, Math.round(r * 22))) {
  const D = p.draw, q = dice(seed * 131 + 7); D.ball(x, y, z, r, h, r, 8, 0x4f8440, M.FOLIAGE, -0.35, 1);
  for (let i = 0; i < n; i++) { const a = i * 2.4, k = Math.sqrt((i + 0.5) / n), u = r * 0.98 * k, v = h * Math.sqrt(Math.max(0.02, 1 - k * k * 0.92)), s = 0.055 + q() * 0.045; D.ball(x + Math.cos(a) * u, y + v, z + Math.sin(a) * u, s, s * 0.8, s, 5, colors[Math.floor(q() * colors.length)]); }
}

/** Pot with flowers. */
export function pot(p: Things, x: number, y: number, z: number, r: number, color: number, flowers: number[], seed = 1) { p.draw.cyl(x, z, y - 0.02, y + r * 1.5, r * 0.72, r, 12, color, M.GLOSS); p.draw.cyl(x, z, y + r * 1.38, y + r * 1.52, r * 1.06, r * 1.06, 12, color, M.GLOSS); blooms(p, x, y + r * 1.5, z, r * 1.15, r * 1.0, flowers, seed); p.post(x, z, r, y - 0.2, y + r * 1.6); }

/** Basket of flowers on chains. */
export function basket(p: Things, x: number, y: number, z: number, flowers: number[], seed = 1) { const D = p.draw; for (let i = 0; i < 3; i++) D.beam([x, y + 0.62, z], [x + Math.cos(i * 2.09) * 0.2, y + 0.1, z + Math.sin(i * 2.09) * 0.2], 0.012, 0x3a3a3a); D.ball(x, y + 0.04, z, 0.21, 0.2, 0.21, 7, 0x6d5636, M.BOARDS, -1, 0.1); blooms(p, x, y + 0.05, z, 0.3, 0.2, flowers, seed, 9); }

/** Chair at a table, its back toward local -x of the turn `a`. */
export function seat(p: Place, x: number, y: number, z: number, a: number, color = 0xf4f2ea, frame = color) {
  const D = p.draw; p.frame(x, y, z, a); D.box(0, 0.44, 0, 0.42, 0.04, 0.42, color); D.quad([-0.2, 0.56, -0.19], [-0.2, 0.56, 0.19], [-0.24, 0.9, 0.19], [-0.24, 0.9, -0.19], color, 0, true);
  for (const s of [0.18, -0.18]) { D.quad([0.2, 0, s - 0.015], [0.2, 0, s + 0.015], [0.18, 0.43, s + 0.015], [0.18, 0.43, s - 0.015], frame, 0, true); D.quad([-0.21, 0, s - 0.015], [-0.21, 0, s + 0.015], [-0.21, 0.6, s + 0.015], [-0.21, 0.6, s - 0.015], frame, 0, true); }
  p.frame();
}

/** Round table with chairs, and a sun umbrella if it has a colour, open or folded. */
export function party(p: Place, x: number, y: number, z: number, o: { chairs?: number; turn?: number; cloth?: number; chair?: number; shade?: number; second?: number; open?: boolean } = {}) {
  const { chairs = 4, turn = 0, cloth = 0xf4f2ea, chair = 0xf4f2ea, shade, second = 0xf4f1e8, open = true } = o, D = p.draw, T = p.thin;
  D.cyl(x, z, y + 0.7, y + 0.74, 0.46, 0.46, 12, cloth); D.cyl(x, z, y + 0.46, y + 0.7, 0.49, 0.46, 12, cloth, M.FABRIC, false); D.cyl(x, z, y, y + 0.7, 0.04, 0.04, 6, 0x8b9195); D.cyl(x, z, y, y + 0.03, 0.24, 0.22, 10, 0x8b9195); p.post(x, z, 0.5, y - 0.2, y + 0.75);
  for (let i = 0; i < chairs; i++) { const a = turn + (i / chairs) * Math.PI * 2; seat(p, x + Math.cos(a) * 0.8, y, z - Math.sin(a) * 0.8, a + Math.PI, chair); }
  if (shade === undefined) return;
  D.beam([x, y, z], [x, y + 2.5, z], 0.04, 0xe9e6dd);
  if (!open) { D.cyl(x, z, y + 1.1, y + 2.45, 0.12, 0.03, 7, shade, M.FABRIC); return; }
  for (let i = 0; i < 8; i++) { const v = (k: number, q: number, h: number): P3 => [x + Math.cos((k / 8) * 6.28319) * q, y + h, z + Math.sin((k / 8) * 6.28319) * q], c = i % 2 ? shade : second; T.quad(v(i + 1, 1.25, 2.02), v(i, 1.25, 2.02), v(i, 0.03, 2.48), v(i + 1, 0.03, 2.48), c, M.FABRIC); T.quad(v(i + 1, 1.25, 1.88), v(i, 1.25, 1.88), v(i, 1.25, 2.02), v(i + 1, 1.25, 2.02), c, M.FABRIC); }
}

/** Row of steel loops for bikes from one point to another. Gives their places. */
export function hoops(p: Place, ax: number, az: number, bx: number, bz: number, gap = 1.1, color = 0x22262a): P3[] {
  const D = p.draw, l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / gap)), a = Math.atan2(-(bz - az), bx - ax), out: P3[] = [];
  for (let i = 0; i <= n; i++) { const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n, y = p.under(x, z); p.frame(x, y, z, a + 0.9); D.tube([[-0.3, -0.05, 0], [-0.3, 0.72, 0], [-0.22, 0.86, 0], [0, 0.9, 0], [0.22, 0.86, 0], [0.3, 0.72, 0], [0.3, -0.05, 0]], Array(7).fill(0.028), 6, color, M.GLOSS); p.frame(); p.post(x, z, 0.2, y - 0.2, y + 0.9); out.push([x, y, z]); }
  return out;
}

/** Bicycle on its wheels, pointing along the turn `a`. */
export function bicycle(p: Place, x: number, y: number, z: number, a: number, color: number, lean = 0) {
  const D = p.draw; p.frame(x, y, z, a); const s = Math.sin(lean), v = (q: number[]): P3 => [q[0], q[1], q[2] + q[1] * s];
  for (const q of [-0.52, 0.54]) D.hoop(q, 0.34, 0.34 * s, 0.34, 0.018, 14, 0x26282a, 0xb9bec0);
  const P: Record<string, number[]> = { r: [-0.52, 0.34, 0], bb: [-0.08, 0.3, 0], s: [-0.24, 0.82, 0], h: [0.36, 0.86, 0], f: [0.54, 0.34, 0] };
  for (const [u, w, t] of [['r', 'bb', 0.026], ['r', 's', 0.022], ['bb', 's', 0.034], ['bb', 'h', 0.04], ['s', 'h', 0.034], ['h', 'f', 0.028]] as const) D.beam(v(P[u]), v(P[w]), t, color);
  D.beam(v([-0.24, 0.82, 0]), v([-0.27, 0.93, 0]), 0.026, 0x8b9195); D.box(-0.28, 0.95, 0.95 * s, 0.25, 0.05, 0.13, 0x26282a); D.beam(v([0.36, 0.86, 0]), v([0.33, 1.0, 0]), 0.028, 0x8b9195); D.beam(v([0.33, 1.0, -0.27]), v([0.33, 1.0, 0.27]), 0.026, 0x26282a); D.cylZ(-0.08, 0.3, 0.3 * s, 0.09, 0.03, 9, 0x8b9195);
  p.frame();
}

/** Bench of planks without a back, `l` metres long along the turn `a`. */
export function plankBench(p: Place, x: number, z: number, a: number, l: number, color = 0x9a7f5b, legs = 0x4a6f6a, face = 1) {
  const y = p.under(x, z), D = p.draw; p.frame(x, y, z, a); for (const s of [0.11, -0.11]) D.box(0, 0.45, s, l, 0.05, 0.19, color, M.BOARDS); for (const u of [-l * 0.38, l * 0.38]) D.box(u, 0.2, 0, 0.1, 0.46, 0.34, legs); p.bump(-l / 2, l / 2, -0.21, 0.21, -0.2, 0.47); p.frame(x, y, z, a + (face * Math.PI) / 2).seat(l, 0.475); p.frame();
}

/** Slanted board on a post, read by somebody who stands on the side `a` points to: a title, and a sentence in one or two lines. */
export function lectern(p: Place, x: number, y: number, z: number, a: number, title: string, lines: string[]) {
  const D = p.draw, W = 1.06, H = 0.6, t = 0.75, e = Math.sin(t), c = Math.cos(t), q = (u: number, v: number) => [-e * u * (H / 2 + 0.03) - c * 0.02, 1.06 + c * u * (H / 2 + 0.03) - e * 0.02, v * (W / 2 + 0.03)];
  p.frame(x, y, z, a); D.box(-0.03, 0.48, 0, 0.08, 1.06, 0.08, 0x39423d); D.quad(q(-1, 1), q(-1, -1), q(1, -1), q(1, 1), 0x39423d); p.frame(); p.post(x, z, 0.12, y - 0.2, y + 1.1);
  p.board(W, H, (k, w, h) => { box(k, 0, 0, w, h, '#2f3b36'); write(k, title, w / 2, h * 0.24, w * 0.86, h * 0.17, '#e8dfc6', { font: SERIF, weight: 700 }); let size = h * 0.17; k.font = `400 ${size}px ${SERIF}`; size *= Math.min(1, (w * 0.86) / Math.max(...lines.map((l) => k.measureText(l).width))); lines.forEach((l, i) => write(k, l, w / 2, h * ((lines.length > 1 ? 0.55 : 0.64) + i * 0.21), w, h * 0.3, '#e8dfc6', { font: SERIF, weight: 400, size })); }, x, y + 1.06, z, { a, lean: t, px: 260 });
}
