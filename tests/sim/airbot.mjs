// Flies air courses with a seaplane of its own, outside the game: a bot for medal times and ghosts, and made-up people for the question whether a course is fair.
import { layout, crossing } from '../../src/game/race';
import { through, way } from '../../src/game/race/trail';
import { byId, Vehicle } from '../../src/game/vehicles';
import { dice } from './boot.mjs';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28319 * r()), ORANGE = 0xf0691e;
/** The part of an opening that is worth aiming at, in metres right of the gate's middle. */
const room = (l) => (l.mark === 'left' ? [4.4, 26] : l.mark === 'right' ? [-26, -4.4] : [l.a * 0.86, l.b * 0.86]);
const still = { jump: false, brake: false, yaw: 0, look: null, trick: false };

/** A bot that follows a smooth way without fault. `plan` has for every gate: the place across it (-1 to 1), the height, how many seconds ahead it looks on the way there, and up to what turn it keeps full throttle. */
export class Bot {
  constructor(world, c, plan) {
    this.W = world; this.c = c; this.L = layout(c); this.plan = plan; this.loop = (c.laps ?? 1) > 1; this.at = 0; this.gate = -1;
    this.path = way(world, this.L, c.start, this.loop, this.L.map((l, i) => { const [a, b] = room(l), k = (a + b) / 2 + ((b - a) / 2) * plan[i].o; return [l.x + l.rx * k, world.surface(l.x, l.z).y + plan[i].y, l.z + l.rz * k]; }));
    this.from = this.L.map((_, i) => this.path.findIndex((p) => p.gate === i));
  }
  drive(v, next, dt) {
    const { L, plan, path } = this, n = L.length, i = next % n, l = L[i], f = v.flight, ahead = -((v.x - l.x) * l.nx + (v.z - l.z) * l.nz);
    if (this.gate !== i) { this.gate = i; this.at = this.from[i]; }
    // The nearest point of this stretch, only ever forward, then so many seconds on from there.
    const d = (k) => (path[k].x - v.x) ** 2 + (path[k].z - v.z) ** 2;
    while (this.at + 1 < path.length && path[this.at + 1].gate === i && d(this.at + 1) <= d(this.at)) this.at++;
    let far = Math.max(18, f.v * plan[i].look), k = this.at, to = null;
    for (; far > 0; k++) { if (!this.loop && k + 1 >= path.length) { const q = path.at(-1); to = { x: q.x + L[n - 1].nx * 80, y: q.y, z: q.z + L[n - 1].nz * 80 }; break; } const a = path[k % path.length], b = path[(k + 1) % path.length]; far -= Math.hypot(a.x - b.x, a.z - b.z); }
    to ??= path[k % path.length];
    const yaw = Math.atan2(v.x - to.x, v.z - to.z), e = wrap(yaw - v.yaw);
    if (v.grounded) { f.aimYaw = f.aimPitch = null; return { ...still, fwd: 1, side: clamp(e * 2, -1, 1), up: 0, boost: true }; }
    const on = l.g.tint === ORANGE && ahead < 48 && ahead > -4;
    if (!f.trick) { f.aimYaw = v.yaw + clamp(e, -2.4, 2.4); f.aimPitch = clamp(Math.atan2(to.y - v.y, Math.max(12, Math.hypot(to.x - v.x, to.z - v.z))), -0.9, 0.7); }
    return { ...still, fwd: 1, side: f.trick ? clamp(e * 3, -1, 1) : 0, up: 0, boost: Math.abs(e) < plan[i].gas, trick: on };
  }
}
/** Plans are kept as short lists. */
export const plan = (l) => l.map(([o, y, look, gas]) => ({ o, y, look, gas }));

/** Seconds until something seen is acted on, error of pointing (rad), how well they allow for what the plane is still doing, seconds between decisions, misjudgment (share), slip of the finger (s),
 *  how far ahead they look (s; 0 looks only at the next gate), and what they do with the throttle: nothing, W, or W and Shift. */
const SKILL = {
  new: { delay: 0.32, err: 0.03, fore: 0.4, think: 0.16, gain: 1.7, miss: 0.25, slip: 0.05, look: 0, gas: 0, bear: 5.5 },
  fair: { delay: 0.25, err: 0.02, fore: 0.7, think: 0.12, gain: 2.1, miss: 0.16, slip: 0.03, look: 1.35, gas: 1, bear: 4 },
  good: { delay: 0.2, err: 0.012, fore: 0.9, think: 0.08, gain: 2.6, miss: 0.08, slip: 0.018, look: 1.15, gas: 2, bear: 2.5 },
};
export const SKILLS = Object.keys(SKILL), HANDS = ['mouse', 'keys', 'thumb'];
/** What a tap does: how far the plane turns and how much height it wins or loses for a key held so many seconds. Measured once over the lake; people learn this by feel. */
let TAPS = null;
function taps(W) {
  if (TAPS) return TAPS;
  const T = [0, 0.06, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.65, 0.8, 1, 1.3, 1.7], run = (T, side, up) => { const v = new Vehicle(byId('plane'), W); v.model.root.visible = false; v.place(2600, 60, 1500, 0); v.flight.launch(50); v.flight.hold = 60; for (let t = 0; t < T + 1.1; t += 1 / 120) v.update(1 / 120, { ...still, fwd: 1, boost: false, side: t < T ? side : 0, up: t < T ? up : 0 }); const r = [Math.abs(v.yaw), Math.abs(v.y - 60)]; v.dispose(); return r; };
  return (TAPS = { T, turn: T.map((t) => run(t, 1, 0)[0]), up: T.map((t) => run(t, 0, 1)[1]), down: T.map((t) => run(t, 0, -1)[1]) });
}
const tap = (table, T, want) => { for (let i = 1; i < T.length; i++) if (table[i] >= want) return T[i - 1] + ((T[i] - T[i - 1]) * (want - table[i - 1])) / Math.max(1e-6, table[i] - table[i - 1]); return T.at(-1); };

/** Somebody at a mouse, a keyboard or a phone. The new ones aim at the next gate, the others follow the dotted line. */
export class Person {
  constructor(world, c, path, hand, skill, seed) { this.W = world; this.c = c; this.L = layout(c); this.path = path; this.hand = hand; this.S = SKILL[skill]; this.r = dice(seed); this.log = []; this.t = this.next = 0; this.u = { side: 0, up: 0 }; this.off = [0, 0]; this.trick = 0; this.lead = 0.8 + gauss(this.r) * (skill === 'good' ? 0.06 : skill === 'fair' ? 0.12 : 0.2); }
  /** The point one steers for. */
  aim(v, next) {
    const { L, S, W, path } = this, n = L.length, l = L[next % n], total = n * (this.c.laps ?? 1), ahead = -((v.x - l.x) * l.nx + (v.z - l.z) * l.nz);
    if (!S.look) { const g = ahead < 16 && next + 1 < total ? L[(next + 1) % n] : l; return through(W, g); }
    let best = 1e9, at = 0;
    for (let i = 0; i < path.length; i++) if (path[i].gate === next % n) { const d = Math.hypot(path[i].x - v.x, path[i].z - v.z); if (d < best) { best = d; at = i; } }
    let far = Math.max(30, v.flight.v * S.look), i = at;
    for (; far > 0; i++) { const a = path[i % path.length], b = path[(i + 1) % path.length]; if ((this.c.laps ?? 1) < 2 && i + 1 >= path.length) return [a.x + l.nx * 60, a.y, a.z + l.nz * 60]; far -= Math.hypot(a.x - b.x, a.z - b.z); }
    const p = path[i % path.length]; return [p.x, p.y, p.z];
  }
  drive(v, next, dt) {
    const { S, r, hand, L } = this, f = v.flight, l = L[next % L.length], to = this.aim(v, next), M = taps(this.W);
    this.t += dt;
    const go = { ...still, fwd: 1, boost: S.gas > 1 }, d = Math.hypot(to[0] - v.x, to[2] - v.z);
    this.log.push([Math.atan2(v.x - to[0], v.z - to[2]), Math.atan2(to[1] - v.y, Math.max(14, d)), v.yaw, to[1] - v.y - v.vy * 0.4, f.turn, 0, f.aimYaw ?? v.yaw, f.aimPitch ?? v.pitch]);
    if (this.log.length > 60) this.log.shift();
    const o = this.log[Math.max(0, this.log.length - 1 - Math.round(S.delay / dt))], e = (s = 1) => gauss(r) * S.err * s, m = () => 1 + gauss(r) * S.miss;
    let fresh = null;
    if ((this.next -= dt) <= 0) {
      this.next = S.think;
      // What is still wrong once the plane has done what it is already doing.
      const yaw = wrap(o[0] - o[2]) + e() - f.turn * (S.delay + 0.1) * S.fore;
      if (hand === 'mouse') fresh = [clamp((wrap(o[0] - o[6]) + e()) * 0.55 * m(), -0.6, 0.6), clamp((o[1] - o[7] + e()) * 0.55 * m(), -0.4, 0.4)];
      else if (hand === 'thumb') { const p = o[1] + e(); this.u = { side: Math.abs(yaw) < 0.03 ? 0 : clamp(S.gain * yaw * m(), -1, 1), up: Math.abs(p) < 0.05 ? 0 : clamp((p / (p > 0 ? 0.62 : 0.75)) * m(), -1, 1) }; }
      else {
        // A key is pressed for as long as it takes, by feel, and then one looks again. A long press is corrected on the way.
        const side = Math.sign(yaw), far = Math.abs(yaw), T = far < 0.045 ? 0 : Math.max(0.05, tap(M.turn, M.T, far) * m() + gauss(r) * S.slip);
        if (this.t >= this.off[0] + S.delay * 0.8 || (this.u.side && this.t < this.off[0] && this.off[0] - this.t > 0.25)) { this.u.side = T ? side : 0; this.off[0] = this.t + T; }
        const dy = o[3], up = Math.sign(dy), Y = Math.abs(dy) < S.bear ? 0 : Math.max(0.05, tap(up > 0 ? M.up : M.down, M.T, Math.abs(dy)) * m() + gauss(r) * S.slip);
        if (this.t >= this.off[1] + S.delay + 0.5) { this.u.up = Y ? up : 0; this.off[1] = this.t + Math.min(Y, 1); }
      }
    }
    if (hand === 'keys') { if (this.t >= this.off[0]) this.u.side = 0; if (this.t >= this.off[1]) this.u.up = 0; }
    // Rules of a gate: on edge a moment before, level a moment before.
    const ahead = -((v.x - l.x) * l.nx + (v.z - l.z) * l.nz) / Math.max(20, f.v), sure = ahead < 1.4 && ahead > -0.2;
    if (l.g.tint === ORANGE && ahead < this.lead && ahead > -0.05) this.trick = 0.12; else this.trick -= dt;
    const flat = l.g.tint !== undefined && l.g.tint !== ORANGE && sure && ahead < 0.45, off = Math.abs(wrap(o[0] - o[2]));
    if (v.grounded) return { ...go, side: hand === 'mouse' ? clamp(wrap(o[0] - o[2]) * 2, -1, 1) : this.u.side, up: 0 };
    return { ...go, fwd: S.gas ? 1 : 0, boost: S.gas > 1 && off < 0.5, side: hand === 'mouse' || (flat && S.look) ? 0 : this.u.side, up: hand === 'mouse' ? 0 : this.u.up, look: hand === 'mouse' ? (f.trick || (flat && S.look) ? [0, 0] : fresh ?? [0, 0]) : null, trick: this.trick > 0 };
  }
}

/** One run without the game around it. `each` gets the plane and the time after every frame. */
export function fly(W, c, who, each) {
  const L = layout(c), n = L.length, total = n * (c.laps ?? 1), v = new Vehicle(byId('plane'), W), dt = 1 / 60, notes = [], splits = [];
  v.place(c.start.x, W.surface(c.start.x, c.start.z).y, c.start.z, c.start.yaw); v.live = true; v.model.root.visible = false;
  let next = 0, t = 0, misses = 0, extra = 0, bumps = 0, was = { x: v.x, y: v.y, z: v.z }, back = 0; const lost = [], air = [];
  while (next < total && t < 420 && back < 4) {
    v.auto = who.drive(v, next, dt); v.update(dt, v.auto); t += dt;
    for (const e of v.flight.news.splice(0)) if (['wall', 'thump', 'splash'].includes(e.what)) { bumps++; notes.push(`${e.what} at ${v.x.toFixed(0)},${v.y.toFixed(0)},${v.z.toFixed(0)} before gate ${(next % n) + 1}`); }
    const now = { x: v.x, y: v.y, z: v.z }, l = L[next % n], r = crossing(l, was, now, W.surface(l.x, l.z).y);
    if (r && r.off <= (l.b - l.a) * 2 + 60) {
      // How much air there was to the nearest side of the opening.
      { const k = (was.x + (now.x - was.x) * r.s - l.x) * l.rx + (was.z + (now.z - was.z) * r.s - l.z) * l.rz, y = now.y - W.surface(l.x, l.z).y; air.push(l.mark === 'ring' ? (l.b - l.a) / 2 - Math.hypot(k, y - (l.lo + l.hi) / 2) - 2.5 : (l.mark === 'left' ? k : l.mark === 'right' ? -k : Math.min(k - l.a, l.b - k)) - 3.5); }
      const why = r.off > 0 ? `off by ${r.off.toFixed(1)}${r.high ? ` (height ${r.high.toFixed(1)})` : ''}` : l.g.rule?.(v);
      if (why && l.must && r.off > 0) { notes.push(`finish missed, ${why}`); lost.push(next % n); misses++; extra += 12; next++; splits.push(t); } else {
        if (why) { misses++; lost.push(next % n); extra += (c.miss ?? 3) + (r.off * 2) / v.def.fast; notes.push(`gate ${(next % n) + 1}: ${why}`); }
        next++; splits.push(t - dt * (1 - r.s));
      }
    }
    was = now; each?.(v, t, next);
  }
  v.dispose();
  return { time: next < total ? 999 : splits.at(-1), misses: misses + (total - next), extra, bumps, notes, splits, lost, laps: next, /** Least air at a gate, over what is safe, and how often it was less. */ air: Math.min(...air), tight: air.filter((a) => a < -0.1).length, close: air.reduce((q, a) => q + Math.max(0, 0.3 - a), 0) };
}

/** Everything along a course is loaded and stays: for flying it many times. */
export async function load(s, c) {
  const W = s.world, L = layout(c), P = [[c.start.x, c.start.z], ...L.map((l) => [l.x, l.z])];
  W.detach = () => {};
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[i + 1] ?? p, n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 170) || 1; for (let k = 0; k < n; k++) await s.put(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n); }
}

/** What stands in the way of the dotted line, as wide as the plane needs it: a list of places, best empty. */
export function snags(W, c, wide = 5) {
  const out = [], p = way(W, layout(c), c.start, (c.laps ?? 1) > 1);
  for (let i = 1; i < p.length; i++) for (let k = 0; k < 4; k++) {
    const a = p[i - 1], b = p[i], f = k / 4, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f, q = W.collision.resolve(x, z, y - 0.2, y + 3, wide, 0), g = W.surface(x, z);
    if (q.hx || q.hz) out.push(`wall beside (${x.toFixed(0)}, ${y.toFixed(0)}, ${z.toFixed(0)}) before gate ${b.gate + 1}`); else if (W.slab(x, z, y + 0.1, y + 2.9)) out.push(`deck at (${x.toFixed(0)}, ${y.toFixed(1)}, ${z.toFixed(0)}) before gate ${b.gate + 1}`); else if (!g.water && g.y > y - 0.5) out.push(`ground at (${x.toFixed(0)}, ${y.toFixed(1)}, ${z.toFixed(0)}) before gate ${b.gate + 1}`);
  }
  return out;
}

/** The bot in a real race: on the grid, off at green, round and through the finish. Gives the result, or null if it did not get there. */
export async function race(s, c, line) {
  const R = s.game.races, bot = new Bot(s.world, c, Array.isArray(line[0]) ? plan(line) : line);
  await s.go(c.at.x, c.at.z); R.begin(c.id, false);
  for (let i = 0; i < 4000 && !R.on; i++) { s.frame(); await new Promise((r) => setImmediate(r)); }
  const r = R.on;
  for (let t = 0; r && t < 300 && r.state !== 'over'; t += 1 / 60) { if (r.state === 'run') r.v.auto = bot.drive(r.v, r.next, 1 / 60); s.frame(); while (!s.world.isReady(r.v.x, r.v.z, 200)) { s.world.update(r.v.x, r.v.z); await new Promise((q) => setImmediate(q)); } if (R.on !== r) return null; }
  return r?.result ?? null;
}
