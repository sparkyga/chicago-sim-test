// People who dress hot dogs through the same calls as somebody at the keyboard. Used by the suite and for finding the numbers of the game.
import { N } from '../../src/landmarks/wieners/rush/orders';
import { BOTTLE, Ear, Shift } from '../../src/landmarks/wieners/rush/shift';
import { Chart } from '../../src/landmarks/wieners/rush/orders';

/** Repeatable random numbers, and some with a bell curve. */
export const random = (seed) => { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.gauss = () => Math.sqrt(-2 * Math.log(1 - f() * 0.999999)) * Math.cos(6.283185 * f()); return f; };

/** sd: how much a press scatters, in seconds. late: always so much too late. lapse: chance that one thing left out is remembered wrongly, with the slip turned over, at a beat of half a
 *  second. slip: the same with the slip in sight, and the chance to press at a tub that was not ordered out of habit. red: chance to touch the bottle. */
export const PLAYERS = {
  perfect: { sd: 0 }, 'sd 40': { sd: 0.04 }, 'sd 90': { sd: 0.09 },
  'first time': { sd: 0.075, lapse: 0.2, slip: 0.03, red: 0.35, late: 0.03 }, casual: { sd: 0.055, lapse: 0.12, slip: 0.015, red: 0.12, late: 0.02 }, regular: { sd: 0.042, lapse: 0.07, slip: 0.008, red: 0.04, late: 0.01 }, good: { sd: 0.03, lapse: 0.035, slip: 0.004, red: 0.01 }, expert: { sd: 0.02, lapse: 0.015, slip: 0.002, red: 0 },
};
/** How much there is to remember: the changes between ordered and not ordered, and where it begins. */
export const load = (line) => { let n = line[0] === '.' ? 1 : 0; for (let i = 1; i < N; i++) if (line[i] !== line[i - 1]) n++; return line === '.......' ? 0.5 : (n + 1) / 2; };

/** When somebody presses during a bar, in seconds, sorted. */
export function plan(b, who, r) {
  if (!b.job) return [];
  const { order, red } = b.job, quick = Math.min(2.5, 0.5 / b.beat) ** 1.5, want = [...order.line].map((c) => c === 'x');
  let hard = load(order.line);
  if (order.level) { if (r() < 1 - (1 - (b.blind ? who.lapse ?? 0 : (who.slip ?? 0))) ** (hard * quick)) { const i = Math.floor(r() * N); want[i] = !want[i]; } }
  for (let i = 0; i < N; i++) if (!want[i] && i && want[i - 1] && r() < (who.slip ?? 0) * quick) want[i] = true;
  const out = want.flatMap((w, i) => (w ? [b.at + i * b.beat + (who.late ?? 0) + who.sd * r.gauss()] : []));
  if (red === 'kid' ? r() > (who.red ?? 0) * 2 : red && r() < (who.red ?? 0)) out.push(b.at + BOTTLE * b.beat + (who.late ?? 0) + who.sd * r.gauss());
  return out.sort((a, b) => a - b);
}

/** One shift from the first call to the end. `more` changes: dt, first, judge, most (dogs), press(shift, r) for somebody who does not listen at all. */
export function play(who, seed, { dt = 1 / 60, first = false, judge = new Ear(), most = 120, any = null } = {}) {
  const r = random(seed), s = new Shift(new Chart(random(seed ^ 0x5bd1e995), first), judge, 1, first), why = {}, news = [];
  let t = 0, bar = null, list = [], next = 0;
  while (!s.over && s.served < most && t < 1500) {
    t += dt;
    if (any) { if (t > next) { s.press(next); next = any(next, r); } } else {
      // The plan for a bar is made half a beat before it begins.
      const b = s.then && t > s.then.at - s.then.beat * 0.5 ? s.then : s.now;
      if (b !== bar) { bar = b; list.push(...plan(b, who, r)); }
      while (list.length && list[0] <= t) s.press(list.shift());
    }
    s.to(t);
    for (const e of s.news.splice(0)) { news.push(e); if (e.what === 'wrap' && !e.right) why.wrap = (why.wrap ?? 0) + 1; if (['missed', 'beside', 'twice', 'red'].includes(e.what) || (e.what === 'put' && !e.right)) why[e.what] = (why[e.what] ?? 0) + 1; if (e.what === 'red' && !e.right) list = []; }
  }
  return { served: s.served, back: s.back, seconds: t, why, news, s };
}
export const middle = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
export const part = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
