// Over the edge of the map on the lake and in the air: the current and the wind bring everybody back.
import { boot, dice, suite } from './boot.mjs';
import { clear, rim, trip } from './rim.mjs';
import { byId, Vehicle } from '../../src/game/vehicles';

const t = suite('over-wet'), s = await boot({ save: { xp: 1e6 } }), { game, garage: G, player: P, world: W } = s, rnd = dice(31), { at } = rim(W), bad = [], tally = {};
const note = (how, r) => { const T = (tally[how] ??= { n: 0, self: 0, magic: 0, far: -1e9 }); T.n++; T.far = Math.max(T.far, r.most); if (r.veil) T.magic++; else if (r.home) T.self++; };

// ------------------------------------------------------------ on the lake --
{
  const N = Number(process.env.SPOTS ?? 60), KIND = ['boat', 'swim', 'jetski', 'hover'];
  let n = 0;
  for (let k = 0; n < N && k < N * 5; k++) {
    const [x, z, yaw] = at(rnd(), -9), how = KIND[n % 4], name = `${how} at ${x.toFixed(0)}, ${z.toFixed(0)}`;
    if (!W.surface(x, z).water || W.shore(x, z) < 20) continue;
    n++;
    await s.go(x, z, { yaw }); G.retire(true);
    if (how === 'swim') await s.put(x, z, yaw); else if (how === 'hover') G.take(new Vehicle(byId(how), W), x, 0.2, z, yaw); else G.summon(how);
    P.yaw = yaw; if (G.riding) G.current.yaw = yaw;
    const r = await trip(s, ['KeyW', 'ShiftLeft'], 40);
    note(how, r);
    if (r.most > 62) bad.push(`${name} got ${r.most.toFixed(0)} m out`);
    if (r.jump > 3) bad.push(`${name} jumped ${r.jump.toFixed(1)} m`);
    if (!r.home && !r.veil) { s.run(45); if (W.past(P.x, P.z)[0] > 3 && W.shore(P.x, P.z) > 8) bad.push(`${name} does not drift home, ${W.past(P.x, P.z)[0].toFixed(0)} m out`); } // hands off the keys
  }
  t.ok(!bad.length, `${N} times past the buoys, and the current brings everybody back${bad.length ? `, but ${bad.splice(0).slice(0, 10).join('; ')}` : ''}`);
}
// ------------------------------------------------------------- in the air --
{
  const N = Number(process.env.SPOTS ?? 64), KIND = ['jetpack', 'lcar', 'heli', 'plane'];
  for (let k = 0; k < N; k++) {
    const f = (k + rnd()) / N, how = KIND[k % 4], [x, z, yaw] = at(f, -230), a = yaw + (rnd() - 0.5) * 1.4, name = `${how} at ${x.toFixed(0)}, ${z.toFixed(0)}`;
    await s.go(x, z, { yaw: a }); G.retire(true); G.summon('jetpack');
    if (!G.riding) { bad.push(`no ${name}`); continue; }
    G.current.y = P.y = 150 + rnd() * 60; G.current.grounded = false; if (how !== 'jetpack') G.summon(how);
    if (!G.riding || G.def.id !== how) { bad.push(`no ${name}`); continue; }
    P.yaw = G.current.yaw = a;
    const r = await trip(s, ['KeyW', 'ShiftLeft'], 30), d0 = r.d, turned = Math.cos(P.yaw - yaw);
    s.hold(['KeyW', 'ShiftLeft'], 8);
    note(how, { ...r, home: W.past(P.x, P.z)[0] < d0 || W.past(P.x, P.z)[0] < -20 });
    if (r.most > 60) bad.push(`${name} got ${r.most.toFixed(0)} m out`);
    if (r.jump > 3) bad.push(`${name} jumped ${r.jump.toFixed(1)} m`);
    if (r.most > -120 && turned > 0.5 && r.d > -60) bad.push(`${name} still flies outward at ${r.d.toFixed(0)} m`);
    if (!clear(s)) bad.push(`${name} in a wall`);
  }
  t.ok(!bad.length, `${N} flights at the edge, and the wind turns every one${bad.length ? `, but ${bad.splice(0).slice(0, 10).join('; ')}` : ''}`);
}
console.log(Object.entries(tally).map(([k, v]) => `     ${k}: ${v.n} tries, ${v.self} came round by themselves, ${v.magic} fetched, at most ${v.far.toFixed(0)} m out`).join('\n'));
void game;
t.done();
