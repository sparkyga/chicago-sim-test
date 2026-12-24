// Every end of every mapped bridge: where does the deck stop, and can one go on along the way? RAIL: a railing across it; step: metres from the deck down to the
// ground after it. Ends in the air at the L are stairs that the stations draw themselves. Run ends.py first:
//   .venv/bin/python .v2/tools/bugs/ends.py && node .v2/tools/bugs/run.mjs .v2/tools/bugs/ends.mjs      about a minute
import { boot, pause } from '@repo/tests/sim/boot.mjs'; import { readFileSync, writeFileSync } from 'node:fs'; import { C } from '@repo/src/world/classes';
const s = await boot({ settings: { life: 0 } }), { world: W, game } = s, name = Object.fromEntries(Object.entries(C).map(([k, v]) => [v, k])), L = JSON.parse(readFileSync(`${process.env.OUT}/ends.json`)), found = []; let n = 0;
L.sort((a, b) => a.pts[0][0] - b.pts[0][0]);
const cross = (a, b, c, d) => { const f = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return f(a, b, c) > 0 !== f(a, b, d) > 0 && f(c, d, a) > 0 !== f(c, d, b) > 0; };
for (const o of L) {
  const S = [0]; for (let i = 1; i < o.pts.length; i++) S.push(S[i - 1] + Math.hypot(o.pts[i][0] - o.pts[i - 1][0], o.pts[i][1] - o.pts[i - 1][1])); const all = S.at(-1), at = (d) => { let i = 1; while (i < S.length - 1 && d > S[i]) i++; const t = Math.min(1, Math.max(0, (d - S[i - 1]) / (S[i] - S[i - 1] || 1))); return [o.pts[i - 1][0] + (o.pts[i][0] - o.pts[i - 1][0]) * t, o.pts[i - 1][1] + (o.pts[i][1] - o.pts[i - 1][1]) * t]; };
  const far = at(all); if (!W.inPlay(...far) && !W.inPlay(...at(all * 0.7))) continue;
  const m = at(all * 0.75); await s.go(m[0], m[1]); for (let i = 0; i < 300 && !W.isReady(m[0], m[1], 60); i++) { W.update(...m); await pause(); }
  // follow the deck from the bridge toward the land
  let y = null, end = null; for (let d = Math.max(0, all - 60); d <= all; d += 0.25) { const [x, z] = at(d); let best = null; W.decks(x, z, (t, th, cls) => { if (cls !== C.TIES && (y === null ? best === null || t > best : Math.abs(t - y) < 0.5 && (best === null || Math.abs(t - y) < Math.abs(best - y)))) best = t; }); if (best !== null) { y = best; end = d; } else if (y !== null && d - end > 1) break; }
  if (y === null || end >= all - 0.6) continue; n++;
  const [ex, ez] = at(end), [lx, lz] = at(end + 1.2), g = W.surface(lx, lz), rail = W.collision.segs.near(ex, ez, 2, []).filter((q) => q.y1 > y + 0.4 && q.y0 < y + 1 && cross(at(end - 0.8), at(end + 1), [q.ax, q.az], [q.bx, q.bz])), step = y - g.y;
  if (!rail.length && Math.abs(step) < 0.5) continue; if (found.some((f) => Math.hypot(f.x - ex, f.z - ez) < 1.2)) continue;
  const h = [1, 2, 3, 4, 6, 8, 10, 14, 18].map((r) => W.surface(...at(Math.min(all, end + r))).y), site = game.sites.list.filter((q) => q.r !== 'chunk' && Math.hypot(q.x - ex, q.z - ez) < 40).map((q) => q.id).slice(0, 2).join();
  found.push({ x: +ex.toFixed(1), z: +ez.toFixed(1), y: +y.toFixed(2), rail: rail.length, step: +step.toFixed(2), water: g.water, foot: o.foot, hw: o.hw, id: o.id, name: o.name, h: h.map((v) => +v.toFixed(1)), site, out: [1, 2, 3, 4, 6, 8, 10, 14].map((r) => at(Math.min(all, end + r)).map((v) => +v.toFixed(2))), inn: at(Math.max(0, end - 1.5)).map((v) => +v.toFixed(2)) });
}
writeFileSync(`${process.env.OUT}/found.json`, JSON.stringify(found)); console.log(n, 'deck ends,', found.length, 'where one cannot go on'); for (const f of found.sort((a, b) => a.x - b.x)) console.log(`${f.x} ${f.z} y ${f.y} ${f.rail ? 'RAIL' : '    '} step ${f.step} ${f.water ? 'WATER' : ''} ${f.hw} ${f.name || f.id} | land ${f.h.join(' ')} | ${f.site}`); process.exit(0);
