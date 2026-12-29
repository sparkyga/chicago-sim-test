import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { clearWall, SANS, write, box, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { bare, DARK, glass, loggia } from './bucktown-kit';

/** The large stores and storage houses between Fullerton, Western and the river, and some works beside the tracks: what one knows them by from a parking lot. Outlines and heights come from the survey,
 *  sizes and places of the signs from permits of the city where there are any, where doors and cars are from the photo from the air of 2025. Plain letters and our own colors, no trade marks.
 *  The walls themselves are in the book. */
const CUT = M.CONCRETE, PALE = 0xe6e3da;
type Stretch = readonly [number, number, number, number];
/** A wall of the map with its face away from a point inside the house. */
function face(k: Kit, [ax, az, bx, bz]: Stretch, [ix, iz]: XZ) { const s = (bz - az) * (ix - (ax + bx) / 2) - (bx - ax) * (iz - (az + bz) / 2) > 0; return s ? k.wall(ax, az, bx, bz) : k.wall(bx, bz, ax, az); }
const len = ([a, b, c, d]: Stretch) => Math.hypot(c - a, d - b), css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
/** Letters on a plate, or on the wall itself if the plate has its color. */
function name(p: Place, t: string, w: number, h: number, x: number, y: number, z: number, bg: number, ink: string, px = 40) { p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, css(bg)); const L = t.split('\n'); L.forEach((s, i) => write(c, s, W / 2, (H * (i + 0.5)) / L.length, W * 0.94, (H / L.length) * 0.8, ink, { font: SANS, weight: 800, lit: true })); }, x, y, z, { px, key: `bk:${t}` }); }

interface Store { z?: number; w: number; h: number; d?: number; c: number; sign?: number; ink?: string; name?: string; nw?: number; nh?: number; H: number; pier?: number; foot?: number; cap?: number; every?: number; doors?: number }
/** The front of a store: a block that stands out and rises over the edge of the roof, doors of glass under a canopy, the name over them; along the rest of the wall piers, a darker foot and a cap. */
function store(k: Kit, w: Stretch, inside: XZ, o: Store) {
  const p = face(k, w, inside), S = p.draw, l = len(w), { z = 0, d = 1.4, h, c, H, pier, foot = 0x8b8172, cap = 0x6b665d, every = 9, doors = 2 } = o, g = Math.min(o.w - 1.6, doors * 3.4 + 1.6);
  p.box(d / 2 - 0.1, h / 2 - 0.3, z, d + 0.2, h + 0.6, o.w, c); S.box(d / 2 - 0.1, h + 0.1, z, d + 0.5, 0.25, o.w + 0.3, cap); S.box(d + 0.02, 1.6, z, 0.06, 3.3, g + 0.4, DARK, 0, 'k'); glass(S, z, g, 0.08, 3, doors * 3, { x: d + 0.04, foot: 2.3 });
  S.box(d + 0.9, 3.5, z, 1.9, 0.2, g + 1.4, cap); for (const s of [1, -1]) S.beam([d + 1.7, 3.55, z + s * g * 0.45], [d, 4.6, z + s * g * 0.45], 0.06, DARK);
  if (o.name) name(p, o.name, o.nw ?? o.w * 0.8, o.nh ?? 1.5, d + 0.06, Math.min(h - 0.9, (3.9 + h) / 2), z, o.sign ?? c, o.ink ?? '#ffffff');
  const n = Math.max(1, Math.round(l / every)); for (let i = 0; i <= n; i++) { const u = -l / 2 + 0.4 + ((l - 0.8) * i) / n; if (Math.abs(u - z) > o.w / 2 + 0.5 && pier !== undefined) S.box(0.12, H / 2, u, 0.24, H, 0.7, pier, M.BRICK, 'kb'); }
  for (const [a, b] of [[-l / 2, z - o.w / 2], [z + o.w / 2, l / 2]]) if (b - a > 1) { S.box(0.08, 0.35, (a + b) / 2, 0.16, 1.1, b - a, foot, CUT, 'kb'); S.box(0.12, H + 0.02, (a + b) / 2, 0.34, 0.3, b - a, cap, 0, 'b'); }
  for (let i = 0; i < 4; i++) { const u = z + (i - 1.5) * 2.2, y = p.under(d + 2.6, u); S.cyl(d + 2.6, u, y - 0.1, y + 0.95, 0.09, 0.09, 6, 0xd9b52f); p.post(d + 2.6, u, 0.1, y, y + 0.95); }
  return p;
}
/** Doors that roll up, in a row, as every storage house has them. */
function rolls(p: Place, z0: number, z1: number, n: number, c: number, o: { w?: number; h?: number; y?: number } = {}) { const { w = 2.5, h = 2.7, y = 0 } = o; for (let i = 0; i < n; i++) { const z = z0 + ((z1 - z0) * (i + 0.5)) / n, S = p.draw; S.box(0.04, y + h / 2 + 0.05, z, 0.08, h + 0.2, w + 0.3, 0x55524c, 0, 'kb'); S.box(0.08, y + h / 2, z, 0.08, h, w, c, M.CORRUGATED, 'kb'); } }

const HD: XZ = [-2765.9, -767], TG: XZ = [-2895.5, -972.6], BB: XZ = [-1631.3, 115];
/** An orange band on posts along half of the front of the hardware store, with the way in under it. */
export function hardware(k: Kit) {
  const w: Stretch = [-2688.7, -751.6, -2785.5, -840.9], O = 0xd06a28, p = store(k, w, HD, { z: 0, w: 17, h: 9.6, c: O, name: 'THE HOME DEPOT', nw: 14.5, nh: 1.7, H: 8.4, pier: 0xb9aa8d, doors: 3 }), S = p.draw, s = p.local(-2785.5, 0, -840.9)[2] > 0 ? 1 : -1;
  for (const [a, b] of [[8.5, 45], [-24, -8.5]]) { const [u, v] = [s * a, s * b].sort((x, y) => x - y), m = (u + v) / 2, L = v - u; S.box(2, 5, m, 4, 1.6, L, O); S.box(2, 4.15, m, 3.9, 0.08, L - 0.2, 0x6e6a62); const n = Math.round(L / 6); for (let i = 0; i <= n; i++) { const z = u + 0.4 + ((L - 0.8) * i) / n, y = p.under(3.7, z); S.box(3.7, (4.2 + y) / 2, z, 0.35, 4.2 - y, 0.35, 0xb9aa8d, CUT, 'b'); p.post(3.7, z, 0.25, y, 4.2); } }
}
/** The department store: a red band round the corner that looks at the parking lot and the avenue. */
export function department(k: Kit) {
  const R = 0xb02a2c, H = 6.5, a: Stretch = [-2984.1, -955.9, -2915.1, -1030.1], b: Stretch = [-2915.1, -1030.1, -2877.2, -1072.2], c: Stretch = [-2877.2, -1072.2, -2829.8, -1027.8], e: Stretch = [-2984.1, -955.9, -2899.1, -875.6];
  const p = store(k, b, TG, { z: 0, w: 22, h: 9, c: R, name: 'TARGET', nw: 11, nh: 2.2, H, pier: 0x9c8263, doors: 3 }); void p;
  for (const w of [a, c, e]) { const q = face(k, w, TG), l = len(w), n = Math.round(l / 9); for (let i = 0; i <= n; i++) q.draw.box(0.12, H / 2, -l / 2 + 0.5 + ((l - 1) * i) / n, 0.24, H, 0.9, 0x9c8263, M.BRICK, 'kb'); q.draw.box(0.16, H - 0.75, 0, 0.36, 1.5, l + 0.3, R, 0, 'b'); q.draw.box(0.08, 0.35, 0, 0.16, 1.1, l, 0x7d6b55, CUT, 'kb'); if (w === c) name(q, 'TARGET', 7.4, 1.3, 0.37, H - 0.75, 6, R, '#ffffff'); }
}
/** The electronics store: a tall blue block at its doors; the name is on the board that all large stores have. */
export function electronics(k: Kit) {
  const w: Stretch = [-1586.5, 104.3, -1625.6, 66.5], p = face(k, w, BB), S = p.draw, z = p.local(-1612.3, 0, 79.45)[2], B = 0x2c4f86; S.box(0.18, 4.7, z, 0.36, 10.2, 13, B); S.box(0.1, 9.9, z, 1.2, 0.3, 13.3, 0x22375a); S.box(0.4, 1.6, z, 0.06, 3.3, 9, DARK, 0, 'k'); glass(S, z, 8.6, 0.08, 3, 6, { x: 0.42, foot: 2.3 }); S.box(1.2, 3.55, z, 1.9, 0.2, 10, 0xd9b52f);
  for (let i = 0; i <= 6; i++) { const u = -27 + i * 9; if (Math.abs(u - z) > 7) S.box(0.12, 3.8, u, 0.24, 7.6, 0.8, 0xb7a98d, M.BRICK, 'kb'); } S.box(0.12, 7.75, 0, 0.34, 0.3, 54.4, 0x6b665d, 0, 'b'); for (const s of [1, -1]) S.box(0.08, 0.35, (s * 27 + z + s * 6.5) / 2, 0.16, 1.1, Math.abs(s * 27 - z - s * 6.5), 0x8b8172, CUT, 'kb');
}
/** The row between Elston and the river: five stores wall to wall, each with a block of its own. One of them stands empty. */
export function row(k: Kit) {
  store(k, [-2777.2, -1203.5, -2758.7, -1185.8], [-2747, -1217.1], { w: 13, h: 7.6, c: 0x2f62a3, name: 'FIVE BELOW', H: 5.7, pier: 0xb5a588 });
  store(k, [-2762.2, -1181.1, -2725.1, -1146.8], [-2714.5, -1196], { w: 19, h: 8.6, c: 0xd9d6cd, name: 'MICRO CENTER', ink: '#24406f', nw: 13, nh: 1.8, H: 6.1, pier: 0x9d9484, doors: 3 });
  store(k, [-2725.1, -1146.8, -2701.1, -1125], [-2674.5, -1161.9], { w: 15, h: 7.8, c: 0xc9c2b0, H: 6.5, pier: 0xb0a184 });
  store(k, [-2681.7, -1106, -2649.9, -1075.4], [-2642.3, -1120.9], { w: 17, h: 9.4, c: 0x9b2f36, name: 'BURLINGTON', nw: 12, nh: 1.7, H: 8, pier: 0xb3a385 });
  store(k, [-2649.9, -1075.4, -2619.5, -1047.7], [-2611.8, -1086.6], { w: 15, h: 9, c: 0xe2ddd0, name: 'ROSS', ink: '#2b4c8c', nw: 6.5, nh: 1.9, H: 7.7, pier: 0xa38c6e });
  store(k, [-2595.3, -1025.1, -2579.7, -1010.7], [-2583.2, -1035.5], { w: 11, h: 7.4, c: 0x3f7a45, name: 'DOLLAR TREE', H: 6.1, pier: 0x9d805f, every: 5 });
}
export function pets(k: Kit) { store(k, [-2853.7, -1150.5, -2839.5, -1165.9], [-2867.1, -1175.6], { w: 13, h: 8.6, c: 0xddd8cb, name: 'PETSMART', ink: '#2b4c8c', nw: 9.5, nh: 1.6, H: 7, pier: 0xb4a78f, every: 5 }); }
/** Two dealers in car parts under one roof: doors for cars along the yard, the names after the permits of 2022. */
export function parts(k: Kit) {
  const I: XZ = [-2799.4, -906.3], a: Stretch = [-2816.8, -860.5, -2780.4, -900], b: Stretch = [-2793.3, -912.6, -2756.8, -953.2], c: Stretch = [-2756.8, -953.2, -2763.4, -959.4], p = face(k, a, [-2805, -885]), z = p.local(-2816.8, 0, -860.5)[2] > 0 ? 1 : -1;
  rolls(p, -z * 25, z * 6, 7, 0xd8d4ca, { w: 3, h: 3.2 }); name(p, 'PEP BOYS', 8.5, 1.3, 0.1, 5, z * 15, 0x9f2c2c, '#f4efe2'); p.draw.box(0.05, 5, 0, 0.1, 1.5, 53.6, 0x9f2c2c, 0, 'k');
  store(k, b, I, { z: -8 * z, w: 15, h: 7.8, c: 0xb8302e, name: 'ADVANCE AUTO PARTS', nw: 12.5, nh: 1.3, H: 6.1, pier: 0xa99a80 }); name(face(k, c, I), 'ADVANCE AUTO PARTS', 7.4, 0.8, 0.08, 5, 0, 0xb8302e, '#ffffff');
}
/** The printing works that is a health club now: a glass way in on Logan Boulevard, letters in the sizes of the permits of 2025, a stand for burgers in the wing at the crossing. */
export function club(k: Kit) {
  const I: XZ = [-3011.2, -1149.7], a: Stretch = [-3006.4, -1110.4, -2951.9, -1169.2], b: Stretch = [-2951.9, -1169.2, -2970.6, -1186.5], p = face(k, a, I), S = p.draw, s = p.local(-2951.9, 0, -1169.2)[2] > 0 ? 1 : -1, z = -s * 22;
  p.box(0.5, 6.4, z, 1.2, 13.6, 9.5, 0x3a3c40, 0); glass(S, z, 8, 0.1, 3.2, 6, { x: 1.12, foot: 2.4 }); for (let i = 0; i < 3; i++) glass(S, z, 8, 4 + i * 2.9, 2.5, 5, { x: 1.12, seed: i }); S.box(2.1, 3.6, z, 2, 0.22, 9.4, 0x2a2c2f); name(p, 'LA FITNESS', 12.4, 1.88, 0.14, 8.6, z + s * 13, 0x9a6a4e, '#f3efe4');
  const g = 0x3f5a3c; S.box(0.3, 3.75, s * 33, 0.6, 0.6, 13, g); glass(S, s * 33, 12.4, 0.3, 3, 7, { x: 0.1 }); const q = face(k, b, I); glass(q.draw, 0, 21, 0.3, 3, 11, { x: 0.1 }); q.draw.box(0.3, 3.75, 0, 0.6, 0.6, 22, g); name(q, 'SHAKE SHACK', 4.83, 0.66, 0.63, 3.75, 0, g, '#f3efe4', 64); name(q, 'LA FITNESS', 10, 1.6, 0.12, 8.6, 0, 0x9a6a4e, '#f3efe4');
}
/** Storage with offices to the street: signs after the permits, orange or red doors that nobody opens. */
function cube(k: Kit) { const I: XZ = [-3095, -1120], w = face(k, [-3122.8, -1140.6, -3121.7, -1098.7], I), R = 0xa92f2f; rolls(w, -20, 20, 9, R, { w: 2.8, h: 2.9 }); name(w, 'CUBESMART SELF STORAGE', 8, 1.3, 0.1, 7, 0, 0xc3b699, '#a92f2f'); name(face(k, [-3075, -1141.9, -3122.8, -1140.6], I), 'CUBESMART\nSELF STORAGE', 5.1, 1.7, 0.1, 6.4, -12, R, '#ffffff'); const s = face(k, [-3082.4, -1047.9, -3073, -1039.3], [-3060, -1070]); name(s, 'CUBESMART\nSELF STORAGE', 6.1, 2.08, 0.1, 6.4, 0, R, '#ffffff'); s.draw.box(0.05, 1.6, 0, 0.1, 3.2, 4, DARK, 0, 'kb'); glass(s.draw, 0, 3.6, 0.1, 2.9, 3, { x: 0.05, foot: 2.2 });
    const l = face(k, [-3047.2, -1067.2, -3022.6, -1096.9], [-3060, -1090]); name(l, 'CUBESMART SELF STORAGE', 9, 1.1, 0.1, 7.2, 0, R, '#ffffff'); }
function western(k: Kit) { const I: XZ = [-3115, -1498.3], O = 0xd06a28, w = face(k, [-3130.8, -1532.1, -3129.7, -1463.8], I); w.draw.box(0.1, 3.75, 0, 0.2, 0.5, 68, O, 0, 'k'); rolls(w, 6, 32, 6, O, { h: 2.5, y: 0.5 }); rolls(w, -32, -6, 6, O, { h: 2.5, y: 0.5 }); w.box(0.6, 1.9, 0, 1.2, 4, 6, 0xe6dfcf, 0); glass(w.draw, 0, 5, 0.2, 2.8, 4, { x: 1.22, foot: 2.2 }); name(w, 'PUBLIC STORAGE', 12, 1.5, 0.12, 12, 0, O, '#ffffff'); name(face(k, [-3129.7, -1463.8, -3099.2, -1464.4], I), 'PUBLIC STORAGE', 10, 1.3, 0.12, 12, 4, O, '#ffffff'); }
function elston(k: Kit) { const I: XZ = [-1419.1, 380.1], O = 0xd06a28, w = face(k, [-1377.9, 386.7, -1402.7, 341.7], I); rolls(w, -24, 24, 11, O, { h: 2.6, y: 0.2 }); name(w, 'PUBLIC STORAGE', 11, 1.4, 0.1, 4.7, 0, 0xc8bda6, '#b04a12'); const q = face(k, [-1420.1, 345.6, -1438.1, 355.9], I); q.box(1.4, 3.6, 0, 2.8, 1, 18, O); for (const s of [8.5, 0, -8.5]) { const y = q.under(2.6, s); q.draw.box(2.6, (3.1 + y) / 2, s, 0.3, 3.1 - y, 0.3, PALE, 0, 'b'); q.post(2.6, s, 0.2, y, 3.1); } }
function fullerton(k: Kit) { const I: XZ = [-2517.9, -600.8], p = face(k, [-2551.3, -566.9, -2506, -567.8], I), G = 0x5a7a3a; p.draw.box(0.05, 1.7, 0, 0.1, 3.4, 9, DARK, 0, 'kb'); glass(p.draw, 0, 8.4, 0.2, 3, 5, { x: 0.05, foot: 2.3 }); p.box(0.9, 3.7, 0, 1.8, 0.3, 10, G); name(p, 'EXTRA SPACE STORAGE', 11, 1.05, 0.1, 6.3, 0, 0x3f6128, '#f3efe4'); rolls(p, 8, 21, 3, G, { w: 3, h: 3 }); rolls(p, -21, -8, 3, G, { w: 3, h: 3 }); }
export const STORAGE: [string, number, number, number, (k: Kit) => void][] = [['bk-cube', -3090, -1090, 240, cube], ['bk-western', -3130, -1498, 220, western], ['bk-elston', -1410, 360, 220, elston], ['bk-fullerton', -2529, -567, 220, fullerton]];
/** Names on works: glue on Fullerton Avenue, shirts painted on a wall at Seeley. */
export function glue(k: Kit) { const p = face(k, [-2889.7, -559.4, -2846.5, -560.6], [-2893.6, -604]); name(p, 'AABBITT ADHESIVES', 9, 0.9, 0.1, 7.4, 0, 0x2c3a4c, '#f0e6cf'); }
export function tees(k: Kit) { const q = face(k, [-2371, -403.2, -2363.3, -403.4], [-2375.9, -421.1]); name(q, 'PRO WRESTLING\nTEES', 6.1, 2.7, 0.06, 6, 0, 0x26282b, '#f0ece0'); }
/** The grocery on Ashland: stairs of glass to the cars on the roof, and between the piers wide panes over a foot of stone. */
export function grocery(k: Kit) {
  const I: XZ = [-1588.8, -121.1], w: Stretch = [-1560.3, -156.1, -1547.7, -48.6], p = face(k, w, I), S = p.draw, l = len(w), n = 12, u = l / n, G = 0x3f5148;
  for (let i = 0; i < n; i++) { const z = -l / 2 + u * (i + 0.5); S.box(0.14, 3.1, z - u / 2 + 0.4, 0.28, 6.2, 0.8, 0x94614b, M.BRICK, 'kb'); if (i % 4 === 1) { S.box(0.05, 2.4, z, 0.1, 4, u - 1.6, DARK, 0, 'k'); glass(S, z, u - 1.9, 0.9, 3.1, 5, { x: 0.06, foot: 2.1 }); S.box(0.8, 4.35, z, 1.6, 0.18, u - 1.2, G); } } S.box(0.12, 0.35, 0, 0.2, 1.2, l, 0xb7a88b, CUT, 'kb'); S.box(0.14, 6.25, 0, 0.4, 0.3, l, 0xcfc3a8, CUT, 'b');
  const t = p.local(-1550.95, 0, -76.1)[2]; p.box(0.2, 4.7, t, 0.5, 10.2, 11, 0x6c3f32, M.BRICK); glass(S, t, 9, 0.1, 3.2, 6, { x: 0.46, foot: 2.4 }); glass(S, t, 9, 6.3, 3, 6, { x: 0.46 }); S.box(1.3, 3.55, t, 1.9, 0.2, 10, G);
}
/** The billboards over the storage house on Besly Court: two faces of light in a V over the tracks, read from the Kennedy; the sizes are in the permits, what stands on them is ours. */
export function lights(k: Kit) {
  const Y = 12.6, W = 30.8, H = 9.75, V: [number, string, string, string, string][] = [[1, 'HELLO, CHICAGO', '#173a5e', '#f4b942', 'BESLY COURT'], [-1, 'THE LAKE IS OVER THERE', '#7b2d26', '#f7e7c1', 'LOOK EAST']];
  for (const [s, t, bg, ink, top] of V) {
    const p = k.at(-1394 + s * 1.6, 478 + s * 4, (s > 0 ? -1.15 : 1.99) - s * 0.12, 5.6), S = p.draw; S.box(-0.35, Y + H / 2 + 1, 0, 0.6, H + 0.5, W + 0.5, 0x24272b); S.box(-0.35, Y + H + 2.7, 0, 0.5, 3, 21.8, 0x24272b);
    p.board(W, H, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg); g.addColorStop(1, '#0f1722'); box(c, 0, 0, w, h, bg); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 26; i++) { const e = Math.abs(Math.sin(i * 12.9) * 43758.5) % 1; c.fillRect((w * i) / 26, h * (0.94 - e * 0.32), w / 28, h); } write(c, t, w / 2, h * 0.38, w * 0.88, h * 0.4, ink, { font: SANS, weight: 800, lit: true }); }, 0, Y + H / 2 + 1, 0, { px: 12 });
    p.board(21.3, 2.64, (c, w, h) => { box(c, 0, 0, w, h, '#101418'); write(c, top, w / 2, h / 2, w * 0.8, h * 0.7, '#f2efe6', { font: SANS, weight: 700, lit: true }); }, 0, Y + H + 2.7, 0, { px: 14 }); for (const z of [-12, -4, 4, 12]) { S.box(-1.1, (Y + 4) / 2 + 5, z * 0.5, 0.6, Y + H - 6, 0.6, 0x3a3e42, 0, 'b'); S.beam([-0.6, Y + 1, z], [-1.1, Y - 3, z * 0.5], 0.3, 0x3a3e42); } S.box(0.6, Y + 0.5, 0, 1.2, 0.12, W, 0x55595d);
  }
}
/** Balconies on the long south sides of the two large houses on Diversey, stacked over the entrance floor. */
export function balconies(k: Kit) {
  for (const [w, I] of [[[-2877.9, -1367.5, -2833.2, -1368], [-2855.7, -1381.9]], [[-2930.9, -1366.4, -2886.2, -1366.9], [-2908.7, -1380.8]]] as [Stretch, XZ][]) {
    const p = face(k, w, I), S = p.draw, l = len(w), n = 7, u = l / n; for (let i = 0; i < n; i++) { const z = -l / 2 + u * (i + 0.5); if (i === 3) continue; for (let f = 1; f < 6; f++) { const y = 0.45 + f * 3.35; S.box(0.8, y, z, 1.6, 0.18, 3.3, 0x4b4d50); S.box(1.58, y + 1.12, z, 0.06, 0.07, 3.3, DARK, 0); for (const s of [1, -1]) S.box(0.79, y + 1.12, z + s * 1.62, 1.55, 0.07, 0.06, DARK, 0, 'kf'); p.thin.quad([1.58, y + 0.1, z + 1.62], [1.58, y + 0.1, z - 1.62], [1.58, y + 1.1, z - 1.62], [1.58, y + 1.1, z + 1.62], DARK, 40); for (const s of [1, -1]) p.thin.quad([0.02, y + 0.1, z + s * 1.62], [1.58, y + 0.1, z + s * 1.62], [1.58, y + 1.1, z + s * 1.62], [0.02, y + 1.1, z + s * 1.62], DARK, 40); } }
    loggia(S, p.thin, 0, 4.6, 3.8, 2.9, { n: 3 }); S.box(0.06, 1.5, 0, 0.12, 3, 4.6, DARK, 0, 'kb'); glass(S, 0, 4.2, 0.1, 2.7, 3, { x: 0.08, foot: 2.2 }); p.box(0.9, 3.2, 0, 1.8, 0.24, 5.4, 0x3a3c40);
  }
}

/** Nothing may stand in the doors of the stores. */
export function stores(g: Game) { bare(g, [-1402.7, 341.7, -1377.9, 386.7]);  for (const w of [[-2688.7, -751.6, -2785.5, -840.9], [-2915.1, -1030.1, -2877.2, -1072.2], [-2777.2, -1203.5, -2701.1, -1125], [-2681.7, -1106, -2619.5, -1047.7], [-2595.3, -1025.1, -2579.7, -1010.7], [-2853.7, -1150.5, -2839.5, -1165.9]] as Stretch[]) { const [a, b, c, d] = w; clearWall(g, a, b, c, d, 6); clearWall(g, c, d, a, b, 6, { buildings: false }); } }
export const STORES: [string, number, number, number | 'chunk', ...((k: Kit) => void)[]][] = [['bk-hardware', -2737, -796, 'chunk', hardware], ['bk-target', -2896, -1051, 'chunk', department], ['bk-row', -2680, -1110, 'chunk', row], ['bk-pets', -2846, -1158, 220, pets], ['bk-parts', -2785, -905, 240, parts], ['bk-club', -2979, -1140, 'chunk', club]];
export const NEAR: [string, number, number, number | 'chunk', ...((k: Kit) => void)[]][] = [['bk-balconies', -2882, -1367, 260, balconies]];
