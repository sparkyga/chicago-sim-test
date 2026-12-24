// The edge of the map: how much room there is on the lake, and what closes the streets. Trips over the line are in over-land and over-wet.
import { boot, dice, pause, suite } from './boot.mjs';
import { visit } from './rim.mjs';
import { BIKE } from '../../src/landmarks/street/net';
import { C } from '../../src/world/classes';

const t = suite('border'), s = await boot({ save: { xp: 1e6 }, beyond: true }), { game, garage: G, player: P, world: W } = s, rnd = dice(11);

// ------------------------------------------------------------- open water --
// The lake reaches past the last chunk. Out there it has to be as deep, open and smooth to drive as inside.
{
  const [x0, x1, z0, z1] = W.span, spots = [], bad = [], has = new Set(W.man.chunks.map(([i, j]) => `${i},${j}`)), chunk = (x, z) => has.has(`${Math.floor((x - W.man.x0) / W.man.chunk)},${Math.floor((z - W.man.z0) / W.man.chunk)}`);
  while (spots.length < 60) { const x = 900 + rnd() * (x1 - 900), z = z0 + rnd() * (z1 - z0); if ((spots.length >= 20 || !chunk(x, z)) && W.inPlay(x, z) && W.classAt(x, z) === C.LAKE && W.shore(x, z) > 50 && Math.abs(W.clampToPlay(x, z + 260)[1] - z - 260) < 1 && Math.abs(W.clampToPlay(x, z - 260)[1] - z + 260) < 1) spots.push([x, z]); }
  let beyond = 0;
  for (const [x, z] of spots) {
    if (!(await s.go(x, z)) || !G.riding || G.def.kind !== 'water') { bad.push(`no boat at ${x.toFixed(0)}, ${z.toFixed(0)}`); continue; }
    if (!W.chunkAt(x, z)) beyond++;
    P.yaw = G.current.yaw = rnd() < 0.5 ? 0 : Math.PI;
    s.hold(['KeyW', 'ShiftLeft'], 8);
    const far = Math.hypot(P.x - x, P.z - z);
    if (far < 90 || Math.abs(P.y) > 0.6) bad.push(`${far.toFixed(0)} m at ${x.toFixed(0)}, ${z.toFixed(0)}, height ${P.y.toFixed(2)}`);
  }
  t.ok(!bad.length && beyond > 15, `boats run freely at ${spots.length} spots on the lake, ${beyond} of them past the last chunk${bad.length ? `: ${bad.slice(0, 5).join('; ')}` : ''}`);
  // How wide it is: metres of open water off the shore, every 200 m from Irving Park to Oak Street.
  const wide = [];
  for (let z = -3700; z <= 2000; z += 200) {
    let x = x1; while (x > 0 && !W.inPlay(x, z)) x -= 10;
    let last = x; // the shore begins where 120 m have no water: two breakwaters of the harbor lie in the way
    for (let q = x; q > 0 && last - q < 120; q -= 10) if (W.classAt(q, z) === C.LAKE) last = q;
    wide.push(x - last);
  }
  t.ok(Math.min(...wide) >= 1200, `at least ${Math.min(...wide)} m of water off the shore everywhere`);
}
// Downtown is scenery, but its corner of the lake can be sailed: its water lies outside, and its harbor walls stop a boat.
{
  let sky = null;
  for (let i = 0; i < 400 && !sky; i++) { s.frame(); await pause(10); s.stage.scene.traverse((o) => { if (o.name === 'skyline') sky = o; }); }
  let wet = 0, all = 0;
  sky?.traverse((o) => { const q = o.geometry?.getAttribute('position'), c = o.geometry?.getAttribute('cls'); if (!q || !c) return; for (let i = 0; i < q.count; i++) if (c.getX(i) === C.LAKE && q.getY(i) > 0.2) { all++; if (q.getX(i) > 2700 && W.past(q.getX(i), q.getZ(i))[0] < 100) wet++; } });
  t.ok(sky && !wet, `no water of its own that downtown might have reaches over the line (${wet} of ${all} corners inside)`);
  // Harbor walls are solid. The inner one is ground of the map, the outer one and the light belong to the city around it and are solid while somebody is near.
  const hit = (x, z) => { const q = W.collision.resolve(x, z, 0.2, 1, 0.5, 0), g = W.surface(x, z); return !!(q.hx || q.hz) || (!g.water && g.y > 0.5); }, far = hit(3560, 1913) || hit(3496.5, 1878);
  await s.go(3400, 1850);
  for (let i = 0; i < 200 && !(hit(3560, 1913) && W.isReady(3300, 1899, 5)); i++) { s.frame(); await pause(5); }
  const at = [[3300, 1899], [3335, 1889], [3496.5, 1878], [3560, 1913], [3300, 1860], [3440, 1860], [3540, 1870]].map((p) => hit(...p));
  t.ok(!far && at.slice(0, 4).every(Boolean) && !at.slice(4).some(Boolean), `near them both breakwaters and the harbor light are solid, the water beside them is not (${at.map(Number).join('')})`);
}
// ------------------------------------------------------- what stands there --
{
  for (let i = 0; i < 400 && !game.border?.openings.some((o) => o.plan); i++) { s.frame(); await pause(10); }
  const { openings, stretches } = game.border, N = game.street.net, streets = openings.filter((o) => o.way === 'street'), shut = streets.filter((o) => o.plan), near = [], text = [];
  t.ok(streets.length > 85 && openings.filter((o) => o.way === 'alley').length > 25 && stretches.length > 120, `${openings.length} ways out of the map: ${streets.length} streets, ${streets.filter((o) => o.open).length} of them open, in ${stretches.length} pieces`);
  t.ok(streets.every((o) => o.open || o.steep || o.plan), 'every street that is closed to cars is closed for the eye as well');
  shut.forEach((o, i) => { const q = shut[i + 1]; if (q && (q.plan.name === o.plan.name || (q.plan.front === o.plan.front && q.plan.front))) near.push(`${o.name} and ${q.name}`); for (const r of shut.slice(i + 1)) if (r.plan.name === o.plan.name && Math.hypot(r.x - o.x, r.z - o.z) < 800) text.push(`${o.plan.name} at ${o.name} and ${r.name}`); });
  t.ok(!near.length, `no two neighbours look alike${near.length ? `, but ${near.join('; ')}` : ''}`);
  t.ok(!text.length, `nothing comes back within 800 m${text.length ? `, but ${text.join('; ')}` : ''}`);
  const nooks = openings.filter((o) => o.way === 'alley' && !o.steep), says = [...shut, ...nooks].map((o) => o.plan.text.join(' ')), twice = says.filter((q, i) => says.indexOf(q) !== i);
  t.ok(!twice.length && says.every((q) => !/!|undefined/.test(q)), `${says.length} signs, each with words of its own${twice.length ? `, but twice ${twice.join('; ')}` : ''}`);
  // Nobody drives into the works: every lane that crosses the line in a closed street is shut. Streets that stay open have cars of their own.
  const cars = (w) => { for (let q = N.first(w); q < N.first(w) + N.count(w); q++) if (N.sort[q] !== BIKE && !N.dead[q]) return true; return false; }, idle = [];
  let wrong = 0, lanes = 0;
  for (const o of streets) {
    const S = o.side, l = [], half = (o.s1 - o.s0) / 2 - 1, y0 = W.surface(o.x + S.nx * 14, o.z + S.nz * 14).y, cross = []; N.near(o.x + S.nx * 18, o.z + S.nz * 18, 40, l);
    for (const q of l) for (const w of [q * 2, q * 2 + 1]) {
      const a = N.first(w); if (a < 0) continue;
      const Q = N.path(a), d = (k) => (Q.x[k] - o.x) * S.nx + (Q.z[k] - o.z) * S.nz - 18, u = (k) => (Q.x[k] - o.x) * S.ux + (Q.z[k] - o.z) * S.uz;
      for (let i = 1; i < Q.n; i++) {
        const a = d(i - 1), b = d(i);
        if (a * b > 0 || a === b || Math.abs(u(i - 1) + ((u(i) - u(i - 1)) * a) / (a - b) - 18 * o.skew) > half) continue;
        if (Math.abs((N.deck(w, Q.r[i]) ?? W.surface(Q.x[i], Q.z[i]).y) - y0) < 2.5) { cross.push(w); break; } // or else it is the expressway, above or below
      }
    }
    if (!o.open) wrong += cross.filter((w) => !N.shut[w]).length; else { const n = cross.filter((w) => !N.shut[w] && cars(w)).length; lanes += n; if (!n) idle.push(o.name); }
  }
  t.ok(!wrong && !idle.length && streets.filter((o) => o.open).length >= 10, `traffic keeps out of the works (${wrong} lanes lead in) and runs through every open street, on ${lanes} roadways${idle.length ? `, but not through ${idle.join(', ')}` : ''}`);
  // A lane that led only into closed streets is out of use, so that nobody has to hop out of it at the last corner.
  const T = game.street.traffic, ends = [], hop = [], lost = new Set(), DT = 1 / 30;
  for (let q = 0; q < N.tracks; q++) if (N.dead[q] && N.sort[q] !== BIKE && !N.shut[N.way[q]]) { const Q = N.path(q), x = Q.x[Q.n - 1], z = Q.z[Q.n - 1]; if (ends.every((e) => Math.hypot(e[0] - x, e[1] - z) > 120)) ends.push([x, z]); }
  for (const [x, z] of ends) {
    await s.go(x, z);
    const was = new Map();
    s.run(12, () => { for (const c of T.cars) { const q = was.get(c.id); if (N.dead[c.track]) lost.add(c.id); if (q && Math.hypot(c.x - q[0], c.z - q[1]) > c.v * DT + 0.35) hop.push(`${Math.round(c.x)},${Math.round(c.z)}`); was.set(c.id, [c.x, c.z]); } }, DT);
  }
  t.ok(ends.length > 0 && !hop.length && !lost.size, `at the ${ends.length} last corners where a lane ends nobody is in it (${lost.size}) and nobody hops${hop.length ? `, but at ${[...new Set(hop)].slice(0, 6).join(' ')}` : ''}`);
}
// One gets past every closed street on foot, by the metre that is left open, and by no car.
{
  const { openings } = game.border, bad = [], wide = [];
  for (const o of openings) {
    if (!o.plan) continue;
    const who = o.name || `${o.way} ${o.i}`;
    const S = o.side, at = (u, d) => [S.x + S.ux * u + S.nx * (4 + d), S.z + S.uz * u + S.nz * (4 + d)];
    if (!(await visit(s, o))) { bad.push(`${who} is not built`); continue; }
    /** Does something `r` metres round get from 2 m before the row to 3 m behind it, stepping around whatever stands there? What closes an alley is deeper. */
    const passes = (r) => {
      const n = Math.ceil((o.s1 - o.s0 + 1) / 0.2), m = o.way === 'alley' ? 37 : 25, ok = (i, j) => { const [x, z] = at(o.s0 - 0.5 + i * 0.2, -2 + j * 0.2), y = W.surface(x, z).y, q = W.collision.resolve(x, z, y, y + 1.7, r, 0.3); return !q.hx && !q.hz; }, seen = new Set(), go = [];
      for (let i = 0; i <= n; i++) if (ok(i, 0)) { seen.add(i); go.push([i, 0]); }
      while (go.length) { const [i, j] = go.pop(); if (j === m) return true; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const p = i + a, q = j + b, k = q * 1000 + p; if (p < 0 || p > n || q < 0 || seen.has(k)) continue; seen.add(k); if (ok(p, q)) go.push([p, q]); } }
      return false;
    };
    if (!passes(0.36)) bad.push(`${who} (${o.plan.name}, ${o.plan.front ?? 'no row'})`);
    if (passes(1.02)) wide.push(`${who} (${o.plan.name}, ${o.plan.front ?? 'no row'})`);
  }
  t.ok(!bad.length, `on foot one gets past every closed street and alley${bad.length ? `, but not at ${bad.join('; ')}` : ''}`);
  t.ok(!wide.length, `and a car past none${wide.length ? `, but at ${wide.join('; ')}` : ''}`);
}
// The sign says FLAGGER AHEAD, WAVE BACK.
{
  const o = game.border.openings.find((q) => q.name === 'Division St' && q.open);
  await visit(s, o, 2);
  const crew = game.border.crew.map((c) => c.p), flagger = crew.filter((p) => !p.hidden).sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0], was = flagger?.mode;
  Object.assign(P, { x: flagger.x + o.side.nx * -5, z: flagger.z + o.side.nz * -5, vx: 0, vz: 0 });
  for (const f of game.onEmote) f('wave');
  s.run(1.4);
  const then = flagger.mode, looks = Math.abs(Math.sin(flagger.yaw) - Math.sin(Math.atan2(flagger.x - P.x, flagger.z - P.z)));
  s.run(3);
  t.ok(then === 'wave' && looks < 0.05 && flagger.mode === was, `the flagger waves back, and goes on with the work (${was}, ${then}, ${flagger.mode})`);
}
t.done();
