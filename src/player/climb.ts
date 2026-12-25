import { isWater } from '../world/classes';
import type { World } from '../world/world';

type V3 = [number, number, number];

/** How a body gets past an edge:
 *  `vault`  over a railing, hedge or low wall in one swing, a hand on top
 *  `step`   up onto something between knee and chest
 *  `over`   up a fence or wall, a leg across, down on the other side
 *  `pull`   up onto a ledge: hang by the hands, pull, a knee on the edge, stand
 *  `water`  the same out of the water, onto a dock, a wall or a rock
 *  `ladder` rung by rung, for as long as it is long */
export type ClimbKind = 'vault' | 'step' | 'over' | 'pull' | 'water' | 'ladder';

/** A climb that is under way. Whoever draws the figure needs nothing else: `t` runs from 0 to 1, `player.x, y, z` is where the
 *  feet would stand at this moment, the figure looks along `dir`, and hands and feet hold on where `hold` says so. World metres. */
export interface Climb {
  kind: ClimbKind;
  /** How far along, 0 to 1, and the seconds it takes. On a ladder `t` is the height climbed and `time` is not used. */
  t: number; time: number;
  /** Feet at the start and at the end. */
  from: V3; to: V3;
  /** Middle of the edge that is held, and the way across it: a level unit vector, x and z. */
  edge: V3; dir: [number, number];
  /** Height of the edge over the feet at the start. For the water: over the water line. */
  rise: number;
  /** Places of the right and left hand and the right and left foot, and how firmly each one holds: 0 free, 1 on it. */
  hands: [V3, V3]; feet: [V3, V3]; hold: [number, number, number, number];
  /** Speed on arrival, m/s. Vaults keep what one came with. */
  speed: number;
  /** The side the legs swing past on a vault, and the leg that goes first in everything else: 1 right, -1 left. */
  side: 1 | -1;
  /** Which way to do it, only for the eye. Vaults: 0 a hand on top and the legs past it, 1 both hands and the knees between them, 2 a hurdle without hands, 3 one leg and then the other. Pulls: 1 with a knee on the edge first. */
  style?: number;
  /** Only on a ladder. */
  ladder?: Ladder;
}

/** A ladder on a wall. One climbs it from the side `yaw` points away from: yaw is the way one looks on it, 0 north, as for the player. */
export interface Ladder { x: number; z: number; /** Lowest rung and the level one steps off at. */ y0: number; y1: number; yaw: number }

/** Highest edge over the feet that hands reach from the ground, over the water line from the water, and how far below the edge the feet hang. */
export const REACH = 2.4, OUT = 2.7, HANG = 1.8;
const R = 0.34, TALL = 1.8, STEP = 0.55, SIDE = 0.23;

/** Is there room for a body of height `tall` with its feet at `h`? */
function room(W: World, x: number, z: number, h: number, tall: number, r = R): boolean {
  const s = W.surface(x, z);
  if (!s.water && s.y > h + 0.06) return false;
  const p = W.collision.resolve(x, z, h + 0.02, h + tall, r, 0.02);
  return !p.hx && !p.hz && !W.slab(x, z, h + 0.06, h + tall);
}

/** The way a wall faces, for walls that are only a jump in the ground: away from the nearest higher cells. */
export function facing(W: World, x: number, z: number, h: number, dx: number, dz: number): [number, number] {
  let sx = 0, sz = 0;
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.3, c = Math.cos(a), s = Math.sin(a), ux = dx * c - dz * s, uz = dx * s + dz * c;
    for (let r = 0.15; r < 1.5; r += 0.15) { const q = W.surface(x + ux * r, z + uz * r); if ((!q.water && q.y > h) || W.slab(x + ux * r, z + uz * r, h, h + 1)) { const w = 1 / (r * r); sx += ux * w; sz += uz * w; break; } }
  }
  const l = Math.hypot(sx, sz);
  return l > 0 ? [-sx / l, -sz / l] : [-dx, -dz];
}

const T: number[] = [];

/** Look for something to climb right ahead: from feet at (x, y, z) toward the unit vector (dx, dz), at most `reach` metres before the body
 *  touches it. `high` is the highest edge over the feet. Gives null where there is nothing, no way over, or something closed behind it. */
export function scout(W: World, x: number, y: number, z: number, dx: number, dz: number, reach: number, high = REACH, wet = false): Climb | null {
  const c = look(W, x, y, z, dx, dz, reach, high, wet);
  if (c !== null) return c || null;
  // A lamp or a trunk right at the edge: half a step to the side, if there is room.
  for (const o of [0.45, -0.45, 0.8, -0.8]) {
    const u = x - dz * o, v = z + dx * o;
    if (!room(W, u, v, y + (wet ? 0.35 : STEP), TALL - 0.4)) continue;
    const e = look(W, u, y, v, dx, dz, reach, high, wet);
    if (e) { e.from = [x, y, z]; e.time += 0.12; return e; }
  }
  return null;
}
/** The same from exactly here. `false`: nothing there at all, `null`: something is there, but no way over it. */
function look(W: World, x: number, y: number, z: number, dx: number, dz: number, reach: number, high: number, wet: boolean): Climb | null | false {
  // How far the body gets on its own.
  let s = 0;
  const low = wet ? 0.35 : STEP;
  while (room(W, x + dx * (s + 0.07), z + dz * (s + 0.07), y + low, TALL - low) && !ahead(W, x, z, y + low, dx, dz, s + 0.07)) if ((s += 0.07) > reach) return false;
  const cx = x + dx * s, cz = z + dz * s, hit = W.collision.resolve(cx + dx * 0.1, cz + dz * 0.1, y + low, y + TALL, R, 0), hl = Math.hypot(hit.hx, hit.hz);
  const [nx, nz] = hl > 1e-6 ? [hit.hx / hl, hit.hz / hl] : facing(W, cx, cz, y + low, dx, dz), dot = -(nx * dx + nz * dz);
  const sea = wet ? W.surface(x, z).y : y;
  const go = (ex: number, ez: number) => cross(W, x, y, z, cx, cz, ex, ez, high, low, wet, sea), side = dot < 0.45;
  // Square to the edge if that works out, else the way one was going: corners have no way of their own.
  const c = side ? null : go(-nx, -nz) ?? (dot < 0.98 ? go(dx, dz) : null);
  if (c) return c;
  // In a slot hardly wider than the body the walls on both sides push too, and say nothing about the one in front. Is there one, and which way does it face? Otherwise one only brushes along.
  const f = W.collision.resolve(cx + dx * (R + 0.05), cz + dz * (R + 0.05), y + low, y + TALL, 0.05, 0), l = Math.hypot(f.hx, f.hz);
  if (!f.n) return side ? false : null;
  // Behind a thin fence the probe is pushed onward, so the sign of that push says nothing.
  const m = f.hx * dx + f.hz * dz > 0 ? 1 / l : -1 / l;
  return (l > 0.5 ? go(f.hx * m, f.hz * m) : null) ?? (side ? go(dx, dz) : null);
}

/** Does the ground or a deck rise in front of the body? It is no solid thing, so the body itself does not feel it. */
function ahead(W: World, x: number, z: number, h: number, dx: number, dz: number, s: number) {
  for (const k of [0.14, 0.3]) { const u = x + dx * (s + k), v = z + dz * (s + k), q = W.surface(u, v); if ((!q.water && q.y > h) || W.slab(u, v, h, h + 1.1)) return true; }
  return false;
}

function cross(W: World, x: number, y: number, z: number, cx: number, cz: number, ex: number, ez: number, high: number, low: number, wet: boolean, sea: number): Climb | null {
  const at = (s: number): [number, number] => [cx + ex * s, cz + ez * s], [ax, az] = at(0.3), C = W.collision;
  C.tops(ax, az, R + 0.2, y + low, y + high, T);
  for (const s of [0.2, 0.36, 0.52, 0.7]) { const [u, v] = at(s), g = W.surface(u, v), f = W.floor(u, v, y + high); for (const t of [g.water ? -1e9 : g.y, f.kind === 'deck' ? f.y : -1e9]) if (t > y + low && t <= y + high) T.push(t); }
  if (!T.length) return null;
  T.sort((a, b) => a - b);
  const pen = W.enclosed(x, z);
  let last = -1e9;
  for (const top of T) {
    if (top - last < 0.04) continue;
    last = top;
    if (!room(W, ...at(0.2), top, 0.95, 0.24)) continue; // it goes on higher up
    if (W.ceiling(cx, cz, y + 1) < top + 0.95 || C.resolve(cx, cz, y + low, top + 0.95, 0.22, 0).hx) return null; // no way up along it
    const rise = top - (wet ? sea : y), lie = land(W, at, top, y, rise, wet);
    if (!lie) continue; // a ledge too narrow to stand on, such as the sill below the windows of a car
    const [u, v, h, over] = lie;
    // Not in with the animals, nor onto the wall from which the next step leads there.
    for (const k of [0, 0.6, 1.2, 1.8]) { const shut = W.enclosed(u + ex * k, v + ez * k); if (shut && shut !== pen) return null; }
    if (!W.within(u, v, 95)) return null;
    const kind: ClimbKind = wet ? 'water' : over ? (rise <= 1.2 ? 'vault' : 'over') : rise <= 1.2 ? 'step' : 'pull';
    // Hands go to the edge that is seen: of a wall or a railing at the body, of a bank or a dock where it is drawn.
    const seen = solid(W, cx, cz, ex, ez, top) ? null : W.brink(cx, cz, ex, ez), lx = -ez, lz = ex, [mx, mz] = at(seen ?? R - 0.04), side = (k: number, d: number, up: number): V3 => [mx + lx * SIDE * k + ex * d, top + up, mz + lz * SIDE * k + ez * d];
    const time = kind === 'vault' ? 0.5 : kind === 'step' ? 0.34 + 0.2 * rise : kind === 'over' ? 0.55 + 0.24 * rise : wet ? 0.55 + 0.2 * Math.max(0.3, rise) : 0.42 + 0.22 * rise;
    return { kind, t: 0, time, from: [x, y, z], to: [u, h, v], edge: [mx, top, mz], dir: [ex, ez], rise, hands: [side(1, 0.05, 0.02), side(-1, 0.05, 0.02)], feet: [side(0.6, -0.06, -0.9), side(-0.6, -0.06, -1.15)], hold: [0, 0, 0, 0], speed: 0, side: 1 };
  }
  return null;
}

/** Is it something built that ends at this height, and not the ground? */
const solid = (W: World, x: number, z: number, ex: number, ez: number, top: number) => { const u = x + ex * 0.45, v = z + ez * 0.45, s = W.surface(u, v); return s.water || Math.abs(s.y - top) > 0.2; };

/** Where one ends up behind or on an edge: x, z, height of the feet, and whether that is on the far side of it. */
type Spot = [number, number, number, boolean];
function land(W: World, at: (s: number) => [number, number], top: number, y: number, rise: number, wet: boolean): Spot | null {
  let on: Spot | null = null, far: Spot | null = null, gone = 0, lvl = top;
  const [d0, e0] = at(0), [d1, e1] = at(1);
  for (let s = 0.4; s < 2.3; s += 0.1) {
    const [u, v] = at(s), g = W.surface(u, v);
    // A bank may go on rising behind its edge. A step higher than the knee is a wall: not through that.
    if (!g.water && g.y > lvl + 0.4) break;
    const f = W.floor(u, v, lvl + 0.4), w = isWater(W.classAt(u, v)) && f.kind === 'water', here = !w && f.y > lvl - 0.35;
    if (!room(W, u, v, here ? Math.max(f.y, lvl - 0.1) : lvl, 0.9, 0.2)) break; // something higher stands behind the edge
    if (here) { gone = 0; lvl = f.y; if (s < 1.15 && !on && room(W, u, v, f.y, TALL) && W.ceiling(u, v, f.y + 0.5) >= f.y + TALL) on = [u, v, f.y, false]; if (s > 1.15) break; continue; }
    // Beyond it. The body must fit down there, from its feet to over the edge.
    const h = w ? Math.max(f.y, g.y - 1.3) : f.y, foot = Math.max(h, Math.min(y, top) - 0.6);
    gone++;
    // A hand or two to the side if need be: a slot behind a wall seldom lies exactly in line with the one before it.
    if (!far && gone > 1 && !w) for (const o of [0, 0.12, -0.12, 0.24, -0.24]) { const a = u - (e1 - e0) * o, b = v + (d1 - d0) * o; if ((!o || Math.abs(W.floor(a, b, lvl + 0.4).y - f.y) < 0.3) && room(W, a, b, foot, Math.max(TALL, top + 0.9 - foot))) { far = [a, b, Math.max(h, top - 2.5), true]; break; } }
    if (far || s > 1.9) break;
  }
  if (wet) return on;
  // Nobody balances on a fence. A broad top is a place to stand, except when one swing carries past it.
  if (!on) return far;
  if (!far) return on;
  return rise <= 1.2 ? far : Math.hypot(far[0] - on[0], far[1] - on[1]) < 0.75 ? far : on;
}

const ease = (k: number) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); }, part = (t: number, a: number, b: number) => ease((t - a) / (b - a)), mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Where the feet are at the moment `c.t`, and which hands and feet hold on. */
export function follow(c: Climb): V3 {
  const { t, from: [x0, y0, z0], to: [x1, y1, z1], edge: [mx, top, mz], dir: [ex, ez], hold } = c;
  // Along the way across: how far each point lies before (negative) or behind the edge.
  const cx = mx - ex * (R + 0.02), cz = mz - ez * (R + 0.02), h = (a: number, b: number) => (t > a - 0.08 && t < b + 0.1 ? Math.min(1, (t - a + 0.08) / 0.08, (b + 0.1 - t) / 0.1) : 0);
  /** A hand: it takes its time to come down again, or it would be there within three pictures. */
  const palm = (a: number, b: number) => (t > a - 0.08 ? Math.min(1, (t - a + 0.08) / 0.08, 1 - part(t, b, Math.min(1, b + 0.36))) : 0);
  if (c.kind === 'vault') {
    const k = t, up = Math.max(top - 0.42, y0 + 0.15), q = k < 0.5 ? mix(y0, up, Math.sin(k * Math.PI)) : mix(y1, up, Math.sin(k * Math.PI));
    const n = c.side > 0 ? 1 : 0, w = c.style ?? 0;
    hold[n] = w === 2 ? 0 : w === 1 ? palm(0.1, 0.42) : palm(0.16, 0.6); hold[1 - n] = w === 1 ? palm(0.1, 0.42) : w === 3 ? palm(0.2, 0.5) : 0; hold[2] = hold[3] = 0;
    return [mix(x0, x1, k), q, mix(z0, z1, k)];
  }
  if (c.kind === 'step') {
    hold[0] = hold[1] = palm(0.05, 0.52); hold[2] = h(0.2, 1); hold[3] = 0;
    const a = part(t, 0, 0.35), b = part(t, 0.3, 1);
    return [mix(mix(x0, cx, a), x1, b), mix(y0, y1, part(t, 0.02, 0.8)), mix(mix(z0, cz, a), z1, b)];
  }
  // First the hands find the edge, then the arms pull, then a knee comes over it.
  const hang = Math.max(y0, top - HANG), chest = top - 0.62, grab = 0.16, pull = c.kind === 'over' ? 0.5 : 0.7;
  hold[0] = hold[1] = c.kind === 'over' ? palm(0.1, 0.7) : palm(0.1, 0.72); hold[2] = hold[3] = h(0.14, pull - 0.12);
  const a = part(t, 0, grab), up = mix(mix(y0, hang, a), chest, part(t, grab * 0.7, pull)), x = mix(x0, cx, a), z = mix(z0, cz, a);
  if (c.kind === 'over') {
    const on = top - 0.3, b = part(t, pull - 0.06, 0.8), d = part(t, 0.7, 1);
    return [mix(x, x1, b), t < pull ? up : mix(mix(up, on, part(t, pull, 0.66)), y1, d * d), mix(z, z1, b)];
  }
  const b = part(t, pull - 0.04, 1);
  return [mix(x, x1, b), mix(up, y1, part(t, pull, 0.96)), mix(z, z1, b)];
}
