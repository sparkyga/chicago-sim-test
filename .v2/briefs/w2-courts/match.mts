// Tennis tie-break with hold-and-release strokes and aim, against others of growing strength. A model for numbers, not the game: ladder.mts has the final strengths.
import { Path, netAt, L, W } from '../../../src/landmarks/courts/rally.ts';
const G = 9.81, R = 0.033, { min, max, abs, sign, hypot, sqrt, exp } = Math;
export let seed = 1; export const setSeed = (n: number) => { seed = n; };
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.283185 * rnd());
export const RUN = 5.2, AHEAD = 0.35, BESIDE = 0.75, STEP = 0.5, STRETCH = 0.55, SWING = 0.15;
export interface Foe { name: string; v: number; react: number; pace: number; aim: number; err: number; steady: number; lob?: number; drop?: number }
export interface Human { react: number; sd: number; place: number; aim: number; load: number; serve: number }
/** Speed that lands the ball at (x, z) after T seconds; slower and higher when the net is in the way. */
export function send(a: { x: number; y: number; z: number }, x: number, z: number, T: number, clear = 0.12) {
  for (let k = 0; k < 30; k++, T += 0.04) { const vx = (x - a.x) / T, vz = (z - a.z) / T, vy = (R - a.y + (G * T * T) / 2) / T, t = -a.x / vx, y = a.y + vy * t - (G * t * t) / 2, zn = a.z + vz * t; if (t < 0 || t > T || y > netAt(zn) + clear) return { vx, vy, vz, T }; }
  return { vx: (x - a.x) / T, vz: (z - a.z) / T, vy: (R - a.y + (G * T * T) / 2) / T, T };
}
interface P { face: 1 | -1; x: number; z: number; vx: number; vz: number; plan: { t: number; x: number; z: number; need: number; can: boolean; y: number } | null; hitAt: number }
export class Match {
  t = 0; pts: [number, number] = [0, 0]; log: { n: number; won: 0 | 1; why: string }[] = []; near: P; far: P; path: Path | null = null; turn: 1 | -1 = 1; n = 0; server: 0 | 1 = 0; time = 0; served = 0; bounceBefore = 0;
  winners = 0; ues = 0; forced = 0; aces = 0; faults = 0; gaps: number[] = []; speeds: number[] = []; runs: number[] = [];
  constructor(readonly me: Human, readonly foe: Foe, readonly to = 7) { this.near = { face: 1, x: -L - 0.6, z: 0, vx: 0, vz: 0, plan: null, hitAt: 0 }; this.far = { face: -1, x: L + 0.6, z: 0, vx: 0, vz: 0, plan: null, hitAt: 0 }; }
  /** Where to be for the next ball with the least hurry. */
  meet(p: P, from: number, reach: number) {
    const Q = this.path!, t1 = Q.bounce(1), t2 = Q.bounce(2), q = { x: 0, y: 0, z: 0 }; let best = { t: t2, x: p.x, z: p.z, need: 99, can: false, y: 1 }, score = 1e9;
    if (Q.net !== null) return best;
    for (let t = max(this.t + 0.3, t1 + 0.06); t < t2 - 0.03; t += 0.03) {
      Q.at(t, q); if (q.x * p.face > -1.1 || q.x * p.face < -L - 5.5) continue;
      for (const s of [1, -1]) { const x = q.x - AHEAD * p.face, z = q.z - s * BESIDE * p.face, d = max(0, hypot(x - p.x, z - p.z) - reach), need = d / max(0.05, t - from), c = need + abs(q.y - 1) * 1.4 + (s < 0 ? 0.35 : 0); if (c < score) { score = c; best = { t, x, z, need, can: true, y: q.y }; } }
    }
    return best;
  }
  move(p: P, x: number, z: number, v: number, dt: number) { const dx = x - p.x, dz = z - p.z, d = hypot(dx, dz), w = min(v, d * 6), k = 1 - exp(-11 * dt); p.vx += ((d ? (dx / d) * w : 0) - p.vx) * k; p.vz += ((d ? (dz / d) * w : 0) - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt; }
  fly(a: { x: number; y: number; z: number }, x: number, z: number, T: number, turn: 1 | -1, net = false) {
    const v = net ? { ...send(a, x, z, T, -9), vy: 0 } : send(a, x, z, T); if (net) { const t = -a.x / v.vx; v.vy = (netAt(0) * 0.6 - a.y + (G * t * t) / 2) / t; }
    this.path = new Path(this.t, a.x, a.y, a.z, v.vx, v.vy, v.vz); if (this.turn !== turn) this.turn = turn; this.n++;
    const p = turn === 1 ? this.near : this.far; if (turn === 1) { this.gaps.push(this.t - p.hitAt); } this.speeds.push(hypot(v.vx, v.vz));
    const b = this.path.at(this.path.bounce(1)); this.out = this.path.net !== null ? 'net' : abs(b.z) > W + 0.05 ? 'wide' : abs(b.x) > L + 0.05 ? 'long' : '';
    const re = turn === 1 ? this.me.react * (0.85 + 0.3 * rnd()) : this.foe.react * (0.85 + 0.3 * rnd());
    p.plan = this.meet(p, this.t + re, 0.35); this.from = this.t + re; if (turn === 1) this.runs.push(hypot(p.plan.x - p.x, p.plan.z - p.z));
    p.plan.can = p.plan.need <= (turn === 1 ? RUN * 1.02 : this.foe.v);
  }
  out = ''; from = 0;
  point(won: 0 | 1, why: string) { this.pts[won]++; this.log.push({ n: this.n, won, why }); this.time += this.t; this.t = 0; this.n = 0; }
  over() { const [a, b] = this.pts; return (max(a, b) >= this.to && abs(a - b) >= 2) || max(a, b) >= this.to + 3; }
  /** One point. */
  rally() {
    const m = this.near, f = this.far, me = this.me, foe = this.foe, total = this.pts[0] + this.pts[1]; this.server = (((total + 1) >> 1) & 1) as 0 | 1;
    const right = total % 2 === 0 ? 1 : -1; this.t = 0; this.n = 0; m.hitAt = f.hitAt = 0; m.plan = f.plan = null; m.vx = m.vz = f.vx = f.vz = 0;
    if (this.server === 0) { m.x = -L; m.z = right * 0.6; f.x = L + 0.8; f.z = -right * 2.9; } else { f.x = L; f.z = -right * 0.6; m.x = -L - 0.8; m.z = right * 2.9; }
    // Serve: timing decides pace and place.
    const S = this.server === 0 ? m : f, s = S.face, box = -right * s * (s > 0 ? 1 : 1); void box;
    let e = this.server === 0 ? abs(gauss() * me.sd) : abs(gauss()) * 0.05 * (1.4 - foe.steady), q = max(0, 1 - e / 0.16), second = false;
    const fault = (q: number) => rnd() < 0.03 + 0.55 * (1 - q) ** 1.6; let ok = !fault(q); if (!ok) { second = true; this.faults++; e = this.server === 0 ? abs(gauss() * me.sd) : 0; q = max(0, 1 - e / 0.2); ok = rnd() > 0.02 + 0.3 * (1 - q) ** 2; }
    this.t = 1.6 + (second ? 1.6 : 0);
    if (!ok) { this.point(this.server === 0 ? 1 : 0, 'double fault'); return; }
    const pace = this.server === 0 ? (second ? 0.1 : me.serve * q) : second ? 0.1 : foe.pace * 0.8, wide = (this.server === 0 ? (me.aim > rnd() ? (rnd() < 0.5 ? 3.3 : 0.7) : 2) : rnd() < foe.aim ? (rnd() < 0.5 ? 3.3 : 0.7) : 2) + gauss() * 0.3, tx = s * 5.6, tz = -right * (s > 0 ? 1 : -1) * (s > 0 ? wide : wide) * (s > 0 ? 1 : -1);
    this.fly({ x: S.x + 0.3 * s, y: 2.6, z: S.z }, tx, tz, 1.02 - 0.32 * pace, (-s) as 1 | -1); this.n = 1; this.out = '';
    for (let guard = 0; guard < 60 * 90; guard++) {
      const dt = 1 / 60; this.t += dt; const P = this.path!, t = this.t;
      // Out or in the net: the point is over when it lands.
      if (this.out && t >= (P.net ?? P.bounce(1))) { const by = this.turn === 1 ? 1 : 0; this.ues++; this.point(by === 1 ? 0 : 1, this.out); return; }
      for (const p of [m, f]) {
        const mine = this.turn === p.face, pl = p.plan, v = p === m ? RUN : foe.v, start = this.from;
        if (mine && pl && t > start) this.move(p, pl.x, pl.z, v, dt); else this.move(p, -p.face * (L + 0.5), 0, mine ? 0 : p === m ? 3.4 : 0.72 * foe.v, dt);
      }
      const p = this.turn === 1 ? m : f, pl = p.plan!;
      if (t >= pl.t && !this.out) {
        const ball = P.at(pl.t), gap = hypot(ball.x - AHEAD * p.face - p.x, abs(ball.z - p.z) - BESIDE), over = max(0, gap - STEP);
        if (!pl.can || over > STRETCH) { if (this.n === 1) this.aces++; this.winners++; this.point(p === m ? 1 : 0, this.n === 1 ? 'ace' : 'winner'); return; }
        const v = p === m ? RUN : foe.v, incoming = hypot(P.legs[0].vx, P.legs[0].vz) / 26, strain = min(1, max(0, pl.need / v)); p.hitAt = t;
        if (p === m) {
          const e = gauss() * me.sd * (1 + 0.5 * strain + 0.35 * max(0, incoming - 0.6)), late = abs(e) / 0.17; if (late > 1) { this.ues++; this.point(1, e < 0 ? 'early' : 'late'); return; }
          const q = (1 - late ** 1.5) * (1 - 0.5 * (over / STRETCH)), load = min(1, max(0, (pl.t - t + 0.5 * (1 - strain) + 0.1)) / 0.45) * me.load, side = rnd() < me.aim ? (rnd() < 0.78 ? -sign(f.z || rnd() - 0.5) : sign(f.z || 1)) : 0, tz = side * 3.0 + (side ? 0 : gauss() * 0.7) + gauss() * (0.16 + 0.75 * (1 - q) + 0.28 * load), tx = 9.3 + gauss() * (0.25 + 0.95 * (1 - q) + 0.3 * load) - 1.6 * (1 - q);
          this.fly(ball, tx, tz, 1.42 - 0.47 * load * q, -1, rnd() < 0.10 * (1 - q) ** 1.3);
        } else {
          const bad = foe.err * (0.35 + 1.9 * strain ** 2 + 1.0 * max(0, incoming - 0.62) + (ball.y < 0.45 ? 0.5 : 0)), open = -sign(m.z || rnd() - 0.5), side = rnd() < foe.aim ? open : 0, spread = 0.35 + 0.5 * strain, tz = side * (2.0 + 1.0 * foe.aim) + (side ? 0 : gauss() * 0.9) + gauss() * spread, err = rnd() < bad;
          const T = 1.5 - 0.5 * foe.pace * (1 - 0.6 * strain); if (err && rnd() < 0.45) this.fly(ball, -9, tz, T, 1, true); else this.fly(ball, err ? -(L + 0.5 + rnd()) : -(8.6 + 1.4 * rnd()), err ? tz : max(-3.7, min(3.7, tz)), T, 1);
        }
      }
    }
    this.point(0, 'endless');
  }
  play() { while (!this.over()) this.rally(); return this.pts[0] > this.pts[1]; }
}
export const FOES: Foe[] = [
  { name: '1 easy', v: 2.7, react: 0.36, pace: 0.0, aim: 0.1, err: 0.42, steady: 0.3 },
  { name: '2', v: 3.0, react: 0.33, pace: 0.2, aim: 0.25, err: 0.30, steady: 0.5 },
  { name: '3', v: 3.3, react: 0.30, pace: 0.35, aim: 0.4, err: 0.24, steady: 0.6 },
  { name: '4', v: 3.7, react: 0.27, pace: 0.5, aim: 0.5, err: 0.19, steady: 0.8 },
  { name: '5 best', v: 4.1, react: 0.24, pace: 0.65, aim: 0.6, err: 0.14, steady: 0.9 },
];
export const ME: Record<string, Human> = {
  'first time': { react: 0.48, sd: 0.11, place: 0.6, aim: 0, load: 0, serve: 0.2 },
  newcomer: { react: 0.42, sd: 0.085, place: 0.45, aim: 0.25, load: 0.3, serve: 0.4 },
  ordinary: { react: 0.36, sd: 0.06, place: 0.35, aim: 0.5, load: 0.6, serve: 0.6 },
  good: { react: 0.3, sd: 0.045, place: 0.25, aim: 0.7, load: 0.8, serve: 0.8 },
  'very good': { react: 0.26, sd: 0.03, place: 0.15, aim: 0.85, load: 1, serve: 1 },
};
if (process.argv[1].endsWith('match.mts')) {
  const med = (a: number[], k = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(a.length * k)] ?? 0;
  console.log('wins % / strokes per point (median, p90) / minutes / s between own strokes');
  for (const [k, me] of Object.entries(ME)) { let row = k.padEnd(12); for (const foe of FOES) { setSeed(4242); let w = 0; const n: number[] = [], mins: number[] = [], gaps: number[] = []; let N = 200; for (let i = 0; i < N; i++) { const m = new Match(me, foe); if (m.play()) w++; n.push(...m.log.map((l) => l.n)); mins.push(m.time / 60); gaps.push(...m.gaps.filter((g) => g < 9)); } row += ` | ${String(Math.round((100 * w) / N)).padStart(3)}% ${med(n)},${med(n, 0.9)} ${med(mins).toFixed(1)}m ${med(gaps).toFixed(1)}s`; } console.log(row); }
  for (const [a, b] of [['first time', 0], ['newcomer', 1], ['ordinary', 2], ['good', 4]] as [string, number][]) { setSeed(99); const why: Record<string, number> = {}; let ends = 0; const sp: number[] = [], rn: number[] = []; for (let i = 0; i < 100; i++) { const m = new Match(ME[a], FOES[b]); m.play(); for (const l of m.log) { const key = (l.won ? 'foe:' : 'me:') + l.why; why[key] = (why[key] ?? 0) + 1; ends++; } sp.push(...m.speeds); rn.push(...m.runs); } console.log(a, 'vs', FOES[b].name, Object.entries(why).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${Math.round((100 * v) / ends)}%`).join(', '), '| ball m/s', med(sp).toFixed(1), med(sp, 0.95).toFixed(1), '| run m', med(rn).toFixed(1), med(rn, 0.9).toFixed(1)); }
}
