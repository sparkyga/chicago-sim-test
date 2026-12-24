// Strikeout: what made-up pitchers of different skill get, the same at every speed of pictures, the rules, games with keys and with a controller, leaving at any moment, an old save.
import { boot, dice, suite } from './boot.mjs';
import { where } from '../../src/landmarks/baseball/catch';
import { STEP, step } from '../../src/landmarks/baseball/flight';
import { Duel, GLOVE, KINDS, MEDALS, RUNS, SPOT, WIND } from '../../src/landmarks/strikeout/duel';
import { BOX, Frame, LINE, YARDS } from '../../src/landmarks/strikeout/places';

const t = suite('odds'), rnd = dice(1908), { hypot, max, min, sqrt, log, cos, floor, abs } = Math, mid = (L, q = 0.5) => [...L].sort((a, b) => a - b)[min(L.length - 1, floor(q * L.length))], f1 = (v) => v.toFixed(1);
const old = { version: 1, best: { putt: 21, wrigley: 3 }, medals: { wrigley: 1 }, counts: {} }, s = await boot({ save: old }), { game: g, world: W, player: P, input: I, store } = s;
const up = (y) => (y > BOX.mid ? (y - BOX.mid) / (SPOT.high - BOX.mid) : (y - BOX.mid) / (BOX.mid - SPOT.low));

/** Which pitch, and where: down the middle for ever; anything to the corners; one who thinks of what the batter has just seen, and lets them chase. */
const PLAN = {
  middle: () => ['heater', 0, BOX.mid], corners: (r) => [KINDS[floor(r() * 4)], r() < 0.5 ? -0.2 : 0.2, r() < 0.5 ? 0.58 : 1.03],
  thinking: (r, m, S, B) => { const k = m.t > 0.68 ? 'heater' : r() < 0.5 ? 'letup' : 'curve', x = m.x > 0 ? -0.2 : 0.2, y = m.y > BOX.mid ? 0.57 : 1.03; return S === 2 && B < 2 && r() < 0.6 ? [k, x * 1.6, y < BOX.mid ? 0.4 : 1.2] : [k, x, y]; },
};
/** A whole game; `ms` is how far beside the moment they let go. */
function play(yard, plan, ms, fps = 60, r = rnd) {
  const d = new Duel(W, yard, [4 * (r() - 0.5), 4 * (r() - 0.5)], r), G = () => sqrt(-2 * log(1 - r())) * cos(6.2832 * r()), q = { d, time: 0, hits: 0, chances: 0, caught: 0 }; let aim = [0, 0], e = 0, late = 0, was = '', did = false;
  d.say = (k) => { if (k === 'bat') { q.hits++; did = false; late = 0.07 * G() * (r() < 0.88 ? 1 : 9); if (d.play.spot) q.chances++; } if (k === 'caught') q.caught++; };
  while (d.phase !== 'over' && q.time < 1500) {
    const w = { sx: aim[0], sy: aim[1], hold: false, press: false, ago: 0 };
    if (d.phase !== was) { was = d.phase; if (was === 'set') { const [k, x, y] = PLAN[plan](r, d.hitter, d.strikes, d.balls); d.kind = k; aim = [x / SPOT.side, up(y)]; e = (ms / 1000) * G(); w.sx = aim[0]; w.sy = aim[1]; } }
    if (d.phase === 'set' && d.t > 0.35) w.press = w.hold = true; else if (d.phase === 'wind') { const left = WIND + e - d.t; w.hold = left > 1 / fps; w.ago = max(0, 1 / fps - left); } else if (d.phase === 'play' && !did && d.coming < 0.5 && d.coming < 1 / fps - late) w.press = did = true;
    d.step(1 / fps, w); q.time += 1 / fps;
  }
  return q;
}

for (const y of YARDS) {
  const F = new Frame(y); await s.put(F.x(LINE + 2, 0), F.z(LINE + 2, 0));
  const L = {}, all = []; for (const [k, n, ms] of [['middle', 9, 20], ['corners', 15, 30], ['thinking', 15, 30]]) { L[k] = Array.from({ length: n }, () => { const q = play(y, k, ms); all.push(q); return q.d.ks.length; }); }
  const own = all[0].d.block.cars.filter((c) => y.cars.some(([u, v]) => hypot(c.x - F.x(u, v), c.z - F.z(u, v)) < 0.1 && c.cabin)).length; t.ok(own === y.cars.length, `${y.name}: ${own} of ${y.cars.length} cars that a ball can hit`);
  const N = all.reduce((a, q) => a + q.d.thrown, 0), T = all.reduce((a, q) => a + q.time, 0), C = all.reduce((a, q) => a + q.chances, 0), H = all.reduce((a, q) => a + q.hits, 0);
  t.ok(mid(L.middle) <= 1 && mid(L.corners) >= 2 && mid(L.corners) <= 5 && mid(L.thinking) >= 5 && mid(L.thinking) <= 9 && mid(L.corners) < mid(L.thinking), `${y.name}: strikeouts in the middle of all games: ${mid(L.middle)} for heaters down the middle, ${mid(L.corners)} for anything to the corners, ${mid(L.thinking)} for who thinks (medals ${MEDALS.join(', ')}; the best game had ${max(...L.thinking)})`);
  t.ok(T / N > 3 && T / N < 5.6 && C / H > 0.08 && C / H < 0.5, `${f1(T / N)} s a pitch, ${((100 * C) / H).toFixed(0)}% of the balls in play can be caught`);
  // What is worked out when the bat meets the ball is what the ball does.
  let off = 0, n = 0; for (let i = 0; i < 40 && n < 25; i++) { const q = play(y, 'middle', 60, 60, dice(i)), p = q.d.play; if (!p) continue; n++; const b = { ...p.ball }, w = [0, 0, 0, 0], T = min(p.way.end.t, 2.4); q.d.block.reset(); while (b.t < T - STEP / 2) step(b, q.d.block); where(p.way, T, w); off = max(off, hypot(b.x - w[0], b.y - w[1], b.z - w[2])); }
  t.ok(n > 9 && off < 0.6, `the ball goes where it was worked out (${n} hits, ${(off * 100).toFixed(0)} cm off at most)`);
}
const Y = YARDS[0], F = new Frame(Y); await s.put(F.x(LINE + 1.2, 0.5), F.z(LINE + 1.2, 0.5), F.yaw(-1, 0));

// The same at every speed.
{
  const L = [30, 60, 144].map((f) => mid(Array.from({ length: 11 }, (_, i) => play(Y, 'thinking', 30, f, dice(300 + i)).d.ks.length)));
  t.ok(max(...L) - min(...L) <= 3, `about the same at 30, 60 and 144 pictures a second: ${L.join(', ')}`);
  const e = [30, 60, 144].flatMap((f) => [-0.06, -0.015, 0, 0.018, 0.05].map((off) => { const d = new Duel(W, Y, [0, 0], dice(4)); while (d.phase !== 'set') d.step(1 / f, { sx: 0, sy: 0, hold: false, press: false, ago: 0 }); const ago = 0.4 / f; d.step(1 / f, { sx: 0, sy: 0, hold: true, press: true, ago }); let T = ago; const up_ = WIND + off; while (T + 1 / f < up_) { d.step(1 / f, { sx: 0, sy: 0, hold: true, press: false, ago: 0 }); T += 1 / f; } T += 1 / f; d.step(1 / f, { sx: 0, sy: 0, hold: false, press: false, ago: T - up_ }); return abs(d.pitch.e - off); }));
  t.ok(max(...e) < 0.002, `letting go counts to the millisecond at any speed (${(1000 * max(...e)).toFixed(1)} ms off at most)`);
}
// The rules: forced balls and strikes.
{
  const idle = { sx: 0, sy: 0, hold: false, press: false, ago: 0 }, d = new Duel(W, Y, [0, 0], dice(9)), pitch = (o) => { while (d.phase !== 'set' && d.phase !== 'over') d.step(1 / 60, idle); d.pitch = { kind: 'heater', ax: 0, ay: BOX.mid, x: 0, y: BOX.mid, t: 0.56, hang: 0, e: 0, go: false, late: 0, hit: null, ...o }; d.phase = 'pitch'; d.t = 0; d.done = false; while (d.phase === 'pitch') d.step(1 / 60, idle); return d.call; };
  const looked = [pitch({}), pitch({}), pitch({})], swung = [pitch({ go: true }), pitch({ go: true, y: 0.2 }), pitch({ x: 0.4, go: true })];
  t.ok(looked.join() === 'looking,looking,klooking' && swung.join() === 'strike,strike,k' && d.ks.join() === 'true,false', `three strikes are a strikeout, looking or not (${looked.join(', ')}; ${swung.join(', ')})`);
  const w = [pitch({ x: 0.3 }), pitch({ y: 1.2 }), pitch({ y: 0.4 }), pitch({ x: -0.3 })].join(); t.ok(w === 'ball,ball,ball,walk' && d.on.join() === 'true,false,false' && d.n === 3, 'four balls are first base');
  d.advance(2); const a = d.on.join(); d.advance(1); const b = d.on.join() + d.runs; d.advance(4); t.ok(a === 'false,true,true' && b === 'true,false,true1' && d.runs === 4, `ghosts walk on: a double, a single, a home run make ${d.runs} runs`);
}

// With keys, as a person would: the spot, the button, a catch now and then.
const K = ['KeyW', 'KeyA', 'KeyS', 'KeyD'], S_ = g.strikeout, G = () => sqrt(-2 * log(1 - rnd())) * cos(6.2832 * rnd());
async function begin() { await s.put(F.x(LINE + 1.2, 0.5), F.z(LINE + 1.2, 0.5), F.yaw(-1, 0)); s.run(0.2); s.tap('KeyE'); return !!g.act; }
/** One frame of somebody who thinks. `hold` puts the button down or up, `spot` says where the spot goes. */
function thinker(hold, spot, change) {
  let was = '', e = 0, late = 0; const far = [];
  return Object.assign(() => {
    const d = S_.peek().duel; if (!d) return;
    if (d.phase !== was) { was = d.phase; if (was === 'set') { const [k, x, y] = PLAN.thinking(rnd, d.hitter, d.strikes, d.balls); for (let i = 0; i < 4 && d.kind !== k; i++) change(); spot(x / SPOT.side, up(y)); e = 0.02 * G(); late = 0.05 * G(); } }
    if (d.phase === 'set') hold(d.t > 0.3); else if (d.phase === 'wind') hold(d.t < WIND + e - 1 / 120); else if (d.phase === 'play' && d.play.spot) { hold(d.coming < -late && d.coming > -0.3); if (d.coming >= 0 && d.coming < 1 / 60) far.push(hypot(P.x - d.play.spot.x, P.z - d.play.spot.z)); } else hold(false);
  }, { far });
}
{
  t.ok(!store.data.best.strikeout && store.data.best.putt === 21, 'a save from before has no record here, and keeps its own');
  await s.put(F.x(LINE + 1.2, 0.5), F.z(LINE + 1.2, 0.5), F.yaw(-1, 0)); s.run(0.2); t.ok(g.prompts.current?.label === 'Pitch to the box', 'at the line one is asked to pitch'); s.tap('KeyE');
  const x = F.x(LINE, 0), z = F.z(LINE, 0), T = thinker((on) => I.set('Space', on), (a, b) => { const w = [b > 0.2, a < -0.2, b < -0.2, a > 0.2]; K.forEach((k, i) => I.set(k, w[i])); }, () => s.tap('KeyF')); let time = 0, away = 0;
  while (S_.peek().duel?.phase !== 'over' && time < 900) { T(); s.frame(); time += 1 / 60; const d = S_.peek().duel; if (d.phase === 'wind' && d.t > 0.1) away = max(away, hypot(P.x - x, P.z - z)); }
  for (const k of [...K, 'Space']) I.set(k, false); const d = S_.peek().duel;
  t.ok(d.runs === RUNS && d.ks.length > 1 && store.data.best.strikeout === d.ks.length, `with keys: ${d.ks.length} strikeouts, ${d.n + 1} batters, ${d.thrown} pitches in ${time.toFixed(0)} s, and it is kept`);
  s.run(1.2); s.tap('Space'); s.run(0.3); t.ok(S_.peek().duel.phase !== 'over' && !S_.peek().duel.thrown, 'Space plays again');
  // On, until enough balls came back to the pitcher.
  for (let i = 0; T.far.length < 5 && i < 60 * 900; i++) { const e = S_.peek().duel; if (e.phase === 'over') { I.set('Space', false); s.run(1.2); s.tap('Space'); s.run(0.2); continue; } if (e.phase === 'set') e.runs = 0; T(); s.frame(); if (e.phase === 'wind' && e.t > 0.1) away = max(away, hypot(P.x - x, P.z - z)); }
  for (const k of [...K, 'Space']) I.set(k, false); t.ok(away < 0.15 && T.far.length >= 5 && T.far.every((v) => v <= 1.05), `the pitcher is back at the line for every pitch, and within reach of the ball for ${T.far.length} that came back (${f1(max(0, ...T.far))} m off at most, arms reach 1.05)`); s.tap('KeyE'); s.run(0.2); t.ok(!g.act && !S_.peek().duel, 'E ends it');
}
// With a controller: the left stick is the spot, A pitches, RB changes the pitch, X leaves. The mouse moves the spot, and it stays there.
{
  const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G_ = { mapping: 'standard', connected: true, buttons: B, axes: [0, 0, 0, 0] }, had = navigator.getGamepads; Object.defineProperty(navigator, 'getGamepads', { value: () => [G_], configurable: true, writable: true });
  const press = (i, on) => { B[i].pressed = on; B[i].value = on ? 1 : 0; }, frame = () => { I.poll(1 / 60); s.frame(); }, hit = (i) => { press(i, true); frame(); press(i, false); frame(); };
  await s.put(F.x(LINE + 1.2, 0.5), F.z(LINE + 1.2, 0.5), F.yaw(-1, 0)); s.run(0.2); hit(2); const d = S_.peek().duel, L = [];
  const T = thinker((on) => press(0, on), (a, b) => { G_.axes[0] = a * 0.84 + 0.16 * Math.sign(a); G_.axes[1] = -(b * 0.84 + 0.16 * Math.sign(b)); }, () => hit(5));
  for (let i = 0; i < 60 * 60 && d.thrown < 8; i++) { T(); frame(); if (d.phase === 'pitch' && d.t < 0.02) L.push(d.pitch); }
  t.ok(d.thrown >= 8 && L.every((p) => abs(p.ax) > 0.1) && L.some((p) => p.ay > 0.9) && new Set(L.map((p) => p.kind)).size > 1, `with a controller: ${d.thrown} pitches, ${new Set(L.map((p) => p.kind)).size} kinds, ${d.ks.length} strikeouts`);
  G_.axes.fill(0); press(0, false); for (let i = 0; i < 90; i++) frame(); hit(2); frame(); t.ok(!g.act, 'X leaves');
  Object.defineProperty(navigator, 'getGamepads', { value: had, configurable: true, writable: true }); I.poll(0.01);
  await begin(); s.run(0.6); I.turn(120, 0); s.frame(); s.run(0.8); const x1 = S_.peek().duel.spot.x; s.run(0.8); const x2 = S_.peek().duel.spot.x; t.ok(x1 > 0.2 && abs(x2 - x1) < 0.03, `the mouse moves the spot ${f1(x1 * 100)} cm, and it stays`); s.tap('KeyE');
}
// Wherever a ball is hit, one sees it: from over the windows, or from behind the pitcher when it comes right back.
{
  const C = s.stage.camera, was = C.aspect, lens = s.stage.lens, v = C.position.clone(), see = (x, y, z) => { C.updateMatrixWorld(); v.set(x, y, z).project(C); return v.z < 1 && abs(v.x) < 1 && abs(v.y) < 1; }, say = [], felt = []; navigator.vibrate = (n) => felt.push(n); s.stage.lens = () => { C.fov = s.settings.fov + s.stage.zoom; C.updateProjectionMatrix(); };
  for (const [name, aspect] of [['wide', 1.78], ['upright', 0.46]]) {
    C.aspect = aspect; g.hud.touch = aspect < 1; await begin(); let hits = 0, on = 0, all = 0, me = 0, had = 0;
    for (let q = 0; hits < 36 && q < 60000; q++) {
      const d = S_.peek().duel; if (d.phase !== 'set') { d.runs = 0; d.on = [false, false, false]; d.n = min(d.n, 6); s.frame(); continue; }
      d.pitch = { kind: 'heater', ax: 0, ay: 0.8, x: 0, y: 0.8, t: 0.56, hang: 0, e: 0, go: true, late: 0, hit: { v: 30 + 45 * rnd(), up: -8 + 60 * rnd(), side: -44 + 88 * rnd() } }; d.phase = 'pitch'; d.t = d.due(d.pitch) - 0.01; d.done = false; s.frame(); if (d.phase !== 'play') continue; hits++;
      while (d.phase === 'play') { s.frame(); const b = S_.peek().ball; if (d.phase !== 'play' || d.t < 0.15) continue; all++; if (see(b.x, b.y, b.z)) on++; if (d.play.spot && d.coming > 0) { had++; if (see(P.x, P.y + 1, P.z)) me++; } }
    }
    say.push([name, on / all, me / had, hits]); s.tap('KeyE');
  }
  g.hud.touch = false; delete navigator.vibrate; const shook = felt.filter((n) => n === 14).length; t.ok(shook === say[1][3], `a phone gives a small knock at every hit, and nothing else does (${shook} of ${say[1][3]})`);
  C.aspect = was; s.stage.lens = lens; t.ok(say.every(([, a, b]) => a > 0.93 && b > 0.9), `after a hit the ball is in the picture ${say.map(([n, a, b]) => `${(100 * a).toFixed(0)}% of the time on ${n === 'wide' ? 'a wide' : 'an upright'} screen (the pitcher who can have it ${(100 * b).toFixed(0)}%)`).join(', ')}`);
}
// Leaving at any moment, by key or by a jump on the map.
{
  let bad = 0; const seen = [], T = thinker((on) => I.set('Space', on), () => {}, () => {}), count = () => g.stage.scene.children.length + S_.peek().live.people.all.length; await begin(); s.tap('KeyE'); s.run(0.2); const was = count();
  for (let i = 0; i < 18; i++) {
    if (!(await begin())) { bad++; continue; }
    if (i === 17) S_.peek().duel.runs = 2;
    const most = i === 17 ? 200 : 0.3 + i * 1.13; s.run(most, () => { T(); return S_.peek().duel.phase === 'over'; }); seen.push(S_.peek().duel.phase);
    if (i % 2) g.arrive(F.x(60, 0), F.z(60, 0)); else s.tap('KeyE'); I.set('Space', false); s.run(0.3);
    if (g.act || S_.peek().duel || g.stage.zoom || !g.avatar.part('head').visible || S_.peek().batters.length || count() !== was || g.stage.scene.children.find((o) => o.name === 'strikeout').visible) bad++;
  }
  t.ok(!bad, `left ${seen.length} times, in ${[...new Set(seen)].join(', ')}: nothing stays behind`);
  const x = P.x, z = P.z; s.hold('KeyW', 1); t.ok(hypot(P.x - x, P.z - z) > 0.8, 'and one walks on');
}
// A yard without a parked car still has the row for them. Without colours its shader cannot be built, and the browser complains.
{ const bare = []; for (const y of YARDS) { { const q = new Frame(y); await s.go(q.x(8, 0), q.z(8, 0)); } s.run(0.5); g.stage.scene.traverse((o) => { if (o.isInstancedMesh && o.material.name === 'car' && !o.instanceColor) bare.push(y.name); }); }
  t.ok(!bare.length, `the cars in all ${YARDS.length} yards have a colour, even where there are none${bare.length ? `, but not at ${[...new Set(bare)].join(', ')}` : ''}`); }
void GLOVE; t.done();
