import earcut from 'earcut';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { horse, person } from './figures';
import { box, railing, type Kit, type Place } from './kit';
import { band } from './roofs';
import { BRONZE, cut } from './statues';

const G = M.GLOSS;

/** Level surface over a world outline: drawn and walked on. */
export function slab(p: Place, ring: [number, number][], y: number, color: number, code: number, th = 0.3) {
  const flat = ring.flat(), t = earcut(flat), D = p.draw, L = ring.map(([x, z]) => p.local(x, p.y + y, z));
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]].map((e) => L[e]), up = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]) < 0;
    if (up) D.quad(a, b, c, c, color, code); else D.quad(a, c, b, b, color, code);
    const w = [t[i], t[i + 1], t[i + 2]].map((e) => [ring[e][0], p.y + y, ring[e][1]]);
    p.floors.tri3(w[0], w[1], w[2], th, C.PAVED);
  }
}

/** Arch in a wall that looks along +x: stones around the opening, the dark hollow behind it, an iron gate. */
function arch(p: Place, x: number, z: number, y0: number, w: number, spring: number, deep: number, stone: number) {
  const D = p.draw, r = w / 2, N = 11, dark = 0x4d463e, g = x - Math.min(0.35, deep * 0.4);
  for (let i = 0; i < N; i++) {
    const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, q = (t: number, e: number, u: number) => [x + u, spring + Math.sin(t) * e, z + Math.cos(t) * e], c = i % 2 ? stone : 0x9d9282;
    D.quad(q(b, r, 0.14), q(b, r + 0.75, 0.14), q(a, r + 0.75, 0.14), q(a, r, 0.14), c, M.ROCK);
    D.quad(q(b, r, 0.14), q(b, r, -deep), q(a, r, -deep), q(a, r, 0.14), dark, M.STONE, true); // the vault
    D.quad(q(a, r + 0.75, 0.14), q(a, r + 0.75, -0.05), q(b, r + 0.75, -0.05), q(b, r + 0.75, 0.14), c, 0, true);
    D.quad(q(a, 0, -deep), q(a, r, -deep), q(b, r, -deep), q(b, 0, -deep), 0x2a2622, 0, true);
  }
  for (const s of [r - 0.015, 0.015 - r]) D.quad([x + 0.14, y0, z + s], [x - deep, y0, z + s], [x - deep, spring, z + s], [x + 0.14, spring, z + s], dark, M.STONE, true);
  D.quad([x - deep, y0, z + r], [x - deep, y0, z - r], [x - deep, spring, z - r], [x - deep, spring, z + r], 0x2a2622, 0, true);
  for (let i = 0; i <= 12; i++) { const u = -r + (w * i) / 12, h = spring + Math.sqrt(Math.max(0, r * r - u * u)); D.beam([g, y0, z + u], [g, h, z + u], 0.06, 0x1f2224); }
  for (const h of [y0 + 0.4, y0 + 1.6, spring]) D.beam([g, h, z - r], [g, h, z + r], 0.07, 0x1f2224);
}

/** The Grant Monument. The lawn behind it is one storey above the drive in front, so it is a terrace with a great arch. */
export function grant(k: Kit) {
  const ring: [number, number][] = [[1571.9, 256.5], [1573.1, 261.6], [1573.1, 265.1], [1572.2, 267.8], [1574.6, 272.1], [1577.2, 281.5], [1577.8, 286.3], [1581.5, 290.1], [1582.9, 295.1], [1601.7, 290], [1602.1, 288.6], [1601.6, 287], [1600.4, 286.2], [1597.7, 287], [1594.7, 275.8], [1591.9, 267], [1588.1, 255.8], [1590.8, 255], [1591.7, 253.6], [1591.2, 251.7], [1589.6, 250.7]];
  const y = 4, top = 8.95 - y, p = k.at(1593.3, 271.4, 0.308, y), D = p.draw, wall = 0xb6ad9f, n = ring.length;
  // The floor stops short behind the opening of the arch, which reaches up past it.
  const back = (z: number): [number, number] => { const [X, , Z] = p.world(-1.2, 0, z); return [X, Z]; };
  slab(p, [...ring.slice(0, 15), back(4.6), back(-4.6), ...ring.slice(15)], top, 0xc2b9a8, M.CONCRETE);
  p.block(ring.map(([x, z]): [number, number] => { const [u, , v] = p.local(x, 0, z); return [u, v]; }), -2.5, top - 0.3); // nobody belongs under it
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n], [ax, , az] = p.local(a[0], 0, a[1]), [bx, , bz] = p.local(b[0], 0, b[1]), front = [4, 5, 9, 10, 11, 13, 14, 15, 17, 18, 19].includes(i), h = front ? top + 0.95 : top; // open where the lawns and the mapped stairs come up to it
    if (i === 14) return; // the great arch stands here
    D.quad([ax, -1.6, az], [bx, -1.6, bz], [bx, h, bz], [ax, h, az], wall, M.ROCK);
    if (!front) { p.fence(ax, az, bx, bz, -1.6, top - 0.5); return; }
    const l = Math.hypot(bx - ax, bz - az), nx = (-(bz - az) / l) * 0.45, nz = ((bx - ax) / l) * 0.45;
    D.quad([bx - nx, top - 0.02, bz - nz], [ax - nx, top - 0.02, az - nz], [ax - nx, h, az - nz], [bx - nx, h, bz - nz], wall, M.ROCK);
    D.quad([ax, h, az], [ax - nx, h, az - nz], [bx - nx, h, bz - nz], [bx, h, bz], 0xc9c0ae, M.CONCRETE, true);
    for (const [u, w] of [[ax, az], [bx, bz]]) D.quad([u, top - 0.02, w], [u - nx, top - 0.02, w - nz], [u - nx, h, w - nz], [u, h, w], wall, M.ROCK, true); // ends
    p.block([[ax, az], [bx, bz], [bx - nx, bz - nz], [ax - nx, az - nz]], -1.6, h);
  });
  // The arch block: 9.4 m wide, 6 m deep, with buttresses.
  const H = 11.2, w = 9.4, d = 6.2, r = 2.5, sp = 3.9, c = 0xaca294;
  for (const s of [1, -1]) D.box(-d / 2 + 0.5, H / 2 - 0.8, s * (w / 2 - (w / 2 - r) / 2), d, H + 1.6, w / 2 - r, c, M.ROCK, 'tb');
  // Wall above the opening, front and back.
  for (const x of [0.5, -d + 0.5]) for (let i = 0; i < 10; i++) {
    const a = -r + (2 * r * i) / 10, b = a + (2 * r) / 10, h = (u: number) => sp + Math.sqrt(Math.max(0, r * r - u * u)), f = x > 0, q = [[x, h(b), b], [x, h(a), a], [x, H, a], [x, H, b]];
    if (f) D.quad(q[0], q[1], q[2], q[3], c, M.ROCK); else D.quad([x, top, a], [x, top, b], [x, H, b], [x, H, a], c, M.ROCK);
  }
  arch(p, 0.5, 0, -0.4, r * 2, sp, 1.5, 0xb5a996);
  p.block([[-d + 0.5, -w / 2], [0.5, -w / 2], [0.5, w / 2], [-d + 0.5, w / 2]], -1.6, H);
  D.box(-d / 2 + 0.5, H + 0.22, 0, d + 0.7, 0.5, w + 0.7, 0xb8ae9c, M.CONCRETE); D.box(-d / 2 + 0.5, H + 0.75, 0, d - 1.6, 0.6, w - 1.4, 0xa89d8c, M.STONE, 'b');
  p.block([[-d + 1.3, -w / 2 + 0.7], [-0.3, -w / 2 + 0.7], [-0.3, w / 2 - 0.7], [-d + 1.3, w / 2 - 0.7]], H, H + 1.05);
  for (const s of [1, -1]) { p.block([[0.3, s * (w / 2 - 0.55) - 0.55], [1.15, s * (w / 2 - 0.55) - 0.55], [1.15, s * (w / 2 - 0.55) + 0.55], [0.3, s * (w / 2 - 0.55) + 0.55]], -1.6, 9); D.box(0.75, 3.8, s * (w / 2 - 0.55), 0.8, 10.6, 1.14, 0xa59b8c, M.ROCK, 'b'); D.box(0.75, 9.25, s * (w / 2 - 0.55), 1, 0.35, 1.3, 0xb8ae9c, M.CONCRETE); }
  cut(p, 'GRANT', 3.4, 0.85, 0.54, 8.9, 0, '#aca294', '#3b342b');
  // Grant in the saddle, broadside to the drive.
  p.frame(-d / 2 + 0.5, H + 1.05, 0, -Math.PI / 2);
  horse(D, 2.05, BRONZE, G, { head: 0.25 });
  const K = 2.05, h = 1.6;
  person(D, { k: K, hips: [-0.02, h, 0], chest: [0.02, h + 0.49, 0], look: [0.25, 0.05], rf: [0.24, h - 0.8, 0.37], lf: [0.24, h - 0.8, -0.37], rk: [1, 0.2, 0.7], lk: [1, 0.2, -0.7], rh: [0.2, h + 0.12, 0.26], lh: [0.42, h + 0.2, -0.06] }, { skin: BRONZE, cloth: BRONZE, code: G, beard: true, hem: h - 0.36, flare: 1.35, hat: (S, a) => { band(S, a[0], a[2], a[1] + 0.02, a[1] + 0.08, 0.36, 0.34, 14, BRONZE, G); S.cyl(a[0], a[2], a[1] + 0.06, a[1] + 0.36, 0.2, 0.17, 12, BRONZE, G); } });
  p.frame();
  // West end of the passage, seen from the hollow in the lawn.
  const q = k.at(1575.9, 276.8, 0.308 + Math.PI, y);
  arch(q, 0.62, 0, -0.2, 3, 2.1, 0.5, 0xb5a996);
  q.block([[-0.8, -1.6], [0.4, -1.6], [0.4, 1.6], [-0.8, 1.6]], -1.5, 4.2);
}

/** The table with a move left to play, and how far the white rook has got: 1 when it has been played. */
export const CHESS = { x: 2073.68, z: 959.95, id: 'ext:chess' };
/** White to move and mate: the rook goes from its own back row to the other one. White sits towards -z. */
function endgame(k: Kit, p: Place, x: number, z: number) {
  const D = p.draw, s = 0.084, y = 0.803, W = 0xf3eee0, K = 0x2b2622;
  /** File 0..7 from the left of the board, row 1..8 from White's side. */
  const at = (f: number, r: number): [number, number] => [x + (f - 3.5) * s, z + (r - 4.5) * s];
  const pawn = (f: number, r: number, c: number) => { const [u, v] = at(f, r); D.cyl(u, v, y, y + 0.012, 0.026, 0.024, 9, c, G); D.cyl(u, v, y + 0.012, y + 0.045, 0.016, 0.01, 8, c, G); D.ball(u, y + 0.055, v, 0.016, 0.016, 0.016, 8, c, G); };
  const rook = (S: Shape, u: number, v: number, c: number) => { S.cyl(u, v, y, y + 0.014, 0.03, 0.028, 10, c, G); S.cyl(u, v, y + 0.014, y + 0.06, 0.02, 0.017, 10, c, G); S.cyl(u, v, y + 0.06, y + 0.085, 0.026, 0.026, 10, c, G); };
  const king = (f: number, r: number, c: number) => { const [u, v] = at(f, r); D.cyl(u, v, y, y + 0.014, 0.031, 0.029, 10, c, G); D.cyl(u, v, y + 0.014, y + 0.09, 0.022, 0.013, 10, c, G); D.cyl(u, v, y + 0.09, y + 0.11, 0.014, 0.024, 10, c, G); D.box(u, y + 0.128, v, 0.008, 0.036, 0.008, c, G); D.box(u, y + 0.13, v, 0.026, 0.008, 0.008, c, G); };
  for (const f of [5, 6, 7]) { pawn(f, 2, W); pawn(f, 7, K); }
  pawn(0, 3, W); pawn(1, 6, K); king(6, 1, W); king(6, 8, K); rook(D, ...at(0, 2), K);
  // The white rook is a part of its own, because it moves.
  const S = new Shape(), [u, v] = at(4, 1); rook(S, 0, 0, W); const m = solid(S), [X, Y, Z] = p.world(u, 0, v), [A, , B] = p.world(at(4, 8)[0], 0, at(4, 8)[1]);
  m.position.set(X - k.x, Y - k.y, Z - k.z); k.extra.push(m);
  let f = k.g.store.data.counts[CHESS.id] ? 1 : 0;
  k.each.push((dt) => { const to = k.g.store.data.counts[CHESS.id] ? 1 : 0; f += Math.sign(to - f) * Math.min(Math.abs(to - f), dt * 1.4); const e = f * f * (3 - 2 * f); m.position.set(X + (A - X) * e - k.x, Y - k.y + Math.sin(e * Math.PI) * 0.05, Z + (B - Z) * e - k.z); });
}

/** Chess Pavilion: a thin concrete roof on a few columns, stone boards, and two chess pieces taller than a person. */
export function chess(k: Kit) {
  const ring: [number, number][] = [[2070.1, 965.2], [2070.5, 967.3], [2072.6, 971], [2074.3, 972.5], [2077.5, 973.8], [2076.1, 954.9], [2073, 957.1], [2071.6, 958.8], [2070.6, 960.8]];
  const y = Math.max(...ring.map(([x, z]) => k.ground(x, z))) + 0.1, p = k.at(2074.6, 964.5, 0.07, y), D = p.draw, conc = 0xd3ccbd;
  const out = (r: number): [number, number][] => ring.map(([x, z]) => { const dx = x - 2075.6, dz = z - 964.4, l = Math.hypot(dx, dz); return [x + (dx / l) * r, z + (dz / l) * r]; });
  const edge = (R: [number, number][], a: number, b: number, color: number, code: number) => R.forEach(([x, z], i) => { const [u, w] = R[(i + 1) % R.length], A = p.local(x, 0, z), B = p.local(u, 0, w); D.quad([B[0], a, B[2]], [A[0], a, A[2]], [A[0], b, A[2]], [B[0], b, B[2]], color, code, true); });
  slab(p, out(0.5), 0, 0xc4bcad, M.CONCRETE, 0.5); edge(out(0.5), -0.8, 0, 0xb3ab9c, M.CONCRETE);
  // Roof: a flat slab, thinner at its rim.
  const R = out(1.5), flat = R.flat(), t = earcut(flat), L = R.map(([x, z]) => p.local(x, 0, z));
  for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i], t[i + 1], t[i + 2]].map((e) => L[e]), up = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]) < 0; for (const [h, s] of [[3.42, true], [3.14, false]] as const) { const T = (v: number[]) => [v[0], h, v[2]]; if (up === s) D.quad(T(a), T(b), T(c), T(c), conc, M.CONCRETE); else D.quad(T(a), T(c), T(b), T(b), conc, M.CONCRETE); } }
  edge(R, 3.14, 3.42, 0xe2dccf, 0);
  p.floors.poly(R.map(([x, z]) => [x, z] as [number, number]), y + 3.42, 0.28);
  for (const [x, z] of [[-3.1, -3.4], [-3.4, 3.2], [-0.9, -7.2], [-0.4, 7.2], [1.2, -3.6], [1.5, 3.6]]) p.column(x, z, 0, 3.16, 0.2, 0xbdb6a7, M.CONCRETE);
  // Tables with inlaid boards, stools beside them.
  const board = (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#cbc4b4'); const s = W / 10; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) box(c, s * (i + 1), s * (j + 1), s, s, (i + j) % 2 ? '#5b5348' : '#ece6d8'); };
  for (const [x, z] of [[-0.6, -4.6], [-0.4, 4.4], [1.7, -6.3], [2, 6.2]]) {
    p.box(x, 0.36, z, 0.36, 0.72, 0.36, 0xb1a999, M.CONCRETE, 'b'); p.box(x, 0.75, z, 0.92, 0.1, 0.92, 0xcbc4b4, M.CONCRETE);
    p.board(0.84, 0.84, board, x, 0.803, z, { lean: Math.PI / 2, key: 'chessboard' });
    for (const s of [1, -1]) p.column(x, z + s * 0.92, 0, 0.45, 0.2, 0xb8b0a1, M.CONCRETE);
    if (z === -4.6) { endgame(k, p, x, z); continue; }
    // A game that somebody left standing.
    for (let i = 0; i < 9; i++) { const u = ((i * 5) % 8) - 3.5, v = ((i * 3 + (x > 0 ? 1 : 0)) % 8) - 3.5, s = 0.084; D.cyl(x + u * s, z + v * s, 0.805, 0.86 + (i % 3) * 0.02, 0.022, 0.012, 7, i % 2 ? 0x2b2622 : 0xf3eee0); D.ball(x + u * s, 0.87 + (i % 3) * 0.02, z + v * s, 0.015, 0.018, 0.015, 6, i % 2 ? 0x2b2622 : 0xf3eee0); }
  }
  // King and queen in pale stone.
  const stone = 0xd8d0be, prof = (x: number, z: number, king: boolean) => {
    const pts = [[0, 0.62], [0.12, 0.62], [0.2, 0.5], [0.5, 0.42], [1.35, 0.28], [1.6, 0.4], [1.68, 0.3], [1.95, 0.36], [2.05, king ? 0.4 : 0.44], [2.12, 0.2]];
    p.frame(x, p.under(x, z), z); D.box(0, 0, 0, 1.5, 0.3, 1.5, 0xb7afa0, M.CONCRETE, 'b');
    for (let i = 0; i + 1 < pts.length; i++) D.cyl(0, 0, 0.15 + pts[i][0], 0.15 + pts[i + 1][0], pts[i][1], pts[i + 1][1], 16, stone, M.STONE, i === pts.length - 2);
    if (king) { D.box(0, 2.5, 0, 0.12, 0.5, 0.12, stone); D.box(0, 2.56, 0, 0.12, 0.12, 0.36, stone); } else for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; D.ball(Math.cos(a) * 0.36, 2.28, Math.sin(a) * 0.36, 0.08, 0.11, 0.08, 7, stone); }
    if (!king) D.ball(0, 2.36, 0, 0.13, 0.13, 0.13, 9, stone);
    p.frame(); p.post(x, z, 0.72, -0.5, 2.6);
  };
  prof(1.6, -12.6, true); prof(2.6, 12.4, false);
}

/** Couch Tomb: the one grave too heavy to move when the cemetery became a park. */
export function couch(k: Kit) {
  const p = k.at(1541.2, 785.4, -Math.PI / 2), D = p.draw, st = 0xc6bda9, L = 5.6, W = 4.2, H = 3;
  p.box(0, 0.05, 0, L + 0.9, 0.6, W + 0.9, 0xafa694, M.STONE, 'b');
  p.box(0, 0.35 + H / 2, 0, L, H, W, st, M.STONE, 'tb');
  D.box(0, H + 0.55, 0, L + 0.5, 0.42, W + 0.5, 0xd2c9b5, M.CONCRETE);
  // Low gabled roof, gable to the front.
  const e = W / 2 + 0.3, x = L / 2 + 0.3, a = H + 0.76, b = a + 0.85;
  D.quad([-x, a, e], [x, a, e], [x, b, 0], [-x, b, 0], 0xb9b09c, M.STONE); D.quad([x, a, -e], [-x, a, -e], [-x, b, 0], [x, b, 0], 0xb9b09c, M.STONE);
  D.quad([x, a, e], [x, a, -e], [x, b, 0], [x, b, 0], st, M.STONE); D.quad([-x, a, -e], [-x, a, e], [-x, b, 0], [-x, b, 0], st, M.STONE);
  p.block([[-x, -e], [x, -e], [x, e], [-x, e]], H + 0.3, a + 0.4);
  // Sealed door between two pilasters.
  for (const s of [1, -1]) D.box(L / 2 + 0.06, 0.35 + H / 2, s * 1.05, 0.24, H, 0.4, 0xd2c9b5, M.CONCRETE, 'b');
  D.box(L / 2 + 0.04, 1.45, 0, 0.12, 2.2, 1.5, 0x8d8473, M.STONE); D.box(L / 2 + 0.1, 1.45, 0, 0.06, 1.9, 1.2, 0x5d5a4f, G);
  cut(p, 'COUCH', 1.9, 0.38, L / 2 + 0.27, H + 0.55, 0, '#d2c9b5');
  railing(p, [[4.6, -3.7], [4.6, 3.7], [-4.6, 3.7], [-4.6, -3.7]], 1.25, 0x23272a, true);
}
