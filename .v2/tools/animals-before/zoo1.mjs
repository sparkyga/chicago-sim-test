import { zoo, KINDS, KIND_IDS } from './v1.mjs';
import { sheet, steps } from '../../../tests/sim/strips.mjs';
const out = process.argv[2], want = process.argv.slice(3), f = (v) => (v === null ? '-' : (v * 100).toFixed(1));
for (const id of want.length ? want : KIND_IDS) {
  const H = KINDS[id], tall = { giraffe: 5.2, camel: 3, rhino: 3.9, ostrich: 2.9, grevy: 2.9, zebra: 2.6, deer: 3, lion: 3, polar: 2.9, cow: 2.9, bear: 2.3, kangaroo: 2.6, gorilla: 2, pony: 2.1, chimp: 1.4, wolf: 1.7, dog: 1.6, goat: 1.5, flamingo: 1.6, pig: 1.7, macaque: 0.95, otter: 1.8, beaver: 1.3, penguin: 0.85, chicken: 0.7, swan: 1.8, seal: 2.4 }[id], high = { giraffe: 0.93, camel: 0.75, ostrich: 0.88, flamingo: 0.9, penguin: 0.86, chicken: 0.72, kangaroo: 0.62, grevy: 0.72, deer: 0.88, lion: 0.55 }[id] ?? 0.62;
  const rows = [], swims = id === 'swan' || id === 'seal';
  if (!swims) { const w = zoo(id, 0, { v: H.speed }, 2.4), s = steps(w), T = w.length, l = Math.round((KINDS[id].speed ? 1 : 1) * 60 * (stride(w) ?? 1.2)); rows.push({ title: `V1 ${id} walk ${H.speed} m/s`, note: `slide per stance ${f(s.slide)} cm, on the ground ${s.share.map((v) => Math.round(v * 100)).join('/')} %`, frames: w, n: 8, to: Math.min(T - 1, l), loop: true, reach: tall, high: tall * high, low: tall * 0.06 }); }
  const acts = [...new Set(H.acts.map((a) => a[0]))].filter((a) => a !== 'stand');
  const F = acts.map((a) => zoo(id, 0, { act: a }, 0.3));
  // One moment of each posture, side by side: they stand as good as still.
  if (F.length) rows.push({ title: `postures: ${acts.join(', ')}`, frames: F.map((q, i) => ({ ...q[0], t: i, say: acts[i] })), n: Math.max(4, F.length), reach: tall, high: tall * high, low: tall * 0.06, trail: false, bars: false, dots: false });
  sheet(`${out}/v1-zoo-${id}.png`, rows);
}
function stride(F) { const l = steps(F).lands.filter((e) => e[1] === F[0].feet.length - 1).map((e) => e[0]); return l.length > 1 ? l[1] - l[0] : null; }
