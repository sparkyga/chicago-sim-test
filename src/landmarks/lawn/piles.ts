import * as THREE from 'three';
import { M } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { iceAt } from '../ice';
import { clamp, cos, D, hypot, max, min, mix, PI, seeded, sin, SWEPT, type V3 } from './kit';
import type { Shore } from './skip';
import { Ducks } from './water';

/** A pile of flat stones at the water. The player stands at x, z and throws toward `a` (0 east, a quarter turn north). */
export interface Pile {
  id: string; name: string; x: number; z: number; a: number;
  /** Height above which nobody stands, where a boardwalk lies over the ground. */
  top?: number;
  /** Where a jump from the journal ends, if not right behind the pile: here at the landward end of a deck, which is higher than the shore. */
  from?: [number, number];
  /** How far one may turn to the left and to the right, degrees. */
  room?: [number, number];
  /** A little cairn that can be seen from the path: toward the water, to the right, size. And the lantern beside it. */
  cairn: [number, number, number]; lamp: [number, number];
  log?: boolean;
  /** Sheltered water, whatever the map thinks of it: how rough it is on an ordinary day. */
  calm?: number;
  /** A wall on the other side, close enough to be reached. */
  wall?: boolean;
  /** Ducks: toward the water, to the right, and how wide they roam. */
  ducks?: [number, number, number][];
}
export const PILES: Pile[] = [
  { id: 'beach', name: 'North Avenue Beach', x: 1855.4, z: 158.7, a: 38 * D, cairn: [-0.45, 2.05, 1], lamp: [-0.1, 1.72], log: true },
  { id: 'hook', name: 'North Avenue pier, lake side', x: 2440, z: 568.66, a: 16 * D, top: 2.9, room: [14, 20], cairn: [-1, 1.7, 1], lamp: [-0.72, 1.45] },
  { id: 'inside', name: 'North Avenue pier, harbor side', x: 2429.06, z: 586.26, a: -104 * D, room: [38, 17], cairn: [1.7, 2.3, 1], lamp: [1.35, 1.85], calm: 0.12 },
  { id: 'rocks', name: 'Belmont Rocks', x: 1361.2, z: -2153.9, a: 16 * D, cairn: [-0.7, 1.75, 1], lamp: [-0.45, 1.45] },
  { id: 'lagoon', name: 'South Lagoon', x: 1588.7, z: -100.1, a: 8 * D, cairn: [-1.75, 1.25, 1], lamp: [-1.4, 1.2] },
  { id: 'south', name: 'South Pond', x: 1552, z: 315.5, a: -115 * D, top: 4.3, from: [1557, 316.4], room: [23, 28], cairn: [-0.3, 1.5, 1], lamp: [-0.55, 1.25], ducks: [[13, -5.6, 1.4], [20, 6, 1.2], [25, -1.6, 3.2], [37, 6.5, 1.8], [43, -7, 1.6]] },
  { id: 'river', name: 'River by Hamlin Park', x: -2748.5, z: -1530.3, a: 238 * D, room: [36, 36], cairn: [-0.5, 1.75, 1.2], lamp: [-0.2, 1.45] },
  { id: 'mile', name: 'Wild Mile', x: -157, z: 1471.5, a: -163 * D, room: [30, 23], cairn: [-0.15, 1.6, 1], lamp: [-0.42, 1.38], calm: 0.05, wall: true },
  { id: 'north', name: 'North Pond', x: 971.5, z: -995.5, a: -30 * D, cairn: [-1.2, 1.2, 1], lamp: [-0.9, 1.1] },
];

/** The heap lies beside the right foot, where the hand of moves.ts reaches it: ahead, to the right. */
const HEAP = [-0.05, 0.66], COLORS = [0x8f9498, 0x7b7f84, 0xa39a8c, 0x6c7278, 0x9a8f83];
/** Where a stone leaves the hand: ahead of the feet, up, to the right. */
export const HAND: V3 = [0.6, 0.63, 0.52];

/** From the frame of a pile, ahead and to the right, to the world. */
export const at = (p: { x: number; z: number; a: number }, u: number, w: number): [number, number] => { const c = cos(p.a), s = sin(p.a); return [p.x + u * c + w * s, p.z - u * s + w * c]; };
export const heap = (p: Pile) => at(p, HEAP[0], HEAP[1]);
/** Height the thrower stands at. */
export const stand = (g: Game, p: Pile) => g.world.floor(p.x, p.z, (p.top ?? g.world.surface(p.x, p.z).y) + 1).y;

/** The water in front of somebody who looks along `yaw`. */
export interface Bank extends Shore { /** Height of the water. */ y: number; /** Metres from the feet to the water. */ from: number; /** Waves come in here, in sets. */ lake: boolean }
export function survey(g: Game, p: Pile, yaw: number): Bank {
  const W = g.world, fx = -sin(yaw), fz = -cos(yaw), Y = stand(g, p), out: Bank = { hand: 1, rough: 0, reach: 0, y: Y - 0.5, from: 1.5, lake: false };
  let d = 0.5;
  const top = iceAt(p.x + fx * 7, p.z + fz * 7);
  if (top !== null) {
    while (d < 9 && iceAt(p.x + fx * d, p.z + fz * d) === null) d += 0.25;
    out.from = d; while (d < 170 && iceAt(p.x + fx * d, p.z + fz * d) !== null) d += 0.5;
    return Object.assign(out, { hand: Y - top + HAND[1], y: top, reach: d - HAND[0] - 0.4, ice: true });
  }
  const wet = (k: number) => { const x = p.x + fx * k, z = p.z + fz * k, s = W.surface(x, z); return s.water && W.floor(x, z, s.y + 1.6).kind === 'water'; };
  while (d < 9 && !wet(d)) d += 0.25;
  if (d >= 9) return out;
  const start = d, s = W.surface(p.x + fx * d, p.z + fz * d);
  while (d < 170 && wet(d)) d += 0.5;
  const m = min(d, start + 16), v = hypot(...g.stage.conditions.wind), waves = U.uWaves.value;
  // The same measure of the waves that the water is drawn with.
  const amp = s.cls === C.LAKE ? (waves < 0 ? clamp(0.25 + v * 0.09, 0.25, 1.1) : clamp(0.28 + waves * 0.16, 0.28, 1.15)) * mix(0.42, 1, W.open(p.x + fx * m, p.z + fz * m)) : 0.16 + v * 0.02;
  const rough = p.calm === undefined ? clamp((amp - 0.1) * 0.95) : p.calm * clamp(0.6 + v * 0.16, 0.6, 2.4);
  return Object.assign(out, { hand: Y - s.y + HAND[1], y: s.y, from: start, rough, reach: d - HAND[0] - (p.wall ? 0.3 : 0.5), wall: p.wall, lake: s.cls === C.LAKE && p.calm === undefined && rough > 0.12 });
}

/** A lantern of the kind that is carried by its handle. */
function lantern(G: Shape, x: number, y: number, z: number) {
  const GREEN = 0x2f5546, STEEL = 0x9da3a4;
  G.at(x, y, z, 0.6);
  G.cyl(0, 0, -0.03, 0.03, 0.078, 0.074, 12, GREEN); G.cyl(0, 0, 0.03, 0.07, 0.07, 0.05, 12, GREEN); G.cyl(0, 0, 0.07, 0.085, 0.043, 0.043, 10, STEEL);
  G.ball(0, 0.137, 0, 0.049, 0.062, 0.049, 10, 0xffc26a, M.SIGN); G.cyl(0, 0, 0.188, 0.215, 0.05, 0.034, 10, GREEN); G.cyl(0, 0, 0.215, 0.24, 0.03, 0.022, 8, STEEL);
  for (const s of [1, -1]) G.tube([[0, 0.045, s * 0.066], [0, 0.12, s * 0.083], [0, 0.19, s * 0.066], [0, 0.205, s * 0.04]], [0.008, 0.008, 0.008, 0.008], 5, STEEL);
  const n = 9; G.tube(Array.from({ length: n }, (_, i): V3 => { const a = (i / (n - 1)) * PI; return [0.05 * sin(a), 0.16 + 0.165 * sin(a), -0.082 * cos(a)]; }), Array(n).fill(0.0045), 4, 0x55595a);
}

/** Heap, cairn, lantern, and whatever else belongs to a pile. */
export function buildPile(g: Game, p: Pile): Built & { ducks: Ducks | null } {
  const W = g.world, Y = stand(g, p), [hx, hz] = heap(p), y = W.floor(hx, hz, Y + 0.7).y, B = new Builder(hx, y, hz, p.a), G = B.draw, rnd = seeded(Math.abs(Math.round(p.x * 3)) + 5);
  const ground = (u: number, v: number) => { const [X, , Z] = B.world(u, 0, v); return W.floor(X, Z, Y + 0.7).y - y; };
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.34 * Math.sqrt(i / 26), u = cos(a) * r, v = sin(a) * r, s = 0.05 + rnd() * 0.045, h = max(0, 0.13 - r * 0.42) * (0.6 + rnd() * 0.5); G.at(u, ground(u, v) + h, v, rnd() * 6); G.ball(0, 0.014, 0, s, 0.017 + rnd() * 0.01, s * (0.75 + rnd() * 0.2), 7, COLORS[i % 5]); }
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, r = 0.4 + rnd() * 0.35, u = cos(a) * r, v = Math.abs(sin(a)) * r, s = 0.035 + rnd() * 0.04; G.at(u, ground(u, v), v, rnd() * 6); G.ball(0, 0.01, 0, s, 0.015, s * 0.8, 6, COLORS[(i * 2) % 5]); }
  { const u = p.cairn[0] - HEAP[0], v = p.cairn[1] - HEAP[1], k = p.cairn[2], w = 0.15 * k; let h = -0.01; G.at(u, min(...[[w, 0], [-w, 0], [0, w], [0, -w]].map(([a, b]) => ground(u + a, v + b))), v, 0.7); for (const [r, t] of [[0.17, 0.05], [0.145, 0.045], [0.125, 0.05], [0.095, 0.035], [0.08, 0.04], [0.045, 0.035]]) { G.ball((rnd() - 0.5) * 0.035, h + t * k, (rnd() - 0.5) * 0.035, r * k, t * k, r * k * (0.78 + rnd() * 0.2), 8, COLORS[Math.floor(rnd() * 5)]); h += t * k * 1.8; } }
  if (p.log) { G.at(0, 0, 0, 0); const q = (u: number, v: number, r: number): V3 => [u, ground(u, v) + r * 0.7, v]; G.tube([q(-1.2, -1.6, 0.16), q(-1.15, -0.7, 0.18), q(-1.3, 0.25, 0.13)], [0.15, 0.17, 0.11], 9, 0xb7aa94); G.tube([q(-1.15, -0.5, 0.2), [-0.9, ground(-0.9, -0.4) + 0.42, -0.28]], [0.05, 0.02], 6, 0xa89b85); B.block([[-1.38, -1.65], [-1.02, -1.65], [-1.08, 0.3], [-1.44, 0.3]], -0.2, 0.28); }
  const lu = p.lamp[0] - HEAP[0], lv = p.lamp[1] - HEAP[1], ly = ground(lu, lv);
  lantern(G, lu, ly, lv); G.at(0, 0, 0, 0);
  const [lx, , lz] = B.world(lu, 0, lv), room: Room = { x: lx, z: lz, a: p.a, hx: 4.2, hz: 4.2, y0: y + ly - 1.6, y1: y + ly + 3.6, color: 0xffc987, level: 0, keep: 1, soft: 3 };
  const ducks = p.ducks ? new Ducks(p.ducks.map(([u, w, r]) => [...at(p, u, w), r]), survey(g, p, p.a - PI / 2).y) : null;
  const q = B.built({ rooms: [room], extra: ducks ? [ducks.root] : [] });
  // With snow on them only the rims of the stones would show.
  q.root!.traverse((o) => { if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh)) o.material = SWEPT; });
  // Ducks swim in the world, not in the frame of the pile.
  if (ducks) { const r = q.root!; ducks.root.matrixAutoUpdate = false; r.updateMatrix(); ducks.root.matrix.copy(r.matrix).invert(); }
  return { ...q, ducks, update: (dt, d) => { q.update?.(dt, d); room.level = 0.42 * U.uNight.value; if (ducks && dt && d < 95) ducks.update(dt, g.player); } };
}
