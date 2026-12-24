import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { M, PANE } from '../../game/art';
import type { Game } from '../../game/game';
import { geometry } from '../../render/models';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { zooMesh, Prints } from './art';
import { fingers } from './gates';
import { KINDS } from './kinds';
import type { P2 } from './life';
import { veil, veils } from './kit';
import type { Zone } from './zones';

/** Middle of the round pool, which is about 12.4 m in radius. */
const C: P2 = [1294.5, -166.6];
const on = (deg: number, r: number): P2 => { const a = (deg * Math.PI) / 180; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; };
const RAIL: P2[] = [[1281.6, -172.4], [1282.9, -174.6], [1284.4, -176.8], [1286.4, -179], [1289, -180.5], [1291.4, -181.4], [1294.5, -181.7], [1297.4, -181.4], [1300.3, -180.2], [1302.5, -179.1], [1305.2, -176.6], [1307.1, -173.2]];
/** Fence at the foot of the slope, and the railing on the west side. */
const SLOPE: P2[] = [[1306.3, -160.2], ...[40, 48, 56, 64, 72, 81, 90, 99, 108, 117, 126, 136, 146].map((a) => on(a, 13.35))], WEST: P2[] = [on(146, 13.35), [1281, -160.7], [1278.6, -161.3], [1277.8, -163.2], [1277.8, -171.5], [1281.6, -172.4]];
/** Wall of the little building at the east side. */
const HUT: P2[] = [[1304.7, -172.6], [1304.9, -166.9], [1306.2, -166.7]];
/** Everything inside these fences, and where people stand who come out. */
export const BASIN: P2[] = [...RAIL, ...HUT, ...SLOPE, ...WEST.slice(1, -1)], ASIDE: [number, number, number] = [1294.5, -184.5, Math.PI];
/** Swimming line around the rocks, clear of those of the choir (src/landmarks/seventeen) along the north rim. */
const LAP: P2[] = [[1289.8, -169], [1289.3, -172], [1290.2, -173.8], [1291.8, -173.7], [1292, -171.8], [1291.2, -169.8], [1292.2, -165.4], [1293.3, -161.9], [1296.6, -159.8], [1301.3, -159.8], [1302.4, -158.5], [1299, -156.9], [1294, -156.2], [1289.6, -157], [1286.6, -159.9], [1288, -163.2]];

/** Doors to the window below the water: where to stand, and which way the door looks. */
const DOORS: { x: number; z: number; yaw: number }[] = [{ x: 1274.7, z: -165.1, yaw: 0 }, { x: 1314.6, z: -157.3, yaw: -Math.PI / 2 }];

/** The round pool with its seals, seats on the slope, and the way down to the window. */
export function seapool(z: Zone) {
  const k = z.kit, g = z.g, level = g.world.surface(1294, -176.5).y, S = k.S;
  k.fence(RAIL, { style: 'glass', h: 1.2 });
  k.fence(SLOPE, { style: 'glass', h: 1.2 });
  k.fence(WEST, { style: 'rail' });
  // The little building has a low roof that people can climb onto from the hill. Nobody leaps from there into the pool.
  k.hold([...RAIL.slice(-4), ...HUT, ...SLOPE.slice(0, 5)], 7, 12);
  fingers(k, 1257, -182.5, [['lions', 1296.3, -189.4], ['giraffes', 1296.3, -189.4], ['seals', 1281.4, -184.8], ['wolves', 1255.3, -168.4]]);
  k.plinth(1281.4, -178.6, -0.62, -0.78, 4.4, 'seapool');
  k.board(1294.5, -182.6, 0, -1, 'seal').board(1294.5, -153.3, 0, 1, 'seal');
  // A second sheet just under the water: along the edges of the islands from the map the first one has gaps as wide as a hair.
  k.flat(Array.from({ length: 28 }, (_, i) => on((i * 360) / 28, 12.75)), level - 0.03, 0x67adac);
  // Rocks the colour of sandstone, worn round: two low ones that carry the islands of the map, and backs that rise from them. The spot where a seal likes to lie stays flat.
  for (const [x, w, a, b, y, h, t] of [[1299.9, -166.9, 6.7, 5.6, 4.9, 1.15, 0.15], [1282.3, -165.3, 4.7, 4.5, 4.8, 1.5, 0.4], [1303.6, -168.2, 3.3, 2.7, 5.4, 2.3, 0.5], [1302.2, -163.8, 3.3, 2.3, 5.4, 1.9, 2.8], [1298.6, -171, 2.6, 1.6, 5.2, 1.35, 0.1], [1281.6, -167.4, 2.9, 2.3, 5.3, 2.5, 1], [1282.2, -162.6, 2.7, 2.1, 5.5, 1.7, 2.2], [1285.6, -168.6, 1.9, 1.5, 4.9, 1.4, 0.7], [1294.6, -172.8, 1.6, 1.2, 4.9, 0.95, 0.6], [1290, -161, 1.3, 1, 4.9, 0.85, 1.9]] as const) k.rock(x, w, a, b, h, { y, turn: t, worn: true, color: h > 1.6 ? 0xc99c70 : 0xd1a97f, base: 0.8 });
  // Seats on the slope, with the mapped stairs left free.
  for (const r of [15.5, 17.1, 18.7]) for (const [a0, a1] of [[43, 58.5], [66.5, 116.5], [124, 139]]) {
    const n = Math.round((a1 - a0) / 6);
    for (let i = 0; i < n; i++) {
      const p = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n], [ax, az] = on(p[0], r), [bx, bz] = on(p[1], r), [cx, cz] = on(p[1], r + 0.46), [dx, dz] = on(p[0], r + 0.46), y = Math.max(k.y(ax, az), k.y(cx, cz)) + 0.44, lo = Math.min(k.y(ax, az), k.y(bx, bz)) - 0.3;
      S.quad(k.p(ax, y, az), k.p(bx, y, bz), k.p(cx, y, cz), k.p(dx, y, dz), 0xa98b63, M.BOARDS);
      for (const [px, pz, qx, qz] of [[ax, az, bx, bz], [bx, bz, cx, cz], [cx, cz, dx, dz], [dx, dz, ax, az]]) S.quad(k.p(px, lo, pz), k.p(qx, lo, qz), k.p(qx, y, qz), k.p(px, y, pz), 0xb5afa3, M.CONCRETE);
      k.B.block([[ax, az], [bx, bz], [cx, cz], [dx, dz]].map(([x, w]) => [x - k.x0, w - k.z0]), lo, y);
    }
  }
  // Two ways down: walls in the hillside with a pair of doors.
  const front = (x: number, w: number, nx: number, nz: number, y: number, width: number) => {
    const r = [nz, -nx], c = (u: number, v: number, t: number) => k.p(x + r[0] * u + nx * v, y + t, w + r[1] * u + nz * v), hw = width / 2, wall = 0x8f9a97, box = (u0: number, u1: number, t0: number, t1: number, v0: number, v1: number, col: number, code = 0) => {
      S.quad(c(u0, v1, t0), c(u1, v1, t0), c(u1, v1, t1), c(u0, v1, t1), col, code); S.quad(c(u1, v0, t0), c(u0, v0, t0), c(u0, v0, t1), c(u1, v0, t1), col, code); S.quad(c(u0, v1, t1), c(u1, v1, t1), c(u1, v0, t1), c(u0, v0, t1), col, code);
      S.quad(c(u1, v1, t0), c(u1, v0, t0), c(u1, v0, t1), c(u1, v1, t1), col, code); S.quad(c(u0, v0, t0), c(u0, v1, t0), c(u0, v1, t1), c(u0, v0, t1), col, code); S.quad(c(u0, v0, t0), c(u1, v0, t0), c(u1, v1, t0), c(u0, v1, t0), col, code);
    };
    box(-hw, -1.02, -0.6, 3, -0.2, 0.2, wall, M.CONCRETE); box(1.02, hw, -0.6, 3, -0.2, 0.2, wall, M.CONCRETE); box(-1.02, 1.02, 2.14, 3, -0.2, 0.2, wall, M.CONCRETE); box(-hw - 0.06, hw + 0.06, 3, 3.12, -0.28, 0.28, 0x6f7a78, M.CONCRETE);
    for (const s of [-1, 1]) { box(s < 0 ? -1.02 : 0.015, s < 0 ? -0.015 : 1.02, -0.3, 2.14, -0.1, -0.02, 0x24506a); const q = 14, u = s * 0.52; for (let i = 0; i < q; i++) { const a = (i / q) * 6.2832, b = ((i + 1) / q) * 6.2832; S.quad(c(u, -0.008, 1.5), c(u + Math.cos(a) * 0.19, -0.008, 1.5 + Math.sin(a) * 0.19), c(u + Math.cos(b) * 0.19, -0.008, 1.5 + Math.sin(b) * 0.19), c(u, -0.008, 1.5), 0x6fc3d2, M.SIGN); } box(s * 0.1 - 0.02, s * 0.1 + 0.02, 0.9, 1.25, -0.02, 0.05, 0xc7cccb, M.GLOSS); }
    // Dark behind the crack between the doors.
    S.quad(c(-1.02, -0.13, -0.6), c(1.02, -0.13, -0.6), c(1.02, -0.13, 2.2), c(-1.02, -0.13, 2.2), 0x0d1b22, 0, true);
    k.letters(x + nx * 0.215, y + 2.56, w + nz * 0.215, nx, nz, 3, 'window');
    k.B.block([[-hw, -0.2], [hw, -0.2], [hw, 0.2], [-hw, 0.2]].map(([u, v]) => { const p = c(u, v, 0); return [p[0], p[2]]; }), y - 1, y + 3.1);
  };
  front(1274.7, -163.3, 0, -1, 3.98, 6.2); front(1312.7, -157.3, 1, 0, 4.42, 5.6);
  k.fence([[1271.4, -172.4], [1271.4, -163.6]], { style: 'rail' });
  k.fence([[1317.4, -164.6], [1317.4, -154.8], [1312.9, -154.4]], { style: 'rail' });

  // Three swim, one has found the best rock.
  const pool = z.yard('polar', { ring: [...RAIL, [1306.3, -160.2], on(60, 12.9), on(90, 12.9), on(120, 12.9), on(146, 12.9), [1278.5, -161.5], [1278, -171.5]] }), m = z.meet(pool, {}, [RAIL, [40, 60, 75, 90, 105, 120, 146].map((a) => on(a, 12.95))], ASIDE);
  for (let i = 0; i < 3; i++) z.extra(m, 'seal', i, LAP[i * 6], 0, { laps: { line: LAP, y: level, deep: 1.5 } }, KINDS.seal.size?.[i]);
  z.extra(m, 'seal', 2, [1297.2, -166.4], 2.4, { roam: 0, lift: 0.2, acts: [['haul', 3, 8, 20], ['sleep', 3, 12, 30]] }, 1.04);

  const den = new Den(g, level, () => z.greet?.(m, 'seal'));
  z.each.push(() => { if (!g.act && g.garage.walking) DOORS.forEach((d, i) => { const e = Math.hypot(g.player.x - d.x, g.player.z - d.z); if (e < 2.3) g.prompts.offer({ label: 'Go down to the underwater window', dist: e * 0.6, act: () => den.enter(i) }); }); });
  z.off.push(() => den.leave());
}

/** Way through the gallery: x, z, height of the floor, half its width. */
const WAY: [number, number, number, number][] = [[1274.7, -163, 3.95, 1.05], [1275.5, -161.1, 3.6, 1.05], [1278.6, -159.5, 3.0, 1.05], [1281.7, -158.4, 2.72, 1.2], ...[140, 130, 120, 110, 100, 90, 80, 70, 60, 50, 42].map((a): [number, number, number, number] => [...on(a, 14.4), 2.7, 1.5]), [1307.4, -157.6, 2.72, 1.2], [1310.2, -157.4, 3.4, 1.05], [1312.5, -157.3, 4.35, 1.05]];
const HIGH = 2.65, EYE = 1.62;

/** The gallery under the water line. It exists only while someone is in it. */
class Den {
  private root: THREE.Group | null = null;
  private room: Room = { x: 1294, z: -165.5, hx: 20.5, hz: 16.5, y0: -4, y1: 5.2, color: 0x9ad6e2, level: 0.5, keep: 0.14 };
  private x = 0; private z = 0; private y = 0; private vx = 0; private vz = 0; private walked = 0; private long = 0;

  /** `hail` greets the nearest seal. */
  constructor(private g: Game, private level: number, private hail: () => void) {}

  enter(i: number) {
    const { g } = this, last = WAY.length - 1, a = WAY[i ? last - 1 : 1];
    this.root = this.build();
    g.stage.scene.add(this.root);
    g.rooms.add(this.room);
    [this.x, this.z, this.y] = a; this.vx = this.vz = 0;
    g.player.yaw = Math.atan2(-(WAY[i ? last - 4 : 4][0] - a[0]), -(WAY[i ? last - 4 : 4][1] - a[1])); g.player.pitch = 0;
    audio.play('creak', 0.5);
    g.act = { title: 'Underwater window', keys: [key('KeyE', 'E', 'Go back up'), key('KeyF', 'F', 'Say hello')], update: (dt) => this.walk(dt), view: (_dt, cam) => { cam.position.set(this.x, this.y + EYE, this.z); cam.rotation.set(g.player.pitch, g.player.yaw, 0); return true; }, cancel: () => this.clear() };
    this.long = WAY.reduce((s, p, j) => (j ? s + Math.hypot(p[0] - WAY[j - 1][0], p[1] - WAY[j - 1][1]) : 0), 0);
  }

  /** Someone teleports, opens a door, or the place is taken down. */
  private clear() { if (!this.root) return; this.g.rooms.remove(this.room); this.g.stage.scene.remove(this.root); this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); this.root = null; audio.loop('hum', 0); }
  leave() { if (this.root) { this.g.act = null; this.clear(); } }

  private out(i: number) { const d = DOORS[i], { g } = this; this.leave(); g.player.place(d.x, d.z, d.yaw); g.player.pitch = 0; g.rig.cut(); audio.play('creak', 0.4); }

  private walk(dt: number) {
    const { g } = this, P = g.player, [f, r] = g.input.move(), sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), sp = g.input.held('ShiftLeft', 'ShiftRight') ? 5.4 : 3, k = 1 - Math.exp(-12 * dt);
    this.vx += ((-sn * f + cs * r) * sp - this.vx) * k; this.vz += ((-cs * f - sn * r) * sp - this.vz) * k;
    const x = this.x + this.vx * dt, z = this.z + this.vz * dt;
    // Stay between the walls: find the nearest stretch of the way.
    let best = 1e9, bx = x, bz = z, by = this.y, s = 0, at = 0;
    for (let i = 1; i < WAY.length; i++) {
      const a = WAY[i - 1], b = WAY[i], ex = b[0] - a[0], ez = b[1] - a[1], l = Math.hypot(ex, ez), t = Math.min(1, Math.max(0, ((x - a[0]) * ex + (z - a[1]) * ez) / (l * l))), cx = a[0] + ex * t, cz = a[1] + ez * t, d = Math.hypot(x - cx, z - cz), w = a[3] + (b[3] - a[3]) * t - 0.36;
      if (d - w < best) { best = d - w; const m = d > w ? w / d : 1; bx = cx + (x - cx) * m; bz = cz + (z - cz) * m; by = a[2] + (b[2] - a[2]) * t; at = s + l * t; }
      s += l;
    }
    this.walked += Math.hypot(bx - this.x, bz - this.z);
    if (this.walked > 1.3) { this.walked = 0; audio.play('step', 0.8); }
    this.x = P.x = bx; this.z = P.z = bz; this.y += (by - this.y) * (1 - Math.exp(-14 * dt)); P.y = this.y;
    audio.loop('hum', 0.22, 0.6);
    const { input } = g;
    if (input.hit('KeyF')) { input.eat('KeyF'); this.hail(); }
    if (input.hit('KeyE')) { input.eat('KeyE'); this.out(at < this.long / 2 ? 0 : 1); return; }
    // Walking out through a door works too.
    if (at < 0.35) this.out(0); else if (at > this.long - 0.35) this.out(1);
  }

  private build() {
    const { level: L } = this, S = new Shape(), T = new Shape(), D = new Shape(), G = new THREE.Group(), prints = new Prints(), tile = 0x2f6474, dark = 0x22363c, floor = 0x46585c, X = C[0], Z = C[1], p = (x: number, y: number, z: number) => [x - X, y, z - Z];
    const edge = (i: number, s: number): [number, number] => { const a = WAY[Math.max(0, i - 1)], b = WAY[Math.min(WAY.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = WAY[i][3]; return [WAY[i][0] - ((b[1] - a[1]) / l) * w * s, WAY[i][1] + ((b[0] - a[0]) / l) * w * s]; };
    for (let i = 1; i < WAY.length; i++) {
      const y0 = WAY[i - 1][2], y1 = WAY[i][2], [ax, az] = edge(i - 1, 1), [bx, bz] = edge(i, 1), [cx, cz] = edge(i, -1), [dx, dz] = edge(i - 1, -1), glass = i >= 5 && i <= 14;
      S.quad(p(ax, y0, az), p(bx, y1, bz), p(cx, y1, cz), p(dx, y0, dz), floor, M.TILE); S.quad(p(dx, y0 + HIGH, dz), p(cx, y1 + HIGH, cz), p(bx, y1 + HIGH, bz), p(ax, y0 + HIGH, az), dark);
      // Side away from the pool (+1 is to the right walking east, towards the hill).
      S.quad(p(bx, y1, bz), p(ax, y0, az), p(ax, y0 + HIGH, az), p(bx, y1 + HIGH, bz), tile, M.TILE);
      S.quad(p(bx, y1 + HIGH - 0.16, bz), p(ax, y0 + HIGH - 0.16, az), p(ax, y0 + HIGH - 0.1, az), p(bx, y1 + HIGH - 0.1, bz), 0xaee6ee, M.LIT);
      if (!glass) { S.quad(p(dx, y0, dz), p(cx, y1, cz), p(cx, y1 + HIGH, cz), p(dx, y0 + HIGH, dz), tile, M.TILE); continue; }
      S.quad(p(dx, y0, dz), p(cx, y1, cz), p(cx, y1 + 0.42, cz), p(dx, y0 + 0.42, dz), tile, M.TILE); S.quad(p(dx, y0 + 2.42, dz), p(cx, y1 + 2.42, cz), p(cx, y1 + HIGH, cz), p(dx, y0 + HIGH, dz), dark);
      T.quad(p(dx, y0 + 0.42, dz), p(cx, y1 + 0.42, cz), p(cx, y1 + 2.42, cz), p(dx, y0 + 2.42, dz), 0xffffff);
      S.beam(p(dx, y0 + 0.4, dz), p(dx, y0 + 2.45, dz), 0.12, 0x1c2a2f); if (i === 14) S.beam(p(cx, y1 + 0.4, cz), p(cx, y1 + 2.45, cz), 0.12, 0x1c2a2f);
      // Bench along the back wall.
      if (i % 3 !== 2) { const q = (f: number, w: number): number[] => { const ux = ax + (bx - ax) * f, uz = az + (bz - az) * f, vx = dx + (cx - dx) * f, vz = dz + (cz - dz) * f, l = Math.hypot(vx - ux, vz - uz); return [ux + ((vx - ux) / l) * w, uz + ((vz - uz) / l) * w]; }, b = (f: number, w: number, y: number) => { const [x, z] = q(f, w); return p(x, 2.7 + y, z); }; S.quad(b(0.12, 0.42, 0.45), b(0.12, 0.05, 0.45), b(0.88, 0.05, 0.45), b(0.88, 0.42, 0.45), 0xa07d55, M.BOARDS); S.quad(b(0.12, 0.42, 0), b(0.12, 0.42, 0.45), b(0.88, 0.42, 0.45), b(0.88, 0.42, 0), 0x7d6142, M.BOARDS); }
    }
    for (const i of [0, WAY.length - 1]) { const [ax, az] = edge(i, i ? 1 : -1), [bx, bz] = edge(i, i ? -1 : 1), y = WAY[i][2]; S.quad(p(ax, y, az), p(bx, y, bz), p(bx, y + HIGH, bz), p(ax, y + HIGH, az), 0x24506a, 0, true); }
    // The water: a floor with stones, a bright skin overhead, and murk in between.
    const bed = 1.9, ring: P2[] = Array.from({ length: 36 }, (_, i) => on(i * 10, 12.86));
    ring.forEach((a, i) => { const b = ring[(i + 1) % 36]; S.quad(p(b[0], bed, b[1]), p(a[0], bed, a[1]), p(X, bed + 0.25, Z), p(X, bed + 0.25, Z), 0x4c8d92, M.ROCK); });
    ring.forEach((a, i) => { const b = ring[(i + 1) % 36]; S.quad(p(a[0], L - 0.035, a[1]), p(b[0], L - 0.035, b[1]), p(X, L - 0.035, Z), p(X, L - 0.035, Z), 0xbdeaf0, M.POOL); });
    for (const [x, z, r] of [[1289, -165, 0.7], [1292.6, -159.4, 0.9], [1299, -158, 0.8], [1286.6, -160.6, 0.6], [1296, -176.4, 1], [1301, -156.9, 0.5]]) S.ball(x - X, bed + 0.1, z - Z, r, r * 0.6, r * 0.85, 7, 0x5b8286, M.ROCK);
    for (const r of [12.75, 11.2, 9.6, 8, 6.4, 4.8]) for (let a = 20; a < 160; a += 10) { const [ax, az] = on(a, r), [bx, bz] = on(a + 10, r); D.quad(p(ax, bed, az), p(bx, bed, bz), p(bx, L - 0.05, bz), p(ax, L - 0.05, az), 0xffffff); }
    const solid = zooMesh(S, prints, this.g.input.touch), pane = new THREE.Mesh(geometry(T.done()), PANE), murk = veils(D, MURK);
    solid.castShadow = false; pane.renderOrder = 6; murk.renderOrder = 5;
    G.add(solid, murk, pane); G.position.set(X, 0, Z);
    return G;
  }
}
/** Dark, so that a seal close to the glass stands out against the far side. */
const MURK = veil(0x0c4a60, 0.16);
