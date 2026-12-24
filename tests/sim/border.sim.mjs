// The edge of the map: how much room there is, what holds the player back, and that everyone gets home again.
import { boot, dice, suite } from './boot.mjs';
import { C } from '../../src/world/classes';

const t = suite('border'), s = await boot({ save: { xp: 1e6 } }), { game, garage: G, player: P, world: W } = s, rnd = dice(11);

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
  t.ok(Math.min(...wide) > 1200, `at least ${Math.min(...wide)} m of water off the shore everywhere`);
}
t.done();
