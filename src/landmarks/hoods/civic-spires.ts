import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { cornice } from '../exteriors/facade';
import { type Kit, type Place } from '../exteriors/kit';
import { bar, cross, pitched, square, walls, type XZ } from '../exteriors/roofs';
import { tier } from '../exteriors/masonry';
import { light } from '../exteriors/windows';
import { clocks } from '../exteriors/clock';
import { Standins } from '../exteriors/standins';

const Q = Math.PI / 2, CUT = M.CONCRETE, SH = M.SHINGLE, HEWN = M.HEWN, B = M.BRICK;
const rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Block with walls all round, and as a solid when there is a place for it. */
const block = (S: Shape, p: Place | null, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c: number, code: number) => { walls(S, rect(x0, x1, z0, z1), y0, y1, c, code); p?.block(rect(x0, x1, z0, z1), y0, y1); };
/** Window with a round head, dark glass by day. */
const lancet = (S: Shape, x: number, y: number, z: number, w: number, h: number, o: { trim?: number; glass?: number } = {}) => light(S, x, y, z, w, h, { trim: o.trim, plain: o.glass ?? 0x4a5a63 });
const lid = (S: Shape, x0: number, x1: number, z0: number, z1: number, y: number, c: number) => S.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, CUT);

// ------------------------------------------------ St. John Cantius ----
const CA = { x: -280.6, y: 4.2, z: 2572.2, a: Math.PI }, GRAY = 0xbab5a8, PALE = 0xcdc7b8, SLATE = 0x454b47, COPPER = 0x86a898, DARK = 0x3b3f3d, GOLD = 0xd0a840;
/** What one sees from anywhere: nave, transept and round end under steep dark roofs, the clock tower with its dome at the southern corner, the stump of its brother at the other. +x is west, out of the front, +z north. */
function cantiusBody(S: Shape, p: Place | null) {
  block(S, p, -34, -3, -13, 13, -0.8, 15.5, GRAY, HEWN); pitched(S, [-3, 0], [-49, 0], 13, 15.5, 25.4, SLATE, SH, { wall: GRAY, wallCode: HEWN, over: 0.3 }); p?.slopes([-3, 0], [-49, 0], 13, 15.5, 25.4);
  block(S, p, -42, -28, -16.4, 16.4, -0.8, 15.5, GRAY, HEWN); pitched(S, [-35, -16.4], [-35, 16.4], 7, 15.5, 25.3, SLATE, SH, { wall: GRAY, wallCode: HEWN, over: 0.3 }); p?.slopes([-35, -16.4], [-35, 16.4], 7, 15.5, 25.3);
  block(S, p, -49, -42, -13, 13, -0.8, 15.5, GRAY, HEWN); { const r = 9.5, n = 8, at = (i: number, y: number, k = 1) => { const a = Q + (i / n) * Math.PI; return [-49 + Math.cos(a) * r * k, y, Math.sin(a) * r * k]; }; for (let i = 0; i < n; i++) { S.quad(at(i + 1, -0.8), at(i, -0.8), at(i, 14), at(i + 1, 14), GRAY, HEWN); S.quad(at(i + 1, 14, 1.04), at(i, 14, 1.04), [-49, 23.8, 0], [-49, 23.8, 0], SLATE, SH, true); } p?.block(rect(-56.5, -49, -6.5, 6.5), -0.8, 14); }
  for (const s of [1, -1]) { const z0 = s > 0 ? 9.6 : -16.2, z1 = s > 0 ? 16.2 : -9.6; block(S, p, -57, -49, z0, z1, -0.8, 7, 0x8f5d4b, B); pitched(S, [-49, (z0 + z1) / 2], [-57, (z0 + z1) / 2], 3.3, 7, 10, SLATE, SH, { hipB: 3 }); }
  // The front before the nave with its gable.
  block(S, p, -3.2, 0, -9.1, 9.1, -0.8, 21, PALE, CUT); pitched(S, [0.1, 0], [-3.4, 0], 9.4, 21.9, 27.2, COPPER, 0, { wall: PALE, wallCode: CUT, over: 0.25 }); S.box(-1.55, 21.45, 0, 3.5, 0.95, 18.9, PALE, CUT, 'b');
  // The stump, eight-sided at its top.
  block(S, p, -11, -3, 8.2, 16.2, -0.8, 18.5, GRAY, HEWN); tier(S, -7, 12.2, 18.5, 23.2, 4.1, 4.0, 8, 0xa9b1a3, HEWN, { turn: Math.PI / 8 }); tier(S, -7, 12.2, 23.2, 24, 4.4, 4.4, 8, COPPER, 0, { turn: Math.PI / 8, cap: true, foot: true }); lid(S, -11, -3, 8.2, 16.2, 18.5, 0x8f938a);
  // The clock tower.
  const x = -7.4, z = -11.7, r = 4.2; block(S, p, x - r, x + r, z - r, z + r, -0.8, 23.4, GRAY, HEWN); block(S, p, x - r + 0.3, x + r - 0.3, z - r + 0.3, z + r - 0.3, 23.4, 32.6, PALE, CUT); S.box(x, 23.5, z, r * 2 + 0.3, 0.5, r * 2 + 0.3, PALE, CUT); S.box(x, 32.9, z, r * 2 + 0.9, 0.7, r * 2 + 0.9, PALE, CUT); S.box(x, 33.35, z, r * 2 + 1.3, 0.3, r * 2 + 1.3, COPPER, 0);
  tier(S, x, z, 33.4, 37, 4.45, 4.25, 8, DARK, 0, { turn: Math.PI / 8 }); tier(S, x, z, 36.9, 37.3, 4.7, 4.7, 8, COPPER, 0, { turn: Math.PI / 8, cap: true, foot: true });
  /* broad faces: narrow ones are left out at this distance */ for (const [r0, y0, r1, y1] of [[4.0, 37.2, 4.1, 39], [4.1, 39, 2.7, 41.2], [2.7, 41.2, 1.7, 41.9]]) tier(S, x, z, y0, y1, r0, r1, 8, DARK, 0, { turn: Math.PI / 8, cap: true }); tier(S, x, z, 41.8, 42.2, 1.5, 1.5, 8, DARK, 0, { cap: true, foot: true }); tier(S, x, z, 42.1, 44, 1.05, 1.05, 4, 0x23272a); tier(S, x, z, 43.9, 44.2, 1.3, 1.3, 8, DARK, 0, { cap: true, foot: true }); tier(S, x, z, 44.2, 45.3, 1.05, 0.1, 8, DARK);
  p?.block(rect(x - 3, x + 3, z - 3, z + 3), 32.6, 41.5);
}
/** St. John Cantius, 825 N Carpenter Street, by Adolphus Druiding, 1898, after two photos and the county's pictures from the air. */
function cantius(k: Kit) {
  const p = k.at(CA.x, CA.z, CA.a, CA.y), S = p.draw; cantiusBody(S, p); const x = -7.4, z = -11.7, r = 4.2;
  // Three arches with doors over a broad flight of steps, then pilasters round the great windows.
  p.frame(0, 0, 0); for (const u of [4.5, 0, -4.5]) { S.box(0.12, 3.7, u, 0.24, 7.6, 3.9, GRAY, HEWN, 'k'); lancet(S, 0.25, 2.0, u, 2.7, 5.3, { trim: PALE, glass: 0x3c464a }); S.box(0.33, 3.6, u, 0.1, 3.2, 2.6, 0x7a3422, 0, 'kb'); S.box(0.39, 3.6, u, 0.04, 3.2, 0.07, 0x4a1f15, 0, 'k'); }
  S.box(0.2, 9.0, 0, 0.5, 0.5, 18.6, PALE, CUT, 'k'); for (const u of [8.2, 6.4, 3.0, -3.0, -6.4, -8.2]) { S.box(0.2, 14.8, u, 0.4, 11.1, 0.95, PALE, CUT, 'kb'); S.box(0.26, 20.1, u, 0.56, 0.6, 1.2, 0xd8d2c2, CUT, 'k'); } lancet(S, 0.04, 10.6, 0, 3.0, 8.4, { trim: PALE }); for (const s of [1, -1]) { lancet(S, 0.04, 10.4, s * 4.7, 1.7, 5.6, { trim: PALE }); S.disc(0.05, 18.0, s * 4.7, 1.05, 14, PALE, CUT); S.disc(0.08, 18.0, s * 4.7, 0.78, 14, 0x3d4650, M.GLASS); }
  for (const s of [1, -1]) bar(S, [0.3, 21.95, s * 9.7], [0.3, 27.35, 0], 0.42, COPPER); S.box(0.35, 21.95, 0, 0.7, 0.24, 19.6, COPPER, 0, 'k'); S.disc(0.16, 23.9, 0, 1.15, 12, 0xd8d2c2, CUT); S.box(-0.9, 27.7, 0, 1.1, 1.0, 1.1, 0x6f7672, 0, 'b'); cross(S, -0.9, 0, 28.2, 2.0, GOLD, M.METAL, Q);
  p.stairs(9.2, 0.1, 0, 1.6, 2.0, 0, 17.5, 0xa9a598, CUT); p.floor(0.2, -8.8, 1.65, 8.8, 2.0, 0xa9a598, CUT, 2); for (const s of [1, -1]) { S.box(4.6, 0.8, s * 9.3, 8.4, 3, 1.0, GRAY, HEWN, 'b'); p.block(rect(0.4, 8.8, s * 9.3 - 0.5, s * 9.3 + 0.5), -0.8, 2.3); }
  // The towers: narrow windows, louvers over them, the clock on four sides.
  const faces: { x: number; y: number; z: number; a: number; r: number }[] = []; for (let i = 0; i < 4; i++) {
    const a = i * Q, c = Math.cos(a), s = Math.sin(a), R = r - 0.3; p.frame(x + c * r, 0, z - s * r, a); for (const y of [10.6, 17]) lancet(S, 0.04, y, 0, 0.8, 2.5, { trim: PALE }); S.box(0.1, 9.0, 0, 0.3, 0.45, r * 2 + 0.4, PALE, CUT, 'k'); if (!i) { S.disc(0.06, 6.6, 0, 0.75, 12, PALE, CUT); S.disc(0.09, 6.6, 0, 0.55, 12, 0x3d4650, M.GLASS); }
    p.frame(x + c * R, 0, z - s * R, a); lancet(S, 0.04, 25.2, 0, 2.2, 5.4, { trim: PALE, glass: 0x6a5a48 }); for (const u of [3.3, 2.2, -2.2, -3.3]) S.box(0.14, 28.2, u, 0.28, 8.8, 0.7, PALE, CUT, 'kb');
    p.frame(x + c * 4.05, 0, z - s * 4.05, a); S.disc(0.12, 35.2, 0, 1.45, 18, COPPER); p.board(2.5, 2.5, (g, w) => { g.clearRect(0, 0, w, w); g.fillStyle = '#1d2022'; g.beginPath(); g.arc(w / 2, w / 2, w * 0.49, 0, 7); g.fill(); g.strokeStyle = '#d9b45a'; g.lineWidth = w * 0.05; for (let n = 0; n < 12; n++) { const t = (n / 12) * Math.PI * 2; g.beginPath(); g.moveTo(w / 2 + Math.cos(t) * w * 0.32, w / 2 + Math.sin(t) * w * 0.32); g.lineTo(w / 2 + Math.cos(t) * w * 0.43, w / 2 + Math.sin(t) * w * 0.43); g.stroke(); } }, 0.16, 35.2, 0, { on: true, cut: true, px: 60, key: 'cantiusclock' }); const [X, Y, Z] = p.world(x + c * 4.23, 35.2, z - s * 4.23); faces.push({ x: X, y: Y, z: Z, a: CA.a + a, r: 1.15 });
    if (i % 2 === 0) { p.frame(-7 + c * 4, 0, 12.2, a); for (const y of [10.6, 15]) lancet(S, 0.04, y, 0, 0.75, 2.2, { trim: PALE }); S.box(0.1, 9.0, 0, 0.3, 0.45, 8.3, PALE, CUT, 'k'); if (!i) { S.disc(0.06, 6.6, 0, 0.7, 12, PALE, CUT); S.disc(0.09, 6.6, 0, 0.5, 12, 0x3d4650, M.GLASS); } }
  }
  clocks(k, faces, 0xd9b45a); p.frame(); cross(S, x, z, 45.2, 2.2, GOLD, M.METAL, Q);
  // The sides: tall windows in the nave, a round one in the transept.
  for (const s of [1, -1]) { const a = s > 0 ? -Q : Q; p.frame(-19.5, 0, s * 13, a); for (const u of [-6, -2, 2, 6]) lancet(S, 0.04, 5.2, u, 1.8, 7.6, { trim: PALE }); cornice(S, 0, 15.3, 0, 17, 0.4, 0.5, PALE); p.frame(-35, 0, s * 16.4, a); S.disc(0.06, 16.2, 0, 2.3, 18, PALE, CUT); S.disc(0.1, 16.2, 0, 1.85, 18, 0x3d4650, M.GLASS); for (const u of [-3.6, 0, 3.6]) lancet(S, 0.04, 4.6, u, 1.5, 7, { trim: PALE }); for (const e of [1, -1]) bar(S, [0.3, 15.5, e * 7.2], [0.3, 25.4, 0], 0.4, COPPER); } p.frame();
}

// ------------------------------------------------ St. Boniface ----
const BO = { x: -1013.3, y: 5.2, z: 2435.6, a: -Q }, RED = 0x99543f, WHITE = 0xcbc6ba, ROOF = 0x4d413b, STONE = 0xd2c8b2;
/** Four towers, two at the front and two along Noble Street: x, z, half its width, end of its walls, tip of its roof. */
const TOWERS = [[-3.6, 7.2, 3.5, 31.2, 39], [-3.2, -7.9, 3.0, 25.4, 31.6], [-23, 8.0, 2.8, 20.8, 26], [-38.4, 8.0, 2.8, 17.6, 22.4]] as const;
/** What one sees from anywhere. +x is south, out of the front, +z west. The side to the yard is painted white. */
function bonifaceBody(S: Shape, p: Place | null) {
  const nave = (z0: number, z1: number, y0: number, y1: number, x0 = -41, x1 = 0) => { const r = rect(x0, x1, z0, z1); for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4]; S.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], i === 3 ? WHITE : RED, B); } p?.block(r, y0, y1); };
  nave(-5.9, 5.9, -0.8, 17.4); pitched(S, [0, 0], [-41, 0], 5.9, 17.4, 25.2, ROOF, SH, { wall: RED, wallCode: B, over: 0.3 }); p?.slopes([0, 0], [-41, 0], 5.9, 17.4, 25.2);
  nave(-11.2, -5.9, -0.8, 8.6, -41, -1); nave(5.9, 10.3, -0.8, 8.6, -41, -1); S.quad([-41, 8.6, 10.6], [-1, 8.6, 10.6], [-1, 12.2, 5.9], [-41, 12.2, 5.9], ROOF, SH, true); lid(S, -41, -1, -11.2, -5.9, 8.6, 0xc9c4b8);
  nave(-10.4, 10.3, -0.8, 17, -35.4, -26); pitched(S, [-30.7, 10.3], [-30.7, -10.4], 4.7, 17, 24.6, ROOF, SH, { wall: RED, wallCode: B, over: 0.3 }); S.quad([-26, 17, -10.45], [-35.4, 17, -10.45], [-30.7, 24.6, -10.45], [-30.7, 24.6, -10.45], WHITE, B); p?.slopes([-30.7, 10.3], [-30.7, -10.4], 4.7, 17, 24.6);
  { const n = 5, r = 5.9, at = (i: number, y: number, k = 1) => { const a = Q + (i / n) * Math.PI; return [-41 + Math.cos(a) * r * 1.35 * k, y, Math.sin(a) * r * k]; }; for (let i = 0; i < n; i++) { S.quad(at(i + 1, -0.8), at(i, -0.8), at(i, 14), at(i + 1, 14), RED, B); S.quad(at(i + 1, 14, 1.05), at(i, 14, 1.05), [-41, 21, 0], [-41, 21, 0], ROOF, SH, true); } p?.block(rect(-47.5, -41, -4.2, 4.2), -0.8, 14); }
  for (const [x, z, r, h, t] of TOWERS) { block(S, p, x - r, x + r, z - r, z + r, -0.8, h, RED, B); S.box(x, h, z, r * 2 + 0.6, 0.5, r * 2 + 0.6, z < 0 ? 0x5f9079 : STONE, 0); square(S, x, z, h + 0.2, t, r + 0.5, 0.05, ROOF, SH); p?.post(x, z, r * 0.6, h, h + (t - h) * 0.5); }
}
/** St. Boniface at Noble and Chestnut Streets, by Henry Schlacks, 1904, flats since about 2023: after two photos of 2010 and 2016 and the county's pictures from the air of 2025. */
function boniface(k: Kit) {
  const p = k.at(BO.x, BO.z, BO.a, BO.y), S = p.draw; bonifaceBody(S, p);
  // The front between the towers: a rose window over a row of narrow ones, a porch of three arches.
  p.frame(0, 0, 0); S.disc(0.08, 17.2, 0, 2.7, 24, STONE, CUT); S.disc(0.12, 17.2, 0, 2.2, 24, 0x39444c, M.GLASS); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; S.beam([0.15, 17.2, 0], [0.15, 17.2 + Math.sin(a) * 2.2, Math.cos(a) * 2.2], 0.14, STONE); } S.disc(0.17, 17.2, 0, 0.6, 12, STONE, CUT); for (const s of [1, -1]) bar(S, [0.12, 17.2, s * 6.1], [0.12, 25.4, 0], 0.4, STONE, CUT); cross(S, 0, 0, 25.3, 1.7, 0x5f9079, 0, Q);
  for (const u of [-2.0, -1, 0, 1, 2.0]) lancet(S, 0.04, 9.6, u, 0.62, 4.1, { trim: STONE }); S.box(0.1, 9.2, 0, 0.3, 0.3, 7, STONE, CUT, 'k');
  for (const u of [2.7, 0, -2.7]) { lancet(S, 1.42, 1.1, u, 1.9, 4.9, { trim: STONE, glass: 0x2a2623 }); S.box(1.5, 2.5, u, 0.08, 2.8, 1.6, 0x4a3024, 0, 'kb'); } S.box(0.7, 3.4, 0, 1.4, 8.4, 8.2, STONE, CUT, 'kb'); S.box(0.75, 7.7, 0, 1.7, 0.3, 8.5, STONE, CUT); p.block(rect(0, 1.4, -4.1, 4.1), -0.8, 7.6); p.stairs(3.6, 0, 0, 1.5, 1.05, 0, 8.6, 0xb9b1a0, CUT);
  for (const [n, [x, z, r, h]] of TOWERS.entries()) for (let i = 0; i < 4; i++) {
    const a = i * Q; if (n > 1 && i !== 3 && i !== 0 && i !== 2) continue; p.frame(x + Math.cos(a) * r, 0, z - Math.sin(a) * r, a); const b = r > 3.2 ? 3 : 2, w = (r * 1.25) / b, y = h - (r > 2.9 ? 5 : 3.6);
    for (let j = 0; j < b; j++) lancet(S, 0.04, y, (j - (b - 1) / 2) * (w + 0.35), w, h - y - 1.0, { trim: STONE, glass: 0x2b2825 }); S.box(0.1, y - 0.35, 0, 0.3, 0.3, r * 2 + 0.3, STONE, CUT, 'k');
    if (n < 2) { for (const v of [6.4, 11.6]) lancet(S, 0.04, v, 0, 0.9, 2.3, { trim: STONE }); if (!n) { S.disc(0.06, 22.6, 0, 1.5, 18, STONE, CUT); S.disc(0.1, 22.6, 0, 1.15, 18, 0xe6e1d3); } S.box(0.08, 4.6, 0, 0.2, 0.3, r * 2 + 0.2, STONE, CUT, 'k'); } else if (i === 3) lancet(S, 0.04, 9.5, 0, 0.8, 2.2, { trim: STONE });
  }
  // Along Noble Street, and the white side toward the new flats.
  p.frame(-13, 0, 10.3, -Q); for (const u of [-5.6, -2.8, 0, 2.8, 5.6]) lancet(S, 0.04, 2.8, u, 1.1, 3.6, { trim: STONE }); p.frame(-13, 0, 5.9, -Q); for (const u of [-5.6, -2.8, 0, 2.8, 5.6]) lancet(S, 0.04, 12.9, u, 1.2, 3.5, { trim: STONE });
  for (const [s, a] of [[10.3, -Q], [-10.4, Q]] as const) { p.frame(-30.7, 0, s, a); S.disc(0.08, 15.6, 0, 2.1, 20, STONE, CUT); S.disc(0.12, 15.6, 0, 1.7, 20, 0x39444c, M.GLASS); for (const u of [-2.6, 0, 2.6]) lancet(S, 0.04, 5.4, u, 1.1, 5.4, { trim: STONE }); }
  p.frame(-13, 0, -11.2, Q); for (const u of [-7, -4.2, -1.4, 1.4, 4.2, 7]) lancet(S, 0.04, 2.8, u, 1.1, 3.6, { trim: STONE }); p.frame(-13, 0, -5.9, Q); for (const u of [-5.6, -2.8, 0, 2.8, 5.6]) lancet(S, 0.04, 12.9, u, 1.2, 3.5, { trim: STONE }); p.frame();
}

/** Two churches past the southern edge whose towers one sees over the roofs. */
export function civicSpires(g: Game) {
  const S = new Shape(), far = new Standins(g, S), bare = { buildings: true, doors: true, cars: false };
  const put = (o: typeof CA, body: (S: Shape, p: null) => void) => (T: Shape) => { T.at(o.x, o.y, o.z, o.a); body(T, null); T.at(0, 0, 0, 0); };
  g.world.clearing([[-281, 2555], [-222, 2555], [-222, 2590], [-281, 2590]], { ...bare, trees: false, furniture: false }); g.world.clearing([[-292, 2562], [-280, 2562], [-280, 2582], [-292, 2582]], { cars: false }); far.add('civ-cantius', -255, 2572, [-251, 2572.5, 17, 2, 9], put(CA, cantiusBody), cantius);
  g.world.clearing([[-1024.6, 2386], [-1001.2, 2386], [-1001.2, 2437], [-1024.6, 2437]], { ...bare, trees: false, furniture: false }); far.add('civ-boniface', -1013, 2413, [-1013, 2413, 12, 2, 9], put(BO, bonifaceBody), boniface);
  const m = far.mesh(); m.name = 'spires:civic'; g.stage.scene.add(m);
}
