import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C as K } from '../../world/classes';
import type { Shape } from '../../world/build/shape';
import { clear, type Kit, type Place } from '../exteriors/kit';
import { repave } from '../ground';
import { bench } from './parts/grounds';
import { ironFence, parkSign } from './parts/parks';
import { C, front, mute } from './goldcoast-kit';

const B = M.BRICK, CUT = M.CONCRETE, SH = M.SHINGLE, LEAD = 0x3a4248;

/** Outline of a pointed arch of width `w` that springs at `ys`: from the left foot over the point to the right, as [z, y]. */
const gothic = (w: number, ys: number, n = 6): [number, number][] => { const r = w * 0.92, c = r - w / 2, top = Math.acos(c / r), P: [number, number][] = []; for (let i = 0; i <= n; i++) { const a = (top * i) / n; P.push([-c + Math.cos(a) * r, ys + Math.sin(a) * r]); } return [...P, ...P.slice(0, -1).reverse().map(([z, y]): [number, number] => [-z, y])]; };
/** A window with tracery in the plane x: `n` lights, small pointed heads, a wheel of leaves above them. `m` is its middle, `y0` its sill, `ys` where the arch springs. */
function tracery(S: Shape, x: number, m: number, w: number, y0: number, ys: number, n: number, stone: number, glass = 0x3a4a78, code: number = M.WINDOW) {
  const L = gothic(w, ys), top = Math.max(...L.map((q) => q[1])), bar = (a: [number, number], b: [number, number], t = 0.1) => S.beam([x + 0.06, a[1], m + a[0]], [x + 0.06, b[1], m + b[0]], t, stone, CUT);
  S.quad([x, y0, m + w / 2], [x, y0, m - w / 2], [x, ys, m - w / 2], [x, ys, m + w / 2], glass, code); for (let i = 0; i + 1 < L.length; i++) S.tri([x, ys, m], [x, L[i][1], m + L[i][0]], [x, L[i + 1][1], m + L[i + 1][0]], glass, code);
  const e = w / n; for (let i = 1; i < n; i++) bar([-w / 2 + e * i, y0], [-w / 2 + e * i, ys + Math.sin((Math.PI * i) / n) * (top - ys) * 0.42], 0.13); for (let i = 0; i < n; i++) { const c = -w / 2 + e * (i + 0.5), h = ys - 0.1 + Math.sin((Math.PI * (i + 0.5)) / n) * (top - ys) * 0.3, G = gothic(e, h, 3); for (let j = 0; j + 1 < G.length; j++) bar([c + G[j][0], G[j][1]], [c + G[j + 1][0], G[j + 1][1]], 0.09); }
  const cy = ys + (top - ys) * 0.56, r = (top - ys) * 0.24; for (let j = 0; j < 8; j++) { const a = (Math.PI * j) / 4, b = (Math.PI * (j + 1)) / 4; bar([Math.cos(a) * r, cy + Math.sin(a) * r], [Math.cos(b) * r, cy + Math.sin(b) * r], 0.1); if (j % 2) bar([0, cy], [Math.cos(a) * r, cy + Math.sin(a) * r], 0.06); }
  // Moulding: two rolls of stone round the opening.
  for (const [k, d] of [[0.12, 0.2], [0.34, 0.12]] as const) { const O = gothic(w + k * 2, ys); for (let i = 0; i + 1 < O.length; i++) S.beam([x + d, O[i][1], m + O[i][0]], [x + d, O[i + 1][1], m + O[i + 1][0]], 0.22, stone, CUT); for (const s of [1, -1]) S.beam([x + d, y0, m + s * (w / 2 + k)], [x + d, ys, m + s * (w / 2 + k)], 0.22, stone, CUT); }
  S.box(x + 0.16, y0 - 0.1, m, 0.36, 0.22, w + 0.9, stone, CUT, 'k'); return top;
}
const buff = 0xc6bb9f, pale = 0xd3c9ae, slate = 0x5e6468;
/** St. Chrysostom's Church, 1926, by Chester Walcott, after photos of the great window, the portal and the cloister. The survey knows no tower on this lot, so there is none here. */
export function chrysostom(k: Kit) {
  // The end of the nave on Dearborn Street: a steep gable with one great window of five lights, buttresses at its corners.
  { const f = front(k, [[1633.47, 1279.26], [1633.71, 1267.37]], 8.2, [[1.2, pale, CUT], [8.2, buff, CUT]], 6.5), q = f.panels[0], L = q.l; f.done(); q.gable(-0.2, L + 0.2, 8.2, 15.4, buff, CUT, { trim: pale, roof: slate, back: 40, over: 0.4 }); const S = q.go(); tracery(S, 0.06, 0, 4.7, 3.4, 7.0, 5, pale); for (const s of [1, -1]) { S.box(0.55, 3.0, s * (L / 2 - 0.5), 1.1, 6.8, 1.0, buff, CUT, 'kb'); S.quad([1.1, 6.4, s * (L / 2 - 0.5) + 0.5], [1.1, 6.4, s * (L / 2 - 0.5) - 0.5], [0.1, 8.2, s * (L / 2 - 0.5) - 0.5], [0.1, 8.2, s * (L / 2 - 0.5) + 0.5], pale, CUT, true); S.box(0.3, 8.0, s * (L / 2 - 0.5), 0.7, 3.4, 0.8, buff, CUT, 'kb'); } f.course(1.0, 1.3, 0.16, pale); f.course(2.7, 2.95, 0.1, pale); q.go(); S.beam([0.1, 15.4, 0], [0.1, 17.0, 0], 0.16, pale, CUT); S.beam([0.1, 16.4, 0.45], [0.1, 16.4, -0.45], 0.16, pale, CUT); f.p.frame(); for (const u of [0.5, L - 0.5]) f.p.block([q.spot(u - 0.5, 0), q.spot(u + 0.5, 0), q.spot(u + 0.5, 1.1), q.spot(u - 0.5, 1.1)], -0.5, 7); }
  // The entrance beside it: dark double doors under a deep pointed arch, one step after the other of moulded stone.
  { const f = front(k, [[1632.21, 1284.58], [1631.94, 1279.25]], 7.6, [[7.6, buff, CUT]], 6.5), q = f.panels[0], L = q.l; f.done(); const S = q.go(), G = gothic(2.6, 3.6), x = 0.05; S.quad([x, 0.5, 1.3], [x, 0.5, -1.3], [x, 3.6, -1.3], [x, 3.6, 1.3], pale, CUT); for (let i = 0; i + 1 < G.length; i++) S.tri([x, 3.6, 0], [x, G[i][1], G[i][0]], [x, G[i + 1][1], G[i + 1][0]], pale, CUT); for (const s of [1, -1]) { S.box(x + 0.05, 1.75, s * 0.52, 0.08, 2.5, 1.0, 0x2c2a30, 0, 'k'); S.box(x + 0.1, 1.5, s * 0.14, 0.05, 0.3, 0.05, 0xb59a5a, M.GLOSS); for (const z of [0.3, 0.74]) S.box(x + 0.1, 1.9, s * z, 0.03, 1.9, 0.06, 0x413e46, 0, 'k'); } S.box(x + 0.06, 3.25, 0, 0.1, 0.35, 2.2, pale, CUT, 'k'); { const E = 8; for (let i = 0; i < E; i++) { const p = (Math.PI * 2 * i) / E, r = (Math.PI * 2 * (i + 1)) / E; S.beam([x + 0.06, 4.45 + Math.sin(p) * 0.62, Math.cos(p) * 0.36], [x + 0.06, 4.45 + Math.sin(r) * 0.62, Math.cos(r) * 0.36], 0.08, buff, CUT); } }
    for (const [w, d] of [[2.8, 0.14], [3.25, 0.3], [3.7, 0.46]] as const) { const O = gothic(w, 3.6); for (let i = 0; i + 1 < O.length; i++) S.beam([x + d, O[i][1], O[i][0]], [x + d, O[i + 1][1], O[i + 1][0]], 0.3, pale, CUT); for (const s of [1, -1]) S.beam([x + d, 0.3, (s * w) / 2], [x + d, 3.6, (s * w) / 2], 0.3, pale, CUT); } q.stoop(L / 2, 3.6, 0.5, { x: 0.8, color: pale, iron: false }); f.course(7.2, 7.6, 0.14, pale); f.course(0.9, 1.15, 0.1, pale); }
  // The cloister at the back of the court: three wide pointed arches filled with tracery, piers between them, steps up to it.
  { const f = front(k, [[1606.33, 1299.0], [1606.29, 1286.21]], 7.0, [[7.0, buff, CUT]], 6.5), q = f.panels[0], L = q.l; f.done(); const S = q.go(); for (let i = 0; i < 3; i++) { tracery(S, 0.05, L / 2 - (L * (i + 0.5)) / 3, 2.9, 1.7, 3.4, 4, pale, LEAD, M.GLASS); } for (let i = 0; i <= 3; i++) { const z = Math.max(-L / 2 + 0.3, Math.min(L / 2 - 0.3, L / 2 - (L * i) / 3)); S.box(0.4, 2.6, z, 0.8, 6.0, 0.55, buff, CUT, 'kb'); S.box(0.42, 5.7, z, 0.95, 0.2, 0.7, pale, CUT, 'k'); } f.course(6.6, 7.0, 0.16, pale); f.course(1.2, 1.45, 0.12, pale); }
  // The parish house: the same stone, three storeys of windows in threes with a square hood, small battlements over a bay.
  { const f = front(k, [[1630.77, 1312.0], [1630.9, 1295.09]], 13.2, [[1.2, pale, CUT], [13.2, buff, CUT]], 6.5), q = f.panels[0], L = q.l, o = { cols: 3, rows: [0.62], trim: pale, ring: 0.18, frame: LEAD }; q.grid([2.6, L / 2, L - 2.6], [[5.4, 2.0], [9.2, 1.9]], 2.5, o).grid([2.6, L - 2.6], [[1.6, 2.1]], 2.5, o); q.door(L / 2, 0.8, 1.6, 2.6, 0x3a2a24, { arch: 'round', ring: 0.45, trim: pale, leaves: 2 }); q.stoop(L / 2, 2.4, 0.8, { color: pale }); for (const y of [1.1, 4.5, 8.4]) f.course(y, y + 0.25, 0.12, pale); f.course(12.0, 12.3, 0.16, pale); for (let i = 0; i < 9; i++) q.go().box(-0.1, 13.4, L / 2 - 0.9 - (i * (L - 1.8)) / 8, 0.4, 0.6, 1.0, buff, CUT, 'b'); for (const u of [0.35, L - 0.35]) q.box(u, 0, 0.7, 12.6, 0.3, buff); f.done(); }
}
/** Goudy Square Park: a playground on red rubber behind an iron fence, brick walks, and the turtle that drinks from a stone basin. */
export function goudy(k: Kit) {
  ironFence(k, [[1896.6, 1584.2], [1943.6, 1583.0], [1945.0, 1618.6], [1902.4, 1620.2]], { closed: true, h: 1.3, gates: [[1899.8, 1602.6], [1920, 1583.6]], gap: 2.6 });
  for (const [x, z, a] of [[1907.0, 1593.5, 0], [1939.2, 1594.6, Math.PI], [1939.9, 1610.0, Math.PI], [1915.5, 1585.6, -Math.PI / 2], [1930.0, 1585.4, -Math.PI / 2], [1915.0, 1619.0, Math.PI / 2], [1931.0, 1618.4, Math.PI / 2]]) bench(k.at(x, z, a));
  parkSign(k.at(1896.2, 1607.2, Math.PI), { name: 'GOUDY SQUARE PARK' });
  turtle(k.at(1905.2, 1603.4, -0.6));
}
/** The Turtle Fountain by Walter S. Arnold: it stands on its hind legs and leans on the edge of the basin. */
function turtle(p: Place) {
  const D = p.draw, st = 0xb5b1a5, dk = 0x9b978b; D.ball(-0.55, 0.12, 0, 0.42, 0.16, 0.36, 9, dk, CUT); D.ball(-0.5, 0.62, 0, 0.36, 0.46, 0.38, 10, st, CUT); for (const [y, r] of [[0.42, 0.4], [0.62, 0.42], [0.82, 0.36]]) for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + 0.3 + (i * (Math.PI - 0.6)) / 5; D.ball(-0.5 + Math.cos(a) * r * 0.78, y, Math.sin(a) * r * 0.82, 0.115, 0.1, 0.115, 6, i % 2 ? st : dk, CUT); }
  for (const s of [1, -1]) { D.tube([[-0.38, 0.78, s * 0.24], [-0.16, 0.78, s * 0.3], [0.08, 0.84, s * 0.24]], [0.11, 0.09, 0.07], 7, st, CUT); D.tube([[-0.42, 0.34, s * 0.24], [-0.24, 0.2, s * 0.28], [-0.14, 0.08, s * 0.28]], [0.12, 0.1, 0.09], 7, st, CUT); } D.tube([[-0.42, 0.98, 0], [-0.24, 1.08, 0], [-0.06, 1.06, 0]], [0.13, 0.12, 0.13], 8, st, CUT); D.ball(0.0, 1.06, 0, 0.17, 0.11, 0.12, 8, st, CUT); for (const s of [1, -1]) D.ball(0.04, 1.12, s * 0.09, 0.025, 0.025, 0.025, 4, 0x3a3834);
  D.cyl(0.42, 0, -0.05, 0.16, 0.3, 0.26, 9, dk, CUT); D.cyl(0.42, 0, 0.16, 0.66, 0.22, 0.24, 9, st, CUT); D.cyl(0.42, 0, 0.66, 0.9, 0.3, 0.42, 12, st, CUT); D.cyl(0.42, 0, 0.9, 0.915, 0.34, 0.34, 12, 0x6f8a94, M.GLOSS); D.cyl(0.7, 0, 0.9, 1.0, 0.035, 0.03, 6, 0x33373a, M.GLOSS); p.post(-0.5, 0, 0.45, -0.1, 1.2); p.post(0.42, 0, 0.42, -0.1, 0.92);
}
/** Mariano Park between State and Rush: red brick underfoot, round iron rails about the trees, the brick shelter of 1900 with its wide tiled roof, a fountain, tables and chairs. */
const TREES: [number, number][] = [[1810.5, 2004.5], [1812.5, 2020.5], [1807.5, 2029.5]];
export function mariano(k: Kit) {
  const br = mute(0x8a4a3c), rf = mute(0x9a5a46), wd = 0x4a5a50, ir = C.iron;
  // The shelter, open to the north, with a counter.
  { const p = k.at(1811.9, 2033.6, Math.PI / 2), D = p.draw, a = 1.75, b = 2.45; for (const [x, z] of [[a, b], [a, -b], [-a, b], [-a, -b]]) { D.box(x, 1.4, z, 0.62, 3.0, 0.62, br, B, 'b'); D.box(x, 2.55, z, 0.7, 0.22, 0.7, 0xb9a57c, CUT); D.box(x + 0.02 * Math.sign(x), 2.1, z, 0.64, 0.5, 0.36, 0x5f8a74, 0); } D.box(-a, 1.4, 0, 0.3, 3.0, b * 2 - 0.6, br, B, 'b'); for (const s of [1, -1]) D.box(0, 0.5, s * b, a * 2 - 0.6, 1.2, 0.3, br, B, 'b'); D.box(a, 0.5, 0, 0.4, 1.2, b * 2 - 0.6, br, B, 'b'); D.box(a, 1.14, 0, 0.62, 0.08, b * 2 - 0.5, 0xb9a57c, CUT); D.box(-0.2, 1.9, 0, 0.1, 1.3, 3.4, 0xe8c88a, M.LIT, 'kb'); for (const s of [1, -1]) D.box(-0.12, 1.9, s * 1.1, 0.06, 0.9, 0.7, 0x7a4a34); D.box(0, 2.95, 0, a * 2 + 0.7, 0.3, b * 2 + 0.7, wd, 0, 'b');
    const e = 1.25, X = a + e, Z = b + e, y0 = 3.0, y1 = 4.5, r = Z - X * 0.9, q = (x: number, y: number, z: number) => [x, y, z]; D.quad(q(X, y0, Z), q(X, y0, -Z), q(0, y1, -r), q(0, y1, r), rf, SH); D.quad(q(-X, y0, -Z), q(-X, y0, Z), q(0, y1, r), q(0, y1, -r), rf, SH); D.tri(q(-X, y0, Z), q(X, y0, Z), q(0, y1, r), rf, SH); D.tri(q(X, y0, -Z), q(-X, y0, -Z), q(0, y1, -r), rf, SH); D.quad(q(X, y0, -Z), q(X, y0, Z), q(-X, y0, Z), q(-X, y0, -Z), 0x7a6248, M.PLANKS); for (const [x0, z0, sx, sz] of [[X, 0, 0.12, Z * 2], [-X, 0, 0.12, Z * 2], [0, Z, X * 2, 0.12], [0, -Z, X * 2, 0.12]]) D.box(x0, y0 - 0.02, z0, sx, 0.2, sz, wd); D.box(0, y1 + 0.02, 0, 0.2, 0.14, r * 2 + 0.3, rf, SH); p.block([[a + 0.2, b + 0.2], [a + 0.2, -b - 0.2], [-a - 0.2, -b - 0.2], [-a - 0.2, b + 0.2]], -0.3, 3.1); }
  // The fountain: a low round basin of stone, a bowl on a foot in its middle.
  { const p = k.at(1812.4, 2026.4, 0), D = p.draw, st = 0xbcb09a, n = 20, R = 2.3; D.cyl(0, 0, -0.1, 0.12, R + 0.2, R + 0.2, n, st, CUT); for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n, b = (Math.PI * 2 * (i + 1)) / n, P = (t: number, r: number, y: number) => [Math.cos(t) * r, y, Math.sin(t) * r]; D.quad(P(b, R, 0.1), P(a, R, 0.1), P(a, R, 0.6), P(b, R, 0.6), st, CUT); D.quad(P(a, R - 0.4, 0.3), P(b, R - 0.4, 0.3), P(b, R - 0.4, 0.6), P(a, R - 0.4, 0.6), st, CUT); D.quad(P(b, R + 0.08, 0.6), P(a, R + 0.08, 0.6), P(a, R - 0.46, 0.64), P(b, R - 0.46, 0.64), 0xcabfa8, CUT); } D.cyl(0, 0, 0.3, 0.42, R - 0.4, R - 0.4, n, 0x5d7f8a, M.GLOSS); D.cyl(0, 0, 0.3, 1.0, 0.3, 0.2, 10, st, CUT); D.cyl(0, 0, 1.0, 1.3, 0.3, 0.95, 16, st, CUT); D.cyl(0, 0, 1.3, 1.32, 0.85, 0.85, 16, 0x6f929c, M.GLOSS); D.cyl(0, 0, 1.3, 1.75, 0.09, 0.05, 6, 0x9fb4ba, M.GLOSS); p.block(Array.from({ length: 12 }, (_, i): [number, number] => [Math.cos(i * 0.5236) * R, Math.sin(i * 0.5236) * R]), -0.2, 0.62); }
  // Round rails about the trees, tables with their chairs, lamps with globes.
  for (const [x, z] of TREES) { const p = k.at(x, z, 0), D = p.draw, r = 1.0, n = 14; D.cyl(0, 0, -0.05, 0.06, r + 0.55, r + 0.55, 18, 0xc4bba8, CUT); D.cyl(0, 0, 0.06, 0.09, r - 0.04, r - 0.04, 14, 0x4a3a2e, 0); for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n, b = (Math.PI * 2 * (i + 1)) / n, P = (t: number, y: number): number[] => [Math.cos(t) * r, y, Math.sin(t) * r]; for (const y of [0.14, 0.46]) D.beam(P(a, y), P(b, y), 0.035, ir); D.beam(P(a, 0.05), P(a, 0.5), 0.03, ir); D.beam(P(a, 0.14), P(b, 0.46), 0.02, ir); } }
  for (const [x, z, a] of [[1809.2, 2017.6, 0.4], [1807.6, 2013.2, 0.9], [1811.0, 2011.6, 0.2], [1808.0, 2008.6, 0.7], [1815.6, 2022.6, 1.2], [1818.2, 2032.6, 0.5]]) { const p = k.at(x, z, a), D = p.draw; D.cyl(0, 0, 0.7, 0.74, 0.48, 0.48, 12, ir); D.cyl(0, 0, 0, 0.7, 0.05, 0.05, 6, ir, 0, false); D.cyl(0, 0, 0, 0.04, 0.26, 0.2, 8, ir); p.post(0, 0, 0.42, -0.1, 0.74); for (const t of [0.3, 2.4, 4.4]) { p.frame(Math.cos(t) * 0.85, 0, Math.sin(t) * 0.85, Math.PI - t); D.box(0, 0.44, 0, 0.42, 0.04, 0.42, ir); D.quad([-0.2, 0.46, 0.2], [-0.2, 0.46, -0.2], [-0.27, 0.9, -0.18], [-0.27, 0.9, 0.18], ir, M.MESH, true); for (const [u, v] of [[0.18, 0.18], [0.18, -0.18], [-0.18, 0.18], [-0.18, -0.18]]) D.beam([u, 0, v], [u, 0.44, v], 0.03, ir); p.frame(); } }
  for (const [x, z] of LAMPS) { const p = k.at(x, z, 0), D = p.draw; D.cyl(0, 0, -0.05, 0.5, 0.2, 0.13, 8, ir); D.cyl(0, 0, 0.5, 3.0, 0.08, 0.06, 8, ir, 0, false); D.ball(0, 3.25, 0, 0.22, 0.26, 0.22, 8, 0xfff0cc, M.LAMP); D.cyl(0, 0, 3.46, 3.6, 0.1, 0.02, 6, ir); p.post(0, 0, 0.14, -0.1, 3.3); }
  parkSign(k.at(1804.6, 1998.6, Math.PI / 2), { name: 'MARIANO PARK' });
}
const LAMPS: [number, number][] = [[1806.2, 2003.4], [1806.4, 2018.4], [1819.0, 2036.4], [1806.2, 2036.6], [1815.6, 2017.4]];

/** What the ground and the map have to give way to, before anything is built. */
export function places(g: Game) {
  const R = { [K.LAWN]: K.BRICKS, [K.GRASS]: K.BRICKS, [K.SIDEWALK]: K.BRICKS, [K.PLAZA]: K.BRICKS, [K.PATH]: K.BRICKS }; repave(g, [[1805.4, 1996.5], [1805.8, 2029], [1804.4, 2032], [1804.8, 2041.0], [1822.4, 2040.8], [1821.6, 2035.6], [1819.8, 2033.4], [1808.8, 1996.5]], R, true);
  clear(g, 1811.8, 2032.6, 3.2, { trees: false, furniture: true, buildings: true }); clear(g, 1812.4, 2026.4, 3.4); clear(g, 1815.6, 2034.5, 0.8, { furniture: false });
  repave(g, [[1899.2, 1600.4], [1904.8, 1600.2], [1905.0, 1605.6], [1899.8, 1605.8]], { [K.LAWN]: K.BRICKS, [K.GRASS]: K.BRICKS }, true); repave(g, [[1918.6, 1581.6], [1921.4, 1581.6], [1921.4, 1587.2], [1918.6, 1587.2]], { [K.LAWN]: K.BRICKS, [K.GRASS]: K.BRICKS }, true);
  g.world.lamps(LAMPS, 0.7); g.world.clearing([[1906.5, 1588.5], [1935, 1588.5], [1936.5, 1616], [1909, 1616.5]], { cars: false }); // the playground stands where the map has a few trees on the rubber
}

/** Brick heads on the roofs where the ladders out of the light wells arrive. Those ladders were measured for the taller roofs of the survey; these stand as high as they
 *  need, or a ladder finds no wall and nobody gets out. Foot of the wall (x, z), the way up over it as a yaw, roof, top, width and depth. */
const HEADS: [number, number, number, number, number, number, number][] = [
  [1801.34, 1280.71, 1.4545, 20.41, 24.4, 1.7, 1.7], [1856.89, 1618.77, -1.6485, 14.34, 15.4, 1.4, 1.3], [2068.74, 2005.37, 0.0168, 17.01, 18.4, 1.5, 0.7], [1921.47, 2079.81, 1.7624, 26.64, 28.9, 1.5, 1.5],
];
export const heads = HEADS.map(([x, z, yaw, roof, top, w, d]) => (k: Kit) => {
  {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), X = x + fx * 0.06, Z = z + fz * 0.06, p = k.wall(X + (fz * w) / 2, Z - (fx * w) / 2, X - (fz * w) / 2, Z + (fx * w) / 2, roof), S = p.draw, h = top - roof, q: [number, number][] = [[0, w / 2], [0, -w / 2], [-d, -w / 2], [-d, w / 2]];
    S.box(-d / 2, h / 2 - 0.3, 0, d, h + 0.6, w, 0x7d5a4a, M.BRICK, 'b'); S.box(-d / 2, h - 0.03, 0, d + 0.1, 0.1, w + 0.1, 0xb8b0a0, M.CONCRETE);
    p.block(q, -0.3, h); const v = q.map(([a, b]) => p.world(a, h, b)); p.floors.quad(v[0], v[1], v[2], v[3], 0.2, 6);
  }
});
/** Half a metre of nothing between 15 East Burton Place and the flats behind it, walled up to the lower roof: whoever fell in could not get out again. */
export function slit(k: Kit) {
  const p = k.wall(1694.9, 1187.75, 1697.8, 1187.7, 6.1); p.draw.quad([0, 9.25, 1.45], [0, 9.25, -1.45], [-1.24, 9.25, -1.45], [-1.24, 9.25, 1.45], 0x5f6468, M.CONCRETE, true); p.block([[0, 1.45], [0, -1.45], [-1.24, -1.45], [-1.24, 1.45]], -0.4, 9.25);
  const v = [[0, 1.45], [0, -1.45], [-1.24, -1.45], [-1.24, 1.45]].map(([a, b]) => p.world(a, 9.25, b)); p.floors.quad(v[0], v[1], v[2], v[3], 0.2, 6);
}
/** Light wells and slits between houses that nobody came out of: closed at the height of the roof beside them, a pane of skylight in the larger ones. x0, x1, z0, z1, from, to. */
const WELLS = [[1792.3, 1800.8, 1650.1, 1655.9, 5.6, 20.4], [1800.7, 1807.7, 1650.3, 1651, 5.6, 16.12], [1800.6, 1801.2, 1650.9, 1655.9, 5.6, 16.12], [1933.9, 1938.8, 2106.4, 2110.6, 8.6, 26.3], [1974.8, 1978.7, 2073.3, 2080.7, 4.6, 16.5], [2047.5, 2050.1, 2007.8, 2010.7, 11.6, 17.7], [1998.9, 1999.9, 2074.6, 2081.4, 4.6, 17.8]];
export const wells = WELLS.map(([x0, x1, z0, z1, y0, y1]) => (k: Kit) => {
  const p = k.at((x0 + x1) / 2, (z0 + z1) / 2, 0, 0), a = (x1 - x0) / 2, b = (z1 - z0) / 2, r: [number, number][] = [[a, b], [a, -b], [-a, -b], [-a, b]]; p.draw.quad([a, y1, b], [a, y1, -b], [-a, y1, -b], [-a, y1, b], 0x8f8c85, M.CONCRETE, true); p.block(r, y0, y1);
  const v = r.map(([x, z]) => p.world(x, y1, z)); p.floors.quad(v[0], v[1], v[2], v[3], 0.2, 6); if (a > 2) p.draw.box(0, y1 + 0.2, 0, a, 0.4, b, 0x55636a, M.GLASS, 'b');
});
