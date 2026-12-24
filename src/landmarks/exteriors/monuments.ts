import earcut from 'earcut';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { horse, person } from './figures';
import { type Kit, type Place } from './kit';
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

/** Wall with a row of round arches through it. Stands at (x, z) looking along `a`, `sill` above the floor for windows. Solid between the openings. */
function arcade(p: Place, x: number, z: number, a: number, l: number, y0: number, y1: number, th: number, n: number, w: number, sill: number, stone: number) {
  const D = p.draw, r = w / 2, u = l / n, sp = y0 + 1.75, N = 8, dark = 0x9d968a;
  p.frame(x, 0, z, a);
  for (let i = 0; i < n; i++) {
    const m = -l / 2 + u * (i + 0.5), top = (q: number) => sp + Math.sqrt(Math.max(0, r * r - q * q));
    for (const s of [1, -1]) { const e0 = m + s * r, e1 = m + (s * u) / 2, [lo, hi] = s > 0 ? [e0, e1] : [e1, e0]; D.quad([0, y0 - 0.02, hi], [0, y0 - 0.02, lo], [0, y1, lo], [0, y1, hi], stone, M.STONE); D.quad([-th, y0 - 0.02, lo], [-th, y0 - 0.02, hi], [-th, y1, hi], [-th, y1, lo], dark, M.STONE); p.bump(-th, 0, lo, hi, y0, y1); D.quad([0.0, y0, e0], [-th, y0, e0], [-th, sp, e0], [0.0, sp, e0], dark, M.STONE, true); }
    for (let k = 0; k < N; k++) {
      const q = -r + (w * k) / N, v = q + w / N, A = (Math.PI * k) / N, B = (Math.PI * (k + 1)) / N, P = (t: number, e: number, d: number) => [d, sp + Math.sin(t) * e, m + Math.cos(t) * e];
      D.quad([0, top(v), m + v], [0, top(q), m + q], [0, y1, m + q], [0, y1, m + v], stone, M.STONE); D.quad([-th, top(q), m + q], [-th, top(v), m + v], [-th, y1, m + v], [-th, y1, m + q], dark, M.STONE);
      D.quad(P(B, r, 0.06), P(B, r, -th), P(A, r, -th), P(A, r, 0.06), dark, M.STONE, true);
      D.quad(P(B, r, 0.06), P(B, r + 0.42, 0.06), P(A, r + 0.42, 0.06), P(A, r, 0.06), k % 2 ? 0xd3cdc1 : 0xb9b2a6, M.STONE);
    }
    if (sill) { D.box(-th / 2, y0 + sill / 2, m, th - 0.06, sill, w, stone, M.STONE, 'blr'); D.box(-th / 2, y0 + sill + 0.05, m, th + 0.14, 0.12, w, 0xd3cdc1, M.CONCRETE); p.bump(-th, 0, m - r, m + r, y0, y0 + sill + 0.1); }
  }
  p.bump(-th, 0, -l / 2, l / 2, y0 + 2.7, y1);
  p.frame();
}

/** The Grant Monument. The lawn behind it is one storey above the drive in front, so it is a terrace with a great arch. */
export function grant(k: Kit) {
  const ring: [number, number][] = [[1571.9, 256.5], [1573.1, 261.6], [1573.1, 265.1], [1572.2, 267.8], [1574.6, 272.1], [1577.2, 281.5], [1577.8, 286.3], [1581.5, 290.1], [1582.9, 295.1], [1601.7, 290], [1602.1, 288.6], [1601.6, 287], [1600.4, 286.2], [1597.7, 287], [1594.7, 275.8], [1591.9, 267], [1588.1, 255.8], [1590.8, 255], [1591.7, 253.6], [1591.2, 251.7], [1589.6, 250.7]];
  const y = 4, top = 8.95 - y, p = k.at(1593.3, 271.4, 0.308, y), D = p.draw, wall = 0xbfb8ac, n = ring.length;
  slab(p, ring, top, 0xc2b9a8, M.CONCRETE);
  p.block(ring.map(([x, z]): [number, number] => { const [u, , v] = p.local(x, 0, z); return [u, v]; }), -2.5, top - 0.3); // nobody belongs under it
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % n], [ax, , az] = p.local(a[0], 0, a[1]), [bx, , bz] = p.local(b[0], 0, b[1]), front = [4, 5, 9, 10, 11, 13, 14, 15, 17, 18, 19].includes(i), h = front ? top + 0.95 : top; // open where the lawns and the mapped stairs come up to it
    if (i === 14) return; // the great arch stands here
    D.quad([ax, -1.6, az], [bx, -1.6, bz], [bx, h, bz], [ax, h, az], wall, M.STONE);
    if (!front) { p.fence(ax, az, bx, bz, -1.6, top - 0.5); return; }
    const l = Math.hypot(bx - ax, bz - az), nx = (-(bz - az) / l) * 0.45, nz = ((bx - ax) / l) * 0.45;
    D.quad([bx - nx, top - 0.02, bz - nz], [ax - nx, top - 0.02, az - nz], [ax - nx, h, az - nz], [bx - nx, h, bz - nz], wall, M.STONE);
    D.quad([ax, h, az], [ax - nx, h, az - nz], [bx - nx, h, bz - nz], [bx, h, bz], 0xc9c0ae, M.CONCRETE, true);
    for (const [u, w] of [[ax, az], [bx, bz]]) D.quad([u, top - 0.02, w], [u - nx, top - 0.02, w - nz], [u - nx, h, w - nz], [u, h, w], wall, M.STONE, true); // ends
    p.block([[ax, az], [bx, bz], [bx - nx, bz - nz], [ax - nx, az - nz]], -1.6, h);
  });
  // Ground floor of the monument: one great arch in rough stone, a little forward of the terrace wall, between two buttresses.
  const c = 0xc3bdb2, lite = 0xd3cdc1, r = 2.45, sp = 1.75, X = 0.8, hw = 4.7;
  for (const s of [1, -1]) { D.quad([X, -1.6, s > 0 ? hw : -r], [X, -1.6, s > 0 ? r : -hw], [X, top, s > 0 ? r : -hw], [X, top, s > 0 ? hw : -r], c, M.STONE); D.quad([X, -1.6, s * hw], [-0.4, -1.6, s * hw], [-0.4, top, s * hw], [X, top, s * hw], c, M.STONE, true); D.box(X + 0.16, 1.6, s * (hw - 0.5), 0.5, 6.7, 1.1, 0xb9b2a6, M.STONE, 'bk'); p.bump(X, X + 0.4, s * (hw - 0.5) - 0.55, s * (hw - 0.5) + 0.55, -1.6, top); }
  for (let i = 0; i < 12; i++) { const h = (u: number) => sp + Math.sqrt(Math.max(0, r * r - u * u)), u = -r + (2 * r * i) / 12, v = u + (2 * r) / 12; D.quad([X, h(v), v], [X, h(u), u], [X, top, u], [X, top, v], c, M.STONE); }
  arch(p, X, 0, -0.5, r * 2, sp, 1.6, 0xb5a996);
  p.block([[-1, -hw], [X, -hw], [X, hw], [-1, hw]], -1.6, top);
  D.box(0.15, top + 0.05, 0, 1.9, 0.34, hw * 2 + 0.3, lite, M.CONCRETE);
  // Upper floor: an open hall with small round arches on all four sides.
  const x0 = -6, x1 = 0.35, Z = 7.6, H = top + 4.1, deep = 0.8;
  D.box((x0 + x1) / 2, top + 0.02, 0, x1 - x0 - 0.2, 0.05, Z * 2 - 0.2, 0xa8a094, M.TILE, 'b');
  arcade(p, x1, 0, 0, Z * 2, top, H, deep, 6, 1.3, 1.05, c); arcade(p, x0, 0, Math.PI, Z * 2, top, H, deep, 5, 1.5, 0, c);
  for (const s of [1, -1]) arcade(p, (x0 + x1) / 2, s * Z, -s * Math.PI / 2, x1 - x0, top, H, deep, 2, 1.4, 0, c);
  p.block([[x0, -Z], [x1, -Z], [x1, Z], [x0, Z]], H - 0.35, H + 0.5);
  D.quad([x0 + deep, H - 0.36, -Z + deep], [x1 - deep, H - 0.36, -Z + deep], [x1 - deep, H - 0.36, Z - deep], [x0 + deep, H - 0.36, Z - deep], 0x8f887d, M.CONCRETE);
  const mx = (x0 + x1) / 2, wx = x1 - x0; let y0 = H;
  for (const [h, o, q] of [[0.22, 0.15, c], [0.16, 0.5, lite], [0.2, 0.75, lite]] as const) { D.box(mx, y0 + h / 2, 0, wx + o, h, Z * 2 + o, q, M.CONCRETE); y0 += h; }
  // Parapet: a rail on short posts, stones with rounded tops at the corners.
  const post = (x: number, z: number) => { D.box(x, y0 + 0.4, z, 0.6, 0.8, 0.6, c, M.STONE, 'b'); D.ball(x, y0 + 0.8, z, 0.3, 0.34, 0.3, 8, lite, M.CONCRETE, 0, 1); };
  for (const [ax, az, bx, bz, n] of [[x1, -Z, x1, Z, 5], [x0, -Z, x0, Z, 5], [x0, -Z, x1, -Z, 2], [x0, Z, x1, Z, 2]]) { const l = Math.hypot(bx - ax, bz - az), long = bz !== az; D.box((ax + bx) / 2, y0 + 0.56, (az + bz) / 2, long ? 0.42 : l, 0.2, long ? l : 0.42, lite, M.CONCRETE); D.box((ax + bx) / 2, y0 + 0.08, (az + bz) / 2, long ? 0.42 : l, 0.16, long ? l : 0.42, c, M.CONCRETE, 'b'); for (let i = 0; i <= n; i++) post(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n); for (let i = 0; i < n * 3; i++) { const f = (i + 0.5) / (n * 3); D.box(ax + (bx - ax) * f, y0 + 0.3, az + (bz - az) * f, 0.24, 0.34, 0.24, c, M.CONCRETE, 'tb'); } p.fence(ax, az, bx, bz, y0 - 0.2, y0 + 0.7); }
  // Stepped base of the statue, narrower with every course.
  for (const [w, d, h, q] of [[8.6, 4.9, 0.5, c], [7.2, 4.1, 0.5, lite], [6.2, 3.4, 0.45, c], [5.4, 2.8, 1.25, lite], [5.7, 3.0, 0.22, 0xcfc8bb]] as const) { p.box(mx, y0 + h / 2, 0, d, h, w, q, h > 1 ? M.STONE : M.STONE, 'b'); y0 += h; }
  cut(p, 'GRANT', 2.6, 0.6, mx + 1.405, y0 - 0.86, 0, '#d3cdc1', '#4a433a');
  // Two lamps beside the arch.
  for (const s of [1, -1]) { const y = p.under(2.6, s * 5.6); p.column(2.6, s * 5.6, y - 0.2, y + 3, 0.11, 0xd4cfc4, M.CONCRETE, 8); D.ball(2.6, y + 3.24, s * 5.6, 0.27, 0.29, 0.27, 10, 0xfff0d2, M.LAMP); }
  // Grant in the saddle, broadside to the drive.
  p.frame(mx, y0, 0, -Math.PI / 2);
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
export function endgame(k: Kit, p: Place, x: number, z: number) {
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
