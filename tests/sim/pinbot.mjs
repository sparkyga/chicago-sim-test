// Made-up pinball players. They see the ball, choose what to do with a flipper and press at the right moment, less well or better: `off` is how many milliseconds their thumbs
// are off (one sigma), `react` how long they need to answer to a bounce, `trap` how often they think of holding the ball, `aim` how often they aim at all, `save` whether they shove.
import { ball, Field, STEP } from '../../src/landmarks/pinball/ball';
import { BAT, LANES } from '../../src/landmarks/pinball/table';
import { PULL, Round } from '../../src/landmarks/pinball/rules';

export const SKILL = {
  /** Has never stood at a table: hits at the ball when it is near, often with both hands. */
  beginner: { off: 60, react: 0.34, trap: 0.05, aim: 0.1, save: 0.05, both: 0.4, plunge: 160 },
  /** Has played a few evenings. */
  middle: { off: 24, react: 0.24, trap: 0.45, aim: 0.75, save: 0.35, both: 0.05, plunge: 70 },
  /** Plays every week. */
  good: { off: 11, react: 0.2, trap: 0.85, aim: 0.97, save: 0.7, both: 0, plunge: 30 },
};
export const dice = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Every spot, `by` millimetres apart, that a ball can get to from the middle of the table. */
export function spots(by = 6) {
  const f = new Field(1), b = ball(), key = (i, j) => i * 1000 + j, seen = new Set(), out = [], todo = [[Math.round(234 / 3), Math.round(500 / 3)]]; b.at = 'play'; f.balls.push(b); f.set('gate', false); for (let i = 0; i < 4; i++) f.set(`star${i}`, false); f.bats.forEach((q) => { q.x += q.side; });
  const free = (x, y) => { b.x = x * mm; b.y = y * mm; f.free(b); return Math.hypot(b.x / mm - x, b.y / mm - y) < 0.05; };
  while (todo.length) { const [i, j] = todo.pop(), k = key(i, j); if (seen.has(k)) continue; seen.add(k); const x = i * 3, y = j * 3; if (y < 111 || y > 1050 || x < 12 || x > 470 || !free(x, y)) continue; if (i % (by / 3) === 0 && j % (by / 3) === 0) out.push([x, y]); todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  return out;
}
const normal = (rnd) => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.283185 * rnd());

const mm = 1e-3, LEN = BAT.len * mm, DEG = Math.PI / 180;
/** Place of a ball in the frame of a flipper: along it from the axle, and distance from its surface. */
export function on(f, b) { const s = -f.side, c = Math.cos(f.a), q = Math.sin(f.a), dx = (b.x - f.x) * s, dy = b.y - f.y, u = dx * c + dy * q, h = -dx * q + dy * c; return [u, h - 0.0135 - (BAT.r0 + ((BAT.r1 - BAT.r0) * Math.max(0, Math.min(LEN, u))) / LEN) * mm]; }

// Where a flip sends a ball that rolls along the resting flipper, by its place and its speed: degrees to the far side, and metres a second.
const US = Array.from({ length: 25 }, (_, i) => 0.006 + i * 0.0026), VS = [0, 0.15, 0.3, 0.5, 0.7, 0.9, 1.2];
const MAP = VS.map((v) => US.map((u) => {
  const f = new Field(9), b = ball(), L = f.bats[0], c = Math.cos(L.a), s = Math.sin(L.a), h = 0.0135 + (BAT.r0 + ((BAT.r1 - BAT.r0) * u) / LEN) * mm + 1e-5;
  Object.assign(b, { at: 'play', x: L.x + u * c - h * s, y: L.y + u * s + h * c, vx: v * c, vy: v * s, lay: 0 }); b.wy = b.vx / 0.0135; b.wx = -b.vy / 0.0135; b.wz = -v / 0.0135;
  f.balls.push(b); f.t = 0.001; L.on = true;
  for (let i = 0; i < 300 && b.y < 0.3 && b.at === 'play'; i++) f.step();
  return [Math.atan2(b.vx, b.vy) / DEG, Math.hypot(b.vx, b.vy)];
}));
/** Direction of a shot from place `u` on the flipper with speed `v` along it. */
export function shot(u, v) {
  const i = Math.max(0, Math.min(US.length - 1.001, (u - US[0]) / 0.0026)), q = Math.max(0, Math.min(VS.at(-1) - 1e-6, v)), j = VS.findLastIndex((k) => k <= q), a = i % 1, b = (q - VS[j]) / (VS[j + 1] - VS[j]), k = Math.floor(i), P = (n) => (MAP[j][k][n] * (1 - a) + MAP[j][k + 1][n] * a) * (1 - b) + (MAP[j + 1][k][n] * (1 - a) + MAP[j + 1][k + 1][n] * a) * b;
  return [P(0), P(1)];
}

/** A ball that lies still on a raised flipper: 0 the left one, 1 the right one. */
export function cradle(i, seed = 5) {
  const f = new Field(seed), L = f.bats[i], b = ball(); L.on = true; for (let k = 0; k < 90; k++) f.step();
  f.balls.push(Object.assign(b, { at: 'play', x: L.x - L.side * 0.018, y: 0.216 })); for (let k = 0; k < 2400; k++) f.step();
  return f;
}
/** What a shot has come to: the first target it reaches. */
export const reached = (w, id, v) => (w === 'off' && id === 'home' ? 'l' : w === 'cup' && id === 'in' ? 'park' : w === 'wire' && id === 'orbit' && v > 0 ? 'orbit' : w === 'wire' && id === 'letin' && v > 0 ? 'gate' : w === 'star' ? id : '');
/** Let go of a ball in the cradle, flip so many milliseconds later: what does it hit? Runs through all moments, `by` milliseconds apart. */
export function sweep(i, { from = 250, to = 1250, by = 4, open = true } = {}) {
  const base = cradle(i), out = []; if (open) base.set('gate', false);
  base.bats[i].on = false; let at = 0;
  for (let ms = from; ms <= to; ms += by) {
    while (at < ms / 1000) { base.step(); at += STEP; }
    const b0 = base.balls[0], [u] = on(base.bats[i], b0); if (b0.y < 0.13 || u > 0.075) break;
    const L = base.bats[i], v = Math.max(0, b0.vx * -L.side * Math.cos(L.a) + b0.vy * Math.sin(L.a)), f = base.copy(), b = f.balls[0]; f.bats[i].on = true;
    let got = '', dir = 0; f.heard = (w, id, q) => { got ||= reached(w, id, q); };
    for (let k = 0; k < 1500 && !got && b.at !== 'gone'; k++) { f.step(); if (!dir && b.y > 0.27) dir = Math.atan2(b.vx * -L.side, b.vy) / DEG; }
    out.push({ ms, got, map: shot(u, v)[0], dir });
  }
  return out;
}
/** Everybody has learned where to hit: the middle of the longest stretch of moments that leads to a target, as directions. */
const AIM = [0, 1].map((i) => {
  const l = sweep(i, { by: 6 }), out = {};
  for (let a = 0, k = 1; k <= l.length; k++) if (k === l.length || l[k].got !== l[a].got) { const g = l[a].got; if (g && k - a > (out[g]?.n ?? 1)) { const m = l[Math.floor((a + k - 1) / 2)]; out[g] = { n: k - a, map: m.map, dir: m.dir }; } a = k; }
  return out;
});
/** What there is to aim at, and how much one wants it. */
function targets(r, side) {
  const l = [], i = side < 0 ? 0 : 1, left = r.stars.filter((q) => !q).length;
  if (AIM[i].l) l.push(['l', 3 + Math.min(2, r.rides)]);
  if (AIM[i].orbit && r.tanks <= 0) l.push(['orbit', 1.4]);
  if (AIM[i].park && i) l.push(['park', 3.2]);
  if (AIM[i].gate && r.open) l.push(['gate', 9]);
  r.stars.forEach((s, k) => { if (s && AIM[i][`star${k}`]) l.push([`star${k}`, 1.2 + 0.5 * left]); });
  return l.map(([id, w]) => ({ id, w, ...AIM[i][id] }));
}

/** Two tables to try things out on. */
const A = new Field(1), B = new Field(1), quiet = () => {};

/** Plays a round, button by button. Call `press()` before every step of the table; `send(key, down)` hands on what it does. */
export class Player {
  constructor(round, skill, seed = 1, send = (k, d) => round.press(k, d)) { Object.assign(this, { r: round, s: skill, send, rnd: dice(seed) }); this.plan = [null, null]; this.down = [false, false]; this.p = null; this.look = 0; this.bumped = -9; const was = round.heard; round.heard = (w, i, v, b) => { was(w, i, v, b); if (w !== 'bat' && w !== 'wire' && w !== 'drop' && v > 0.12) this.bumped = round.time; }; this.log = []; this.shoved = -9; }
  /** Remember what was wanted, to see later whether it came to that. */
  note(goal, kind, miss, i) { this.log.push({ goal, kind, miss, i, t: this.plan[i]?.at ?? this.r.time, hit: false }); }
  key(i, d) { if (this.down[i] === d) return; this.down[i] = d; this.send(i ? 'R' : 'L', d); }
  press() {
    const { r, s, rnd } = this, t = r.time;
    if (r.phase === 'serve' || (r.phase === 'play' && r.field.balls.some((b) => b.at === 'rest'))) {
      if (!this.p) {
        // Into the lit exit, as well as one knows how long to pull.
        const want = PLUNGE[r.exit], T = Math.max(0.05, want + (normal(rnd) * s.plunge) / 1000);
        this.p = { from: t + 0.5 + rnd() * 0.6, to: 0 }; this.p.to = this.p.from + T;
        this.plan = [null, null]; this.key(0, false); this.key(1, false);
      }
      if (!this.p.on && t >= this.p.from) { this.p.on = true; this.send('P', true); } else if (this.p.on && t >= this.p.to) { this.send('P', false); this.p = null; }
      return;
    }
    this.p = null;
    if (r.phase !== 'play') { this.key(0, false); this.key(1, false); return; }
    for (let i = 0; i < 2; i++) this.hand(i, t);
    if ((this.look -= STEP) > 0) return;
    this.look = 0.03;
    for (let i = 0; i < 2; i++) if (!this.plan[i]) this.think(i, t);
    this.danger(t);
  }
  /** Do what was planned with one flipper. */
  hand(i, t) {
    const p = this.plan[i];
    if (!p) return;
    if (p.kind === 'flip') { if (!p.on && t >= p.at) { p.on = true; this.key(i, true); if (p.both) this.key(1 - i, true); } else if (p.on && t >= p.at + p.hold) { this.key(i, false); if (p.both) this.key(1 - i, false); this.plan[i] = null; } } else if (p.kind === 'trap') {
      if (!p.on && t >= p.at) { p.on = true; this.key(i, true); }
      if (!p.on) return;
      const b = this.r.field.balls.find((q) => q.at === 'play' && q.y < 0.26 && Math.abs(q.x - this.r.field.bats[i].x) < 0.09);
      if (!b && t > p.at + 0.5) { this.key(i, false); this.plan[i] = null; return; }
      if (b && Math.hypot(b.vx, b.vy) < 0.02 && on(this.r.field.bats[i], b)[0] < 0.02) p.rest = (p.rest ?? 0) + STEP; else p.rest = 0;
      if (p.rest > 0.25) this.release(i, t); else if (t > p.at + 3.5) { this.key(i, false); this.plan[i] = null; }
    }
  }
  /** The ball lies on the raised flipper: let it roll and flip when it comes to the right place. */
  release(i, t) {
    const { r, rnd, s } = this, side = i ? 1 : -1, l = targets(r, side), sum = l.reduce((a, q) => a + q.w, 0);
    let k = rnd() * sum; const g = l.find((q) => (k -= q.w) <= 0) ?? l[0], f = r.field.copy(); f.bats[i].on = false;
    const path = this.ahead(f, i, 1.3); let best = null;
    for (const [q, u, v] of path) { const d = Math.abs(shot(u, v)[0] - g.map); if (!best || d < best[0]) best = [d, q]; }
    if (!best) { this.key(i, false); this.plan[i] = null; return; }
    this.key(i, false);
    this.plan[i] = { kind: 'flip', at: t + best[1] + (normal(rnd) * s.off) / 1000, hold: 0.16, goal: g.id };
    this.note(g.id, 'rest', best[0], i);
  }
  /** Where the ball will be on this flipper, as [seconds, along, speed, x, y]. */
  ahead(f, i, most) {
    const out = [], L = f.bats[i], n = Math.round(most / STEP), low = (BAT.rest * DEG) + 1e-3; f.heard = () => {};
    for (let k = 0; k < n; k++) {
      f.step(); if (k % 3 || L.a > low) continue; // not while it is still coming down
      let live = false;
      for (const b of f.balls) { if (b.at !== 'play') continue; live = true; if (b.y > 0.24) continue; const [u, h] = on(L, b); if (h < 0.004 && u > 0.004 && u < 0.063) out.push([k * STEP, u, Math.max(0, b.vx * -L.side * Math.cos(L.a) + b.vy * Math.sin(L.a)), b.x, b.y]); }
      if (!live) break;
    }
    return out;
  }
  think(i, t) {
    const { r, s, rnd } = this, F = r.field, side = F.bats[i].side, b = F.balls.filter((q) => q.at === 'play' && q.y < 0.40 && q.vy < 0.25 && (q.x - 0.234) * side > -0.05).sort((p, q) => p.y - q.y)[0];
    if (!b || this.down[i]) return;
    // When does it come within reach? Most of the time that is where it touches the flipper, or where it falls past the tip.
    A.take(F); A.heard = quiet; let first = -1; const at = F.balls.indexOf(b), L = A.bats[i];
    for (let k = 0; k < 330 && first < 0; k++) { A.step(); const q = A.balls[at]; if (q.at !== 'play') return; const [u, h] = on(L, q); if ((h < 0.012 && u > -0.004 && u < 0.085) || (q.y < 0.2 && u > 0.05 && u < 0.095)) first = k * STEP; }
    if (first < 0 || first > 0.24) return; // still time to wait and see
    // Whoever has to answer to a bounce needs a moment, and some are too late.
    const late = this.bumped + s.react - (t + first);
    if (late > 0 && rnd() < Math.min(0.9, late * 7)) { this.plan[i] = { kind: 'flip', at: t + first + late + rnd() * 0.05, hold: 0.12, goal: 'late' }; this.note('late', 'air', 0, i); return; }
    if (rnd() < s.trap) {
      A.take(F); A.bats[i].on = true;
      for (let k = 0; k < 1100 && A.balls[at].y > 0.13; k++) A.step();
      const q = A.balls[at], good = q.at === 'play' && q.y < 0.26 && (q.x - 0.234) * side > 0 && Math.hypot(q.vx, q.vy) < 0.12;
      if (good || rnd() < 0.08) { this.plan[i] = { kind: 'trap', at: t + Math.max(0, first - 0.12) }; return; }
    }
    // Try all moments in one's head, 12 ms apart: where does the ball go?
    const tries = [], from = Math.max(0, first - 0.03); A.take(F); A.heard = quiet;
    for (let k = 0; k * STEP < from; k++) A.step();
    for (let d = from; d < from + 0.4; d += 12 * STEP) {
      const q = A.balls[at]; if (q.at !== 'play' || q.y < 0.12) break;
      B.take(A); B.heard = quiet; B.bats[i].on = true; const c = B.balls[at]; let up = 0;
      for (let k = 0; k < 160 && c.at === 'play' && c.y > 0.1; k++) { B.step(); if (c.y > 0.27 && c.vy > 0) { up = 1; break; } }
      tries.push([d, up ? Math.atan2(c.vx * -side, c.vy) / DEG : 99, up ? Math.hypot(c.vx, c.vy) : 0, c.x, c.y]);
      for (let k = 0; k < 12; k++) A.step();
    }
    const ok = tries.filter((q) => q[2] > 0.5);
    if (!ok.length) return;
    let best = null, goal = 'any';
    if (rnd() < s.aim) for (const g of targets(r, side)) for (const q of ok) { const d = Math.abs(q[1] - g.dir), c = d - g.w * 0.8 + (q[2] < 1.3 ? 4 : 0); if (!best || c < best[0]) { best = [c, q[0], d]; goal = g.id; } } else best = [0, ok[Math.floor(ok.length * (0.15 + 0.7 * rnd()))][0], 0];
    this.plan[i] = { kind: 'flip', at: t + best[1] + (normal(rnd) * s.off) / 1000, hold: 0.12 + rnd() * 0.08, both: rnd() < s.both, goal }; this.note(goal, 'air', best[2], i);
  }
  /** Shove when the ball is about to be lost: into an outer lane, or down the middle. */
  danger(t) {
    const { r, s, rnd } = this;
    if (t - this.shoved < 0.35 || r.spare <= 0) return;
    const b = r.field.balls.find((q) => q.at === 'play' && q.vy < 0 && ((q.y < 0.40 && q.y > 0.35 && (q.x < 0.036 || q.x > 0.432)) || (q.y < 0.21 && q.y > 0.165 && Math.abs(q.x - 0.234) < 0.02 && q.vy < -0.3)));
    if (!b) return;
    this.shoved = t; if (rnd() < s.save) this.send('P', true), this.send('P', false);
  }
}

/** How long one has to pull for each exit. Worked out by trying: the middle of the longest stretch of time that leads there. */
export const PLUNGE = (() => {
  const got = LANES.map(() => []);
  for (let T = 0.02; T < PULL.time; T += 0.01) {
    const r = new Round(4), b = r.field.balls[0]; let lane = -1; const was = r.tell; r.tell = (n) => { was(n); if ((n.what === 'lane' || n.what === 'exit') && lane < 0) lane = n.i; };
    r.press('P', true); for (let i = 0; i < Math.round(T / STEP); i++) r.step(); r.press('P', false);
    for (let i = 0; i < 4000 && lane < 0 && b.at === 'play'; i++) r.step();
    if (lane >= 0) got[lane].push(T);
  }
  return got.map((l) => { let best = [0, 0], from = 0; for (let i = 1; i <= l.length; i++) if (i === l.length || l[i] - l[i - 1] > 0.011) { if (l[i - 1] - l[from] >= best[1] - best[0]) best = [l[from], l[i - 1]]; from = i; } return (best[0] + best[1]) / 2; });
})();

/** A whole game. `most` seconds and it is called stuck. */
export function game(skill, seed, { most = 1500, each } = {}) {
  const r = new Round(seed), p = new Player(r, skill, seed), ev = {}, pays = {}, lost = [], tell = r.tell; let still = 0, balls = [], t0 = 0;
  r.tell = (n) => { tell(n); ev[n.what] = (ev[n.what] ?? 0) + 1; if (n.pay) pays[n.what] = (pays[n.what] ?? 0) + n.pay; if (n.what === 'drain') { balls.push(r.time - t0); lost.push(n.i); } if (n.what === 'serve') t0 = r.time; if (n.what === 'kick' && n.i) still++; };
  const DONE = { l: 'l', inning: 'park', orbit: 'orbit', letin: 'gate' };
  { const was = r.tell; r.tell = (n) => { was(n); const g = n.what === 'star' ? `star${n.i}` : DONE[n.what]; if (!g) return; const e = p.log.findLast((q) => q.goal === g); if (e && r.time - e.t < (g === 'l' ? 3 : 2)) e.hit = true; }; }
  const h = r.heard; let gone = 0; r.heard = (w, i, v, b) => { h(w, i, v, b); if (w === 'lost') gone++; };
  while (r.phase !== 'over' && r.time < most) { p.press(); r.step(); each?.(r, p); }
  return { score: r.score, time: r.time, over: r.phase === 'over', ev, pays, still, gone, balls, lost, log: p.log, round: r };
}
export const pick = (l, q) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
