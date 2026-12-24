// The edge of the map: how much room there is, what holds the player back, and that everyone gets home again.
import { boot, dice, suite } from './boot.mjs';
import { byId, Vehicle } from '../../src/game/vehicles';
import { C } from '../../src/world/classes';

const t = suite('border'), s = await boot({ save: { xp: 1e6 } }), { game, garage: G, player: P, world: W } = s, rnd = dice(11);

// ------------------------------------------------------------- open water --
// The lake reaches past the last chunk. Out there it has to be as deep, open and smooth to drive as inside.
{
  const [x0, x1, z0, z1] = W.span, spots = [], bad = [];
  while (spots.length < 60) { const x = 900 + rnd() * (x1 - 900), z = z0 + rnd() * (z1 - z0); if (W.inPlay(x, z) && W.classAt(x, z) === C.LAKE && W.shore(x, z) > 50 && Math.abs(W.clampToPlay(x, z + 260)[1] - z - 260) < 1 && Math.abs(W.clampToPlay(x, z - 260)[1] - z + 260) < 1) spots.push([x, z]); }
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
  for (let z = -3700; z <= 2000; z += 200) { let x = x1; while (x > 0 && !W.inPlay(x, z)) x -= 10; const e = x; while (x > 0 && W.classAt(x, z) === C.LAKE) x -= 10; wide.push(e - x); }
  t.ok(Math.min(...wide) > 1200, `at least ${Math.min(...wide)} m of water off the shore everywhere`);
}
// ---------------------------------------------------------- over the line --
// Three hundred spots all along the line: straight out, by every means, with the keys held down. Nobody passes the last fence, ends up in a
// wall or stays out there: most turn around by themselves, and R takes the others home.
{
  const p = W.play, sides = [], bad = [], tally = {};
  let all = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const l = Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1]); sides.push([p[j], p[j + 1], (p[i] - p[j]) / l, (p[i + 1] - p[j + 1]) / l, l]); all += l; }
  /** A point `d` metres outside the line, `f` of the way around. */
  const at = (f, d) => { let r = f * all; for (const [x, z, ux, uz, l] of sides) { if (r < l) { const o = W.inPlay(x + ux * r + uz, z + uz * r - ux) ? -1 : 1; return [x + ux * r + uz * o * d, z + uz * r - ux * o * d, Math.atan2(-uz * o, ux * o)]; } r -= l; } return at(0, d); };
  const free = () => P.swimming || G.riding || (() => { const q = W.collision.resolve(P.x, P.z, P.y, P.y + 1.8, 0.3, 0.55); return Math.hypot(q.x - P.x, q.z - P.z) < 0.12; })();
  const N = Number(process.env.SPOTS ?? 300), KIND = ['foot', 'bike', 'cab', 'jetpack', 'foot', 'bus', 'lcar', 'heli'];
  for (let k = 0; k < N; k++) {
    const f = (k + rnd()) / N, [ix, iz, yaw] = at(f, -9), wet = W.surface(ix, iz).water, how = wet ? ['boat', 'swim', 'jetski', 'jetpack', 'hover'][k % 5] : KIND[k % KIND.length], T = (tally[how] ??= { n: 0, self: 0, magic: 0, far: -1e9 }), name = `${how} at ${ix.toFixed(0)}, ${iz.toFixed(0)}`;
    T.n++;
    if (how === 'jetpack' || how === 'lcar' || how === 'heli') {
      const [ax, az] = at(f, -230);
      await s.go(ax, az, { yaw }); G.retire(true); G.summon('jetpack'); if (G.riding) { G.current.y = P.y = 150 + rnd() * 60; G.current.grounded = false; } if (how !== 'jetpack') G.summon(how);
      if (!G.riding || G.def.id !== how) { bad.push(`no ${name}`); continue; }
      P.yaw = G.current.yaw = yaw;
    } else {
      await s.go(ix, iz, { yaw }); G.retire(true);
      if (how === 'swim') await s.put(ix, iz, yaw); else if (how === 'hover') G.take(new Vehicle(byId(how), W), ix, 0.2, iz, yaw); else if (how !== 'foot') G.summon(how);
      P.yaw = yaw; if (G.riding) G.current.yaw = yaw;
    }
    let most = -1e9, veil = false, home = false, was = null, jump = 0;
    const watch = () => { const d = W.past(P.x, P.z)[0]; most = Math.max(most, d); if (!game.settled) { veil = true; return true; } if (was) jump = Math.max(jump, Math.hypot(P.x - was[0], P.z - was[1])); was = [P.x, P.z]; if (most > 12 && d < -2) return (home = true); };
    s.hold(['KeyW', 'ShiftLeft'], 24, watch);
    for (let i = 0; i < 4000 && !game.settled; i++) { s.frame(); await new Promise((r) => setImmediate(r)); }
    T.far = Math.max(T.far, most);
    const flying = G.flying;
    if (most > 100.5) bad.push(`${name} got ${most.toFixed(0)} m out`);
    if (jump > 3) bad.push(`${name} jumped ${jump.toFixed(1)} m`);
    if (!free()) bad.push(`${name} in a wall at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`);
    if (veil) T.magic++; else if (home) T.self++;
    if (most > 3 && !home && !veil && process.env.WHY) console.log(`     ${name}: ${most.toFixed(0)} m out, now ${W.past(P.x, P.z)[0].toFixed(0)} at ${P.x.toFixed(0)}, ${P.z.toFixed(0)}`);
    if (!flying && W.past(P.x, P.z)[0] > 0) { s.tap('KeyR'); if (!W.inPlay(P.x, P.z) && !(W.surface(P.x, P.z).water)) bad.push(`${name}: R leaves them out at ${P.x.toFixed(0)}, ${P.z.toFixed(0)}`); }
  }
  console.log(Object.entries(tally).map(([k, v]) => `     ${k}: ${v.n} tries, ${v.self} came round, ${v.magic} walked back, at most ${v.far.toFixed(0)} m out`).join('\n'));
  t.ok(!bad.length, `${N} times over the line, everybody gets home${bad.length ? `: ${bad.length} not. ${bad.slice(0, 12).join('; ')}` : ''}`);
}
t.done();
