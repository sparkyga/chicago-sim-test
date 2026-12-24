import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { fill } from '../exteriors/arches';
import { each, mine } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { flat, walls, type XZ } from '../exteriors/roofs';

/** What the schools, churches and firehouses of North Center share: a body from the mapped outline, plain windows by the dozen, stone courses. In the frame of a wall +x points out and z runs to the reader's left. */
export const CUT = M.CONCRETE, Q = Math.PI / 2;
export const lot = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** A house from its outline, `h` high from the ground at `y`, with a flat roof `low` metres below the top. `front` dresses every wall. */
export function mass(k: Kit, ring: XZ[], y: number, h: number, color: number, front: (S: Shape, l: number, i: number, p: Place) => void, o: { low?: number; roof?: number; code?: number } = {}) {
  const { low = 0.8, roof = 0xa39d90, code = M.BRICK } = o, n = ring.length, p = k.at(ring.reduce((s, q) => s + q[0], 0) / n, ring.reduce((s, q) => s + q[1], 0) / n, 0, y), r = mine(p, ring);
  walls(p.draw, r, -0.9, h, color, code); flat(p.draw, r, h - low, roof, CUT); if (low) walls(p.draw, [...r].reverse(), h - low, h, color, code);
  p.block(r, -0.9, h - low); if (low) r.forEach((a, i) => { const b = r[(i + 1) % n]; p.fence(a[0], a[1], b[0], b[1], h - low - 0.1, h); });
  each(p, r, (S, l, i) => front(S, l, i, p)); p.frame(); return { p, r };
}
export const sheet = (S: Shape, x: number, y0: number, y1: number, z0: number, z1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
/** `n` sashes side by side in one frame, flat: their sill at y, `w` and `h` over all. Six triangles a sash. */
export function sashes(S: Shape, y: number, z: number, w: number, h: number, n: number, frame: number, seed: number, x = 0.03) {
  sheet(S, x, y, y + h, z - w / 2, z + w / 2, frame); const c = w / n, e = 0.07;
  for (let i = 0; i < n; i++) { const a = z - w / 2 + c * i + e, b = a + c - e * 2, on = lot(seed + i * 0.37) < 0.45; sheet(S, x + 0.02, y + e, y + h * 0.48, a, b, 0x34424b, on ? M.WINDOW : M.GLASS); sheet(S, x + 0.02, y + h * 0.52, y + h - e, a, b, 0x3d4c55, on ? M.WINDOW : M.GLASS); }
}
/** Lintel or sill: its front and its upper side, nothing else is seen of it. */
export const ledge = (S: Shape, y: number, z: number, w: number, h: number, d: number, c: number, x = 0) => S.box(x + d / 2, y, z, d, h, w, c, CUT, 'kblr');
/** Flat band round an arch, two triangles a stone. */
export function arc(S: Shape, x: number, y: number, z: number, r: number, w: number, c: number, code = 0, n = 6) { for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, q = (t: number, e: number) => [x, y + Math.sin(t) * e, z + Math.cos(t) * e]; S.quad(q(a, r), q(a, r + w), q(b, r + w), q(b, r), c, code); } }
/** Round-headed window drawn flat: a band, glass, one bar, a sill. A third of the triangles of `lancet`. */
export function arched(S: Shape, x: number, y: number, z: number, w: number, h: number, band: number, trim: number, glass: number, sill = true) { const r = w / 2, foot = h - r; fill(S, x + 0.03, y, z, r, foot, glass, M.GLASS, 6); arc(S, x + 0.05, y + foot, z, r, band, trim, 0); for (const s of [1, -1]) sheet(S, x + 0.05, y, y + foot, z + (s > 0 ? r : -r - band), z + (s > 0 ? r + band : -r), trim); if (w > 0.7) sheet(S, x + 0.05, y, y + h, z - 0.03, z + 0.03, 0x23292a); if (sill) ledge(S, y - 0.08, z, w + band * 2 + 0.16, 0.16, 0.2, trim, x); }
/** Course of stone along a wall. */
export const course = (S: Shape, y: number, l: number, h: number, d: number, c: number, x = 0) => S.box(x + d / 2, y, 0, d, h, l + d * 2, c, CUT, 'k');
/** Flagpole with a flag that hangs in the still air. */
export function pole(p: Place, x: number, z: number, h: number, flag: 'us' | 'city' | '' = 'us', y = p.under(x, z)) {
  const D = p.draw; D.cyl(x, z, y - 0.2, y + 0.35, 0.26, 0.22, 8, 0xb9b1a0, CUT); D.cyl(x, z, y, y + h, 0.075, 0.045, 7, 0xd8dcdc); D.ball(x, y + h + 0.08, z, 0.1, 0.1, 0.1, 6, 0xd9a93a, M.METAL); p.post(x, z, 0.12, y, y + 3);
  if (flag) p.board(1.9, 1.15, (c, w, H) => { if (flag === 'us') { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f2efe8' : '#b5313b'; c.fillRect(0, (H * i) / 13, w, H / 13 + 1); } c.fillStyle = '#2c3f73'; c.fillRect(0, 0, w * 0.4, (H * 7) / 13); c.fillStyle = '#f2efe8'; for (let i = 0; i < 30; i++) c.fillRect(w * (0.03 + 0.062 * (i % 6)), H * (0.05 + 0.1 * Math.floor(i / 6)), w * 0.018, w * 0.018); } else { c.fillStyle = '#f2efe8'; c.fillRect(0, 0, w, H); c.fillStyle = '#7fb8dc'; c.fillRect(0, H * 0.16, w, H * 0.17); c.fillRect(0, H * 0.67, w, H * 0.17); c.fillStyle = '#c8323c'; for (let i = 0; i < 4; i++) { const X = w * (0.2 + i * 0.2), Y = H * 0.5; c.beginPath(); for (let j = 0; j < 12; j++) { const a = (j * Math.PI) / 6 - Math.PI / 2, r = H * (j % 2 ? 0.05 : 0.12); c.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } c.fill(); } } }, x, y + h - 0.7, z - 1.02, { both: true, key: `flag${flag}`, px: 40 });
}
