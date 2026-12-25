// People who ride, in the real game: hands on what they hold and feet on what they stand on, measured against the parts that are drawn; joints; how long getting on and off takes, that the vehicle does
// not wait for it and that nobody gets stuck between the two; the eyes clear of everything; what it costs.
import { boot, dice, suite, THREE } from './boot.mjs';
import { triangles } from './draw.mjs';
import { aboard, fresh, near, spot } from './riding.mjs';
import { B } from '../../src/anim/rig';
import { VEHICLES } from '../../src/game/vehicles';
import { seated } from '../../src/game/ride/seated';
import { Body } from '../../src/anim/rig';
import { pose } from '../../src/anim/solve';
import { crew } from '../../src/render/cabin';

const t = suite('riding'), s = await boot({ save: { xp: 1e6, door: true } }), { game, garage: G, player: P, world: W } = s, A = game.avatar, R = game.aboard, rnd = dice(11), FPS = 60, deg = 180 / Math.PI;
const only = process.env.ONLY?.split(','), IDS = VEHICLES.map((v) => v.id).filter((id) => id !== 'jetpack' && (!only || only.includes(id))), AIR = new Set(['heli', 'lcar']), I4 = new THREE.Matrix4(), V = new THREE.Vector3();
const KEYS = ['KeyW', 'KeyA', 'KeyD', 'KeyS', 'ShiftLeft', 'Space', 'KeyC', 'KeyE'], keys = (...on) => { for (const k of KEYS) s.input.set(k, on.includes(k)); };

// ---- measuring ----
const turn = (q, i, x, y, z) => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], X = 2 * (b * z - c * y), Y = 2 * (c * x - a * z), Z = 2 * (a * y - b * x); return [x + w * X + b * Z - c * Y, y + w * Y + c * X - a * Z, z + w * Z + a * Y - b * X]; };
/** A point that goes with a bone, in the world. */
const at = (name, x, y, z) => { const b = A.body, i = B[name], d = turn(b.w, i * 4, x, y, z); return new THREE.Vector3(b.p[i * 3] + d[0], b.p[i * 3 + 1] + d[1], b.p[i * 3 + 2] + d[2]).multiplyScalar(A.root.scale.x).applyQuaternion(A.root.quaternion).add(A.root.position); };
/** The middle of what a fist closes around, and the sole under the ball of a foot and under the heel. */
const fist = (i) => at(i ? 'handL' : 'handR', 0.004, -0.064, i ? 0.032 : -0.032), ball = (i) => at(i ? 'toeL' : 'toeR', 0, -0.03, 0), heel = (i) => at(i ? 'footL' : 'footR', -0.05, -0.075, 0);
const a = new THREE.Vector3(), b = new THREE.Vector3(), c3 = new THREE.Vector3(), T3 = new THREE.Triangle(), hit = new THREE.Vector3();
/** How far a point of the world is from the surface of something drawn. */
function gap(p, o, within = 0.4) {
  o.updateWorldMatrix(true, true); let d = 9; const L = triangles(o, I4).V;
  for (let k = 0; k < L.length; k += 9) { if (Math.min(Math.abs(L[k] - p.x), Math.abs(L[k + 3] - p.x), Math.abs(L[k + 6] - p.x)) > within + 0.8) continue; T3.set(a.set(L[k], L[k + 1], L[k + 2]), b.set(L[k + 3], L[k + 4], L[k + 5]), c3.set(L[k + 6], L[k + 7], L[k + 8])); T3.closestPointToPoint(p, hit); d = Math.min(d, hit.distanceTo(p)); }
  return d;
}
const reins = (v, i, what) => { const { billy, mount } = v.model.beast; billy.spot(V, what, i ? -1 : 1).applyQuaternion(mount.quaternion).applyQuaternion(v.model.root.quaternion).add(v.model.root.position); return V; };
/** What each hand holds, right and left. */
const HOLDS = { bike: (c) => [c.o.fork, c.o.fork], scooter: (c) => [c.o.fork, c.o.fork], moped: (c) => [c.o.turns[0], c.o.turns[0]], jetski: (c) => [c.bars2, c.bars2], cab: (c) => [c.o.helm, c.o.helm], bus: (c) => [c.o.helm, c.o.helm], hotdog: (c) => [c.o.helm, c.o.helm], boat: (c) => [c.o.lever, c.o.helm], swan: (c) => [c.o.lever, null], hover: (c) => [c.o.lever, c.o.helm], heli: (c) => [c.o.stick, c.o.lift], lcar: (c) => [c.o.lift, c.o.power], plane: (_c, v) => [v.model.air.stick, v.model.air.lever], goat: () => ['rein', 'rein'] };
/** The throttle of the plane is a ball as thick as a plum: a hand around it is that far from its skin. */
const THICK = { plane: 0.012 };
/** Pedals and irons. Without an entry the feet stand on whatever is drawn under them. */
const STANDS = { bike: (c) => c.o.pedals, swan: (c) => c.o.pedals[0], heli: (c) => c.o.pedals, plane: (_c, v) => v.model.air.pedals, goat: () => ['iron', 'iron'] };
const bend = () => { const Q = A.body, out = []; for (const S of ['R', 'L']) { const d = turn(Q.q, B[`shin${S}`] * 4, 0, -1, 0), e = turn(Q.q, B[`fore${S}`] * 4, 0, -1, 0), k = Math.atan2(-d[0], -d[1]) * deg, l = Math.atan2(e[0], -e[1]) * deg; if (k < -1.5 || k > 165) out.push(`knee ${S} ${k.toFixed(0)}`); if (l < -2 || l > 168) out.push(`elbow ${S} ${l.toFixed(0)}`); } return out; };

// ---- hands, feet, joints, all the way round ----
const TRIP = [[1.6, 'KeyW'], [0.7, 'KeyW', 'KeyA'], [0.7, 'KeyW', 'KeyD'], [1.5, 'KeyW', 'ShiftLeft'], [0.6, 'KeyW', 'ShiftLeft', 'KeyD'], [0.12, 'KeyW', 'Space'], [0.8, 'KeyW'], [0.9, 'KeyS'], [0.8], [0.9, 'KeyS'], [0.5]];
const rows = [], loose = [], broken = [], lifted = [], costs = [], step = { ride: 0, move: 0, n: 0 };
for (const id of IDS) {
  await aboard(s, id); const v = G.current, c = v.model.craft, H = HOLDS[id](c, v), F = STANDS[id]?.(c, v);
  { const ride = R.ride.bind(R), move = c.move.bind(c); R.ride = (...q) => { const n = performance.now(); ride(...q); step.ride += performance.now() - n; step.n++; }; c.move = (...q) => { const n = performance.now(); move(...q); step.move += performance.now() - n; }; }
  step.ride = step.move = step.n = 0;
  if (AIR.has(id)) { keys('Space'); s.run(1.4); }
  const worst = { hand: 0, foot: 0, hat: '', fat: '' }, open = [0, 0]; let frames = 0, both = 0;
  for (const [secs, ...on] of TRIP) {
    keys(...on.filter((k) => id !== 'plane' || k !== 'Space'), ...(AIR.has(id) && on.length ? ['Space'] : []));
    for (let i = 0; i < secs * FPS; i++) {
      s.frame(1 / FPS); if (!G.riding || !R.s) break; frames++;
      const f = bend(); if (f.length && !broken.some((q) => q.startsWith(id))) broken.push(`${id} ${f[0]}`);
      const off = [0, 1].map((k) => !H[k] || (c.hands && (c.hands.moving(k) || c.hands.off[k] > 0.01) && H[k] === c.o.helm)); if (H[0] === H[1] && off[0] && off[1]) both++; for (const k of [0, 1]) if (off[k] && H[k]) open[k]++;
      if (i % 4) continue;
      const when = `${on.join('+') || 'nothing'} ${(i / FPS).toFixed(2)}`;
      for (const k of [0, 1]) {
        if (!off[k]) { const p = fist(k), d = typeof H[k] === 'string' ? p.distanceTo(reins(v, k, H[k])) : gap(p, H[k]) - (THICK[id] ?? 0); if (d > worst.hand) { worst.hand = d; worst.hat = `${k ? 'left' : 'right'}, ${when}`; } }
        const L = c.legs?.[k]; if (L?.moving) continue;
        const p = ball(k), q = heel(k); let d;
        if (L?.down) d = Math.min(...[p, q].map((e) => Math.abs(e.y - W.footing(e.x, e.z, v.y + 0.5)))); else if (F) d = typeof F[k] === 'string' ? Math.max(0, p.distanceTo(reins(v, k, F[k])) - 0.01) : gap(p, F[k]); else d = Math.min(gap(p, v.model.root), gap(q, v.model.root));
        if (d > worst.foot) { worst.foot = d; worst.fat = `${k ? 'left' : 'right'}, ${when}`; }
      }
    }
  }
  keys(); rows.push(`${id} ${(worst.hand * 100).toFixed(1)}/${(worst.foot * 100).toFixed(1)}`);
  if (worst.hand > 0.02) loose.push(`${id} hand ${(worst.hand * 100).toFixed(1)} cm (${worst.hat})`); if (worst.foot > 0.02) loose.push(`${id} foot ${(worst.foot * 100).toFixed(1)} cm (${worst.fat})`);
  if (both || Math.max(...open) > 0.4 * frames) lifted.push(`${id} both ${both}, right ${open[0]}, left ${open[1]} of ${frames}`);
  costs.push([id, (step.ride + step.move) / Math.max(1, step.n)]); delete R.ride; delete c.move;
}
t.ok(!loose.length, `hands and feet are within 2 cm of what they hold and stand on, for ${IDS.length} vehicles through start, bends, sprint, hop, braking, backing${loose.length ? `: ${loose.join('; ')}` : ''}`);
console.log(`     hand/foot at most, in cm: ${rows.join(', ')}`);
t.ok(!lifted.length, `whoever turns a wheel takes hold anew with one hand at a time${lifted.length ? `: ${lifted.join('; ')}` : ''}`);
t.ok(!broken.length, `knees and elbows bend the way they do${broken.length ? `: ${broken.join('; ')}` : ''}`);
{ // whatever a vehicle does to them
  const bad = [], Q = new Body(), r = (x, y) => x + (y - x) * rnd();
  for (const d of VEHICLES) for (let k = 0; k < 14; k++) { const air = rnd() > 0.8 ? r(0.05, 1) : 0, p = seated(d.make(), { v: r(-3, d.fast), a: r(-12, 9), w: r(-1.6, 1.6), c: r(-9, 9), steer: r(-0.6, 0.6), roll: r(-0.6, 0.6), pitch: r(-0.4, 0.4), gas: r(-1, 1), hand: r(-1, 1), brake: rnd() > 0.7 ? rnd() : 0, flat: rnd() > 0.6, air, vy: air ? r(-6, 6) : 0, horn: rnd() * 2, kick: r(-0.4, 0.4), bump: r(-0.02, 0.02) }, 24); if (!p) continue; pose(Q, p); const was = A.body; A.body = Q; const f = bend(); A.body = was; for (const e of Q.p) if (!Number.isFinite(e)) { f.push('a joint is nowhere'); break; } if (f.length) { bad.push(`${d.id} ${f[0]}`); break; } }
  t.ok(!bad.length, `and so they do at whatever a ride can throw at them${bad.length ? `: ${bad.join('; ')}` : ''}`);
}
{ const most = Math.max(...costs.map((q) => q[1])); t.ok(most < 0.6, `rider and moving parts take ${costs.map(([id, c]) => `${id} ${c.toFixed(2)}`).join(', ')} ms a frame`); }

// ---- on and off ----
{
  const slow = [], late = [], lost = [], took = [];
  for (const id of IDS) {
    await aboard(s, id); const v = G.current, plan = v.model.craft.plan, span = plan.time; if (span < 0.4 || span > 0.9) slow.push(`${id} plan ${span}`);
    s.run(0.4); keys('KeyE'); s.frame(1 / 60); keys(); let off = 0; while (R.phase !== 'foot' && off < 3) { s.frame(1 / 60); off += 1 / 60; }
    if (G.riding) { lost.push(`${id} did not let go`); continue; } s.run(1.3); const d = Math.hypot(A.root.position.x - P.x, A.root.position.z - P.z); if (d > 0.35 || A.root.scale.x !== 1 || !A.root.visible) lost.push(`${id} ${d.toFixed(2)} m from the player`);
    // On again with the throttle open: it goes at once.
    keys('KeyE', 'KeyW'); s.frame(1 / 60); keys('KeyW'); let on = 0; for (; R.phase !== 'ride' && on < 3; on += 1 / 60) { s.frame(1 / 60); if (Math.abs(on - 0.25) < 0.009 && !AIR.has(id) && Math.abs(v.speed) < 0.25 && Math.abs(v.flight?.v ?? 0) < 0.25) late.push(`${id} ${v.speed.toFixed(2)} m/s`); }
    if (!G.riding) lost.push(`${id} could not be mounted`); if (off > 1.15 || on > 1.45) slow.push(`${id} off ${off.toFixed(2)}, on ${on.toFixed(2)}`); took.push(`${id} ${on.toFixed(2)}/${off.toFixed(2)}`); keys();
  }
  t.ok(!slow.length, `getting on and off is quick${slow.length ? `: ${slow.join('; ')}` : ''}`); console.log(`     seconds on (with the way to it)/off: ${took.join(', ')}`);
  t.ok(!late.length, `the vehicle does not wait for whoever gets on${late.length ? `: ${late.join('; ')}` : ''}`);
  t.ok(!lost.length, `after it the figure is where the player is${lost.length ? `: ${lost.join('; ')}` : ''}`);
}
{ // out of the water: hands on the edge, then a pull, not a leap
  const bad = [], rows = [];
  for (const id of IDS.filter((id) => ['boat', 'jetski', 'swan', 'plane'].includes(id))) {
    await aboard(s, id); const v = G.current; s.run(0.4); keys('KeyE'); s.frame(1 / 60); keys(); s.run(2); keys('KeyE'); s.frame(1 / 60); keys();
    if (!G.riding || R.plan !== v.model.craft.swim) { bad.push(`${id} ${G.riding ? 'did not come swimming' : 'could not be mounted'}`); continue; }
    let was = at('hips', 0, 0, 0).y, fast = 0, held = 0, secs = 0; const from = was;
    for (; R.phase !== 'ride' && secs < 2; secs += 1 / 60) { s.frame(1 / 60); const y = at('hips', 0, 0, 0).y; fast = Math.max(fast, (y - was) * 60); was = y; if (R.u > 0.12 && R.u < 0.5 && Math.min(gap(fist(0), v.model.root), gap(fist(1), v.model.root)) < 0.12) held++; }
    rows.push(`${id} ${secs.toFixed(2)} s, ${fast.toFixed(1)} m/s, ${held}`); if (secs > 1.05 || fast > (id === 'plane' ? 7.5 : 6.5) || held < 6) bad.push(rows.at(-1));
  }
  if (rows.length || bad.length) { t.ok(!bad.length, `out of the water one pulls oneself up with the hands on the edge${bad.length ? `: ${bad.join('; ')}` : ''}`); console.log(`     time, fastest rise of the hips, frames with a hand on it: ${rows.join(', ')}`); }
}
{ // somebody who cannot make up their mind
  const bad = [];
  for (const id of IDS) {
    await aboard(s, id); const v = G.current;
    for (let i = 0; i < 24; i++) { keys('KeyE', ...(rnd() > 0.5 ? ['KeyW'] : [])); s.frame(1 / 60); keys(...(rnd() > 0.5 ? ['KeyW'] : rnd() > 0.5 ? ['KeyS'] : [])); { const dt = rnd() > 0.5 ? 1 / 60 : 1 / 20; for (let q = 0.03 + rnd() * 0.4; q > 0; q -= dt) s.frame(dt); } if (G.current !== v && !G.riding) break; }
    keys(); s.run(2); const L = A.root.position, on = G.riding, F = G.current?.model.craft?.frame.p, d = on && F ? L.distanceTo(F) : Math.hypot(L.x - P.x, L.z - P.z);
    if (!Number.isFinite(d) || d > 0.4 || A.root.scale.x !== 1 || R.phase !== (on ? 'ride' : 'foot')) bad.push(`${id} ${on ? 'on' : 'off'}, ${R.phase}, ${d.toFixed(2)} m`);
    if (!G.riding && G.current) { keys('KeyE'); s.frame(1 / 60); keys(); s.run(1.6); }
  }
  t.ok(!bad.length, `nobody gets stuck between on and off${bad.length ? `: ${bad.join('; ')}` : ''}`);
}

// ---- the bike and its wheels ----
if (!only || only.includes('bike')) {
  await aboard(s, 'bike'); const v = G.current, c = v.model.craft, pace = [];
  for (const on of [['KeyW'], ['KeyW', 'ShiftLeft']]) { keys(...on); s.run(2); for (let i = 0; i < 40; i++) { s.frame(1 / 60); if (c.push > 0.95) pace.push(Math.abs(c.spin) / (2 * Math.PI) * 60); } }
  t.ok(pace.length > 40 && Math.min(...pace) > 48 && Math.max(...pace) < 118, `pedals turn as fast as legs do: ${Math.min(...pace).toFixed(0)} to ${Math.max(...pace).toFixed(0)} a minute`);
  { await aboard(s, 'bike'); const u = G.current, o = u.model.craft.o.stand; s.run(0.4); keys('KeyE'); s.frame(1 / 60); keys(); s.run(1.5); o.updateWorldMatrix(true, true); const L = triangles(o, I4).V; let low = 9; for (let n = 1; n < L.length; n += 3) low = Math.min(low, L[n] - W.footing(L[n - 1], L[n + 1], u.y + 0.5)); t.ok(Math.abs(low) < 0.015, `parked it rests on its kick stand (${(low * 100).toFixed(1)} cm from the ground)`); }
  await aboard(s, 'bike'); const w = G.current, k = w.model.wheels, r0 = k.map((q) => q.o.rotation.z), x0 = [w.x, w.z]; keys('KeyW'); s.run(1.5); const way = Math.hypot(w.x - x0[0], w.z - x0[1]), slips = k.map((q, i) => Math.abs((r0[i] - q.o.rotation.z) * q.r / way - 1));
  t.ok(Math.max(...slips) < 0.02, `wheels roll as far as the bike goes (off by ${(Math.max(...slips) * 100).toFixed(1)} %)`);
  // A foot that has come down stays.
  keys('KeyS'); s.run(0.9); keys(); s.run(0.8); const i = w.model.craft.legs.findIndex((l) => l.down), p = ball(i), j = p.clone(); let far = 0; for (let n = 0; n < 90; n++) { s.frame(1 / 60); far = Math.max(far, ball(i).distanceTo(j)); }
  t.ok(i >= 0 && far < 0.015, `at a stop a foot stands on the ground and stays there (${(far * 100).toFixed(1)} cm)`);
}

// ---- the eyes ----
{
  const bad = [], rows = [];
  for (const id of IDS.filter((id) => id !== 'plane')) {
    await aboard(s, id); s.store.data.camera.ride = 'first'; s.run(1); let body = 9, car = 9;
    for (const on of [['KeyW'], ['KeyW', 'KeyA'], ['KeyW', 'ShiftLeft', 'KeyD'], ['KeyS'], []]) { keys(...on, ...(AIR.has(id) && on.length ? ['Space'] : [])); for (let i = 0; i < 48; i++) { P.pitch = -0.6 + 0.65 * Math.sin(i * 0.13); game.still = 0; s.frame(1 / 40); if (i % 8 === 0) { const [q, w] = near(s, THREE, triangles); body = Math.min(body, q[0]); car = Math.min(car, w[0]); } } }
    keys(); s.store.data.camera.ride = 'third'; rows.push(`${id} ${(body * 100).toFixed(0)}/${(car * 100).toFixed(0)}`); if (body < 0.12 || car < 0.12) bad.push(`${id} ${(body * 100).toFixed(1)}/${(car * 100).toFixed(1)} cm`);
  }
  t.ok(!bad.length, `one's own eyes stay clear of one's body and of the vehicle${bad.length ? `: ${bad.join('; ')}` : ''}`); console.log(`     closest to body/vehicle, in cm: ${rows.join(', ')}`);
}

// ---- who sits in the traffic ----
{ let guests = 0, wrong = 0; for (let i = 0; i < 400; i++) { const [q, m] = crew(i, i % 2 === 0); if (!(q > 0 && q < 1) || m < 0 || m > 7 || (i % 2 === 0 && m & 1)) wrong++; if (m) guests++; } t.ok(!wrong && guests > 80 && guests < 320, `${guests} of 400 cars have company, taxis only in the back`); }
// ---- nobody whirls round ----
// Which way the hips look in the world, picture by picture: on and off on four headings, and against a wall from the side. (Until the winter of 2026 whoever got off turned by 20 to 65 degrees from one picture to the next, and heading west by up to 173.)
{
  const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), look = () => { const q = A.root.quaternion.clone().multiply(new THREE.Quaternion().fromArray(A.body.q, 0)); return Math.atan2(-2 * (q.x * q.z - q.w * q.y), 1 - 2 * (q.y * q.y + q.z * q.z)); }, bad = [], chance = Math.random; let most = 0, n = 0;
  const watch = (name, frames, each) => { let was = look(), w = 0; for (let i = 0; i < frames; i++) { each(i); s.frame(1 / FPS); const now = look(); w = Math.max(w, Math.abs(turn(now - was)) * deg); was = now; } n++; most = Math.max(most, w); if (w > 20) bad.push(`${name}: ${w.toFixed(0)} degrees`); }, let_go = () => { for (const k of ['KeyE', 'KeyW', 'Space']) s.input.set(k, false); };
  s.store.data.camera.foot = s.store.data.camera.ride = 'third'; s.settings.life = 0; await s.go(1500, -1390);
  for (const id of ['bike', 'moped', 'scooter']) if (IDS.includes(id)) for (const yaw of [0, 1.6, 3.1, -1.6]) for (const [pick, go] of [[0.01, false], [0.99, true]]) {
    G.retire(true); await s.put(1500, -1390, yaw); G.summon(id); s.run(2); G.current.yaw = yaw; s.run(0.8); Math.random = () => pick;
    watch(`off the ${id} heading ${yaw}${go ? ', and away' : ''}`, 80, (i) => { s.input.set('KeyE', i < 3); s.input.set('KeyW', go); }); let_go(); s.run(0.5);
    watch(`onto the ${id} heading ${yaw}`, 70, (i) => s.input.set('KeyE', i < 3)); let_go(); Math.random = chance;
  }
  G.retire(true); let climbs = 0;
  for (const [x, z, ...ways] of [[1500, -1390, 0.898, 1.796], [300, -900, 0.449, 1.347]]) { await s.go(x, z); for (const yaw of ways) { await s.put(x + Math.sin(yaw) * 6, z + Math.cos(yaw) * 6, yaw); s.run(0.3); let was = look(); for (let i = 0; i < 330; i++) { s.input.set('KeyW', true); s.input.set('Space', i > 10 && i % 50 < 4); const before = P.climb; s.frame(1 / FPS); const now = look(), w = Math.abs(turn(now - was)) * deg; if (P.climb) { if (!before) climbs++; most = Math.max(most, w); if (w > 25) bad.push(`climbing at ${P.x.toFixed(0)}, ${P.z.toFixed(0)}: ${w.toFixed(0)} degrees`); } was = now; } let_go(); } }
  t.ok(!bad.length && climbs > 1, `nobody whirls round getting on, off or up: ${n} times on and off, ${climbs} climbs, at most ${most.toFixed(0)} degrees from one picture to the next${bad.length ? `; ${bad.slice(0, 6).join('; ')} (${bad.length})` : ''}`);
}
void fresh; void spot;
t.done();
