import * as THREE from 'three';
import { M } from '../../game/art';
import type { World } from '../../world/world';
import { GRASS } from './ground';
import { Kit, PAINT, UP, frames, shade } from './kit';
import { BOARD, DIAMOND, FENCE, FIELD, FRAMES, LOWROOF, MAST, OX, OZ, ROOF, SCREENS, S_BACK, S_WALL, TOWERS, at, fromHome, inside, street, wallAt, type P2 } from './plan';
import { lowRoofY, roofY } from './roof';

/** The park as one sees it from more than half a kilometre away: one mesh with 1,700 triangles. It takes the place of the
 *  plain box in the distant layer, and stays until all parts of the real one stand. The distant ground runs through the
 *  building at street level, so everything low is lifted above it. */
const LIFT = 11;

export function distant(): Kit {
  const K = new Kit(), D = K.draw, F = FRAMES, green = shade(PAINT.steel, 0.95), cream = shade(PAINT.cream, 0.95), seats = 0x3c6a50, low = (k: number) => street(k) - 1.5;
  // Street side: stucco with the tiles and the brick band, steel, the open gallery, the pale band under the eave; then both roofs and the back of the upper deck.
  K.face(0, F, S_WALL, low, 11.4, 0xcdc6b4, 0, true).face(0, F, S_WALL + 0.4, 11.4, 12.3, 0x9a4a3a, 0, true).face(0, F, S_WALL, 12.3, 15.2, 0xcdc6b4, 0, true).face(0, F, S_WALL, 15.2, 15.8, PAINT.brick, 0, true).face(0, F, S_WALL, 15.8, 17.4, green, 0, true).face(0, F, S_WALL, 17.4, 20.7, 0x2f3029, M.TAIL, true).face(0, F, S_WALL + 0.4, 20.7, 21.8, 0xe3dfd2, 0, true).face(0, F, S_WALL + 0.4, 21.8, 22.2, green, 0, true);
  K.sheet(0, F, S_BACK, LOWROOF[1][0], lowRoofY, PAINT.roof).face(0, F, 18.2, 23.6, 32.4, green, 0, true);
  for (const [a, b] of [[ROOF[0], ROOF[1]], [ROOF[1], ROOF[2]]]) K.sheet(0, F, a[0], b[0], roofY, PAINT.roof);
  // Field side: the lower deck, the front of the upper deck with its windows, and the seats above it in the shade of the roof.
  const f = frames(0, F), deck = (k: number, s: number) => Math.max(LIFT, 9.6 + (s - 3) * 0.32 + (k < 5 ? (5 - k) * 0.5 : k > 47 ? (k - 47) * 0.5 : 0));
  for (let i = 0; i + 1 < f.length; i++) { const [a, b] = [f[i], f[i + 1]], q = (k: number, s: number) => K.p(k, s, deck(k, s)); D.quad(q(a, wallAt(a)), q(a, 7), q(b, 7), q(b, wallAt(b)), seats); D.quad(q(a, 7), q(a, 17.7), q(b, 17.7), q(b, 7), shade(seats, 0.6)); }
  K.face(0, F, -0.8, 17.3, 18, cream).face(0, F, -0.8, 18, 19.6, 0x3a3a34, M.TAIL).face(0, F, -0.8, 19.6, 21.5, green).sheet(0, F, -0.8, 17.7, (_, s) => 20.9 + (s + 0.8) * 0.525, shade(seats, 0.62)).sheet(0, F, -0.8, 18.2, (_, s) => 17.3 + (s + 0.8) * 0.68, shade(PAINT.cream, 0.45), 0, true);
  // Both ends of the stands.
  for (const [k, right] of [[0, false], [F, true]] as const) {
    K.end(k, 17.7, S_WALL, 5, 16.9, PAINT.brick, 0, right).end(k, 17.7, S_WALL, 16.9, lowRoofY, green, 0, right).end(k, wallAt(k), 17.7, 5, deck, PAINT.brick, 0, right);
    for (const back of [right, !right]) K.end(k, -0.8, 17.7, (_, s) => 20.3 + (s + 0.8) * 0.5, (_, s) => 21.3 + (s + 0.8) * 0.53, green, 0, back);
  }
  field(K); outfield(K); boards(K); towers(K);
  // The offices on Gallagher Way and the red sign over the main gate.
  for (const [y0, y1, c] of [[7, 11, PAINT.brick], [11, 17, cream]] as const) D.box(-553.5 - OX, (y0 + y1) / 2, -3133.5 - OZ, 8.6, y1 - y0, 41, c, 0, 'b');
  { const p = K.p(26, S_WALL + 1, 13.6), [ax, az] = at(25.5, S_WALL), [bx, bz] = at(26.5, S_WALL); D.at(p[0], 0, p[2], Math.atan2(-(bz - az), bx - ax)); D.box(0, 17.2, 0, 10.6, 6.4, 1, 0xc5322f, M.SIGN, 'b'); D.at(0, 0, 0, 0); }
  return K;
}

/** Flat shape with holes, seen from above. */
function flat(K: Kit, ring: P2[], holes: P2[][], y: number, color: number, code = 0) {
  const v = (r: P2[]) => r.map((p) => new THREE.Vector2(p[0], p[1])), all = [ring, ...holes].flat();
  for (const t of THREE.ShapeUtils.triangulateShape(v(ring), holes.map(v))) {
    const [a, b, c] = t.map((i) => all[i]), up = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0, q = (up ? [a, b, c] : [a, c, b]).map((p) => K.w(p[0], y, p[1]));
    K.draw.quad(q[0], q[1], q[2], q[2], color, code);
  }
}
function field(K: Kit) {
  // The dirt of the infield is an arc round the mound, with the grass of the diamond in it.
  const r = DIAMOND.dirtR, dirt: P2[] = [fromHome(-3.4, 0), ...Array.from({ length: 13 }, (_, i): P2 => { const a = -1.45 + (2.9 * i) / 12; return fromHome(18.44 + Math.cos(a) * r, Math.sin(a) * r); })], grass: P2[] = [[2.2, 0], [19.4, -17.2], [36.6, 0], [19.4, 17.2]].map(([f, s]) => fromHome(f, s));
  flat(K, FIELD, [GRASS], LIFT, 0x9a6a49); flat(K, GRASS, [dirt], LIFT, 0x5f9440, M.MOWN); flat(K, dirt, [grass], LIFT, 0xa5714b); flat(K, grass, [], LIFT, 0x5f9440, M.MOWN);
}

/** Bleachers from the wall up to their back row, the walkway behind them, and the walls on Waveland and Sheffield. */
function outfield(K: Kit) {
  const D = K.draw, brick = PAINT.brick, seats = 0x35604a, S: [P2, P2, number, P2][] = [
    [[-495.6, -3208.9], [-495.6, -3215.4], 13, [-495.6, -3221.1]], [[-466.9, -3207], [-466.9, -3217.7], 15.9, [-466.9, -3222.4]], [[-418.6, -3200.5], [-418.6, -3215.2], 15.9, [-418.6, -3223.2]], [[-405.8, -3195.4], [-399.6, -3212.4], 16.5, [-398, -3223.6]],
    [[-399, -3190.9], [-386, -3203.6], 17.5, [-380.5, -3221]], [[-392, -3182.8], [-376, -3192], 16, [-366, -3205]], [[-387.4, -3172.6], [-372.9, -3172.6], 16.3, [-365.2, -3172.6]], [[-382.5, -3139.4], [-370.3, -3139.4], 16.3, [-364.4, -3139.4]], [[-376.3, -3133], [-370.3, -3133], 13, [-364.2, -3133]], [[-376.3, -3113], [-370.3, -3113], 13, [-364.2, -3113]],
  ];
  for (let i = 0; i + 1 < S.length; i++) {
    const [a, b, y, c] = S[i], [d, e, z, g] = S[i + 1], w = K.w.bind(K);
    D.quad(w(e[0], z, e[1]), w(b[0], y, b[1]), w(a[0], LIFT, a[1]), w(d[0], LIFT, d[1]), i === 3 ? shade(seats, 0.6) : seats);
    D.quad(w(g[0], 14.1, g[1]), w(c[0], 14.1, c[1]), w(b[0], Math.min(y, 14.1), b[1]), w(e[0], Math.min(z, 14.1), e[1]), PAINT.concrete);
    D.quad(w(e[0], 12.5, e[1]), w(b[0], 12.5, b[1]), w(b[0], y, b[1]), w(e[0], z, e[1]), shade(PAINT.concrete, 0.8));
    // The walkway stands out over the sidewalk, so the wall below it is brick and the edge is green.
    D.quad(w(g[0], 4, g[1]), w(c[0], 4, c[1]), w(c[0], 12.4, c[1]), w(g[0], 12.4, g[1]), brick); D.quad(w(g[0], 12.4, g[1]), w(c[0], 12.4, c[1]), w(c[0], 14.1, c[1]), w(g[0], 14.1, g[1]), PAINT.steel);
  }
  // Seats under the scoreboard.
  { const [nx, nz] = [BOARD.nx, BOARD.nz], q = (f: number, o: number, y: number) => K.w(BOARD.x + nx * f - nz * o, y, BOARD.z + nz * f + nx * o); D.quad(q(13, 10.5, 15.8), q(13, -10.5, 15.8), q(-3, -10.5, 22.6), q(-3, 10.5, 22.6), seats); for (const s of [1, -1]) { const t = [q(13, 10.5 * s, 11), q(-3, 10.5 * s, 11), q(-3, 10.5 * s, 22.6), q(13, 10.5 * s, 15.8)]; if (s > 0) t.reverse(); D.quad(t[0], t[1], t[2], t[3], shade(PAINT.concrete, 0.75)); } D.quad(q(-3, 10.5, 11), q(-3, -10.5, 11), q(-3, -10.5, 22.6), q(-3, 10.5, 22.6), shade(PAINT.concrete, 0.7)); }
  // Walls of both corner yards.
  for (const [a, b, y] of [[[-505.4, -3218.3], [-540, -3217.4], 11.3], [[-540, -3217.4], [-549, -3208], 11.3], [[-366.65, -3073.2], [-366.65, -3114], 10.6]] as [P2, P2, number][]) for (const [p, q] of [[a, b], [b, a]]) D.quad(K.w(p[0], 4, p[1]), K.w(q[0], 4, q[1]), K.w(q[0], y, q[1]), K.w(p[0], y, p[1]), brick);
  for (let i = 0; i + 1 < FENCE.length; i++) { const p = FENCE[i], q = FENCE[i + 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.5) D.quad(K.w(p[0], LIFT - 1.7, p[1]), K.w(q[0], LIFT - 1.7, q[1]), K.w(q[0], LIFT + 0.7, q[1]), K.w(p[0], LIFT + 0.7, p[1]), 0x3f6a35, M.IVY); }
}

/** The scoreboard with its clock and mast, and both video boards. */
function boards(K: Kit) {
  const D = K.draw, B = BOARD, back = shade(PAINT.steel, 0.7);
  D.at(B.x - OX - (B.nx * B.depth) / 2, 0, B.z - OZ - (B.nz * B.depth) / 2, Math.atan2(B.nx, B.nz));
  D.box(0, (B.y0 + B.y1) / 2, 0, B.half * 2, B.y1 - B.y0, B.depth, back); D.quad([B.half * 0.98, B.y0, -B.depth / 2 - 0.1], [-B.half * 0.98, B.y0, -B.depth / 2 - 0.1], [-B.half * 0.98, B.y1, -B.depth / 2 - 0.1], [B.half * 0.98, B.y1, -B.depth / 2 - 0.1], 0xdcdeda); D.quad([5, 25.2, -B.depth / 2 - 0.2], [-6, 25.2, -B.depth / 2 - 0.2], [-6, 30, -B.depth / 2 - 0.2], [5, 30, -B.depth / 2 - 0.2], 0x1c2c55); D.box(0, 19, 0, B.half * 1.7, 9, 0.6, shade(back, 0.6), 0, 'tb'); D.quad([-1.5, 32, 0.4], [1.5, 32, 0.4], [1.5, 35, 0.4], [-1.5, 35, 0.4], 0xe8e6da, M.SIGN);
  D.at(0, 0, 0, 0);
  K.bar(K.w(MAST.x, MAST.y0, MAST.z), K.w(MAST.x, MAST.y1, MAST.z), 0.35, 0xe9e8e2);
  for (const s of SCREENS) {
    D.at(s.x - OX - s.nx, 0, s.z - OZ - s.nz, Math.atan2(s.nx, s.nz));
    D.box(0, (s.y0 + s.y1) / 2, 0, s.half * 2 + 1, s.y1 - s.y0 + 1, 1.6, back); D.box(0, s.y0 - 3, 0, s.half * 1.6, 7, 0.4, shade(back, 0.6), 0, 'tb'); D.quad([-s.half, s.y0, 0.85], [s.half, s.y0, 0.85], [s.half, s.y1, 0.85], [-s.half, s.y1, 0.85], 0x1c4650, M.SIGN);
    D.at(0, 0, 0, 0);
  }
}

/** Light towers: posts, two walkways, and one bright band for the three rows of lamps. */
function towers(K: Kit) {
  const c = 0xcfd2cc;
  for (const [a, b] of TOWERS) {
    for (let k = a; k <= b; k++) { K.strip(K.p(k, 10.1, 34.4), K.p(k, 10.1, 43), 0.42, face(k), c); K.strip(K.p(k, 10.7, 42.5), K.p(k, 17.6, 34), 0.3, UP, c); }
    for (const y of [36.9, 39.5, 42.4]) for (const [p, q] of pairs(a, b)) K.strip(K.p(p, 10.2, y), K.p(q, 10.2, y), y > 42 ? 0.3 : 0.22, face(p), c);
    for (const [p, q] of pairs(a - 0.42, b + 0.42)) { K.draw.quad(K.p(q, 9.9, 43.6), K.p(p, 9.9, 43.6), K.p(p, 9.1, 46.4), K.p(q, 9.1, 46.4), 0xd9dace, M.SIGN); K.draw.quad(K.p(p, 10.1, 43.6), K.p(q, 10.1, 43.6), K.p(q, 9.3, 46.4), K.p(p, 9.3, 46.4), c); }
  }
}
const face = (k: number) => { const [ax, az] = at(k, 0), [bx, bz] = at(k, 1); return [bx - ax, 0, bz - az]; };
const pairs = (a: number, b: number) => { const f = frames(a, b); return f.slice(1).map((v, i): P2 => [f[i], v]); };

/** Ground plan of the plain box in the distant layer. It reaches a little beyond the walls. */
const PLAN: P2[] = [...Array.from({ length: 27 }, (_, i) => at(i * 2, i > 3 && i < 10 ? 38.5 : 32)), [-362.8, -3066], [-362.8, -3207], [-376, -3226], [-512, -3226], [-552, -3224]];
/** Take that box out of the distant layer. `count` hears how many triangles went, once for every tile. */
export function unbox(w: World, count: (n: number) => void) {
  const one = (o: THREE.Object3D) => {
    if (!(o instanceof THREE.Mesh) || !o.geometry.getAttribute('fst') || Math.hypot(o.position.x - OX, o.position.z - OZ) > 1500) return;
    const P = o.geometry.getAttribute('position'), I = o.geometry.index as THREE.BufferAttribute, X = o.position.x, Z = o.position.z; let n = 0;
    for (let t = 0; t < I.count; t += 3) {
      const v = [I.getX(t), I.getX(t + 1), I.getX(t + 2)];
      if (v[0] === v[1] || Math.abs(P.getX(v[0]) + X - OX) > 110 || Math.abs(P.getZ(v[0]) + Z - OZ) > 110 || !v.every((i) => inside(PLAN, P.getX(i) + X, P.getZ(i) + Z))) continue;
      I.setX(t + 1, v[0]); I.setX(t + 2, v[0]); n++;
    }
    if (n) { I.needsUpdate = true; count(n); }
  };
  w.root.children.forEach(one); w.onFar.push(one); // some tiles come after the start
}
