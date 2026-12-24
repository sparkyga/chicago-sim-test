import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { arc, steps } from '../exteriors/masonry';
import { SERIF, write, type Draw, type Kit } from '../exteriors/kit';
import { roofed, square, type XZ } from '../exteriors/roofs';
import { bays, brick } from './depaul-halls';
import { B, body, course, CUT, face, light, spots } from './depaul-parts';
import { rnd } from '../exteriors/townhouses';

/** Houses on the streets around the campus: Elevate on Lincoln Avenue and the offices of the university on Racine. */
const LIMB = 0xd2c9b4, WHITE = 0xe6e2d8, blk = 0x24282b;

/** Elevate, 2518 N Lincoln, after the pictures of its architects: ten storeys in a grid of red panels round a court that opens to the avenue on the roof of dark shops, glass from wall to wall on the
 *  two ends that look at the street, balconies at the corner. */
export function elevate(k: Kit) {
  const y = k.ground(-150, -845), red = 0x93493c, gl = 0x3a5262, P = 5.4, H = 35.4, S1 = 3.0, foot: XZ[] = [[-234.23, -858.68], [-232.95, -811.57], [-179.71, -812.43], [-156.13, -837.28], [-174.06, -853.62], [-207.06, -886.52]], U: XZ[] = [[-234.23, -858.68], [-232.95, -811.57], [-179.71, -812.43], [-156.13, -837.28], [-173.4, -853], [-186.6, -840.3], [-202.4, -855.6], [-189.8, -869.3], [-207.06, -886.52]];
  body(k, { ring: foot, y, h: P, wall: 0x4a4d4e, code: 0, parapet: 0.3, coping: 0x3a3d3f, roof: 0xb5ab98 }, (S, l, i, p) => {
    face(S, 0, -l / 2, l / 2, -1, P, 0x4a4d4e); course(S, P - 0.5, l, 0.9, 0x34383a, 0.12); if (i === 3 || i === 4) { bays(S, l, Math.round(l / 5), [{ y: 0.2, w: 4.1, h: 3.7, cols: 3, rows: 1, frame: blk, glass: 0x4c4a42, lit: 0.9, sill: false }]); if (i === 3) p.board(5, 0.6, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'ELEVATE', w / 2, h / 2, w * 0.96, h * 0.8, '#e8e6df', { font: SERIF, weight: 700, lit: true }); }, 0.15, P - 0.5, l / 2 - 4, { on: true, cut: true, px: 64 }); } else for (const z of spots(l, Math.round(l / 9))) S.box(0.05, 2.2, z, 0.1, 2.4, 5, 0x2f3335, M.LOUVER, 'k');
  });
  const { p } = body(k, { ring: U, y, h: H, wall: red, code: 0, parapet: 0.8, coping: red, roof: 0xa9a59c, solid: [U] }, (S, l, i) => {
    face(S, 0, -l / 2, l / 2, P, H, red); const street = i === 3 || i === 7, n = Math.max(1, Math.round(l / 3.5)), u = l / n, side = street ? 0 : 0.5;
    if (street) { // red bays at one end, the rest a skin of glass
      const cut = Math.round(n * 0.4); for (let j = 0; j < n; j++) { const a = l / 2 - u * (j + 1), b = a + u, glass = j >= cut; for (let f = 0; f < 10; f++) { const v = P + 0.1 + f * S1, on = rnd(i * 41 + j * 7 + f) < 0.35; face(S, 0.05, a + (glass ? 0.02 : 0.45), b - (glass ? 0.02 : 0.45), v + 0.35, v + S1 - (glass ? 0.02 : 0.35), on ? 0x55676c : gl, on ? M.WINDOW : M.GLASS); if (glass) face(S, 0.07, a, b, v, v + 0.35, 0x4c5a62); } face(S, 0.08, b - 0.06, b + 0.06, P, H - 0.8, glass ? 0x7c868a : red); if (!glass) face(S, 0.09, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, P, H - 1.2, blk); } course(S, H - 0.4, l, 0.8, red, 0.1); return; }
    for (let j = 0; j < n; j++) { const a = -l / 2 + u * j + side * 0.9, b = a + u - side * 1.8; for (let f = 0; f < 9; f++) { const top = f === 8, v = P + 0.5 + f * S1, on = rnd(i * 31 + j * 5 + f) < 0.35; face(S, 0.04, a, b, v, v + (top ? S1 * 2 - 0.9 : S1 - 0.5), on ? 0x55676c : gl, on ? M.WINDOW : M.GLASS); } face(S, 0.06, (a + b) / 2 - 0.06, (a + b) / 2 + 0.06, P, H - 1, blk); }
  });
  const D = p.frame().draw, o = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; };
  { const [u, v] = o(-212, -835); p.box(u, H + 1.6, v, 24, 4.6, 26, 0x6f7376, M.CORRUGATED, 'b'); } // the plant on the roof
  { const [u, v] = o(-157.5, -835); D.cyl(u + 1.9, v + 1.6, P, H - 1, 0.3, 0.3, 8, 0xd8d4c8, CUT, false); for (let f = 1; f < 10; f++) { const h = P + f * S1; p.box(u + 1.2, h, v + 0.9, 4.2, 0.24, 4.2, 0xbdb9ae, CUT); for (const [a, b, c, d] of [[3.25, 0.9, 0.05, 4.1], [1.2, 2.95, 4.1, 0.05]]) D.box(u + a, h + 0.62, v + b, c, 1, d, 0x8fa9b2, M.GLASS); } }
  // The court: beds with small trees, lamps on a string.
  for (const [x, z] of [[-186, -851], [-191, -856], [-184, -857]]) { const [u, v] = o(x, z); D.box(u, P + 0.3, v, 2.2, 0.8, 2.2, 0x8a7f6c, CUT, 'b'); D.ball(u, P + 2.3, v, 1.3, 1.5, 1.3, 7, 0x5f7f43, M.FOLIAGE); D.beam([u, P + 0.5, v], [u, P + 1.4, v], 0.12, 0x5a4534); }
}

/** Two storeys over a high basement, up to the street line on Racine: a frame for the three houses. */
type Front = Parameters<typeof body>[2];
const home = (k: Kit, ring: XZ[], H: number, wall: number, front: number, f: Front) => body(k, { ring, y: k.ground(-687, ring[0][1]), h: H, wall, parapet: 0.5, coping: WHITE }, (S, l, i, p) => { brick(S, l, H, i === front ? wall : 0x9b8676); if (i === front) f(S, l, i, p); else if (l > 9) for (const z of spots(l, 3)) for (const v of [2.2, 5.6]) light(S, v, z, 0.95, 1.7, { trim: LIMB }); });
/** Little porch: a roof with a gable on two posts over a stair with white rails. */
function porch(k: Kit, z: number, up: number, roof: number, tread: number) {
  const p = k.at(-685.35, z, Math.PI, k.ground(-687.5, z)), D = p.draw, h = up + 2.75; p.floor(-0.1, -0.85, 1.2, 0.85, up, tread, CUT, up + 0.3); steps(p, 1.2, 2.9, up, 0, 1.6, tread, [], false); for (const s of [1, -1]) { D.box(1.1, (up + h) / 2, s * 0.8, 0.12, h - up, 0.12, WHITE, 0, 'tb'); D.beam([1.15, up + 0.85, s * 0.82], [2.9, 0.9, s * 0.82], 0.07, WHITE); D.box(2.9, 0.45, s * 0.82, 0.1, 1, 0.1, WHITE, 0, 'b'); D.beam([1.2, h, s * 1.05], [1.2, h + 0.75, 0], 0.14, WHITE); D.quad([-0.1, h, s * 1.05], [1.3, h, s * 1.05], [1.3, h + 0.75, 0], [-0.1, h + 0.75, 0], roof, M.SHINGLE, true); }
}
/** Four old houses that the university uses as offices, 2333 to 2347 N Racine, after its own picture of them. */
export function racine(k: Kit) {
  const st = 0xb8b3a6;
  home(k, [[-685.3, -540.6], [-684.9, -534.7], [-666.6, -535], [-666.6, -541]], 9, 0x8f5238, 0, (S, l) => { // orange brick, stone bands, windows in threes
    for (const v of [2.0, 5.5]) course(S, v, l, 0.26, st, 0.1); course(S, 8.5, l, 0.9, WHITE, 0.3); course(S, 9, l, 0.24, WHITE, 0.55); for (const v of [2.5, 6.0]) { light(S, v, 1.1, 1.9, 1.75, { cols: 3, rows: 2, frame: WHITE, trim: st, head: 0.35 }); } light(S, 6.0, -1.7, 0.95, 2, { frame: WHITE, trim: st, head: 0.3 }); light(S, 0.5, 1.1, 1.9, 1.0, { cols: 4, rows: 2, frame: 0x8f9794, trim: st, sill: false }); light(S, 1.75, -1.7, 1.2, 2.5, { cols: 1, rows: 1, frame: WHITE, glass: 0x3a2620, sill: false, lit: 0 });
  });
  home(k, [[-684.7, -527.8], [-671.4, -527.9], [-671.5, -533.8], [-684.6, -533.8]], 8.6, 0x43332f, 3, (S, l) => { // black brown brick, an arch of stone below, a white bay above
    course(S, 8.3, l, 0.5, 0x5b5a58, 0.4); course(S, 7.6, l, 0.24, st, 0.08); course(S, 5.0, l, 0.2, st, 0.08); course(S, 1.7, l, 0.4, st, 0.16); light(S, 5.4, 1.9, 0.95, 1.8, { frame: WHITE, trim: st, head: 0.26 }); light(S, 1.7, 1.9, 1.05, 2.4, { rows: 1, frame: WHITE, glass: 0x3a2620, sill: false, lit: 0 }); light(S, 2.0, -1.1, 2, 2.3, { arch: true, cols: 3, rows: 2, frame: WHITE, trim: st }); arc(S, 0, 3.3, -1.1, 1, 1.6, 0.14, st, CUT, 0, Math.PI, 8); light(S, 0.5, -1.1, 1.8, 0.8, { cols: 2, rows: 1, frame: 0x8f9794, sill: false });
    S.cyl(0, -1.1, 4.9, 5.4, 0.7, 1.15, 8, WHITE); S.cyl(0, -1.1, 5.4, 7.3, 1.1, 1.1, 8, 0x5a6a74, M.GLASS, false); for (const v of [5.5, 6.2, 7.2]) S.cyl(0, -1.1, v - 0.12, v + 0.12, 1.18, 1.18, 8, WHITE, 0, false); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 4; S.box(Math.cos(a) * 1.12, 6.3, -1.1 + Math.sin(a) * 1.12, 0.12, 1.9, 0.12, WHITE, 0, 'tb'); } S.cyl(0, -1.1, 7.3, 8.2, 1.3, 0.05, 8, 0x5f7c8c, M.SHINGLE);
  });
  home(k, [[-684.9, -523.9], [-684.7, -511.6], [-664, -511.8], [-664, -524.1]], 8.9, 0x893f34, 0, (S, l, _i, p) => { // red brick for two families, one round doorway of brick in the middle, bands of stone
    for (const [v, h] of [[1.8, 0.4], [5.0, 0.36], [6.9, 0.2]]) course(S, v, l, h, st, 0.1); course(S, 7.9, l, 0.24, WHITE, 0.2); course(S, 8.7, l, 0.5, 0x7a382e, 0.3); face(S, 0.05, -l / 2, l / 2, -1, 1.6, 0x74382f, M.HEWN); for (const s of [1, -1]) { S.box(0.25, 4.45, s * 4.2, 0.5, 9.3, 3.6, 0x893f34, B, 'kbt'); for (const [v, h] of [[1.8, 0.4], [5.0, 0.36], [6.9, 0.2]]) S.box(0.3, v, s * 4.2, 0.6, h, 3.7, st, CUT, 'k'); light(S, 2.2, s * 4.2, 2.2, 2.3, { cols: 2, rows: 2, frame: 0x8f9aa0, trim: st, x: 0.5 }); light(S, 5.4, s * 4.2, 1.9, 1.5, { cols: 2, rows: 2, frame: WHITE, trim: st, x: 0.5 }); p.bump(0, 0.5, s * 4.2 - 1.8, s * 4.2 + 1.8, -1, 8.9); }
    for (const z of [-1.4, 0, 1.4]) light(S, 5.5, z, 0.7, 1.3, { frame: 0x8f9aa0, trim: st }); light(S, 1.7, 0, 2, 2.7, { arch: true, cols: 2, rows: 1, frame: 0x3a2620, glass: 0x2a2220, sill: false, lit: 0 }); arc(S, 0, 3.4, 0, 1, 1.75, 0.2, 0x7a382e, B, 0, Math.PI, 10);
  });
  home(k, [[-684.9, -503.1], [-684.5, -489.9], [-668.6, -490.3], [-669, -503.2]], 8, 0x937a55, 0, (S, l) => { // yellow brick with a white porch
    course(S, 7.6, l, 0.6, 0x7f5a3c, 0.3); course(S, 1.4, l, 0.24, st, 0.08); for (const z of [-4.6, -1.8, 1.8, 4.6]) light(S, 5, z, 1.05, 1.75, { trim: st, head: 0.24 }); for (const z of [-4.4, 4.4]) light(S, 1.8, z, 1.9, 1.9, { cols: 2, trim: st, head: 0.24 }); light(S, 1.25, 0, 1.1, 2.3, { rows: 1, glass: 0x3a2620, sill: false, lit: 0 });
  });
  porch(k, -536.2, 1.7, 0x8fa9bb, 0x8a6660); porch(k, -532.7, 1.65, 0x8fa9bb, 0x8a6660); porch(k, -496.5, 1.2, 0x8fa9bb, 0xb5aea0); { const q = k.at(-684.75, -517.75, Math.PI, k.ground(-687.5, -517.8)); q.floor(0, -1.4, 1.2, 1.4, 1.65, 0x6a3a34, CUT, 1.9); steps(q, 1.2, 3.0, 1.65, 0, 2.6, 0x6a3a34, [1.2, -1.2], false); }
}


/** People in warm colours who lift their arms, a sun behind them: a wall painting of our own in the place of the real one. */
const dance = (n: number): Draw => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, ['#f0b93c', '#d8672f', '#3f6fa8'][n % 3]); g.addColorStop(1, ['#b8452c', '#f0c04a', '#e39a3c'][n % 3]); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,236,180,.55)'; c.beginPath(); c.arc(w * 0.5, h * 0.3, h * 0.24, 0, 7); c.fill();
  c.lineCap = 'round'; c.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const x = w * (0.22 + i * 0.28), s = h * (0.9 + ((i + n) % 2) * 0.12), y = h, skin = ['#6b3d28', '#a5673f', '#3d2419', '#c88a5c'][(i + n) % 4], cloth = ['#2f5fa0', '#c23a2e', '#efe3c4', '#3d8a5a', '#e8a22e'][(i * 2 + n) % 5];
    c.strokeStyle = skin; c.lineWidth = s * 0.055; const a = ((i + n) % 3) * 0.05; c.beginPath(); c.moveTo(x, y - s * 0.52); c.quadraticCurveTo(x - w * 0.1, y - s * 0.62, x - w * (0.08 + a), y - s * 0.86); c.moveTo(x, y - s * 0.52); c.quadraticCurveTo(x + w * 0.1, y - s * 0.6, x + w * (0.1 - a), y - s * 0.82); c.stroke(); c.fillStyle = cloth; c.beginPath(); c.moveTo(x - w * 0.04, y - s * 0.55); c.lineTo(x + w * 0.04, y - s * 0.55); c.lineTo(x + w * 0.13, y); c.lineTo(x - w * 0.13, y); c.fill(); c.fillStyle = skin; c.beginPath(); c.ellipse(x + w * 0.01, y - s * 0.66, s * 0.055, s * 0.07, 0.1, 0, 7); c.fill(); }
};
/** Pointed window in the frame of a wall: glass, a stone frame, two bars. */
function pointed(S: Shape, x: number, y: number, z: number, w: number, h: number, trim: number, frame = 0.16) {
  const r = w / 2, s = y + h - r * 1.6, t = (e: number, d: number, c: number, m = 0) => { S.quad([d, y, z + r + e], [d, y, z - r - e], [d, s, z - r - e], [d, s, z + r + e], c, m); S.quad([d, s, z + r + e], [d, s, z - r - e], [d, s + r * 1.05 + e * 0.6, z - r * 0.62 - e * 0.7], [d, s + r * 1.05 + e * 0.6, z + r * 0.62 + e * 0.7], c, m); S.quad([d, s + r * 1.05 + e * 0.6, z + r * 0.62 + e * 0.7], [d, s + r * 1.05 + e * 0.6, z - r * 0.62 - e * 0.7], [d, y + h + e, z], [d, y + h + e, z], c, m); };
  t(frame, x + 0.03, trim, CUT); t(0, x + 0.05, 0x4a4a62, M.WINDOW); face(S, x + 0.07, z - 0.04, z + 0.04, y, y + h - 0.1, trim); for (let v = y + 1.1; v < s; v += 1.1) face(S, x + 0.065, z - r, z + r, v - 0.025, v + 0.025, 0x3a3f42);
}
/** Holy Covenant on Diversey at Wilton, after pictures on the pages of the parish: red brick with a foot of pale stone, a tower on the corner with the door under it, a roof of shingles that comes down
 *  low, with small pointed dormers, and a painted wall along Wilton. */
export function covenant(k: Kit) {
  const br = 0x87493c, st = 0xbab19c, sh = 0x786d62, y = k.ground(-205, -1400), E = 4.7, RT = 13.4, X = -202.6, p = k.at(X, -1380, 0, y), D = p.draw, W0 = -6.5, W1 = 6.7, N = -15.6, S0 = 16.3;
  const ringN: XZ[] = [[W0, N], [W0, S0], [W1, S0], [W1, N]]; p.block(ringN, -1, E);
  ringN.forEach((a, i) => { const b = ringN[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); face(D, 0, -l / 2, l / 2, -1, E, br, B); if (i !== 2) { face(D, 0.05, -l / 2, l / 2, -1, 0.9, st, M.STONE); course(D, 0.95, l, 0.16, st, 0.12); } if (i === 1 || i === 3) for (const z of [-3.6, 0, 3.6]) { pointed(D, 0, i === 3 ? 2.2 : 1.6, z, 1.25, i === 3 ? 3.4 : 2.6, st); } if (i === 2) for (const z of [-10, -5, 0, 5, 10]) pointed(D, 0, 1.6, z, 1.2, 2.6, st); });
  // Wilton: pointed windows with paintings between them.
  p.frame(W0, 0, 0, Math.PI); for (let j = 0; j < 5; j++) { const z = 7.6 - j * 4.4; if (j) pointed(D, 0, 1.3, z + 2.2, 1.3, 2.9, st); p.board(2.5, 3.5, dance(j), 0.06, 2.75, z, { on: true, px: 60 }); } p.frame();
  roofed(p, [0.1, N], [0.1, S0], 6.7, E, RT, sh, M.SHINGLE, { wall: br, wallCode: B, over: 0.3 });
  const at = (h: number) => 6.7 * (1 - (h - E) / (RT - E)); for (const s of [1, -1]) for (const z of [-6.5, -1.5, 3.5]) { const h = 7.4, x = 0.1 + s * (at(h) + 0.05), t = 1.5, b = 0.1 + s * at(h + t); D.quad([x, h, z + 1], [x, h, z - 1], [x, h + t, z], [x, h + t, z], 0x4a5a52, M.WINDOW, true); for (const e of [1, -1]) { D.quad([x + s * 0.15, h - 0.1, z + e * 1.15], [x + s * 0.15, h + t + 0.1, z], [b, h + t + 0.1, z], [0.1 + s * at(h), h - 0.1, z + e * 1.15], sh, M.SHINGLE, true); D.beam([x + s * 0.1, h - 0.05, z + e * 1.08], [x + s * 0.1, h + t + 0.05, z], 0.12, 0x4f463e); } } // dormers
  // A cross gable toward Wilton near the south end, and the gable on Diversey with three lancets.
  { const z = 11.8; D.quad([W0 - 0.35, E - 0.6, z - 3.4], [W0 - 0.35, E - 0.6, z + 3.4], [W0 - 0.35, 10.6, z], [W0 - 0.35, 10.6, z], br, B, true); D.box(W0 - 0.17, (E - 1.6) / 2, z, 0.34, E + 0.4, 6.8, br, B, 'b'); for (const e of [1, -1]) { D.quad([W0 - 0.5, E - 0.7, z + e * 3.6], [W0 - 0.5, 10.75, z], [-1.4, 10.75, z], [-6, E - 0.2, z + e * 3.6], sh, M.SHINGLE, true); D.beam([W0 - 0.5, E - 0.7, z + e * 3.6], [W0 - 0.5, 10.8, z], 0.3, st, CUT); } p.frame(W0 - 0.35, 0, z, Math.PI); pointed(D, 0, 5, 0, 1.6, 3.4, st); p.frame(); }
  p.frame(0, 0, N, Math.PI / 2); for (const [z, h] of [[-3.0, 4.0], [-1.2, 5.2], [0.6, 4.0]]) pointed(D, 0.02, 5.9, z, 1.0, h, st); for (const e of [1, -1]) D.beam([0.05, E, e * 6.8 - 0.1], [0.05, RT + 0.15, -0.1], 0.36, st, CUT); p.frame();
  // The little turret at the far corner, the tower on the near one.
  { const x = W1 - 0.4, z = N - 0.3; D.cyl(x, z, -1, 7.8, 1.25, 1.25, 8, br, B, false); D.cyl(x, z, 7.7, 8, 1.4, 1.4, 8, st, CUT); D.cyl(x, z, 8, 11.2, 1.45, 0.05, 8, 0x5d6a70, M.SHINGLE); p.post(x, z, 1.25, -1, 8); }
  const tx = -3.9, tz = -14.4, h = 2.75; p.block([[tx - h, tz - h], [tx - h, tz + h], [tx + h, tz + h], [tx + h, tz - h]], -1, 16.4); square(D, tx, tz, -1, 6, h + 0.12, h + 0.12, st, M.STONE); square(D, tx, tz, 6, 13.4, h, h, br, B); square(D, tx, tz, 13.4, 16.2, h - 0.5, h - 0.5, 0x2f2a28); for (const a of [1, -1]) for (const b of [1, -1]) D.box(tx + a * (h - 0.35), 14.8, tz + b * (h - 0.35), 0.7, 2.9, 0.7, br, B, 'bt'); square(D, tx, tz, 16.1, 16.5, h + 0.55, h + 0.55, 0x5b4238, 0, 0, true); square(D, tx, tz, 16.5, 20.6, h + 0.5, 0.05, 0x6d463a, M.SHINGLE); D.ball(tx, 20.7, tz, 0.16, 0.3, 0.16, 6, 0x5b4238);
  for (let i = 0; i < 4; i++) { p.frame(tx + Math.cos((i * Math.PI) / 2) * h, 0, tz - Math.sin((i * Math.PI) / 2) * h, (i * Math.PI) / 2); course(D, 6, h * 2, 0.3, st, 0.2); course(D, 13.3, h * 2, 0.36, st, 0.2); for (const z of [-0.6, 0.6]) D.box(-0.25, 14.8, z, 0.4, 2.8, 0.3, br, B, 'bt'); if (i === 1 || i === 2) { for (const z of [-0.75, 0.75]) pointed(D, 0, 7, z, 0.9, 5.4, st, 0.12); if (i === 2) pointed(D, 0.12, 1.6, 0, 1.1, 2.9, 0xd2c9b4); } }
  { p.frame(tx, 0, tz - h, Math.PI / 2); pointed(D, 0.12, 0.3, 0, 2.2, 4.2, 0xd2c9b4, 0.34); D.box(0.22, 1.5, 0, 0.12, 2.6, 2.1, 0x9c2c22, M.BOARDS, 'kb'); face(D, 0.29, -0.03, 0.03, 0.2, 2.8, 0x4a1712); p.thin.quad([0.2, 4.8, 0], [1.6, 3.2, 1.35], [1.6, 3.2, -1.35], [0.2, 4.8, 0], 0x23264f, M.FABRIC); for (const s of [1, -1]) p.thin.quad([0.2, 4.8, 0], [0.2, 2.9, s * 1.4], [1.6, 2.9, s * 1.35], [1.6, 3.2, s * 1.35], 0x23264f, M.FABRIC); p.thin.quad([1.6, 2.9, 1.35], [1.6, 2.9, -1.35], [1.6, 3.25, -1.35], [1.6, 3.25, 1.35], 0x23264f, M.FABRIC); p.board(2.5, 0.3, (c, w, v) => { c.fillStyle = '#23264f'; c.fillRect(0, 0, w, v); write(c, 'HOLY COVENANT', w / 2, v / 2, w * 0.9, v * 0.66, '#f1efe8', { font: SERIF, weight: 700 }); }, 1.63, 3.07, 0, { on: true, px: 100 }); D.box(0.6, 0.1, 0, 1.2, 0.4, 3, st, CUT, 'kb'); p.frame(); }
}

/** The Porter, 2023, in the triangle of Lincoln, Halsted and Fullerton, after pictures from the year it was finished: five storeys of orange red brick like the bow of a ship, deep balconies cut into both
 *  long sides, tall slots of glass at uneven distances, shops behind glass below, a low part at its back. */
export function porter(k: Kit) {
  const y = k.ground(93, -631), H = 19, F = 5, br = 0x91503c, gl = 0x3f5a68, main: XZ[] = [[53.9, -665.1], [91.56, -629.37], [90.36, -691.18], [75.2, -690.8]], low: XZ[] = [[47.41, -671.33], [53.9, -665.1], [75.2, -690.8], [66.16, -690.54]];
  body(k, { ring: low, y, h: 5.2, wall: br, parapet: 0.5, coping: blk }, (S, l, i) => { brick(S, l, 5.2, br); if (i === 0) light(S, 0.2, 0, 4.4, 2.8, { cols: 3, rows: 1, frame: blk, glass: gl, sill: false }); });
  body(k, { ring: main, y, h: H, wall: br, parapet: 0.9, coping: blk }, (S, l, i, p) => {
    brick(S, l, H, br); const long = i < 2, Z = (t: number) => (i === 0 ? -l / 2 + t : l / 2 - t), row = (t: number, w: number, lo = 0, hi = 4) => { for (let f = lo; f < hi; f++) light(S, F + 0.35 + f * 3.35, Z(t), w, 2.9, { cols: w > 1.6 ? 2 : 1, rows: 1, frame: blk, glass: gl, sill: false, seed: i * 5 + t }); };
    if (!long) { for (const z of spots(l, 5)) for (let f = 0; f < 4; f++) light(S, F + 0.5 + f * 3.35, z, f % 2 ? 1.2 : 1.6, 2.3, { cols: 1, rows: 1, frame: blk, glass: gl, sill: false, seed: i }); if (i === 3) for (const z of [-l * 0.28, l * 0.28]) for (let f = 0; f < 4; f++) { S.box(1, F + 0.2 + f * 3.35, z, 2, 0.16, 3.6, blk); for (const e of [1, -1]) S.box(1, F + 0.8 + f * 3.35, z + e * 1.78, 2, 1.05, 0.05, blk, M.MESH); S.box(1.98, F + 0.8 + f * 3.35, z, 0.05, 1.05, 3.6, blk, M.MESH); } return; }
    // Shops: glass from pier to pier. Over them the cut balconies, dark inside, with rails of glass; slots between.
    const n = Math.round(l / 6.5); bays(S, l, n, [{ y: 0.35, w: l / n - 0.8, h: 3.4, cols: 4, rows: 1, frame: blk, glass: 0x4c5a5e, lit: 0.8, sill: false }]);
    for (const t0 of [3.2, 31]) for (let f = 0; f < 4; f++) { const w = t0 < 5 ? 7 : 8.6, v = F + 0.3 + f * 3.35, z = Z(t0 + w / 2); face(S, 0.03, z - w / 2, z + w / 2, v, v + 2.85, 0x2b2624); light(S, v + 0.05, z, w * 0.7, 2.5, { cols: 4, rows: 1, frame: blk, glass: gl, sill: false, x: 0.02, lit: 0.6, seed: f + t0 }); face(S, 0.11, z - w / 2, z + w / 2, v, v + 1.05, 0x6f8f9c, M.GLASS); S.box(0.1, v + 1.07, z, 0.08, 0.07, w, blk, 0, 'k'); }
    row(12.6, 2.4); row(17.6, 0.8); row(20.4, 0.8, 1); row(24.6, 0.8); row(26.6, 0.8, 0, 3); row(29, 1.6); row(42.2, 0.7); row(45.4, 1.7); if (l > 56) { row(50, 0.8); row(54, 1.8); row(58.4, 0.8); }
    for (const t of [1.6, 15.2, 27.8]) { const z = Z(t); for (let v = F + 0.4; v < H - 1.6; v += 0.34) for (let j = 0; j < 4; j++) face(S, 0.02, z - 0.72 + j * 0.4 + (Math.round(v * 3) % 2) * 0.12, z - 0.56 + j * 0.4 + (Math.round(v * 3) % 2) * 0.12, v, v + 0.1, 0x4d2a21); } // brick laid with holes
    if (i === 1) p.board(3.4, 0.4, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'THE PORTER', w / 2, h / 2, w * 0.96, h * 0.84, '#ece6da', { font: SERIF, weight: 700, lit: true }); }, 0.1, 4.35, Z(42), { on: true, cut: true, px: 80 });
  });
}
