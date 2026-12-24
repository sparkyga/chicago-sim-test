import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { fill } from '../exteriors/arches';
import { group, type Kit, type Place } from '../exteriors/kit';
import { pitched, stage, type XZ } from '../exteriors/roofs';
import { course, mass, Q, sashes, sheet } from './northcenter-parts';

/** The middle of Roscoe Village, Damen and Roscoe, and a tavern two streets on, after photos: wooden houses with taverns below, and two corners with pointed turrets. Drawn whole; the taverns carry no names. */
const H = M.BOARDS, ROOF = M.SHINGLE, T8 = Math.PI / 8, slate = 0x7b706a, white = 0xeceae2;
/** Turret on a corner: from `y0` to `y1`, eight sides, a sash in each of the five that look at the street, and a tall cone. */
function turret(p: Place, y0: number, y1: number, r: number, wall: number, trim: number, cone: number, roof = slate) {
  const D = p.draw, x = r * Math.cos(T8); stage(D, 0, 0, y0, y1, r, r, 8, wall, H, { turn: T8 }); stage(D, 0, 0, y0 - 0.25, y0 + 0.2, r * 0.96, r * 1.08, 8, trim, 0, { turn: T8, cap: true }); stage(D, 0, 0, y1 - 0.3, y1 + 0.1, r * 1.04, r * 1.16, 8, trim, 0, { turn: T8, cap: true }); stage(D, 0, 0, y1 + 0.1, y1 + cone, r * 1.2, 0.04, 8, roof, ROOF, { turn: T8 }); D.beam([0, y1 + cone - 0.2, 0], [0, y1 + cone + 0.9, 0], 0.06, 0x2a2d30);
  const n = Math.max(1, Math.round((y1 - y0) / 3.1)), h = (y1 - y0) / n; for (const i of [-2, -1, 0, 1, 2]) { const S = p.frame(0, 0, 0, (i * Math.PI) / 4).draw; for (let f = 0; f < n; f++) sashes(S, y0 + h * f + 0.75, 0, Math.min(0.85, r * 0.5), 1.6, 1, white, i + f * 3 + r, x + 0.02); } p.frame();
}
/** Ground floor of a tavern: dark boards, panes between posts, a sign band without a name. */
function tavern(S: Shape, l: number, h: number, wall: number, band: number, seed: number) {
  sheet(S, 0.04, -0.5, h, -l / 2, l / 2, wall, H); S.box(0.12, h - 0.35, 0, 0.24, 0.6, l + 0.2, band, 0, 'k'); const n = Math.max(1, Math.round(l / 3)), c = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + c * (j + 0.5), door = (j + seed) % 4 === 1; if (door) { S.box(0.07, 1.2, z, 0.08, 2.4, 1.2, 0x2a2623, 0, 'k'); sheet(S, 0.13, 0.9, 2.1, z - 0.36, z + 0.36, 0x3b4a50, M.WINDOW); } else sashes(S, 0.85, z, Math.min(2, c - 0.7), 1.5, 2, 0x2a2623, seed + j, 0.06); }
}
const upstairs = (S: Shape, l: number, ys: number[], step: number, frame: number, seed: number) => { const n = Math.max(1, Math.round(l / step)), c = l / n; for (let j = 0; j < n; j++) for (const y of ys) sashes(S, y, -l / 2 + c * (j + 0.5), 0.95, 1.65, 1, frame, seed + j * 3 + y); };

/** North-west corner: pale boards, a gable toward Roscoe with timber in it, small dormers along Damen, wood below. */
function west(k: Kit) {
  const ring: XZ[] = [[-2376.9, -2629.23], [-2376.3, -2591.42], [-2369.54, -2591.15], [-2369.79, -2610.73], [-2368.27, -2610.72], [-2368.39, -2614.22], [-2369.77, -2614.08], [-2370.1, -2629.32]], wall = 0xd9dad5, wood = 0x9a6a42, green = 0x3f6b57;
  const { p } = mass(k, ring, 5.85, 7.1, wall, (S, l, i) => { S.box(0.06, 7, 0, 0.3, 0.24, l + 0.2, green, 0, 'k'); if (l < 1.8) return; if (i === 0) { upstairs(S, l, [4.4], 4.5, white, 2); return; } tavern(S, l, 3.7, wood, 0x6d4a30, i); upstairs(S, l, [4.4], i === 1 ? 2.8 : 3, 0x3f4a48, i * 5); }, { code: H, low: 0 });
  const a = p.local(-2372.95, 0, -2591.35), b = p.local(-2373.5, 0, -2629.2), A: XZ = [a[0], a[2]], Z: XZ = [b[0], b[2]]; pitched(p.draw, A, Z, 3.45, 7.05, 11.2, slate, ROOF, { wall, wallCode: H, over: 0.15 }); p.slopes(A, Z, 3.45, 7.05, 11.2);
  { const S = p.frame(A[0], 0, A[1], -Q).draw; sashes(S, 7.7, 0, 1.6, 1.4, 2, white, 4, 0.05); for (const s of [1, -1]) { S.beam([0.08, 7.1, s * 3.4], [0.08, 11.1, 0], 0.22, green); S.beam([0.08, 9.3, s * 1.5], [0.08, 7.2, s * 2.6], 0.14, green); } }
  for (const z of [-2597, -2602.5, -2608, -2618.5, -2624]) { const [u, , v] = p.local(-2370.6, 0, z), S = p.frame(u, 0, v, 0).draw; S.box(-0.9, 8.3, 0, 1.8, 1.5, 1.5, wall, H, 'b'); sashes(S, 7.75, 0, 0.9, 1.15, 1, white, z); S.box(-0.8, 9.12, 0, 2.2, 0.14, 1.8, slate, ROOF); }
  p.frame(); turret(k.at(-2369.9, -2591.6, -Math.PI / 4, 5.85), 3.9, 8.5, 1.75, wall, green, 5.2, 0x86746c);
}
/** The greystone next to it: a bay with slanted sides over two floors, and a stone crest in the middle of the roof. */
function greystone(k: Kit) {
  const p = k.wall(-2384.2, -2589.95, -2377.0, -2589.9, 5.91), st = 0xc9b999, dark = 0xa8987a, D = p.frame(0, 0, 0.9).draw, r = 1.75, x = r * Math.cos(T8);
  stage(D, 0, 0, 3.8, 11.1, r, r, 8, st, M.CONCRETE, { turn: T8 }); for (const [y, h, e] of [[3.6, 0.35, 0.1], [7.2, 0.25, 0.08], [10.8, 0.4, 0.18]]) stage(D, 0, 0, y, y + h, r + e, r + e, 8, dark, M.CONCRETE, { turn: T8, cap: true });
  const at = p.world(0, 0, 0.9), q = k.at(at[0], at[2], p.a, 5.91); for (const i of [-1, 0, 1]) { const S = q.frame(0, 0, 0, (i * Math.PI) / 4).draw; for (const y of [4.7, 8.1]) sashes(S, y, 0, 0.95, 1.9, 1, 0x3a3632, i + y, x + 0.02); } q.frame();
}
/** North-east corner: three floors of warm grey boards with a flat white cornice, black below, a turret on the corner and a smaller one at the far end of the Damen side. */
function east(k: Kit) {
  const ring: XZ[] = [[-2350.3, -2626.12], [-2349.6, -2589.9], [-2342.98, -2589.64], [-2343.61, -2626.22]], wall = 0xb8ada0, black = 0x24262a;
  mass(k, ring, 5.88, 11.0, wall, (S, l, i) => { S.box(0.2, 10.75, 0, 0.4, 0.5, l + 0.6, white, 0, 'k'); if (i === 3) return; if (i !== 2) tavern(S, l, 3.7, black, 0x17181b, i + 2); if (i !== 2) upstairs(S, l, [4.6, 7.9], i ? 2.6 : 3, white, i * 7); }, { code: H, low: 0.3 });
  turret(k.at(-2349.5, -2590, -Math.PI * 0.75, 5.88), 3.9, 11.6, 1.7, 0xcbbfa9, white, 4.4); turret(k.at(-2350.2, -2626, Math.PI, 5.88), 3.9, 11.3, 1.1, 0xcbbfa9, white, 2.6);
}
/** The gabled wooden house beside it, and the next one: shops below, a bay under the gable. */
function gables(k: Kit) {
  for (const [ring, y, h, wall, shop, seed] of [[[[-2343, -2625.91], [-2342.38, -2589.02], [-2335.21, -2589.12], [-2335.99, -2626.0]], 6.0, 6.6, 0xe6dcb4, 0x2b2d30, 1], [[[-2334.95, -2610.6], [-2334.6, -2589.4], [-2328.0, -2589.5], [-2328.3, -2610.6]], 5.98, 6.9, 0xe9e8e2, 0x9c3a2c, 2]] as [XZ[], number, number, number, number, number][]) {
    const { p } = mass(k, ring, y, h, wall, (S, l, i) => { if (i !== 1) return; tavern(S, l, 3.6, shop, shop, seed); if (seed === 1) { S.box(0.45, 5.0, 0.9, 0.9, 2.2, 2.6, wall, H, 'k'); sashes(S, 4.3, 0.9, 2.1, 1.5, 3, white, 3, 0.92); sashes(S, 4.3, -2.2, 0.9, 1.6, 1, white, 8); } else for (const z of [1.6, -1.6]) sashes(S, 4.2, z, 2.2, 1.7, 2, 0x33383b, z); course(S, 3.75, l, 0.16, 0.2, white); }, { code: H, low: 0 });
    const m = (a: XZ, b: XZ): XZ => { const [u, , v] = p.local((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); return [u, v]; }, A = m(ring[1], ring[2]), Z = m(ring[0], ring[3]); pitched(p.draw, A, Z, 3.6, h, h + 3.7, slate, ROOF, { wall, wallCode: H, over: 0.35 }); p.slopes(A, Z, 3.6, h, h + 3.7);
    const S = p.frame(A[0], 0, A[1], -Q).draw; sashes(S, h + 0.7, 0, 0.9, 1.3, 1, white, 5, 0.04); for (const s of [1, -1]) S.beam([0.34, h - 0.2, s * 3.95], [0.34, h + 3.75, 0], 0.2, white); p.frame();
  }
}
/** Tavern at Damen and Henderson: tan boards below, a skirt of wooden shingles, white boards over it, a brown roof along Damen Avenue with its gable toward Henderson Street, a flat part with a deck behind. */
function henderson(k: Kit) {
  const tan = 0xb9ad93, brown = 0x8d6f52, skirt = 0x6e6256; const front: XZ[] = [[-2347.9, -2500], [-2347.61, -2487.57], [-2339.99, -2487.65], [-2340.2, -2500]], back: XZ[] = [[-2348.04, -2509.51], [-2347.9, -2500], [-2340.2, -2500], [-2340.46, -2505.04], [-2341.95, -2509.61]];
  const { p } = mass(k, front, 5.89, 6.6, white, (S, l, i) => { if (i === 3) return; if (i < 2) { tavern(S, l, 3.2, tan, tan, i + 3); S.quad([0.04, 4.15, l / 2], [0.04, 4.15, -l / 2], [0.7, 3.15, -l / 2 - 0.3], [0.7, 3.15, l / 2 + 0.3], skirt, ROOF, true); } upstairs(S, l, [4.6], 5, 0x33383b, i); }, { code: H, low: 0 });
  const m = (a: XZ, b: XZ): XZ => { const [u, , v] = p.local((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); return [u, v]; }, A = m(front[1], front[2]), Z = m(front[0], front[3]); pitched(p.draw, A, Z, 3.85, 6.6, 9.9, brown, ROOF, { wall: white, wallCode: H, over: 0.35 }); p.slopes(A, Z, 3.85, 6.6, 9.9); { const S = p.frame(A[0], 0, A[1], -Q).draw; fill(S, 0.05, 7.4, 0, 0.45, 0.8, 0x34424b, M.GLASS, 6); p.frame(); }
  const r = mass(k, back, 5.89, 3.6, tan, (S, l, i) => { if (i === 0) { tavern(S, l, 3.3, tan, tan, 6); } }, { code: H, low: 0.1 }); const w = r.p.draw; for (let i = 0; i < 2; i++) { const a = r.r[i ? 3 : 0], b = r.r[i ? 4 : 1]; for (const y of [3.7, 4.5]) w.beam([a[0], y, a[1]], [b[0], y, b[1]], 0.07, 0x54483c); }
}
export function roscoe(g: Game) {
  const drop = (ring: XZ[]) => g.world.clearing(ring, { cars: false, buildings: true, doors: true });
  drop([[-2378, -2630], [-2378, -2588], [-2365, -2588], [-2365, -2630]]); drop([[-2353, -2627], [-2353, -2587], [-2342.8, -2587], [-2342.8, -2627]]); drop([[-2342.8, -2627], [-2342.8, -2587], [-2335.1, -2587], [-2335.1, -2627]]); drop([[-2335, -2611], [-2335, -2587], [-2327.7, -2587], [-2327.7, -2611]]); drop([[-2351, -2510], [-2351, -2485], [-2339.8, -2485], [-2339.8, -2510]]);
  group(g, 'nc-roscoewest', -2372, -2606, 'chunk', west, greystone); group(g, 'nc-roscoeeast', -2346, -2604, 'chunk', east); group(g, 'nc-roscoegables', -2336, -2600, 'chunk', gables); group(g, 'nc-henderson', -2344, -2497, 'chunk', henderson);
}
