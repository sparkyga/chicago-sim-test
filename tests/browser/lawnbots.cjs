// Simulated players for bags, mini golf, the driving range and skipping stones: a newcomer should enjoy it, a feel for it should pay.
// The physics run without graphics, so this only needs the page to load the modules.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ start: false }), t = suite('lawnbots'), run = (f, a) => p.evaluate(f, a), pct = (v) => `${Math.round(v * 100)}%`;
  await run(async () => {
    const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
    [window.putt, window.course, window.toss, window.skip, window.drive] = await Promise.all(['putt', 'course', 'toss', 'skip', 'drive'].map(at));
    let seed = 11;
    window.rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    window.gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd());
    window.clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  });

  // -------------------------------------------------------------- mini golf --
  const golf = await run(() => {
    const { HOLES, MOST, ahead } = course, P = putt, flat = (d) => { let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; let v = P.speed(m), x = 0; while (v > 0 && x < 40) { x += v * 0.01; v -= (0.52 + 0.045 * v) * 0.01; } if (x < d + 0.35) lo = m; else hi = m; } return (lo + hi) / 2; }, T = Array.from({ length: 61 }, (_, i) => flat(i * 0.25)), quick = (d) => { const k = clamp(d / 0.25, 0, 59.9), i = k | 0; return T[i] + (T[i + 1] - T[i]) * (k - i); };
    const go = (h, b, dir, s, tm) => { const c = { ...b }; P.hit(c, dir, s); P.play(h, c, tm); return c; }, cost = (h, c) => (c.state === 'in' ? 0 : c.state === 'lost' ? 3 : 1 + Math.min(1.2, ahead(h, c.x, c.z).left * 0.14)), memo = new Map();
    // Someone who has played it: tries strokes in the head, then misses by a little.
    const plan = (h, b, tm) => {
      const k = `${h.id}:${b.x.toFixed(2)}:${b.z.toFixed(2)}:${h.moving || h.id === 6 ? Math.round(tm * 5) : 0}`;
      if (memo.has(k)) return memo.get(k);
      const to = ahead(h, b.x, b.z).to, d0 = Math.atan2(to[1] - b.z, to[0] - b.x), dist = Math.hypot(to[0] - b.x, to[1] - b.z), list = [];
      for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const dir = d0 + (i / 4 - 1) * 0.13, s = clamp(quick(dist) * (0.78 + 0.2 * j), 0.02, 1); list.push([cost(h, go(h, b, dir, s, tm)), dir, s]); }
      list.sort((x, y) => x[0] - y[0]);
      let top = null;
      for (const [, dir, s] of list.slice(0, 5)) { let c = 0; for (const [e, g] of [[0, 0], [0.012, 0.02], [-0.012, -0.02], [0.012, -0.02], [-0.012, 0.02]]) c += cost(h, go(h, b, dir + e, clamp(s + g, 0.02, 1), tm)); if (!top || c < top[0]) top = [c, dir, s]; }
      memo.set(k, top); return top;
    };
    const round = (good, st) => {
      let total = 0;
      for (const h of HOLES) {
        let b = P.ball(...h.tee), n = 0, tm = Math.round(rnd() * 40);
        for (;;) {
          if (n === MOST - 1) { n++; break; }
          const { to, left } = ahead(h, b.x, b.z), dx = to[0] - b.x, dz = to[1] - b.z, dist = Math.hypot(dx, dz), from = [b.x, b.z];
          let dir, s;
          if (good) { const q = plan(h, b, tm); dir = q[1] + gauss() * 0.013; s = clamp(q[2] + gauss() * 0.04, 0.02, 1); } else { dir = Math.atan2(dz, dx) + gauss() * 0.034; s = clamp(quick(left > dist + 0.5 ? Math.min(left, dist + 2.5) : dist) * (1 + gauss() * 0.3) + gauss() * 0.02, 0.03, 1); }
          P.hit(b, dir, s); n++;
          const end = tm + P.play(h, b, tm);
          tm = Math.round(end + 4);
          if (b.state === 'in') break;
          if (b.state === 'lost') b = P.ball(...from);
          if (!['rest', 'in', 'lost'].includes(b.state)) { st.stuck++; b.state = 'rest'; b.vx = b.vz = 0; }
          if (!Number.isFinite(b.x + b.z + b.y)) st.nan++;
          if (h.h(b.x, b.z, end) === null && b.state === 'rest') st.off++; // a drawbridge may take it away later
        }
        st.sum[h.id] = (st.sum[h.id] ?? 0) + n; total += n;
      }
      return total;
    };
    const play = (good, N) => { const st = { stuck: 0, nan: 0, off: 0, sum: {} }, l = Array.from({ length: N }, () => round(good, st)).sort((x, y) => x - y); return { ...st, mean: l.reduce((x, y) => x + y) / N, best: l[0], worst: l[N - 1], par: l.filter((v) => v <= course.PAR).length / N, holes: Object.values(st.sum).map((v) => +(v / N).toFixed(1)) }; };
    return { par: course.PAR, first: play(false, 60), good: play(true, 10) };
  });
  t.ok(golf.par === 24, `nine holes, par ${golf.par}`);
  t.ok(golf.first.mean > 25 && golf.first.mean < 31 && golf.first.worst < 48, `a first round of golf takes ${golf.first.mean.toFixed(1)} strokes (${golf.first.best} to ${golf.first.worst}), ${pct(golf.first.par)} reach par; by hole ${golf.first.holes.join(' ')}`);
  t.ok(golf.good.mean < golf.first.mean - 5 && golf.good.mean > 15, `with practice ${golf.good.mean.toFixed(1)} (${golf.good.best} to ${golf.good.worst}); by hole ${golf.good.holes.join(' ')}`);
  t.ok([golf.first, golf.good].every((g) => !g.stuck && !g.nan && !g.off), 'every ball comes to rest on the felt, in the cup or is given back');

  // ------------------------------------------------------------------- bags --
  const bag = await run(() => {
    const T = toss, D = Math.PI / 180, R = 1.3, S = (x) => 0.5 - 0.5 * Math.cos((Math.PI * x) / R), Q = (s) => (Math.acos(1 - 2 * clamp(s)) * R) / Math.PI, F = [-(T.APART + 0.2), 1.055, 0.93], loft = 36 * D;
    const one = (s, dir, from, w = [0, 0]) => { const q = T.bag(true); T.toss(q, from, s, dir, loft); T.settle([q], w); return q; }, line = (f) => Math.atan2(-f[1], T.BOARD.hole - f[0]);
    let a = null, best = [0, 0]; for (let s = 0; s <= 1; s += 0.004) { const in_ = one(s, line(F), F).at === 'in'; if (in_) a ??= s; else if (a !== null) { if (s - a > best[1]) best = [(s + a) / 2, s - a]; a = null; } }
    const throwBy = (k, bags, mine) => { const f = [F[0], mine ? F[1] : -0.585, F[2]], q = T.bag(mine); bags.push(q); T.toss(q, f, clamp(S(clamp(Q(best[0]) + gauss() * k.t + (k.b ?? 0), 0, 2 * R)) + gauss() * 0.006), line(f) + gauss() * k.d * D + gauss() * 0.12 * D, loft + gauss() * 0.6 * D); slow = Math.max(slow, T.settle(bags, [0, 0])); };
    let slow = 0;
    // How steady the hand is, and how many games were played before.
    const kinds = { first: { t: 0.10, d: 1, games: 0 }, new: { t: 0.065, d: 0.65, games: 3 }, good: { t: 0.024, d: 0.3, games: 9 } }, out = { window: best };
    for (const [n, k] of Object.entries(kinds)) {
      let win = 0, tie = 0, turns = 0, sum = 0, in_ = 0, on = 0, perfect = 0, N = 60;
      for (let g = 0; g < N; g++) { let x = 0, y = 0, c = 0; if (n === 'first') k.b = gauss() * 0.08; while (c < 8 && x < 21 && y < 21) { const bags = [], q = T.friend(y - x, k.games), f = { t: q.t, d: q.d / D }; for (let i = 0; i < 4; i++) { throwBy(k, bags, true); throwBy(f, bags, false); } const u = T.points(bags, true), v = T.points(bags, false); if (u === 12) perfect++; sum += u; in_ += bags.filter((q) => q.mine && q.at === 'in').length; on += bags.filter((q) => q.mine && q.on).length; if (u > v) x += u - v; else y += v - u; c++; } turns += c; if (x > y) win++; else if (x === y) tie++; }
      out[n] = { win: win / N, tie: tie / N, turns: turns / N, turn: sum / turns, in: in_ / turns / 4, on: on / turns / 4, perfect };
    }
    // Wild throws in all sorts of wind, to see that every bag comes to rest.
    for (let k = 0; k < 2500; k++) { const bags = [], w = [gauss() * 4, gauss() * 4]; for (let i = 0; i < 8; i++) { const q = T.bag(i % 2 === 0), f = [F[0], i % 2 ? -0.585 : 1.055, F[2]]; bags.push(q); T.toss(q, f, clamp(0.5 + gauss() * 0.12), line(f) + gauss() * D, loft + gauss() * 6 * D); slow = Math.max(slow, T.settle(bags, w)); } }
    out.slow = slow;
    // Wind from the side moves a bag, but not off the lane.
    out.wind = one(best[0], line(F), F, [0, 6]).w - one(best[0], line(F), F).w;
    return out;
  });
  const row = (k) => `${pct(k.in)} in, ${pct(k.on)} on the board, ${k.turn.toFixed(1)} points a turn, wins ${pct(k.win)}`;
  t.ok(bag.first.on + bag.first.in > 0.3 && bag.first.turn > 1.2 && bag.first.win > 0.15 && bag.first.win < 0.7, `bags, first try: ${row(bag.first)}`);
  t.ok(bag.new.win > 0.2 && bag.new.win < 0.7 && bag.new.in > 0.05, `bags, after a few: ${row(bag.new)}`);
  t.ok(bag.good.win > 0.85 && bag.good.turn > bag.new.turn * 1.5 && bag.good.perfect > 0, `bags, with a feel for it: ${row(bag.good)}, ${bag.good.perfect} perfect turns`);
  t.ok(bag.first.turns <= 8 && bag.good.turns > 5, `a game lasts ${bag.good.turns.toFixed(1)} to ${bag.first.turns.toFixed(1)} turns`);
  t.ok(bag.slow < 4, `every bag comes to rest, the slowest after ${bag.slow.toFixed(1)} seconds`);
  t.ok(bag.wind > 0.03 && bag.wind < 0.4, `a 6 m/s side wind moves a bag by ${(bag.wind * 100).toFixed(0)} cm`);

  // ----------------------------------------------------------------- stones --
  const st = await run(() => {
    const K = skip, shores = { lagoon: { hand: 2.9, rough: 0.09, reach: 70 }, river: { hand: 1.3, rough: 0.1, reach: 48 }, beach: { hand: 1.05, rough: 0.22, reach: 400 }, rocks: { hand: 3, rough: 0.37, reach: 400 }, storm: { hand: 3, rough: 0.95, reach: 400 } }, kinds = { first: [0.55, 0.22, 0.52, 0.16], new: [0.72, 0.15, 0.48, 0.12], good: [0.9, 0.05, 0.36, 0.045] }, out = {};
    for (const [n, sh] of Object.entries(shores)) { out[n] = {}; for (const [k, [s, e, l, f]] of Object.entries(kinds)) { let sum = 0, top = 0; for (let i = 0; i < 500; i++) { const q = K.throwIt(clamp(s + gauss() * e), clamp(l + gauss() * f), sh, rnd); sum += q.hops; top = Math.max(top, q.hops); if (!q.done) out.open = true; } out[n][k] = [+(sum / 500).toFixed(1), top]; } }
    return out;
  });
  t.ok(!st.open && st.lagoon.first[0] >= 0.8 && st.lagoon.good[0] > st.lagoon.new[0] + 2 && st.lagoon.new[0] > st.lagoon.first[0], `stones on the lagoon: ${Object.entries(st.lagoon).map(([k, v]) => `${k} ${v[0]} (best ${v[1]})`).join(', ')}`);
  t.ok(st.lagoon.good[0] > st.beach.good[0] && st.beach.good[0] > st.rocks.good[0] && st.rocks.good[0] > st.storm.good[0], `waves make it harder: lagoon ${st.lagoon.good[0]}, river ${st.river.good[0]}, beach ${st.beach.good[0]}, rocks ${st.rocks.good[0]}, storm ${st.storm.good[0]}`);

  // ------------------------------------------------------------------ range --
  const dr = await run(() => {
    const V = drive, F = (w = [0, 0]) => ({ ground: () => 0, wind: w }), one = (c, e, w, r = () => 0.5) => { const s = V.fly(V.hit(V.CLUBS[c], [0, 0.07, 0], 0, e, r), F(w)); return { d: Math.hypot(s.x, s.z) / V.YARD, side: s.x / V.YARD, done: s.state === 'rest' }; };
    const bot = (sd) => { let sum = 0; for (let i = 0; i < 200; i++) sum += one(4, gauss() * sd, [0, 0], rnd).d; return sum / 200; };
    return { clubs: V.CLUBS.map((c, i) => [c.name, c.yards, Math.round(one(i, 0).d)]), early: one(4, -0.15), late: one(4, 0.15), back: one(4, 0, [0, -6]).d, head: one(4, 0, [0, 6]).d, bots: [bot(0.2), bot(0.12), bot(0.035)] };
  });
  t.ok(dr.clubs.every(([, y, d]) => Math.abs(d - y) < y * 0.05 + 2), `clubs go as far as they say: ${dr.clubs.map(([n, , d]) => `${n} ${d}`).join(', ')}`);
  t.ok(dr.early.side > 8 && dr.late.side < -8 && dr.early.d < 215 && dr.late.d < 205, `too early slices to the right (${dr.early.side.toFixed(0)} yards), too late hooks to the left (${-dr.late.side.toFixed(0)})`);
  t.ok(dr.back > dr.head + 25, `wind counts: ${dr.back.toFixed(0)} yards with it, ${dr.head.toFixed(0)} against it`);
  t.ok(dr.bots[0] < dr.bots[1] && dr.bots[1] < dr.bots[2] && dr.bots[0] > 150, `average drive: first try ${dr.bots[0].toFixed(0)}, a few baskets later ${dr.bots[1].toFixed(0)}, with a feel for it ${dr.bots[2].toFixed(0)}`);

  t.end(errs);
  await b.close();
})();
