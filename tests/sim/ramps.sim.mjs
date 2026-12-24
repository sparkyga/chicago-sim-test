// Nobody stands on a ramp of an expressway, unless it is for a red light or somebody who has the right of way. Every ramp of the map is watched from beside the road.
//   SIM_SECS=180 SIM_SPOTS=99 node tests/sim/run.mjs ramps      for longer, and at all places (by default 75 seconds at every third)
import { boot, dice, pause, suite } from './boot.mjs';

const SECS = Number(process.env.SIM_SECS ?? 75), MOST = Number(process.env.SIM_SPOTS ?? 7), seed = Number(process.env.SIM_SEED ?? Date.now() % 100000);
const t = suite('ramps'), s = await boot({ settings: { life: 1 } }), { game: G, world: W } = s, L = G.street, rnd = dice(seed); Math.random = dice(seed + 1);
for (let i = 0; i < 900 && !L.net; i++) await pause(10);
const N = L.net, T = L.traffic, RAMP = 1, spots = [], { hypot } = Math;
for (let k = 0; k < N.tracks; k++) { if (N.kind[N.way[k] >> 1] !== RAMP || N.sort[k] || N.shut[N.way[k]]) continue; const q = N.path(k); for (let i = 0; i < q.n; i += 4) if (W.inPlay(q.x[i], q.z[i]) && !spots.some((p) => hypot(p[0] - q.x[i], p[1] - q.z[i]) < 230)) spots.push([q.x[i], q.z[i]]); }
const all = spots.length; while (spots.length > MOST) spots.splice(Math.floor(rnd() * spots.length), 1);
/** Somewhere beside the road: whoever stands in it stops the traffic. */
const aside = (x, z) => {
  const near = N.near(x, z, 130, []).flatMap((l) => [l * 2, l * 2 + 1]).filter((w) => N.first(w) >= 0).flatMap((w) => Array.from({ length: N.count(w) }, (_, i) => N.path(N.first(w) + i)));
  const off = (X, Z) => { let d = 99; for (const q of near) for (let i = 0; i + 1 < q.n; i++) { const ex = q.x[i + 1] - q.x[i], ez = q.z[i + 1] - q.z[i], f = Math.max(0, Math.min(1, ((X - q.x[i]) * ex + (Z - q.z[i]) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, hypot(q.x[i] + ex * f - X, q.z[i] + ez * f - Z)); } return d; };
  for (let r = 6; r < 110; r += 4) for (let a = 0; a < 6.28; a += 0.35) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, g = W.surface(X, Z); if (g.cls >= 6 && g.cls <= 14 && W.floor(X, Z, 99).kind === 'ground' && !W.collision.blocked(X, Z, g.y + 0.3, g.y + 1.7) && off(X, Z) > 6) return [X, Z]; }
  return null;
};
const stood = [], empty = []; let cars = 0, longest = 0, seen = 0;
for (const [x, z] of spots) {
  await s.put(x, z, 0); const at = aside(x, z); if (!at) continue; await s.put(...at, 0); seen++;
  const been = new Set(), told = new Set(); let near = 0;
  s.run(SECS, () => { for (const c of T.cars) { if (hypot(c.x - x, c.z - z) > 260 || N.kind[N.way[c.track] >> 1] > RAMP) continue; near++; if (N.kind[N.way[c.track] >> 1] === RAMP) been.add(c.id); longest = Math.max(longest, c.still); if (c.still > 60 && !told.has(c.id)) { told.add(c.id); stood.push(`${c.x.toFixed(0)}, ${c.z.toFixed(0)}`); } } }, 1 / 30);
  cars += been.size; if (!near) empty.push(`${x.toFixed(0)}, ${z.toFixed(0)}`);
}
t.ok(seen >= Math.min(MOST, all) - 1 && cars > seen * 2, `${cars} vehicles on the ramps at ${seen} of ${all} places (SIM_SEED=${seed})`);
t.ok(!stood.length, `none of them, and nobody on the expressways, stands for a minute; ${longest.toFixed(0)} s at most${stood.length ? `, but at ${stood.slice(0, 6).join('; ')}` : ''}`);
t.ok(!empty.length, `no expressway is empty${empty.length ? `: ${empty.join('; ')}` : ''}`);
t.done();
