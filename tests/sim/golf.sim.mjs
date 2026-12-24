// Mini golf without a browser: whole rounds on foot and with the card, strokes that wait, stars, made-up players of different skill, and somebody who presses everything.
import { boot, dice, suite } from './boot.mjs';
import { ahead, HOLES, MOST, toWorld } from '../../src/landmarks/lawn/course';
import { ball, hit, play, range, trace } from '../../src/landmarks/lawn/putt';
import { course } from '../../src/landmarks/lawn/greens';
import { Golfer } from '../../src/landmarks/lawn/golfer';
import { card } from '../../src/ui/card';

const t = suite('golf'), s = await boot({ radius: 220, save: { xp: 5000 }, settings: { life: 0 } }), { game: g, player: P, world: W, input: I, store, stage } = s, S = store.data, rnd = dice(Number(process.env.SIM_SEED ?? 11));
const peek = () => g.act?.peek?.() ?? null, label = () => g.prompts.current?.label ?? '', C = card(g);
const until = (f, limit = 30) => { let n = 0; while (n / 60 < limit && !f()) { s.frame(); n++; } return n / 60; }, press = (sec) => s.hold('Space', sec);
/** What a game may not leave behind. */
const traces = () => [g.act && 'a game', ...stage.scene.children.filter((o) => /^lawn-(dots|line|ball)$/.test(o.name) && o.visible).map((o) => o.name), Math.abs(stage.zoom) > 0.3 && 'zoom', P.autoRun && 'auto-walk', C.on && 'a card', document.body.classList.contains('playing') && 'an empty screen'].filter(Boolean).join();
const inHand = () => !!g.avatar.root.getObjectByName('lawn-putter');
/** Walk at a spot. Gives what is left in metres. */
const walk = (x, z, near = 0.4, stop) => { for (let i = 0; i < 3000 && Math.hypot(x - P.x, z - P.z) > near && !stop?.test(label()); i++) { s.face(x, z); I.set('KeyW', true); s.frame(); } I.set('KeyW', false); s.frame(); return Math.hypot(x - P.x, z - P.z); };

/** The putter back to the hut, so that every hole is open again. */
const back = () => { P.place(1246.2, -1537.2, 0); s.run(0.3); if (/Give back/.test(label())) s.tap('KeyE'); s.run(0.1); };
/** Try strokes in the head and take the best one, as somebody who knows the hole. */
const think = (list = HOLES) => {
  const q = peek(), h = list.find((e) => e.id === q.hole), { to } = ahead(h, q.x, q.z), d0 = Math.atan2(to[1] - q.z, to[0] - q.x), rate = h.id === 3 ? 0.72 + Math.min(1, Math.hypot(...s.conditions.wind) / 14) * 0.65 : 1, now = course.clock[h.id];
  let best = null;
  for (let f = 4; f <= 81; f += 7) for (let i = 0; i < 9; i++) { const dir = d0 + (i / 4 - 1) * 0.16, c = { ...ball(q.x, q.z), y: q.y }; hit(c, dir, f / 81); play(h, c, now + (f / 60 + Golfer.fall(f / 81)) * rate); const v = c.state === 'in' ? f * 0.001 : c.state === 'lost' ? 9 : 1 + ahead(h, c.x, c.z).left; if (!best || v < best[0]) best = [v, dir, f]; }
  return { yaw: h.a - best[1] - Math.PI / 2, frames: best[2] };
};
const still = () => { const q = peek(); return !q || (q.phase === 'aim' && q.state === 'rest') || q.phase === 'card'; };
const stroke = (yaw, frames) => { P.yaw = yaw; press((frames - 0.5) / 60); s.run(0.4); until(still, 25); };
const toTee = (h) => { const near = new RegExp(`hole ${h.id}$`); walk(...toWorld(h, -2.4, 0.2), 0.5, near); return walk(...toWorld(h, -0.75, 0), 0.3, near); };
/** Play the hole that is on to its card. Gives the strokes. */
const finish = (list, lost, name) => {
  let late = 0, far = 0;
  for (let n = 0; n < 8 && peek() && peek().phase !== 'card'; n++) {
    const h = list.find((e) => e.id === peek().hole);
    until(() => peek().phase === 'aim', 3);
    const before = until(() => { const q = peek(), [x, z] = toWorld(h, q.x, q.z); return Math.hypot(P.x - x, P.z - z) < 0.85; }, 5), y = W.floor(P.x, P.z, P.y + 0.3).y;
    late = Math.max(late, before); far = Math.max(far, Math.abs(P.y - y));
    if (W.collision.blocked(P.x, P.z, P.y + 0.7, P.y + 1.6)) lost.push(`the golfer stands in something on ${name}`);
    const k = think(list); stroke(k.yaw, k.frames);
  }
  if (peek()?.phase !== 'card') lost.push(`${name} does not end`);
  return { late, far, n: peek()?.card[peek().hole] };
};

// ------------------------------------------------------- on foot from tee to tee --
{
  await s.put(1243.6, -1523, 0); s.run(0.5); s.said.length = 0;
  walk(1245.6, -1530.5); walk(1246.2, -1537.2, 0.3, /putter/); const hut = label(); s.tap('KeyE'); s.run(0.2);
  t.ok(hut === 'Take a putter' && inHand() && /Nine holes, par 24/.test(s.said.join()), `from the path to the hut on foot: "${hut}", the putter is in the hand`);
  const lost = [], score = []; let far = 0, late = 0;
  for (const h of HOLES) {
    if (h.id > 1 || label() !== 'Play hole 1') toTee(h);
    if (label() !== `Play hole ${h.id}`) { lost.push(`no way to tee ${h.id}, "${label()}" at ${P.x.toFixed(1)}, ${P.z.toFixed(1)}`); P.place(...toWorld(h, -0.75, 0)); s.run(0.3); }
    s.tap('KeyE');
    if (peek()?.phase !== 'look') lost.push(`no first look at hole ${h.id}`);
    if (h.id % 2) { s.tap('Space'); s.frame(); if (peek().phase !== 'aim') lost.push(`Space does not end the look at hole ${h.id}`); } else { const w = until(() => peek().phase === 'aim', 4); if (w > 1.7) lost.push(`${w.toFixed(1)} s of looking at hole ${h.id}`); }
    const r = finish(HOLES, lost, `hole ${h.id}`); score[h.id] = r.n; late = Math.max(late, r.late); far = Math.max(far, r.far);
    if (!C.on?.boxes || C.on.boxes.filter((b) => b.n !== null).length !== h.id || C.on.boxes[h.id - 1].n !== r.n) lost.push(`the card after hole ${h.id}: ${JSON.stringify(C.on?.boxes?.map((b) => b.n))}`);
    if (h.id < 9) { s.run(0.4); s.tap('KeyE'); s.run(0.2); if (g.act || traces() || !inHand()) lost.push(`after hole ${h.id}: ${traces()}${inHand() ? '' : ', no putter'}`); }
  }
  t.ok(!lost.length && late < 1.6 && far < 0.05, `nine holes on foot from tee to tee, a look at each first, a card after each; the golfer is beside the ball ${late.toFixed(1)} s after it stops at the latest${lost.length ? `: ${lost.slice(0, 5).join('; ')}` : ''}`);
  const sum = score.reduce((a, b) => a + b, 0);
  t.ok(S.best.minigolf === sum && S.counts['rounds:minigolf'] === 1 && C.on?.big === String(sum) && C.on.medal === g.games.medal('minigolf', sum) && peek()?.phase === 'card', `the total is kept once: ${sum} strokes (${score.slice(1).join(' ')}), medal ${C.on?.medal}, "${C.on?.note}", "${C.on?.next}"`);
  // The card does not hear a Space that was still meant for the ball, then it begins again.
  { const w0 = peek().phase; s.run(0.1); s.tap('Space'); const deaf = peek()?.phase === 'card' && !!C.on; s.run(0.7); s.tap('Space'); s.frame(); const q = peek();
    t.ok(w0 === 'card' && q?.hole === 1 && q.strokes === 0 && !Object.keys(q.card).length && !C.on && S.counts['rounds:minigolf'] === 1, `Space on the last card begins a new round at the first tee${deaf ? '' : ' (it was not deaf at first)'}`); }
}

// ------------------------------------------------- a round with the card, from Space to Space --
{
  const lost = [], t0 = { n: 0 }, real = s.frame; s.frame = (dt) => { real(dt); t0.n += dt ?? 1 / 60; };
  let holes = 0;
  while (peek() && holes < 9) { const h = peek().hole; if (h !== holes + 1) lost.push(`hole ${h} comes after ${holes}`); if (peek().phase === 'look') lost.push('a second look at the same hole'); finish(HOLES, lost, `hole ${h}`); holes++; if (holes === 9) break; s.run(0.2); s.tap('Space'); if (peek()?.phase !== 'card') lost.push(`the card of hole ${h} hears Space at once`); s.run(0.6); s.tap('Space'); s.frame(); const [x, z] = toWorld(HOLES[holes], 0, 0); if (Math.hypot(P.x - x, P.z - z) > 1.2) lost.push(`Space does not lead to tee ${holes + 1}`); }
  s.frame = real;
  const sum = S.best.minigolf;
  t.ok(!lost.length && holes === 9 && S.counts['rounds:minigolf'] === 2, `nine holes with nothing but Space in ${t0.n.toFixed(0)} s, ${C.on?.big} strokes; best ${sum}${lost.length ? `: ${lost.slice(0, 5).join('; ')}` : ''}`);
  s.run(0.5); s.tap('KeyE'); s.run(0.5);
  t.ok(!g.act && !traces() && !inHand(), `E ends it and the putter is back at the hut ${traces()}`);
}

// --------------------------------------------------------------------- odds and ends --
{
  // Somewhere inside the mill or the marquee nobody could see the ball.
  { let hidden = 0; for (const [id, a, b] of [[3, 5.02, 5.98], [5, 4.02, 4.33]]) for (let i = 0; i < 700; i++) { const c = ball(0, 0); hit(c, (rnd() - 0.5) * 0.05, 0.3 + rnd() * 0.45); play(HOLES[id - 1], c, rnd() * 20); if (c.state === 'rest' && c.x > a && c.x < b) hidden++; } t.ok(!hidden, `of 1400 balls at the mill and the marquee ${hidden || 'none'} stay inside`); }
  // Leaving a hole keeps the strokes and the ball.
  const h = HOLES[0]; P.place(...toWorld(h, -0.75, 0)); s.run(0.3); s.tap('KeyE'); s.run(0.6); P.yaw = h.a - Math.PI / 2 + 0.3; press(0.5); s.run(0.5); const rolling = peek()?.state; s.tap('KeyE'); s.run(0.3);
  const said = s.said.at(-1), left = traces(); walk(...toWorld(h, -2.6, 0.4)); toTee(h); const again = label(); s.tap('KeyE'); s.run(0.5); const q = peek();
  t.ok(rolling === 'roll' && /waits with 1 stroke/.test(said) && !left && again === 'Go on with hole 1' && q?.strokes === 1 && Math.hypot(q.x, q.z) > 0.3 && h.h(q.x, q.z, 0) !== null, `a hole left in the middle waits: "${said}", "${again}", the ball lies ${Math.hypot(q?.x ?? 0, q?.z ?? 0).toFixed(1)} m from the tee`);
  s.tap('KeyE'); s.run(0.2);
  { // The ball behind the mill and the player back at the tee.
    const m = HOLES[2]; P.place(...toWorld(m, -0.75, 0)); s.run(0.3); s.tap('KeyE'); s.run(0.4);
    for (let i = 0; i < 5 && peek() && peek().phase !== 'card' && peek().x < 6.1; i++) { const k = think(); stroke(k.yaw, k.frames); }
    const past = peek()?.x ?? 0; s.tap('KeyE'); s.run(0.3); P.place(...toWorld(m, -0.75, 0)); s.run(0.3); const on = label(); s.tap('KeyE');
    const [x, z] = toWorld(m, peek()?.x ?? 0, peek()?.z ?? 0), late = until(() => Math.hypot(P.x - x, P.z - z) < 0.85, 6);
    t.ok(past > 6 && on === 'Go on with hole 3' && late < 1.6, `with the ball behind the mill (${past.toFixed(1)} m) "${on}" from the tee has the golfer beside it after ${late.toFixed(1)} s`);
    s.tap('KeyE'); s.run(0.2);
  }
  { // A menu in the middle of a stroke is no stroke; a teleport ends everything.
    const h2 = HOLES[1]; P.place(...toWorld(h2, -0.75, 0)); s.run(0.3); s.tap('KeyE'); s.tap('Space'); s.run(0.3); I.set('Space', true); s.run(0.4); I.active = false; I.clear(); s.run(0.3); I.active = true; s.run(0.3); const n = peek()?.strokes, ph = peek()?.phase; press(0.4); s.run(0.6); const n2 = peek()?.strokes; await s.go(1500, 300); s.run(0.5);
    t.ok(n === 0 && ph === 'aim' && n2 === 1 && !traces() && !inHand(), `a menu in the middle of a stroke is no stroke (${n}, then ${n2}); a teleport away from a rolling ball leaves nothing behind ${traces()}`);
    await s.put(1278, -1546, 0); s.run(0.5);
  }
  { // The first hole in one puts a star on the sign, a second one does not pay again.
    const k = 'ace:1', xp = []; delete S.counts[k]; let aces = 0;
    for (let n = 0; n < 40 && aces < 2; n++) { back(); P.place(...toWorld(HOLES[0], -0.75, 0)); s.run(0.3); s.tap('KeyE'); until(() => peek()?.phase === 'aim', 3); const a = S.xp, w = think(); stroke(w.yaw + (rnd() - 0.5) * 0.01, w.frames + Math.round(rnd() * 4 - 2)); if (peek()?.card[1] === 1) { aces++; xp.push(S.xp - a); } g.act?.cancel?.(); g.act = null; s.run(0.1); }
    back();
    t.ok(aces === 2 && S.counts[k] === 1 && xp[0] === 15 && xp[1] === 0 && g.quests.count('aces').startsWith(`${Object.keys(S.counts).filter((q) => q.startsWith('ace:') && S.counts[q]).length} of`), `a hole in one puts a star on the sign once (${xp.join(', ')} XP), "${g.quests.count('aces')}"`);
  }
  { // With a star on every sign the putter is made of brass.
    const keep = { ...S.counts }, tint = () => { const m = g.avatar.root.getObjectByName('lawn-putter').geometry.getAttribute('pcol'), c = new Set(); for (let i = 0; i < m.count; i++) c.add([m.getX(i), m.getY(i), m.getZ(i)].map((v) => Math.round(v * 255)).join()); return [...c].sort().join(' '); };
    for (const n of [11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, ...HOLES.map((q) => q.id)]) delete S.counts[`ace:${n}`];
    const grab = () => { P.place(1246.2, -1537.2, 0); s.run(0.3); s.tap('KeyE'); s.run(0.3); const c = tint(); s.tap('KeyE'); s.run(0.3); return c; }, plain = grab(); for (const n of [11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, ...HOLES.map((q) => q.id)]) S.counts[`ace:${n}`] = 1; const brass = grab(); S.counts = keep; store.data.counts = keep;
    t.ok(plain !== brass, 'whoever has all the stars gets a putter of brass');
  }
}

// ------------------------------------------------------------- the line on the felt --
{
  const out = new Float32Array(600 * 3), open = { tee: [0, 0], cup: [99, 0], h: () => 0, walls: [] }, off = [];
  for (const f of [0.05, 0.2, 0.45, 0.7, 1]) { const b = ball(0, 0); hit(b, 0, f); play(open, b, 0, 60); const n = trace(open, 0, 0, 0, f, out); off.push(Math.abs(out[(n - 1) * 3] - b.x), Math.abs(range(f) - b.x)); }
  let bank = 0, n = 0;
  for (const h of HOLES) for (let i = 0; i < 20; i++) { // on the lanes themselves, made level: up to the first wall it is the way of the ball
    const flat = { ...h, h: (x, z, k) => (h.h(x, z, k) === null ? null : 0), moving: undefined }, f = 0.15 + rnd() * 0.5, d = (rnd() - 0.5) * 1.2, b = ball(0, 0), k = trace(flat, 0, 0, d, f, out); hit(b, d, f);
    for (let q = 1; q < k && out[q * 3 + 2] === 1; q++) { let best = 9; const c = { ...b }; for (let e = 0; e < 3000 && c.state === 'roll'; e++) { play(flat, c, 0, 1 / 300); best = Math.min(best, Math.hypot(c.x - out[q * 3], c.z - out[q * 3 + 1])); } if (q % 9 === 1) { bank = Math.max(bank, best); n++; } }
  }
  t.ok(Math.max(...off) < 0.02 && bank < 0.06, `the line on the felt is as long as the ball rolls (${(Math.max(...off) * 100).toFixed(1)} cm off at most), and it is the way the ball takes to the first wall (${(bank * 100).toFixed(1)} cm, ${n} spots)`);
}

// -------------------------------------------------------------------- made-up players --
{
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd());
  const T = Array.from({ length: 61 }, (_, i) => { let lo = 0, hi = 1; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (range(m) < i * 0.25 + 0.35) lo = m; else hi = m; } return (lo + hi) / 2; }), quick = (d) => { const k = clamp(d / 0.25, 0, 59.9), i = k | 0; return T[i] + (T[i + 1] - T[i]) * (k - i); };
  const go = (h, b, dir, f, tm) => { const c = { ...b }; hit(c, dir, f); play(h, c, tm); return c; }, cost = (h, c) => (c.state === 'in' ? 0 : c.state === 'lost' ? 3 : 1 + Math.min(1.2, ahead(h, c.x, c.z).left * 0.14)), memo = new Map(), LIVE = new Set([3, 6]);
  const plan = (h, b, tm) => { const k = `${h.id}:${b.x.toFixed(2)}:${b.z.toFixed(2)}:${LIVE.has(h.id) ? Math.round(tm * 4) : 0}`; if (memo.has(k)) return memo.get(k); const to = ahead(h, b.x, b.z).to, d0 = Math.atan2(to[1] - b.z, to[0] - b.x), dist = Math.hypot(to[0] - b.x, to[1] - b.z), list = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const dir = d0 + (i / 4 - 1) * 0.13, f = clamp(quick(dist) * (0.78 + 0.2 * j), 0.02, 1); list.push([cost(h, go(h, b, dir, f, tm)), dir, f]); } list.sort((x, y) => x[0] - y[0]); let top = null; for (const [, dir, f] of list.slice(0, 5)) { let c = 0; for (const [e, q] of [[0, 0], [0.012, 0.02], [-0.012, -0.02], [0.012, -0.02], [-0.012, 0.02]]) c += cost(h, go(h, b, dir + e, clamp(f + q, 0.02, 1), tm)); if (!top || c < top[0]) top = [c, dir, f]; } memo.set(k, top); return top; };
  const round = (H, good, st) => { let total = 0; for (const h of H) { let b = ball(...h.tee), n = 0, tm = Math.round(rnd() * 40); b.y = h.h(0, 0, 0) ?? 0; for (;;) { if (n === MOST - 1) { n++; break; } const { to, left } = ahead(h, b.x, b.z), dx = to[0] - b.x, dz = to[1] - b.z, dist = Math.hypot(dx, dz), from = [b.x, b.z]; let dir, f; if (good) { const q = plan(h, b, tm); dir = q[1] + gauss() * 0.013; f = clamp(q[2] + gauss() * 0.04, 0.02, 1); } else { dir = Math.atan2(dz, dx) + gauss() * 0.034; f = clamp(quick(left > dist + 0.5 ? Math.min(left, dist + 2.5) : dist) * (1 + gauss() * 0.3) + gauss() * 0.02, 0.03, 1); } hit(b, dir, f); n++; const end = tm + play(h, b, tm); tm = Math.round(end + 4); if (b.state === 'in') break; if (b.state === 'lost') b = ball(...from); if (!['rest', 'in', 'lost'].includes(b.state)) { st.stuck[h.id] = (st.stuck[h.id] ?? 0) + 1; b.state = 'rest'; b.vx = b.vz = 0; } st.strokes++; } if (n === 1) st.ace[h.id] = (st.ace[h.id] ?? 0) + 1; st.sum[h.id] = (st.sum[h.id] ?? 0) + n; total += n; } return total; };
  const crowd = (H, good, N) => { const st = { stuck: {}, sum: {}, ace: {}, strokes: 0 }, l = Array.from({ length: N }, () => round(H, good, st)).sort((a, b) => a - b); return { ...st, l, median: l[N >> 1], mean: l.reduce((a, b) => a + b) / N, say: H.map((h) => `${h.name} ${(st.sum[h.id] / N).toFixed(1)}${st.ace[h.id] ? ` (${Math.round((st.ace[h.id] / N) * 100)} % in one)` : ''}`).join(', ') }; };
  const first = crowd(HOLES, false, 60), good = crowd(HOLES, true, 12);
  t.ok(first.mean > 25.1 && first.mean < 30.7 && good.mean > 18 && good.mean < 22, `a first round on Diversey takes ${first.mean.toFixed(1)} strokes (${first.l[0]} to ${first.l.at(-1)}; the plan says 27.9), with practice ${good.mean.toFixed(1)} (20.0): ${good.say}`);
  t.ok([first, good].every((r) => Object.values(r.stuck).reduce((a, b) => a + b, 0) < 0.01 * r.strokes) && Object.values(good.ace).every((n) => n / 12 < 0.75), 'every ball comes to rest, and no hole is an ace every time');
}

// ------------------------------------------------------------------- slow and fast screens --
{
  const end = (fps) => { const h = HOLES[6]; if (g.act) { g.act.cancel?.(); g.act = null; } P.place(...toWorld(h, -0.75, 0)); s.run(0.3); s.tap('KeyE'); s.tap('Space'); s.run(0.5); P.yaw = h.a - Math.PI / 2 + 0.05; const dt = 1 / fps, hold = 0.6; I.set('Space', true); for (let k = 0; k < Math.round(hold * fps); k++) s.frame(dt); I.set('Space', false); for (let k = 0; k < 25 * fps && !(peek().phase === 'aim' && peek().state === 'rest' && peek().strokes); k++) s.frame(dt); const q = peek(); return [q.x, q.z]; };
  const a = end(30), b = end(60), c = end(144), d = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(c[0] - b[0], c[1] - b[1]));
  t.ok(d < 0.35, `the same putt with 30, 60 and 144 pictures a second ends within ${(d * 100).toFixed(0)} cm`);
  g.act?.cancel?.(); g.act = null; s.run(0.2);
}

// ---------------------------------------------------------------------------- runs across --
{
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

// ------------------------------------------------- somebody presses it all --
{
  const bad = [], K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowUp'], once = ['KeyV', 'KeyX', 'KeyR', 'KeyC', 'Digit1', 'KeyT', 'Backspace', 'KeyE'], cam = stage.camera;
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
      if (q.phase !== phase || q.phase === 'aim' || q.phase === 'card') { phase = q.phase; since = clock; } else if (clock - since > 32) { bad.push(`${name}: ${phase} for ever, ${JSON.stringify(q).slice(0, 200)}`); break; }
    }
    secs += clock;
    for (let i = 0; i < 3 && g.act; i++) { s.run(0.4); s.tap('KeyE'); }
    s.run(0.3);
    if (traces()) bad.push(`${name}: leaves ${traces()}`);
  };
  for (const h of HOLES) { back(); P.place(...toWorld(h, -0.6, 0)); s.run(0.3); s.tap('KeyE'); mash(`hole ${h.id}`, 25); }
  t.ok(!bad.length, `${games} games with random hands on the keys, ${secs.toFixed(0)} s: nothing hangs, nothing is left over${bad.length ? `: ${[...new Set(bad)].slice(0, 5).join('; ')}` : ''}`);
}
t.done();
