// Gaps between houses and walls that are narrower than a person: does one fall in from the roof, and does one get away again?   cracks.mjs [blocks] [seed]
import { boot } from '@/tests/sim/boot.mjs';
import { crack, drop, load, Walker } from '@/tests/sim/ways.mjs';
const [N = 24, seed = 1] = process.argv.slice(2).map(Number); let q = seed * 7919 + 1; const rnd = () => ((q = (q * 48271) % 2147483647) / 2147483647);
const s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world, w = new Walker(s), bad = []; let n = 0, fell = 0;
for (let b = 0; b < N; b++) {
  let bx, bz; do { bx = -3100 + rnd() * 6200; bz = -3800 + rnd() * 6000; } while (!W.inPlay(bx, bz)); await load(s, bx, bz, 60); const list = [];
  for (let i = 0; i < 6000 && list.length < 25; i++) { const c = crack(W, bx + (rnd() - 0.5) * 110, bz + (rnd() - 0.5) * 110); if (!c || list.some((e) => Math.hypot(c.x - e.x, c.z - e.z) < 1.5)) continue; list.push(c); n++; const e = drop(w, c); if (c.fell) fell++; if (e) bad.push(e); }
}
console.log(`${n} gaps, ${n - fell} walk across, ${fell} come out below, ${bad.length} caught`, bad.slice(0, 8).join(' | ')); process.exit(0);
