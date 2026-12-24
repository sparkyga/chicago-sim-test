// Simulated players for mini golf and the full swing: a newcomer should enjoy it, a feel for it should pay. Those for bags and skipping stones play the
// real game without a browser: tests/sim/bags, bagsladder and stones. So do more players of golf: tests/sim/golf, swing, art, nine and deck.
// The physics run without graphics, so this only needs the page to load the modules.
const { open, suite } = require('./lib.cjs');

(async () => {
  const { b, p, errs } = await open({ start: false }), t = suite('lawnbots'), run = (f, a) => p.evaluate(f, a), pct = (v) => `${Math.round(v * 100)}%`;
  await run(async () => {
    const at = (n) => import(new URL(`/src/landmarks/lawn/${n}.ts`, location.href).href);
    [window.putt, window.course, window.drive] = await Promise.all(['putt', 'course', 'drive'].map(at));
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
          let end = tm + P.play(h, b, tm);
          // The leaves of the drawbridge go on moving under a ball that lies on them, and may drop it, before anybody has walked there.
          if (h.id === 6 && b.state === 'rest') { for (let k = 0; k < 4 / P.STEP && b.state !== 'in' && b.state !== 'lost'; k++) P.step(h, b, end + k * P.STEP); end += 4; end += P.play(h, b, end); }
          tm = Math.round(end + 4);
          if (b.state === 'in') break;
          if (b.state === 'lost') b = P.ball(...course.again(h, from, end));
          if (!['rest', 'in', 'lost'].includes(b.state)) { st.stuck++; st.where.push(`hole ${h.id} ${b.state} at ${b.x.toFixed(2)}, ${b.z.toFixed(2)}`); b.state = 'rest'; b.vx = b.vz = 0; }
          if (!Number.isFinite(b.x + b.z + b.y)) st.nan++;
          if (h.h(b.x, b.z, end) === null && b.state === 'rest') { st.off++; st.where.push(`hole ${h.id} off at ${b.x.toFixed(2)}, ${b.z.toFixed(2)}`); } // a drawbridge may take it away later
        }
        st.sum[h.id] = (st.sum[h.id] ?? 0) + n; total += n;
      }
      return total;
    };
    const play = (good, N) => { const st = { stuck: 0, nan: 0, off: 0, where: [], sum: {} }, l = Array.from({ length: N }, () => round(good, st)).sort((x, y) => x - y); return { ...st, mean: l.reduce((x, y) => x + y) / N, best: l[0], worst: l[N - 1], par: l.filter((v) => v <= course.PAR).length / N, holes: Object.values(st.sum).map((v) => +(v / N).toFixed(1)) }; };
    return { par: course.PAR, first: play(false, 60), good: play(true, 10) };
  });
  t.ok(golf.par === 24, `nine holes, par ${golf.par}`);
  t.ok(golf.first.mean > 25 && golf.first.mean < 31 && golf.first.worst < 48, `a first round of golf takes ${golf.first.mean.toFixed(1)} strokes (${golf.first.best} to ${golf.first.worst}), ${pct(golf.first.par)} reach par; by hole ${golf.first.holes.join(' ')}`);
  t.ok(golf.good.mean < golf.first.mean - 5 && golf.good.mean > 15, `with practice ${golf.good.mean.toFixed(1)} (${golf.good.best} to ${golf.good.worst}); by hole ${golf.good.holes.join(' ')}`);
  t.ok([golf.first, golf.good].every((g) => !g.stuck && !g.nan && !g.off), `every ball comes to rest on the felt, in the cup or is given back${[...golf.first.where, ...golf.good.where].slice(0, 5).map((q) => `; ${q}`).join('')}`);

  // -------------------------------------------------------------- full swing --
  const dr = await run(() => {
    const V = drive, bag = new V.Bag(0), F = (w = [0, 0]) => ({ ground: () => 0, wind: w }), one = (c, p, e, w, r = () => 0.5) => { const s = V.fly(bag.strike(c, p, e, [0, 0.07, 0], 0, V.TEE, r), F(w)); return { d: Math.hypot(s.x, s.z) / V.YARD, side: s.x / V.YARD, done: s.state === 'rest' }; };
    /** Somebody whose finger is off by so many seconds, at the top and at the ball. */
    const bot = (hold, tap) => { let sum = 0; for (let i = 0; i < 200; i++) { const e = gauss() * tap; sum += one(4, V.power(V.FULL + gauss() * hold), Math.abs(e) > V.LATE ? null : e, [0, 0], rnd).d; } return sum / 200; };
    return { clubs: V.CLUBS.map((c, i) => [c.name, c.yards, Math.round(one(i, 1, 0).d)]), early: one(4, 1, -0.1), late: one(4, 1, 0.1), none: one(4, 1, null).d, half: one(4, 0.5, 0).d, more: one(4, 1.1, 0).d, back: one(4, 1, 0, [0, -6]).d, head: one(4, 1, 0, [0, 6]).d, bots: [bot(0.07, 0.075), bot(0.042, 0.048), bot(0.016, 0.018)] };
  });
  t.ok(dr.clubs.every(([, y, d]) => Math.abs(d - y) < y * 0.05 + 2), `clubs go as far as they say: ${dr.clubs.map(([n, , d]) => `${n} ${d}`).join(', ')}`);
  t.ok(dr.early.side > 8 && dr.late.side < -8 && dr.early.d < 215 && dr.late.d < 215 && dr.none < dr.early.d, `a tap too early slices to the right (${dr.early.side.toFixed(0)} yards), too late hooks to the left (${-dr.late.side.toFixed(0)}), and both cost yards (${dr.early.d.toFixed(0)}, ${dr.late.d.toFixed(0)}), no tap most of all (${dr.none.toFixed(0)})`);
  t.ok(Math.abs(dr.half - dr.clubs[4][2] / 2) < 6 && dr.more > dr.clubs[4][2] + 15, `half a swing goes half as far (${dr.half.toFixed(0)} yards), all one has ${dr.more.toFixed(0)}`);
  t.ok(dr.back > dr.head + 25, `wind counts: ${dr.back.toFixed(0)} yards with it, ${dr.head.toFixed(0)} against it`);
  t.ok(dr.bots[0] < dr.bots[1] && dr.bots[1] < dr.bots[2] && dr.bots[0] > 150, `average drive: first try ${dr.bots[0].toFixed(0)}, a few rounds later ${dr.bots[1].toFixed(0)}, with a feel for it ${dr.bots[2].toFixed(0)}`);

  t.end(errs);
  await b.close();
})();
