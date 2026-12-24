// Tennis and pickleball: model players play thousands of strokes against the rules alone, then somebody at the keys plays every place of the game to the end, and stops at every moment one can stop at.
import { boot, dice as die, pause, suite } from './boot.mjs';
import { dice, Hand, Keys, match, median, PEOPLE, PICKLE, play, Rally, rally, row, skill, TENNIS } from './rackets.mjs';

const t = suite('tennis'), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), pc = (v) => `${Math.round(100 * v)}%`, share = (a, f) => a.filter(f).length / a.length;

// ------------------------------------------------------------------ the rules alone --
{ // Wins in a row, each one against somebody a bit stronger. Within a third of what the plan asks for.
  const want = { 'first time': 0, newcomer: 4, ordinary: 8, good: 11, 'very good': 23 }, got = {}, hit = {};
  for (const k of Object.keys(want)) { got[k] = median(many(25, (i) => row(k, i + 1))); hit[k] = median(many(40, (i) => rally(k, i + 1).n)); }
  const near = (a, b) => Math.abs(a - b) <= Math.max(1, b / 3) + 1e-9, v = Object.values(got), h = Object.values(hit);
  t.ok(Object.entries(want).every(([k, n]) => near(got[k], n)) && v.every((n, i) => !i || n > v[i - 1]), `wins in a row, median: ${Object.entries(got).map(([k, n]) => `${k} ${n} (${want[k]})`).join(', ')}`);
  t.ok(h[0] >= 5 && h[4] >= 30 && h[4] < 75 && h.every((n, i) => !i || n >= h[i - 1] * 0.85), `just hitting, median strokes: ${h.join(', ')}`);
}
{
  const p = many(16, (i) => row('first time', i + 1, { K: PICKLE })), q = many(16, (i) => row('ordinary', i + 1, { K: PICKLE })), r = many(12, (i) => row('very good', i + 1, { K: PICKLE }));
  t.ok(median(p) <= 3 && median(q) >= 4 && median(q) <= 13 && median(r) > median(q), `pickleball, wins in a row: first time ${median(p)}, ordinary ${median(q)}, very good ${median(r)}`);
}
{ // Whoever waits for the ring to light up and needs 0.27 s, whoever only taps, and whoever does not miss at all.
  const slow = many(60, (i) => rally({ react: 0.4, sd: 0.03, bias: 0.07, aim: 0, load: 0.4 }, i + 1).n), taps = many(60, (i) => rally({ react: 0.4, sd: 0.06, bias: 0.03, aim: 0, load: 0 }, i + 1).n), sure = many(12, (i) => rally({ react: 0.18, sd: 0, bias: 0, aim: 0, load: 0.3 }, i + 1).n);
  t.ok(median(slow) > 10 && share(slow, (n) => n > 10) > 0.75, `whoever waits for the light and needs 0.27 s gets past 10 in ${pc(share(slow, (n) => n > 10))} of rallies, median ${median(slow)}`);
  t.ok(median(taps) >= 10, `taps alone: median ${median(taps)}`);
  t.ok(Math.max(...sure) < 400, `it ends for everybody, also for somebody who is never off: ${Math.max(...sure)} strokes at most`);
  const two = 1 - (1 - share(many(80, (i) => rally('first time', i + 7).n), (n) => n >= 5)) ** 2;
  t.ok(two > 0.7, `a first-timer gets a rally of 5 within two tries in ${pc(two)} of cases`);
}
{ // The picture may come 30 or 144 times a second.
  const at = [30, 60, 144].map((f) => { const m = many(50, (i) => match('ordinary', 0.95, i + 1, { dt: 1 / f })), h = many(50, (i) => rally('ordinary', i + 1, { dt: 1 / f }).n); return { f, won: share(m, (q) => q.won), n: median(h), time: median(m.map((q) => q.r.t / 60)) }; });
  const w = at.map((a) => a.won), n = at.map((a) => a.n);
  t.ok(Math.max(...w) - Math.min(...w) < 0.27 && Math.max(...n) < Math.min(...n) * 1.6, `the same at every frame rate: ${at.map((a) => `${a.f} a second: wins ${pc(a.won)}, ${a.n} strokes, ${a.time.toFixed(1)} min`).join('; ')}`);
  t.ok(at.every((a) => a.time > 0.8 && a.time < 4), 'a game takes one to four minutes');
}
{ // One way to play must not be enough.
  const o = PEOPLE.ordinary, ways = { plain: o, 'never aims': { ...o, aim: 0 }, 'only taps': { ...o, load: 0, aim: 0 }, 'only drop shots': { ...o, soft: 1, drop: 1 }, 'only lobs': { ...o, soft: 1, drop: 0 }, 'always the corner, full swing': { ...o, aim: 1, load: 1 }, 'always to the net': { ...o, net: 1 } };
  const w = Object.fromEntries(Object.entries(ways).map(([k, who]) => [k, share(many(40, (i) => match(who, 1, i * 3 + 1)), (m) => m.won)]));
  t.ok(Object.values(w).every((v) => v < 0.93) && w['only taps'] < w.plain && w['never aims'] < w.plain && w['only drop shots'] <= w.plain + 0.12 && w['only lobs'] <= w.plain + 0.12, `against somebody of strength 1: ${Object.entries(w).map(([k, v]) => `${k} ${pc(v)}`).join(', ')}`);
}
{ // First to seven, two ahead, and at 8 : 8 the next one decides. The serve changes after the first point, then every two.
  const r = new Rally(dice(5), 'points'), bad = [], serves = [];
  const point = (won) => { r.phase = 'live'; r.n = 4; r.turn = -won; r.end('wide', won); const d = r.done; if (!d) r.next(); return d; };
  for (const [a, b, over] of [[7, 5, 1], [7, 6, 0], [8, 6, 1], [8, 7, 0], [8, 8, 0], [9, 8, 1], [6, 6, 0], [7, 0, 1]]) { r.begin(1); r.pts = [a - 1, b]; if (point(1) !== !!over) bad.push(`${a} : ${b}`); r.begin(1); r.pts = [b, a - 1]; if (point(-1) !== !!over) bad.push(`${b} : ${a}`); }
  r.begin(1); for (let i = 0; i < 12; i++) { serves.push(r.server === 1 ? 'n' : 'f'); point(i % 2 ? 1 : -1); }
  t.ok(!bad.length && serves.join('') === 'nffnnffnnffn', `counting: ${bad.join(', ') || 'seven and two ahead, 9 : 8 at the latest'}, serves ${serves.join('')}`);
}
{ // Somebody who presses anything at all.
  let odd = 0, stuck = 0, done = 0;
  for (let i = 0; i < 48; i++) for (const K of [TENNIS, PICKLE]) {
    const rnd = dice(i * 97 + 1), mode = i % 2 ? 'points' : 'hit', r = new Rally(rnd, mode, K);
    if (mode === 'points') r.skill = skill(rnd() * 1.5, K, 0.15, 0.15);
    if (rnd() < 0.3) r.around = { wx: rnd() - 0.5, wz: rnd() - 0.5, fence: [-18, 18, -9, 9, 3] };
    r.begin(rnd() < 0.5 ? 1 : -1);
    let mx = 0, mz = 0, phase = '', since = 0;
    for (let s = 0; s < 100; s += 1 / 60) {
      if (rnd() < 0.03) { mx = rnd() * 2 - 1; mz = rnd() * 2 - 1; }
      if (rnd() < 0.05) r.press(rnd() < 0.3); if (rnd() < 0.08) r.release(); if (rnd() < 0.002) r.drop();
      r.step(rnd() < 0.05 ? 0.1 : 1 / 60, mx, mz);
      const q = r.ball({ x: 0, y: 0, z: 0 });
      if (![r.near.x, r.near.z, r.far.x, r.far.z, q?.x ?? 0, q?.y ?? 0, q?.z ?? 0].every(Number.isFinite)) odd++;
      if (r.phase !== phase) { phase = r.phase; since = r.t; } else if (r.t - since > 45 && !(mode === 'hit' && phase === 'over')) { stuck++; since = r.t; }
      r.events.length = 0;
      if (r.done) { done++; r.begin(1); }
    }
  }
  t.ok(!odd && !stuck && done > 10, `pressing anything at all: ${done} games end, ${stuck} times nothing went on, ${odd} numbers that are none`);
}

// ------------------------------------------------------------------- in the city --
const s = await boot({ radius: 220, save: { best: { tennis: 31 } } }), { game: g, player: P, world: W, input, store } = s, rnd = die(Number(process.env.SIM_SEED ?? 11)), C = store.data.counts;
const part = (id, k, kind) => { const all = (g.sites.live.get(id)?.root.children ?? []).map((m) => m.userData).filter((u) => u.court && u[k]); return (kind ? all.find((u) => u.court.kind === kind) : all[0])?.[k] ?? null; };
const stand = (x, z, high) => { P.x = x; P.z = z; P.y = W.floor(x, z, high + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; };
const free = () => { const q = W.collision.resolve(P.x, P.z, P.y, P.y + 1.8, 0.34, 0.5); return !q.hx && !q.hz; };
const beside = (c, side = 1) => { stand(...c.world(1.1 * side, c.side * (c.w + 0.3)), c.y(0, 0)); s.run(0.3); };
/** E, and the answer that says so. */
const begin = async (what) => { s.tap('KeyE'); await pause(2); s.run(0.05); if (!g.question.root.hidden) { const i = [...g.question.list.children].findIndex((b) => b.textContent.includes(what)); if (i < 0) return false; s.tap(`Digit${i + 1}`); await pause(2); } s.run(0.05); return !!g.act; };
const PLACES = [['Irene', 'courts:29', 'tennis'], ['Dana', 'courts:5', 'tennis'], ['Oskar', 'courts:36', 'tennis'], ['Dev', 'courts:hall', 'tennis'], ['Etta', 'courts:34', 'tennis'], ['roof by the ballpark', 'courts:19', 'pickle'], ['Throop Street', 'courts:12', 'pickle'], ['Oz Park', 'courts:27', 'pickle']];

/** Nothing of the game is left: hands, picture, signs, keys, the regular back with the locals, feet on free ground. */
const left = (Y, view) => { s.run(0.4); const o = []; if (g.act) o.push('still playing'); if (Math.abs(g.stage.camera.near - 0.12) > 1e-6) o.push('lens'); if (g.stage.zoom) o.push('zoom'); if (Y.signs.mesh.visible && Y.signs.on?.()) o.push('signs'); for (let i = 0; i < 5; i++) if (Y.cast.at[i * 2].w) o.push(`part ${i}`); if (store.data.camera.foot !== view) o.push('view'); if (!s.garage.riding && !free()) o.push(`stands in something at (${P.x.toFixed(1)}, ${P.z.toFixed(1)})`); return o; };

const ends = [], wrong = [], cards = [];
for (const [name, id, kind] of PLACES) {
  const q = g.sites.list.find((o) => o.id === id);
  if (!q) { if (id !== 'courts:hall') wrong.push(`${name}: no ${id}`); continue; }
  const h = g.locals.list.find((l) => l.name === name), at = h ?? q;
  await s.put(at.x, at.z, 0, h?.y); s.run(1.2);
  const Y = part(id, 'court', kind), T = part(id, 'tennis', kind), view = store.data.camera.foot;
  if (!Y) { wrong.push(`${name}: no court`); continue; }
  beside(Y.mate.spot);
  if (!(await begin('Points'))) { wrong.push(`${name}: ${g.prompts.current?.label ?? 'no prompt'}, and no game begins`); continue; }
  if (h && T.yard.mate.host?.name !== name) wrong.push(`${name} does not play`);
  const r = T.rally, key = new Keys(s, 'good', rnd), was = C[`row:${kind}`] ?? 0;
  r.pts = [6, 6]; // straight to the end of a close one
  let time = 0, shown = null;
  for (; time < 420 && !(r.done && r.t - r.since > 1.2); time += 1 / 40) { key.frame(T, 1 / 40); s.frame(1 / 40); }
  key.clear();
  const [a, b] = r.pts, won = r.won === 1;
  if (!r.done || Math.abs(a - b) !== (Math.max(a, b) === 9 && Math.min(a, b) === 8 ? 1 : 2)) wrong.push(`${name}: ${a} : ${b} after ${time.toFixed(0)} s, ${r.phase}`);
  if ((C[`row:${kind}`] ?? 0) !== (won ? was + 1 : 0)) wrong.push(`${name}: the row is ${C[`row:${kind}`]} after ${was}`);
  shown = g.act?.keys.map((k) => k.label).join(); if (!/Again/.test(shown ?? '')) wrong.push(`${name}: ${shown} at the end`);
  cards.push(`${name} ${a} : ${b}`);
  s.tap('Space'); s.run(0.3); if (r.done || r.pts[0] + r.pts[1]) wrong.push(`${name}: Space does not begin again`);
  s.tap('KeyE'); ends.push(...left(Y, view).map((o) => `${name}: ${o}`));
  s.run(14); if (h && Y.mate.lent) { s.run(12); if (Y.mate.lent) wrong.push(`${name} does not go back`); }
}
t.ok(!wrong.length && cards.length >= 7, `a tie-break to the end at every place: ${cards.join(', ')}${wrong.length ? ` | ${wrong.join('; ')}` : ''}`);
t.ok(!ends.length, `and nothing is left behind${ends.length ? `: ${ends.join('; ')}` : ''}`);
t.ok(store.data.best.tennis === 31 && Object.keys(C).some((k) => k.startsWith('beat:')), `the best rally of an old save stays ${store.data.best.tennis}, first wins are kept: ${Object.keys(C).filter((k) => k.startsWith('beat:')).join(', ')}`);

{ // Stopping: by E, by teleport, by calling the bike, by the menu, at every stage of a game.
  const id = 'courts:29', q = g.sites.list.find((o) => o.id === id), bad = [], seen = {};
  const stages = { 'jogging over': (r) => r.t > 0.6, 'before a serve': (r) => r.phase === 'ready' && r.t - r.since > 0.8 && r.t > 4, 'the ball in the air': (r) => r.phase === 'toss' && r.t - r.since > 0.5, 'racket back': (r) => !!r.near.load, 'in the swing': (r) => r.near.stroke?.hit && r.near.stroke.kind !== 'serve', 'their turn': (r) => r.phase === 'live' && r.turn === -1 && r.n > 1, 'after a point': (r) => r.phase === 'over' && r.t - r.since > 0.6 };
  const ways = { E: () => s.tap('KeyE'), teleport: () => { g.goTo(P.x + 60, P.z + 30); }, bike: () => s.tap('Digit1'), menu: () => { input.active = false; s.run(0.5); input.clear(); input.active = true; s.run(0.3); if (g.act?.title !== 'Tennis') bad.push('a menu ends the game'); s.tap('KeyE'); } };
  let k = 0;
  for (const mode of ['Points', 'Just hitting']) for (const [stage, when] of Object.entries(stages)) {
    if (mode === 'Just hitting' && stage === 'before a serve') continue;
    const [way, stop] = Object.entries(ways)[k++ % 4], h = g.locals.list.find((l) => l.name === 'Irene');
    if (!g.sites.live.get(id) || Math.hypot(P.x - h.x, P.z - h.z) > 60 || s.garage.riding || s.garage.current) { s.garage.forget(); await s.put(h.x, h.z, 0); s.run(1.1); }
    const Y = part(id, 'court', 'tennis'), T = part(id, 'tennis', 'tennis'), view = store.data.camera.foot;
    for (let i = 0; i < 30 && Y.mate.lent; i++) s.run(1);
    beside(Y.mate.spot, k % 2 ? 1 : -1);
    if (!(await begin(mode))) { bad.push(`${mode}, ${stage}: nothing begins, ${g.prompts.current?.label}`); continue; }
    const key = new Keys(s, 'good', rnd); let time = 0;
    for (; time < 90 && !when(T.rally); time += 1 / 60) { if (T.rally.t > 0.5 || stage !== 'jogging over') key.frame(T); s.frame(); }
    if (time >= 90) { bad.push(`${mode}: never ${stage}`); key.clear(); s.tap('KeyE'); continue; }
    key.clear(); stop(); for (let i = 0; i < 400 && !g.settled; i++) { s.frame(); await pause(); }
    seen[way] = (seen[way] ?? 0) + 1;
    if (way === 'bike') { s.run(0.4); if (g.act) bad.push(`${stage}: the bike does not end it`); s.garage.forget(); }
    if (g.sites.live.get(id)) bad.push(...left(Y, view).map((o) => `${mode}, ${stage}, ${way}: ${o}`));
  }
  void q;
  t.ok(!bad.length && Object.values(seen).every((n) => n >= 3), `stopping at ${k} moments, ${Object.entries(seen).map(([w, n]) => `${w} ${n}`).join(', ')}${bad.length ? `: ${bad.join('; ')}` : ''}`);
}

{ // Dana's three balls: hold, aim, let go. Afterwards the pastimes know the place, and the hunt still has its basket.
  const h = g.locals.list.find((l) => l.name === 'Dana'); s.garage.forget(); await s.put(h.x, h.z, 0); s.run(1.2);
  const Y = part('courts:5', 'court', 'tennis'), T = part('courts:5', 'tennis', 'tennis'); delete C['tennis:lesson'];
  beside(Y.mate.spot); const on = await begin('Three balls'), key = new Keys(s, 'good', rnd); let time = 0; const from = s.said.length;
  for (; time < 90 && T.lesson; time += 1 / 60) { key.frame(T); s.frame(); }
  key.clear(); const lines = s.said.slice(from).filter((l) => l.startsWith('Dana:')); s.run(0.5);
  t.ok(on && !T.lesson && C['tennis:lesson'] === 1 && lines.length >= 4 && g.act?.title === 'Tennis', `Dana throws three balls, ${time.toFixed(0)} s: ${lines.map((l) => l.slice(6, 40)).join(' / ')}`);
  s.tap('KeyE'); s.run(1);
  const at = ['tennis', 'tennis-points', 'pickle'].map((id) => g.games.list.find((p) => p.id === id).spots?.length ?? 0);
  t.ok(at[0] >= 4 && at[1] >= 4 && at[2] >= 5 && typeof h.then === 'function', `pins: ${at.join(', ')} places, and Dana asks after a talk`);
}
t.done();
