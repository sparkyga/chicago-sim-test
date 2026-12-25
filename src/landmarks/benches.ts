import { sitDownAs, standUpAs } from '../anim/made';
import { Rest as Life } from '../anim/rest';
import type { Pose } from '../anim/solve';
import { audio } from '../core/audio';
import { solid } from '../game/art';
import { always, type Act, type Game } from '../game/game';
import { RADIUS } from '../player/player';
import { People } from '../render/people';
import { drawBench, P } from '../world/build/props';
import { Shape } from '../world/build/shape';
import type { Post } from '../world/collision';
import type { Chunk } from '../world/world';
import { brought, SEAT, seat, type Bench } from './benches/seats';
import { WATERSIDE } from './benches/water';
import { E, seated, VIEW } from './shows/kit';

/** Every bench of the city is a seat with three places. The player goes round to its front, sits down and stays as long as they like. */

interface Place { b: Bench; /** Metres to the right of the middle. */ w: number }
interface Rest extends Place { t: number; act: Act }

const { sin, cos, hypot, abs, min, max, PI } = Math;
/** How far one reaches, the places from the middle outward, half the length of a bench, and where one stands to sit down. */
const REACH = 1.3, PLACES: readonly number[] = [0, 0.55, -0.55], HALF = 0.85, FRONT = 0.325;
/** Walking the few steps, in m/s and rad/s, and how much faster than life one sits down and gets up. */
const PACE = 2.4, SPIN = 6, HURRY = 1.35;
/** The figure is drawn this much larger when it is one's own body: see `OWN` in game/game.ts. */
const OWN = 1.045;

/** A point beside a bench: `f` metres ahead of its middle and `w` to the right, seen by whoever sits there. */
const at = (b: Bench, f: number, w: number): [number, number] => [b.x - sin(b.yaw) * f + cos(b.yaw) * w, b.z - cos(b.yaw) * f - sin(b.yaw) * w];
const wrap = (a: number) => Math.atan2(sin(a), cos(a));

let now: Rest | null = null;
/** How whoever sits there holds themselves, for a bench that wants something of them: `upright` 1 is the way one's mother likes it. */
export const manner = { upright: 0 };
/** The benches of the map that are loaded right now. */
const mapped = new Map<Chunk, Bench[]>();
/** The bench at a spot of the map, with its height, or null while it is not loaded. */
export function benchAt(x: number, z: number, r = 0.6): Bench | null { let q: Bench | null = null, d = r; const ask = (b: Bench) => { const e = hypot(b.x - x, b.z - z); if (e < d) { d = e; q = b; } }; for (const l of mapped.values()) l.forEach(ask); brought.forEach(ask); return q; }

/** The bench the player sits on: its middle, which way one looks from it, and for how long, or null. The seconds count from the moment they sit. */
export function sitting(g: Game): { x: number; z: number; yaw: number; seconds: number } | null { return now && g.act === now.act && now.t > 0 ? { x: now.b.x, z: now.b.z, yaw: now.b.yaw, seconds: now.t } : null; }

/** Benches that a module brings along: one mesh for all of a call, so they should stand close together. x, z, and which way one looks who sits there.
 *  `up`: on the bridge or platform over the spot, not on the ground. A bench of the map is turned with `g.world.face(x, z, yaw)`, one that a module
 *  draws itself becomes a seat with `seat` from benches/seats.ts, or `p.seat(…)` in the exteriors. */
export function bench(g: Game, id: string, list: [x: number, z: number, yaw: number][], up = false) {
  g.sites.add({ id: `bench:${id}`, x: list[0][0], z: list[0][1], r: 200, build() {
    const S = new Shape(), W = g.world, mine = list.map(([x, z, yaw]): Bench => ({ x, z, yaw, y: up ? W.floor(x, z, 1e4).y : W.surface(x, z).y })), posts: Post[] = [];
    for (const b of mine) { drawBench(S.at(b.x, b.y, b.z, b.yaw + PI / 2)); for (const w of PLACES) { const [x, z] = at(b, 0, w); posts.push({ x, z, r: 0.24, y0: b.y - 0.1, y1: b.y + SEAT }); } }
    const gone = mine.map(seat);
    return { root: solid(S), solids: { posts }, dispose: () => { for (const f of gone) f(); } };
  } });
}

export function benches(g: Game) {
  const W = g.world, lists = mapped; lists.clear();
  for (const [x, z, deg] of WATERSIDE) W.face(x, z, (deg * PI) / 180);
  W.onChunk.push((c, on) => {
    if (!on) { lists.delete(c); return; }
    const { px, py, pt, pa } = c.raw, q = W.man.chunk / 65535, l: Bench[] = [];
    for (let i = 0; i < (pt?.length ?? 0); i++) if (pt[i] === P.BENCH) { const x = c.x0 + px[i] * q, z = c.z0 + py[i] * q; l.push({ x, z, y: c.H.at(px[i] * q, py[i] * q) + 0.12, yaw: wrap((pa[i] / 128) * PI - PI / 2) }); }
    if (l.length) lists.set(c, l);
  });

  /** Room for a person: no water, no wall, no trunk. */
  const room = (x: number, z: number, y: number, r: number) => { const s = W.surface(x, z), wet = s.water, low = s.y; if (wet && W.floor(x, z, y + 0.55).y < low + 0.25) return false; /* a deck over the water is fine */ const p = W.collision.resolve(x, z, y, y + 1.7, r, 0.55); return !p.hx && !p.hz && abs(W.floor(x, z, y + 0.55).y - y) < 0.5; };
  /** For the feet of somebody who sits there: no trunk, no parked car. */
  const legs = (x: number, z: number, y: number) => { const p = W.collision.resolve(x, z, y, y + 1, 0.12, 0.3); return !p.hx && !p.hz; };
  /** And nobody sits there already, or so close that it would be their lap. */
  const taken = (x: number, z: number, y: number) => !!People.at(x, y, z, 0.5);
  const fits = ({ b, w }: Place) => room(...at(b, -0.03, w), b.y, 0.16) && room(...at(b, FRONT, w), b.y, 0.2) && legs(...at(b, 0.5, w), b.y) && !taken(...at(b, 0, w), b.y);
  /** The corners to go round, from where the player stands to the front of the place. Null if there is no way. */
  const way = ({ b, w }: Place, x: number, z: number): [number, number][] | null => {
    const dx = x - b.x, dz = z - b.z, f = -sin(b.yaw) * dx - cos(b.yaw) * dz, s = cos(b.yaw) * dx - sin(b.yaw) * dz, goal = at(b, FRONT, w), H = b.half ?? HALF;
    if (f > 0.1 || (abs(s) > H + 0.25 && f > -0.3)) return [goal];
    for (const k of s < 0 ? [-1, 1] : [1, -1]) { const c = at(b, 0.05, k * (H + 0.45)); if (room(...c, b.y, 0.25)) return [...(f < -0.3 && abs(s) < H + 0.35 ? [at(b, -0.62, k * (H + 0.4))] : []), c, goal]; }
    return null;
  };

  /** The nearest place that can be had from here. */
  const look = (): Place | null => {
    const p = g.player;
    if (g.act || !g.garage.walking || p.swimming || !g.settled) return null;
    const l: [number, Place][] = [];
    const ask = (b: Bench) => { if (abs(b.x - p.x) + abs(b.z - p.z) < 3 && abs(b.y - p.y) < 0.7) for (const w of b.places ?? PLACES) { const [x, z] = at(b, 0, w), d = hypot(p.x - x, p.z - z); if (d < REACH) l.push([d, { b, w }]); } };
    for (const c of lists.values()) c.forEach(ask);
    brought.forEach(ask);
    return l.sort((a, b) => a[0] - b[0]).find(([, q]) => fits(q) && way(q, p.x, p.z))?.[1] ?? null;
  };
  let near: Place | null = null, wait = 0;
  g.each.push(always((dt) => { // also while the world stands still
    if ((wait -= dt) <= 0) { wait = 0.5; near = look(); }
    if (!near || g.act || !g.garage.walking) return;
    const [x, z] = at(near.b, 0, near.w), d = hypot(g.player.x - x, g.player.z - z), place = near;
    if (d < REACH + 0.1) g.prompts.offer({ label: 'Sit down', dist: d + 0.45, act: () => sit(place) });
  }));

  function sit(place: Place) {
    const p = g.player, { b, w } = place, path = way(place, p.x, p.z), [X, Z] = at(b, FRONT, w), A = g.avatar, R = A.root;
    if (!path) return;
    const floor = (x: number, z: number) => W.floor(x, z, b.y + 0.55).y, ground = (floor(...at(b, FRONT + 0.1, w - 0.1)) + floor(...at(b, FRONT + 0.1, w + 0.1))) / 2;
    // Where the ground falls away in front of it, the feet hang.
    const h = Math.round(min(0.6, max(0.36, b.y + SEAT - ground)) * 50) / 50, sole = b.y + SEAT - h, down = sitDownAs(Math.floor(Math.random() * 3), h), up = standUpAs(Math.floor(Math.random() * 2), h);
    // How one sits, seen from the place where one has stood: the hips are 36 cm behind it, the feet have not moved.
    const back = (v: [number, number, number]): [number, number, number] => [v[0] - 0.36, v[1], v[2]], s = seated(h, 0.05, 0.47), rest: Pose = { ...s, hip: back(s.hip), hands: [back(s.hands[0]), back(s.hands[1])], feet: [back(s.feet[0]), back(s.feet[1])] };
    let does: 'go' | 'down' | 'sit' | 'up' = 'go', t = 0, x = R.position.x, z = R.position.z, y = p.y, yaw = R.rotation.y - PI / 2, goes = 0, leaving = false, looks = false;
    const neck: [number, number, number] = [0, 0, 0], seen = [p.yaw, p.pitch], from = [p.x, p.y, p.z];
    p.autoRun = false; p.vx = p.vy = p.vz = 0;
    near = null;
    const own = [p.x, p.eyeY, p.z], gap = [0, 0, 0]; let since = -1;
    /** The camera goes with the neck of the figure: through one's own eyes 13 cm before and 17 cm above it, a little more when one stands. It comes over from
     *  where the player's eyes were, a few centimetres, in the first third of a second. */
    const eyes = (dt: number) => {
      const n = A.joint('neck', neck);
      // Whoever leans on their knees or lies back does not take the camera along.
      height = does === 'sit' && height ? height : n[1];
      const f = g.first ? n[0] * OWN + 0.13 : A.body.hips[0];
      const to = [x - sin(yaw) * f, y + (g.first ? n[1] * OWN + 0.17 + 0.037 * min(1, max(0, (n[1] - 1.05) / 0.34)) : height + 0.27), z - cos(yaw) * f];
      if (since < 0) { since = 0; to.forEach((v, i) => { gap[i] = own[i] - v; }); } else since += dt;
      const k = max(0, 1 - since * 3), e = k * k * (3 - 2 * k);
      [p.x, p.eyeY, p.z] = to.map((v, i) => v + gap[i] * e) as [number, number, number]; p.y = y;
    };
    /** On one's feet in front of the bench, wherever one was in all this. Where there is no room to walk between the bench and a wall or a car, or something
     *  has been put there meanwhile, half a step ahead or where one came from. */
    const off = () => {
      if (now === me) now = null;
      if (does !== 'go' && A.body.hips[1] < 0.72) { p.x = x; p.z = z; }
      const spot = ([[p.x, p.z], at(b, 0.62, w)] as [number, number][]).find((q) => room(...q, y, RADIUS));
      if (spot) { [p.x, p.z] = spot; p.y = floor(p.x, p.z); } else [p.x, p.y, p.z] = from;
      p.vx = p.vy = p.vz = 0;
    };
    const life = new Life(), view = [0, 0]; let still = 0, height = 0;
    const act: Act = {
      gestures: true,
      title: 'Bench', keys: [E('Stand up'), VIEW], easy: true, own: 'own',
      update: (dt) => {
        const I = g.input, step = hypot(...I.move()) > 0.3 || I.hit('Space');
        // The view turns along on the way down, until the player looks somewhere themselves.
        if (abs(p.yaw - seen[0]) + abs(p.pitch - seen[1]) > 0.004) looks = true;
        if (!looks && !leaving && (does === 'go' || does === 'down')) { const q = wrap(b.yaw - p.yaw) * (1 - Math.exp(-4 * dt)); p.yaw += max(-3 * dt, min(3 * dt, q)); p.pitch += (-0.05 - p.pitch) * (1 - Math.exp(-3 * dt)); }
        seen[0] = p.yaw; seen[1] = p.pitch;
        if (I.hit('KeyE') || step) { I.eat('KeyE'); I.eat('Space'); leaving = true; }
        if (does === 'go') {
          if (leaving) { off(); g.act = null; return; }
          // Along the corners; the last bit one turns round.
          for (let left = PACE * dt; left > 0 && path.length;) { const [u, v] = path[0], d = hypot(u - x, v - z); if (d <= left) { [x, z] = path.shift()!; left -= d; } else { goes = Math.atan2(x - u, z - v); x += ((u - x) / d) * left; z += ((v - z) / d) * left; left = 0; } }
          y = floor(x, z);
          const d = hypot(X - x, Z - z), turn = wrap((path.length && d > 0.55 && path.length > 1 ? goes : b.yaw) - yaw), a = max(-SPIN * dt, min(SPIN * dt, turn));
          yaw += a;
          if (!path.length && abs(turn) < 0.04) {
            if (taken(...at(b, 0, w), b.y)) { off(); g.act = null; return; } // somebody was faster
            does = 'down'; t = 0; yaw = b.yaw; y = sole; audio.play('mount', 0.4);
          }
        } else if (does === 'down') {
          t += dt * (leaving ? -1.6 : HURRY);
          if (t <= 0) { off(); g.act = null; return; }
          if (t >= down.length) { does = 'sit'; me.t = 1e-6; }
        } else if (does === 'sit') {
          me.t += dt;
          if (leaving) { does = 'up'; t = 0; audio.play('mount', 0.4); }
        } else {
          t += dt * (step ? 1.8 : HURRY);
          // The feet carry again: from here on it is walking.
          if (t >= (step ? 0.86 : up.length)) { off(); g.act = null; return; }
        }
        eyes(dt);
      },
      pose: (dt) => {
        R.visible = true; R.position.set(x, y, z); R.rotation.set(0, yaw + PI / 2, 0); R.scale.setScalar(g.first ? OWN : 1);
        if (does === 'go') A.update(dt, 'stand', 0, {});
        else if (does === 'sit') {
          // Looks where the player looks, as far as a neck goes; after a while without that wherever there is something to see. Never quite still.
          const q = wrap(p.yaw - yaw), stiff = manner.upright;
          if (abs(p.yaw - view[0]) + abs(p.pitch - view[1]) > 0.002) still = 0; else still += dt; view[0] = p.yaw; view[1] = p.pitch;
          rest.lean = -0.05 + 0.09 * stiff; rest.shrug = stiff > 0.01 ? [[0, 0.10 * stiff], [0, 0.10 * stiff]] : undefined;
          const asked = still < 5 || g.first || stiff > 0.01 ? { face: abs(q) < 1.9 ? max(-1.1, min(1.1, q)) : 0, look: max(-0.4, min(0.5, -p.pitch * 0.8)) } : null;
          A.update(dt, 'ride', 0, { pose: life.pose(dt, rest, 'free', asked, g.first || stiff > 0.01) });
        } else A.update(dt, 'ride', 0, { motion: { motion: does === 'down' ? down : up, t } });
      },
      cancel: off,
    }, me: Rest = { b, w, t: 0, act };
    now = me;
    g.act = act;
  }
}
