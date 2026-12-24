import { M } from '../../game/art';
import { arc, steps } from '../exteriors/masonry';
import { SERIF, write, type Kit } from '../exteriors/kit';
import { type XZ } from '../exteriors/roofs';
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

