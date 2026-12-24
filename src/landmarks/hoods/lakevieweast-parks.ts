import { M } from '../../game/art';
import { warm, type Kit } from '../exteriors/kit';
import { arc } from '../exteriors/masonry';
import { backstop, bench, bikeRack, bleachers, chainFence, drinkingFountain, flagpole, ironFence, parkSign, playground, schoolSign, sprayPool } from './parts';

const E = 0, N = Math.PI / 2, W = Math.PI, S = -Math.PI / 2;
type At = [x: number, z: number, a: number];
const benches = (k: Kit, at: At[]) => at.forEach(([x, z, a]) => bench(k.at(x, z, a)));

/** Gill Park: playground at the corner of Sheridan Road and Broadway behind an iron fence, a small ball field with its backstop north of the field house. */
export function gillPark(k: Kit) {
  playground(k.at(-14.5, -3596.8, N), { size: 1, seed: 2, ground: false }); playground(k.at(-3.5, -3614, E), { size: 2, seed: 4, ground: false }); parkSign(k.at(-33.5, -3627.6, S), { name: 'GILL PARK', lines: ['Chicago Park District', '825 W Sheridan Road'] });
  ironFence(k, [[-86.5, -3629.4], [16.4, -3631.2], [16.9, -3612], [17.6, -3580], [17.7, -3550]], { h: 1.2, gates: [[-72.4, -3629.6], [-29.2, -3630.4], [17.2, -3598], [17.6, -3556]], gap: 3.4 });
  backstop(k.at(-45.8, -3557.6, N), {}); bleachers(k.at(-61.5, -3546, 0.35), { rows: 3 }); { const p = k.at(-45.8, -3553.4, N), D = p.draw, base = (x: number, z: number) => D.box(x, p.under(x, z) + 0.05, z, 0.4, 0.08, 0.4, 0xf2eee2, 0, 'b'); for (const [x, z] of [[0, 0], [11, 11], [22, 0], [11, -11]]) base(x, z); }
  benches(k, [[-29.5, -3597, E], [-29.8, -3588, E], [-73.6, -3600, W], [-60, -3563, N], [-42, -3563, N]]); drinkingFountain(k.at(-27, -3585)); bikeRack(k.at(-37, -3614, N));
}
/** South Lakeview Park: a large playground beside the court, benches along the path. */
export function southLakeview(k: Kit) {
  playground(k.at(-990.5, -1518, N), { size: 3, seed: 1, ground: false, w: 25, d: 17 }); parkSign(k.at(-942, -1503.4, S), { name: 'SOUTH LAKEVIEW PARK', lines: ['Chicago Park District', '1300 W Wolfram Street'], w: 2.6 }); ironFence(k, [[-1006.4, -1500.4], [-936.6, -1501.9], [-937.4, -1539.6]], { h: 1.2, gates: [[-978, -1501], [-937, -1516.6]], gap: 3.2 });
  chainFence(k, [[-964.4, -1538.6], [-939.6, -1539.4]], { h: 3, gates: false }); benches(k, [[-969, -1518.6, S], [-958, -1518.5, S], [-974.6, -1529, W], [-950, -1518.4, S]]); drinkingFountain(k.at(-975.6, -1514.4));
}
/** Donahue Park on School Street: slides, a net and swings on a round of rubber, a spray pool, tables, a round of turf. */
export function donahue(k: Kit) {
  playground(k.at(-858, -2434.4, 0.12), { size: 2, seed: 3, ground: false, w: 16, d: 11 }); sprayPool(k.at(-861.6, -2418.6), { r: 4.6, seed: 2 }); parkSign(k.at(-838.5, -2416.8, S), { name: 'MARGARET DONAHUE PARK', lines: ['Chicago Park District', '1230 W School Street'], w: 2.7 }); benches(k, [[-845, -2434.6, W], [-846.6, -2440, W], [-853, -2411.6 - 1.4, S], [-868, -2426.2, S]]); drinkingFountain(k.at(-846.4, -2420.6));
  const p = k.at(-830.9, -2441.7), D = p.draw; for (const [r, c, h] of [[5.4, 0x3e7a45, 0.03], [4.7, 0x4f9654, 0.045]]) for (let i = 0; i < 28; i++) { const q = (j: number) => { const a = (j * Math.PI) / 14, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, p.under(x, z) + h, z]; }; D.quad([0, p.under(0, 0) + h, 0], [0, p.under(0, 0) + h, 0], q(i + 1), q(i), c, M.MOWN); }
}
/** Weisman Park at Oakdale and Mildred: a playground, and a low wall of blue tiles with three fishes that spout water in summer. */
export function weisman(k: Kit) {
  playground(k.at(-153, -1688.6, E), { size: 2, seed: 0, ground: false }); parkSign(k.at(-139.4, -1665.4, -Math.PI / 4), { name: 'WEISMAN PARK', lines: ['Chicago Park District', '901 W Oakdale Avenue'] }); ironFence(k, [[-167.8, -1664.6], [-137.4, -1665.2], [-138.2, -1700.8], [-168, -1700.2]], { h: 1.2, gates: [[-152.6, -1664.9], [-137.8, -1682]], gap: 3 }); benches(k, [[-142.2, -1676, W], [-142.4, -1685, W], [-160, -1667.4, N], [-147, -1667.2, N]]); drinkingFountain(k.at(-144.6, -1667.6));
  const p = k.at(-163.2, -1674.4, 0), D = p.draw, L = 2.1, side = (x: number) => D.quad([x, -0.1, x > 0 ? L : -L], [x, -0.1, x > 0 ? -L : L], [x, x > 0 ? 1.75 : 1, x > 0 ? -L : L], [x, x > 0 ? 1 : 1.75, x > 0 ? L : -L], 0x2f6fae, M.TILE); side(0.35); side(-0.35); D.quad([0.35, 1, L], [0.35, 1.75, -L], [-0.35, 1.75, -L], [-0.35, 1, L], 0xd9b98a, M.TILE); for (const [z, h] of [[L, 1], [-L, 1.75]]) D.quad([z > 0 ? -0.35 : 0.35, -0.1, z], [z > 0 ? 0.35 : -0.35, -0.1, z], [z > 0 ? 0.35 : -0.35, h, z], [z > 0 ? -0.35 : 0.35, h, z], 0x3a86c0, M.TILE); p.block([[-0.35, -L], [0.35, -L], [0.35, L], [-0.35, L]], -0.2, 1.4);
  for (const f of [0, Math.PI]) p.board(L * 2 - 0.1, 1.75, fishes, Math.cos(f) * 0.38, 0.85, 0, { a: f, px: 64, key: 'fish', cut: true }); if (warm()) for (const [z, y] of [[1.15, 0.62], [0, 0.85], [-1.2, 1.12]]) { const P = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [0.4 + t * 1.5, y + t * 0.25 - t * t * (y + 0.2), z]; }); D.tube(P, P.map(() => 0.025), 4, 0xdceff6, M.GLOSS, false); } for (let i = 0; i < 20; i++) { const q = (j: number) => { const a = (j * Math.PI) / 10, x = 2.2 + Math.cos(a) * 2.4, z = Math.sin(a) * 2.6; return [x, p.under(x, z) + 0.07, z]; }; D.quad([2.2, p.under(2.2, 0) + 0.07, 0], [2.2, p.under(2.2, 0) + 0.07, 0], q(i + 1), q(i), 0xd8c39c, M.CONCRETE); }
  for (const x of [3.6]) for (const y of [0, 0.35]) { p.frame(x, 0, 2 + y * 2, 0.6); arc(D, 0, 0, 0, 0.75 - y, 0.83 - y, 0.08, 0x2f8a54, 0, 0, Math.PI, 10); arc(D, 0.08, 0, 0, 0.75 - y, 0.83 - y, -0.08, 0x2f8a54, 0, 0, Math.PI, 10); } p.frame();
}
/** Three fishes, sand and weed in small tiles: our own drawing. */
const fishes = (c: CanvasRenderingContext2D, W_: number, H: number) => {
  c.clearRect(0, 0, W_, H); c.save(); c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.45); c.lineTo(W_, H * 0.02); c.lineTo(W_, H); c.clip(); const n = 60, u = W_ / n;
  const fish = (x: number, y: number, r: number, i: number, j: number) => { const X = (i * u - x) / r, Y = (j * u - y) / r; return X * X * 0.7 + Y * Y < 1 ? (Math.hypot(X, Y) < 0.22 ? 3 : Math.sin(X * 9) > 0 ? 1 : 2) : X > 1 && X < 1.75 && Math.abs(Y) < (X - 0.9) ? 1 : 0; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const y = j * u; if (y > H) break; const s = Math.sin(i * 0.22) * H * 0.05 + H * 0.82, f = [fish(W_ * 0.22, H * 0.66, H * 0.17, i, j), fish(W_ * 0.5, H * 0.52, H * 0.16, i, j), fish(W_ * 0.79, H * 0.38, H * 0.17, i, j)], q = f.findIndex(Boolean), P = [['#c9502f', '#e08a4a', '#f3d27a'], ['#3f8f7a', '#8fc3a8', '#f0b93a'], ['#d9602f', '#f0b93a', '#c23f2c']]; c.fillStyle = q >= 0 ? P[q][f[q] - 1] : y > s ? ['#c79a5a', '#d9b27a', '#b98848'][(i * 3 + j) % 3] : (i % 13 === 4 && y > H * 0.6) ? '#4f8f3f' : ['#2f6fae', '#3a86c0', '#255f9a', '#4f9ad0'][(i * 5 + j * 3) % 4]; c.fillRect(i * u + 0.6, y + 0.6, u - 1.2, u - 1.2); }
  c.restore();
};
/** The three smallest: a playlot each at Kenmore and Fletcher, a garden with benches at Roscoe Street. */
export function kenmorePark(k: Kit) { playground(k.at(-418.6, -2145), { size: 1, seed: 1, ground: false, w: 12, d: 8 }); playground(k.at(-404, -2145.2), { size: 1, seed: 3, ground: false, w: 12, d: 8 }); parkSign(k.at(-428.6, -2140.4, W), { name: 'KENMORE PARK', lines: ['Chicago Park District'], w: 1.9 }); ironFence(k, [[-393.9, -2138.9], [-429.6, -2138.3], [-430, -2152.9], [-394.2, -2153.5]], { h: 1.2, gates: [[-429.8, -2146]], gap: 2.6 }); benches(k, [[-411.4, -2140, N], [-411.4, -2151.2, S]]); }
export function martinPark(k: Kit) { playground(k.at(-221.6, -2130.6, N), { size: 1, seed: 4, ground: false, w: 16, d: 8 }); parkSign(k.at(-217.4, -2118.4, S), { name: 'MARTIN PARK', lines: ['Chicago Park District'], w: 1.9 }); ironFence(k, [[-227.6, -2117.4], [-214.2, -2117.8]], { h: 1.2, gates: [[-221, -2117.6]], gap: 2.6 }); benches(k, [[-221, -2146, S], [-216.2, -2136, W]]); }
export function spacePark(k: Kit) { parkSign(k.at(-9, -2609.6, S - Math.PI), { name: 'SPACE PARK', lines: ['Chicago Park District', '815 W Roscoe Street'], w: 1.9 }); benches(k, [[-14.6, -2598, E], [-14.6, -2588, E], [-4.2, -2593, W]]); ironFence(k, [[-16, -2612.4], [-3, -2612.6]], { h: 1.2, gates: [[-9.4, -2612.5]], gap: 2.4 }); }

/** What stands in the school yards: play equipment, fences with gates, signs, flags. */
export function yardInterAmerican(k: Kit) {
  ironFence(k, [[-84.6, -3219.2], [-149.7, -3217.8], [-149.6, -3174.8], [-148.8, -3142]], { h: 1.3, gates: [[-97, -3218.9], [-115.8, -3218.6], [-135, -3218.1], [-149.4, -3170.5]], gap: 5 }); schoolSign(k.at(-128.5, -3214.6, N), { name: 'INTER-AMERICAN\nMAGNET SCHOOL', lines: ['BIENVENIDOS', 'WELCOME BACK'] }); flagpole(k.at(-107, -3213), { h: 9.5, flag: 'both' }); benches(k, [[-125, -3206.8, N], [-107, -3206.8, N]]);
}
export function yardHawthorne(k: Kit) {
  playground(k.at(-583, -2513, E), { size: 3, seed: 1, ground: false, w: 27, d: 19 }); ironFence(k, [[-603.2, -2420.6], [-557.6, -2421.8], [-560, -2532.6], [-604.4, -2532]], { h: 1.6, gates: [[-600.6, -2420.7], [-558.8, -2478], [-559.7, -2519], [-603, -2532]], gap: 3.6 }); schoolSign(k.at(-611, -2424, S), { name: 'HAWTHORNE\nSCHOLASTIC ACADEMY', lines: ['OPEN HOUSE THURSDAY'] }); flagpole(k.at(-636 - 1.4, -2475.3), { h: 9, flag: 'us' }); benches(k, [[-596.6, -2501.4, N], [-575, -2501.6, N], [-602.6, -2515, E]]);
  const goal = (z: number, a: number) => { const p = k.at(-583, z, a), D = p.draw, T = p.thin, c = 0xeeeae0; for (const s of [1, -1]) { D.beam([0, 0, s * 2.7], [0, 2.1, s * 2.7], 0.1, c); D.beam([0, 2.1, s * 2.7], [-1.4, 0, s * 2.7], 0.05, c); p.post(0, s * 2.7, 0.07, 0, 2.1); } D.beam([0, 2.1, 2.7], [0, 2.1, -2.7], 0.1, c); T.quad([-1.4, 0, 2.7], [-1.4, 0, -2.7], [0, 2.1, -2.7], [0, 2.1, 2.7], 0xd9d9d2, M.CHAINLINK); }; goal(-2430.5, N); goal(-2492, S);
}
export function yardTubman(k: Kit) {
  playground(k.at(-506.6, -1519.6), { size: 1, seed: 1, ground: false, tint: [0x23509a, 0xf0b93a, 0x3a7fc4, 0xf0b93a] }); ironFence(k, [[-514.6, -1543], [-514.2, -1512], [-451.6, -1513.2]], { h: 1.3, gates: [[-514.4, -1530], [-490, -1512.5]], gap: 3 }); ironFence(k, [[-514.8, -1558.4], [-515.4, -1590.6], [-466, -1591.6]], { h: 1.3, gates: [[-498, -1591]], gap: 3 }); flagpole(k.at(-512, -1563.5), { h: 9, flag: 'us' }); schoolSign(k.at(-511.4, -1539.6, W), { name: 'HARRIET TUBMAN\nELEMENTARY SCHOOL', lines: ['WORLD SCHOOL', 'PRE-K TO 8'] });
}
export function yardGreeley(k: Kit) {
  playground(k.at(-115.6, -3667, N), { size: 2, seed: 2, ground: false, w: 19, d: 13 }); flagpole(k.at(-92.4, -3650.4), { h: 9, flag: 'us' }); ironFence(k, [[-93.5, -3647.6], [-122.6, -3647], [-123.4, -3684]], { h: 1.3, gates: [[-104, -3647.4]], gap: 3 }); schoolSign(k.at(-44, -3649.8, S), { name: 'GREELEY\nELEMENTARY SCHOOL', lines: ['HOME OF THE TIGERS'] }); benches(k, [[-104.4, -3656, W], [-104.6, -3670, W]]);
}
