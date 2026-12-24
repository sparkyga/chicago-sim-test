// Drives any boat course: along a smooth line through the gates, by eye, hand and a feeling for the next corner. Used for medal times, for the runs that
// ship with the game and as the test that every course can be finished. `line` holds what a search has found: an offset per gate and a few habits.
// It may only do what a player can: full throttle or part of it, the wheel, and Space, which slides a boat and makes a jet ski hop.
import { layout } from '../../src/game/race';
import { IDLE } from '../../src/game/vehicles';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Metres to the right of the middle, for the plain line: close to a single buoy, the middle of a pair. The habits: how many seconds ahead one looks, how hard
 *  one steers toward it, how fast one trusts a corner, and from which angle and speed on the stern is swung round. */
export const plain = (c) => ({ at: layout(c).map((l) => (l.mark === 'left' ? 6 : l.mark === 'right' ? -6 : 0)), ahead: 0.62, sharp: 3, corner: 1, slew: 9, big: 1.1 });

/** Points every metre or so along all laps. A gate is passed in its own direction, more or less. */
export function path(c, line) {
  const plan = layout(c), laps = c.laps ?? 1, P = [[c.start.x, c.start.z, -Math.sin(c.start.yaw), -Math.cos(c.start.yaw), -1]];
  for (let k = 0; k < laps; k++) plan.forEach((l, i) => {
    P.push([l.x + l.rx * line.at[i], l.z + l.rz * line.at[i], 0, 0, k * plan.length + i]);
  });
  const e = plan.at(-1); P.push([P.at(-1)[0] + e.nx * 40, P.at(-1)[1] + e.nz * 40, e.nx, e.nz, 1e9]);
  // The way through each point halves the turn, weighted toward the nearer neighbour.
  for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], d = P[i + 1], u = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1, x = (b[0] - a[0]) / u / u + (d[0] - b[0]) / v / v, z = (b[1] - a[1]) / u / u + (d[1] - b[1]) / v / v, l = Math.hypot(x, z) || 1, g = plan[(i - 1) % plan.length]; [b[2], b[3]] = l < 0.004 ? [g.nx, g.nz] : [x / l, z / l]; }
  const out = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L)), m = L * 1.05;
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2; out.push([h0 * a[0] + h1 * m * a[2] + h2 * b[0] + h3 * m * b[2], h0 * a[1] + h1 * m * a[3] + h2 * b[1] + h3 * m * b[3], b[4]]); }
  }
  return out;
}

/** Whoever sits at the wheel. `human` adds late reactions, a hand that is not steady and lines that are not quite right. */
export class Pilot {
  constructor(course, line = plain(course), human = null, rnd = Math.random) { this.c = course; this.p = path(course, line); this.line = { ...plain(course), ...line, ...(human?.habits ?? {}) }; this.i = 0; this.h = human; this.rnd = rnd; this.late = []; this.t = 0; this.off = 0; this.aimOff = 0; }
  /** Once a frame: what to do now. */
  drive(v, dt, next = -1) {
    const { p, line: L, h } = this, sp = Math.max(4, Math.hypot(v.vx, v.vz));
    let best = 1e9, at = this.i;
    for (let i = this.i; i < Math.min(p.length, this.i + 40); i++) { const d = (p[i][0] - v.x) ** 2 + (p[i][1] - v.z) ** 2; if (d < best) { best = d; at = i; } }
    // Gone past a gate without getting it: back to well before it, and along the line once more.
    if (next >= 0 && p[at][2] > next && at - p.findLastIndex((q) => q[2] === next) > 22) { const g = p.findLastIndex((q) => q[2] === next); at = Math.max(0, g - 45); }
    // Stopped by something: back off, wheel the other way.
    this.stop = Math.hypot(v.vx, v.vz) < 0.7 && this.t > 3 ? (this.stop ?? 0) + dt : 0;
    if (this.stop > 1) { this.tries = this.t - (this.stuckAt ?? -99) < 9 ? this.tries + 1 : 1; this.stuckAt = this.t; this.back = 1.2 + 0.9 * this.tries; this.stop = 0; this.side = this.tries % 2 ? Math.sign(this.e || 1) : -Math.sign(this.e || 1); at = Math.max(0, at - 14); this.late.length = 0; }
    this.i = at; this.t += dt;
    if ((this.back -= dt) > 0) return { ...IDLE, fwd: -1, side: -this.side, yaw: v.yaw };
    if (h && (this.off -= dt) < 0) { this.off = 0.5 + this.rnd(); this.aimOff = (this.rnd() - 0.5) * 2 * h.wobble; }
    const far = Math.round(4 + sp * L.ahead), q = p[Math.min(p.length - 1, at + far)], e = wrap(Math.atan2(v.x - q[0], v.z - q[1]) - v.yaw) + (h ? this.aimOff - v.hull.w * h.late * h.foresight : 0); // whoever reacts late learns to let go of the wheel early
    // How sharp does it get within the distance it takes to slow down?
    let need = 0;
    for (let k = 0; k < 4 + sp * 1.1; k += 4) { const a = p[Math.min(p.length - 1, at + k)], b = p[Math.min(p.length - 1, at + k + 6)], c = p[Math.min(p.length - 1, at + k + 12)], t = Math.abs(wrap(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]))) / Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])); need = Math.max(need, t); }
    const most = (v.hull.feel.turn / Math.max(0.004, need)) * 1.12 * L.corner * (h ? h.care : 1), hop = !!v.def.jump, slide = !hop && Math.abs(e) > L.big * (this.sliding ? 0.55 : 1) && sp > L.slew * (this.sliding ? 0.5 : 1);
    this.sliding = slide; this.e = e;
    const o = { ...IDLE, fwd: 1, boost: true, side: slide ? Math.sign(e) : clamp(e * L.sharp, -1, 1), brake: slide, jump: false, yaw: v.yaw };
    if (sp > most * 1.15 && !slide) o.fwd = sp > most * 1.6 && sp > 7 ? -1 : sp > most * 1.3 && sp > 5.5 ? 0 : 0.5;
    // Pointing well past where one has to go: anybody lifts.
    if (h && Math.abs(e) > h.lift && sp > 11 && !slide) o.fwd = 0;
    // A boom ahead: hop over it.
    if (hop) for (const b of this.c.over?.booms ?? []) { const s = Math.sin(b.yaw), c = Math.cos(b.yaw), u = s * (v.x - b.x) + c * (v.z - b.z), w = Math.abs(c * (v.x - b.x) - s * (v.z - b.z)); if (u > 1 && u < sp * 0.42 && w < b.w / 2 + 2 && Math.cos(v.yaw - b.yaw) > 0.5) o.jump = true; }
    if (h) { if (h.keys) { o.side = Math.abs(o.side) < 0.3 ? 0 : Math.sign(o.side); if (o.fwd > 0) o.fwd = 1; } this.late.push([this.t, o]); while (this.late.length > 1 && this.late[1][0] <= this.t - h.late) this.late.shift(); return this.late[0][0] <= this.t - h.late ? this.late[0][1] : { ...IDLE, fwd: 1, boost: true, yaw: v.yaw }; }
    return o;
  }
}
/** What a drive looks like on a keyboard. */
export const keys = (o, v) => [...(o.fwd > 0.45 ? ['KeyW'] : o.fwd < -0.3 ? ['KeyS'] : []), ...(o.side > 0.3 ? ['KeyA'] : o.side < -0.3 ? ['KeyD'] : []), ...((v.def.jump ? o.jump : o.brake) ? ['Space'] : [])];
/** Three kinds of people, all of them on a keyboard. The first drives it for the first time: slow into corners, wide of the buoys, and has not heard that Space
 *  swings the stern round. The second has found that out. The third knows the course and what the boat can do, but has human hands. */
export const PEOPLE = {
  careful: { late: 0.34, wobble: 0.11, care: 0.74, lift: 0.42, keys: true, foresight: 0.75, habits: { ahead: 1.05, sharp: 2.6, corner: 1.05, big: 9 } },
  decent: { late: 0.26, wobble: 0.07, care: 0.9, lift: 0.5, keys: true, foresight: 0.9, habits: { ahead: 0.95, sharp: 3, corner: 1.2, big: 1.35 } },
  good: { late: 0.19, wobble: 0.035, care: 1, lift: 0.55, keys: true, foresight: 1, habits: { ahead: 0.85, sharp: 3.6 } },
};

/** Run a course in the game with somebody at the wheel. Gives the result, or null when it did not end. */
export async function race(s, id, pilot, { most = 700, fps = 60, each } = {}) {
  const { game: g, input: I } = s, R = g.races;
  R.begin(id, false);
  for (let i = 0; i < 6000 && !g.settled; i++) { s.frame(); if (i % 4 === 3) await new Promise((r) => setImmediate(r)); }
  const r = R.on; let bumps = 0;
  for (let i = 0; i < 4000 && !g.world.isReady(r.course.start.x, r.course.start.z, 150); i++) { s.frame(); await new Promise((q) => setImmediate(q)); }
  if (r.state === 'lights') r.again();
  s.run(12, () => { if (r.state === 'lights' && r.left < 0.15) I.set('KeyW', true); return r.state !== 'lights'; }, 1 / fps);
  for (let n = 0; n < most * fps && r.state === 'run' && R.on === r; n++) { r.v.auto = pilot.drive(r.v, 1 / fps, r.next); s.frame(1 / fps); if (r.v.bumped) bumps++; each?.(r); if (n % 15 === 14) await new Promise((q) => setImmediate(q)); /* or no new ground would ever arrive */ }
  I.set('KeyW', false);
  return r.result ? { ...r.result, at: r.next } : null;
}
