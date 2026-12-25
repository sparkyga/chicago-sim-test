// Tennis and pickleball, the rules alone: model players of different skill play hundreds of games against opponents of growing strength.
import { suite } from './boot.mjs';
import { dice, Hand, match, median, PEOPLE, PICKLE, Rally, rally, row, skill, TENNIS } from './rackets.mjs';
import { Path } from '../../src/landmarks/courts/rally';

const t = suite('rackets'), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), pc = (v) => `${Math.round(100 * v)}%`, share = (a, f) => a.filter(f).length / a.length;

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
{ // "Hold Space, let go when the rings meet", followed word for word: the button that has started a rally, or went down during a serve, counts for the ball that comes.
  const go = (mode, down) => { const rnd = dice(9), r = new Rally(rnd, mode, TENNIS); r.skill = skill(0.3); if (mode === 'points') r.begin(-1); else r.reset(); let hit = 0, balls = 0, on = false, was = 0;
    for (let i = 0; i < 60 * 240 && balls < 20; i++) {
      // Runs to the ball, and thinks of nothing but the rings.
      if (!on && down(r)) { r.press(); on = true; }
      const c = r.cue; if (on && r.phase === 'toss' && c && c.left <= 0) { r.release(); on = false; }
      if (on && r.phase === 'live' && r.turn === 1 && c && c.left <= 0) { r.release(); on = false; balls++; if (r.near.stroke?.hit) hit++; }
      const z = r.tip ? Math.sign(r.tip.z - r.near.z) * Math.min(1, Math.abs(r.tip.z - r.near.z) * 3) : 0, x = r.tip ? Math.sign(r.tip.x - r.near.x) * Math.min(1, Math.abs(r.tip.x - r.near.x) * 3) : 0; r.hints = true; r.step(1 / 60, x, z); r.events.length = 0;
      if (r.phase === 'over' && was !== 'over' && on) { r.release(); on = false; } was = r.phase;
      if (mode === 'points' && r.done) r.begin(-1);
    }
    return [hit, balls]; };
  const [a, n] = go('hit', (r) => r.phase === 'ready' || (r.phase === 'over' && r.t - r.since > 0.6) || (r.phase === 'live' && r.turn === -1)), [b, m] = go('points', (r) => (r.phase === 'toss' && r.server === -1) || (r.phase === 'ready' && r.server === 1 && r.t - r.since > 1.2) || (r.phase === 'live' && r.turn === -1));
  t.ok(n > 15 && a / n > 0.9 && m > 15 && b / m > 0.85, `a button held from the start hits: just hitting ${a} of ${n}, serves and what follows ${b} of ${m}`);
}
{ // Where one aims matters: whoever always plays to the same side is found out.
  class Always extends Hand { read(r) { const p = super.read(r); if (p) { p.side = this.me.where === 'open' ? -Math.sign(r.far.z || 1) : 1; p.soft = false; p.tap = false; } return p; } }
  const wins = (where) => share(many(40, (i) => { const rnd = dice(i * 13 + 5), r = new Rally(rnd, 'points'), h = new Always({ ...PEOPLE.ordinary, where }, rnd); r.skill = skill(1); r.begin(i & 1 ? 1 : -1); for (let u = 0; u < 900 && !r.done; u += 1 / 60) { const [x, z] = h.act(r, (q) => r.press(q), () => r.release(), 1 / 60); r.step(1 / 60, x, z); r.events.length = 0; } return r.won === 1; }), Boolean), open = wins('open'), same = wins('same');
  t.ok(open - same > 0.2, `always to the same side wins ${pc(same)} against strength 1, to the open side ${pc(open)}`);
}
{ // The others come forward too. A ball low at their feet comes back softer than one they can take high.
  const seen = {}, low = [], high = [];
  for (const [K, who] of [[TENNIS, 'good'], [PICKLE, 'good']]) {
    let points = 0, up = 0, came = false, was = '', path = null;
    for (let i = 0; i < 14; i++) {
      const rnd = dice(i * 7 + 3), r = new Rally(rnd, 'points', K), h = new Hand(PEOPLE[who], rnd); r.skill = skill(1.2, K); r.begin(i & 1 ? 1 : -1);
      for (let t = 0; t < 600 && !r.done; t += 1 / 60) {
        const [x, z] = h.act(r, (q) => r.press(q), () => r.release(), 1 / 60); r.step(1 / 60, x, z); r.events.length = 0;
        if (r.phase === 'live' && r.far.x < K.L * 0.62) came = true;
        if (r.path !== path) { path = r.path; const s = r.far.stroke; if (r.phase === 'live' && r.turn === 1 && s?.volley && r.far.x < K.L * 0.62 && path.legs[0].vy < 5) (s.y < K.net + 0.1 ? low : s.y > K.net + 0.4 ? high : []).push((path.bounce(1) - path.legs[0].t) / (1 + s.x / K.L)); }
        if (was !== 'over' && r.phase === 'over') { points++; if (came) up++; came = false; } was = r.phase;
      }
    }
    seen[K.id] = up / points;
  }
  t.ok(seen.tennis > 0.04 && seen.tennis < 0.5 && seen.pickle > 0.25 && low.length > 10 && (high.length < 4 || median(low) > median(high) * 1.1), `they come to the net in ${Math.round(100 * seen.tennis)}% of the points of tennis and ${Math.round(100 * seen.pickle)}% of pickleball; a volley from below the net flies ${median(low).toFixed(2)}, from above ${high.length ? median(high).toFixed(2) : '-'}`);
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
{ // On a roof a ball may bounce once and go over the edge, or never come down on the court at all. Whoever has to reach it counted up to a second bounce that never comes: the game stood still for good, also for somebody who only walked
  // past two people who play. The point has to end, too. The guard is for the test, or it would hang here as well.
  const at = Path.prototype.at, bad = [], seen = { once: 0, never: 0 }; let calls = 0;
  Path.prototype.at = function (...a) { if (++calls > 20000) throw new Error('counts without end'); return at.apply(this, a); };
  for (const K of [TENNIS, PICKLE]) for (const mode of ['hit', 'points', 'both']) for (const by of [1, -1]) for (const [what, far] of [['once', -1], ['never', 4]]) for (const close of [false, true]) {
    const r = new Rally(dice(3), mode, K), name = `${K.id}, ${mode}, ${by > 0 ? 'near' : 'far'} player, bounces ${what}${close ? ', somebody at the net' : ''}`; r.around = { edge: [-K.L - 1.5, K.L + 1.5, -K.W - 1, K.W + 1] }; r.begin(by); r.step(1 / 60);
    if (close) (by > 0 ? r.far : r.near).x = by * K.L * 0.4;
    r.n = 5; calls = 0;
    try {
      r.fly(by, { x: -by * K.L, y: 1, z: 0.3 }, { vx: by * (2 * K.L + far), vy: (K.r - 1 + 9.81 / 2), vz: 0, T: 1 });
      const P = r.path; if (P.gone && P.net === null && P.bounce(2) === Infinity && (P.bounce(1) === Infinity) === (what === 'never')) seen[what]++;
      let t = 0; for (; t < 8 && r.phase === 'live' && r.path === P; t += 1 / 60) { calls = 0; r.step(1 / 60); r.events.length = 0; }
      if (t >= 8) bad.push(`${name}: the point never ends`);
    } catch (e) { bad.push(`${name}: ${e.message}`); }
  }
  Path.prototype.at = at;
  t.ok(!bad.length && seen.once === 24 && seen.never === 24, `over the edge of a roof after one bounce (${seen.once}) or none (${seen.never}) the point ends and nothing stands still${bad.length ? `: ${bad.slice(0, 4).join('; ')} (${bad.length})` : ''}`);
}
t.done();
