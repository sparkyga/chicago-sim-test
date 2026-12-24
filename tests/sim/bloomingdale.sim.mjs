// The 606: every way up can be walked and ridden, the path leads from Western Avenue to Walsh Park and back, its railings hold
// whoever runs against them, and the streets run level and with headroom under its bridges.
import { boot, dice, suite } from './boot.mjs';
import { CROSSINGS, EAST, midZ, northZ, pathY, sideAt, southZ } from '../../src/landmarks/exteriors/bloomingdale/line';
import { TRAIL } from '../../src/landmarks/jobs/trail';
import { ARRIVALS, lie } from '../../src/landmarks/exteriors/bloomingdale/ways';

const t = suite('bloomingdale'), s = await boot({ radius: 330 }), { player: P, world: W, garage, input } = s, rnd = dice(606);
/** Walk or ride along points, turning toward the next one. Points may have a height, which has to be right to a metre: who rides under the path has not
 *  come along it. Gives where it ended when it did not get through. */
async function way(pts, { ride = null, near = 1.1, max = 60 } = {}) {
  const [a, b] = pts; await s.put(a[0], a[1], Math.atan2(a[0] - b[0], a[1] - b[1]), a[2]);
  if (ride) { garage.summon(ride); s.run(0.3); }
  let i = 1, time = 0, best = 1e9, stuck = 0;
  while (i < pts.length && time < max) {
    const [x, z] = pts[i], d = Math.hypot(P.x - x, P.z - z), want = Math.atan2(P.x - x, P.z - z);
    if (d < near + (ride ? 1.6 : 0)) { if (Math.abs(P.y - (pts[i][2] ?? P.y)) > 1) break; i++; best = 1e9; stuck = 0; continue; }
    if (d < best - 0.05) { best = d; stuck = 0; } else if ((stuck += 1 / 20) > 3) break;
    if (ride && garage.riding) { let e = want - garage.current.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); const v = Math.hypot(P.vx, P.vz); input.set('KeyA', e > 0.05); input.set('KeyD', e < -0.05); input.set('KeyW', v < (Math.abs(e) > 0.35 ? 1.8 : d < 9 ? 3.2 : 8)); input.set('KeyS', v > (Math.abs(e) > 0.35 ? 3 : d < 9 ? 4.2 : 10)); } else { P.yaw = want; input.set('KeyW', true); }
    s.run(1 / 20, null, 1 / 40); time += 1 / 20;
  }
  for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) input.set(k, false);
  const done = i >= pts.length; if (ride) garage.leave?.(true);
  return done ? null : `${P.x.toFixed(1)}, ${P.z.toFixed(1)} at ${P.y.toFixed(1)}`;
}

const UP = {
  'Western Avenue': [[-3084, 669.3], [-3079, 669.2], [-3060, 669], [-3024.5, 668.7], [-3021, 669], [-3018, 672.4], [-3010, 673.8]],
  'Milwaukee Avenue, west': [[-2758.5, 660.2], [-2763.5, 661.4], [-2788, 662], [-2815, 663.9], [-2831.5, 665], [-2835, 667.6], [-2842, 669.5]],
  'the loops at Milwaukee Avenue': [[-2738, 624], [-2731.8, 624.5], [-2728.8, 627.5], [-2727.6, 634.9], [-2732.2, 643.5], [-2734.7, 648.4], [-2730.2, 650.3], [-2722.2, 639.8], [-2719.4, 639.4], [-2718.4, 643.9], [-2724.1, 653.8], [-2721.7, 655.8], [-2713.2, 650.2], [-2710.6, 651.5], [-2708.4, 660]],
  'the stairs at Milwaukee Avenue': [[-2735.5, 631.4], [-2733.4, 632.3], [-2728.2, 634.6], [-2722.6, 639.2], [-2718.1, 644.2], [-2713.3, 649.3], [-2710, 652.4], [-2708.4, 660]],
  'the stairs at Leavitt Street': [[-2704.9, 677.4], [-2705.2, 674.9], [-2706.2, 668.3], [-2706.8, 665.2]],
  'Damen Avenue, west': [[-2295.4, 627], [-2320, 627.8], [-2350, 628.8], [-2354.2, 631], [-2356, 634]],
  'Damen Avenue, east': [[-2275, 592.4], [-2272, 597], [-2268, 608], [-2268.2, 620], [-2269, 631], [-2263, 644], [-2256, 648], [-2242, 650], [-2238.6, 654.6]],
  'Wood Street': [[-1873.4, 639.3], [-1870, 639.3], [-1848, 639.1], [-1819, 638.2], [-1815.6, 640.2], [-1810, 643.6]],
  'Walsh Park': [[-1533, 590.6], [-1524, 594], [-1512, 598.2], [-1505.6, 605], [-1503.7, 616], [-1506, 625], [-1515.9, 631.9], [-1530, 633.9]],
};
for (const [name, pts] of Object.entries(UP)) for (const ride of [null, ...(/stairs/.test(name) ? [] : ['bike'])]) {
  const at = await way(pts, { ride }), e = pts[pts.length - 1], on = at === null && Math.abs(P.y - pathY(e[0])) < 0.5;
  t.ok(on, `${ride ?? 'on foot'}: up at ${name}${on ? '' : `, but it ends at ${at ?? `height ${P.y.toFixed(1)} of ${pathY(e[0]).toFixed(1)}`}`}`);
}
// Nobody falls between a ramp and the wall it runs along.
for (const [name, x0, x1, y0] of [['Western Avenue', -3078, -3025, 5.7], ['Milwaukee Avenue', -2766, -2830, 5.9], ['Wood Street', -1869, -1820, 4.7]]) {
  await s.put((x0 + x1) / 2, midZ((x0 + x1) / 2), 0); const holes = [], step = x1 > x0 ? 2 : -2;
  for (let x = x0, y = y0 + 0.4; step > 0 ? x <= x1 : x >= x1; x += step) { const edge = northZ(x), at = W.floor(x, edge - 1.4, y + 0.6).y; y = at; for (let d = 0.05; d < 2.5; d += 0.15) if (Math.abs(W.floor(x, edge - d, at + 0.6).y - at) > 0.1) { holes.push(`${x}, ${(edge - d).toFixed(1)}`); break; } }
  t.ok(!holes.length, `${name}: the ramp has no gaps${holes.length ? `, but one at ${holes.slice(0, 3).join('; ')}` : ''}`);
}
// Where they come through the planted edge, paths and stairs lie on top. Bed and slope once ran on over them, and one climbed the grass instead of the steps.
{ const k = { ground: (x, z) => W.surface(x, z).y, g: { world: W } }, under = []; let n = 0;
  for (const [name, v] of Object.entries(ARRIVALS)) {
    const [a, b] = v.room, e = v.pts.at(-1); await s.put(e[0], e[1]); const { L, flat } = v.stairs ? { L: v.pts, flat: [k.ground(...v.pts[0]), v.o().to] } : lie(k, v.pts, v.w, v.o());
    for (let i = 0; i + 1 < L.length; i++) { const [p, q] = [L[i], L[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.ceil(l / 0.4); for (let j = 0; j < m; j++) for (const o of [-0.35, 0, 0.35]) {
      const x = p[0] + ((q[0] - p[0]) * j) / m - ((q[1] - p[1]) / l) * o * v.w, z = p[1] + ((q[1] - p[1]) * j) / m + ((q[0] - p[0]) / l) * o * v.w; if (x < a || x > b) continue;
      const h = flat[i] + ((flat[i + 1] - flat[i]) * j) / m, over = W.floor(x, z, h + 1).y - h; n++; if (over > (v.stairs ? 0.2 : 0.07)) under.push(`${name} ${(over * 100).toFixed(0)} cm at ${x.toFixed(1)}, ${z.toFixed(1)}`); } }
  }
  t.ok(n > 150 && !under.length, `nothing lies over the ${Object.keys(ARRIVALS).length} paths and stairs where they reach the trail (${n} places)${under.length ? `, but ${under.length}: ${under.slice(0, 5).join('; ')}` : ''}`); }
// All the way, both directions, in pieces so that the map can keep up.
for (const back of [false, true]) {
  const line = []; for (let x = -3100; x < EAST; x += 7) line.push([x, midZ(x), pathY(x)]); line.push(...TRAIL.p.slice(-5).map(([x, z]) => [x, z])); if (back) line.reverse();
  let bad = null; for (let i = 0; i + 1 < line.length && !bad; i += 24) { const y = back && !i ? 5 : pathY(Math.min(EAST, line[i][0])), leg = line.slice(i, i + 26); await s.put(leg.at(-1)[0], leg.at(-1)[1]); /* the next piece of the map has to be in before the bike gets there */ bad = await way([[leg[0][0], leg[0][1], i || !back ? y + 0.5 : 6], ...leg.slice(1)], { ride: 'bike', max: 90 }); }
  t.ok(!bad, `a bike gets ${back ? 'from Walsh Park to Western Avenue' : 'from Western Avenue to Walsh Park'}${bad ? `, but stops at ${bad}` : ''}`);
}
// Railings.
const off = [], low = []; let tried = 0;
for (let n = 0; n < 60; n++) {
  const x = -3105 + rnd() * (EAST + 3105), side = rnd() < 0.5 ? -1 : 1, kind = sideAt(side, x).kind; if (kind === 'open' || kind === 'gate') continue;
  tried++; await s.put(x, midZ(x), side < 0 ? 0 : Math.PI, pathY(x) + 0.5); if (Math.abs(P.y - pathY(x)) > 0.3) low.push(`${x.toFixed(0)}: ${P.y.toFixed(1)}`);
  s.hold(['KeyW', 'ShiftLeft'], 2.4); const edge = side < 0 ? northZ(P.x) : southZ(P.x); if (side * (P.z - edge) > 0.3 || P.y < pathY(P.x) - 0.6) off.push(`${x.toFixed(0)} ${side < 0 ? 'north' : 'south'}`);
}
t.ok(!off.length, `${tried} runs against the railings stay up there${off.length ? `, except ${off.join('; ')}` : ''}`);
t.ok(!low.length, `the path carries everywhere${low.length ? `, except ${low.slice(0, 5).join('; ')}` : ''}`);
// The streets below, without the cars that are parked there: they are solid. Far away for a moment, so that the map there loads anew.
W.clearing([[-3300, 540], [-1480, 540], [-1480, 730], [-3300, 730]], { trees: false, furniture: false }); await s.put(1500, -2000, 0); s.run(0.5);
for (const c of CROSSINGS) {
  if (!c.name || c.name === 'Artesian') continue;
  const m = (c.curb[0] + c.curb[1]) / 2; await s.put(m, midZ(m) + 30, 0); let head = 99, bump = 0, wall = [];
  // Cars may be parked at the curbs.
  for (let z = northZ(m) - 9; z <= southZ(m) + 9; z += 1) { const dx = (z - midZ(m)) * c.drift, a = c.curb[0] + dx + 1.2, b = c.curb[1] + dx - 1.2; let last = null; for (let x = a; x <= b; x += 1) { const y = W.surface(x, z).y; if (last !== null) bump = Math.max(bump, Math.abs(y - last)); last = y; if (z > northZ(m) && z < southZ(m)) head = Math.min(head, W.ceiling(x, z, y + 1) - y); if (Math.abs(x - (a + b) / 2) < 1.6 && W.collision.blocked(x, z, y + 0.3, y + 3)) wall.push(`${x.toFixed(0)},${z.toFixed(0)}`); } }
  t.ok(head > 3.2 && head < 6 && bump < 0.3 && !wall.length, `${c.name}: ${head.toFixed(1)} m of headroom, level to ${(bump * 100).toFixed(0)} cm${wall.length ? `, blocked at ${wall.slice(0, 3).join(' ')}` : ''}`);
}
t.done();
