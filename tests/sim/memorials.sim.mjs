// The houses and monuments round the South Pond, and the lily pool: what one can walk through, climb out of and stand on there.
import { boot, suite } from './boot.mjs';
import { COUNCIL, PAVILION, TURN } from '../../src/landmarks/exteriors/ahead';
import { POND } from '../../src/landmarks/exteriors/lilypool';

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
    const r = walk(to);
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

{ // The lily pool. Its terrace is one floor from the path to the water, high enough under the beams, and the way out for swimmers.
  const c = Math.cos(TURN), q = Math.sin(TURN), at = (x, z) => [PAVILION[0] + x * c + z * q, PAVILION[1] - x * q + z * c], swim = async (from, to, limit = 16) => { await s.put(...from, 0); s.run(1); const wet = P.y; let n = 0; while (P.y < 3.4 && (n += 0.1) < limit) { s.face(...to); s.hold(['KeyW', 'Space'], 0.1); } return [wet, P.y]; };
  await s.go(...at(-4, 0)); await s.put(...at(-4, 0.9), 0);
  const r = walk([at(-1.5, 1.6), at(0.2, 1), at(3.9, 0.4), at(3.9, -6), at(4, 4.6)]);
  t.ok(!r.bad && Math.abs(P.y - 3.72) < 0.08, `one walks from the path over the terrace to the water's edge${r.bad}`);
  const u = walk([at(4.1, 0.2), at(1.2, 0.4), at(0.4, 3.9), at(0.2, 5.3)]), floor = P.y; s.tap('Space'); let top = 0; s.run(0.8, () => { top = Math.max(top, P.y - floor); }); await s.put(...at(0.2, 5.3), 0, 12); s.run(2); const roof = P.y - floor;
  t.ok(!u.bad && floor > 4 && roof > 2.6 && top > 0.3, `and stands under the beams of the shelter, its roof ${roof.toFixed(1)} m up, with room to jump (${top.toFixed(1)})${u.bad}`);
  const [wet, dry] = await swim(at(7, 1), at(2.6, -1)); t.ok(wet < 2.6 && dry > 3.4, `who falls into the pool climbs out at the terrace (${wet.toFixed(1)} to ${dry.toFixed(1)})`);
  // And at every stretch of the bank, ledges or reeds.
  const stuck = []; for (let i = 0; i < POND.length; i += 2) { const a = POND[i], b = POND[(i + 1) % POND.length], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, l = Math.hypot(x - 1326, z + 548) || 1, m = [1331.5, z < -545 ? -575 : -518], d = Math.hypot(m[0] - x, m[1] - z), from = [x + ((m[0] - x) / d) * 3, z + ((m[1] - z) / d) * 3], to = [x - ((m[0] - x) / d) * 3, z - ((m[1] - z) / d) * 3]; if (W.classAt(...from) !== 29) continue; const e = await swim(from, to, 12); if (e[1] < 3.4) stuck.push(`${x.toFixed(0)}, ${z.toFixed(0)}`); }
  t.ok(!stuck.length, `one gets out of the pool all round it${stuck.length ? ', but not at ' + stuck.join(' and ') : ''}`);
  // Into the round bench through its gap, over two steps.
  await s.go(1342.3, -556); await s.put(1342.3, -556, 0); const k = walk([[COUNCIL[0] - 1.6, COUNCIL[1]], [COUNCIL[0] - 0.4, COUNCIL[1] - 2.2]]); t.ok(!k.bad && Math.hypot(P.x - COUNCIL[0], P.z - COUNCIL[1]) < 2.6, `two steps lead into the round bench${k.bad}`);
}

{ // The Grant Monument: the footpath runs through under the terrace, stairs lead up to it on both sides, and the hall is open.
  const c = Math.cos(0.308), q = Math.sin(0.308), at = (x, z) => [1593.3 + x * c + z * q, 271.4 - x * q + z * c];
  await s.go(...at(-22, 0)); await s.put(...at(-22, 0), 0);
  const r = walk([at(-17, 0.3), at(-8, -0.6), at(0, 0.4), at(6, 0)]), hi = Math.max(...r.way.map((v) => v[1]));
  t.ok(!r.bad && hi < 4.7, `one walks under the Grant Monument from the pond to the drive, never higher than ${hi.toFixed(1)} m${r.bad}`);
  await s.put(...at(-8, 1.2), 0); const y0 = P.y; let top = 0; s.tap('Space'); s.run(1, () => { top = Math.max(top, P.y - y0); }); t.ok(y0 < 4.3 && top > 0.8, `the passage is high enough to jump in (${top.toFixed(1)} m)`);
  for (const e of [1, -1]) { await s.put(...at(1.2, e * 5.9 + e * 0.1), 0); const low = P.y, u = walk([at(1.2, e * 11), at(1.1, e * 17), at(-4, e * 17.2), at(-7.4, e * 10.8)], ['KeyW'], 12); t.ok(!u.bad && low < 5 && Math.abs(P.y - 8.95) < 0.12, `the ${e > 0 ? 'south' : 'north'} stairs go up to the terrace, ${(P.y - low).toFixed(1)} m${u.bad}`); }
  await s.put(...at(-9, 3.05), 0, 9.3); s.run(0.5); const h = walk([at(-3.4, 3.05), at(-3.2, 0), at(-3.2, -5.6), at(-9.4, -6.1)]); t.ok(!h.bad && Math.abs(P.y - 8.95) < 0.12, `and one strolls through the hall of arches${h.bad}`);
}

{ // Moody Church: broad steps go up from the corner to the terrace in front of the doors.
  const c = Math.cos(0.022), q = Math.sin(0.022), on = (r, d) => { const a = (d * Math.PI) / 180, x = Math.cos(a) * r, z = -Math.sin(a) * r; return [1457 + x * c + z * q, 919.2 - x * q + z * c]; };
  await s.go(...on(31, -61)); await s.put(...on(30.5, -65.2), 0); const low = P.y, r = walk([on(24, -65.6), on(23.4, -46), on(23, -30)]);
  t.ok(!r.bad && low < 6.9 && Math.abs(P.y - 7.48) < 0.12, `the steps at Moody Church lead up to its doors (${low.toFixed(1)} to ${P.y.toFixed(1)})${r.bad}`);
}

{ // The Chess Pavilion: from the edge of the water over the paving and up the slate steps, and nothing in between to trip over.
  await s.go(2096, 966); await s.put(2096, 968, 0); const r = walk([[2084.4, 971.4], [2080.4, 971.6], [2076.4, 971.3], [2074.2, 966]]), jump = r.way.reduce((m, v, i) => (i ? Math.max(m, Math.abs(v[1] - r.way[i - 1][1])) : 0), 0), odd = r.way.filter((v) => v[0] > 2082 && ![7, 18, 25].includes(W.classAt(v[0], v[2]))).length;
  t.ok(!r.bad && jump < 0.4 && !odd, `one walks from the lake into the Chess Pavilion on paving and steps${r.bad}${odd ? `, ${odd} times over something else` : ''}`);
}

{ // Lincoln stands on a floor one can walk round on, with the bench at its back. The Couch Tomb stays shut behind its fence.
  await s.go(1638, 832); await s.put(1638, 832, 0); const r = walk([[1638, 826], [1633.6, 821.5], [1633.4, 815.4], [1638, 813.6], [1642.6, 815.6], [1642.4, 822]]); t.ok(!r.bad, `one walks all round the Standing Lincoln${r.bad}`);
  await s.go(1541, 800); let inside = 0; for (const [x, z] of [[1541.2, 794], [1549.6, 785.4], [1541.2, 776.8], [1532.8, 785.4], [1547.6, 792.4]]) { await s.put(x, z, 0); for (let i = 0; i < 40; i++) { s.face(1541.2, 785.4); s.hold(['KeyW', 'ShiftLeft'], 0.1); } if (Math.abs(P.x - 1541.2) < 3.6 && Math.abs(P.z - 785.4) < 4.3) inside++; } t.ok(!inside, `the fence round the Couch Tomb holds${inside ? `, but not in ${inside} places` : ''}`);
}

{ // What each place may weigh: triangles and draw calls.
  const LIMIT = { brauer: [28000, 5], history: [18000, 2], grant: [21000, 2], lincoln: [12500, 3], couch: [10000, 2], chess: [9000, 3], moody: [30000, 2], lilypool: [46000, 5] }, at = { brauer: [1345, 100], history: [1510, 900], grant: [1600, 270], lincoln: [1638, 830], couch: [1541, 800], chess: [2086, 968], moody: [1484, 926], lilypool: [1328, -540] }, over = [];
  for (const [id, [tris, calls]] of Object.entries(LIMIT)) { await s.go(...at[id]); let n = 0, d = 0; const o = s.game.sites.live.get(`ext:${id}`); (o?.root ?? o?.built?.root)?.traverse((m) => { if (!m.isMesh) return; const g = m.geometry; n += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (m.isInstancedMesh ? m.count : 1); d++; }); if (!n || n > tris || d > calls) over.push(`${id} ${Math.round(n)} in ${d}`); }
  t.ok(!over.length, `every place keeps to its weight${over.length ? ': ' + over.join(', ') : ''}`);
}

t.done();
