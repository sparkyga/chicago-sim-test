import '@t/sim/env.mjs';
import { Body, B } from '@/anim/rig';
import { pose } from '@/anim/solve';
import { Sketch } from '@/anim/modes';
import * as M from '@/landmarks/baseball/moves';
import { follow, meet, where, Grab, EVERY } from '@/landmarks/baseball/catch';
import { launch, MPH, lob, step, STEP, GRASS } from '@/landmarks/baseball/flight';
const S = new Sketch(), b = new Body(), was = new Body(), D = 180 / Math.PI, turn = (p, q, i) => { let d = 0; for (let e = 0; e < 4; e++) d += p[i * 4 + e] * q[i * 4 + e]; return 2 * Math.acos(Math.min(1, Math.abs(d))) * D; };
const N = ['upperR', 'foreR', 'handR', 'upperL', 'foreL', 'handL', 'thighR', 'shinR', 'footR', 'thighL', 'shinL', 'footL', 'head', 'chest'];
for (const n of Object.keys(M.MOVES)) for (const left of n === 'swing' ? [false, true] : [false]) {
  const [a, z] = M.span(n), bad = {}; let slip = 0, first = true; const feet = [null, null];
  for (let t = a; t <= z; t += 1 / 60) { const how = { left }; M.play(S, n, t, how); pose(b, S.p); if (!first) { for (const j of N) { const d = turn(b.q, was.q, B[j]); if (d > 48) (bad[j] ??= []).push(`${t.toFixed(2)}:${d.toFixed(0)}`); }
    for (const [i, j] of [[0, B.toeR], [1, B.toeL]]) { const p = [...b.p.slice(j * 3, j * 3 + 3)], q = feet[i]; if (q && p[1] < 0.042 && q[1] < 0.042) slip = Math.max(slip, Math.hypot(p[0] - q[0], p[2] - q[2]) * 100); feet[i] = p; } } was.copy(b); first = false; }
  console.log(n.padEnd(10), left ? 'left' : '    ', `${a}..${z}`, 'slip', slip.toFixed(1), 'cm; fast:', Object.entries(bad).map(([k, v]) => `${k} ${v.join(' ')}`).join(', ') || 'none');
}
// catching
const flat = { floor: () => 0, ground: () => GRASS, wind: [0, 0], level: 0 }, g0 = () => 0;
for (const [mph, up] of [[95, 30], [70, 20], [60, 3], [50, 60]]) { const w = follow(launch(0, 1, 0, 0, mph * MPH, up / D, 0, 150), flat, g0), m = meet(w, { x: 20, z: -90, speed: 5.6, notice: 0.45 }), p = meet(w, { x: 0, z: -40, speed: 5, notice: 0.3 }); console.log(mph, up, 'down', w.down && `${(-w.down.z).toFixed(1)} m at ${w.down.t.toFixed(2)}`, 'hands', w.hands.map((h) => `${(-h.z).toFixed(1)}@${h.t.toFixed(2)}/${h.hops}`).join(' '), 'end', (-w.end.z).toFixed(1), w.end.t.toFixed(1), '| outfielder', m && `${(-m.sz).toFixed(1)}, ${m.sx.toFixed(1)} t ${m.t.toFixed(2)} hops ${m.hops} spare ${m.spare.toFixed(2)}`, '| infielder', p && `${(-p.sz).toFixed(1)} t ${p.t.toFixed(2)} hops ${p.hops}`); }
{ const q = launch(0, 1.5, 0, 0, 1, 0, 0, 0, 0, 'big'); lob(q, 3, 1.2, -20, 1.4); for (let i = 0; i < Math.round(1.4 / STEP); i++) step(q, { ...flat, floor: () => -9 }); console.log('lob arrives', q.x.toFixed(2), q.y.toFixed(2), q.z.toFixed(2)); }
for (const [d, at] of [[0.8, 0], [1.6, 0], [1.6, 0.2], [2.2, 0.3], [2.4, 0.1], [0.5, 0.6]]) { const G = new Grab({ x: d, y: 1.7, z: 0, t: 3, up: 1.7, hops: 0 }); let r = null, done = false; for (let t = 0; t < 3.3 && !r; t += 1 / 60) { const pr = !done && at > 0 && 3 - t <= at; if (pr) done = true; r = G.update(t, 1 / 60, 0, 0, 0, pr); } console.log('grab', d, 'm, press', at, 's before:', JSON.stringify({ ok: r.ok, how: r.how })); }
process.exit(0);
