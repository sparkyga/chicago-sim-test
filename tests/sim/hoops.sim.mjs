// Basketball as somebody plays it: honest gold, six places with everything on them, the same at any frame rate, and nothing left behind whenever one stops.
import { Ball, bank, glass, RIM, shoot } from '../../src/landmarks/courts/ball';
import { palm } from '../../src/landmarks/courts/moves';
import { PARKS, spot } from '../../src/landmarks/courts/parks';
import { golden, HOW, STYLES } from '../../src/landmarks/courts/shots';
import { boot, dice, suite } from './boot.mjs';

const t = suite('hoops'), rnd = dice(Number(process.env.SIM_SEED ?? 4)), { sin, cos, atan2, hypot, abs, max, min } = Math, list = (a) => (a.length ? `: ${a.slice(0, 10).join('; ')}${a.length > 10 ? ` and ${a.length - 10} more` : ''}` : '');

// ------------------------------------------------------------- the gold --
{
  const hoop = { x: 0, y: RIM, z: 0, dx: 1, dz: 0, back: 1.9 }, ball = new Ball([hoop], { y: () => 0, bounce: () => 1 }), off = [], rows = [];
  /** How many of n throws go in that are let go in one half of the gold. */
  const rate = (kind, d, half, n = 260) => {
    let made = 0;
    for (let i = 0; i < n; i++) {
      const a = (rnd() - 0.5) * 2, k = d - 0.31, x = cos(a) * k, z = sin(a) * k, g = golden(kind, d), late = half * g * rnd();
      ball.place(x, 2.2, z);
      if (kind === 'glass') { const w = bank(hoop, x, 2.2, z); if (!w) continue; glass(ball, w, late / g, 0, rnd); } else shoot(ball, hoop, { late: (late / g) * (golden('jump', d)), aside: 0, feet: 0, steep: HOW[kind].steep }, rnd);
      for (let s = 0; s < 240 && !ball.made; s++) { ball.step(1 / 60); if (ball.touches.some((q) => q.what === 'floor')) break; ball.touches.length = 0; }
      ball.touches.length = 0; if (ball.made) made++;
    }
    return Math.round((100 * made) / n);
  };
  for (const kind of [...STYLES, 'glass']) for (const d of kind === 'jump' ? [2.5, 3.5, 4.2, 5, 6] : kind === 'glass' ? [2.5, 3.5, 4.4] : [2.5, 3.5, 5]) { const a = rate(kind, d, -1), b = rate(kind, d, 1); rows.push(`${HOW[kind].say} ${d} m ${a}/${b}`); if (min(a, b) < 75 || abs(a - b) > 15) off.push(rows.at(-1)); }
  t.ok(!off.length, `both halves of the gold are worth about the same: ${rows.join(', ')}${off.length ? `. NOT ${off.join(', ')}` : ''}`);
}

// ------------------------------------------------------------ the game --
const left = [];
/** E, and once more if the game asks. */
const out = () => { s.tap('KeyE'); s.run(0.1); if (H.round && H.round.sure > 0) { if (!/ again ends /.test(g.act.title)) left.push(`E asks nothing: "${g.act.title}"`); s.tap('KeyE'); } s.run(0.7); };
const s = await boot({ radius: 170, settings: { life: 0 }, save: { best: { hoops: 48 }, counts: { 'rounds:hoops': 12, 'paid:hoops': 0 } } }), { game: g, player: P, input, store, world: W } = s;
Math.random = dice(3);
const part = (id, k) => { for (const m of g.sites.live.get(`courts:${id}`)?.root.children ?? []) if (m.userData[k]) return m.userData[k]; return null; };
let H, Y, K, C;
const put = (x, z, yaw = P.yaw) => { P.x = x; P.z = z; P.y = W.floor(x, z, C.y(0, 0) + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.grounded = true; };
const at = (h, d, turn = 0) => { const a = atan2(h.dz, h.dx) + turn, x = h.x + cos(a) * d, z = h.z + sin(a) * d; put(x, z, atan2(x - h.x, z - h.z)); P.pitch = 0.1; };
const go = async (p) => { const q = g.sites.list.find((e) => e.id === `courts:${p.id}`); await s.put(q.x, q.z, 0); H = part(p.id, 'hoops'); Y = part(p.id, 'yard'); K = part(p.id, 'corner'); C = Y.courts[p.court]; return K; };
t.ok(g.games.best('hoops') === 48 && g.games.medal('hoops') === 3, `an old save with 48 in a row keeps it (${g.games.best('hoops')})`);

/** Time passes for the game alone. */
const base = g.each.length, quick = (dt) => { g.act?.update(dt); H.each(dt); for (const f of g.each.slice(base)) f(dt); input.endFrame(); };
/** Play whatever is on until `done`: presses in the gold, `sd` seconds unsteady. */
function play(done, { frame = quick, dt = 1 / 60, sd = 0, most = 400 } = {}) {
  const G = K.goat; let want = 0, was = '', placed = false, time = 0, up = 0;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * cos(6.2832 * rnd());
  for (; time < most && !done(); time += dt) {
    const goat = H.round === G, act = goat && (G.phase === 'answer' || G.phase === 'call'), runs = /layup|dunk/.test(H.round?.style ?? ''), now = goat ? G.phase + G.calls : '';
    if (now !== was) { was = now; placed = false; }
    input.set('KeyW', false); input.set('ShiftLeft', false);
    if (H.state === 'load' && H.move) { if (H.move.t + dt >= H.move.rise + 0.01 + want) input.set('Space', false); up = 0; } else if (H.state === 'hands' && (!goat || act)) {
      if (act && !placed) { placed = true; if (G.phase === 'answer' && !runs) put(G.called.x, G.called.z, G.called.yaw); else at(G.hoop, runs ? 6 : 4); }
      const h = H.round?.hoop; up += dt;
      if (runs) { P.yaw = atan2(P.x - h.x, P.z - h.z); input.set('KeyW', true); input.set('ShiftLeft', G.style === 'dunk'); }
      if (up > 0.12 && (H.round?.ready ?? true) && (!runs || (hypot(P.x - h.x, P.z - h.z) < 3 && hypot(P.vx, P.vz) > (G.style === 'dunk' ? 4 : 2.6)))) { want = sd * gauss(); input.set('Space', true); }
    } else input.set('Space', goat && G.skips && !input.held('Space'));
    frame(dt);
  }
  for (const k of ['Space', 'KeyW', 'ShiftLeft']) input.set(k, false);
  return time;
}

// At all six places: the pin, the ball, the board, the crates and the regular, all of it played to the end.
const wrong = [], told = [];
for (const p of PARKS) {
  await go(p);
  const pin = g.games.list.find((q) => q.id === 'hoops').spots.find((q) => q.name === p.name), B = Y.balls[p.court], no = (x) => wrong.push(`${p.name}: ${x}`);
  put(pin.x, pin.z); s.run(0.3);
  if (hypot(P.x - pin.x, P.z - pin.z) > 0.05) no(`something pushes at the pin`);
  if (hypot(B.x - pin.x, B.z - pin.z) > 2.6) no(`${hypot(B.x - pin.x, B.z - pin.z).toFixed(1)} m from the pin to the ball`);
  const face = atan2(pin.x - pin.look[0], pin.z - pin.look[1]), seen = (x, z) => abs(atan2(sin(atan2(pin.x - x, pin.z - z) - face), cos(atan2(pin.x - x, pin.z - z) - face)));
  { const h = C.hoops[p.hoop], [x, z] = spot(p, C, 'board'); if (max(seen(h.x, h.z), seen(x, z)) > 0.62) no(`ring and board are ${(seen(h.x, h.z) * 57).toFixed(0)} and ${(seen(x, z) * 57).toFixed(0)} degrees off the view from the pin`); }
  // The ball: walk up to it, E, shoot from the line, E.
  put(B.x - 0.8, B.z); s.run(0.2); s.tap('KeyE'); s.run(0.5);
  if (g.act?.title !== 'Shooting hoops') no(`the ball cannot be picked up (${g.prompts.current?.label})`); else {
    let made = 0; H.onShot.push((q) => { if (q.made) made++; }); H.run = 0;
    for (let i = 0; i < 4; i++) { at(C.hoops[p.hoop], 4.2, (i - 1.5) * 0.3); s.run(0.2); play(() => H.state === 'loose', { frame: s.frame, most: 3 }); s.run(6, () => H.state === 'hands'); if (H.state !== 'hands') { put(H.ball.x, H.ball.z); s.run(1); } }
    H.onShot.pop();
    if (made < 3) no(`${made} of 4 well-timed shots go in`);
    s.tap('KeyE');
  }
  if (p.crates) {
    const [x, z] = spot(p, C, 'board'), [bx, bz] = spot(p, C, 'ball'), l = hypot(bx - x, bz - z); put(x + ((bx - x) / l) * 1.2, z + ((bz - z) / l) * 1.2); s.run(0.2);
    if (g.prompts.current?.label !== 'Set out five crates') no(`the board offers "${g.prompts.current?.label}"`);
    s.tap('KeyE'); s.run(0.5);
    if (H.round !== K.crates) no('the crates do not come'); else { play(() => K.crates.phase === 'card'); told.push(`${p.name} ${K.crates.points}`); if (K.crates.n !== 25 || K.crates.points < 12) no(`${K.crates.n} balls, ${K.crates.points} points`); s.run(0.8); s.tap('Space'); play(() => K.crates.n === 2, { most: 30 }); if (K.crates.n !== 2) no('Space does not set the crates out again'); out(); if (g.act) no('the crates do not end'); }
    if (g.act) no('the crates do not end');
  }
  // The regular: talk, then Goat, to the last letter.
  const r = K.regular; s.run(12, () => r.has && !r.swing);
  for (let i = 0; i < 8 && !g.prompts.current?.label.startsWith('Talk to'); i++) { put(r.x + 1.3 * cos(i * 0.8), r.z + 1.3 * sin(i * 0.8)); s.run(0.4); }
  // Nobody walks through them, from any side.
  for (const a of [0, 1.57, 3.14, 4.71]) { put(r.x + sin(a) * 1.4, r.z + cos(a) * 1.4, a); let close = 9; s.hold(['KeyW'], 0.9, () => { close = min(close, hypot(P.x - r.x, P.z - r.z)); }); if (close < 0.42) no(`the player walks through ${r.who.name} (${close.toFixed(2)} m)`); }
  for (let i = 0; i < 8 && !g.prompts.current?.label.startsWith('Talk to'); i++) { put(r.x + 1.3 * cos(i * 0.8), r.z + 1.3 * sin(i * 0.8)); s.run(0.4); }
  const talk = g.prompts.current?.label; s.tap('KeyE'); s.run(0.3); const ask = g.prompts.current?.label; s.tap('KeyE'); s.run(0.6);
  if (H.round !== K.goat) no(`no game of Goat: "${talk}", then "${ask}"`); else { play(() => K.goat.phase === 'card'); const G = K.goat; if (G.phase !== 'card' || max(G.mine, G.theirs) !== 4) no(`Goat stops at ${G.phase} ${G.mine}:${G.theirs}`); s.run(0.8); s.tap('Space'); play(() => G.phase === 'answer' && G.calls === 0, { most: 60 }); if (G.phase !== 'answer') no(`Space does not begin another game of Goat: ${G.phase}`); out(); if (g.act) no('Goat does not end'); }
}
t.ok(!wrong.length, `ball, crates and Goat can be played at all ${PARKS.length} places (crates: ${told.join(', ')})${list(wrong)}`);
t.ok(g.games.best('hoops') === 48, 'and the old best still stands');

// The same at any frame rate.
{
  await go(PARKS[1]);
  const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1], N = 20, points = [30, 60, 144].map((f) => med(Array.from({ length: N }, () => { K.play(); play(() => K.crates.phase === 'card', { dt: 1 / f, sd: 0.05 }); return K.crates.points; }))); H.leave();
  t.ok(max(...points) - min(...points) <= 3, `five crates at 30, 60 and 144 frames a second: ${points.join(', ')} points`);
  // The finger comes down and lifts at the same moments, whenever the game looks. What is left is half a frame.
  const fly = (f) => { const d = 1 / f; Math.random = dice(77); H.enter(Y); H.give(Y.balls[0], 0); at(C.hoops[0], 5); for (let i = 0; i < f; i++) quick(d); for (let n = 0; n < f * 1.2 && H.state !== 'loose'; n++) { input.set('Space', n * d < 0.72); quick(d); } const v = H.shots.filter((q) => !q.by).at(-1).late; H.leave(); return v * 1000; }, v = [30, 60, 90, 144].map(fly);
  t.ok(max(...v) - min(...v) < 17, `the same press is as late at 30, 60, 90 and 144 frames: ${v.map((q) => q.toFixed(0)).join(', ')} ms`);
  Math.random = dice(3);
}

// The hands take the ball that comes back, also when one just stands there, after every kind of shot.
{
  await go(PARKS[0]); const { foot } = store.data.camera; store.data.camera.foot = 'third'; H.enter(Y); H.give(Y.balls[0], 0);
  const A = g.avatar, h = C.hoops[PARKS[0].hoop], far = [];
  const near = () => { const { position: p, rotation: q } = A.root, y = q.y - Math.PI / 2, b = H.ball, dx = b.x - p.x, dz = b.z - p.z, o = [-sin(y) * dx - cos(y) * dz, b.y - p.y, cos(y) * dx - sin(y) * dz]; return min(...[0, 1].map((i) => { const e = palm(A.body, i); return hypot(e[0] - o[0], e[1] - o[1], e[2] - o[2]); })); };
  for (const kind of STYLES) {
    const least = () => { let k = 9; s.run(1.1, () => { k = min(k, near()); return false; }); return k; };
    H.style = kind; at(h, 4.2); s.run(0.5); const before = least(); input.set('Space', true); s.run(HOW[kind].rise + 0.02); input.set('Space', false);
    s.run(8, () => H.state === 'hands'); const got = near(), close = least();
    if (H.state !== 'hands' || close > before + 0.05 || got > 1.1) far.push(`${kind}: ${got.toFixed(2)} m when it is caught, ${close.toFixed(2)} m after that, ${before.toFixed(2)} m before the shot (${H.state})`);
  }
  H.style = 'jump'; H.leave(); store.data.camera.foot = foot;
  t.ok(!far.length, `the hands take the ball that comes back, whoever stands still${list(far)}`);
}

// Two baskets, two players: whoever has to give way walks over first, and shoots there. Five rounds of a minute and a half: one alone has 6 to 11 shots, by chance.
{
  await go(PARKS.find((p) => p.name === 'Clybourn Park'));
  const r = K.regular, wild = [], shots = [], one = []; const was = Math.random;
  for (let k = 0; k < 5; k++) {
    Math.random = dice(20 + k * 7); const seen = new Set(), at_ = new Set(); H.enter(Y); H.give(Y.balls[0], 0);
    for (let i = 0; i < 90 * 30; i++) { if (i % 330 === 0) at(C.hoops[(i / 330) % 2], 3); quick(1 / 30); if (r.shot && !seen.has(r.shot)) { seen.add(r.shot); at_.add(r.shot.hoop); if (r.shot.far > 7) wild.push(`${r.shot.kind} from ${r.shot.far.toFixed(0)} m`); } }
    H.leave(); s.run(0.3); shots.push(seen.size); if (at_.size !== 2) one.push(k + 1);
  }
  Math.random = was;
  t.ok(!wild.length && !one.length && shots.reduce((a, b) => a + b) > 35 && Math.min(...shots) > 3, `the regular gives way and never shoots across the court (${shots.join(', ')} shots in five rounds, each at both baskets${one.length ? `, but not in ${one.join(', ')}` : ''})${list(wild)}`);
}

// E does not end a game by accident: it asks once, and forgets about it after a while.
{
  const G = K.goat, no = [];
  for (const [name, X, begin, is] of [['Goat', G, () => G.begin(), () => G.phase === 'call'], ['crates', K.crates, () => K.play(), () => K.crates.n === 3]]) {
    begin(); play(is, { most: 90 });
    for (const again of [false, true]) {
      s.tap('KeyE'); s.run(0.3); if (H.round !== X || !/ again ends /.test(g.act.title)) no.push(`${name}: E does not ask (${g.act?.title})`);
      if (again) { s.tap('KeyE'); s.run(0.8); if (g.act) no.push(`${name}: the second E does not end it`); } else { s.run(3); if (/ again ends /.test(g.act?.title)) no.push(`${name}: it still asks`); }
    }
  }
  t.ok(!no.length, `E in the middle of a game asks first${list(no)}`);
  // A call counts from the court, and from two steps out at least.
  G.begin(); play(() => G.phase === 'call' && H.state === 'hands', { most: 90 });
  const tries = [['right under the hoop', G.hoop.x + G.hoop.dx * 1.2, G.hoop.z + G.hoop.dz * 1.2], ['from the grass', ...C.world(C.ends[0] - 2.5, 0)], ['from the grass on the other side', ...C.world(0, C.ends[3] + 2.5)], ['from the court', G.hoop.x + G.hoop.dx * 3, G.hoop.z + G.hoop.dz * 3]].map(([w, x, z]) => { put(x, z, atan2(x - G.hoop.x, z - G.hoop.z)); s.run(0.3); input.set('Space', true); s.run(0.1); const on = H.state === 'load', n = G.turn; input.set('Space', false); s.run(0.6); return [w, on, n]; });
  H.leave();
  t.ok(tries.map(([, on]) => on).join() === 'false,false,false,true' && /6 feet/.test(tries[0][2]) && /the court/.test(tries[1][2]), `a call counts from the court only: ${tries.map(([w, on, n]) => `${w} ${on ? 'yes' : `no ("${n}")`}`).join(', ')}`);
}

// Somebody stops at every possible moment, in every possible way.
const stages = {
  'ball in hands': () => H.give(Y.balls[0], 0), rising: () => { at(C.hoops[0], 5); s.run(0.3); input.set('Space', true); s.run(0.4); }, 'ball in the air': () => { at(C.hoops[0], 5); s.run(0.3); input.set('Space', true); s.run(0.7); input.set('Space', false); s.run(0.4); }, 'ball on its way back': () => { H.state = 'loose'; H.back(1); s.run(0.3); }, layup: () => { at(C.hoops[0], 6); input.set('KeyW', true); s.run(3, () => hypot(P.x - C.hoops[0].x, P.z - C.hoops[0].z) < 3.1); input.set('Space', true); s.run(0.4); },
}, crates = ['black', 'tones', 'hands', 'load', 'fetch', 'go', 'over', 'card'], goat = ['black', 'wait', 'theirs', 'chalk', 'shot', 'answer', 'load', 'call', 'card'];
const calm = g.each.length, free = () => { for (const k of ['Space', 'KeyW', 'ShiftLeft']) input.set(k, false); };
const begin = { hoops: () => { H.enter(Y); H.give(Y.balls[0], 0); s.run(0.3); }, crates: () => K.play(), goat: () => K.goat.begin() };
const reach = (game, name) => {
  begin[game]();
  if (game === 'hoops') { stages[name](); return; }
  const G = K.goat, X = K.crates, is = game === 'crates' ? () => (name === 'load' ? H.state === 'load' && H.move.t > 0.2 : X.phase === name && (name === 'black' || X.t > 0.05)) : () => (name === 'chalk' ? G.phase === 'theirs' && !G.watch.idle && G.y.cues.look[0].w > 0.2 : name === 'shot' ? G.phase === 'theirs' && !!G.watch.shot && !G.watch.shot.done : name === 'load' ? H.state === 'load' && H.move.t > 0.2 : name === 'black' ? !!G.off : G.phase === name);
  if (game === 'crates' && name === 'over') X.clock = 6;
  if (game === 'goat' && name === 'card') { play(() => G.phase === 'answer' || G.phase === 'call'); G.mine = 3; G.theirs = 3; }
  play(is, { most: 120 });
  if (!is()) left.push(`${game} never gets to "${name}"`);
};
const ways = {
  E: () => { free(); out(); }, teleport: () => { free(); g.goTo(P.x + 60, P.z - 40); s.run(0.5); }, bike: () => { const R = H.round, on = R === K.crates ? ['hands', 'fetch', 'go'].includes(R.phase) : !!R && R.phase !== 'card' && R.calls > 0; if (on) { for (let i = 0; i < 3; i++) { s.tap('Digit1'); s.run(0.1); } if (!g.act || H.round !== R || !(R.sure > 0) || s.garage.riding) left.push(`a vehicle key ends ${R.title}`); out(); } else { s.tap('Digit1'); s.run(0.5); } }, 'running away': () => { free(); put(C.x + 45, C.z + 10); s.run(0.6); },
  'a phone call, then E': () => { const up = H.state === 'load', round = H.round; if (up) input.set('Space', true); input.clear(); s.run(0.4); if (up && (H.state !== 'hands' || H.round !== round)) left.push(`a phone call in the middle of a shot: the ball is ${H.state}`); if (g.act) out(); if (g.act) out(); },
  'menu, then E': () => { input.active = false; s.run(0.4); input.clear(); input.active = true; s.run(0.2); if (g.act) out(); if (g.act) out(); },
};
for (const [game, names] of [['hoops', Object.keys(stages)], ['crates', crates], ['goat', goat]]) for (const name of names) for (const [how, stop] of Object.entries(ways)) {
  if (g.act) H.leave();
  if (how === 'running away' && (game === 'crates' || name === 'layup')) continue; // there the game moves the feet
  s.garage.forget(); free(); put(C.x + 2, C.z); s.run(0.1);
  reach(game, name); stop(); free();
  const here = `${game}, ${name}, ${how}`, bad = (x) => left.push(`${here}: ${x}`), blinks = g.each.length;
  s.garage.forget(); g.settled = true; put(C.x + 2, C.z); s.run(0.8);
  if (g.act) { bad(`still ${g.act.title}`); H.leave(); }
  if (H.round) bad('the round goes on');
  if (Y.cues.mesh.visible) bad('signs are left');
  if (H.arms.mesh.parent) bad('arms are left');
  if (H.ball || H.state !== 'none') bad(`the ball is ${H.state}`);
  if (abs(g.rig.right) + abs(g.rig.up) > 1e-6) bad('the view stays aside');
  if (g.each.length > calm) bad(`${blinks - calm} things still run every frame`);
  if (K.rack.loose.size || !K.solid) bad('the crates are not back');
  if (H.city) bad('the next ball would be blue');
  if (K.regular.idle) bad(`${K.regular.who.name} stands around`);
  if (![P.x, P.y, P.z, P.eyeY].every(Number.isFinite)) bad('the player is nowhere');
}
input.clear(); put(C.x + 30, C.z); s.run(16);
for (const [i, b] of Y.balls.slice(0, Y.courts.length).entries()) if (!b.still || abs(b.y - b.ground.y(b.x, b.z) - 0.12) > 0.02) left.push(`ball ${i} does not come to rest`);
t.ok(!left.length, `whoever stops, at ${Object.keys(stages).length + crates.length + goat.length} moments and in ${Object.keys(ways).length} ways, leaves nothing behind${list(left)}`);
t.done();
