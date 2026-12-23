import * as THREE from 'three';
import { M, PANE } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { ART, ART_LIT, OPEN, Prints, shapeOf, zooMesh } from './art';
import { NearShadow } from './cast';
import type { P2 } from './life';
import { alongX, alongZ, Masonry, type Hole } from './walls';

/** The hall runs along the building's own x axis, a little off east. Heights are metres above the lake. */
const AT = { x: 1382.4, z: -150.6, a: 0.0235 }, F = 7.1, EAVE = 15, RIDGE = 19.4, RZ = 0.2, SPRING = 12.2, RISE = 5.1, X0 = -32.8, X1 = 33, N = -7.85, S0 = 7.6;
const BAY = 7.2, BAYS = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => i * BAY);
const BRICK = 0x8c5745, TRIM = 0xc9b48e, BASE = 0xada18c, TILE = 0xd8bf92, TERRA = 0xa9603c, BRONZE = 0x3b322a, ROOF = 0x84503c, CREAM = 0xdccaa4;
const arch = (c: number, open = false): Hole => ({ c, r: 2.2, sill: open ? F : F + 0.55, spring: 9.6 });
const gate: Hole = { c: RZ, r: 4.5, sill: F, spring: F + 4.3 };
/** Slope of the roof at a distance across. */
const roofY = (z: number) => RIDGE - ((RIDGE - EAVE) / 7.95) * Math.abs(z - RZ);
/** Middle and half width of the vault, which rests just behind the faces of the walls. */
const VZ = -0.1, VR = 7.28;
const vaultY = (z: number) => SPRING + RISE * Math.sqrt(Math.max(0, 1 - ((z - VZ) / VR) ** 2));

/** The glass pavilion on the mall side, in the same frame, from the map. */
export const LOOP: P2[] = [[-19.42, -34.17], [-19.35, -26.91], [-7.79, -27.27], [-7.82, -18.79], [-9.91, -17.87], [-11.58, -16.43], [-12.52, -14.02], [-12.58, -11.6], [-11.5, -7.96], [9.96, -7.89], [11.17, -12.5], [11, -15.19], [9.26, -17.69], [7.02, -18.95], [7.08, -20.03], [8.54, -20.05], [8.55, -27.95], [12.12, -27.88], [11.93, -37.09], [-14, -36.91], [-14.06, -34.17]];
/** Its floor is one gentle ramp from the mall up to the hall. */
const rampY = (z: number) => F - ((z + 7.9) / -29.1) * 1.85;
/** Doors in the glass front: along x. */
const DOORS: [number, number][] = [[-8.6, -5.4], [3.4, 6.6]];

class Hall {
  readonly B = new Builder(AT.x, 0, AT.z, AT.a);
  readonly prints = new Prints();
  readonly glass = new Shape();
  readonly m = new Masonry(this.B.draw);
  get S() { return this.B.draw; }
  /** Artwork flat on a wall that looks along the x axis (dir -1 west, 1 east). */
  art(x: number, y: number, z: number, w: number, name: string, dir: 1 | -1, lit = false, h = w / shapeOf(name)) {
    this.prints.add(this.S.v, name);
    const q = (u: number, v: number) => [x, y + v, z - u * dir];
    this.S.quad(q(-w / 2, -h / 2), q(w / 2, -h / 2), q(w / 2, h / 2), q(-w / 2, h / 2), 0xffffff, lit ? ART_LIT : ART);
  }
  root(small: boolean, shadow = true) {
    const G = new THREE.Group(), s = zooMesh(this.S, this.prints, small);
    s.castShadow = shadow;
    G.add(s);
    if (this.glass.v) { const m = new THREE.Mesh(geometry(this.glass.done()), PANE); m.renderOrder = 4; G.add(m); }
    G.position.set(AT.x, 0, AT.z); G.rotation.y = AT.a;
    return G;
  }
}

const frame = new Builder(AT.x, 0, AT.z, AT.a);
/** From the building's frame to the world. */
export const hall = (x: number, z: number): P2 => { const w = frame.world(x, 0, z); return [w[0], w[2]]; };
export const hallYaw = (dx: number, dz: number) => frame.yaw(dx, dz);
export const HALL_FLOOR = F;

/** Outside: brick walls, gables, roof, and the pavilion. Stays as long as the city around it is drawn. */
export function lionhouse(g: Game): Built {
  const H = new Hall(), { B, S, m } = H, X = alongX(), Xn = alongX(true), Zw = alongZ(), Ze = alongZ(true);

  // Long walls. The north side has a window per bay; three in the middle lead into the pavilion.
  const holes = BAYS.map((c) => arch(c, Math.abs(c) < 9));
  m.face(Xn, N, X0, X1, 4.6, EAVE, holes, BRICK, M.BRICK);
  holes.forEach((h) => { m.reveal(Xn, N, N + 0.3, h, TRIM, M.STONE, h.sill > F); m.band(Xn, N, -0.05, h, 0.34, TRIM, M.STONE); if (h.sill > F) { m.fill(Xn, N + 0.28, h, 0xffffff, 0, H.glass); m.bars(Xn, N + 0.24, h, [-0.73, 0.73], [h.spring], 0.08, BRONZE); S.box(h.c, h.sill - 0.07, N - 0.06, 5, 0.14, 0.24, TRIM, M.STONE); } });
  m.face(X, S0, X0, X1, 12, EAVE, [], BRICK, M.BRICK);
  for (const c of BAYS) for (const o of [-1.7, 0, 1.7]) { S.box(c + o, 13.75, S0 + 0.02, 1.2, 1.5, 0.06, 0x20282b, M.GLASS, 'k'); S.box(c + o, 12.92, S0 + 0.05, 1.4, 0.12, 0.14, TRIM, M.STONE, 'k'); S.box(c + o, 14.56, S0 + 0.04, 1.4, 0.14, 0.12, TRIM, M.STONE, 'k'); }
  for (const z of [N - 0.1, S0 + 0.1]) S.box((X0 + X1) / 2, EAVE - 0.16, z, X1 - X0 - 1, 0.34, 0.3, TRIM, M.STONE, 'lr');

  // Low aisle on the south side, with three bays that used to be cages.
  const A0 = -31.2, A1 = 32.1, AZ = 12.1, bays: [number, number, number][] = [[-19.2, -11.3, 15.4], [-6.1, 1.5, 15.4], [19.05, 27.05, 14.4]], low = 6.2, cap = 12.7;
  let at = A0;
  const blind = (c: number): Hole => ({ c, r: 1.6, sill: F + 0.75, spring: F + 2.5 });
  for (const [a, b] of [...bays.map((v) => [v[0], v[1]]), [A1, A1]]) {
    if (a - at > 1) { const n = Math.max(1, Math.round((a - at) / 5.2)), hs = Array.from({ length: n }, (_, i) => blind(at + ((a - at) * (i + 0.5)) / n)); m.face(X, AZ, at, a, low, cap, hs, BRICK, M.BRICK); for (const h of hs) { m.reveal(X, AZ, AZ - 0.25, h, TRIM, M.STONE); m.fill(X, AZ - 0.24, h, 0x1d2629, M.GLASS); m.band(X, AZ, 0.05, h, 0.26, TRIM, M.STONE); m.bars(X, AZ - 0.2, h, [-0.53, 0.53], [h.spring], 0.07, BRONZE); } }
    at = b;
  }
  for (const [a, b, z] of bays) {
    const c = (a + b) / 2, h: Hole = { c, r: 2.5, sill: F + 0.55, spring: F + 2.1 };
    m.face(X, z, a, b, low, cap + 0.3, [h], BRICK, M.BRICK); m.reveal(X, z, z - 0.45, h, TRIM, M.STONE); m.fill(X, z - 0.44, h, 0x2a2a27, M.TILE); m.band(X, z, 0.06, h, 0.36, TRIM, M.STONE);
    m.bars(X, z - 0.1, h, [-2, -1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6, 2], [h.spring], 0.05, BRONZE);
    for (const [u, f] of [[a, Zw], [b, Ze]] as const) m.face(f, u, AZ, z, low, cap + 0.3, [], BRICK, M.BRICK);
    S.box(c, cap + 0.38, z - 0.12, b - a + 0.24, 0.16, 0.5, TRIM, M.STONE); S.quad([a, cap - 0.2, z - 0.3], [b, cap - 0.2, z - 0.3], [b, cap - 0.2, AZ - 0.4], [a, cap - 0.2, AZ - 0.4], 0x8b857a, M.CONCRETE);
    B.block([[a, AZ], [b, AZ], [b, z], [a, z]], 4.6, cap + 0.3);
  }
  m.face(Zw, A0, S0, AZ, low, cap, [], BRICK, M.BRICK); m.face(Ze, A1, S0, AZ, low, cap, [], BRICK, M.BRICK);
  S.quad([A0, 12.25, AZ], [A1, 12.25, AZ], [A1, 12.25, S0], [A0, 12.25, S0], 0x8b857a, M.CONCRETE);
  S.box((A0 + A1) / 2, cap + 0.06, AZ - 0.08, A1 - A0 + 0.2, 0.14, 0.42, TRIM, M.STONE); S.quad([A1, 12.25, AZ - 0.28], [A0, 12.25, AZ - 0.28], [A0, cap, AZ - 0.28], [A1, cap, AZ - 0.28], BRICK, M.BRICK);
  B.block([[A0, S0 - 0.45], [A1, S0 - 0.45], [A1, AZ], [A0, AZ]], 4.6, 12.25);

  // Gable ends: a great arch with the doors, a glazed fan above them, lions in tile on both sides.
  for (const [x, P, dir] of [[X0, Zw, -1], [X1, Ze, 1]] as const) {
    const zs = N - 0.25, ze = S0 + 0.25, top = (z: number) => roofY(z) + 0.75, inn = x - dir * 0.6, rec = x - dir * 0.45;
    m.face(P, x, zs, ze, 4.8, top, [gate], BRICK, M.BRICK, [RZ]); m.reveal(P, x, rec, gate, TRIM, M.STONE, false); m.band(P, x, dir * 0.07, gate, 0.55, TRIM, M.STONE);
    for (const z of [zs, ze]) { const Q = z === zs ? Xn : X; m.face(Q, z, Math.min(x, inn), Math.max(x, inn), 4.8, top(z), [], BRICK, M.BRICK); }
    // Coping along the slopes, and the back of the parapet.
    for (const [za, zb] of [[zs - 0.12, RZ], [RZ, ze + 0.12]]) { const ya = top(za), yb = top(zb), o = 0.12, xa = Math.min(x, inn) - o, xb = Math.max(x, inn) + o; S.quad([xa, ya + 0.16, za], [xa, yb + 0.16, zb], [xb, yb + 0.16, zb], [xb, ya + 0.16, za], TRIM, M.STONE); for (const [xe, f] of [[xa, 0], [xb, 1]] as const) { const q = [[xe, ya - 0.06, za], [xe, yb - 0.06, zb], [xe, yb + 0.16, zb], [xe, ya + 0.16, za]]; if (f) S.quad(q[1], q[0], q[3], q[2], TRIM, M.STONE); else S.quad(q[0], q[1], q[2], q[3], TRIM, M.STONE); } }
    // The back of the gable, only where it stands above the roof: below that is the hall.
    for (const [za, zb] of [[zs, RZ], [RZ, ze]]) m.quad(dir < 0 ? Ze : Zw, inn, za, zb, roofY(za) - 0.12, roofY(zb) - 0.12, top(za), top(zb), BRICK, M.BRICK);
    // Corner piers with stone caps.
    for (const z of [zs + 0.5, ze - 0.5]) { S.box(x + dir * 0.14, 10.2, z, 0.3, 11, 1.15, BRICK, M.BRICK, dir < 0 ? 'bf' : 'bk'); S.box(x + dir * 0.14, 15.82, z, 0.46, 0.26, 1.35, TRIM, M.STONE); S.box(x + dir * 0.17, 7, z, 0.36, 1.5, 1.25, BASE, M.STONE, dir < 0 ? 'bf' : 'bk'); }
    for (const [a, b] of [[zs + 1.1, gate.c - gate.r - 0.6], [gate.c + gate.r + 0.6, ze - 1.1]]) if (b - a > 0.3) S.box(x + dir * 0.06, 6.6, (a + b) / 2, 0.14, 2.3, b - a, BASE, M.STONE, 'b');
    // Doorway in the arch: stone beam with the name, glass above and beside the doors.
    const beam = F + 3.15, sz = 1.6, fan: Hole = { c: RZ, r: gate.r, sill: beam + 0.55, spring: gate.spring };
    S.box(rec, beam + 0.28, RZ, 0.34, 0.56, gate.r * 2, TRIM, M.STONE);
    H.art(rec + dir * 0.185, beam + 0.28, RZ, 6.6, 'lionhouse', dir, true);
    m.fill(P, rec, fan, 0xffffff, 0, H.glass); m.bars(P, rec, fan, [-3.2, -1.6, 0, 1.6, 3.2], [gate.spring, gate.spring + 1.9], 0.09, BRONZE);
    for (const s of [-1, 1]) {
      const z0 = RZ + s * sz, z1 = RZ + s * gate.r, a = Math.min(z0, z1), b = Math.max(z0, z1);
      S.box(rec, F + 0.4, (a + b) / 2, 0.2, 0.8, b - a, 0x5d4330, M.BOARDS); H.glass.quad([rec, F + 0.8, a], [rec, F + 0.8, b], [rec, beam, b], [rec, beam, a], 0xffffff);
      for (const z of [z0, RZ + s * 3.05]) S.box(rec, (F + beam) / 2, z, 0.16, beam - F, 0.16, BRONZE);
      // Door leaf, open and folded back.
      S.box(rec - dir * 0.82, F + 1.22, z0 + s * 0.06, 1.5, 2.4, 0.06, 0x5d4330, M.BOARDS); S.box(rec - dir * 0.82, F + 1.6, z0 + s * 0.06, 1.0, 1.2, 0.08, 0x20282b, M.GLASS);
      B.fence(rec - dir * 0.1, z0 + s * 0.06, rec - dir * 1.56, z0 + s * 0.06, F - 0.2, F + 2.4);
      B.block([[Math.min(rec, x) - 0.1, a], [Math.max(rec, x) + 0.1, a], [Math.max(rec, x) + 0.1, b], [Math.min(rec, x) - 0.1, b]], 4.8, 20);
      H.art(x + dir * 0.03, F + 3.7, RZ + s * 6.05, 2.1, 'mosaic', dir);
    }
    B.block([[Math.min(inn, x), zs], [Math.max(inn, x), zs], [Math.max(inn, x), gate.c - gate.r], [Math.min(inn, x), gate.c - gate.r]], 4.6, 17.5); B.block([[Math.min(inn, x), gate.c + gate.r], [Math.max(inn, x), gate.c + gate.r], [Math.max(inn, x), ze], [Math.min(inn, x), ze]], 4.6, 17.5);
    B.block([[Math.min(inn, x), gate.c - gate.r], [Math.max(inn, x), gate.c - gate.r], [Math.max(inn, x), gate.c + gate.r], [Math.min(inn, x), gate.c + gate.r]], beam, 19.6);
    // Steps, with a lamp on each cheek.
    B.stairs(x + dir * 1.75, 6.15, RZ, x - dir * 0.05, F, RZ, gate.r * 2, 0xb8ad99, M.STONE);
    for (const s of [-1, 1]) { const z = RZ + s * (gate.r + 0.34); B.box(x + dir * 0.95, 6.55, z, 1.9, 1.7, 0.6, BASE, M.STONE); S.cyl(x + dir * 1.5, z, 7.4, 8.9, 0.07, 0.05, 6, BRONZE); S.ball(x + dir * 1.5, 9.08, z, 0.2, 0.24, 0.2, 8, 0xfff0d2, M.LAMP); }
  }

  // Roof.
  for (const [z, s] of [[N - 0.45, -1], [S0 + 0.45, 1]] as const) {
    const y = roofY(z), a = X0 + 0.55, b = X1 - 0.55, q = [[a, y, z], [b, y, z], [b, RIDGE, RZ], [a, RIDGE, RZ]];
    if (s > 0) S.quad(q[0], q[1], q[2], q[3], ROOF, M.SHINGLE + OPEN); else S.quad(q[1], q[0], q[3], q[2], ROOF, M.SHINGLE + OPEN);
    if (s > 0) S.quad([b, y - 0.02, z], [a, y - 0.02, z], [a, y - 0.02, z - 0.6], [b, y - 0.02, z - 0.6], 0x5a4436, OPEN); else S.quad([a, y - 0.02, z], [b, y - 0.02, z], [b, y - 0.02, z + 0.6], [a, y - 0.02, z + 0.6], 0x5a4436, OPEN);
    const w = (p: number[]) => B.world(p[0], p[1], p[2]);
    B.floors.quad(w(q[0]), w(q[1]), w(q[2]), w(q[3]), 0.25);
  }
  S.box(0, RIDGE + 0.05, RZ, X1 - X0 - 1.2, 0.16, 0.34, 0x6d4231, OPEN, 'b');
  for (const x of [-20, 0, 20]) { S.cyl(x, RZ, RIDGE - 0.4, RIDGE + 0.9, 0.55, 0.5, 10, 0x6f7a72); S.cyl(x, RZ, RIDGE + 0.9, RIDGE + 1.5, 0.78, 0.05, 10, 0x6f7a72); }

  // Solid parts of the long walls; the three middle arches are open.
  const wall = (a: number, b: number, y0 = 4.6, y1 = EAVE) => B.block([[a, N], [b, N], [b, N + 0.5], [a, N + 0.5]], y0, y1);
  wall(X0, -BAY - 2.2); wall(-BAY + 2.2, -2.2); wall(2.2, BAY - 2.2); wall(BAY + 2.2, X1); for (const c of [-BAY, 0, BAY]) wall(c - 2.2, c + 2.2, 11.3);

  pavilion(H);
  const root = H.root(g.input.touch), dark = new NearShadow(root.children[0] as THREE.Mesh, 60);
  return { root, solids: B.solids, floors: B.floors, update: (_dt, d) => { dark.update(g.player.x, g.player.z); if (root.children[1]) root.children[1].visible = d < 130; } };
}

/** Glass pavilion: a wide window on the mall, a passage, and a round room among the lions. */
function pavilion(H: Hall) {
  const { B, S } = H, n = LOOP.length, w = (x: number, z: number) => B.world(x, rampY(z), z);
  // Floor, as triangles of the one sloping plane.
  const parts: P2[][] = [[LOOP[8], LOOP[9], LOOP[10], LOOP[11], LOOP[12], LOOP[13], LOOP[3], LOOP[4], LOOP[5], LOOP[6], LOOP[7]], [LOOP[3], LOOP[13], LOOP[14], LOOP[15], [8.55, -27.3], LOOP[2]], [LOOP[1], [8.55, -26.91 - 0.38], LOOP[16], LOOP[17], LOOP[18], LOOP[19], LOOP[20], LOOP[0]]];
  for (const r of parts) for (let i = 1; i + 1 < r.length; i++) { const [a, b, c] = [r[0], r[i], r[i + 1]], up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0, t = up ? [a, b, c] : [a, c, b], p = t.map(([x, z]) => [x, rampY(z), z]); S.quad(p[0], p[1], p[2], p[2], 0xb9ad98, M.TILE); B.floors.tri3(w(...a), w(...b), w(...c), 0.3); }
  const roofAt = (i: number) => (i >= 2 && i <= 15 ? 10.7 : 9.35);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, [ax, az] = LOOP[i], [bx, bz] = LOOP[j];
    if (i === 8) continue; // the wall of the hall
    const l = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.round(l / 2.6)), front = i === 18, top = Math.min(roofAt(i), roofAt(j === 0 ? 0 : i));
    for (let q = 0; q < k; q++) {
      const t0 = q / k, t1 = (q + 1) / k, px = ax + (bx - ax) * t0, pz = az + (bz - az) * t0, qx = ax + (bx - ax) * t1, qz = az + (bz - az) * t1, y0 = rampY(pz), y1 = rampY(qz);
      // Foundation down to the bottom of the old moat.
      S.quad([qx, 0.6, qz], [px, 0.6, pz], [px, y0, pz], [qx, y1, qz], 0x9d978b, M.CONCRETE); S.quad([px, 0.6, pz], [qx, 0.6, qz], [qx, y1, qz], [px, y0, pz], 0x9d978b, M.CONCRETE);
      if (front) continue;
      S.box(px, (y0 + top) / 2, pz, 0.13, top - y0, 0.13, BRONZE, 0, 'tb');
      S.beam([px, y0 + 0.22, pz], [qx, y1 + 0.22, qz], 0.42, 0x6f6252, M.STONE);
      H.glass.quad([px, y0 + 0.42, pz], [qx, y1 + 0.42, qz], [qx, top, qz], [px, top, pz], 0xffffff);
    }
    if (!front) B.fence(ax, az, bx, bz, 0.6, top);
  }
  // Front towards the mall, with two ways in.
  const fz = -37, posts = [LOOP[19][0], -11.3, DOORS[0][0], DOORS[0][1], -2.4, 0.4, DOORS[1][0], DOORS[1][1], 9.2, LOOP[18][0]], fy = rampY(fz);
  posts.forEach((x, i) => {
    S.box(x, (fy + 9.35) / 2, fz, 0.16, 9.35 - fy, 0.16, BRONZE, 0, 'tb'); B.post(x, fz, 0.1, fy - 0.4, 9.35);
    if (!i) return;
    const a = posts[i - 1], door = DOORS.some(([u, v]) => a === u && x === v);
    H.glass.quad([a, door ? fy + 2.7 : fy + 0.42, fz], [x, door ? fy + 2.7 : fy + 0.42, fz], [x, 9.35, fz], [a, 9.35, fz], 0xffffff);
    if (door) S.beam([a, fy + 2.7, fz], [x, fy + 2.7, fz], 0.12, BRONZE); else { S.beam([a, fy + 0.22, fz], [x, fy + 0.22, fz], 0.42, 0x6f6252, M.STONE); B.fence(a, fz, x, fz, 0.6, 9.35); }
  });
  // Flat roofs with boarded ceilings.
  const slab = (r: P2[], y: number) => {
    const c = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]), W = r.map(([x, z]): P2 => { const l = Math.hypot(x - c[0], z - c[1]); return [x + ((x - c[0]) / l) * 0.6, z + ((z - c[1]) / l) * 0.6]; }), ccw = W.reduce((s, [x, z], i) => { const [a, b] = W[(i + W.length - 1) % W.length]; return s + a * z - x * b; }, 0) > 0;
    for (let i = 0; i < W.length; i++) { const a = W[i], b = W[(i + 1) % W.length], [p, q] = ccw ? [b, a] : [a, b]; S.quad([p[0], y + 0.34, p[1]], [q[0], y + 0.34, q[1]], [c[0], y + 0.34, c[1]], [c[0], y + 0.34, c[1]], 0xd6d2c8, M.CONCRETE); S.quad([q[0], y, q[1]], [p[0], y, p[1]], [c[0], y, c[1]], [c[0], y, c[1]], 0xa98a63, M.BOARDS); S.quad([q[0], y, q[1]], [p[0], y, p[1]], [p[0], y + 0.34, p[1]], [q[0], y + 0.34, q[1]], BRONZE); }
    B.block(W, y, y + 0.34);
  };
  slab([[-7.79, -27.6], LOOP[3], LOOP[4], LOOP[5], LOOP[6], LOOP[7], [-11.5, -8], [9.96, -8], LOOP[10], LOOP[11], LOOP[12], LOOP[13], LOOP[15], [8.55, -27.6]], 10.7);
  slab([[-19.42, -34.17], [-19.35, -26.91], [12.12, -26.91], [11.93, -37.09], [-14, -36.95], [-14.06, -34.3]], 9.35);
}

/** Inside of the hall: vault, tiled arches, benches, lamps. Built when someone comes close. */
export function greathall(g: Game): Built {
  const H = new Hall(), { B, S, m } = H, X = alongX(), Xn = alongX(true), x0 = X0 + 0.6, x1 = X1 - 0.6, zn = N + 0.5, zs = S0 - 0.45;
  S.quad([x0, F, zs], [x1, F, zs], [x1, F, zn], [x0, F, zn], 0xbfae90, M.TILE);
  B.floors.quad(B.world(X0 - 0.1, F, zn), B.world(X1 + 0.1, F, zn), B.world(X1 + 0.1, F, zs), B.world(X0 - 0.1, F, zs), 0.3);
  // Thresholds and the ends of the floor under the gates.
  for (const x of [X0 - 0.05, x1]) S.quad([x, F + 0.004, 4.8], [x + 0.65, F + 0.004, 4.8], [x + 0.65, F + 0.004, -4.4], [x, F + 0.004, -4.4], 0xb8ad99, M.STONE);
  for (const z of [zn + 1.05, zs - 1.05]) S.box(0, F + 0.004, z, x1 - x0, 0.012, 0.3, TERRA, M.TILE, 'b');

  // North side: windows on the lions, and the way into the pavilion.
  const holes = BAYS.map((c) => arch(c, Math.abs(c) < 9));
  m.face(X, zn, x0, x1, F + 1.15, SPRING + 0.02, holes.map((h) => ({ ...h, sill: Math.max(h.sill, F + 1.15) })), CREAM, M.BRICK);
  m.face(X, zn + 0.03, x0, x1, F, F + 1.15, holes.map((h) => ({ ...h, spring: 40 })), 0x5f3b2a, M.TILE);
  for (const h of holes) { m.reveal(X, zn, N + 0.3, h, TERRA, M.TILE, h.sill > F); m.band(X, zn, 0.06, h, 0.3, TERRA, M.TILE); }
  for (const c of [-BAY, 0, BAY]) S.quad([c - 2.2, F + 0.003, zn], [c + 2.2, F + 0.003, zn], [c + 2.2, F + 0.003, N - 0.12], [c - 2.2, F + 0.003, N - 0.12], 0xb8ad99, M.STONE);
  B.floors.quad(B.world(-9.6, F, N - 0.4), B.world(9.6, F, N - 0.4), B.world(9.6, F, zn), B.world(-9.6, F, zn), 0.3);
  // South side: the old dens, closed with tiles.
  const dens = BAYS.map((c) => arch(c)), glaze = [0x3f6f63, 0x2f5f78, 0x8c5a2e];
  m.face(Xn, zs, x0, x1, F + 1.15, SPRING + 0.02, dens.map((h) => ({ ...h, sill: F + 1.15 })), CREAM, M.BRICK);
  m.face(Xn, zs - 0.03, x0, x1, F, F + 1.15, dens.map((h) => ({ ...h, spring: 40 })), 0x5f3b2a, M.TILE);
  dens.forEach((h, i) => { m.reveal(Xn, zs, zs + 0.34, h, TERRA, M.TILE); m.fill(Xn, zs + 0.33, h, glaze[i % 3], M.TILE); m.band(Xn, zs, -0.06, h, 0.3, TERRA, M.TILE); S.box(h.c, h.sill + 0.04, zs + 0.1, 4.4, 0.08, 0.5, TRIM, M.STONE); });
  // Lions in tile, one in every other den.
  for (const i of [1, 3, 5, 7]) { const w = 3, h = w / shapeOf('mosaic'), c = BAYS[i], y = F + 1.9; H.prints.add(S.v, 'mosaic'); const q = (u: number, v: number) => [c - u, y + v, zs + 0.31]; S.quad(q(-w / 2, -h / 2), q(w / 2, -h / 2), q(w / 2, h / 2), q(-w / 2, h / 2), 0xffffff, ART); }

  // Vault on ribs.
  const NV = 14, za = (i: number) => VZ - Math.cos((i / NV) * Math.PI) * VR, ya = (i: number) => SPRING + RISE * Math.sin((i / NV) * Math.PI);
  for (let i = 0; i < NV; i++) for (let b = 0; b < 9; b++) { const a = Math.max(x0, -32.4 + b * BAY), c = Math.min(x1, -32.4 + (b + 1) * BAY); S.quad([a, ya(i), za(i)], [c, ya(i), za(i)], [c, ya(i + 1), za(i + 1)], [a, ya(i + 1), za(i + 1)], TILE, M.TILE); }
  for (let b = 0; b <= 9; b++) {
    const x = Math.min(x1 - 0.28, Math.max(x0 + 0.28, -32.4 + b * BAY)), w = 0.28, k = 0.955;
    for (let i = 0; i < NV; i++) {
      const p = (j: number, u: number, f: number) => [x + u, SPRING + (ya(j) - SPRING) * f, VZ + (za(j) - VZ) * f];
      S.quad(p(i + 1, -w, k), p(i + 1, w, k), p(i, w, k), p(i, -w, k), TERRA, M.BRICK); if (b) S.quad(p(i + 1, -w, 1), p(i, -w, 1), p(i, -w, k), p(i + 1, -w, k), TERRA, M.BRICK); if (b < 9) S.quad(p(i, w, 1), p(i + 1, w, 1), p(i + 1, w, k), p(i, w, k), TERRA, M.BRICK);
    }
    for (const [z, s] of [[zn, 1], [zs, -1]] as const) { S.box(x, (F + SPRING) / 2, z + s * 0.12, 0.62, SPRING - F, 0.26, TERRA, M.BRICK, s > 0 ? 'tbl' : 'tbr'); S.box(x, SPRING - 0.1, z + s * 0.2, 0.8, 0.24, 0.42, TRIM, M.STONE, s > 0 ? 'l' : 'r'); S.box(x, F + 0.3, z + s * 0.15, 0.74, 0.6, 0.34, BASE, M.STONE, 'b'); B.block([[x - 0.36, z], [x + 0.36, z], [x + 0.36, z + s * 0.3], [x - 0.36, z + s * 0.3]], F - 0.2, SPRING); }
  }
  // Ends, up to the curve of the vault.
  const cuts = Array.from({ length: NV + 1 }, (_, i) => za(i));
  for (const [x, P] of [[x0, alongZ(true)], [x1, alongZ()]] as const) { m.face(P, x, zn, zs, F, vaultY, [gate], CREAM, M.BRICK, cuts); m.band(P, x, x < 0 ? 0.06 : -0.06, gate, 0.4, TERRA, M.TILE); m.reveal(P, x, x < 0 ? X0 + 0.45 : X1 - 0.45, gate, TERRA, M.TILE, false); }

  // Lamps on long rods, and benches back to back down the middle.
  for (let b = 0; b < 9; b += 2) {
    const x = BAYS[b], y = 12.6;
    S.beam([x, y + 0.2, -0.12], [x, vaultY(-0.12), -0.12], 0.04, BRONZE); S.cyl(x, -0.12, y, y + 0.1, 0.95, 0.95, 14, BRONZE, 0, false); S.cyl(x, -0.12, y, y + 0.1, 0.9, 0.9, 14, BRONZE, 0, false);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; S.beam([x, y + 0.7, -0.12], [x + Math.cos(a) * 0.93, y + 0.1, -0.12 + Math.sin(a) * 0.93], 0.025, BRONZE); S.ball(x + Math.cos(a) * 0.93, y - 0.1, -0.12 + Math.sin(a) * 0.93, 0.13, 0.16, 0.13, 7, 0xffe9bd, M.LIT); }
  }
  for (const x of [-24, -13, 13, 24]) { S.box(x, F + 0.43, -0.12, 2.6, 0.07, 1.0, 0x8a6038, M.BOARDS); S.box(x, F + 0.72, -0.12, 2.6, 0.5, 0.07, 0x8a6038, M.BOARDS); for (const u of [-1.05, 1.05]) S.box(x + u, F + 0.2, -0.12, 0.08, 0.4, 0.9, BRONZE, 0, 'tb'); B.block([[x - 1.3, -0.62], [x + 1.3, -0.62], [x + 1.3, 0.38], [x - 1.3, 0.38]], F - 0.1, F + 0.46); }

  const at = (x: number, z: number) => hall(x, z), c = at(0, -0.1), l = at(-0.7, -17);
  return { root: H.root(g.input.touch, false), solids: B.solids, floors: B.floors, rooms: [
    { x: c[0], z: c[1], a: AT.a, hx: 32.4, hz: 7.6, y0: F - 0.4, y1: 17.6, color: 0xffdfb4, level: 0.52, keep: 0.24 },
    { x: l[0], z: l[1], a: AT.a, hx: 8.2, hz: 9.2, y0: 5, y1: 10.8, color: 0xffe6c4, level: 0.2, keep: 0.8 },
  ] };
}
