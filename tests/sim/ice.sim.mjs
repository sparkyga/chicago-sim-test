// The frozen harbor and North Pond: when the ice is there, that it carries, and that nobody is shut in when it forms or falls in when it melts.
import { boot, pause, suite } from './boot.mjs';
import { frozen, iceAt, OVER, SHEETS } from '../../src/landmarks/ice';
import { inRing } from '../../src/world/collision';

const t = suite('ice'), WINTER = '2026-12-23T18:00:00-06:00', SUMMER = '2026-07-04T12:00:00-05:00', s = await boot({ radius: 260, time: WINTER, save: { hoods: ['The lakefront', 'Lake Michigan', 'Lincoln Park'] } }), { game: g, player: P, world: W, garage: G } = s;
const [harbor, pond] = SHEETS, on = (q = harbor) => inRing(q.ring, P.x, P.z), day = (d) => { s.conditions.time = new Date(d); s.run(1.2); }, up = () => W.floor(P.x, P.z, P.y + 0.3), dry = () => !P.swimming && !W.surface(P.x, P.z).water;
/** A point `d` metres outside the edge of a sheet, off the middle of side i. */
const beside = (q, i, d) => { const R = q.ring, n = R.length / 2, j = (i + 1) % n, [ax, az, bx, bz] = [R[i * 2], R[i * 2 + 1], R[j * 2], R[j * 2 + 1]], l = Math.hypot(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2; for (const k of [1, -1]) { const p = [x + ((bz - az) / l) * d * k, z - ((bx - ax) / l) * d * k]; if (!inRing(R, ...p)) return [...p, x, z]; } };

const rows = [['2026-12-14T23:30', 0], ['2026-12-15T00:30', 1], ['2027-01-20T12:00', 1], ['2027-03-05T23:30', 1], ['2027-03-06T00:30', 0], ['2026-07-01T12:00', 0]];
t.ok(rows.every(([d, w]) => frozen(new Date(`${d}:00-06:00`)) === !!w), 'the ice is there from December 15 to March 5, Chicago time');

// ------------------------------------------------------------- does it carry --
for (const [q, x, z, want] of [[harbor, 1306, -1074, OVER], [pond, 1060, -930, 0]]) {
  await s.put(x, z, 0); s.run(1);
  const y = iceAt(x, z), w = W.surface(x, z).y; let deep = 0, far = 0;
  for (let k = 0; k < 8; k++) { await s.put(x, z, k * 0.785); s.hold('KeyW', 1.6, () => { if (on(q)) deep = Math.max(deep, Math.abs(P.y - y)); }); far = Math.max(far, Math.hypot(P.x - x, P.z - z)); }
  t.ok(Math.abs(y - w - OVER) < 0.001 && (!want || Math.abs(y - want) < 0.001) && deep < 0.02 && far > 4 && P.grounded, `${q.id}: one walks ${far.toFixed(0)} m in all directions, ${((y - w) * 100).toFixed(0)} cm over the water, at y ${y.toFixed(2)}`);
}
{ // swimming at it from every side
  const n = harbor.ring.length / 2, bad = []; let tries = 0;
  for (let i = 0; i < n; i++) {
    const [x, z, u, v] = beside(harbor, i, 2.6);
    if (!W.surface(x, z).water || W.floor(x, z, 1e4).kind !== 'water' || W.collision.blocked(x, z, -1, 1.5)) continue; // the wall and the docks
    await s.put(x, z, Math.atan2(x - u, z - v)); P.y = -1.3; s.run(0.3); tries++;
    s.hold('KeyW', 2.5, () => P.grounded && on());
    if (!on() || Math.abs(P.y - OVER) > 0.05 || P.swimming) bad.push(`side ${i}: ${P.x.toFixed(1)}, ${P.z.toFixed(1)} at ${P.y.toFixed(2)}`);
  }
  t.ok(tries > 15 && !bad.length, `a swimmer gets up onto it from every side (${tries} tried)${bad.length ? `, but not ${bad.join('; ')}` : ''}`);
}
{ // ramming it
  const bad = []; let hits = 0;
  for (const id of ['boat', 'jetski']) for (const [x, z] of [[1366, -1098], [1362, -1105]]) {
    s.store.data.xp = 20000; await s.put(x, z, 0); P.y = -1.2; s.run(0.2); G.summon(id); s.run(0.5);
    if (!G.riding) { bad.push(`no ${id}`); continue; }
    const v = G.current; v.place(v.x, v.y, v.z, Math.atan2(v.x - 1330, v.z + 1087)); P.yaw = v.yaw;
    s.hold(['KeyW', 'ShiftLeft'], 6, () => { if (inRing(harbor.ring, v.x, v.z)) bad.push(`${id} is on the ice`); }); hits++;
    s.hold('KeyS', 2); const x0 = v.x, z0 = v.z; s.hold('KeyS', 3); if (Math.hypot(v.x - x0, v.z - z0) < 2) bad.push(`${id} does not get away from it (${Math.hypot(v.x - x0, v.z - z0).toFixed(1)} m)`); // two seconds to stop sliding along the edge
    G.forget();
  }
  t.ok(hits === 4 && !bad.length, `boats at full speed stop at its edge and get away again${bad.length ? `, but ${[...new Set(bad)].join('; ')}` : ''}`);
}

// --------------------------------------------------------- when it forms and melts --
await s.put(1306, -1074, 0); s.run(1); day(SUMMER);
t.ok(!on() && dry() && Math.abs(P.y - up().y) < 0.05 && iceAt(1306, -1074) === null && W.floor(1306, -1074, 9).kind === 'water' && s.said.some((q) => /ice has gone/.test(q)), `it melts under one's feet: on shore at ${P.x.toFixed(0)}, ${P.z.toFixed(0)}`);
await s.go(1306, -1074); s.run(1); t.ok(iceAt(1306, -1074) === null && (G.riding || P.swimming || dry()), `a jump there in July ends ${G.riding ? 'in a boat' : P.swimming ? 'in the water' : 'on the shore'}`); G.forget();
await s.put(1306, -1074, 0); P.y = -1.3; s.run(0.5); const swam = P.swimming; day(WINTER); t.ok(swam && on() && P.grounded && Math.abs(P.y - OVER) < 0.02, 'a swimmer stands on top when it forms');
await s.go(1306, -1074); s.run(1); t.ok(!P.swimming && (on() ? Math.abs(P.y - OVER) < 0.05 : dry()), `a jump there in winter ends ${on() ? 'on the ice' : 'on the shore beside it'}`);
{ // vehicles
  await s.put(1300, -1072, 0); s.run(0.5); G.summon('bike'); s.run(0.6); s.hold('KeyW', 0.5); const rode = G.riding && on(); day(SUMMER);
  t.ok(rode && !on() && !G.current?.sunk && Math.abs(P.y - W.floor(P.x, P.z, P.y + 0.6).y) < 0.3 && !W.surface(P.x, P.z).water, `a bike on it is back on shore when it melts (${P.x.toFixed(0)}, ${P.z.toFixed(0)})`); G.forget();
  for (const parked of [false, true]) {
    await s.put(1306, -1074, 0); P.y = -1.2; s.run(0.3); G.summon('boat'); s.run(0.6); const v = G.current, inside = inRing(harbor.ring, v.x, v.z); if (parked) { s.tap('KeyE'); s.run(0.2); }
    day(WINTER); const c = G.current, out = !c || (!inRing(harbor.ring, c.x, c.z) && c.fits(c.x, c.z, c.yaw) !== null), x0 = c?.x, z0 = c?.z; if (!parked && c) { P.yaw = c.yaw; s.hold('KeyW', 3); s.hold('KeyS', 4); }
    t.ok(inside && out && (parked || !c || (G.riding && Math.hypot(c.x - x0, c.z - z0) + Math.hypot(c.vx, c.vz) > 0.5)), `a ${parked ? 'parked ' : ''}boat in the slip is ${c ? 'out in open water' : 'put away'} when it forms`); G.forget(); day(SUMMER);
  }
  // Found by a tester: it lay with its bow against the ice and full throttle did nothing.
  const slow = [], ran = [], had = s.store.data.xp; s.store.data.xp = 30000;
  for (const [x, z, yaw] of [[1306, -1074, 0], [1306, -1074, 1.57], [1300, -1068, 3.1], [1325, -1080, -1.9], [1334, -1082, 0.6]]) for (const id of ['boat', 'jetski']) {
    await s.put(x, z, yaw); P.y = -1.2; s.run(0.3); G.summon(id); s.run(0.6); if (!G.current || !inRing(harbor.ring, G.current.x, G.current.z)) { G.forget(); continue; }
    day(WINTER); const c = G.current; if (!c || !G.riding) { slow.push(`${id} at ${x}, ${z} was taken away`); G.forget(); day(SUMMER); continue; }
    P.yaw = c.yaw; const x0 = c.x, z0 = c.z; s.hold('KeyW', 3); const d = Math.hypot(c.x - x0, c.z - z0); ran.push(d); if (d < 6) slow.push(`${id} at ${x}, ${z}: ${d.toFixed(1)} m`); G.forget(); day(SUMMER);
  }
  s.store.data.xp = had; t.ok(ran.length > 5 && !slow.length, `and full throttle takes it away from there, ${Math.min(...ran).toFixed(0)} to ${Math.max(...ran).toFixed(0)} m in 3 s (${ran.length} tried)${slow.length ? `, but ${slow.join('; ')}` : ''}`);
  day(WINTER);
}
{ // far away nothing happens to anybody
  await s.put(-1700, 1047, 0); const x = P.x, z = P.z; day(SUMMER); day(WINTER); day(SUMMER); t.ok(P.x === x && P.z === z, 'who is elsewhere does not notice'); day(WINTER); await s.put(1306, -1074); s.run(1); t.ok(iceAt(1306, -1074) === OVER && iceAt(1060, -930) !== undefined, 'and it is there when one comes back');
}
t.done();
