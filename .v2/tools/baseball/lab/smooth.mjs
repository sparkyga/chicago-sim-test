// The same for any fields: node lab.mjs lab/smooth.mjs stepback '{"0.42":["pL","eL"],"0.64":["pL"]}' seconds [L|R]
import '@t/sim/env.mjs';
import { Body, B } from '@/anim/rig';
import { pose } from '@/anim/solve';
import { Sketch } from '@/anim/modes';
import * as M from '@/landmarks/baseball/moves';
const [name, spec, sec = '20', side = 'L', ch = '{}'] = process.argv.slice(2), base = JSON.parse(JSON.stringify(M.MOVES[name])), done = (() => { for (const [t, o] of Object.entries(JSON.parse(ch))) { const k = base.find((q) => Math.abs(q.t - Number(t)) < 1e-6); if (k) Object.assign(k, o); else { base.push({ t: Number(t), ...o }); base.sort((a, b) => a.t - b.t); } } return true; })(), hand = side === 'L' ? 1 : 0;
const V = []; for (const [t, fs] of Object.entries(JSON.parse(spec))) { const i = base.findIndex((k) => Math.abs(k.t - Number(t)) < 1e-6); for (const f of fs) V.push([i, f]); }
const S = new Sketch(), b = new Body(), was = new Body(), D = 180 / Math.PI, parts = ['fore', 'hand', 'upper'].map((n) => B[n + side]);
// A field that is not there takes the value of the last key that has one.
const has = (i, f) => { for (let k = i; k >= 0; k--) if (base[k][f]) return base[k][f]; for (let k = i; k < base.length; k++) if (base[k][f]) return base[k][f]; return [0, 0, 1]; }; const first = V.map(([i, f]) => (f === 'roll' ? [base[i].roll[hand]] : [...has(i, f)]));
const turn = (p, q, i) => { let d = 0; for (let e = 0; e < 4; e++) d += p[i * 4 + e] * q[i * 4 + e]; return 2 * Math.acos(Math.min(1, Math.abs(d))) * D; };
const make = (X) => { const K = JSON.parse(JSON.stringify(base)); V.forEach(([i, f], n) => { if (f === 'roll') K[i].roll[hand] = X[n][0]; else K[i][f] = [...X[n]]; }); return K; };
const from = base[0].t, to = base.at(-1).t, H = 1 / 120;
const cost = (X, tell) => { const K = make(X); let worst = 0, soft = 0, when = 0, i = 0; for (let t = from; t <= to + 1e-6; t += H, i++) { M.play(S, K, t); pose(b, S.p); if (i) for (const p of parts) { const m = turn(b.q, was.q, p) * 2; if (m > worst) { worst = m; when = t; } if (m > 20) soft += (m - 20) ** 1.5; } was.copy(b); } return tell ? { worst: +worst.toFixed(1), when: +when.toFixed(2), soft: Math.round(soft) } : worst * 4 + soft * 0.4; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, g = () => rnd() + rnd() + rnd() - 1.5;
const away = (X) => X.reduce((c, x, n) => c + (V[n][1] === 'roll' ? 0.05 * Math.abs(x[0] - first[n][0]) : (V[n][1].length === 1 ? 250 : 12) * Math.hypot(...x.map((v, a) => v - first[n][a])) + 60 * Math.max(0, 0.8 - Math.hypot(...x))), 0); // a hint of no length says nothing
let best = first.map((x) => [...x]), low = cost(best); console.log(name, 'before', cost(best, true)); const end = Date.now() + Number(sec) * 1000; let n = 0;
while (Date.now() < end) { const wide = rnd() < 0.3 ? 1 : 0.25, X = best.map((x, i) => (rnd() < 0.5 ? x.map((v) => v + g() * wide * (V[i][1] === 'roll' ? 90 : 1)) : [...x])), c = cost(X) + away(X); n++; if (c < low) { low = c; best = X; } }
console.log('after', cost(best, true), 'tries', n); V.forEach(([i, f], k) => console.log(' t', base[i].t, f, best[k].map((v) => +v.toFixed(f === 'roll' ? 0 : 2)).join(', '))); process.exit(0);
