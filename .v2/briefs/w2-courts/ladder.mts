// Wins in a row at tennis. `foe(s)` is the final formula for how strong somebody is.
import { Match, ME, setSeed, type Foe } from './match.mts';
const foe = (s: number): Foe => ({ name: `${s}`, v: 2.5 + 1.7 * s, react: 0.38 - 0.14 * s, pace: 0.75 * s, aim: 0.08 + 0.6 * s, err: Math.max(0.1, 0.5 - 0.38 * s), steady: 0.3 + 0.6 * s });
const med = (a: number[], k = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(a.length * k)];
console.log('win % and minutes by strength of the other one');
for (const [k, me] of Object.entries(ME)) { let row = k.padEnd(11); for (const s of [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2]) { setSeed(4242); let w = 0; const mins: number[] = [], n: number[] = []; for (let i = 0; i < 160; i++) { const m = new Match(me, foe(s)); if (m.play()) w++; mins.push(m.time / 60); n.push(...m.log.map((l) => l.n)); } row += ` | ${s}: ${String(Math.round(w / 1.6)).padStart(3)}% ${med(mins).toFixed(1)}m ${med(n)}`; } console.log(row); }
for (const step of [0.06, 0.09, 0.12]) { console.log(`wins in a row, first opponent 0.1, each win makes the next ${step} stronger`); for (const [k, me] of Object.entries(ME)) { setSeed(7); const R: number[] = []; for (let i = 0; i < 60; i++) { let n = 0; while (n < 25 && new Match(me, foe(Math.min(1.5, 0.1 + step * n))).play()) n++; R.push(n); } console.log('  ', k.padEnd(11), 'median', med(R), 'p90', med(R, 0.9), 'max', Math.max(...R)); } }
