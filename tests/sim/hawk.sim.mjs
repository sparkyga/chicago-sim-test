// Ballhawk: where the balls come down, what made-up players of different skill get, that nobody gets stuck, that the street opens again, and a round played with keys.
import { boot, dice, pause, suite } from './boot.mjs';
import { STEP, step } from '../../src/landmarks/baseball/flight';
import { Block } from '../../src/landmarks/hawk/block';
import { PLACES, within } from '../../src/landmarks/hawk/places';
import { BALLS, HEAVE, MEDALS, MOST, Round } from '../../src/landmarks/hawk/round';
import { CLOSED, shutIn } from '../../src/landmarks/street/closed';

const t = suite('hawk'), rnd = dice(2026), { hypot, max, min, sqrt, log, cos, floor, abs } = Math, gauss = () => sqrt(-2 * log(1 - rnd())) * cos(6.2832 * rnd()), mid = (L, q = 0.5) => [...L].sort((a, b) => a - b)[min(L.length - 1, floor(q * L.length))], f1 = (v) => v.toFixed(1);
const s = await boot({ settings: { life: 2 } }), { game: g, world: W, player: P, input: I, store } = s;

/** Players: `late` how far beside the moment they press, `space` how often they think of it, `sees` seconds until they run after the ball has come into sight, `err` how badly they judge it,
 *  `rail` the same for the people at the rail, `arms` how badly they read them. */
const SKILL = { ring: { late: 0.075, space: 0.5 }, sight: { late: 0.06, space: 0.6, sees: 0.4, err: 0.9 }, rail: { late: 0.05, space: 0.8, sees: 0.35, err: 0.7, rail: 0.6, arms: 3 } };
const clear = (x, z, X, Z) => { const d = hypot(X - x, Z - z), n = Math.ceil(d / 0.8); for (let i = 1; i < n; i++) { const u = x + ((X - x) * i) / n, v = z + ((Z - z) * i) / n, y = W.surface(u, v).y; if (W.collision.blocked(u, v, y + 2.4, y + 2.6)) return false; } return true; };
function play(p, k, fps = 60, r = rnd) {
  const R = new Round(W, p, [6 * (r() - 0.5), 6 * (r() - 0.5)], r), me = R.me, q = SKILL[k], G = () => sqrt(-2 * log(1 - r())) * cos(6.2832 * r()); let time = 0, seen = -1, press = false, e = 0, u = 0, still = 0, stuck = 0, ring = 0, hid = 0, where = [];
  while (!R.prepare());
  while (R.phase !== 'over' && time < 240) {
    const w = { x: 0, z: 0, press: false, ago: 0, hold: false, keep: false }, h = R.hit; let to = null;
    if (R.phase === 'lull') { seen = -1; e = G(); u = G(); to = p.start; } else if ((R.phase === 'air' || R.phase === 'loose') && !h.dud) {
      if (seen < 0) seen = R.shown(h.way, me.x, me.z);
      const S = R.grab?.spot ?? h.spot, left = S.t - R.T;
      to = R.phase === 'loose' && (!R.grab || left < 0) ? [R.ball.x, R.ball.z] : left < (R.grab?.rules.ring ?? 2) - 0.25 ? [S.x, S.z] : q.sees && R.T > seen + q.sees ? [S.x + q.err * max(0, left) ** 1.25 * e, S.z + q.err * max(0, left) ** 1.25 * u] : q.rail && R.T > 1.2 + q.rail ? [S.x + q.arms * e, S.z + q.arms * u] : p.start;
      if (R.grab && left < 0.33 && left > 0.02 && !press && me.free) { const [a, b] = me.soon(left), d = hypot(S.x - a, S.z - b); if (d > 1 && d < 2.25 && left < 0.2 + q.late * e && r() < q.space) w.press = press = true; }
      if (left > 0.5) press = false;
    } else if (R.phase === 'throw') { if (R.wind < 0 && !R.flung && R.since > 0.5) { w.press = w.hold = true; e = G(); } else w.hold = R.wind >= 0 && R.wind < HEAVE.wind + q.late * 1.2 * e; }
    if (to) { let [X, Z] = to; if (!clear(me.x, me.z, X, Z)) [X, Z] = [p.start[0], me.z > p.start[1] && Z < p.start[1] ? p.start[1] - 1 : me.z < p.start[1] && Z > p.start[1] ? p.start[1] + 2 : Z]; const dx = X - me.x, dz = Z - me.z, d = hypot(dx, dz); if (d > 0.3) { const j = min(1, d / 1.2); w.x = (dx / d) * j; w.z = (dz / d) * j; } }
    const x0 = me.x, z0 = me.z; R.step(1 / fps, w); time += 1 / fps;
    if (R.grab && R.left < R.grab.rules.ring) { ring++; const a = p.start[2]; if (R.mates.some((m) => { const dx = m.x - me.x, dz = m.z - me.z, back = dx * Math.sin(a) + dz * cos(a); return back > 0.3 && back < 4.5 && abs(dx * cos(a) - dz * Math.sin(a)) < 0.45; })) hid++; }
    still = me.free && hypot(w.x, w.z) > 0.7 && hypot(me.x - x0, me.z - z0) < 0.4 / fps ? still + 1 / fps : 0; if (still > stuck) { stuck = still; where = [me.x, me.z, w.x, w.z]; }
  }
  return { R, time, stuck, ring, hid, where };
}

for (const p of PLACES) {
  await s.put(p.start[0], p.start[1], 0);
  // Real launches, one after the other, until there are 200.
  const balls = []; for (let n = 0; balls.length < 200 && n < 30; n++) { const R = new Round(W, p, [9 * (rnd() - 0.5), 9 * (rnd() - 0.5)], rnd); while (!R.prepare()); for (const h of R.next) if (!h.dud) balls.push([h, R]); }
  const out = balls.filter(([h]) => !within(p.zone, h.spot.x, h.spot.z)), T = balls.map(([h]) => h.spot.t), mph = balls.map(([h]) => hypot(h.ball.vx, h.ball.vy, h.ball.vz) / 0.44704);
  t.ok(balls.length >= 200 && !out.length, `${p.name}: ${balls.length} balls come down in the zone, after ${f1(min(...T))} to ${f1(max(...T))} s, hit at ${min(...mph).toFixed(0)} to ${max(...mph).toFixed(0)} mph`);
  // The ball itself does what was worked out for it.
  let off = 0; for (const [h, R] of balls.slice(0, 25)) { const b = { ...h.ball }, B = new Block(W, p, R.block.wind).reset(); while (b.t < h.spot.t - STEP / 2) step(b, B); off = max(off, hypot(b.x - h.spot.x, b.y - h.spot.y, b.z - h.spot.z)); }
  t.ok(off < 0.02, `the ball agrees with its forecast (${(off * 100).toFixed(1)} cm off at most)`);
  const L = {}; let stuck = 0, ring = 0, hid = 0, where = []; const times = []; for (const [k, n] of [['ring', 14], ['sight', 12], ['rail', 12]]) { L[k] = []; for (let i = 0; i < n; i++) { const q = play(p, k); L[k].push(q.R.points); if (q.stuck > stuck) { stuck = q.stuck; where = q.where; } ring += q.ring; hid += q.hid; times.push(q.time); if (q.R.n !== BALLS || q.R.points > MOST) t.ok(false, `a round of ${q.R.n} balls and ${q.R.points} points`); } }
  t.ok(mid(L.ring) >= 9 && mid(L.ring) <= 17 && mid(L.sight) >= 16 && mid(L.sight) <= 26 && mid(L.rail) >= 23 && mid(L.ring) < mid(L.sight) && mid(L.sight) < mid(L.rail) + 1, `medians: ${mid(L.ring)} for who waits for the ring, ${mid(L.sight)} for who runs when the ball shows, ${mid(L.rail)} for who follows the people at the rail (medals ${MEDALS.join(', ')} of ${MOST})`);
  t.ok(stuck < 1.4, `nobody stands before an obstacle for long (${f1(stuck)} s at most${stuck > 1.4 ? `, at ${where.map(f1).join(' ')}` : ''}), a round takes ${mid(times).toFixed(0)} s`);
  t.ok(hid < ring * 0.03, `behind whoever waits under a ring, where the picture is taken from, one of the regulars stands ${((100 * hid) / ring).toFixed(1)}% of the time`);
  if (p === PLACES[0]) { const same = [30, 60, 144].map((f) => mid(Array.from({ length: 9 }, (_, i) => play(p, 'sight', f, dice(900 + i)).R.points))); t.ok(max(...same) - min(...same) <= 5, `about the same at 30, 60 and 144 pictures a second: ${same.join(', ')}`); }

  // Running about without any plan, everywhere, for five minutes: one always gets on.
  { const R = new Round(W, p, [0, 0], rnd), m = R.me; let a = 0, n = 0, still = 0, worst = 0, vaults = 0, was = 'run', x = m.x, z = m.z; for (let i = 0; i < 18000; i++) { if (n-- <= 0) { a = rnd() * 6.2832; n = 20 + rnd() * 90; } m.step(1 / 60, cos(a), Math.sin(a)); if (m.doing === 'vault' && was !== 'vault') vaults++; was = m.doing; if (hypot(m.x - x, m.z - z) > 0.8) { x = m.x; z = m.z; still = 0; } else worst = max(worst, still += 1 / 60); }
    t.ok(worst < 9 && !W.collision.blocked(m.x, m.z, m.y + 0.8, m.y + 1.6), `five minutes of running about: never longer than ${f1(worst)} s in one place, ${vaults} jumps over cars`); }
}

// The street, with cars and people in it that would like to go on.
{
  const p = PLACES[0]; await s.put(p.start[0], p.start[1] - 10, 0); for (let i = 0; i < 300 && !g.street.ready; i++) await pause(5); s.frame();
  const { traffic: C, net: N, walkers: F } = g.street, own = [], near = []; N.near(p.start[0], p.start[1], 90, near);
  for (const l of near) for (const w of [l * 2, l * 2 + 1]) { const k = N.first(w); if (k < 0) continue; const Q = N.path(k); let n = 0; for (let i = 0; i < Q.n; i++) if (shutIn(p.shut, Q.x[i], Q.z[i])) n++; if (n) own.push(w); }
  const feed = []; for (let k = 0; k < N.tracks; k++) for (let m = N.m0[k]; m < N.m0[k + 1]; m++) if (own.includes(N.way[N.out[m]]) && !own.includes(N.way[k]) && !feed.includes(k)) feed.push(k);
  for (const w of own) for (const f of [0.25, 0.5, 0.75]) g.street.dress(C.put(N.first(w), N.path(N.first(w)).len * f, 0));
  const inside = () => [C.cars.filter((c) => shutIn(p.shut, c.x, c.z)).length, F.all.filter((w) => shutIn(p.shut, w.p.x, w.p.z)).length], was = inside();
  await s.put(p.chair[0] - 1.3, p.chair[1] - 0.6, 0); s.run(0.3);
  t.ok(g.prompts.current?.label === 'Pick up the glove', 'at the chair one is asked to pick up the glove');
  s.tap('KeyE'); s.frame(); let most = [0, 0], sent = 0;
  for (let i = 0; i < 12; i++) { for (const k of feed) if (g.street.dress(C.put(k, N.path(k).len * 0.55, 0))) sent++; s.run(1, () => { most = most.map((v, j) => max(v, inside()[j])); }); }
  t.ok(was[0] > 1 && !most[0] && !most[1] && sent > 8, `${was[0]} cars are gone from the street, none of ${sent} more turns into it, nobody strolls through`);
  s.tap('KeyE'); s.run(0.3);
  t.ok(!CLOSED.box && !C.shut.size && !g.act && !g.stage.scene.children.find((o) => o.name === 'hawk').visible, 'E opens it again and puts everything away');
}

// Leaving at any moment, by key or by a jump on the map.
{
  const p = PLACES[0], H = g.hawk; let bad = 0; const seen = [];
  for (let i = 0; i < 14; i++) {
    await s.put(p.chair[0] - 1.3, p.chair[1] - 0.6, 0); s.run(0.2); s.tap('KeyE'); if (!g.act) { bad++; continue; }
    s.run(0.2 + i * 0.9); const R = H.peek().round; seen.push(R.phase); if (i % 3 === 1) { I.set('Space', true); s.run(0.05); I.set('Space', false); }
    if (i % 2) g.arrive(p.start[0] + 30, p.start[1]); else { for (let n = 0; g.act && n < 3; n++) s.tap('KeyE'); }
    s.run(0.2); if (g.act || CLOSED.box || H.peek().round || g.stage.zoom || !g.avatar.part('head').visible || g.avatar.hand(1).children.some((o) => o.name === 'glove') || H.peek().live.rail.length) bad++;
  }
  t.ok(!bad, `left ${seen.length} times, in ${[...new Set(seen)].join(', ')}: nothing stays behind`);
  const x = P.x, z = P.z; s.hold('KeyW', 1); t.ok(hypot(P.x - x, P.z - z) > 0.8, 'and one walks on');
}

// A round with keys: whoever runs to the ring gets something, it is kept, and Space plays again.
{
  const p = PLACES[0], H = g.hawk, K = ['KeyW', 'KeyS', 'KeyA', 'KeyD'], old = Math.random; Math.random = dice(77); await s.put(p.chair[0] - 1.3, p.chair[1] - 0.6, 0); s.run(0.2); s.said.length = 0; s.tap('KeyE');
  let time = 0, turn = 0, yaw = null, pic = [0, 0, 0]; const cam = g.stage.camera, v = cam.position.clone(), see = (x, y, z) => { v.set(x, y, z).project(cam); return v.z < 1 && abs(v.x) < 1 && abs(v.y) < 1; };
  while (H.peek().round.phase !== 'over' && time < 160) {
    const R = H.peek().round, E = H.peek().eye, S = R.grab?.spot, to = R.phase === 'loose' && !S ? [R.ball.x, R.ball.z] : (R.phase === 'air' || R.phase === 'loose') && S && R.T > 1.8 ? [S.x, S.z] : R.phase === 'lull' ? p.start : null, on = [];
    if (to) { const dx = to[0] - R.me.x, dz = to[1] - R.me.z, d = hypot(dx, dz), a = E.yaw + E.off, f = -dx * Math.sin(a) - dz * cos(a), r = dx * cos(a) - dz * Math.sin(a); if (d > 0.45) { if (f > d * 0.38) on.push('KeyW'); if (f < -d * 0.38) on.push('KeyS'); if (r > d * 0.38) on.push('KeyD'); if (r < -d * 0.38) on.push('KeyA'); } }
    for (const k of K) I.set(k, on.includes(k)); I.set('Space', R.phase === 'throw' && R.since > 0.6 && !R.flung && R.wind < HEAVE.wind); s.frame(); time += 1 / 60;
    const y = cam.rotation.y; if (R.phase === 'air') { if (yaw !== null) turn = max(turn, abs(Math.atan2(Math.sin(y - yaw), cos(y - yaw))) * 60 * 57.3); yaw = y; if (R.grab && R.left < 1.2 && R.left > 0.1) { cam.updateMatrixWorld(); pic[0]++; pic[1] += see(S.x, R.me.y, S.z); pic[2] += see(R.me.x, R.me.y + 1.2, R.me.z); } } else yaw = null;
  }
  for (const k of K) I.set(k, false); const R = H.peek().round, d = store.data; Math.random = old;
  t.ok(R.phase === 'over' && R.points > 10 && R.marks.length === BALLS && d.best.hawk === R.points, `with keys: ${R.points} points in ${time.toFixed(0)} s, ${R.marks.map((m) => m.how).join(' ')}`);
  t.ok(turn < 62 && pic[1] > pic[0] * 0.9 && pic[2] > pic[0] * 0.95, `the camera turns ${turn.toFixed(0)}° a second at most; ring and figure are in the picture ${((100 * pic[1]) / pic[0]).toFixed(0)}% and ${((100 * pic[2]) / pic[0]).toFixed(0)}% of the last second`);
  const fly = R.marks.filter((m) => m.how === 'fly').length, back = R.marks.some((m) => m.back);
  t.ok(g.quests.has('glovework') === fly >= 5 && g.quests.has('sender') === back, `${fly} on the fly, ${back ? 'one thrown back' : 'none thrown back'}: the quests know`);
  s.run(1.2); s.tap('Space'); s.run(0.3); t.ok(H.peek().round.phase !== 'over' && H.peek().round.points === 0, 'Space plays again'); s.tap('KeyE');
}
t.done();
