// Who works in the streets: does everyone come at the right season and hour, does a siren get through without touching anybody, does the
// garbage truck fit through the alleys and leave room to get by, and is every body as big as its measures say?
//   SIM_SECS=60 node tests/sim/run.mjs service
import { boot, dice, suite } from './boot.mjs';
import { GARBAGE, JOBS, PLOW, POLICE, ENGINE, AMBULANCE, SCHOOL, MAIL, TOW, SWEEPER, rigs } from '../../src/landmarks/street/rigs';
import { beside } from './service.mjs';

const rnd = dice(Number(process.env.SIM_SEED ?? 5)); Math.random = rnd;
const t = suite('service'), s = await boot({ radius: 200, time: '2026-10-20T10:10:00-05:00', settings: { life: 1 } }), { player: P, world: W } = s, L = s.game.street;
for (let i = 0; i < 400 && !L.ready; i++) { s.frame(); await new Promise((r) => setTimeout(r, 5)); }
const T = L.traffic, N = L.net, S = L.service, DT = 1 / 30, SECS = Number(process.env.SIM_SECS ?? 45), few = (l) => { const u = [...new Set(l)]; return u.length ? `${u.length}: ${u.slice(0, 8).join(' ')}` : ''; };

// ---- the bodies
{ const out = [], tris = rigs().map((g) => g.idx.length / 3);
  rigs().forEach((g, j) => { const [l, w, h] = JOBS[j + 1].size, m = [0, 0, 0]; for (let i = 0; i < g.pos.length; i++) m[i % 3] = Math.max(m[i % 3], Math.abs(g.pos[i])); if (m[0] > l / 2 + 0.12 || m[2] > w + 0.27 || m[1] > h + 0.15) out.push(`${j + 1}: ${m.map((x) => x.toFixed(2)).join(' ')}`); });
  t.ok(!out.length, `every body is as big as its measures say, but for mirrors ${few(out)}`); t.ok(Math.max(...tris) <= 1000, `${tris.join(', ')} triangles`); }

// ---- seasons and hours
{ const Q = s.stage.conditions, was = { ...Q }, at = (when, more = {}) => { Object.assign(Q, was, more, { time: new Date(when) }); return [PLOW, SCHOOL, MAIL, SWEEPER, GARBAGE].filter((j) => S.due(j)).join(); };
  t.ok(at('2026-10-20T08:00:00-05:00') === [SCHOOL, GARBAGE].join(), 'a school morning in October: school bus and garbage truck');
  t.ok(at('2026-07-14T10:00:00-05:00') === [MAIL, SWEEPER, GARBAGE].join(), 'a Tuesday in July: mail, street sweeper, garbage truck, no school');
  t.ok(at('2026-12-25T10:00:00-06:00', { snow: 0.5, snowCover: 0.6 }) === `${PLOW}`, 'snow on Christmas Day: nobody but the plow');
  t.ok(at('2026-10-18T11:00:00-05:00') === '', 'a Sunday: nobody'); t.ok(at('2026-01-20T23:00:00-06:00', { snowCover: 0.5 }) === `${PLOW}`, 'snow that fell some time ago: the plow, at night too'); Object.assign(Q, was); }

// ---- on the road
const SPOTS = [['Belmont and Clark', -51.5, -2226.8], ['Lincoln, Fullerton and Halsted', 85, -590], ['North, Damen and Milwaukee', -2284, 1085], ['Clark and Addison', -330, -3050]].slice(0, Number(process.env.SIM_SPOTS ?? 4));
const kerb = (x, z) => { let best = [1e9, x, z]; for (const w of N.walksNear(x, z, 70, [])) { if (N.wk[w]) continue; const l = N.line(w); for (let i = 0; i < l.n; i++) { const d = Math.hypot(l.x[i] - x, l.z[i] - z); if (d < best[0]) best = [d, l.x[i], l.z[i]]; } } return [best[1], best[2]]; };
const hit = [], jump = [], came = new Map(), calls = { n: 0, far: 0, time: 0, slow: 0, pulled: 0, stuck: 0, why: [] };
for (const [name, x, z] of SPOTS) {
  await s.put(...kerb(x, z), rnd() * 6.28); s.run(2, null, DT);
  const was = new Map(), seen = new Set(); let next = 0, k = 0; const jobs = [ENGINE, PLOW, POLICE, SCHOOL, AMBULANCE, TOW, MAIL, SWEEPER];
  s.run(SECS * 2, (now) => {
    if (now > next && jobs.length) { const j = jobs[0], siren = j === ENGINE || j === AMBULANCE; const c = S.send(j, siren); if (c) { jobs.shift(); came.set(j, (came.get(j) ?? 0) + 1); next = now + 5; if (siren) calls.n++; } else next = now + 0.5; }
    for (const c of T.cars) { const q = was.get(c.id); if (q && c.job && Math.hypot(c.x - q[0], c.z - q[1]) > c.v * DT + 0.5) jump.push(`${name} ${c.job}`); was.set(c.id, [c.x, c.z]); if (c.siren) { calls.far += c.v * DT; calls.time += DT; if (c.v < 0.5) calls.slow += DT; if (c.still > 60 && c.still < 60 + DT * 1.5) { const f = T.cars.filter((o) => o !== c && Math.hypot(o.x - c.x, o.z - c.z) < 16 && (o.x - c.x) * c.hx + (o.z - c.z) * c.hz > 0); calls.stuck++; calls.why.push(`${name} ${c.job} at ${c.x.toFixed(0)},${c.z.toFixed(0)} ${c.crossing ? 'crossing' : `${(c.path.len - c.s).toFixed(0)} m before the corner`} ${c.leave ? 'has leave' : ''} ahead: ${f.map((o) => `${o.kind}/${o.job} ${o.errand ? `errand ${o.errand.state} ${o.halt.toFixed(0)}` : ''} still ${o.still.toFixed(0)}`).join('; ')}`); } } }
    calls.pulled = Math.max(calls.pulled, S.pulled.size);
    if (++k % 5 === 0) for (const a of T.cars) if (a.job) for (const b of T.cars) if (a !== b && beside(a, b)) { const e = `${Math.min(a.id, b.id)}/${Math.max(a.id, b.id)}`; if (!seen.has(e)) { seen.add(e); hit.push(`${name} ${a.job}+${b.job || b.kind} at ${a.x.toFixed(0)},${a.z.toFixed(0)}${a.crossing || b.crossing ? ' crossing' : ''}`); } }
  }, DT);
}
t.ok(came.size >= 7, `they come: ${[...came].map(([j, n]) => `${j} x${n}`).join(', ')}`);
t.ok(hit.length <= (SECS * SPOTS.length) / 180, `and touch nobody ${few(hit)}`); t.ok(!jump.length, `nor jump ${few(jump)}`);
t.ok(calls.n > 2 && calls.far / calls.time > 4 && !calls.stuck, `${calls.n} on a call at ${((calls.far / calls.time) * 2.237).toFixed(0)} mph on average, ${((100 * calls.slow) / calls.time).toFixed(0)}% of the time standing, up to ${calls.pulled} made room ${few(calls.why)}`);
t.ok(T.faults.red === 0, `nobody else runs a red light (${T.faults.red})`);

// ---- the alleys
{ const found = [], bad = [], tight = []; let tries = 0, drove = 0, end = 0, ran = 0;
  for (const [x, z] of [[-1120, -2700], [-620, -2560], [-2080, 60], [-480, -480], [-2380, 1330], [-1500, -1800]]) {
    await s.put(...kerb(x, z), rnd() * 6.28); s.run(0.2, null, DT); T.clear(); S.leave(); L.hidden = () => true;
    for (let i = 0; i < 700 && !S.lane; i++) { tries++; S.find(); } if (!S.lane) continue;
    found.push(S.lane.x.length); const c = S.truck, w = c.hw, from = [c.x, c.z]; let last = [c.x, c.z], most = 0;
    s.run(SECS, () => {
      if (!S.lane) return true; const l = c.len / 2, y = W.surface(c.x, c.z).y, K = W.collision, own = K.moving.slice(); K.moving.length = 0;
      if (K.within(c.x, c.z, c.hx, c.hz, l, w, y + 0.5, y + 3.2)) bad.push(`${c.x.toFixed(0)},${c.z.toFixed(0)}`); // a pole or a corner between the points as well
      for (const f of [-l, -l / 2, 0, l / 2, l]) { for (const o of [-w, 0, w]) if (K.blocked(c.x + c.hx * f - c.hz * o, c.z + c.hz * f + c.hx * o, y + 0.5, y + 3.2)) bad.push(`${c.x.toFixed(0)},${c.z.toFixed(0)}`); if (![1, -1].some((e) => [0.3, 0.6, 0.8].every((g) => { const o = e * (w + g); return !K.blocked(c.x + c.hx * f - c.hz * o, c.z + c.hz * f + c.hx * o, y + 0.4, y + 1.8); }))) tight.push(`${c.x.toFixed(0)},${c.z.toFixed(0)}`); }
      K.moving.push(...own); drove += Math.hypot(c.x - last[0], c.z - last[1]); ran += DT; if (Math.hypot(c.x - last[0], c.z - last[1]) > 0.3) bad.push('jump'); last = [c.x, c.z]; most = Math.max(most, Math.hypot(c.x - from[0], c.z - from[1]));
    }, DT); if (most > 8) end++;
    if (S.lane) { // somebody steps before it: it stops
      const o = 1.2; P.x = c.x + c.hx * (c.len / 2 + 2 + o); P.z = c.z + c.hz * (c.len / 2 + 2 + o); P.y = W.surface(P.x, P.z).y; const p = [P.x, P.z]; L.last = [...p]; /* not somewhere else, or the truck is taken away */ S.done = false; S.wait = 0; S.stop = S.lane.x.length - 1 - c.len / 2; s.run(4, () => { P.x = p[0]; P.z = p[1]; P.y = W.surface(P.x, P.z).y; }, DT); const f = (P.x - c.x) * c.hx + (P.z - c.z) * c.hz - c.len / 2; if (f < 0.6) bad.push(`over the player ${f.toFixed(1)}`); if (!S.lane) bad.push('gone before the player');
    }
  }
  delete L.hidden; t.ok(found.length >= 4, `alleys for the garbage truck at ${found.length} of 6 places, ${found.join(', ')} m long, ${tries} tries`); t.ok(!bad.length, `it runs into nothing on ${drove.toFixed(0)} m ${few(bad)}`); t.ok(!tight.length, `and there is always room to get by ${few(tight)}`); t.ok(end >= found.length - 1, `it gets on: ${(drove / ran).toFixed(1)} m/s with its stops`); }
t.done();
