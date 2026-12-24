// Where the harbor wall is at every dock: metres from the shore end of its middle line, along it, on both sides of the strip of land that leads out to it. For harbors.ts.
import { boot } from '@/tests/sim/boot.mjs';
import { load } from '@/tests/sim/ways.mjs';
import { BELMONT, DIVERSEY } from '@/src/landmarks/exteriors/harbors';
import { C, isWater } from '@/src/world/classes';
const NAME = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k])), s = await boot({ radius: 200, settings: { life: 0 } }), W = s.world;
for (const [n, D] of [['BELMONT', BELMONT], ['DIVERSEY', DIVERSEY]]) for (const [ax, az, bx, bz] of D) {
  await load(s, ax, az, 80);
  const L = Math.hypot(ax - bx, az - bz), ux = (ax - bx) / L, uz = (az - bz) / L, at = (t, w) => W.classAt(ax + ux * t - uz * w, az + uz * t + ux * w), dry = (t, w) => { const c = at(t, w); return !isWater(c) && c !== C.PIER; };
  const wall = (w) => { for (let t = -2; t < 20; t += 0.25) if (dry(t, w) && dry(t + 0.75, w) && dry(t + 1.5, w)) return t; return null; };
  if (process.env.TABLE) { let ts = -2; while (ts < 20 && !dry(ts, 0)) ts += 0.25; const l = wall(-3.2), r = wall(3.2), tw = Math.max(ts, Math.min(l, r)); console.log(`${n} [${ts}, ${tw + 1}, ${W.surface(ax + ux * (tw + 2.5), az + uz * (tw + 2.5)).y.toFixed(2)}]`, `walls ${l} ${r}, heights`, [-1, 0, 1, 2, 3, 4, 5].map((e) => W.surface(ax + ux * (tw + e), az + uz * (tw + e)).y.toFixed(2)).join(' ')); continue; }
  const width = []; for (let t = 0.5; t < 12; t += 1) { let a = 0, b = 0; while (a < 6 && dry(t, a)) a += 0.25; while (b < 6 && dry(t, -b)) b += 0.25; width.push(`${t}:${b.toFixed(1)}/${a.toFixed(1)}`); }
  let mid = ''; for (let t = -2; t < 12; t += 1) mid += `${(NAME[at(t, 0)] ?? '-').slice(0, 4)} `;
  console.log(n, ax, az, 'walls', [-7, -5.5, -4, -3.2, 3.2, 4, 5.5, 7].map((w) => `${w}:${wall(w)}`).join(' '), '| strip', width.slice(0, 9).join(' '), '|', mid);
}
process.exit(0);
