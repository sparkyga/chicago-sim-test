// Over the edge of the map through the streets that stay open, out and home again, by cab, bike and bus. And a bus that somebody has parked behind.
import { boot, pause, suite } from './boot.mjs';
import { trip, visit } from './rim.mjs';

const t = suite('over-gates'), s = await boot({ save: { xp: 1e6 } }), { game, garage: G, player: P, world: W } = s, bad = [], tally = {};
for (let i = 0; i < 400 && !game.border?.openings.some((o) => o.plan); i++) { s.frame(); await pause(10); }
const begin = async (how, x, z, yaw) => { await s.go(x, z, { yaw }); G.retire(true); G.summon(how); if (!G.riding) return false; G.current.yaw = P.yaw = yaw; return true; };
// ------------------------------------------------- every street that is open --
{
  const O = game.border.openings.filter((o) => o.way === 'street' && o.open && o.s1 - o.s0 > 13), n = O.length;
  let through = 0, runs = 0;
  for (let i = 0; i < n; i++) {
    const o = O[i], S = o.side, how = ['cab', 'bike', 'bus'][i % 3], yaw = Math.atan2(-S.nx - S.ux * o.skew, -S.nz - S.uz * o.skew), T = (tally[how] ??= { n: 0, out: 0, self: 0, magic: 0, far: -1e9 }), name = `${how} at ${o.name || `${o.x.toFixed(0)}, ${o.z.toFixed(0)}`}`;
    await visit(s, o);
    // In one of the lanes, wherever they are: tried from the middle outward.
    let r = null;
    for (const u of [3.2, -3.2, 5.4, -5.4, 0.4]) { const k = -o.skew * 13 + u; if (!(await begin(how, o.x - S.nx * 13 + S.ux * k, o.z - S.nz * 13 + S.uz * k, yaw))) continue; runs++; r = await trip(s, ['KeyW'], 42); if (r.most > 20) break; }
    if (!r || r.most < 20) { bad.push(`${name} does not get through`); continue; }
    through++; T.n++; T.out++; T.far = Math.max(T.far, r.most); if (r.veil) T.magic++; else if (r.home) T.self++;
    if (r.most > 91) bad.push(`${name} got ${r.most.toFixed(0)} m out`);
    if (r.jump > 3) bad.push(`${name} jumped ${r.jump.toFixed(1)} m`);
    if (r.most > 50 && !r.home && !r.veil && r.d > r.most - 12) bad.push(`${name} stays out at ${r.d.toFixed(0)} m`);
  }
  t.ok(!bad.length, `out through ${through} of ${n} open streets by cab, bike and bus and home again${bad.length ? `: ${bad.splice(0).slice(0, 10).join('; ')}` : ''}`);
}
// ------------------------------------------------------- a bus that is stuck --
{
  const o = game.border.openings.find((q) => q.name === 'Division St'), S = o.side, yaw = Math.atan2(-S.nx, -S.nz);
  await begin('bus', o.x - S.nx * 13 + S.ux * -3, o.z - S.nz * 13 + S.uz * -3, yaw);
  let wall = null, veil = false, far = 0, time = 0;
  // It frees itself and finds a way round, or it is fetched. Either way it has to be home before anybody loses patience.
  s.hold(['KeyW'], 90, (at) => {
    time = at;
    const d = W.past(P.x, P.z)[0];
    far = Math.max(far, d);
    // Somebody parks behind it.
    if (!wall && d > 34) { const q = (a, b) => [o.x + S.nx * a + S.ux * b, o.z + S.nz * a + S.uz * b], c = [q(12, -9), q(12, 9), q(14, 9), q(14, -9)], xs = c.map((p) => p[0]), zs = c.map((p) => p[1]), y = W.surface(o.x, o.z).y; wall = { prisms: [{ minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs), z0: y - 1, z1: y + 3, rings: [new Float32Array(c.flat())], style: -1 }], segs: [], posts: [] }; W.collision.add(wall); }
    if (far > 50 && W.inPlay(P.x, P.z)) return true;
    return !game.settled && (veil = true);
  });
  for (let i = 0; i < 4000 && !game.settled; i++) { s.frame(); await pause(); }
  if (wall) W.collision.remove(wall);
  t.ok(far > 50 && W.inPlay(P.x, P.z) && G.riding && G.def.id === 'bus', `a bus with a wall behind it gets home, and is still a bus (${far.toFixed(0)} m out, ${veil ? 'fetched' : 'came round by itself'} after ${time.toFixed(0)} s, ${G.riding ? G.def.id : 'on foot'})`);
}
console.log(Object.entries(tally).map(([k, v]) => `     ${k}: ${v.n} trips, ${v.self} came round by themselves, ${v.magic} were fetched, at most ${v.far.toFixed(0)} m out`).join('\n'));
t.done();
