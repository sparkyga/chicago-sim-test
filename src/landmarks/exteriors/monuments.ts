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
