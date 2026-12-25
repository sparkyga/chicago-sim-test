import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { hood, rim, seesaw, sheets, springs, swing, TURF } from './parks-kit';
import { railing, write, type Kit, type Place } from '../exteriors/kit';
import { stage } from '../exteriors/roofs';

/** Dorothy's Playground in Oz Park, renewed in 2024, after a photo: a small castle of brown boards with pointed red roofs, a red slide that winds down from the
 *  highest tower, a slope to climb, bridges, swings and a seesaw on green turf, inside a low fence with gates. */
const WOOD = 0xa58a6e, DARK = 0x86705a, RED = 0xcf2f3c, STEEL = 0x9aa0a2;
export const LOT: [number, number][] = [[382.8, -188.9], [382.8, -163.3], [360.3, -163.3], [360.3, -170.2], [345, -170.2], [333.6, -178], [333.6, -193], [352, -193], [360, -188.9]];

/** Tower with a deck at `h`, four posts, sides of upright boards where `rails` has a letter: n, e, s, w. */
function tower(p: Place, x: number, z: number, h: number, top: number, rails: string, a = 1.15) {
  const S = p.draw; for (const i of [1, -1]) for (const j of [1, -1]) { S.box(x + i * a, top / 2, z + j * a, 0.17, top, 0.17, WOOD, 0, 'tb'); p.post(x + i * a, z + j * a, 0.1, 0, top); }
  p.floor(x - a, z - a, x + a, z + a, h, DARK, M.BOARDS, 0.16, C.DECK); stage(S, x, z, top, top + a * 2.1, (a + 0.32) * Math.SQRT2, 0.03, 4, RED, 0, { turn: Math.PI / 4 }); S.ball(x, top + a * 2.1 + 0.05, z, 0.09, 0.09, 0.09, 6, RED); for (const i of [1, -1]) { S.box(x + i * a, top - 0.08, z, 0.12, 0.2, a * 2, WOOD); S.box(x, top - 0.08, z + i * a, a * 2, 0.2, 0.12, WOOD); }
  if (rails.includes('n')) boards(p, x - a, z - a, x + a, z - a, h); if (rails.includes('s')) boards(p, x - a, z + a, x + a, z + a, h); if (rails.includes('e')) boards(p, x + a, z - a, x + a, z + a, h); if (rails.includes('w')) boards(p, x - a, z - a, x - a, z + a, h);
}
/** Side of upright boards. */
function boards(p: Place, ax: number, az: number, bx: number, bz: number, y: number, h = 0.95) {
  const l = Math.hypot(bx - ax, bz - az), n = Math.max(3, Math.round(l / 0.26)), S = p.draw, along = Math.abs(bx - ax) > Math.abs(bz - az);
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; S.box(ax + (bx - ax) * f, y + h / 2, az + (bz - az) * f, along ? 0.17 : 0.05, h, along ? 0.05 : 0.17, i % 2 ? WOOD : 0xb29678, 0, 'b'); }
  S.box((ax + bx) / 2, y + h + 0.03, (az + bz) / 2, along ? l : 0.12, 0.08, along ? 0.12 : l, DARK); p.fence(ax, az, bx, bz, y - 0.1, y + h);
}
/** The towers and all that hangs together with them. They stand askew, between the beds with old trees. */
function castle(p: Place) {
  const S = p.draw;
  tower(p, 0, 0, 2.3, 5.1, 's'); tower(p, -6.6, 0.6, 1.5, 4.1, 'nw'); tower(p, -0.4, 6.4, 1.5, 4, 'es'); tower(p, 6.2, 1, 1.5, 3.9, 'ns');
  // Bridges between them, each with a rail on both sides; decks half a metre higher are one step.
  p.floor(-5.45, -0.2, -1.15, 1.2, 1.9, DARK, M.PLANKS, 0.14, C.DECK); boards(p, -5.45, -0.2, -1.15, -0.2, 1.9); boards(p, -5.45, 1.2, -1.15, 1.2, 1.9);
  p.floor(1.15, 0.2, 5.05, 1.6, 1.9, DARK, M.PLANKS, 0.14, C.DECK); boards(p, 1.15, 0.2, 5.05, 0.2, 1.9); boards(p, 1.15, 1.6, 5.05, 1.6, 1.9);
  // Ways up: stairs in the west and the south, a slope with grips in the east.
  p.stairs(-6.6, 0, 4.2, -6.6, 1.5, 1.75, 1.5, WOOD, 0, C.DECK); p.stairs(-3.6, 0, 6.4, -1.55, 1.5, 6.4, 1.5, WOOD, 0, C.DECK); boards(p, -1.55, 7.55, 0.75, 7.55, 1.5);
  S.quad([9.9, 0, 1.95], [9.9, 0, 0.05], [7.35, 1.5, 0.05], [7.35, 1.5, 1.95], WOOD, M.PLANKS, true); { const [a, b] = [p.world(9.9, 0, 1), p.world(7.35, 1.5, 1)]; p.floors.ramp(a[0], a[1], a[2], b[0], b[1], b[2], 1.9, 0.2, C.DECK, 6); } for (let i = 0; i < 12; i++) { const f = 0.1 + ((i * 0.37) % 0.85); S.ball(9.9 - 2.55 * f, 1.5 * f + 0.07, 0.3 + ((i * 0.61) % 1) * 1.45, 0.09, 0.07, 0.09, 5, i % 2 ? RED : 0xe8b23c); }
  // Slide: once and a half round a post, down to the turf in the north.
  { const pts: number[][] = [], n = 22; for (let i = 0; i <= n; i++) { const f = i / n, a = Math.PI * 0.5 - f * Math.PI * 3; pts.push([Math.cos(a) * 1.05 + 0, 2.35 - f * 2.02, -3.35 + Math.sin(a) * 1.15]); } pts.unshift([0, 2.42, -1.2]); pts.push([-1.05, 0.28, -4.6]); S.tube(pts, pts.map(() => 0.42), 9, RED, M.GLOSS, false); p.column(0, -3.35, 0, 3.1, 0.1, STEEL, 0, 8); for (let i = 0; i < 4; i++) p.post(Math.cos(i * 1.57) * 1.05, -3.35 + Math.sin(i * 1.57) * 1.1, 0.3, 0, 1.1); }
}
export function playground(k: Kit) {
  let p = k.at(353.6, -179.2, 0.78); const S = p.draw; castle(p); p = k.at(363, -178, 0);
  // Benches.
  for (const [x, z, a] of [[12.4, -6, Math.PI], [12.4, 6.5, Math.PI], [-25.5, 2.8, Math.PI / 2]]) { p.frame(x, 0, z, a); for (const e of [0.95, -0.95]) S.box(0, 0.22, e, 0.4, 0.44, 0.1, 0x2c3a30); for (const u of [-0.14, 0, 0.14]) S.box(u, 0.46, 0, 0.12, 0.05, 2.1, 0x7a5a3c); for (const v of [0.66, 0.82]) S.box(-0.24, v, 0, 0.05, 0.12, 2.1, 0x7a5a3c); p.seat(2.1); p.frame(); }
  // Low fence, with gates to the walk on Webster Avenue, to the path in the south and at the west end.
  const q = ([x, z]: number[]): [number, number] => { const [u, , v] = p.local(x, 0, z); return [u, v]; };
  railing(p, [[374, -188.7], [382.6, -188.7], [382.6, -163.5], [376.5, -163.5]].map(q), 1); railing(p, [[372.5, -163.5], [360.5, -163.5], [360.5, -170], [345.6, -170], [341.6, -172.9]].map(q), 1); railing(p, [[338, -175.4], [333.8, -178.2], [333.8, -190.4], [336, -192.6], [349.8, -192.6], [356, -189], [370.5, -188.7]].map(q), 1);
  board(p, ...q([376.2, -189.8]), Math.PI / 2, "Dorothy's Playground", 'Oz Park');
  // Swings at the west end, a seesaw, frames of timber round the beds.
  swing(k, 338.6, -186.4, 0, 4, RED, 2); seesaw(k.at(348, -173.6), 0, 0, 0.2, RED); for (const R of BEDS) rim(k, R, { w: 0.3, up: 0.16, color: WOOD }); { const o = k.at(375.4, -177.6); o.column(0, 0, o.under(0, 0), o.under(0, 0) + 2.5, 0.09, STEEL); hood(o, 0, 0, o.under(0, 0) + 2.3, 1.7, RED, 0.6); } springs(k, [[372, -183, 0.4, RED], [369.6, -173.4, 1.7, 0xe8b23c]]);
}
/** Sign of the parks: green, two posts, white letters. */
function board(p: Place, x: number, z: number, a: number, t: string, s: string, w = 2.5) {
  const y = p.under(x, z); p.frame(x, y, z, a); for (const e of [1, -1]) p.draw.box(0, 0.8, e * (w / 2 + 0.08), 0.13, 1.9, 0.13, 0x4a3a2c); p.draw.box(0, 1.12, 0, 0.1, 0.95, w, 0x24523c); for (const f of [0, Math.PI]) p.board(w - 0.08, 0.86, (c, W, H) => { c.fillStyle = '#24523c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9dfc4'; c.lineWidth = H * 0.03; c.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H * 0.88); write(c, t, W / 2, H * 0.4, W * 0.86, H * 0.34, '#f4ecd4', { weight: 700 }); write(c, s, W / 2, H * 0.74, W * 0.7, H * 0.16, '#e0b64a', { weight: 700 }); }, f ? -0.07 : 0.07, 1.12, 0, { on: true, a: f, key: `pk${t}`, px: 64 }); p.bump(-0.08, 0.08, -w / 2 - 0.14, w / 2 + 0.14, 0, 1.7); p.frame();
}
/** Names of the parks where one comes in, and the beds of the Emerald Garden with their yellow path of slabs. */
export function signs(k: Kit) {
  const p = k.at(440, -140, 0);
  const at = (x: number, z: number, a: number, t: string, s: string, w?: number) => { const [u, , v] = p.local(x, 0, z); board(p, u, v, a, t, s, w); };
  at(481, -196.6, Math.PI / 2, 'Oz Park', 'Chicago Park District', 3); at(405, -190.6, Math.PI / 2, 'Emerald Garden', 'Oz Park'); at(508.4, -70, 0, 'Oz Park', 'Chicago Park District', 3); at(316, -193.6, Math.PI / 2, 'Oz Park', 'Chicago Park District', 3);
}
/** Beds with old trees that the turf goes around. */
const BEDS: [number, number][][] = [[[345.4, -181.2], [346.6, -182.8], [348.8, -182.8], [349.8, -181.2], [348.8, -179.6], [346.6, -179.6]], [[364, -181.6], [366, -181.8], [369, -180], [368.8, -177.4], [366.8, -175.4], [364, -178]], [[351, -191.8], [356, -185.8], [361, -185.6], [361, -188.8], [356, -189.2]]];
export function ground(g: Game) { sheets(g, LOT, C.LAWN, [[TURF, [[334, -190.2], [336, -192.4], [349.8, -192.4], [356, -188.8], [382.4, -188.4], [382.4, -163.8], [361, -163.8], [361, -170.4], [345.6, -170.4], [334, -178.4]]], ...BEDS.map((R): [number, [number, number][], number] => [C.DIRT, R, C.DIRT])]); }
