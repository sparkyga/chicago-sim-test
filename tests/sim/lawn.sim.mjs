// Bags, mini golf, the driving range and skipping stones without a browser: whole games from start to end, everybody on foot
// around whatever stands there, then somebody who presses everything.
import { boot, dice, suite } from './boot.mjs';
import { LANES } from '../../src/landmarks/lawn/bags';
import { ahead, HOLES, toWorld } from '../../src/landmarks/lawn/course';
import { ball, hit, play } from '../../src/landmarks/lawn/putt';
import { RANGE } from '../../src/landmarks/lawn/range';
import { PILES } from '../../src/landmarks/lawn/stones';

const t = suite('lawn'), s = await boot({ radius: 220, save: { xp: 5000 }, settings: { life: 0 } }), { game: g, player: P, world: W, input: I, store, stage } = s, S = store.data, rnd = dice(Number(process.env.SIM_SEED ?? 11));
const peek = () => g.act?.peek?.() ?? null, label = () => g.prompts.current?.label ?? '', tick = () => new Promise((r) => setTimeout(r, 2));
const until = (f, limit = 30) => { let n = 0; while (n / 60 < limit && !f()) { s.frame(); n++; } return n / 60; }, press = (sec) => s.hold('Space', sec);
const traces = () => [g.act && 'a game', stage.scene.children.find((o) => o.name === 'lawn-dots')?.visible && 'dots', stage.scene.children.some((o) => /^lawn-(putter|club)$/.test(o.name)) && 'a club', Math.abs(stage.zoom) > 0.3 && 'zoom', P.autoRun && 'auto-walk'].filter(Boolean).join();
/** Walk at a spot. Gives what is left in metres. */
const walk = (x, z, near = 0.4, stop) => { for (let i = 0; i < 3000 && Math.hypot(x - P.x, z - P.z) > near && !stop?.test(label()); i++) { s.face(x, z); I.set('KeyW', true); s.frame(); } I.set('KeyW', false); s.frame(); return Math.hypot(x - P.x, z - P.z); };

// ------------------------------------------------------------------ bags --
const lane = (l) => { const c = Math.cos(l.a), n = Math.sin(l.a); return { at: (u, w) => [l.x + u * c + w * n, l.z - u * n + w * c], into: (x, z) => [(x - l.x) * c - (z - l.z) * n, (x - l.x) * n + (z - l.z) * c] }; };
let figures = null;
/** Where the other one stands, in the frame of the lane. */
const other = (L) => {
  if (!figures) { figures = []; stage.scene.traverse((o) => { if (o.geometry?.attributes?.doing) figures.push(o.geometry); }); }
  for (const q of figures) for (let i = 0; i < Math.min(60, q.instanceCount); i++) { const [u, w] = L.into(q.attributes.at.getX(i), q.attributes.at.getZ(i)); if (Math.abs(u) < 7 && Math.abs(w) < 4) return [u, w]; }
  return null;
};
const onBoard = ([u, w]) => Math.abs(w) < 0.3 && Math.abs(u) > 4.12 && Math.abs(u) < 5.3;
/** Run something and watch both people: over a board, or from one spot to another at once. */
const watch = (L, f) => { const r = { board: 0, jump: 0 }, real = s.frame; let q = other(L); s.frame = (dt) => { real(dt); const m = other(L); if (onBoard(L.into(P.x, P.z)) || (m && onBoard(m))) r.board++; if (m && q) r.jump = Math.max(r.jump, Math.hypot(m[0] - q[0], m[1] - q[1])); q = m; }; try { f(); } finally { s.frame = real; } return r; };
const begin = async (L, u, w, answer) => { P.place(...L.at(u, w), 0); s.run(0.3); if (label() !== 'Play bags') return false; s.tap('KeyE'); await tick(); s.tap(answer); await tick(); s.frame(); return !!g.act; };
{
  const ground = [], poor = [], times = [];
  for (const l of LANES) {
    const L = lane(l);
    await s.put(...L.at(0, 7), 0); s.run(0.5); figures = null;
    let low = 9, high = -9;
    for (let u = -6; u <= 6; u += 0.5) for (const w of [-1.2, 0, 1.2]) { const [x, z] = L.at(u, w), f = W.surface(x, z), q = Math.abs(w) > 1 ? W.collision.resolve(x, z, f.y, f.y + 1.8, 0.25, 0.4) : { hx: 0, hz: 0 }; low = Math.min(low, f.y); high = Math.max(high, f.y); if (f.water || [1, 2, 3, 4, 5].includes(f.cls)) ground.push(`${l.id}: ground ${f.cls}`); if (q.hx || q.hz) ground.push(`${l.id}: something solid at ${u}, ${w}`); }
    if (high - low > 0.45) ground.push(`${l.id}: ${((high - low) * 100).toFixed(0)} cm of slope`);
    // From every side of both boards, with and without the other one.
    for (const [u, w, a] of [[-3.7, 0, 'Digit1'], [5.9, 0.1, 'Digit1'], [4.6, 1.2, 'Digit2'], [-4.6, -1.4, 'Digit1'], [3.7, -0.2, 'Digit2']]) {
      if (!(await begin(L, u, w, a))) { poor.push(`${l.id}: no game from ${u}, ${w}`); continue; }
      const r = watch(L, () => { times.push(until(() => peek()?.phase === 'aim', 20)); if (Math.sign(L.into(P.x, P.z)[0]) !== Math.sign(u)) poor.push(`${l.id}: starts at the other end from ${u}`); press(0.78); until(() => peek().phase === 'aim', 15); s.tap('KeyE'); s.run(3); });
      if (r.board || r.jump > 0.12 || traces()) poor.push(`${l.id} from ${u}, ${w}: ${r.board} frames on a board, a step of ${r.jump.toFixed(2)} m, ${traces()}`);
    }
  }
  t.ok(!ground.length, `five lawns for bags are open and level${ground.length ? `: ${[...new Set(ground)].slice(0, 4).join('; ')}` : ''}`);
  t.ok(!poor.length && Math.max(...times) < 8, `the game starts at the board where one stands, at most ${Math.max(...times).toFixed(1)} s later; nobody walks over a board or jumps from place to place${poor.length ? `: ${poor.slice(0, 4).join('; ')}` : ''}`);
  const L = lane(LANES[4]); s.said.length = 0; delete S.best.bags; delete S.counts['rounds:bags'];
  await begin(L, -4.6, 1.2, 'Digit1');
  const ends = new Set(), slow = [];
  let clock = 0, throws = 0, most = 0;
  const real = s.frame; s.frame = (dt) => { real(dt); clock += dt ?? 1 / 60; };
  const r = watch(L, () => { while (g.act && clock < 420) { const w = until(() => !peek() || peek().phase === 'aim', 25); if (w > 14) slow.push(`${w.toFixed(0)} s in ${peek()?.phase}`); if (!g.act) break; ends.add(Math.sign(L.into(P.x, P.z)[0])); s.run(0.35); press(0.78 + (rnd() - 0.5) * 0.1); throws++; s.run(0.3); most = Math.max(most, peek()?.thrown.length ?? 0); } });
  s.frame = real;
  t.ok(!g.act && !slow.length && ends.size === 2 && most >= 7 && r.jump < 0.12 && /(You|They) win/.test(s.said.join()) && S.best.bags > 0 && S.counts['rounds:bags'] >= 1, `a whole game of bags: ${throws} throws from both ends in ${clock.toFixed(0)} s, "${s.said.find((q) => /win/.test(q))}"${slow.join('; ')}`);
}

{ // A bike left between the boards is put away, one beside the lane stays where it is.
  const L = lane(LANES[4]), left = [];
  for (const w of [0.5, 7]) { await s.put(...L.at(0, w), 0); s.run(0.4); g.garage.summon('bike'); s.run(0.4); s.tap('KeyE'); s.run(0.3); const v = !!g.garage.current && !g.garage.riding, on = await begin(L, -4.6, 1.2, 'Digit2'); left.push(v && on && !!g.garage.current); s.tap('KeyE'); s.run(0.2); g.garage.forget(); }
  t.ok(left.join() === 'false,true', `a bike between the boards is put away before a game, one beside the lane stays${left.join() === 'false,true' ? '' : `: ${left}`}`);
}

// ------------------------------------------------------------------ golf --
const built = () => g.sites.live.get('minigolf').root.userData.course;
/** Try strokes in the head and take the best one, as somebody who knows the hole. */
const think = () => {
  const q = peek(), h = HOLES[q.hole - 1], { to } = ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x), rate = h.id === 3 ? 0.72 + Math.min(1, Math.hypot(...s.conditions.wind) / 14) * 0.65 : 1, now = built().clock[h.id];
  let best = null;
  for (let f = 4; f <= 81; f += 7) for (let i = 0; i < 9; i++) { const dir = d0 + (i / 4 - 1) * 0.16, c = { ...ball(q.x, q.z), y: q.y }; hit(c, dir, f / 81); play(h, c, now + (f / 60 + 0.13) * rate); const v = c.state === 'in' ? f * 0.001 : c.state === 'lost' ? 9 : 1 + ahead(h, c.x, c.z).left; if (!best || v < best[0]) best = [v, dir, f]; }
  return { yaw: h.a - best[1] - Math.PI / 2, frames: best[2] };
};
const still = () => { const q = peek(); return !q || (q.phase === 'aim' && q.state === 'rest'); };
const stroke = (yaw, frames) => { P.yaw = yaw; press((frames - 0.5) / 60); s.run(0.3); until(still, 25); };
const toTee = (h) => { const near = new RegExp(`hole ${h.id}$`); walk(...toWorld(h, -2.4, 0.2), 0.5, near); return walk(...toWorld(h, -0.75, 0), 0.3, near); };
{
  await s.put(1243.6, -1523, 0); s.run(0.5); s.said.length = 0;
  walk(1245.6, -1530.5); walk(1246.2, -1537.2, 0.3, /putter/); const hut = label(); s.tap('KeyE'); s.run(0.2);
  const inHand = !!g.avatar.root.getObjectByName('lawn-putter');
  t.ok(hut === 'Take a putter' && inHand && /Nine holes, par 24/.test(s.said.join()), `from the path to the hut on foot: "${hut}", the putter is in the hand`);
  const lost = [], card = [];
  let far = 0, late = 0;
  for (const h of HOLES) {
    if (h.id > 1 || label() !== 'Play hole 1') toTee(h);
    if (label() !== `Play hole ${h.id}`) { lost.push(`no way to tee ${h.id}, "${label()}" at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); P.place(...toWorld(h, -0.75, 0)); s.run(0.3); }
    s.tap('KeyE');
    for (let n = 0; n < 8 && g.act; n++) {
      const before = until(() => { const q = peek(), [x, z] = toWorld(h, q.x, q.z); return Math.hypot(P.x - x, P.z - z) < 0.85; }, 5), q = peek(), y = W.floor(P.x, P.z, P.y + 0.3).y;
      late = Math.max(late, before); far = Math.max(far, Math.abs(P.y - y));
      if (W.collision.blocked(P.x, P.z, P.y + 0.7, P.y + 1.6)) lost.push(`the golfer stands in something on hole ${h.id}`);
      card[h.id] = q.strokes + 1;
      const k = think(); stroke(k.yaw, k.frames);
    }
    if (g.act) { lost.push(`hole ${h.id} does not end`); s.tap('KeyE'); }
  }
  s.run(0.4);
  t.ok(!lost.length && late < 1.6 && far < 0.05, `nine holes on foot from tee to tee, the golfer is beside the ball ${late.toFixed(1)} s after it stops at the latest${lost.length ? `: ${lost.slice(0, 4).join('; ')}` : ''}`);
  t.ok(S.best.minigolf === card.reduce((a, b) => a + b, 0) && new RegExp(`Nine holes in ${S.best.minigolf}`).test(s.said.join()) && !traces() && !g.avatar.root.getObjectByName('lawn-putter'), `the total is kept: ${S.best.minigolf} strokes (${card.slice(1).join(' ')}), and the putter is back at the hut ${traces()}`);
  // Somewhere inside the mill or the marquee nobody could see the ball.
  { let hidden = 0; for (const [id, a, b] of [[3, 5.02, 5.98], [5, 4.02, 4.33]]) for (let i = 0; i < 700; i++) { const c = ball(0, 0); hit(c, (rnd() - 0.5) * 0.05, 0.3 + rnd() * 0.45); play(HOLES[id - 1], c, rnd() * 20); if (c.state === 'rest' && c.x > a && c.x < b) hidden++; } t.ok(!hidden, `of 1400 balls at the mill and the marquee ${hidden || 'none'} stay inside`); }
  // Leaving a hole keeps the strokes and the ball.
  const h = HOLES[0]; P.place(...toWorld(h, -0.75, 0)); s.run(0.3); s.tap('KeyE'); s.run(0.6); P.yaw = h.a - Math.PI / 2 + 0.3; press(0.5); s.run(0.5); const rolling = peek()?.state; s.tap('KeyE'); s.run(0.3);
  const said = s.said.at(-1), left = traces(); walk(...toWorld(h, -2.6, 0.4)); toTee(h); const again = label(); s.tap('KeyE'); s.run(0.5); const q = peek();
  t.ok(rolling === 'roll' && /waits with 1 stroke/.test(said) && !left && again === 'Go on with hole 1' && q?.strokes === 1 && Math.hypot(q.x, q.z) > 0.3 && h.h(q.x, q.z, 0) !== null, `a hole left in the middle waits: "${said}", "${again}", the ball lies ${Math.hypot(q?.x ?? 0, q?.z ?? 0).toFixed(1)} m from the tee`);
  s.tap('KeyE'); s.run(0.2);
  { // The ball behind the mill and the player back at the tee.
    const m = HOLES[2]; P.place(...toWorld(m, -0.75, 0)); s.run(0.3); s.tap('KeyE'); s.run(0.4);
    for (let i = 0; i < 5 && peek() && peek().x < 6.1; i++) { const k = think(); stroke(k.yaw, k.frames); }
    const past = peek()?.x ?? 0; s.tap('KeyE'); s.run(0.3); P.place(...toWorld(m, -0.75, 0)); s.run(0.3); const on = label(); s.tap('KeyE');
    const [x, z] = toWorld(m, peek()?.x ?? 0, peek()?.z ?? 0), late = until(() => Math.hypot(P.x - x, P.z - z) < 0.85, 6);
    t.ok(past > 6 && on === 'Go on with hole 3' && late < 1.6, `with the ball behind the mill (${past.toFixed(1)} m) "${on}" from the tee has the golfer beside it after ${late.toFixed(1)} s`);
    s.tap('KeyE'); s.run(0.2);
  }
  // Runs across the course.
  const bad = []; let runs = 0, way = 0;
  const fence = [[1247.6, -1527.7], [1261.3, -1516.5], [1309.2, -1545.7], [1315.8, -1555.2], [1302.9, -1576.9], [1268.1, -1556.7], [1243.6, -1550.2]], inside = (x, z) => fence.reduce((on, [ax, az], i) => { const [bx, bz] = fence[(i + 1) % fence.length]; return (az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !on : on; }, false);
  for (let k = 0; k < 120; k++) {
    const x = 1244 + rnd() * 71, z = -1576 + rnd() * 59, y = W.surface(x, z).y;
    if (!inside(x, z) || W.collision.blocked(x, z, y + 0.2, y + 1.6)) continue;
    P.place(x, z, rnd() * 7); runs++;
    for (let i = 0; i < 3; i++) { P.yaw += rnd() * 2 - 1; const x0 = P.x, z0 = P.z; s.hold(['KeyW', 'ShiftLeft'], 0.7); way += Math.hypot(P.x - x0, P.z - z0); const e = W.surface(P.x, P.z).y; if (W.collision.blocked(P.x, P.z, P.y + 0.6, P.y + 1.6)) bad.push(`in a wall at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); if (!(P.y > e - 0.25 && P.y < e + 3.2)) bad.push(`at height ${(P.y - e).toFixed(1)} at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); }
  }
  t.ok(runs > 40 && way > 300 && !bad.length, `${runs} runs across the course, ${way.toFixed(0)} m: nobody ends up in a wall or under the ground ${bad.slice(0, 3).join('; ')}`);
}

// ----------------------------------------------------------------- range --
{
  const reach = [], miss = [];
  for (const [i, y] of [[2, RANGE.floor], [10, RANGE.floor], [20, RANGE.deck], [30, RANGE.floor]]) {
    const b = RANGE.bays[i]; await s.put(...RANGE.out(b, -2.6, -0.3), 0, y + 0.3); s.run(0.3);
    walk(...RANGE.out(b, -1.5, -0.3), 0.3, /ten balls/); if (label() !== 'Hit ten balls') { miss.push(`bay ${i}: "${label()}"`); continue; }
    s.tap('KeyE'); s.run(0.3);
    for (let k = 0; k < 10 && g.act; k++) { until(() => !peek() || peek().phase === 'aim', 20); press(1.05 + (rnd() - 0.5) * 0.08); s.run(0.4); }
    until(() => !g.act, 25); reach.push(S.best.drive); if (g.act || traces()) miss.push(`bay ${i} does not end`);
  }
  t.ok(!miss.length && Math.max(...reach) > 220 && Math.max(...reach) < 260, `a basket from four bays on both decks, longest ${Math.max(...reach)} yards${miss.join('; ')}`);
}

// ---------------------------------------------------------------- stones --
{
  const mean = {}, odd = [], wide = [];
  for (const p of PILES) {
    await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.4);
    // The offer belongs to the pile: within 3 m of it stones come before fishing, and farther along the water's edge, where people fish, there are none. The cairn shows the way to it.
    const q = g.sites.live.get(`stones:${p.id}`).root.position, [u, v] = p.cairn, c = Math.cos(p.a), e = Math.sin(p.a), offered = (x, z) => { P.place(x, z, 0); s.frame(); s.frame(); return label() === 'Skip a stone'; };
    for (let k = 0; k < 16; k++) for (const r of [1.9, 2.8, 3.3, 3.6, 4.4]) { const x = q.x + Math.cos(k * 0.393) * r, z = q.z + Math.sin(k * 0.393) * r; if (W.surface(x, z).water) continue; const o = offered(x, z); if (o !== r < 3) wide.push(`${p.id} ${o ? '' : 'not '}from ${r} m`); }
    if (!offered(q.x + (u - 0.3) * c + v * e, q.z - (u - 0.3) * e + v * c)) wide.push(`${p.id}: not at its cairn`);
    P.place(p.x, p.z, p.a - Math.PI / 2); s.run(0.4);
    if (label() !== 'Skip a stone') { odd.push(`${p.id}: "${label()}"`); continue; }
    s.tap('KeyE'); s.run(0.2); s.hold('KeyS', 0.27);
    let n = 0;
    for (let k = 0; k < 14; k++) { press(0.88 + (rnd() - 0.5) * 0.08); until(() => peek()?.phase === 'end', 15); n += peek().hops; s.frame(); if (!/skip/.test(g.act.note)) odd.push(`${p.id}: "${g.act.note}"`); until(() => peek()?.phase === 'aim', 5); }
    mean[p.id] = n / 14; s.tap('KeyE'); s.run(0.2); if (traces()) odd.push(`${p.id}: ${traces()}`); s.run(3); if (label() !== 'Skip a stone') odd.push(`${p.id}: "${label()}" after leaving`);
  }
  t.ok(!wide.length, `stones are offered within 3 m of the pile and at its cairn, and from nowhere else${wide.length ? `: ${wide.slice(0, 4).join('; ')}` : ''}`);
  t.ok(!odd.length && mean.lagoon > mean.rocks && mean.lagoon > 4 && mean.rocks > 1.5, `skips on average: ${Object.entries(mean).map(([k, v]) => `${v.toFixed(1)} at the ${k}`).join(', ')}${odd.slice(0, 3).join('; ')}`);
}

// ------------------------------------------------- somebody presses it all --
{
  const bad = [], K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowUp'], once = ['KeyV', 'KeyX', 'KeyR', 'KeyC', 'Digit1', 'KeyT', 'Backspace'], cam = stage.camera;
  let secs = 0, games = 0;
  const mash = (name, limit) => {
    if (!g.act) { bad.push(`${name} did not start`); return; }
    games++;
    let phase = '', since = 0, clock = 0;
    const step = (n) => { for (let i = 0; i < n && g.act; i++) { s.frame(); clock += 1 / 60; if (![P.x, P.y, P.z, P.yaw, ...cam.position.toArray(), cam.rotation.x].every(Number.isFinite)) { bad.push(`${name}: not a number`); return; } if (cam.position.y < W.surface(cam.position.x, cam.position.z).y - 0.05) bad.push(`${name}: the camera is under the ground`); } };
    while (g.act && clock < limit && bad.length < 9) {
      const r = rnd();
      if (r < 0.55) { I.set('Space', true); step(rnd() < 0.2 ? 3 : 10 + rnd() * 80); I.set('Space', false); } else if (r < 0.72) { const k = K[Math.floor(rnd() * K.length)]; I.set(k, true); step(rnd() * 40); I.set(k, false); } else if (r < 0.77) s.tap(once[Math.floor(rnd() * once.length)]); else if (r < 0.79) { I.active = false; s.run(rnd()); I.active = true; } else step(rnd() * 70);
      const q = peek(); if (!q) break;
      if (q.phase !== phase || q.phase === 'aim') { phase = q.phase; since = clock; } else if (clock - since > 32) { bad.push(`${name}: ${phase} for ever, ${JSON.stringify(q).slice(0, 200)}`); break; }
    }
    secs += clock;
    if (g.act) s.tap('KeyE');
    s.run(0.3);
    if (traces()) bad.push(`${name}: leaves ${traces()}`);
  };
  { const l = LANES[1], L = lane(l); await s.put(...L.at(0, 7), 0); s.run(0.5); await begin(L, 4.6, 1.2, 'Digit1'); mash('bags', 70); await begin(L, -4.6, 1.2, 'Digit2'); mash('bags alone', 40); }
  await s.put(1278, -1546, 0); s.run(0.5); for (const h of HOLES) { P.place(...toWorld(h, -0.6, 0)); s.run(0.3); s.tap('KeyE'); mash(`hole ${h.id}`, 25); }
  { const b = RANGE.bays[14]; await s.put(...RANGE.out(b, -1.6, -0.3), 0, RANGE.floor + 0.3); s.run(0.3); s.tap('KeyE'); mash('range', 60); }
  { const p = PILES[2]; await s.put(p.x, p.z, 0); s.run(0.4); s.tap('KeyE'); mash('stones', 50); }
  t.ok(!bad.length, `${games} games with random hands on the keys, ${secs.toFixed(0)} s: nothing hangs, nothing is left over${bad.length ? `: ${[...new Set(bad)].slice(0, 5).join('; ')}` : ''}`);
}
t.done();
