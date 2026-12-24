// Bags against the nine regulars, without a browser: how often who wins, how long it takes, everybody beaten once, a train and the wind.
import { suite } from './boot.mjs';
import { field, only, PEOPLE, PERFECT, pick, throwers, wise } from './lawnkit.mjs';
import { PATTERNS } from '../../src/landmarks/lawn/bagart';
import { at, LANES } from '../../src/landmarks/lawn/lanes';
import * as T from '../../src/landmarks/lawn/toss';

const t = suite('bagsladder'), k = await field(), { s, g, I, P, S, gauss, rnd, peek, frame, press } = k, { begin, toss, again } = throwers(k, { at, T });

if (only(5)) { // Against the regulars: how often each kind of player wins.
  const model = (p, wise_, [ms, cm, w], n) => { let win = 0; for (let i = 0; i < n; i++) { let x = 0, y = 0, c = 0, first = true; while (x < 21 && y < 21 && (c < 8 || x === y) && c < 12) { const bags = []; for (let e = 0; e < 8; e++) { const me = (e % 2 === 0) === first, q = me ? [p[0], p[1], wise_] : [ms, cm, rnd() < w], [shot, u] = T.plan(bags, me, q[2]), b = T.bag(me); T.throwTo(b, T.HAND(me), u + ((gauss() * q[0]) / 1000) * T.RING.v, (gauss() * q[1]) / 100, shot); bags.push(b); T.settle(bags, [0, 0]); } const d = T.points(bags, true) - T.points(bags, false); if (d > 0) x += d; else y -= d; if (d) first = d > 0; c++; } if (x > y) win++; } return (win / n) * 100; };
  const rows = [], bad = [];
  for (const [n, i] of [['beginner', 0], ['casual', 3], ['good', 6]]) {
    await s.put(...at(LANES[i], 0, 7), 0); s.run(0.3); await begin(LANES[i]);
    let win = 0; const N = 130;
    for (let e = 0; e < N; e++) { while (toss(PEOPLE[n], wise(n), 1 / 30)); const q = peek(); if (q.you > q.them) win++; again(1 / 30); }
    s.run(0.1); s.tap('KeyE'); s.run(0.1);
    const want = model(PEOPLE[n], wise(n), T.LADDER[i], 400), got = (win / N) * 100;
    rows.push(`${n} against ${LANES[i].who.name} ${got.toFixed(0)}% (${want.toFixed(0)})`);
    if (Math.abs(got - want) > 10 + 200 / Math.sqrt(N) / 2) bad.push(`${n} against ${LANES[i].who.name}`);
  }
  t.ok(!bad.length, `games won, in brackets the model: ${rows.join(', ')}${bad.length ? `. Off: ${bad.join(', ')}` : ''}`);
}

// ------------------------------------------------------------------ pace --
if (only(6)) {
  await s.put(...at(LANES[1], 0, 7), 0); s.run(0.3); await begin(LANES[1]);
  const long = [], mine = [];
  for (let e = 0; e < 14; e++) { let own = 0, all = 0; const real = g.act.update; g.act.update = (dt) => { real(dt); const q = peek()?.phase; all += dt; if (/aim|hold|swing/.test(q)) own += dt; }; while (toss(PEOPLE.casual, true, 1 / 60, 0.45)); g.act.update = real; long.push(all); mine.push(own / all); again(); }
  s.run(0.1); s.tap('KeyE');
  t.ok(Math.max(...long) < 158 && pick(long, 0.5) < 150 && pick(mine, 0.5) > 0.3, `somebody who never skips and looks for half a second before every throw: a game takes ${pick(long, 0.5).toFixed(0)} s, ${Math.max(...long).toFixed(0)} at most, ${(pick(mine, 0.5) * 100).toFixed(0)} % of it one's own`);
}

// ----------------------------------------------------------- the regulars --
if (only(7)) {
  for (const c of Object.keys(S().counts)) if (/^bags:/.test(c)) delete S().counts[c];
  const odd = [], xp = [], said = [];
  for (const l of LANES) {
    const here = LANES.indexOf(l);
    await s.put(...at(l, 0, 7), 0); s.run(0.6); if (l.last) { await s.put(...at(l, 0, 60), 0); s.run(0.5); await s.put(...at(l, 0, 7), 0); s.run(0.4); }
    if (!(await begin(l))) { odd.push(`${l.id}: no game`); continue; }
    if (!g.act.title.includes(l.who.name)) { odd.push(`${l.id}: "${g.act.title}" instead of ${l.who.name}`); s.tap('KeyE'); continue; }
    const x0 = S().xp; s.said.length = 0;
    // The hand of the regular shakes for this one game.
    const rung = T.LADDER[here], was = [...rung]; rung[0] = 900; rung[1] = 60; for (let i = 0; i < 60 && peek().phase !== 'over'; i++) if (!toss(PERFECT, true) && peek().phase !== 'over') s.run(3); Object.assign(rung, was); // a train overhead has to be let through
    const q = peek(); if (q.phase !== 'over' || q.you <= q.them) odd.push(`${l.id}: ${q.phase}, ${q.you} to ${q.them}`);
    if (!S().counts[`bags:won:${l.id}`] || PATTERNS[S().counts['bags:set']]?.id !== l.id) odd.push(`${l.id}: no new bags`);
    xp.push(S().xp - x0); said.push(...s.said.filter((e) => e.startsWith(l.who.name)));
    if (g.quests.count('bags-all') !== `${here + 1} of 9`) odd.push(`${l.id}: the journal says ${g.quests.count('bags-all')}`);
    if (here === 7 && !/Walsh Park/.test(g.quests.text({ id: 'bags-all', steps: g.quests && [...'12'].map((_, i) => ['', 'Walsh Park'][i]), what: '' }))) odd.push('nobody says where to go on');
    again(); s.run(0.2); const names = g.act.keys.map((e) => e.label); if (!names.includes(PATTERNS.find((p) => p.id === l.id).name)) odd.push(`${l.id}: C is not called after the bags`); s.tap('KeyC'); s.tap('KeyE'); s.run(0.1);
  }
  t.ok(!odd.length && g.quests.has('bags-all') && xp.slice(1).every((v) => v >= 40), `all nine beaten one after the other, each hands over the bags and brings 40 XP or more (${xp.join(' ')}), then the quest is done${odd.length ? `: ${odd.join('; ')}` : ''}`);
}

// ----------------------------------------------------- a train and the wind --
if (only(8)) {
  const l = LANES.find((q) => q.train), F = g.trains.fleet; await s.put(...at(l, 0, 7), 0); s.run(0.4);
  // How often one passes, and for how long.
  let on = 0, times = 0, was = false; const c0 = F.clock; for (let i = 0; i < 1200; i++) { F.clock = c0 + i * 0.5; F.update(0); const o = [...F.around(l.x, l.z, 9)].some((q) => q.v > 2); if (o) on += 0.5; if (o && !was) times++; was = o; }
  const every = 600 / Math.max(1, times); F.clock = c0; F.update(0);
  await begin(l, -5.6, 1.1, 2);
  // A bag that hangs at the hole: short of it by a hand.
  let hung = null; for (let u = 0.47; u < 0.6 && !hung; u += 0.006) { const b = T.bag(true); T.throwTo(b, T.HAND(true), u, 0.03, 'slide'); T.settle([b], [0, 0]); if (T.hangs(b)) hung = u; }
  const drop = (u) => { I.set('Space', true); frame(); const h = T.RING.t0 + (u - T.RING.from) / T.RING.v; let c = 0; while (c + 1 / 40 < h) { frame(); c += 1 / 60; } P.yaw -= (0.03 - peek().ring.w) / 1.43; I.set('Space', false); frame(); };
  const real = F.around; let near = false; F.around = function* (...a) { if (near) yield { v: 10 }; void real; void a; };
  let before = null, after = null; for (let i = 0; i < 12 && !after; i++) { drop(hung ?? 0.52); for (let e = 0; e < 200; e++) frame(); const b = peek().thrown.at(-1); if (b && T.hangs(b)) { before = b.at; near = true; for (let e = 0; e < 90; e++) frame(); after = peek().thrown.at(-1).at; near = false; } toss(PERFECT, false); }
  t.ok(every > 40 && every < 130 && before === 'still' && after === 'in', `a train every ${every.toFixed(0)} s, ${(on / Math.max(1, times)).toFixed(1)} s long, shakes a bag that hangs at the hole into it (${before}, ${after})`);
  // The count waits for it.
  s.tap('KeyE'); s.run(0.1); await begin(l, -5.6, 1.1, 2); for (let i = 0; i < 3; i++) toss(PERFECT, false); near = true; toss(PERFECT, false); for (let e = 0; e < 300; e++) frame(); const waits = peek().phase, n = peek().thrown.length; near = false; for (let e = 0; e < 40; e++) frame(); const then = peek().phase; F.around = real; s.run(0.1); s.tap('KeyE'); s.run(0.1);
  t.ok(n === 4 && waits !== 'count' && then === 'count', `the count waits until it is gone (${waits}, then ${then})`);
}
if (only(9)) {
  const l = LANES.find((q) => q.wind), mid = (r) => r.reduce((a, [w, lo, hi]) => [a[0] + (hi - lo), a[1] + ((hi - lo) * (hi + lo)) / 2, a[2] + (hi - lo) * w], [0, 0, 0]), c = (r) => { const [a, u, w] = mid(r); return a ? [u / a, w / a] : [NaN, NaN]; };
  const G = {}; for (const [n, w] of [['calm', [0, 0]], ['tail', [4, 0]], ['head', [-4, 0]], ['side', [0, 4]]]) G[n] = c(T.gold('air', w));
  const flat = T.gold('slide').length > 6 && Math.abs(G.calm[1]) < 0.03, moves = G.tail[0] < G.calm[0] - 0.1 && G.head[0] > G.calm[0] + 0.1 && G.side[1] < G.calm[1] - 0.12;
  // Aiming at the gold is right in any wind, and so is what the regular does against it.
  const hit = []; for (const w of [[3, 1], [-2, 3], [0, -4]]) for (const shot of ['slide', 'air']) { const [u, v] = c(T.gold(shot, w)), b = T.bag(true); T.throwTo(b, T.HAND(true), u, v, shot); T.settle([b], w); hit.push(b.at === 'in'); const [U, V] = T.against(1, 0, 'air', T.HAND(false), w), q = T.bag(false); T.throwTo(q, T.HAND(false), U, V, 'air'); T.settle([q], w); hit.push(q.at === 'in'); }
  await s.put(...at(l, 0, 7), 0); s.conditions.wind = [3.2, 0.4]; s.run(0.4); await begin(l, -5.6, 1.1, 2); s.run(1.2); const a = c(peek().gold.air); s.tap('KeyE'); s.conditions.wind = [-3.2, -0.4]; await begin(l, -5.6, 1.1, 2); s.run(1.2); const b = c(peek().gold.air); s.tap('KeyE'); s.conditions.wind = [2.4, 0.8]; s.run(0.1);
  t.ok(flat && moves && hit.every(Boolean) && Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.15, `the wind moves the gold on the open beach (${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2)} m between west and east), and the gold stays right`);
  const wet = [T.slippery(0, 0), T.slippery(1, 0), T.slippery(0, 1), T.slippery(1, 0, true)].map((v) => { T.K.slide = v; return c(T.gold('slide'))[0]; }); T.K.slide = 0.33;
  t.ok(wet[1] > wet[0] + 0.02 && wet[2] < wet[0] - 0.03, `rain and snow move it too: ${wet.map((v) => v.toFixed(2)).join(', ')} m up the board when dry, wet, under snow, and on rough boards`);
}

t.done();
