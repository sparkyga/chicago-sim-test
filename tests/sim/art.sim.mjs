// Nine by nine artists on the third floor of the Flat Iron, without a browser: up by elevator, whole rounds on foot and with the card, the holes as made-up players see them, interruptions in the car, runs into every wall, random keys.
import { boot, dice, pause, suite } from './boot.mjs';
import { crowds, putters } from './golfkit.mjs';
import { ART, ROOM, plateAt, PLATES, lit, GATES } from '../../src/landmarks/lawn/artgolf';
import { toWorld } from '../../src/landmarks/lawn/course';
import { course } from '../../src/landmarks/lawn/greens';
import { ball, hit, play } from '../../src/landmarks/lawn/putt';
import { LOFT } from '../../src/landmarks/exteriors/flatiron';

const t = suite('art'), s = await boot({ radius: 200, save: { xp: 5000, best: { minigolf: 31 } }, settings: { life: 0 } }), { game: g, player: P, world: W, input: I, store, stage } = s, S = store.data, rnd = dice(Number(process.env.SIM_SEED ?? 7));
const { C, peek, label, until, press, traces, inHand, walk, finish } = putters(s, ART), SITE = 'flatiron:room', D = Math.hypot;
const Y = () => W.surface(...LOFT.ground).y + LOFT.floor, inside = () => Math.abs(P.y - Y()) < 0.35 && P.x > ROOM.x - 20.1 && P.x < ROOM.x + 21.1 && P.z > ROOM.z - 12.4 && P.z < ROOM.z + 10.1;
const [A, B] = LOFT.outline, far = D(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / far, (B[1] - A[1]) / far], arch = [A[0] + u[0] * LOFT.door, A[1] + u[1] * LOFT.door], step = (d) => [arch[0] - u[1] * d, arch[1] + u[0] * d];
/** Let the room load while the elevator runs. */
const ride = async () => { let n = 0; while (g.act?.peek?.().game === 'lift' && n < 60 * 9) { s.frame(); n++; if (n % 6 === 0) await pause(); } return n / 60; };
/** Before the studio doors, under the marquee and not on it. */
const sidewalk = async () => { await s.put(...step(6), 0); const [x, z] = step(1.6); await s.put(x, z, 0, W.surface(x, z).y + 0.2); };
const up = async () => { if (inside()) return true; if (g.act) { g.act.cancel?.(); g.act = null; } await sidewalk(); s.run(0.3); if (!/elevator/.test(label())) return false; s.tap('KeyE'); await ride(); return inside(); };
const at = (x, z) => [ROOM.x + x, ROOM.z + z], to = (...l) => l.map(([x, z]) => walk(...at(x, z), 0.5)).at(-1);

// ------------------------------------------------------------------------ the way up --
{
  await s.put(...step(9), 0); s.run(0.5); walk(...step(1), 0.5, /elevator/); const door = label(), street = P.y; s.tap('KeyE'); const first = peek()?.game, secs = await ride();
  t.ok(door === 'Freight elevator, third floor' && first === 'lift' && secs > 2.4 && secs < 5 && inside() && !g.act && g.sites.live.get(SITE)?.root && W.collision.blocked(P.x, P.z, P.y + 0.2, P.y + 1.6) === false, `from the sidewalk to the studio doors on foot, "${door}", ${secs.toFixed(1)} s later on the third floor, ${(P.y - street).toFixed(1)} m up`);
  s.run(0.5); t.ok(!!g.inside && g.inside.keep === 0 && stage.air.sheltered, 'it counts as a room: its own light, no rain');
  walk(...at(16.7, 3), 0.5, /putter/); const rack = label(); s.tap('KeyE'); s.run(0.2);
  t.ok(rack === 'Take a putter' && inHand() && /par 24/.test(s.said.join()), `putters stand by the elevator: "${rack}"`);
}

// ------------------------------------------------------- on foot from tee to tee --
{
  const lost = [], score = []; let late = 0, off = 0;
  /** The way from the end of each hole to the next tee, around walls, posts and what the artists left standing. */
  const WAYS = { 11: [[17, -4.5], [17, -7.2]], 12: [[5.2, -8.9], [4.2, -7.3]], 13: [[1.5, -9.2], [-6.8, -9.2], [-7.6, -7.4]], 14: [[-19.4, -7.6], [-19.4, -0.6]], 15: [[-17, 1.4], [-8.3, 1.6], [-8.6, 4.4], [-8.6, 8.4], [-19, 8.2], [-19.4, 6.3]], 16: [[-17, 8.4], [-7.6, 8.4], [-7.4, 6.3]], 17: [[-5, 4.4], [3.7, 4.4], [3.7, 1.6], [-6.8, 1.6], [-7.2, -0.4]], 18: [[-4.6, 1.2], [4.1, 1.2], [4.1, -0.5]], 19: [[6, 1.6], [3.6, 1.6], [3.6, 4.6], [4.4, 6.3]] };
  for (const h of ART) {
    to(...WAYS[h.id]); const [x, z] = toWorld(h, -0.75, 0), i = h.id - 10; walk(x, z, 0.4, new RegExp(`hole ${i}$`));
    if (label() !== `Play hole ${i}`) { lost.push(`no way to tee ${i}, "${label()}" at ${(P.x - ROOM.x).toFixed(1)}, ${(P.z - ROOM.z).toFixed(1)}`); P.x = x; P.z = z; P.y = Y(); s.run(0.3); }
    s.tap('KeyE'); if (peek()?.phase !== 'look') lost.push(`no first look at hole ${i}`); if (i % 2) { s.tap('Space'); s.frame(); } else until(() => peek().phase === 'aim', 4);
    const r = finish(ART, lost, `hole ${i}`); score[i] = r.n; late = Math.max(late, r.late); off = Math.max(off, r.far);
    if (!C.on?.boxes || C.on.boxes.filter((b) => b.n !== null).length !== i) lost.push(`the card after hole ${i}`);
    if (!inside()) lost.push(`after hole ${i} at height ${(P.y - Y()).toFixed(1)}`);
    if (i < 9) { s.run(0.4); s.tap('KeyE'); s.run(0.2); if (g.act || traces() || !inHand()) lost.push(`after hole ${i}: ${traces()}${inHand() ? '' : ', no putter'}`); }
  }
  const sum = score.reduce((a, b) => a + b, 0);
  t.ok(!lost.length && late < 1.6 && off < 0.2, `nine holes on foot between the walls, the golfer beside the ball after ${late.toFixed(1)} s at the latest${lost.length ? `: ${lost.slice(0, 6).join('; ')}` : ''}`);
  t.ok(S.best.minigolf === Math.min(31, sum) && S.counts['rounds:minigolf'] === 1 && C.on?.big === String(sum) && C.on.title === 'Nine by nine artists', `${sum} strokes (${score.slice(1).join(' ')}) count for the same record as Diversey: best ${S.best.minigolf}`);
}
{ // With the card, from Space to Space.
  const lost = []; let holes = 0; s.run(0.7); s.tap('Space'); s.run(0.2);
  while (peek() && holes < 9) { if (peek().hole !== 11 + holes) lost.push(`hole ${peek().hole} is ${holes + 1}th`); finish(ART, lost, `hole ${holes + 1}`); holes++; if (holes < 9) { s.run(0.7); s.tap('Space'); s.frame(); const [x, z] = toWorld(ART[holes], 0, 0); if (D(P.x - x, P.z - z) > 1.3 || !inside()) lost.push(`Space does not lead to tee ${holes + 1}`); } }
  const n = C.on?.big; s.run(0.7); s.tap('KeyE'); s.run(0.4);
  t.ok(!lost.length && holes === 9 && S.counts['rounds:minigolf'] === 2 && !g.act && !traces() && !inHand(), `nine holes with nothing but Space, ${n} strokes; E ends it${lost.length ? `: ${lost.slice(0, 5).join('; ')}` : ''}`);
}

// --------------------------------------------------------------- what moves, and what stands --
{
  // The wall one sees is the wall the ball meets: plates and neon run on the clock that the ball is played by.
  const bad = []; for (const [i, p] of PLATES.entries()) for (let k = 0; k < 40; k++) { const now = k * 0.37, m = ART[6].moving(now)[i]; if (Math.abs((m.az + m.bz) / 2 - plateAt(i, now)) > 1e-6 || m.ax !== p.x) bad.push('plate'); }
  for (let k = 0; k < 80; k++) { const now = k * 0.13, m = ART[2].moving(now); m.forEach((w, i) => { if (w.ax !== GATES.x[i] || Math.sign((w.az + w.bz) / 2) !== lit(i, now)) bad.push('gate'); }); }
  // Only from the ramp of the gift shop one can fall short of the plate. That is what the gap is for.
  let gone = 0; for (let i = 0; i < 1500; i++) { const h = ART[i % 8], c = ball(0, 0); c.y = h.h(0, 0, 0) ?? 0; hit(c, (rnd() - 0.5) * 0.5, 0.15 + rnd() * 0.85); play(h, c, rnd() * 20); if (!['rest', 'in'].includes(c.state) || (c.state === 'rest' && h.h(c.x, c.z, 0) === null)) gone++; }
  t.ok(!bad.length && !gone, `plates and neon stand where the ball meets them; of 1500 wild strokes on the eight other holes ${gone || 'none'} leaves its lane`);
  const crowd = crowds(rnd, new Set([13, 17, 18])), first = crowd(ART, false, 60), good = crowd(ART, true, 12);
  t.ok(first.mean > 26.4 && first.mean < 32.4 && good.mean > 15.4 && good.mean < 19.6, `a first round takes ${first.mean.toFixed(1)} strokes (the plan says 29.4), with practice ${good.mean.toFixed(1)} (17.3): ${good.say}`);
  t.ok([first, good].every((r) => Object.values(r.stuck).reduce((a, b) => a + b, 0) < 0.01 * r.strokes) && Object.values(good.ace).filter((n) => n / 12 > 0.75).length <= 1, 'every ball comes to rest');
}
{ // Into every wall at a run, with jumps.
  let out = 0, way = 0; const spots = []; for (let i = 0; i < 70; i++) { const x = -19 + rnd() * 36, z = -10.8 + rnd() * 20; if (W.collision.blocked(...at(x, z), Y() + 0.2, Y() + 1.6)) continue; [P.x, P.z] = at(x, z); P.y = Y() + 0.02; P.vx = P.vz = P.vy = 0; P.grounded = true; P.yaw = rnd() * 7; for (let k = 0; k < 2; k++) { const x0 = P.x, z0 = P.z; I.set('KeyW', true); I.set('ShiftLeft', true); s.run(0.6); if (rnd() < 0.5) I.set('Space', true); s.run(0.7); for (const q of ['KeyW', 'ShiftLeft', 'Space']) I.set(q, false); s.run(0.5); way += D(P.x - x0, P.z - z0); P.yaw += 1 + rnd() * 2; } if (P.x < ROOM.x - 20.1 || P.x > ROOM.x + 21.1 || P.z < ROOM.z - 12.4 || P.z > ROOM.z + 10.1 || P.y < Y() - 0.1 || P.y > Y() + 2.7) { out++; spots.push(`${(P.x - ROOM.x).toFixed(1)}, ${(P.z - ROOM.z).toFixed(1)}, ${(P.y - Y()).toFixed(1)}`); } }
  t.ok(way > 200 && !out, `${way.toFixed(0)} m at a run and with jumps, and nobody leaves the room but by elevator ${spots.slice(0, 3).join(' | ')}`);
}

// --------------------------------------------------------------------- the way down, and interruptions --
{
  to([17, 0.2]); if (!inside()) { [P.x, P.z] = at(17, 0.2); P.y = Y(); } s.run(0.3); const say = label(); s.tap('KeyE'); const secs = await ride(); s.run(0.5); const [ax, az] = step(1.5), d = D(P.x - ax, P.z - az), gone = !stage.scene.getObjectByName('flatiron-room'); const x0 = P.x, z0 = P.z; s.hold('KeyW', 1.5);
  t.ok(say === 'Down to the street' && d < 1 && Math.abs(P.y - W.surface(P.x, P.z).y) < 0.3 && gone && D(P.x - x0, P.z - z0) > 2 && !g.act && course.base[11] === undefined && stage.scene.getObjectByName('flatiron-lift')?.visible === false, `"${say}": ${secs.toFixed(1)} s, then the sidewalk, and one walks away from the door; the room is gone`);
  const bad = [];
  for (const [name, f] of Object.entries({ E: async () => s.tap('KeyE'), menu: async () => { I.active = false; I.clear(); s.run(0.6); I.active = true; }, keys: async () => { for (const k of ['Space', 'KeyX', 'Digit1', 'KeyT', 'KeyR', 'KeyV', 'Backspace']) s.tap(k); }, away: () => s.go(1500, 300) })) for (const when of [0.15, 1.2, 2.55]) for (const way of ['up', 'down']) {
    if (way === 'up') { if (inside()) { [P.x, P.z] = at(17.2, 0.2); P.y = Y(); s.run(0.2); s.tap('KeyE'); await ride(); } await sidewalk(); s.run(0.3); } else if (!(await up())) { bad.push(`no way up before ${name}`); continue; } else { [P.x, P.z] = at(17.2, 0.2); P.y = Y(); s.run(0.3); }
    s.tap('KeyE'); if (peek()?.game !== 'lift') { bad.push(`${way} does not start, "${label()}"`); continue; }
    for (let k = 0; k < when * 60 && g.act; k++) { s.frame(); if (k % 6 === 0) await pause(); } await f(); await ride(); s.run(0.6);
    const free = !W.collision.blocked(P.x, P.z, P.y + 0.3, P.y + 1.6), ok = name === 'away' ? !inside() && !stage.scene.getObjectByName('flatiron-room') && D(P.x - ROOM.x, P.z - ROOM.z) > 500 : way === 'up' ? inside() : !inside() && D(P.x - ax, P.z - az) < 2.5;
    if (g.act || !free || !ok || traces()) bad.push(`${name} at ${when} s on the way ${way}: ${JSON.stringify(peek()) ?? ''} at ${(P.x - ROOM.x).toFixed(0)}, ${(P.z - ROOM.z).toFixed(0)}, height ${(P.y - Y()).toFixed(1)}${free ? '' : ', inside something'} ${traces()}`);
  }
  t.ok(!bad.length, `E, a menu, all kinds of keys and a teleport at three moments of the ride, up and down: nobody is stuck in the elevator${bad.length ? `: ${bad.slice(0, 4).join('; ')}` : ''}`);
  // Gone by map from the middle of a hole.
  await up(); { const [x, z] = toWorld(ART[3], -0.75, 0); P.x = x; P.z = z; P.y = Y(); s.run(0.3); s.tap('KeyE'); s.run(0.4); s.tap('Space'); press(0.5); s.run(0.5); await s.go(1500, 300); s.run(0.6); }
  t.ok(!traces() && !inHand() && !stage.scene.getObjectByName('flatiron-room') && !inside(), `a teleport out of a hole leaves nothing behind ${traces()}`);
}

// ------------------------------------------------------------- somebody presses it all --
{
  const bad = [], K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowUp'], once = ['KeyV', 'KeyX', 'KeyR', 'KeyC', 'Digit1', 'KeyT', 'Backspace', 'KeyE'], cam = stage.camera; let secs = 0, games = 0;
  await up();
  for (const h of ART) {
    const [x, z] = toWorld(h, -0.75, 0); if (!inside()) { bad.push('outside'); break; } P.x = x; P.z = z; P.y = Y(); s.run(0.3); if (!/hole/.test(label())) { [P.x, P.z] = at(16.7, 3); P.y = Y(); s.run(0.3); if (/Give/.test(label())) s.tap('KeyE'); P.x = x; P.z = z; P.y = Y(); s.run(0.3); } s.tap('KeyE'); if (!g.act) { bad.push(`hole ${h.id - 10} did not start, "${label()}"`); continue; }
    games++; let clock = 0, phase = '', since = 0; const go = (n) => { for (let i = 0; i < n && g.act; i++) { s.frame(); clock += 1 / 60; if (![P.x, P.y, P.z, P.yaw, ...cam.position.toArray(), cam.rotation.x].every(Number.isFinite)) bad.push('not a number'); if (cam.position.y < Y() - 0.02 || cam.position.y > Y() + 3.5) bad.push(`the camera is at ${(cam.position.y - Y()).toFixed(1)} on hole ${h.id - 10}`); } };
    while (g.act && clock < 9 && bad.length < 9) { const r = rnd(); if (r < 0.55) { I.set('Space', true); go(rnd() < 0.2 ? 3 : 10 + rnd() * 80); I.set('Space', false); } else if (r < 0.72) { const k = K[Math.floor(rnd() * K.length)]; I.set(k, true); go(rnd() * 40); I.set(k, false); } else if (r < 0.77) s.tap(once[Math.floor(rnd() * once.length)]); else if (r < 0.79) { I.active = false; s.run(rnd()); I.active = true; } else go(rnd() * 70); const q = peek(); if (!q) break; if (q.phase !== phase || q.phase === 'aim' || q.phase === 'card') { phase = q.phase; since = clock; } else if (clock - since > 32) { bad.push(`${phase} for ever`); break; } }
    secs += clock; for (let i = 0; i < 3 && g.act; i++) { s.run(0.4); s.tap('KeyE'); } s.run(0.3); if (traces()) bad.push(`hole ${h.id - 10} leaves ${traces()}`); if (!inside()) bad.push(`hole ${h.id - 10} ends outside`);
  }
  t.ok(!bad.length && games === 9, `${games} holes with random hands on the keys, ${secs.toFixed(0)} s${bad.length ? `: ${[...new Set(bad)].slice(0, 5).join('; ')}` : ''}`);
}
t.done();
