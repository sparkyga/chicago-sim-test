// Small places of the west side: nobody gets stuck in a fountain, the pool has two ways in and a fence that holds, and the stairs on
// the far side of Western Avenue lead up to the platform and down again.
import { boot, suite } from './boot.mjs';

const t = suite('westside'), s = await boot({ radius: 260 }), { player: P, world: W, game, input } = s;
/** Walk along points at the height one is at. Null when it got through, or where it stopped. */
async function walk(pts, y) {
  const [a, b] = pts; await s.put(a[0], a[1], Math.atan2(a[0] - b[0], a[1] - b[1]), y);
  let i = 1, best = 1e9, stuck = 0;
  for (let time = 0; i < pts.length && time < 60 && stuck < 3; time += 0.05) {
    const [x, z] = pts[i], d = Math.hypot(P.x - x, P.z - z); if (d < 0.7) { i++; best = 1e9; stuck = 0; continue; }
    if (d < best - 0.05) { best = d; stuck = 0; } else stuck += 0.05;
    P.yaw = Math.atan2(P.x - x, P.z - z); input.set('KeyW', true); s.run(0.05, null, 1 / 40);
  }
  input.set('KeyW', false); return i >= pts.length ? null : `${P.x.toFixed(1)}, ${P.z.toFixed(1)} at ${P.y.toFixed(1)}`;
}

for (const [name, x, z, inside, outside] of [['Wicker Park', -2217.6, 1366.2, 3, 6.2], ['the Polish Triangle', -1425.2, 1824.5, 1.6, 3.2]]) {
  const bad = [];
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.2, X = x + Math.cos(a) * inside, Z = z + Math.sin(a) * inside; await s.put(X, Z, Math.atan2(-Math.cos(a), -Math.sin(a)));
    s.hold(['KeyW', 'Space'], 4); if (Math.hypot(P.x - x, P.z - z) < outside) bad.push(`${i}: ${Math.hypot(P.x - x, P.z - z).toFixed(1)} m`);
  }
  t.ok(!bad.length, `the fountain at ${name}: whoever got in gets out again${bad.length ? `, except ${bad.join('; ')}` : ''}`);
}

const ways = { 'from the west': [[-2946, -204], [-2941.5, -204], [-2937, -204.5], [-2930, -210]], 'from the east': [[-2881, -204.2], [-2886, -204.2], [-2890, -205.5], [-2895, -210]] };
for (const [name, p] of Object.entries(ways)) { const at = await walk(p); t.ok(!at, `the pool at Holstein Park is open ${name}${at ? `, but one stops at ${at}` : ''}`); }
{ const got = []; for (const [x, z, yaw] of [[-2912, -236.5, Math.PI], [-2943.5, -222, -Math.PI / 2], [-2882.5, -222, Math.PI / 2]]) { await s.put(x, z, yaw); s.hold(['KeyW', 'ShiftLeft'], 3); if (P.x > -2940 && P.x < -2886.2 && P.z > -232.7) got.push(`${x}, ${z}`); } t.ok(!got.length, `its fence holds${got.length ? `, but not at ${got.join('; ')}` : ''}`); }

{ const a = await walk([[-1495.9, 689], [-1495.9, 684], [-1496, 679], [-1501, 665], [-1505, 650]]); t.ok(!a, `the dog run in Walsh Park is entered through its gates${a ? `, but one stops at ${a}` : ''}`); }

const st = game.trains.stations.find((q) => q.plan.id === 'western'), G = st.plan.floor, up = [[88.4, 19.5], [86.6, 17.4], [81, 11], [75.8, 5.1], [70, 4.4], [64.5, 4.3], [60, 3.6]].map(([x, z]) => st.world(x, z)), top = st.height(st.plan.plats[0], 60, 3.6);
let at = await walk(up, G + 0.5); t.ok(!at && Math.abs(P.y - top) < 0.4, `up the stairs west of Western Avenue to the platform${at ? `, but one stops at ${at}` : ` (${P.y.toFixed(1)} m)`}`);
at = await walk([...up].reverse(), top + 0.3); t.ok(!at && P.y < G + 1, `and down again${at ? `, but one stops at ${at}` : ''}`);
{ // Nobody runs off its sides.
  const off = []; for (const [x, z, dx, dz] of [[70, 4.4, 0, 1], [70, 4.4, 0, -1], [74.4, 3.6, 0.3, -1]]) { const [X, Z] = st.world(x, z); await s.put(X, Z, st.yaw(dx, dz), top + 0.3); s.hold(['KeyW', 'ShiftLeft'], 2.2); if (P.y < top - 1.5) off.push(`${x}, ${z}`); } t.ok(!off.length, `the railings of the walk to it hold${off.length ? `, except at ${off.join('; ')}` : ''}`);
}
{ // Damen: canopies carry whoever lands on them, and a train has room under the tower.
  const d = game.trains.stations.find((q) => q.plan.id === 'damen'), y = d.height(d.plan.plats[0], 0, 0), miss = []; for (const [i, x] of [[0, 2], [0, 12], [0, 20], [1, 2], [1, 16]]) { const [a, b] = d.span(d.plan.plats[i], x), [X, Z] = d.world(x, (a + b) / 2); await s.put(X, Z, 0, y + 0.3); P.y = y + 9; P.grounded = false; s.run(2.5); if (P.y < y + 2.4) miss.push(`${i} at ${x}: ${(P.y - y).toFixed(1)}`); } t.ok(!miss.length, `Damen: the canopies carry${miss.length ? `, except ${miss.join('; ')}` : ''}`);
  const [X, Z] = d.world(40, -6.5); const room = W.ceiling(X, Z, y + 0.5) - y; t.ok(room > 2.55, `Damen: trains have room under the tower (${Number.isFinite(room) ? `${room.toFixed(2)} m over the platform` : 'nothing there'})`);
}
t.done();
