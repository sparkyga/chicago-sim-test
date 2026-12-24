// Lincoln Park and the beaches: what one can walk on, through and over there, step by step with the keys.
import { boot, suite } from './boot.mjs';
import { trailAt } from '../../src/landmarks/exteriors/lakefront';
import { PASSERELLE as B, deck } from '../../src/landmarks/exteriors/passerelle';
import { C } from '../../src/world/classes';

const s = await boot({ radius: 260, settings: { life: 0 } }), { player: P, world: W } = s, t = suite('parks');
/** Walks to points one after another. Gives the way it went, and says where it got stuck. */
const walk = (pts, keys = ['KeyW'], limit = 20) => {
  const way = [];
  for (const [x, z] of pts) {
    let n = 0;
    while (Math.hypot(P.x - x, P.z - z) > 0.35) { s.face(x, z); s.hold(keys, 0.05); way.push([P.x, P.y, P.z]); if ((n += 0.05) > limit) return { bad: ` stuck at ${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)} on the way to ${x.toFixed(1)}, ${z.toFixed(1)}`, way }; }
  }
  return { bad: '', way };
};
/** Greatest drop or rise from one twentieth of a second to the next. */
const jolt = (way) => way.reduce((m, q, i) => (i ? Math.max(m, Math.abs(q[1] - way[i - 1][1])) : 0), 0);

{ // The footbridge over the drive: up the ramp in the park, across, and down the ramp to the beach. Then both stairs.
  const c = Math.cos(B.a), q = Math.sin(B.a), at = (x, z) => [B.x + x * c + z * q, B.z - x * q + z * c];
  await s.put(...at(-31.2, 4), 0);
  const y0 = P.y, up = walk([at(-33, 4), at(-50, 3.95), at(-51.3, 2.6), at(-50, 1.3), at(-33.5, 1.2), at(-31, 0)]), top = P.y;
  t.ok(!up.bad && Math.abs(top - deck(31)) < 0.1 && top - y0 > 2.8 && jolt(up.way) < 0.12, `the ramp in the park goes up ${(top - y0).toFixed(1)} m to the deck, without a jolt${up.bad}`);
  const over = walk([at(0, 0), at(31, 0)]), mid = Math.max(...over.way.map((v) => v[1]));
  t.ok(!over.bad && Math.abs(mid - deck(0)) < 0.05, `the deck climbs to ${mid.toFixed(1)} m over the road${over.bad}`);
  const down = walk([at(33.5, 1.2), at(58, 1.3), at(59.3, 2.6), at(58, 3.95), at(49, 4)]);
  t.ok(!down.bad && Math.abs(P.y - W.surface(P.x, P.z).y) < 0.1 && jolt(down.way) < 0.12, `the ramp at the beach ends on the ground${down.bad}`);
  for (const e of [1, -1]) {
    await s.put(...at(e * 31, 0), 0, 9);
    const a = walk([at(e * 32.6, -0.95), at(e * 35.5, -0.95), at(e * 36.3, -2), at(e * 35.5, -3.05), at(e * 31.6, -3.05)]), low = Math.abs(P.y - W.surface(P.x, P.z).y), b = walk([at(e * 35.5, -3.05), at(e * 36.3, -2), at(e * 35.5, -0.95), at(e * 32.6, -0.95), at(e * 31, 0)]);
    t.ok(!a.bad && !b.bad && low < 0.1 && Math.abs(P.y - deck(31)) < 0.1, `the stairs toward the ${e > 0 ? 'beach' : 'park'} go down to the ground and up again${a.bad}${b.bad}`);
  }
  // Nobody gets over or through the railings, at a run and with a jump.
  const out = [], flight = () => { const dx = P.x - B.x, dz = P.z - B.z, u = Math.abs(dx * c - dz * q), v = dx * q + dz * c; return u > 31 && u < 36 && v > -4 && v < -2; }; // somebody may jump down the steps
  for (const [x, z, y] of [[0, 0, 10], [-22, 0, 10], [22, 0, 10], [-32, 0, 8], [-40, 1.3, 7], [-51, 2.6, 6], [45, 1.3, 7], [59, 2.6, 5.5], [36.2, -2, 6], [-36.2, -2, 6]]) for (let i = 0; i < 10; i++) {
    await s.put(...at(x, z), 0, y); const h = P.y; P.yaw = (i / 10) * 6.283; 
    if (s.hold(['KeyW', 'ShiftLeft', ...(i % 2 ? ['Space'] : [])], 1.3, () => P.vy < -5.5 && P.y < h - 1 && !flight())) out.push(`${x},${z} at ${((i / 10) * 360).toFixed(0)} degrees`);
  }
  t.ok(!out.length, `the railings hold${out.length ? `, not at ${out.slice(0, 4).join('; ')}` : ''}`);
  // The trail along the lake passes under the arch.
  await s.put(1881.7, 494, 0); const u = walk([[1882.1, 504.2], [1887.4, 516.6], [1893, 526]]);
  t.ok(!u.bad && P.y < 5, `the trail passes under the arch${u.bad}`);
}
{ // The promenade between the beaches: along the trail at a run, then across it, over the curb to the water and back.
  await s.put(...trailAt(1035), 0);
  const Z = Array.from({ length: 23 }, (_, i) => 1050 + i * 40), a = walk(Z.map((z) => trailAt(z, z % 80 ? -0.4 : 3.3)), ['KeyW', 'ShiftLeft'], 25);
  t.ok(!a.bad && jolt(a.way) < 0.3, `the trail runs from the pavilion to Oak Street without a bump${a.bad}`);
  const bad = [], curb = [];
  for (const z of [1080, 1200, 1330, 1470, 1610, 1740]) {
    await s.put(...trailAt(z, -1), 0); const y = P.y, out = walk([trailAt(z, 4), trailAt(z, 8), trailAt(z, 14)], ['KeyW'], 9), low = P.y, back = walk([trailAt(z, 8), trailAt(z, 4), trailAt(z, -1)], ['KeyW'], 9);
    if (out.bad || back.bad) bad.push(out.bad + back.bad); curb.push(jolt(out.way)); if (y - low < 0.2 || W.classAt(...trailAt(z, 9)) !== C.PAVED) bad.push(`flat at ${z}`);
  }
  t.ok(!bad.length, `one steps off the curb and back up, ${Math.min(...curb).toFixed(2)} to ${Math.max(...curb).toFixed(2)} m${bad.join(';')}`);
  // Whoever falls in climbs out again.
  const wet = [];
  for (const z of [1120, 1300, 1500, 1700]) { let o = 12; while (W.classAt(...trailAt(z, o)) !== C.LAKE) o++; await s.put(...trailAt(z, o + 6), 0); const r = walk([trailAt(z, 12)], ['KeyW'], 25); if (r.bad) wet.push(r.bad); }
  t.ok(!wet.length, `and out of the lake again${wet.join(';')}`);
}
t.done();
