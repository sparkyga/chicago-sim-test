// How a boat drives, in numbers, on open water:   node .v2/tools/race/go.mjs .v2/tools/race/feel.mjs [boat jetski swan]
import { boot } from '@/tests/sim/boot.mjs';
import { IDLE, STEP } from '@/src/game/vehicles';
const s = await boot({ settings: { life: 0 } }), G = s.garage, X = 2600, Z = 1300; await s.put(X, Z);
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ['boat', 'jetski', 'swan']) {
  const v = G.board(id, X, Z, 0), q = (o) => ({ ...IDLE, ...o }), run = (sec, o, each) => { for (let i = 0; i < sec * 60; i++) { v.update(1 / 60, typeof o === 'function' ? o(i / 60) : q(o)); each?.(i / 60); } };
  v.wind = 3; const reset = (sp = 0) => { v.place(X, 0, Z, 0); v.hull.t = 0; if (sp) v.push(sp); };
  reset(); const at = {}; run(12, { fwd: 1, boost: true }, (t) => { for (const m of [5, 10, 15, 18, 20, 25]) if (v.speed >= m) at[m] ??= t.toFixed(1); }); const top = v.speed;
  let hops = 0, was = true, air = 0; run(8, { fwd: 1, boost: true }, () => { if (was && !v.grounded) hops++; was = v.grounded; if (!was) air += 1 / 60; });
  console.log(`\n${id}: top ${top.toFixed(1)} m/s, reaches ${Object.entries(at).map(([m, t]) => `${m} in ${t} s`).join(', ')}; ${hops} hops in 8 s, ${(air * 1000 / Math.max(1, hops)).toFixed(0)} ms each`);
  // How soon it answers, and what a short tap does.
  reset(v.def.fast); const W = [], T = []; for (let i = 0; i < 300; i++) { v.update(1 / 120, q({ fwd: 1, boost: true, side: 1 })); W.push(v.hull.w); T.push(-v.roll); } const half = (l) => (l.findIndex((k) => k > Math.max(...l) / 2) / 120).toFixed(2);
  reset(v.def.fast); for (let i = 0; i < 180; i++) v.update(1 / 120, q({ fwd: 1, boost: true, side: i < 18 ? 1 : 0 }));
  console.log(`  half of the turn after ${half(W)} s, half of the lean after ${half(T)} s, 3° of lean after ${(T.findIndex((k) => k > 0.052) / 120).toFixed(2)} s; a tap of 0.15 s turns ${(v.yaw * 57.3).toFixed(1)}°`);
  for (const [name, o] of [['flat out', { fwd: 1, boost: true, side: 1 }], ['cruise', { fwd: 1, side: 1 }]]) {
    reset(name === 'cruise' ? v.def.top : v.def.fast); let t90 = 0, slip = 0; const y0 = v.yaw; run(9, o, (t) => { if (!t90 && v.yaw - y0 > Math.PI / 2) t90 = t; slip = Math.atan2(v.hull.slide, v.speed); });
    const sp = Math.hypot(v.vx, v.vz); console.log(`  ${name}: ${sp.toFixed(1)} m/s, radius ${(sp / v.hull.w).toFixed(0)} m, 90° in ${t90.toFixed(1)} s, slides ${(slip * 57.3).toFixed(0)}°, roll ${(v.roll * 57.3).toFixed(0)}°, load ${v.hull.load.toFixed(2)}`);
  }
  // Round a buoy and back: with the wheel alone, and with the stern swung round. Seconds until it comes back past the line it began on, how wide, how fast.
  for (const brake of [false, true]) for (const deg of [90, 180]) { reset(v.def.fast); let t = 0, wide = 0, done = 0, z0 = 0; for (; t < 20; t += 1 / 60) { const left = (deg * Math.PI) / 180 - v.yaw, on = left > 0.12 + v.hull.w * 0.16; v.update(1 / 60, q({ fwd: 1, boost: true, side: on ? 1 : 0, brake: brake && on })); wide = Math.max(wide, X - v.x); if (!on && !done) { done = t; z0 = Math.hypot(v.vx, v.vz); } if (deg === 180 ? v.z > Z : t > done + 2 && done) break; } console.log(`  ${deg}° ${brake ? 'with Space' : 'by wheel  '}: turned after ${done.toFixed(1)} s at ${z0.toFixed(1)} m/s${deg === 180 ? `, back at the line after ${t.toFixed(1)} s, ${wide.toFixed(0)} m wide, ${v.speed.toFixed(1)} m/s` : `, two seconds later ${v.speed.toFixed(1)} m/s`}`); }
  // A quarter turn, then straight: with and without the whip. And weaving on a straight, which must not pay.
  const lap = (whip, f, sec) => { const w = v.hull.feel.whip; v.hull.feel.whip = whip ? w : 0; reset(v.def.fast); let far = 0, peak = 0, px = v.x, pz = v.z; run(sec, f, (t) => { peak = Math.max(peak, v.speed); }); v.hull.feel.whip = w; return [v.x - X, Z - v.z, peak]; };
  const turn = (t) => q({ fwd: 1, boost: true, side: t < 2.6 ? 1 : 0 }), a = lap(true, turn, 6), b = lap(false, turn, 6);
  console.log(`  whip after a turn: ${(Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])).toFixed(1)} m farther after 6 s, peak ${a[2].toFixed(1)} against ${b[2].toFixed(1)}`);
  const straight = lap(true, () => q({ fwd: 1, boost: true }), 20)[1], best = [0, ''];
  for (const T of [0.6, 0.9, 1.2, 1.6, 2, 2.6, 3.2, 4]) for (const r of [0, 0.15, 0.3, 0.5, 0.7]) { const w = lap(true, (t) => { const k = t < T / 2 ? 0 : Math.floor((t + T / 2) / T), u = ((t + T / 2) % T) / T; return q({ fwd: 1, boost: true, side: u < 1 - r ? (k % 2 ? -1 : 1) : 0 }); }, 20); if (w[1] > best[0]) { best[0] = w[1]; best[1] = `${T} s, rest ${r}`; } }
  // Hopping all the way must not pay either.
  const hop = v.def.jump ? lap(true, () => q({ fwd: 1, boost: true, jump: true }), 20)[1] : 0;
  console.log(`  straight 20 s: ${straight.toFixed(0)} m; best weaving ${best[0].toFixed(0)} m (${best[1]})${hop ? `; hopping ${hop.toFixed(0)} m` : ''}`);
}
process.exit(0);
