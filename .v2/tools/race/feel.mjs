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
  for (const [name, o] of [['flat out', { fwd: 1, boost: true, side: 1 }], ['cruise', { fwd: 1, side: 1 }], ['slewing', { fwd: 1, boost: true, side: 1, brake: true }]]) {
    reset(name === 'cruise' ? v.def.top : v.def.fast); let t90 = 0, slip = 0; const y0 = v.yaw; run(9, o, (t) => { if (!t90 && v.yaw - y0 > Math.PI / 2) t90 = t; slip = Math.atan2(v.hull.slide, v.speed); });
    const sp = Math.hypot(v.vx, v.vz); console.log(`  ${name}: ${sp.toFixed(1)} m/s, radius ${(sp / v.hull.w).toFixed(0)} m, 90° in ${t90.toFixed(1)} s, slides ${(slip * 57.3).toFixed(0)}°, roll ${(v.roll * 57.3).toFixed(0)}°, load ${v.hull.load.toFixed(2)}`);
  }
  // A quarter turn, then straight: with and without the whip. And weaving on a straight, which must not pay.
  const lap = (whip, f, sec) => { const w = v.hull.feel.whip; v.hull.feel.whip = whip ? w : 0; reset(v.def.fast); let far = 0, peak = 0, px = v.x, pz = v.z; run(sec, f, (t) => { peak = Math.max(peak, v.speed); }); v.hull.feel.whip = w; return [v.x - X, Z - v.z, peak]; };
  const turn = (t) => q({ fwd: 1, boost: true, side: t < 2.6 ? 1 : 0 }), a = lap(true, turn, 6), b = lap(false, turn, 6);
  console.log(`  whip after a turn: ${(Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])).toFixed(1)} m farther after 6 s, peak ${a[2].toFixed(1)} against ${b[2].toFixed(1)}`);
  const straight = lap(true, () => q({ fwd: 1, boost: true }), 20)[1], best = [0, ''];
  for (const T of [0.6, 0.9, 1.2, 1.6, 2, 2.6]) for (const r of [0, 0.15, 0.3]) { const w = lap(true, (t) => { const k = t < T / 2 ? 0 : Math.floor((t + T / 2) / T), u = ((t + T / 2) % T) / T; return q({ fwd: 1, boost: true, side: u < 1 - r ? (k % 2 ? -1 : 1) : 0 }); }, 20); if (w[1] > best[0]) { best[0] = w[1]; best[1] = `${T} s, rest ${r}`; } }
  console.log(`  straight 20 s: ${straight.toFixed(0)} m; best weaving ${best[0].toFixed(0)} m (${best[1]})`);
}
process.exit(0);
