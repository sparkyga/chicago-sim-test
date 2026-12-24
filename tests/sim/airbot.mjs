// Flies an air course with a seaplane of its own, outside the game: for medal times, ghosts and the test that every course can be finished.
import { layout, crossing } from '../../src/game/race';
import { byId, Vehicle } from '../../src/game/vehicles';
import { dice } from './boot.mjs';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Where a bot wants to be: `plan` has for every gate the place across it (-1 to 1), the height, and how many metres before it one looks to the next.
 *  With `late`, `off` and `gas` it flies like a person: it reacts late (s), aims wrong by about so much (rad), and leaves the throttle. */
export class Bot {
  constructor(world, c, plan, o = {}) { this.W = world; this.c = c; this.L = layout(c); this.plan = plan; this.o = { late: 0, off: 0, gas: 'boost', seed: 1, ...o }; this.rnd = dice(this.o.seed); this.q = []; this.t = 0; this.e = [0, 0]; this.w = [0, 0]; }
  /** What to do now, on the way to gate number `next`. */
  drive(v, next, dt) {
    const { L, plan, o, W } = this, n = L.length, i = next % n, l = L[i], f = v.flight, total = n * (this.c.laps ?? 1);
    this.t += dt;
    if (v.grounded) { f.aimYaw = f.aimPitch = null; const d = wrap(Math.atan2(v.x - l.x, v.z - l.z) - v.yaw); return { fwd: 1, side: clamp(d * 2, -1, 1), up: 0, boost: o.gas === 'boost', jump: false, brake: false, yaw: v.yaw, look: null, trick: false }; }
    const spot = (k, p) => [k.x + k.rx * p.o * (k.b - k.a) * 0.5 * 0.86, W.surface(k.x, k.z).y + p.y, k.z + k.rz * p.o * (k.b - k.a) * 0.5 * 0.86];
    let to = spot(l, plan[i]);
    const ahead = -((v.x - l.x) * l.nx + (v.z - l.z) * l.nz);
    // Look to the next gate a little early, but only once this one is sure.
    if (ahead < plan[i].cut && next + 1 < total) { const s = Math.sin(v.yaw), c = Math.cos(v.yaw), m = Math.max(0.2, -s * l.nx - c * l.nz), k = (v.x - s * (ahead / m) - l.x) * l.rx + (v.z - c * (ahead / m) - l.z) * l.rz; if (k > l.a + 5 && k < l.b - 5) to = spot(L[(i + 1) % n], plan[(i + 1) % n]); }
    if (this.t > this.w[0]) { this.w[0] = this.t + 0.4 + this.rnd() * 0.8; this.e = [(this.rnd() - 0.5) * 2 * o.off, (this.rnd() - 0.5) * o.off]; }
    const flat = Math.hypot(to[0] - v.x, to[2] - v.z);
    this.q.push([this.t, Math.atan2(v.x - to[0], v.z - to[2]) + this.e[0], Math.atan2(to[1] - v.y, Math.max(12, flat)) + this.e[1]]);
    while (this.q.length > 1 && this.q[1][0] <= this.t - o.late) this.q.shift();
    const [, yaw, pitch] = this.q[0], on = l.g.tint === 0xf0691e && ahead < 48 && ahead > -4;
    if (!f.trick) { f.aimYaw = v.yaw + clamp(wrap(yaw - v.yaw), -2.4, 2.4); f.aimPitch = clamp(pitch, -0.9, 0.7); }
    const turn = Math.abs(wrap(yaw - v.yaw)), side = f.trick ? clamp(wrap(yaw - v.yaw) * 3, -1, 1) : 0;
    return { fwd: o.gas === 'cruise' ? 0 : turn > 1.1 && f.v > 50 ? -0.5 : 1, side, up: 0, boost: o.gas === 'boost' && turn < 0.5, jump: false, brake: false, yaw: v.yaw, look: null, trick: on };
  }
}

/** One run. `each` gets the plane and the time after every frame. */
export function fly(W, c, plan, o = {}, each) {
  const L = layout(c), n = L.length, total = n * (c.laps ?? 1), v = new Vehicle(byId('plane'), W), bot = new Bot(W, c, plan, o), dt = 1 / 60, notes = [], splits = [];
  v.place(c.start.x, W.surface(c.start.x, c.start.z).y, c.start.z, c.start.yaw); v.live = true; v.model.root.visible = false;
  let next = 0, t = 0, misses = 0, extra = 0, bumps = 0, was = { x: v.x, y: v.y, z: v.z };
  while (next < total && t < 260) {
    v.auto = bot.drive(v, next, dt); v.update(dt, v.auto); t += dt;
    for (const e of v.flight.news.splice(0)) if (['wall', 'thump', 'splash'].includes(e.what)) { bumps++; notes.push(`${e.what} at ${v.x.toFixed(0)},${v.y.toFixed(0)},${v.z.toFixed(0)}`); }
    const now = { x: v.x, y: v.y, z: v.z }, l = L[next % n], r = crossing(l, was, now, W.surface(l.x, l.z).y);
    if (r && r.off <= (l.b - l.a) * 2 + 60) { const why = r.off > 0 ? `off by ${r.off.toFixed(1)}${r.high ? ` (height ${r.high.toFixed(1)})` : ''}` : l.g.rule?.(v); if (why && l.must && r.off > 0) { notes.push(`finish missed, ${why}`); misses++; extra += 12; } else if (why) { misses++; extra += (c.miss ?? 3) + (r.off * 2) / v.def.fast; notes.push(`gate ${next}: ${why}`); } next++; splits.push(t - dt * (1 - r.s)); }
    was = now; each?.(v, t);
  }
  v.dispose();
  return { time: next < total ? 999 : splits.at(-1), misses: misses + (total - next), extra, bumps, notes, splits, laps: next };
}

/** The same bot in a real race: on the grid, off at green, round and through the finish. Gives the result, or null if it did not get there. */
export async function race(s, c, plan, o = {}) {
  const R = s.game.races, p = plan.map((e) => (Array.isArray(e) ? { o: e[0], y: e[1], cut: e[2] } : e)), bot = new Bot(s.world, c, p, o);
  await s.go(c.at.x, c.at.z); R.begin(c.id, false);
  for (let i = 0; i < 4000 && !R.on; i++) { s.frame(); await new Promise((r) => setImmediate(r)); }
  const r = R.on;
  for (let t = 0; r && t < 300 && r.state !== 'over'; t += 1 / 60) { if (r.state === 'run') r.v.auto = bot.drive(r.v, r.next, 1 / 60); s.frame(); while (!s.world.isReady(r.v.x, r.v.z, 200)) { s.world.update(r.v.x, r.v.z); await new Promise((q) => setImmediate(q)); } if (R.on !== r) return null; }
  return r?.result ?? null;
}
