// Moving traffic and people on the sidewalks, all over town, without a browser.
//   SIM_SPOTS=200 SIM_SEED=3 node tests/sim/run.mjs street
import { boot, dice, suite } from './boot.mjs';

const rnd = dice(Number(process.env.SIM_SEED ?? 1));
Math.random = rnd; // the same traffic every time
const t = suite('street'), s = await boot({ radius: 200, settings: { life: Number(process.env.SIM_LIFE ?? 1) } }), { game: g, player: P, world: W } = s, L = g.street;
for (let i = 0; i < 400 && !L.ready; i++) { s.frame(); await new Promise((r) => setTimeout(r, 5)); }
const T = L.traffic, F = L.walkers, N = L.net, C = W.collision, DT = 1 / 30;
const box = (c) => { const l = c.len / 2, w = c.hw; return [[l, w], [l, -w], [-l, -w], [-l, w]].map(([a, b]) => [c.x + c.hx * a - c.hz * b, c.z + c.hz * a + c.hx * b]); };
const touch = (a, b) => {
  if (Math.abs(a.x - b.x) > 13 || Math.abs(a.z - b.z) > 13 || Math.abs(a.y - b.y) > 2.5) return false;
  const A = box(a), B = box(b);
  for (const c of [a, b]) for (const [ux, uz] of [[c.hx, c.hz], [-c.hz, c.hx]]) { const f = (Q) => { const d = Q.map(([x, z]) => x * ux + z * uz); return [Math.min(...d), Math.max(...d)]; }, [a0, a1] = f(A), [b0, b1] = f(B); if (a1 < b0 || b1 < a0) return false; }
  return true;
};
const spots = [['Belmont and Clark', -51.5, -2226.8, 120], ['Milwaukee Avenue', -2190, 1160, 60], ['Lake Shore Drive', 905, -2420, 40], ['Kennedy', -1240, 975, 40], ['Halsted and Fullerton', 85, -590, 60]];
for (let i = 0; i < Number(process.env.SIM_SPOTS ?? 25); i++) { const w = Math.floor(rnd() * N.walks), l = N.line(w); spots.push([`#${i}`, l.x[0], l.z[0], 20]); }
const bad = { overlap: [], jump: [], sunk: [], wall: [], hit: [], stuck: [], off: [] }, sum = { red: 0 }, all = [], middle = (l) => l.sort((a, b) => a - b)[l.length >> 1]; // the middle one: other programs interrupt some frames
for (const [name, x, z, secs] of spots) {
  await s.put(x, z, rnd() * 6.28);
  const was = new Map(), seen = new Set(), at = (q) => `${Math.round(q.x)},${Math.round(q.z)}`, ms = []; let cars = 0, folk = 0, n = 0, red0 = T.faults.red;
  s.run(secs, () => {
    n++; cars += T.cars.filter((c) => Math.hypot(c.x - P.x, c.z - P.z) < 200).length; folk += F.all.filter((w) => Math.hypot(w.p.x - P.x, w.p.z - P.z) < 120).length; ms.push(L.ms);
    for (const c of T.cars) {
      if (!W.isReady(c.x, c.z, 5)) { was.delete(c.id); continue; } // out there the ground is only a sketch
      const q = was.get(c.id); if (q && Math.hypot(c.x - q[0], c.z - q[1]) > c.v * DT + 0.35) bad.jump.push(at(c)); if (q && Math.abs(c.y - q[2]) > 0.25 + c.v * DT * 0.2) bad.jump.push(`${at(c)} up ${(c.y - q[2]).toFixed(1)}`); was.set(c.id, [c.x, c.z, c.y]);
      if (n % 9 === 0) {
        const f = Math.max(W.floor(c.x, c.z, c.y + 0.8).y, W.floor(c.x + 0.07, c.z + 0.05, c.y + 0.8).y); // not on a hairline between two triangles of a bridge
        if (c.age > 0.5 && Math.abs(f - c.y) > 0.6) bad.sunk.push(`${at(c)} ${(c.y - f).toFixed(1)}`);
      }
      if (c.still > 110) bad.stuck.push(at(c));
    }
    if (n % 5 === 0) for (let a = 0; a < T.cars.length; a++) for (let b = a + 1; b < T.cars.length; b++) if (touch(T.cars[a], T.cars[b])) { const k = `${T.cars[a].id}/${T.cars[b].id}`; if (!seen.has(k)) { seen.add(k); bad.overlap.push(`${at(T.cars[a])} (lanes ${T.cars[a].track} and ${T.cars[b].track})`); } }
    if (n % 5 === 0) for (const w of F.all) {
      if (w.ghost || w.spot) continue; // through a door, or on a bench
      const q = w.p, own = C.moving.splice(0), r = C.resolve(q.x, q.z, q.y, q.y + 1.7, 0.12, 0.35); C.moving.push(...own);
      if (Math.hypot(r.x - q.x, r.z - q.z) > 0.03) bad.wall.push(`${at(q)} (${Math.hypot(r.x - q.x, r.z - q.z).toFixed(2)} m, ${w.own.stop?.what ?? (w.way ? w.doing : 'walks')}${w.own.jogs ? ' fast' : ''}${w.mate ? ' in two' : ''}${W.isReady(q.x, q.z, 5) ? '' : ', beyond the made ground'}, ${Math.hypot(q.x - P.x, q.z - P.z).toFixed(0)} m away, ${Math.hypot(w.vx, w.vz).toFixed(1)} m/s, seen ${w.since.toFixed(0)} s, ${q.x.toFixed(2)},${q.z.toFixed(2)} to ${r.x.toFixed(2)},${r.z.toFixed(2)})`);
      for (const k of T.cars) { const fx = q.x - k.x, fz = q.z - k.z; if (Math.abs(fx * k.hx + fz * k.hz) < k.len / 2 && Math.abs(fz * k.hx - fx * k.hz) < k.hw && Math.abs(k.y - q.y) < 2) bad.hit.push(at(q)); }
      if (Math.abs(q.y - W.floor(q.x, q.z, q.y + 0.6).y) > 0.35) bad.off.push(`${at(q)} (${(q.y - W.floor(q.x, q.z, q.y + 0.6).y).toFixed(2)} m, ${w.own.stop?.what ?? (w.way ? w.doing : 'walks')}${w.own.jogs ? ' fast' : ''}${w.mate ? ' in two' : ''})`);
    }
  }, DT);
  all.push(...ms); sum.red += T.faults.red - red0;
  if (!name.startsWith('#')) console.log(`     ${name}: ${(cars / n).toFixed(1)} vehicles within 200 m, ${(folk / n).toFixed(1)} people within 120 m, ${middle(ms).toFixed(2)} ms`);
}
const few = (l) => { const u = [...new Set(l)]; return u.length ? `${u.length}: ${u.slice(0, 12).join(' ')}` : ''; };
t.ok(bad.overlap.length <= 1, `vehicles do not touch ${few(bad.overlap)}`);
t.ok(!bad.jump.length, `nor jump ${few(bad.jump)}`);
t.ok(!bad.sunk.length, `wheels are on the ground ${few(bad.sunk)}`);
t.ok(!bad.stuck.length, `nobody waits longer than two lights ${few(bad.stuck)}`);
t.ok(sum.red === 0, `nobody runs a red light (${sum.red})`);
t.ok(!bad.wall.length, `nobody walks through walls ${few(bad.wall)}`);
t.ok(!bad.hit.length, `or through cars ${few(bad.hit)}`);
t.ok(!bad.off.length, `feet are on the ground ${few(bad.off)}`);
t.ok(middle(all) < 1.5, `${middle(all).toFixed(2)} ms per frame`);
t.done();
