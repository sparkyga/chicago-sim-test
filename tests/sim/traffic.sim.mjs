// Ten minutes of traffic at twenty places (or SIM_SECS seconds at SIM_SPOTS places): do vehicles overlap, slide sideways, turn on the
// spot, jump, brake harder than anyone can, vanish before the player's eyes, or stand still for ever?
//   SIM_SECS=600 SIM_SPOTS=20 node tests/sim/run.mjs traffic
import { BufferGeometry } from 'three';
import { boot, dice, suite } from './boot.mjs';
import { bodies, bodyMesh, CABINS } from '../../src/render/bodies';
import { CARS, carOf, OLD } from '../../src/world/palette';

const rnd = dice(Number(process.env.SIM_SEED ?? 5));
Math.random = rnd;
const t = suite('traffic'), s = await boot({ radius: 160, time: process.env.SIM_TIME ?? '2026-06-23T17:10:00-05:00', settings: { life: 1 } }), { player: P, world: W } = s, L = s.game.street;
for (let i = 0; i < 400 && !L.ready; i++) { s.frame(); await new Promise((r) => setTimeout(r, 5)); }
const T = L.traffic, N = L.net, DT = 1 / 30, SECS = Number(process.env.SIM_SECS ?? 60);
const SPOTS = [
  ['Belmont and Clark', -51.5, -2226.8], ['North, Damen and Milwaukee', -2284, 1085], ['Kennedy at Fullerton', -2240, -560], ['Kennedy at Division', -905, 1880], ['Lake Shore Drive at North Avenue', 1972, 1130],
  ['Lincoln, Fullerton and Halsted', 85, -590], ['Milwaukee Avenue', -2190, 1160], ['Elston and Webster', -1960, -150], ['Clark and Addison', -330, -3050], ['Ashland and Cortland', -1553, 420],
  ['Old Town', 1255, 970], ['Damen under The 606', -2285, 652], ['Lake Shore Drive at Belmont', 700, -2300], ['Kennedy ramps at North Avenue', -1210, 1050], ['Racine and Cortland', -1050, 360],
  ['Oak Street', 1960, 2120], ['Division and Milwaukee', -1440, 1860], ['Western Avenue', -3090, -1100], ['Lakeview side streets', -640, -2700], ['Six corners at Diversey', 60, -1440],
].slice(0, Number(process.env.SIM_SPOTS ?? 6));
const box = (c) => { const l = c.len / 2 - 0.07, w = c.hw - 0.07; // a hand's breadth does not count: bumpers and tyres are round
  return [[l, w], [l, -w], [-l, -w], [-l, w]].map(([a, b]) => [c.x + c.hx * a - c.hz * b, c.z + c.hz * a + c.hx * b]); };
const touch = (a, b) => {
  if (Math.abs(a.x - b.x) > 13 || Math.abs(a.z - b.z) > 13 || Math.abs(a.y - b.y) > 2.5) return false;
  const A = box(a), B = box(b);
  for (const c of [a, b]) for (const [ux, uz] of [[c.hx, c.hz], [-c.hz, c.hx]]) { const f = (Q) => { const d = Q.map(([x, z]) => x * ux + z * uz); return [Math.min(...d), Math.max(...d)]; }, [a0, a1] = f(A), [b0, b1] = f(B); if (a1 < b0 || b1 < a0) return false; }
  return true;
};
/** The player stands on the nearest sidewalk: cars stop for somebody in the street. */
const kerb = (x, z) => { let best = [1e9, x, z]; for (const w of N.walksNear(x, z, 70, [])) { if (N.wk[w]) continue; const l = N.line(w); for (let i = 0; i < l.n; i++) { const d = Math.hypot(l.x[i] - x, l.z[i] - z); if (d < best[0]) best = [d, l.x[i], l.z[i]]; } } return [best[1], best[2]]; };
const bad = { overlap: [], slide: [], spin: [], jump: [], brake: [], gone: [], stuck: [], red: 0 }, all = [];
const at = (q) => `${Math.round(q.x)},${Math.round(q.z)}`;
for (const [name, x, z] of SPOTS) {
  const [px, pz] = kerb(x, z);
  await s.put(px, pz, rnd() * 6.28);
  const was = new Map(), seen = new Set(), ms = [], red0 = T.faults.red, mean = { n: 0, cars: 0, fast: 0, v: 0, slow: 0, worst: 0, moved: 0, buses: 0, stops: 0 };
  let crawl = 0, k = 0;
  s.run(SECS, () => {
    k++; ms.push(L.ms); mean.n++; mean.cars += T.cars.length;
    const now = new Set();
    let fv = 0, fn = 0;
    for (const c of T.cars) {
      now.add(c.id);
      const rx = c.x + c.hx * c.rear, rz = c.z + c.hz * c.rear, q = was.get(c.id), fast = N.kind[N.way[c.track] >> 1] === 0;
      if (fast) { fv += c.v; fn++; }
      if (q) {
        const dx = rx - q.rx, dz = rz - q.rz, l = Math.hypot(dx, dz), side = Math.abs(dz * (c.hx + q.hx) - dx * (c.hz + q.hz)) / 2, yaw = Math.abs(Math.atan2(q.hx * c.hz - q.hz * c.hx, q.hx * c.hx + q.hz * c.hz));
        if (l > c.v * DT + 0.3) bad.jump.push(at(c));
        if (l > 0.03 && side / l > 0.1) bad.slide.push(`${at(c)} ${((side / l) * 57).toFixed(0)}°`);
        if (l < 0.004 && yaw > 0.004) bad.spin.push(at(c));
        if ((q.v - c.v) / DT > 12 && q.v > 1.5) bad.brake.push(`${at(c)} ${((q.v - c.v) / DT).toFixed(0)}`);
        if (c.halt > 0 && !q.halt) mean[c.kind === 4 ? 'buses' : 'stops']++;
      }
      was.set(c.id, { rx, rz, hx: c.hx, hz: c.hz, v: c.v, x: c.x, y: c.y, z: c.z, halt: c.halt, whole: T.whole(c), end: c.move < 0 });
      if (c.still > 110) { bad.stuck.push(at(c)); c.still = 0; }
    }
    for (const [id, q] of was) if (!now.has(id)) { if (!q.end && q.whole > 0.1 && Math.hypot(q.x - P.x, q.z - P.z) < 320 && !L.hidden(q.x, q.y, q.z)) bad.gone.push(at(q)); was.delete(id); }
    mean.fast += fn; mean.v += fn ? fv / fn : 0; crawl = fn > 8 && fv / fn < 2.5 ? crawl + DT : 0; mean.worst = Math.max(mean.worst, crawl);
    if (k % 5 === 0) for (let a = 0; a < T.cars.length; a++) for (let b = a + 1; b < T.cars.length; b++) if (touch(T.cars[a], T.cars[b])) { const e = `${T.cars[a].id}/${T.cars[b].id}`; if (!seen.has(e)) { seen.add(e); bad.overlap.push(at(T.cars[a])); } }
  }, DT);
  bad.red += T.faults.red - red0;
  if (mean.worst > 45) bad.stuck.push(`${name}: fast road crawls for ${mean.worst.toFixed(0)} s`);
  const q = ms.sort((a, b) => a - b);
  all.push(...q);
  console.log(`     ${name}: ${(mean.cars / mean.n).toFixed(0)} vehicles, ${(mean.fast / mean.n).toFixed(0)} on fast roads at ${((mean.v / mean.n) * 2.237).toFixed(0)} mph, ${mean.buses} bus stops, ${mean.stops} deliveries, ${q[q.length >> 1].toFixed(2)} ms, at worst ${q[Math.floor(q.length * 0.99)].toFixed(1)}`);
}
// Somebody has just swung out around something, in this very step: nobody new may appear on the other side of that street, which would be right before them. (It happened once in some hours of traffic.)
{ let tries = 0, came = 0;
  for (const c of [...T.cars]) {
    const w = N.way[c.track], t = N.first(w ^ 1); if (c.crossing || c.aside || c.parked || t < 0) continue;
    const len = N.path(t).len; T.around.length = 0; const spots = [0.3, 0.45, 0.6, 0.75].map((f) => f * len), free = spots.find((q) => { const o = T.put(t, q, 1); if (o) T.remove(o); return !!o; }); if (free === undefined) continue;
    c.aside = 1.6; tries++; const o = T.put(t, free, 1); if (o) { came++; T.remove(o); } c.aside = 0;
  }
  t.ok(tries > 2 && !came, `nobody new comes towards a car that has just swung out: ${came} of ${tries}`); }
// Something has been left in the lane where the two lanes of a street draw closer together, north of Belmont at Clark: whoever swings out around it, and whoever comes, find room for both or wait.
{ const all = [], line = (x, z, down) => { let best = 4, t = -1; for (let q = 0; q < N.tracks; q++) { if (N.sort[q]) continue; const l = N.way[q] >> 1; if (N.kind[l] > 3) continue; if (!all[l]) N.street(l, all[l] = []); if (!all[l].some((v, i) => i % 2 === 0 && Math.abs(v - x) < 60 && Math.abs(all[l][i + 1] - z) < 60)) continue; const P = N.path(q); for (let i = 0; i + 1 < P.n; i++) { const n = Math.max(1, Math.ceil((P.s[i + 1] - P.s[i]) / 2)); for (let e = 0; e < n; e++) { const d = Math.hypot(P.x[i] + ((P.x[i + 1] - P.x[i]) * e) / n - x, P.z[i] + ((P.z[i + 1] - P.z[i]) * e) / n - z); if (d < best && P.z[i + 1] > P.z[i] === down) { best = d; t = q; } } } } return t; };
  const south = line(58.3, -2204, true), north = line(64.2, -2142, false), gather = L.gather.bind(L), renew = L.renew, fill = L.fill; let thing = null, met = 0, out = 0; const hit = [];
  await s.put(20, -2215, 0); s.run(0.5, null, DT); L.renew = L.fill = () => {}; L.gather = () => { gather(); if (thing) T.obstacles.push(thing); };
  for (const [from, there] of [3, 6].flatMap((q) => [16, 20, 24, 28, 32, 36, 44, 52].map((e) => [q, e]))) {
    T.clear(); const a = T.put(south, from, 0), b = T.put(north, there, 0); if (!a || !b) continue; a.v = 3; b.v = 11.8;
    const P = a.path; let i = 0; while (i < P.n - 2 && P.s[i + 1] < a.s + 17) i++; const l = P.s[i + 1] - P.s[i], hx = (P.x[i + 1] - P.x[i]) / l, hz = (P.z[i + 1] - P.z[i]) / l, e = a.s + 17 - P.s[i];
    thing = { x: P.x[i] + hx * e - hz * 0.7, y: a.y, z: P.z[i] + hz * e + hx * 0.7, r: 0.7, vx: 0, vz: 0, you: false, left: true, gap: 0 }; let swung = false, bump = '';
    s.run(14, () => { if (!T.cars.includes(a) || !T.cars.includes(b)) return true; swung ||= !!a.aside; if (!bump && touch(a, b)) bump = at(a); }, DT); met++; if (swung) out++; if (bump) hit.push(bump);
  }
  thing = null; L.gather = gather; L.renew = renew; L.fill = fill; T.clear(); t.ok(met > 12 && out > 8 && !hit.length, `${out} of ${met} swing out around something while somebody comes, and none of them touch${hit.length ? `: ${hit.length} at ${hit[0]}` : ''}`); }
const few = (l) => { const u = [...new Set(l)]; return u.length ? `${u.length}: ${u.slice(0, 10).join(' ')}` : ''; };
t.ok(bad.overlap.length <= SECS * SPOTS.length / 6000, `vehicles do not touch ${few(bad.overlap)}`);
t.ok(!bad.slide.length, `nor slide sideways ${few(bad.slide)}`);
t.ok(!bad.spin.length, `nor turn on the spot ${few(bad.spin)}`);
t.ok(!bad.jump.length, `nor jump ${few(bad.jump)}`);
t.ok(bad.brake.length <= SECS * SPOTS.length / 1200, `nor stop dead ${few(bad.brake)}`);
t.ok(!bad.gone.length, `nor vanish in view ${few(bad.gone)}`);
t.ok(!bad.stuck.length, `nobody stands still for ever ${few(bad.stuck)}`);
t.ok(bad.red === 0, `nobody runs a red light (${bad.red})`);
// The bodies: each fits into the place the map keeps for it, none costs more than those before, and whoever plays among parked cars can tell them apart by their measures (landmarks/hawk/block.ts).
{
  const room = CARS.slice(0, 6), wide = [], twins = [], many = CARS.map(() => 0); let n = 0;
  for (let v = 0; v < 256; v++) for (let i = 0; i < 100; i++) { const b = carOf(v, i), q = (v * 7) % 100, k = q < 36 ? 0 : q < 72 ? 1 : q < 83 ? 2 : q < 91 ? 3 : q < 97 ? 4 : 5; many[b]++; n++; if (CARS[b][0] > room[k][0] + 0.001 || CARS[b][1] > room[k][1] + 0.021) wide.push(`${b} in a place for ${k}`); }
  t.ok(!wide.length && many.every((x) => x), `every car at the curb fits into its place, and all ${CARS.length} bodies are there ${few(wide)}`);
  const part = (...l) => l.reduce((a, b) => a + many[b], 0) / n, old = many.reduce((a, x, b) => a + (OLD(b) ? x : 0), 0) / n;
  t.ok(part(1, 2, 8, 9, 11) > 0.45 && part(1, 2, 8, 9, 11) < 0.56 && old > 0.14 && old < 0.2, `${(part(1, 2, 8, 9, 11) * 100).toFixed(0)}% are crossovers and sport utilities, ${(old * 100).toFixed(0)}% are old`);
  const same = (a, b) => Math.abs(a - b) < 0.03; CARS.forEach((p, a) => CARS.forEach((q, b) => { const c = CABINS[a], d = CABINS[b]; if (a < b && same(p[0] / 2, q[0] / 2) && same(p[1], q[1]) && [c.belt, c.roof].some((h) => same(h, d.belt) || same(h, d.roof))) twins.push(`${a} and ${b}`); }));
  t.ok(!twins.length, `no two bodies have the same measures ${few(twins)}`);
  const tris = [0, 1, 2].map((l) => { const g = bodies(new BufferGeometry(), l).userData.body; return Math.max(...CARS.map((_, b) => g(b).index.count / 3)); });
  t.ok(tris[0] <= 616 && tris[1] <= 110 && tris[2] <= 34, `at most ${tris.join(', ')} triangles for a car close by, in the street and far away`);
  const out = CARS.flatMap(([l, w, h], b) => { const q = bodyMesh(b).pos, m = [0, 0, 0]; for (let i = 0; i < q.length; i++) m[i % 3] = Math.max(m[i % 3], Math.abs(q[i])); return m[0] > l / 2 + 0.06 || m[2] > w + 0.17 || (b && m[1] > h + 0.02) ? [`${b}: ${m.map((x) => x.toFixed(2)).join(' ')}`] : []; });
  t.ok(!out.length, `and none is bigger than its measures say, but for the mirrors ${few(out)}`);
}
t.done();
