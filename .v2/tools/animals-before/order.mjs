// In which order the feet of version 1 landed at a walk, as parts of a stride that begins with the left hind foot.
import { zoo, critter, KINDS } from './v1.mjs';
import { steps } from '../../../tests/sim/strips.mjs';
const frac = (v) => ((v % 1) + 1) % 1;
for (const [k, F] of [...['lion', 'giraffe', 'zebra', 'camel', 'rhino', 'deer', 'cow', 'pony', 'goat', 'pig', 'bear', 'polar', 'wolf', 'dog', 'gorilla', 'chimp', 'macaque'].map((k) => [k, zoo(k, 0, { v: KINDS[k].speed }, 6)]), ['coyote', critter('coyote', 0, (_t, c) => { c.mood = 'stand'; c.pace = 1.3; }, 6, 1 / 120, 0)]]) {
  const s = steps(F), L = s.lands.filter((e) => e[1] === 3).map((e) => e[0]), sum = [[0, 0], [0, 0], [0, 0]]; let n = 0;
  for (let i = 0; i + 1 < L.length; i++) { const T = L[i + 1] - L[i], at = [0, 1, 2].map((f) => s.lands.find((e) => e[1] === f && e[0] >= L[i] - 0.1 * T && e[0] < L[i] + 0.9 * T)); if (at.some((q) => !q)) continue; n++; at.forEach((q, f) => { const a = ((q[0] - L[i]) / T) * Math.PI * 2; sum[f][0] += Math.cos(a); sum[f][1] += Math.sin(a); }); }
  const [rf, lf, rh] = sum.map(([c, q]) => frac(Math.atan2(q, c) / (Math.PI * 2))); console.log(k.padEnd(8), n ? `LH 0  LF ${lf.toFixed(2)}  RH ${rh.toFixed(2)}  RF ${rf.toFixed(2)}` : 'no whole stride', 'on the ground', s.share.map((v) => Math.round(v * 100)).join('/'));
}
