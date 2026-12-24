// Bags without a browser: nine lanes, one result for a round, and the made-up players of the plan on the real game. The regulars are in bagsladder.sim.mjs.
import { suite } from './boot.mjs';
import { field, only, PEOPLE, PERFECT, pick, throwers, wise } from './lawnkit.mjs';
import { at, BACK, HALF, into, LANES } from '../../src/landmarks/lawn/lanes';
import * as T from '../../src/landmarks/lawn/toss';

const t = suite('bags'), k = await field({ save: { best: { bags: 11 }, counts: { 'rounds:bags': 7 } } }), { s, g, P, W, S, gauss, rnd, peek, label, press } = k, { begin, toss, again } = throwers(k, { at, T });

// ---------------------------------------------------------------- places --
if (only(1)) {
  const ground = [], poor = [], tall = [];
  for (const l of LANES) {
    await s.put(...at(l, 0, 7), 0); s.run(0.4);
    let low = 9, high = -9;
    for (let u = -6; u <= 6; u += 0.5) for (const w of [-1.2, 0, 1.2]) { const [x, z] = at(l, u, w), f = W.surface(x, z), q = Math.abs(w) > 1 ? W.collision.resolve(x, z, f.y, f.y + 1.8, 0.25, 0.4) : { hx: 0, hz: 0 }; low = Math.min(low, f.y); high = Math.max(high, f.y); if (f.water || [1, 2, 3, 4, 5].includes(f.cls)) ground.push(`${l.id}: ground ${f.cls}`); if (q.hx || q.hz) ground.push(`${l.id}: something solid at ${u}, ${w}`); }
    if (high - low > 0.45) ground.push(`${l.id}: ${((high - low) * 100).toFixed(0)} cm of slope`);
    for (const e of [-1, 1]) for (let b = 1; b < 4.4; b += 0.4) { const [x, z] = at(l, e * (HALF + BACK + b), e * 0.2), y = W.surface(x, z).y; if (W.collision.blocked(x, z, y + 1.4, y + 1.9)) tall.push(`${l.id}: something ${b.toFixed(1)} m behind end ${e}`); }
    for (const [u, w, a] of [[-3.7, 0, 1], [5.9, 0.1, 1], [4.6, 1.2, 2], [-4.6, -1.4, 1], [3.7, -0.2, 2]]) {
      if (!(await begin(l, u, w, a))) { poor.push(`${l.id}: no game from ${u}, ${w}: "${label()}"`); continue; }
      const p = into(l, P.x, P.z), q = peek();
      if (q.phase !== 'aim') poor.push(`${l.id}: "${q.phase}" at the start`);
      if (Math.sign(p[0]) !== Math.sign(u)) poor.push(`${l.id}: starts at the other end from ${u}`);
      if (Math.abs(p[1]) < T.BOARD.half + 0.2 || Math.abs(Math.abs(p[0]) - HALF - BACK) > 0.12) poor.push(`${l.id}: stands at ${p.map((v) => v.toFixed(2))}`);
      s.run(0.3); s.tap('KeyE'); s.run(0.2);
      if (k.traces()) poor.push(`${l.id} leaves ${k.traces()}`);
    }
  }
  t.ok(LANES.length === 9 && !ground.length, `nine lanes, open and level${ground.length ? `: ${[...new Set(ground)].slice(0, 5).join('; ')}` : ''}`);
  t.ok(!tall.length, `room for the camera behind both ends${tall.length ? `: ${tall.slice(0, 5).join('; ')}` : ''}`);
  t.ok(!poor.length, `the game begins at once at the end where one stands, beside the board, and leaves nothing behind${poor.length ? `: ${poor.slice(0, 4).join('; ')}` : ''}`);
}

// --------------------------------------------- the old record and the rounds --
if (only(2)) {
  const q = g.games.list.find((p) => p.id === 'bags5');
  t.ok(q.also() === 'best turn 11' && g.games.rounds('bags5') === 7 && q.spots.length === 9 && !g.games.list.some((p) => p.id === 'bags'), `an old save keeps its best turn: "${q.also()}", ${g.games.rounds('bags5')} rounds`);
  await s.put(...at(LANES[0], 0, 7), 0); s.run(0.4); await begin(LANES[0], -5.6, 1.1, 2);
  const n = g.games.rounds('bags5');
  for (let i = 0; i < 20; i++) toss(PERFECT, false);
  s.run(4, () => peek().phase === 'over'); s.run(0.1);
  const over = peek().phase === 'over', five = peek().five, after = g.games.rounds('bags5'), keys = g.act.keys.map((e) => e.label).join();
  press('Space'); const deaf = peek().phase; again(); const back = peek().phase; toss(PERFECT, false); s.run(0.2); s.tap('KeyE'); s.run(0.1);
  t.ok(over && five === 60 && after === n + 1 && S().best.bags5 === 60 && S().best.bags === 12 && deaf === 'over' && back === 'aim' && keys === 'Again,Leave' && g.games.rounds('bags5') === n + 1, `twenty perfect bags: ${five} of 60, counted once (${n} to ${after}); deaf for a moment, then again; leaving before a whole turn counts nothing`);
  t.ok(S().known.includes('top:bags') && g.games.medal('bags5') === 4, 'four in the hole in one turn still earn the bags tee, 56 the dark medal');
  delete S().best.bags5; delete S().counts['medal:bags5'];
}

// ------------------------------------------ the players of the plan, really --
if (only(3)) {
  // The same people on the bare model, as in the plan.
  const model = (p, wise_, n) => Array.from({ length: n }, () => { let sum = 0; for (let e = 0; e < 5; e++) { const bags = []; for (let i = 0; i < 4; i++) { const [shot, u] = T.plan(bags, true, wise_), b = T.bag(true); T.throwTo(b, T.HAND(true), u + ((gauss() * p[0]) / 1000) * T.RING.v, (gauss() * p[1]) / 100, shot); bags.push(b); T.settle(bags, [0, 0]); } sum += T.points(bags, true); } return sum; });
  await begin(LANES[0], -5.6, 1.1, 2);
  const rows = [], bad = [];
  for (const [n, p] of Object.entries(PEOPLE)) {
    const want = pick(model(p, wise(n), 300), 0.5), got = {};
    for (const fps of [30, 60, 144]) { const r = []; for (let i = 0; i < 90; i++) { while (toss(p, wise(n), 1 / fps)); r.push(peek().five); again(1 / fps); } got[fps] = pick(r, 0.5); if (Math.abs(got[fps] - want) > want * 0.1 + 0.6) bad.push(`${n} at ${fps}: ${got[fps]}, not ${want}`); }
    rows.push(`${n} ${Object.values(got).join('/')} (${want})`);
  }
  s.run(0.1); s.tap('KeyE');
  t.ok(!bad.length, `five turns alone at 30, 60 and 144 frames, medians, in brackets the model: ${rows.join(', ')}${bad.length ? `. ${bad.join('; ')}` : ''}`);
}
// Wild throws in all sorts of wind: every bag comes to rest.
if (only(4)) { let slow = 0, lost = 0; for (let e = 0; e < 1200; e++) { const bags = [], w = [gauss() * 4, gauss() * 4]; for (let i = 0; i < 8; i++) { const b = T.bag(i % 2 === 0); bags.push(b); T.throwTo(b, T.HAND(b.mine), 0.5 + gauss() * 0.7, gauss() * 0.3, rnd() < 0.5 ? 'air' : 'slide'); slow = Math.max(slow, T.settle(bags, w)); if (![b.u, b.w, b.y].every(Number.isFinite)) lost++; } } t.ok(slow < 6 && !lost, `9,600 wild bags come to rest, the slowest after ${slow.toFixed(1)} s`); }
t.done();
