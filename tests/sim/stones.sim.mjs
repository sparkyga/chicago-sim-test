// Skipping stones without a browser: made-up players on the real code, the ground and the water at every pile, the gold, the lull, the wall, the ducks, the ice, whole rounds.
import { suite } from './boot.mjs';
import { field, HANDS, only, pick, skippers } from './lawnkit.mjs';
import * as K from '../../src/landmarks/lawn/skip';
import { at, heap, PILES, stand, survey } from '../../src/landmarks/lawn/piles';
import { GOLD } from '../../src/landmarks/lawn/stones';

const t = suite('stones'), k = await field(), { s, g, I, P, W, S, peek, label, frame, press, traces, rnd } = k, { begin, ready, skip } = skippers(k, { PILES, WHIP: K.WHIP, FULL: K.FULL }), D = Math.PI / 180;
const again = () => { for (let c = 0; c < 0.8; c += 1 / 60) frame(); press('Space'); }, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), leave = () => { s.tap('KeyE'); s.run(0.1); }, list = (r) => r.slice(0, 5).join('; ');

if (only(1)) { // The ground, the water and who gets asked.
  const poor = [], wide = [], notes = [];
  for (const p of PILES) {
    await s.put(p.x, p.z, p.a - Math.PI / 2, p.top); s.run(0.3);
    const Y = stand(g, p), [left, right] = p.room ?? [38, 38], floor = (x, z) => W.floor(x, z, Y + 0.7), [hx, hz] = heap(p), h = floor(hx, hz).y - Y;
    if (Math.abs(h) > 0.14) poor.push(`${p.id}: the heap lies ${(h * 100).toFixed(0)} cm from the feet`);
    let least = 999;
    for (let off = -right; off <= left; off += (left + right) / 8) {
      const a = p.a + off * D, b = survey(g, p, a - Math.PI / 2), foot = floor(p.x + 0.6 * Math.cos(a) - 0.11 * Math.sin(a), p.z - 0.6 * Math.sin(a) - 0.11 * Math.cos(a));
      if (foot.y - Y < -0.16 || foot.kind === 'water') poor.push(`${p.id}: no ground under the front foot at ${off.toFixed(0)}°`);
      if (b.from > 6 || b.reach < 25 || b.hand > 3.3 || b.hand < 0.6) poor.push(`${p.id} at ${off.toFixed(0)}°: water from ${b.from} to ${b.reach.toFixed(0)} m, hand ${b.hand.toFixed(2)} m over it`);
      least = Math.min(least, b.reach);
      for (const u of [1, 2, 4]) { const [x, z] = [p.x + u * Math.cos(a), p.z - u * Math.sin(a)]; if (W.collision.blocked(x, z, Y + 0.4, Y + 1.7)) poor.push(`${p.id}: something solid ${u} m ahead at ${off.toFixed(0)}°`); }
    }
    for (const [u, w] of [[-1, 0], [-0.5, -0.4], [0, 0.35], [-2, 0.3]]) { const [x, z] = at(p, u, w), y = floor(x, z).y; if (W.collision.blocked(x, z, y + 0.3, y + 1.6) && !(p.log && u < -0.9)) poor.push(`${p.id}: something solid at ${u}, ${w}`); }
    // The offer belongs to the pile and comes before fishing, which is offered wherever one looks at water for a while.
    let near = 0, fish = 0;
    for (let i = 0; i < 24; i++) for (const r of [0.8, 1.7, 2.6, 3.5]) { const a = i * 15 * D, x = hx + r * Math.cos(a), z = hz + r * Math.sin(a), f = W.floor(x, z, Y + 0.9); if (f.kind === 'water' || Math.abs(f.y - Y) > 0.9) continue; k.stand(x, z, p.a - Math.PI / 2, f.y); s.frame(); s.frame(); const on = label() === 'Skip a stone'; if (r < 3) { near++; if (!on) wide.push(`${p.id}: "${label()}" ${r} m from the heap`); } else if (on) wide.push(`${p.id}: offered ${r} m away`); }
    k.stand(p.x, p.z, p.a - Math.PI / 2, Y); s.run(2.5); fish = label(); if (fish !== 'Skip a stone') wide.push(`${p.id}: "${fish}" after standing at the water for a while`);
    notes.push(`${p.id} ${least.toFixed(0)}`); if (near < 20) wide.push(`${p.id}: only ${near} places around the heap`);
  }
  t.ok(!poor.length, `nine piles on level ground with a foot on dry land in every direction, at least so many metres of water: ${notes.join(', ')}${poor.length ? ` | ${list(poor)}` : ''}`);
  t.ok(!wide.length, `"Skip a stone" within 3 m of a pile, before fishing, and nowhere else${wide.length ? `: ${list(wide)}` : ''}`);
}

if (only(8)) { // A jump from the journal ends beside the pile, or a few steps from it on the shore.
  const q = g.games.list.find((e) => e.id === 'skips'), bad = [], steps = [];
  for (const [i, o] of q.spots.entries()) {
    const p = PILES[i]; if (!(await s.go(o.x, o.z, { look: o.look }))) { bad.push(`${o.name}: no landing`); continue; }
    s.run(0.4); const x = P.x, z = P.z, wet = P.swimming; let n = 0; while (label() !== 'Skip a stone' && n++ < 400) { s.face(p.x, p.z); I.set('KeyW', true); s.frame(); } I.set('KeyW', false); s.frame();
    steps.push(Math.hypot(x - o.x, z - o.z)); if (label() !== 'Skip a stone' || wet || n > 200) bad.push(`${o.name}: "${label()}" after ${n} frames from ${steps.at(-1).toFixed(1)} m away`);
  }
  t.ok(!bad.length && q.spots.length === 9, `nine places in the journal, a jump ends at most ${Math.max(...steps).toFixed(1)} m from the pile and one can walk there${bad.length ? `: ${list(bad)}` : ''}`);
}

/** The same person in the model alone. */
const model = ([hard, e, l, f, off], sh, n = 6000) => Array.from({ length: n }, () => K.throwIt(clamp(hard + k.gauss() * e, 0.17), clamp(l + k.gauss() * f, 0.06, 0.84), sh, rnd, K.pick(rnd), K.spinOf(k.gauss() * off)).hops), mean = (r) => r.reduce((a, b) => a + b, 0) / r.length;
if (only(2)) { // Four kinds of players in the real game, at three frame rates.
  const p = PILES.find((q) => q.id === 'lagoon'), rows = [], bad = [];
  await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.3); if (!(await begin('lagoon'))) t.ok(false, `no game at the lagoon: "${label()}"`);
  const sh = { hand: peek().bank.hand, rough: peek().bank.rough, reach: peek().bank.reach };
  for (const [name, h] of Object.entries(HANDS)) {
    // Skips are whole numbers, so a median can be one off by chance. The mean is the finer measure: at most a tenth, or 0.8 skips for a beginner, whose throws differ most.
    const want = model(h, sh), got = [1 / 30, 1 / 60, 1 / 144].map((dt) => { const r = []; while (r.length < 700) { const q = skip(h, dt); if (q) r.push(q.hops); else { for (let c = 0; c < 0.8; c += dt) frame(dt); press('Space', dt); } } return r; });
    rows.push(`${name} ${got.map((r) => pick(r, 0.5)).join('/')} (${pick(want, 0.5)}), on average ${got.map((r) => mean(r).toFixed(1)).join('/')} (${mean(want).toFixed(1)})`); if (got.some((r) => Math.abs(mean(r) - mean(want)) > Math.max(0.8, mean(want) * 0.1) || Math.abs(pick(r, 0.5) - pick(want, 0.5)) > 2)) bad.push(name);
  }
  leave(); t.ok(!bad.length, `skips in the lagoon at 30, 60 and 144 frames a second, in brackets the model: ${rows.join('; ')}${bad.length ? ` | off: ${bad}` : ''}`);
}

if (only(3)) { // Is the gold where the best throws are, and are the medals right?
  const off = [], rows = [];
  for (const [id, sh] of Object.entries({ lagoon: { hand: 2.73, rough: 0.09, reach: 70 }, beach: { hand: 0.75, rough: 0.19, reach: 58 }, rocks: { hand: 3.1, rough: 0.31, reach: 160 }, mile: { hand: 0.8, rough: 0.05, reach: 40, wall: true } })) {
    const avg = (p, l, n = 220) => { let m = 0; for (let i = 0; i < n; i++) m += K.throwIt(p, l, sh, rnd, 1, 1).hops; return m / n; };
    let best = 0; for (const p of [0.55, 0.65, 0.75, 0.82, 0.88, 0.94, 1]) for (const l of [0.2, 0.28, 0.34, 0.38, 0.42, 0.5, 0.6]) best = Math.max(best, avg(p, l, 90));
    const on = [GOLD.from, (GOLD.from + GOLD.to) / 2, GOLD.to].map((p) => avg(p, GOLD.lean)), out = [avg(0.6, GOLD.lean), avg(1, GOLD.lean), avg(0.88, GOLD.lean - 0.2), avg(0.88, GOLD.lean + 0.2)];
    if (Math.min(...on) < best * 0.86 || Math.max(...out) > best * 0.86) off.push(id); rows.push(`${id} ${on.map((v) => v.toFixed(0)).join(' ')} of ${best.toFixed(0)}, beside it ${out.map((v) => v.toFixed(0)).join(' ')}`);
  }
  t.ok(!off.length, `the gold is where the best throws are: ${rows.join('; ')}`);
  const ten = (h) => pick(Array.from({ length: 160 }, () => Math.max(...Array.from({ length: 10 }, () => K.throwIt(clamp(h[0] + k.gauss() * h[1]), clamp(h[2] + k.gauss() * h[3]), { hand: 2.73, rough: 0.09, reach: 70 }, rnd, K.pick(rnd), K.spinOf(k.gauss() * h[4])).hops))), 0.5), [a, b, c, d] = Object.values(HANDS).map(ten), M = g.games.list.find((q) => q.id === 'skips');
  t.ok(a >= M.medals[0] && b >= M.medals[1] - 1 && c >= M.medals[2] - 1 && c < M.top && d < M.top + 1, `the best of ten stones, typically: beginner ${a}, casual ${b}, good ${c}, expert ${d}; medals ${M.medals.join(', ')}, top ${M.top}`);
}

if (only(4)) { // Whoever waits for the lull is rewarded.
  const p = PILES.find((q) => q.id === 'beach'); await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.3); await begin('beach');
  const r = [true, false].map((lull) => { const n = []; while (n.length < 90) { const q = skip(HANDS.good, 1 / 60, { lull }); if (q) n.push(q.hops); else again(); } return pick(n, 0.5); }), sets = []; ready(); let was = peek().calm, up = true; for (let i = 0, c = 0; i < 60 * 30; i++, c += 1 / 60) { frame(); const v = peek().calm; if (!up && v > was) sets.push(c); up = v > was; was = v; }
  leave(); t.ok(r[0] > r[1] * 1.25, `at the beach ${r[0]} skips in a lull, ${r[1]} in high waves`);
  t.ok(sets.length > 1 && Math.abs(sets[1] - sets[0] - 9) < 0.1, `a lull every ${(sets[1] - sets[0]).toFixed(1)} s`);
}

if (only(5)) { // The wall on the other side of the canal, and the ducks.
  let p = PILES.find((q) => q.id === 'mile'); await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.3); await begin('mile');
  let hit = 0, n = 0, through = 0; while (n < 60) { const q = skip(HANDS.expert); if (!q) { again(); continue; } n++; if (q.wall) hit++; if (q.x > q.shore.reach + 0.1) through++; }
  leave(); t.ok(hit > n * 0.3 && hit < n * 0.9 && !through, `Wild Mile: ${hit} of ${n} throws by an expert reach the wall and none goes through it`);
  p = PILES.find((q) => q.id === 'south'); await s.put(p.x, p.z, p.a - Math.PI / 2, 4.2); s.run(0.5); await begin('south');
  let beside = 0, clear = 0, look = 0, near = 0, all = 0;
  for (let i = 0; i < 70; i++) {
    P.yaw = p.a - Math.PI / 2 + (rnd() - 0.5) * 0.35; const q = skip(HANDS.good); if (!q) { again(); continue; }
    if (!q.quack) { clear++; continue; }
    beside++; if (q.ducks.every((d) => d.cross > 2)) all++; s.run(1); const w = peek().ducks; if (w.every((d) => { const e = Math.atan2(P.z - d.z, P.x - d.x) + d.a; return Math.cos(e) > 0.95; })) look++; near++;
  }
  leave(); t.ok(beside > 3 && clear > 15 && all === beside && look === near, `South Pond: ${beside} of ${beside + clear} throws end beside a duck; then all of them turn round and look (${look} of ${near})`);
}

if (only(6)) { // A round of ten, once and again; exchanging a stone; leaving in the middle.
  const p = PILES.find((q) => q.id === 'lagoon'); await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.3); delete S().best.skips; delete S().counts['rounds:skips'];
  const times = [];
  await begin('lagoon'); let clock = 0; const real = g.act.update; g.act.update = (dt) => { real(dt); clock += dt; };
  let swaps = 0; for (let i = 0; i < 10; i++) { ready(1 / 60, true); if (i < 5) { press('KeyC'); if (peek().phase === 'pick') swaps++; ready(1 / 60, true); } skip(HANDS.casual, 1 / 60, { patient: true }); }
  for (let i = 0; i < 400 && peek().phase !== 'over'; i++) frame(); times.push(clock); const q = peek(), rounds = S().counts['rounds:skips'];
  press('Space'); const deaf = peek().phase === 'over'; for (let c = 0; c < 0.7; c += 1 / 60) frame(); press('Space'); const on = peek().phase !== 'over' && peek().n === 0; skip(HANDS.good); const two = peek().best; s.run(0.1); leave();
  t.ok(q.phase === 'over' && q.rows.length === 10 && rounds === 1 && swaps === 3 && q.best === Math.max(...q.rows) && S().best.skips === Math.max(q.best, two), `ten stones in ${times[0].toFixed(0)} s: ${q.rows.join(' ')}; ${swaps} stones exchanged; one result, best ${S().best.skips}`);
  t.ok(deaf && on && S().counts['rounds:skips'] === 2 && !traces(), `the card is deaf for a moment, Space begins again, E in the middle keeps what was thrown${traces()}`);
  // Every medal pays once.
  delete S().counts['medal:skips']; delete S().best.skips; const xp = S().xp; g.games.result('skips', 29); const a = S().xp - xp; g.games.result('skips', 29); const b = S().xp - xp - a; t.ok(a >= 80 && b < 30, `gold pays once: ${a}, then ${b}`);
}

if (only(7)) { // Moments that must not throw a stone, and what a tap or an open menu does.
  const p = PILES.find((q) => q.id === 'lagoon'); await s.put(p.x, p.z, p.a - Math.PI / 2); s.run(0.3); await begin('lagoon'); ready();
  I.set('Space', true); for (let i = 0; i < 4; i++) frame(); I.set('Space', false); frame(); const touch = peek().phase; I.set('Space', true); for (let i = 0; i < 40; i++) frame(); k.g.input.active = false; s.frame(); s.frame(); k.g.input.active = true; s.frame(); I.set('Space', false); frame(); const menu = peek().phase;
  skip(HANDS.good, 1 / 60, { off: null }); const none = peek().spin; ready(); skip(HANDS.good, 1 / 60, { off: 0 }); const full = peek().spin; ready(); skip(HANDS.good, 1 / 60, { off: 0.3 }); const late = peek().spin;
  const y0 = P.yaw; ready(); for (let i = 0; i < 20; i++) { I.set('KeyD', true); frame(); } I.set('KeyD', false); const y1 = P.yaw; skip(HANDS.good); ready(); const y2 = P.yaw; leave();
  // Feet on the ground stay where they are while one turns with the aim, and take small steps.
  await begin('lagoon'); while (peek().phase !== 'aim') s.frame(); const A = g.avatar, foot = (i) => { const [x, y, z] = A.joint(i ? 'footL' : 'footR'), r = A.root.rotation.y, c = Math.cos(r), e = Math.sin(r), o = A.root.position; return [o.x + x * c + z * e, o.y + y, o.z - x * e + z * c]; }; let slide = 0, steps = 0, up = [false, false], low = [foot(0)[1], foot(1)[1]], was = [foot(0), foot(1)];
  for (const c of ['KeyA', 'KeyD', 'KeyD']) { I.set(c, true); for (let i = 0; i < 75; i++) { s.frame(); for (const j of [0, 1]) { const f = foot(j), high = Math.abs(f[1] - low[j]) > 0.002; if (high && !up[j]) steps++; if (!high && !up[j]) slide = Math.max(slide, Math.hypot(f[0] - was[j][0], f[2] - was[j][2]) * 60); up[j] = high; was[j] = f; } } I.set(c, false); s.frame(); was = [foot(0), foot(1)]; }
  leave(); t.ok(slide < 0.05 && steps >= 4, `turning with the aim takes ${steps} small steps, a foot on the ground slides ${(slide * 100).toFixed(1)} cm/s at most`);
  t.ok(touch === 'aim' && menu === 'aim', `a short touch and a menu in between do not throw (${touch}, ${menu})`);
  t.ok(none < 0.05 && full > 0.95 && late < 0.05, `the flick: none ${none.toFixed(2)}, on time ${full.toFixed(2)}, 0.3 s late ${late.toFixed(2)}`);
  t.ok(y1 < y0 && Math.abs(y2 - y1) < 1e-9, 'the aim stays where it was left');
}
if (only(8)) { // Another season is chosen in the settings in the middle: the rules of ice and water never get mixed up.
  const C = s.conditions, was = C.time, WINTER = '2026-01-10T13:00:00-06:00', SUMMER = '2026-06-10T13:00:00-05:00', p = PILES.find((q) => q.id === 'north'), out = [];
  for (const [a, b] of [[WINTER, SUMMER], [SUMMER, WINTER]]) {
    C.time = new Date(a); await s.put(p.x, p.z, p.a - Math.PI / 2, p.top); s.run(1.5); await begin('north'); s.run(1); const on = g.act?.title;
    C.time = new Date(b); s.run(1.5); out.push(`${on}, then ${g.act?.title ?? 'left'}`); g.leaveAct();
  }
  C.time = was; t.ok(out.join() === 'Stones on the ice, then left,Skipping stones, then left', `the game ends when the pond melts or freezes (${out.join('; ')})`);
}
t.done();
