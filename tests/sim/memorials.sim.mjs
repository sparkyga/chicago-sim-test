// The houses and monuments round the South Pond, and the lily pool: what one can walk through, climb out of and stand on there.
import { boot, suite } from './boot.mjs';

const s = await boot({ radius: 260, settings: { life: 0 } }), { player: P, world: W } = s, t = suite('memorials');
/** Walks to points one after another. Gives the way it went, and says where it got stuck. */
const walk = (pts, keys = ['KeyW'], limit = 14) => {
  const way = [];
  for (const [x, z] of pts) {
    let n = 0;
    while (Math.hypot(P.x - x, P.z - z) > 0.4) { s.face(x, z); s.hold(keys, 0.05); way.push([P.x, P.y, P.z]); if ((n += 0.05) > limit) return { bad: ` stuck at ${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)}`, way }; }
  }
  return { bad: '', way };
};

{ // Café Brauer: both arms are open below, and the paths of the park lead through to the terrace.
  for (const [side, from, ...to] of [['south', [1324.5, 118.6], [1333.6, 117.4], [1346.5, 115.2]], ['north', [1335.2, 73.6], [1341.6, 79.4], [1349.8, 88.2]]]) {
    await s.go(...from); await s.put(...from, 0);
    const r = walk(to), mid = to[0], over = W.surface(mid[0], mid[1], 12).y;
    t.ok(!r.bad && Math.max(...r.way.map((v) => v[1])) < 5.8, `one walks under the ${side} arm of Café Brauer to the terrace${r.bad}`);
  }
  // Upstairs: the floor of the gallery runs from the pavilion to the door of the hall.
  for (const [side, a, b] of [['south', [1338, 126], [1333.2, 114.4]], ['north', [1349, 75], [1339.6, 82.2]]]) {
    await s.put(...a, 0, 8.9); s.run(0.6); const y0 = P.y, r = walk([side === 'south' ? [1333.6, 120.4] : [1342.6, 77.6], b], ['KeyW'], 9);
    t.ok(!r.bad && Math.abs(y0 - 8.5) < 0.25 && r.way.every((v) => Math.abs(v[1] - y0) < 0.1), `the gallery on the ${side} is one level floor, ${(y0 - W.surface(P.x, P.z, 6).y).toFixed(1)} m over the ground (${Math.min(...r.way.map((v) => v[1])).toFixed(2)} to ${Math.max(...r.way.map((v) => v[1])).toFixed(2)}, start ${y0.toFixed(2)})${r.bad}`);
  }
  // Out of the water at the landing of the swans.
  await s.go(1372, 86); await s.put(1373.2, 83.2, 0); s.run(1);
  const wet = P.y; s.face(1366.6, 77.2); let n = 0; while (P.y < 3.6 && (n += 0.1) < 14) { s.face(1366.6, 77.2); s.hold(['KeyW', 'Space'], 0.1); }
  t.ok(wet < 3.2 && P.y > 3.6, `one swims to the landing of the boats and gets out onto the terrace (${wet.toFixed(1)} to ${P.y.toFixed(1)})`);
}

t.done();
