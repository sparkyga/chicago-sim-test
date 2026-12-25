import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { write, SANS, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import { chainFence } from './parts';

/** The corner of Sheffield and Belden: five old houses, 2300 to 2316 N Sheffield, came down from July 2026 on for a sports building of four storeys.
 *  The permits of June and August 2026 are for round shafts of concrete first. How the site looks is made up, no photo of it was found. */
const LOT: XZ[] = [[-342.5, -459.7], [-305.5, -459.7], [-305.5, -404.3], [-342.5, -404.3]], CUT = M.CONCRETE, G = M.GLOSS;
export function siteGround(g: Game) {
  g.world.clearing(LOT, { trees: true, furniture: false, cars: true, buildings: true, doors: true, plants: true, roofs: true });
}
/** Tracked machine: its tracks, the deck, a cab, and what it carries. */
function tracks(k: Kit, x: number, z: number, a: number, c: number) {
  const p = k.at(x, z, a), S = p.draw, dk = 0x2b2e2f; for (const o of [-1.2, 1.2]) { S.box(0, 0.45, o, 4.4, 0.7, 0.6, dk, 0, 'b'); for (const e of [-2, 2]) S.cylZ(e, 0.45, o, 0.42, 0.6, 10, dk); }
  S.box(-0.5, 1.55, 0, 3.8, 1.1, 2.5, c, G); S.box(0.9, 2.5, -0.8, 1.5, 1.7, 0.95, c, G); S.box(0.98, 2.7, -0.8, 1.42, 0.95, 1.0, 0x2b343b, M.GLASS); S.box(-2.0, 2.0, 0, 0.9, 1.0, 2.5, 0x4a4d4e, G); p.block([[-2.6, -1.5], [2.4, -1.5], [2.4, 1.5], [-2.6, 1.5]], -0.2, 2.8); return S;
}
export function site(k: Kit) {
  // A drill rig over one of the shafts: mast, rod and auger.
  { const S = tracks(k, -322, -428, -0.5, 0xd9a22e); for (const z of [-0.35, 0.35]) S.beam([2.6, 0.6, z], [2.6, 15.5, z], 0.16, 0xd9a22e, G); for (let i = 0; i < 14; i++) S.beam([2.6, 1 + i, i % 2 ? 0.35 : -0.35], [2.6, 2 + i, i % 2 ? -0.35 : 0.35], 0.07, 0xd9a22e, G); S.beam([0.6, 2, 0.5], [2.5, 8.5, 0.3], 0.2, 0xb9bfc1, G); S.box(2.75, 15.6, 0, 0.7, 0.4, 0.9, 0x3a3d3f, G); S.cyl(3.3, 0, 3.2, 15.2, 0.12, 0.12, 8, 0x8b9092, G); S.cyl(3.3, 0, 0.9, 3.3, 0.55, 0.55, 12, 0x6d5a48); S.beam([2.8, 15.4, 0], [3.3, 15.3, 0], 0.08, 0x3a3d3f); }
  // An excavator at the heap, its arm down.
  { const S = tracks(k, -333.5, -443, 0.9, 0xe0b23a), A = [[1, 1.8, 0.4], [3.6, 4.7, 0.4], [5.9, 4.2, 0.4], [6.7, 1.5, 0.4]] as const; for (let i = 0; i < 3; i++) S.beam([...A[i]], [...A[i + 1]], 0.4 - i * 0.05, 0xe0b23a, G); S.beam([1.6, 1.5, 0.4], [3.2, 3.8, 0.4], 0.13, 0xb9bfc1, G); S.box(6.7, 1.1, 0.4, 0.9, 0.9, 1.1, 0x5a4a3c, G); }
  const p = k.at(-324.5, -432.7, 0), S = p.draw, q = (x: number, z: number): XZ => [x + 324.5, z + 432.7];
  // Heaps of what was dug out, heads of finished shafts with their cages, bars in a stack.
  for (const [x, z, r, h] of [[-339, -447.5, 3.6, 2.3], [-335.5, -449.5, 3, 1.8], [-341, -437, 2.4, 1.3]] as const) { const [u, v] = q(x, z), y = p.under(u, v); S.ball(u, y - 0.2, v, r, h, r * 0.85, 9, 0x8a7355, M.ROCK); p.block(Array.from({ length: 6 }, (_, i): XZ => [u + Math.cos(i * 1.047) * r * 0.7, v + Math.sin(i * 1.047) * r * 0.6]), y - 0.3, y + h * 0.6); }
  for (const x of [-340, -331, -315, -308]) for (const z of [-449.5, -440, -431, -422, -414.5]) { if ((x < -330 && z < -435) || (x === -331 && z === -431)) continue; const [u, v] = q(x, z), y = p.under(u, v); S.cyl(u, v, y - 0.2, y + 0.16, 0.62, 0.62, 12, 0xb3ada2, CUT); for (let i = 0; i < 6; i++) S.beam([u + Math.cos(i * 1.047) * 0.42, y + 0.1, v + Math.sin(i * 1.047) * 0.42], [u + Math.cos(i * 1.047) * 0.42, y + 1.0, v + Math.sin(i * 1.047) * 0.42], 0.045, 0x8a5236); }
  { const [u, v] = q(-312.5, -436), y = p.under(u, v); for (let i = 0; i < 7; i++) S.beam([u - 3.4, y + 0.2 + (i % 2) * 0.12, v - 0.6 + i * 0.2], [u + 3.4, y + 0.2 + (i % 2) * 0.12, v - 0.6 + i * 0.2], 0.1, 0x7f4c33); }
  // The office on wheels at the corner of the alley.
  { const o = k.at(-338.3, -416.2, -Math.PI / 2), T = o.draw; T.box(0, 1.85, 0, 2.9, 2.5, 9, 0xdfe0dc, 0); T.box(0, 3.16, 0, 3.1, 0.14, 9.2, 0x8d9290); for (const z of [-3, 3]) { T.box(1.47, 2.05, z, 0.05, 0.9, 1.3, 0x2c3842, M.GLASS); T.cylZ(0.9, 0.35, z, 0.35, 0.3, 10, 0x26282a); } T.box(1.47, 1.7, 0, 0.05, 2.0, 0.9, 0x5a6468); for (let i = 0; i < 3; i++) T.box(1.75 + i * 0.28, 0.53 - i * 0.17, 0, 0.3, 0.12, 1.1, 0x9a9f9d); o.block([[-1.45, -4.5], [1.45, -4.5], [1.45, 4.5], [-1.45, 4.5]], -0.2, 3.2); }
}
/** Chain link with green cloth round the lot. Gates for lorries stand open on Belden and on the alley. */
export function siteFence(k: Kit) {
  const cloth = (a: XZ, b: XZ) => { const p = k.wall(a[0], a[1], b[0], b[1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 6); for (let i = 0; i < n; i++) { const z0 = -l / 2 + (l * i) / n, z1 = -l / 2 + (l * (i + 1)) / n, y0 = p.under(0, z0), y1 = p.under(0, z1); for (const s of [0.035, -0.035]) { const Q = [[s, y0 + 0.12, z0], [s, y1 + 0.12, z1], [s, y1 + 1.72, z1], [s, y0 + 1.72, z0]]; p.thin.quad(Q[0], Q[1], Q[2], Q[3], i % 4 === 1 ? 0x3c6e55 : 0x37664e, M.FABRIC); } } };
  chainFence(k, [[-342.2, -458.7], [-305.8, -458.7], [-305.8, -404.6], [-342.2, -404.6], [-342.2, -458.7]], { h: 1.85, gap: 5, gates: [[-326, -404.6], [-342.2, -431]] });
  cloth([-305.7, -458.7], [-305.7, -404.6]); cloth([-305.8, -404.5], [-323.4, -404.5]); cloth([-328.6, -404.5], [-342.2, -404.5]); cloth([-342.3, -404.6], [-342.3, -428.4]); cloth([-342.3, -433.6], [-342.3, -458.7]);
  const p = k.wall(-305.6, -418.6, -305.6, -424); p.board(4.2, 1.5, (c, w, h) => { c.fillStyle = '#f2f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f4f86'; c.fillRect(0, 0, w, h * 0.34); write(c, 'NEW ATHLETIC CENTER', w / 2, h * 0.18, w * 0.9, h * 0.2, '#ffffff', { font: SANS }); write(c, 'Sheffield and Belden', w / 2, h * 0.66, w * 0.8, h * 0.2, '#25303a', { font: SANS, weight: 600 }); }, 0.12, 1.05, 0, { px: 64 });
}

/** 949 W Belden beside the tracks: the house came down in 2022. In the aerial photo of 2025 the lot is bare, with pallets of brick on it. */
export function lot949(g: Game) {
  const R: XZ[] = [[-254.6, -384.6], [-243.2, -384.6], [-240.6, -371.5], [-240.6, -360.6], [-254.6, -360.6]]; g.world.clearing(R, { trees: true, furniture: false, cars: false, buildings: true, doors: true, plants: true, roofs: true });
  repave(g, R, { [C.LAWN]: C.DIRT, [C.GRASS]: C.DIRT, [C.PAVED]: C.DIRT, [C.CITY]: C.DIRT, [C.BUILDING]: C.DIRT, [C.PLAZA]: C.DIRT, [C.PATH]: C.DIRT });
}
export function store949(k: Kit) {
  chainFence(k, [[-254.4, -384.8], [-243.4, -384.8]], { h: 1.85, gap: 3.6, gates: [[-247, -384.8]] }); const p = k.at(-252.6, -375, 0), S = p.draw;
  for (const [x, z, h, c] of [[0, -6.5, 0.9, 0x9a5a48], [0.1, -5, 0.6, 0x9a5a48], [1.8, -6.4, 0.9, 0xb3a78f], [0, -2, 0.8, 0x9a5a48], [0.1, 1.5, 0.5, 0xb3a78f], [0, 4.2, 0.95, 0x8a5042], [0.2, 6.2, 0.7, 0x8a5042]] as const) { const y = p.under(x, z); S.box(x, y + 0.08, z, 1.1, 0.14, 1.1, 0x9a7a54, M.BOARDS, 'b'); S.box(x, y + 0.15 + h / 2, z, 1, h, 1, c, M.BRICK, 'b'); p.block([[x - 0.55, z - 0.55], [x + 0.55, z - 0.55], [x + 0.55, z + 0.55], [x - 0.55, z + 0.55]], y - 0.2, y + 0.15 + h); }
  { const y = p.under(7.7, -2); S.box(7.7, y + 1.3, -2, 2.4, 2.6, 6, 0x7a4a3c, M.CORRUGATED, 'b'); p.block([[6.5, -5], [8.9, -5], [8.9, 1], [6.5, 1]], y - 0.2, y + 2.6); }
}
