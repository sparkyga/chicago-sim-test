// Wish you were here: the snowman from the first lawn to its towel, then on random ways with a camera that keeps turning. It never moves while one can see it, and never stands where nobody could.
//   SPOTS=100 node tests/sim/run.mjs snowman     more ways
import { boot, dice, pause, suite } from './boot.mjs';
import { seen } from '../../src/game/seen';
import { stands } from '../../src/landmarks/snowman/follow';
import { C } from '../../src/world/classes';

const t = suite('snowman'), s = await boot({ radius: 160, time: '2026-01-20T14:00:00-06:00', save: { xp: 1e5, door: true, keys: ['beach', 'hamlin', 'walsh'] } }), { game: G, player: P, world: W, input } = s, S = G.snowman, c = s.conditions, cam = s.stage.camera.position, d = dice(Number(process.env.SIM_SEED ?? 7));
Object.assign(c, { snowCover: 0.9, snow: 0.2, cloud: 0.8 });
const counts = s.store.data.counts, dist = () => (S.here ? Math.hypot(S.here.x - P.x, S.here.z - P.z) : 1e9), wrong = [], where = [];
const BAD = new Set([C.STREET, C.HIGHWAY, C.ALLEY, C.PARKING, C.LAKE, C.RIVER, C.POND, C.TIES, C.BUILDING]);
/** Every frame: whatever has changed its place was out of sight before and is out of sight now. */
let way = -1, stage0 = -1, was = null, moves = 0, lastP = [0, 0], quietFor = 0;
const watch = () => {
  if (Math.hypot(P.x - lastP[0], P.z - lastP[1]) > 25 || !G.settled) quietFor = 60; lastP = [P.x, P.z]; // a jump: no picture of before
  if (S.stage !== stage0) { stage0 = S.stage; if (stage0 === 2) quietFor = 1; } // the second one becomes the only one, where it stands
  const h = S.here && !S.on && !S.perch && S.seat < 0 && S.body?.root.visible ? { x: S.here.x, y: S.here.y, z: S.here.z } : null;
  if (quietFor-- > 0) { was = h; return; }
  if (h && was && Math.hypot(h.x - was.x, h.z - was.z) > 0.02 || !!h !== !!was) {
    moves++;
    for (const [q, n] of [[was, 'left'], [h, 'came']]) if (q && Math.hypot(q.x - eye[0], q.z - eye[2]) < 60 && at(() => seen(G, q.x, q.y + 0.75, q.z, 0.75))) wrong.push(`${n} in sight, ${Math.hypot(q.x - eye[0], q.z - eye[2]).toFixed(0)} m off, stage ${S.stage}, way ${way}`);
    if (h) { const f = W.floor(h.x, h.z, h.y + 0.4); if (BAD.has(f.cls) || f.kind === 'water') where.push(`on ${f.cls}`); const p = W.collision.resolve(h.x, h.z, h.y + 0.1, h.y + 1.3, 0.3, 0.3); if (p.hx || p.hz) where.push(`in a wall at ${h.x.toFixed(0)}, ${h.z.toFixed(0)}`); if (Math.abs(f.y - h.y) > 0.6) where.push(`${(h.y - f.y).toFixed(1)} m off the ground`); }
  }
  was = h;
};
let eye = [0, 0, 0], turn = null; const at = (f) => { const q = s.stage.camera, p = q.position.clone(), r = q.quaternion.clone(); if (turn) { q.position.fromArray(eye); q.quaternion.copy(turn); } const v = f(); q.position.copy(p); q.quaternion.copy(r); return v; };
{ const f = s.frame; s.frame = (dt) => { eye = cam.toArray(); turn = s.stage.camera.quaternion.clone(); f(dt); watch(); }; }
const walk = (sec, yaw) => { if (yaw !== undefined) P.yaw = yaw; s.hold(['KeyW'], sec); }, back = () => { const y = P.yaw; P.yaw += Math.PI; P.pitch = -0.05; s.run(1.2); return y; };
const load = async () => { for (let i = 0; i < 2500 && !W.isReady(P.x, P.z, 80); i++) { W.update(P.x, P.z); await pause(); } };
s.store.data.camera.foot = 'first';

{ // ------------------------------------------------ every one of the seven parks
  const no = [];
  for (const [i, p] of S.PAIRS.entries()) for (const e of [0, 1]) { await s.put(...p[e], 0, 40); await load(); const y = stands(G, p[e][0], p[e][1], W.floor(p[e][0], p[e][1], 1e3).y); if (y === null) { let ok = 0; for (const [a, b] of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [2, 2], [-2, -2], [2, -2], [-2, 2]]) ok ||= stands(G, p[e][0] + a, p[e][1] + b, W.floor(p[e][0] + a, p[e][1] + b, 1e3).y) !== null; if (!ok) no.push(`${i}.${e} (class ${W.classAt(...p[e])})`); } }
  t.ok(!no.length, `at all fourteen spots there is room for one${no.length ? `: not at ${no.join(', ')}` : ''}`);
}
// ----------------------------------------------------------------------- Stockton Drive, on foot
const A = S.PAIRS[0][0], Z = S.PAIRS[0][1];
{
  Object.keys(counts).filter((k) => k.startsWith('snowman')).forEach((k) => delete counts[k]);
  await s.go(A[0] + 14, A[1] + 26, { yaw: 0 }); await load(); s.run(0.6); P.yaw = Math.atan2(P.x - A[0], P.z - A[1]);
  t.ok(S.stage === 0 && !!S.here && Math.hypot(S.here.x - A[0], S.here.z - A[1]) < 4, 'on the lawn by the path stands a snowman');
  for (let i = 0; i < 60 && Math.hypot(P.x - A[0], P.z - A[1]) > 2; i++) { P.yaw = Math.atan2(P.x - S.here.x, P.z - S.here.z); s.hold(['KeyW'], 0.25); }
  t.ok(G.prompts.current?.label === 'Say hello', `one may say hello: ${G.prompts.current?.label}`); s.said.length = 0; s.tap('KeyE'); s.run(0.3);
  t.ok(s.said.some((q) => /It is a snowman/.test(q)) && S.stage === 1, `${s.said[0]}`);
  s.run(0.5); t.ok(!!S.there && Math.hypot(S.there.x - Z[0], S.there.z - Z[1]) < 4, 'at the other end of the path stands one, too');
  const stuck = async (x, z, near, most = 60) => { for (let i = 0; i < most * 4 && Math.hypot(P.x - x, P.z - z) > near; i++) { P.yaw = Math.atan2(P.x - x, P.z - z); s.hold(['KeyW'], 0.25); if (i % 8 === 0) await load(); } return Math.hypot(P.x - x, P.z - z) <= near; };
  // Past the end of the low wall where the path goes below Stockton Drive: the straight line runs into it, the way round is less than a metre longer.
  t.ok(await stuck(1246, 45, 1.5) && await stuck(...Z, 8), 'one walks on'); s.run(1); t.ok(S.stage === 2 && Math.hypot(S.here.x - Z[0], S.here.z - Z[1]) < 4 && !S.there, 'and the one before is gone');
  t.ok(counts['hint:snowman'] === 1, 'the journal has its hint');
  // On along the park, and three looks back.
  const far = []; let card = false;
  for (let k = 0; k < 3; k++) { P.yaw = 0.35; for (let i = 0; i < 26; i++) { s.hold(['KeyW'], 0.25); if (Math.hypot(P.vx, P.vz) < 0.5) P.yaw += 0.7; await load(); } s.run(0.8); back(); far.push(dist()); card = S.body.root.children[0].children[2].visible; P.yaw += Math.PI; }
  t.ok(far[0] > 9 && far[0] < 17 && far[1] > 7.5 && far[1] < 14 && far[1] < far[0] + 1 && far[2] < 4.6 && far[2] > 2.4 && card, `three looks back: ${far.map((q) => q.toFixed(1)).join(', ')} m, and then it holds something out`);
  P.yaw += Math.PI; await stuck(S.here.x, S.here.z, 1.9, 10); t.ok(G.prompts.current?.label === 'Take the postcard', G.prompts.current?.label); s.tap('KeyE'); s.run(0.6); t.ok(G.act?.title === 'Postcard', 'a postcard'); s.tap('Space'); s.run(0.3); s.tap('KeyE'); s.run(0.3);
  t.ok(!G.act && S.stage === 3 && counts['snowman:card'] === 1, 'which one keeps');
}
{ // ------------------------------------------------------------- along on everything
  const no = [], ok = [];
  for (const id of ['bike', 'scooter', 'moped', 'cab', 'hotdog', 'bus', 'heli', 'lcar', 'goat']) { await s.go(1500, 640); await load(); for (let i = 0; i < 40 && dist() > 26; i++) { s.run(0.5); if (i % 4 === 0) walk(0.6, P.yaw + 0.5); } P.yaw += dist() < 26 && seen(G, S.here.x, S.here.y + 0.7, S.here.z, 0.9) ? Math.PI : 0; s.run(0.3); const y = G.garage.summon(id); s.run(1); if (y && S.on?.def.id === id) ok.push(id); else no.push(`${id} ${y} ${dist().toFixed(0)}`); s.hold(['KeyW'], 1.5); G.garage.leave(); s.run(1); if (G.garage.riding) G.garage.retire(true); s.run(0.4); }
  for (const id of ['boat', 'swan', 'jetski', 'hover', 'plane']) { await s.go(2120, 560); await load(); s.run(12); P.yaw = S.here ? Math.atan2(S.here.x - P.x, S.here.z - P.z) : 0; s.run(0.3); const y = G.garage.summon(id); s.run(1); if (y && S.on?.def.id === id) ok.push(id); else no.push(`${id} ${y} ${dist().toFixed(0)}`); G.garage.retire(true); s.run(0.4); }
  t.ok(!no.length, `it comes along on ${ok.join(', ')}${no.length ? `; not on ${no.join(', ')}` : ''}`);
  // The L.
  const T = G.trains, st = T.stations.find((q) => q.plan.id === 'fullerton'), l = T.lines[1], h = l.halts.findIndex((q) => q.id === 'fullerton'); await s.put(...st.world(...st.plan.door)); T.fleet.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + 3; { const q = {}; l.car(l.halts[h].s, q); P.x = q.x; P.z = q.z; cam.set(P.x, 10, P.z); } T.fleet.update(0);
  const tr = T.fleet.list.find((q) => q.line === l && q.halt === h); T.ride.board(tr, 3, 0, 0); T.crowd.vacate(tr, 3, 4); T.ride.trip.x = 0.02; T.ride.trip.z = 0.9; s.tap('Space'); s.run(0.5);
  t.ok(S.seat === 21 && T.ride.trip.seat === 4 && !T.crowd.seated(tr, 3, 21) && dist() < 3, `on the L it sits across the aisle (${S.seat})`);
  s.run(20, null, 1 / 30); t.ok(dist() < 3 && G.act?.why === 'You are on a train', 'and rides along'); await s.go(1500, 640); s.run(0.5); t.ok(S.seat < 0, 'a teleport ends that');
}
{ // --------------------------------------------------- lost, thaw, menu, next week, night
  await load(); s.run(9); const before = dist(); s.run(6); t.ok(before > 60 && dist() < 27, `ten seconds after a jump it is there (${dist().toFixed(0)} m)`);
  { const no = []; for (const foot of ['first', 'third']) for (const p of [[-1880, -640], [400, -100], [1230, -60], [1560, 640], [-300, 420]]) { s.store.data.camera.foot = foot; await s.go(...p); await load(); s.run(11.5); if (dist() > 30) no.push(`${p} ${foot}`); } s.store.data.camera.foot = 'first'; t.ok(!no.length, `and so it is after a jump to ten other places${no.length ? `, but not at ${no.join('; ')}` : ''}`); }
  input.active = false; const h = { ...S.here }; for (let i = 0; i < 60; i++) s.frame(); input.active = true; t.ok(h.x === S.here.x, 'a menu stops it');
  P.yaw = Math.atan2(S.here.x - P.x, S.here.z - P.z); c.snowCover = 0; s.run(8); t.ok(S.heap && S.stage === 3, 'in a thaw it gets smaller and sits down'); const at0 = [S.here.x, S.here.z]; walk(6, P.yaw); t.ok(S.here && Math.hypot(S.here.x - at0[0], S.here.z - at0[1]) < 0.1, 'and stays there');
  c.snowCover = 0.9; s.run(1); t.ok(!S.heap, 'until it snows again'); c.time = new Date('2026-01-28T22:00:00-06:00'); await load(); walk(6, P.yaw); s.run(0.3); t.ok(dist() < 22, `then it comes along, also a week later and at night (${dist().toFixed(0)} m)`); c.time = new Date('2026-01-20T14:00:00-06:00');
  // An act of somebody else: it waits.
  const q = { ...S.here }; G.act = { title: 'x', update() {}, cancel() {} }; s.run(4); t.ok(q.x === S.here.x, 'while one plays something it waits'); G.leaveAct();
}
{ // -------------------------------------------------------------------------- the beach
  await s.go(1880, 400); await load(); P.yaw = Math.atan2(1880 - 1930, 400 - 345); s.run(13); for (let i = 0; i < 40 && S.stage === 3; i++) { walk(0.7, Math.atan2(P.x - 1932, P.z - 342)); s.run(0.3); await load(); }
  t.ok(S.stage === 4, `at the quiet end of the beach the noise goes past (${S.stage}, ${dist().toFixed(0)} m)`);
  for (let i = 0; i < 40 && S.passing >= 0; i++) { s.run(0.6); if (i % 5 === 4) P.yaw += 0.6; }
  const w = S.here; t.ok(S.passing < 0 && w && [1, 2, 3, 4].some((k) => W.surface(w.x + k, w.z).water), 'and there it stands, at the edge of the water');
  P.yaw = Math.atan2(P.x - w.x, P.z - w.z); P.pitch = -0.05; s.run(3); t.ok(S.stage === 4, 'now one may look'); P.yaw += Math.PI; s.run(1.6); t.ok(S.stage === 5, 'look away once more'); P.yaw += Math.PI; s.run(4);
  t.ok(!!s.store.data.quests.snowman && s.said.some((q) => /Wish you were here/.test(q)), 'and it lies there. Done');
  await s.go(400, -100); s.run(1); await s.go(S.here ? S.here.x - 12 : counts['snowman:x'] - 12, counts['snowman:z']); await load(); s.run(1); t.ok(S.here && S.body.root.visible && dist() < 40, 'it still lies there later');
  P.yaw += Math.PI; c.snowCover = 0; await s.go(400, -100); await s.go(counts['snowman:x'] - 1.2, counts['snowman:z']); await load(); s.run(0.6); t.ok(!S.body.root.visible && G.prompts.current?.label === 'Read the postcard', `without snow there is a towel and a postcard: ${G.prompts.current?.label}`); s.tap('KeyE'); s.run(0.5); s.tap('KeyE'); s.run(0.3); t.ok(counts['snowman:card'] === 2 && !G.act, 'which one keeps, too');
  c.snowCover = 0.9;
}
{ // ---------------------------------------------------------------- random ways
  const spots = Number(process.env.SPOTS ?? 14), n0 = moves; let close = 1e9, met = 0, sec = 0;
  for (let i = 0; i < spots; i++) {
    way = i;
    let p = null; while (!p) { const x = -3000 + d() * 5000, z = -3000 + d() * 5000; if (W.inPlay(x, z) && !W.surface(x, z).water) p = [x, z]; }
    s.store.data.camera.foot = i % 2 ? 'third' : 'first'; counts['snowman:stage'] = i % 3 ? 3 : 2; counts['snowman:looks'] = i % 3 === 0 ? 0 : 2; was = null; delete s.store.data.quests.snowman;
    await s.go(...p); await load(); was = null; let rate = 0;
    for (let k = 0; k < 52; k++) { if (d() < 0.3) rate = (d() - 0.5) * 7; if (d() < 0.12) P.yaw += Math.PI; if (Math.hypot(P.vx, P.vz) < 0.6 && d() < 0.7) P.yaw += 1.4; input.set('KeyW', d() < 0.86); s.run(0.5, () => { P.yaw += rate / 30 * (rate ? 1 : 0); }, 1 / 30); sec += 0.5; if (S.here && !S.on) { const q = dist(); if (q < 30) met++; if (S.stage === 2 && counts['snowman:looks'] < 2) close = Math.min(close, q); } if (k % 6 === 0) await load(); } input.set('KeyW', false);
  }
  const tally = (l) => (l.length ? `: ${[...new Set(l)].slice(0, 6).join('; ')} (${l.length})` : '');
  t.ok(moves - n0 > spots * 4 && met > sec * 0.6, `${spots} random ways, ${sec.toFixed(0)} seconds with a head that turns: it moved ${moves - n0} times and was within 30 m for ${((met / (sec * 2)) * 100).toFixed(0)} % of the time`);
  t.ok(!wrong.length, `never while one could see it${tally(wrong)}`); t.ok(!where.length, `never into a street, a wall or water${tally(where)}`);
}
t.done();
