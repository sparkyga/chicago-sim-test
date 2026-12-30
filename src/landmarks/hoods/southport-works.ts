import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { group, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { rectangle } from './southport-play';

/** The factory of the 1920s at 1800 West Roscoe, flats and offices today, and the railroad bridge that says welcome beside it, after photos. */
const CUT = M.CONCRETE, B = M.BRICK, PIER = 0xd9d0bd, BRICK = 0xb0664b, FRAME = 0x3f5450, H = 21.4, Y0 = 0.9;
const sheet = (S: Shape, x: number, a: number, b: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b], c, m);
/** One street front: piers of pale concrete from the ground to over the roof, between them five floors of steel windows on bands of orange brick. */
function bays(k: Kit, a: XZ, b: XZ, y: number, ends = true) {
  const p = k.wall(...a, ...b, y), S = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 6.4)), u = l / n, F = (H - 1.2 - Y0) / 5;
  sheet(S, 0.1, -l / 2, l / 2, -0.6, H, BRICK, B); S.box(0.05, H + 0.06, 0, 0.5, 0.14, l + 0.1, PIER, CUT); S.box(0.14, 0.3, 0, 0.2, 1.3, l, 0x9a5442, B, 'kb');
  for (let i = 0; i <= n; i++) { if (!ends && (i === 0 || i === n)) continue; const z = -l / 2 + u * i, e = i === 0 ? 0.35 : i === n ? -0.35 : 0; S.box(0.22, H / 2 + 0.2, z + e, 0.5, H + 1.4, 0.9, PIER, CUT, 'kb'); S.box(0.24, H + 0.95, z + e, 0.62, 0.2, 1.05, PIER, CUT); for (const [v, h, w] of [[H - 0.5, 1, 0.3], [H - 1.35, 0.4, 0.5]]) sheet(S, 0.485, z + e - w / 2, z + e + w / 2, v - h / 2, v + h / 2, BRICK, B); }
  for (let i = 0; i < n; i++) for (let f = 0; f < 5; f++) {
    const z = -l / 2 + u * (i + 0.5), w = u - 1.35, y0 = Y0 + F * f + 0.55, y1 = Y0 + F * (f + 1) - 0.4, on = Math.sin(i * 12.9 + f * 78.2 + l) * 43758.5; sheet(S, 0.12, z - w / 2, z + w / 2, y0, y1, 0x33424a, on - Math.floor(on) > 0.6 ? M.WINDOW : M.GLASS); S.box(0.17, y0 - 0.08, z, 0.16, 0.16, w + 0.1, PIER, CUT, 'k');
    const m = 4; for (let j = 0; j <= m; j++) { const t = j % m ? 0.045 : 0.075, v = z - w / 2 + (w * j) / m; sheet(S, 0.145, v - t, v + t, y0, y1, FRAME); } for (const g of [0, 0.5, 1]) { const v = y0 + (y1 - y0) * g; sheet(S, 0.15, z - w / 2, z + w / 2, v - 0.05, v + 0.05, FRAME); }
  }
}
export function factory(k: Kit) {
  const y = k.ground(-2052, -2592), S0: XZ = [-2135.22, -2593.44], c = -2052.6;
  bays(k, S0, [-2064.19, -2594.85], y); bays(k, [-2064.19, -2594.85], [-2064.41, -2605.21], y, false); bays(k, [-2064.41, -2605.25], [-2058.77, -2605.32], y, false); bays(k, [-2058.66, -2600.45], [-2046.77, -2600.66], y); bays(k, [-2046.88, -2605.38], [-2040.64, -2605.64], y, false); bays(k, [-2040.64, -2605.64], [-2040.42, -2594.81], y, false); bays(k, [-2040.42, -2594.81], [-1989.04, -2595.77], y); bays(k, [-1989.04, -2595.77], [-1989.81, -2633.73], y); bays(k, [-2135.62, -2619.34], S0, y);
  // The hall in the court: posts of rough stone, a gable of steel and glass, low roofs beside it, steps and beds in front.
  const p = k.at(c, -2597, -Math.PI / 2, y), S = p.draw, steel = 0xaab4b2; S.box(-1.8, 1.9, 0, 3.6, 3.8, 11.6, 0x5a6a68, 0, 'b'); S.box(-1.4, 3.9, 0, 4.4, 0.3, 13, 0xd5dad6); p.block([[-3.6, -5.9], [0, -5.9], [0, 5.9], [-3.6, 5.9]], -0.5, 4);
  win(S, 0.02, 0.45, 0, 4.4, 3.1, { cols: 6, rows: 3, frame: 0x35584f, sill: false, lit: true }); for (const s of [1, -1]) { win(S, 0.02, 0.45, s * 4, 2.6, 3.1, { cols: 3, rows: 3, frame: 0x35584f, sill: false, lit: true }); for (const e of [2.6, 5.7]) { S.box(1.2, 1.5, s * e, 0.75, 3.2, 0.75, 0xc4bba6, M.ROCK, 'b'); S.cyl(1.2, s * e, 3.1, 4.3, 0.09, 0.09, 6, steel); p.post(1.2, s * e, 0.42, 0, 3.2); } }
  S.box(0.9, 4.35, 0, 2.4, 0.16, 6.2, steel); S.tri([2.1, 4.43, 3.1], [2.1, 4.43, -3.1], [2.1, 5.7, 0], 0x9fb3b4, M.GLASS); for (const s of [1, -1]) { S.quad([2.25, 4.4, s * 3.25], [-2, 4.4, s * 3.25], [-2, 5.8, 0], [2.25, 5.8, 0], 0x8fa3a5, M.GLASS, true); S.beam([2.18, 4.4, s * 3.2], [2.18, 5.78, 0], 0.12, 0xe3e6e2); for (const e of [0.35, 0.68]) S.beam([2.14, 4.43, s * 3.1 * e], [2.14, 4.43 + 1.3 * (1 - e), s * 3.1 * e], 0.05, 0xe3e6e2); } S.beam([2.16, 4.44, -3.2], [2.16, 4.44, 3.2], 0.12, 0xe3e6e2);
  for (let i = 0; i < 3; i++) p.box(0.9 + i * 0.4, 0.17 - i * 0.1, 0, 0.42 + (i ? 0 : 1.2), 0.42 - i * 0.06, 6, 0xcfc8ba, CUT, 'b');
  for (const s of [1, -1]) { S.box(1.85, 0.2, s * 7.5, 0.9, 0.7, 5.6, 0xc4bba6, M.ROCK, 'b'); p.block([[1.4, s * 7.5 - 2.8], [2.3, s * 7.5 - 2.8], [2.3, s * 7.5 + 2.8], [1.4, s * 7.5 + 2.8]], -0.3, 0.55); for (let i = 0; i < 9; i++) S.ball(1.7 + (i % 3) * 0.15, 0.62, s * 7.5 - 2.2 + Math.floor(i / 3) * 2 + (i % 3) * 0.4, 0.5, 0.42 + (i % 2) * 0.12, 0.55, 5, [0x5c7f3f, 0x7a8f45, 0x4c7040][i % 3], M.FOLIAGE); }
  // The tank for the sprinklers, black steel on short legs, with aerials round its rim.
  { const q = k.at(c, -2617, 0, y + H - 0.6), D = q.draw, k0 = 0x2b2f33, r = 2.5; for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; D.beam([Math.cos(a) * r * 0.95, 0, Math.sin(a) * r * 0.95], [Math.cos(a) * r * 0.9, 3.6, Math.sin(a) * r * 0.9], 0.2, k0, M.STEEL); q.post(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, 0.14, 0, 3.6); const b = a + Math.PI / 3; D.beam([Math.cos(a) * r, 0.3, Math.sin(a) * r], [Math.cos(b) * r * 0.92, 3.2, Math.sin(b) * r * 0.92], 0.06, k0); }
    D.ball(0, 3.9, 0, r, 1.7, r, 14, k0, M.STEEL, -1, 0.05); D.cyl(0, 0, 3.8, 7.4, r, r, 18, k0, M.STEEL); D.cyl(0, 0, 3.75, 3.95, r + 0.35, r + 0.35, 18, 0x24282b); D.cyl(0, 0, 7.4, 8.5, r + 0.1, 0.15, 18, 0x33383c, M.STEEL); D.cyl(0, 0, 0, 2.4, 0.3, 0.3, 8, k0); for (let i = 0; i < 9; i++) { const a = i * 0.698; D.box(Math.cos(a) * (r + 0.3), 6.9 + (i % 2) * 0.3, Math.sin(a) * (r + 0.3), 0.16, 1.6, 0.16, 0xd6d8d4); } q.block(Array.from({ length: 8 }, (_, i): XZ => [Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r]), 2.4, 7.6); }
}
/** Tall plates of dark red steel along both sides of the bridge, rivets, ribs, and on the side toward Ravenswood Avenue the greeting in a painter's script. */
export function welcome(k: Kit) {
  const RED = 0x7c2f35, side = (p: Place, words: boolean) => { const S = p.draw, l = 20, y0 = 2.75, y1 = 5.15; S.box(0, (y0 + y1) / 2, 0, 0.14, y1 - y0, l, RED, M.STEEL); for (const v of [y0, y1]) S.box(0.06, v, 0, 0.42, 0.1, l + 0.1, 0x6b272d, M.STEEL); const n = 8; for (let i = 0; i <= n; i++) S.box(0.1, (y0 + y1) / 2, -l / 2 + (l * i) / n, 0.1, y1 - y0, 0.12, 0x6b272d, M.STEEL); for (const v of [y0 + 0.16, y1 - 0.16]) for (let i = 0; i < 50; i++) { const z = -l / 2 + 0.2 + i * 0.4; sheet(S, 0.076, z - 0.03, z + 0.03, v - 0.03, v + 0.03, 0x94454a); }
    if (words) p.board(l - 0.8, 1.9, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#6f8f94'; c.lineWidth = h * 0.025; c.lineCap = 'round'; for (const [x, s] of [[0.018, 1], [0.985, -1]]) for (const e of [1, -1]) { c.beginPath(); c.arc(w * x, h * (0.5 + e * 0.2), h * 0.17, s * 0.5, s * 0.5 + 4.4); c.stroke(); } write(c, 'Welcome', w * 0.215, h * 0.5, w * 0.36, h * 0.86, '#ecdcc0', { font: "'Brush Script MT', 'Segoe Script', Georgia, serif", italic: true, weight: 700 }); write(c, 'to', w * 0.465, h * 0.6, w * 0.06, h * 0.42, '#ecdcc0', { font: "'Brush Script MT', 'Segoe Script', Georgia, serif", italic: true, weight: 700 }); write(c, 'Roscoe Village', w * 0.74, h * 0.52, w * 0.46, h * 0.8, '#ecdcc0', { font: "'Brush Script MT', 'Segoe Script', Georgia, serif", italic: true, weight: 700 }); }, 0.165, (y0 + y1) / 2, 0, { px: 48, cut: true }); };
  // Rough stone under both ends, painted a pale yellow green.
  { const g = k.ground(-1960, -2586), p = k.at(-1967.6, -2586.2, 0, g), S = p.draw; for (const s of [1, -1]) { S.box(0, 1.3, s * 10.15, 9.4, 3.4, 0.7, 0xb8b06a, M.ROCK, 'b'); for (let i = 0; i < 4; i++) S.box(4.75, 0.15 + i * 0.72, s * (10.3 + i * 0.05), 0.5, 0.7, 1.1, i % 2 ? 0xb0a862 : 0xc2ba78, M.ROCK); S.box(4.6, 3.05, s * 10.4, 0.9, 0.3, 1.5, 0xc9c28c, CUT); p.block([[-4.7, s * 10.15 - 0.35], [4.7, s * 10.15 - 0.35], [4.7, s * 10.15 + 0.35], [-4.7, s * 10.15 + 0.35]], -0.4, 3); } }
  const y = k.ground(-1960, -2586); side(k.at(-1963.35, -2586.2, 0, y), true); side(k.at(-1971.75, -2586.2, Math.PI, y), false);
}

export function works(g: Game) {
  g.world.clearing(rectangle(-2064, -2605.2, -2041, -2594), { cars: false }); g.world.clearing(rectangle(-1963, -2581, -1950, -2570), { cars: false, furniture: false }); for (const r of [rectangle(-2135.6, -2606, -1988.8, -2593), rectangle(-1990.2, -2634.5, -1988.6, -2595), rectangle(-2136, -2619.6, -2135, -2593)]) g.world.clearing(r, { trees: false, furniture: false, cars: false, bare: true, doors: true });
  group(g, 'roscoeworks', -2060, -2608, 'chunk', factory); group(g, 'roscoewelcome', -1967, -2586, 'chunk', welcome);
}
