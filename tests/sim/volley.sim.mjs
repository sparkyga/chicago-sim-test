// Beach volleyball. First without the game: people of five skills beat as many pairs as planned, on slow and fast machines alike, rallies end, the ball never
// jumps. Then all four courts in the game, in summer and in winter: free ground, a game to the end, nobody through the net, and nothing left behind by leaving.
import { boot, dice, suite } from './boot.mjs';
import { ready } from '../../src/anim/clips';
import { U } from '../../src/render/materials';
import { FIRST, MORE, strength } from '../../src/landmarks/volley';
import { PLACES } from '../../src/landmarks/volley/court';
import { Athlete } from '../../src/landmarks/volley/figure';
import { fwd, Match, WIDE } from '../../src/landmarks/volley/match';
import { Bot, Hand, PLAYERS, random, row } from './volleybot.mjs';

const t = suite('volley'), { hypot, abs, max, min, cos, sin } = Math, list = (a) => (a.length ? `: ${a.slice(0, 8).join('; ')}${a.length > 8 ? ` and ${a.length - 8} more` : ''}` : '');
Math.random = dice(Number(process.env.SIM_SEED ?? 7)); // the game itself throws dice too; another number tries other games
const med = (a, k = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(a.length * k)];

// ------------------------------------------------------------------------ rows of pairs --
{
  const want = { 'first time': 3, newcomer: 5, ordinary: 7, good: 8, 'very good': 9 }, got = {}, cross = [], times = [];
  for (const [name, who] of Object.entries(PLAYERS)) { const runs = []; for (let i = 0; i < 61; i++) { const r = row(Match, who, 4000 + i, { foe: FIRST, step: MORE }); runs.push(r.n); cross.push(...r.cross); times.push(r.time); } got[name] = runs; }
  const m = Object.fromEntries(Object.entries(got).map(([k, a]) => [k, med(a)]));
  t.ok(Object.entries(want).every(([k, n]) => abs(m[k] - n) <= 2) && m['first time'] < m.ordinary && m.ordinary < m['very good'], `pairs in a row, the middle of 61 tries: ${Object.entries(want).map(([k, n]) => `${k} ${m[k]} (planned ${n})`).join(', ')}`);
  t.ok(med(cross) >= 1 && med(cross) <= 3 && med(times) < 95, `the ball crosses the net ${med(cross)} times a point, ${med(cross, 0.9)} in one of ten; a game takes ${med(times).toFixed(0)} s`);
  const at = (dt) => med(Array.from({ length: 61 }, (_, i) => row(Match, PLAYERS.ordinary, 4000 + i, { foe: FIRST, step: MORE, dt }).n)), slow = at(1 / 30), fast = at(1 / 144);
  t.ok(abs(slow - fast) <= 1 && abs(slow - m.ordinary) <= 1, `the same at 30, 60 and 144 pictures a second: ${slow}, ${m.ordinary}, ${fast}`);
  t.ok(strength(0) === FIRST && strength(40) <= 1.3, 'every pair is a step better, up to a limit');
}
// The best of the best against each other, and people who do nothing or everything.
{
  let long = 0, slow = 0, open = 0;
  for (let i = 0; i < 24; i++) { const m = new Match(random(i), false, i % 3 ? 8 : 7, [1.3, 1.3, 1.3, 1.3]); m.start(); for (; m.t < 900 && m.phase !== 'over'; m.step(1 / 30)) { long = max(long, m.crossings); m.news.length = 0; } if (m.phase !== 'over') open++; slow = max(slow, m.t); }
  t.ok(!open && long < 60, `the best against the best come to an end: ${long} times over the net at most, ${slow.toFixed(0)} s the longest game`);
  let stuck = 0, points = 0, odd = 0, idle = 0;
  for (let i = 0; i < 30; i++) {
    const r = random(500 + i), m = new Match(r, true, 8, [0.5, 0.5, 0.2, 0.2]), wild = i % 2; m.start(0);
    for (; m.t < 400 && m.phase !== 'over'; m.step(1 / 60)) {
      if (wild) { m.pad.x = Math.sin(m.t * 1.7 + i); m.pad.z = Math.cos(m.t * 2.3); if (r() < 0.12) { if (m.hold) m.let(r() < 0.4); else m.press(); } } else { const due = m.phase === 'toss' ? m.due : null; if (m.phase === 'ready' && m.serving.human && !m.hold) m.press(); else if (due !== null && m.hold && m.t >= due) m.let(false); } // serves and does nothing else
      for (const n of m.news.splice(0)) if (n.what === 'point') points++;
      for (const k of m.men) if (![k.x, k.z, k.face, k.vx].every(Number.isFinite)) odd++;
    }
    if (m.phase !== 'over') stuck++; else if (!wild && m.won === 0) idle++;
  }
  t.ok(!odd && points > 60 && !stuck && idle < 4, `games end for who presses at random and for who only serves (${idle} of 15 of those are won, by Joss)`);
  // A serve that nobody hits is caught again and costs nothing.
  const m = new Match(random(3), true); m.start(0); m.order[0] = 0; for (let i = 0; i < 600 && m.phase !== 'toss'; i++) { if (!m.hold && m.phase === 'ready') m.press(); m.step(1 / 60); } m.let(false, 9); let back = false; for (let i = 0; i < 240; i++) { m.step(1 / 60); if (m.phase === 'ready') back = true; }
  t.ok(back && m.pts[0] + m.pts[1] === 0 && m.inHand === m.men[0], 'a ball thrown up and not hit is caught again and costs no point');
}
// The ball goes from hand to hand and never jumps; nobody passes the net or runs off.
{
  const jumps = [], strays = [], gaps = [], dt = 1 / 240;
  for (let seed = 1; seed <= 36; seed++) {
    const r = random(seed), human = seed % 2 === 0, half = seed % 4 ? 8 : 7, l = 0.05 + (seed % 9) * 0.1, m = new Match(r, human, half, [0.5, 0.5, l, l]), bot = human ? new Bot(m, PLAYERS.good, r) : null;
    m.start(); m.from({ x: -4, y: 1.2, z: 1 });
    let p = m.where(), held = m.inHand, since = -1;
    for (let k = 0; k < 90000 && m.phase !== 'over'; k++) {
      const was = m.men.map((q) => q.x); bot?.step(); m.step(dt);
      const q = m.where(), d = hypot(q.x - p.x, q.y - p.y, q.z - p.z), hands = m.inHand;
      if (d > 26 * dt + 0.02 && !hands && !held) jumps.push(`${d.toFixed(2)} m at ${m.t.toFixed(1)} s of game ${seed} (${m.phase})`); // hands have it where the body has them: volley.ts smooths that
      p = { ...q }; held = hands;
      m.men.forEach((c, i) => { if ((c.side ? c.x < 0.35 : c.x > -0.35) || was[i] * c.x < 0 || abs(c.x) > half + 3.4 || abs(c.z) > WIDE + 3.2) strays.push(`${c.x.toFixed(1)}, ${c.z.toFixed(1)} in game ${seed}`); });
      for (const n of m.news.splice(0)) { if (n.what === 'point') since = m.won === null ? m.t : -1; if (n.what === 'touch' && n.kind === 'serve' && since >= 0) { gaps.push(m.t - since); since = -1; } }
    }
  }
  t.ok(!jumps.length, `the ball never jumps, in the air or on its way back to the server${list(jumps)}`);
  t.ok(!strays.length, `nobody passes the net or runs off${list(strays)}`);
  t.ok(med(gaps) < 5.5 && max(...gaps) < 12, `${med(gaps).toFixed(1)} s from a point to the next serve, ${max(...gaps).toFixed(1)} s at most`);
}

// Bodies: a foot that carries stays where it is, whatever happens above it, and nothing in a pose is not a number.
await ready;
{
  let slide = 0, time = 0, pops = 0, far = 0, odd = 0, flat = 0, flats = 0;
  for (let seed = 1; seed <= 5; seed++) {
    const r = random(seed), dt = seed % 2 ? 1 / 60 : 1 / 40, m = new Match(r, true, 8, [0.5, 0.5, 0.15 * seed, 0.15 * seed]), bot = new Bot(m, PLAYERS.good, r), A = m.men.map((_, i) => new Athlete(0.13 + i * 0.27)), was = m.men.map(() => []);
    for (m.start(0); m.t < 110 && m.phase !== 'over';) {
      bot.step(); m.step(dt); m.news.length = 0;
      const ball = m.where(), live = m.phase === 'rally' || m.phase === 'toss' || (m.phase === 'ready' && m.holds(m.serving));
      m.men.forEach((q, i) => {
        const holds = m.holds(q), p = A[i].update(dt, { x: q.x, z: q.z, vx: q.vx, vz: q.vz, face: q.face, doing: q.doing, t: m.t, look: ball, ready: live ? 1 : 0.35, holds, calm: !live || (m.phase === 'ready' && q === m.serving) }).p;
        if (![...p.hip, ...p.feet.flat(), ...p.hands.flat(), p.lean, p.twist, p.face, p.look].every(Number.isFinite)) odd++;
        for (const k of [0, 1]) { // the ball of the foot in the court, and its height
          const f = p.feet[k], e = -p.toe[k], u = (k ? 1 : -1) * (p.out[k] + 0.1), l = 0.115 * cos(e) - 0.045 * sin(e), [x, z] = fwd(q.face, f[0] + l * cos(u), f[2] - l * sin(u)), now = [q.x + x, q.z + z, f[1] - 0.115 * sin(e) - 0.045 * cos(e)], w = was[i][k];
          if (w && w[2] < 0.034 && now[2] < 0.034 && p.hip[1] > 0.5) { const d = hypot(now[0] - w[0], now[1] - w[1]); slide += d; time += dt; far = max(far, d); if (d > 0.12) pops++; }
          // Low over the sand, though not on it: who stands there and gets ready takes a step, and does not shuffle a foot across in five pictures.
          if (w && w[2] < 0.055 && now[2] < 0.055 && p.hip[1] > 0.6 && hypot(q.vx, q.vz) < 0.5 && !(q.doing && /dig|spike|tip|block/.test(q.doing.move))) { const d = hypot(now[0] - w[0], now[1] - w[1]) / dt; if (d > flat) flat = d; if (d > 4.2) flats++; }
          was[i][k] = now;
        }
      });
    }
  }
  t.ok(!odd && time > 300 && slide / time < 0.012 && pops < 4, `feet that carry slide ${((100 * slide) / time).toFixed(1)} cm a second, ${(100 * far).toFixed(0)} cm at once at most`);
  // It was 46 when a foot went across in five pictures, now it is 6: single pictures, most of them as a throw begins.
  t.ok(flats < 12, `nobody shuffles a foot flat across the sand: ${flat.toFixed(1)} m/s at most, ${flats} times over 4.2`);
}

// ------------------------------------------------------------------------------ the game --
const s = await boot({ radius: 230 }), { game: g, player: P, world: W, input, store } = s, S = store.data, home = { near: g.stage.camera.near };
const V = () => g.sites.live.get('volley:north')?.root.userData.volley ?? [...g.sites.live.values()].map((l) => l.root?.userData.volley).find(Boolean);
const free = (x, z, y = W.floor(x, z, 1e4).y) => { const r = W.collision.resolve(x, z, y, y + 1.8, 0.3, 0.5); return !r.hx && !r.hz && !W.surface(x, z).water; };
const frame = (p) => { const c = Math.cos(p.a), n = Math.sin(p.a); return { at: (x, z) => [p.x + x * c + z * n, p.z - x * n + z * c], to: (X, Z) => [(X - p.x) * c - (Z - p.z) * n, (X - p.x) * n + (Z - p.z) * c] }; };
const stand = (x, z, yaw = 0) => { P.x = x; P.z = z; P.y = W.floor(x, z, 1e4).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; P.grounded = true; P.yaw = yaw; };
const pin = (p) => { const q = g.games.list.find((o) => o.id === 'volley').spots.find((o) => o.name === p.name); return q && [q.x, q.z, q.look]; };
/** Join in at a place. */
const quit = () => { s.tap('KeyE'); s.run(0.05); if (/again ends/.test(g.act?.title ?? '')) s.tap('KeyE'); };
const join = async (p, taught = 1) => { S.counts['volley:taught'] = taught; const f = frame(p); if (hypot(P.x - p.x, P.z - p.z) > 60) await s.put(p.x + 20, p.z + 20, 0); stand(...f.at(-3.2, 5.4)); s.run(0.4); s.tap('KeyE'); s.run(0.6); return V()?.on?.p.id === p.id; };
/** What must be so when nobody plays. */
const clean = (why, bad) => {
  const v = V(), C = g.stage.camera; if (g.act) bad.push(`${why}: still in the act`); if (v?.on) bad.push(`${why}: still on`);
  if (abs(C.near - home.near) > 1e-6 || g.stage.zoom) bad.push(`${why}: the lens is that of the game`);
  if (![P.x, P.y, P.z, P.yaw, P.eyeY].every(Number.isFinite)) bad.push(`${why}: the player is nowhere`);
  if (!g.garage.riding && !free(P.x, P.z, P.y)) bad.push(`${why}: the player stands in something`);
  for (const l of v?.live.values() ?? []) { if (l.score.mesh.visible) bad.push(`${why}: the score stays`); if (l.signs.mesh.visible) bad.push(`${why}: signs stay`); }
  if (g.avatar.root.visible === false && S.camera.foot === 'third') bad.push(`${why}: the figure is gone`);
};
/** Everybody at a court, on it or beside it: does one of them go through the net, or is suddenly somewhere else? */
let clock = 0; const frame1 = s.frame; s.frame = (dt = 1 / 60) => { clock += dt; frame1(dt); };
const watch = (v, odd) => {
  const last = new Map(); let then = clock, age = 0;
  return () => { const l = v.on ?? [...v.live.values()][0], dt = clock - then; if (!l) return; then = clock; if (v.t < age) last.clear(); age = v.t; for (const b of [v.me, l.friend, l.joss, ...l.them, ...(l.next ?? []), ...l.rest, ...l.watch]) { if (b === v.me && !v.on) continue; const p = last.get(b); if (![b.x, b.z, b.face].every(Number.isFinite)) odd.add('somebody is nowhere'); if (p && p[0] * b.x < 0 && abs(p[1]) < WIDE + 0.72) odd.add(`somebody walks through the net at ${b.z.toFixed(1)}`); if (p && hypot(p[0] - b.x, p[1] - b.z) > 0.3 + 8 * dt) odd.add(`${b === v.me ? 'the player' : b === l.joss ? 'Joss' : 'somebody'} jumps from ${p.map((q) => q.toFixed(1)).join(', ')} to ${b.x.toFixed(1)}, ${b.z.toFixed(1)} in ${dt.toFixed(3)} s (${v.mode}, ${v.match.phase}, ${b.man?.doing?.move ?? '-'})`); last.set(b, [b.x, b.z]); } };
};

const blocked = [], unreached = [], hidden = [], lost = [], odd = new Set(), weight = [];
for (const p of PLACES) {
  const f = frame(p), at = pin(p);
  if (!at) { unreached.push(`${p.id} has no pin`); continue; }
  await s.put(at[0], at[1], 0); s.face(p.x, p.z); s.run(0.5);
  if (!free(P.x, P.z)) blocked.push(`${p.id}: the pin`);
  const from = hypot(P.x - p.x, P.z - p.z); let ask = ''; s.hold('KeyW', 4, () => { ask = g.prompts.current?.label ?? ''; return /^Join in/.test(ask); });
  if (!/^Join in/.test(ask)) unreached.push(`${p.id}: "${ask}" after ${(from - hypot(P.x - p.x, P.z - p.z)).toFixed(1)} m`);
  // Room to run, for the other pair to come and go, and for the eye.
  for (let x = -p.half - 2; x <= p.half + 2; x += 0.8) for (let z = -WIDE - 1.2; z <= WIDE + 2; z += 0.8) if (abs(x) > 0.5 && !(hypot(x - p.bench[0], z - p.bench[1]) < 1.5) && !free(...f.at(x, z))) blocked.push(`${p.id} at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  p.way.forEach((a, i) => { const b = p.way[i + 1] ?? [p.bench[0] + 0.5 * Math.cos(p.bench[2]), p.bench[1] - 0.5 * Math.sin(p.bench[2])]; if (i === p.way.length - 1) return; for (let k = 0; k <= 1; k += 0.03) { const [x, z] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; if (!free(...f.at(x, z))) blocked.push(`${p.id}, the way in at ${x.toFixed(1)}, ${z.toFixed(1)}`); } });
  const y0 = W.surface(p.x, p.z).y;
  for (const [ex, ez, ey] of [[-1.2, 15.2, 3.4], [-p.half - 7, 0, 5]]) for (const x of [-6, -3, 3, 6]) for (const z of [-3, 3]) for (let k = 0; k < 0.97; k += 0.02) { const X = ex + (x - ex) * k, Z = ez + (z - ez) * k, Y = y0 + ey + (1.2 - ey) * k; if (abs(X) < 0.4 && abs(Z) < 5) continue; if (W.collision.blocked(...f.at(X, Z), Y - 0.05, Y + 0.05)) { hidden.push(`${p.id}: ${X.toFixed(1)}, ${Z.toFixed(1)}`); break; } }
  // A whole game with somebody good, and the next pair comes on.
  if (!(await join(p))) { unreached.push(`${p.id}: nobody lets one join`); continue; }
  const v = V(), hand = new Hand(v, input, PLAYERS['very good'], random(9)), see = watch(v, odd); let games = 0;
  s.run(240, () => { hand.step(); see(); if (v.mode === 'change') games = 1; return (games && v.mode === 'game' && v.match.crossings > 0) || v.mode === 'card'; }, 1 / 30);
  if (v.mode !== 'game' && v.mode !== 'card') lost.push(`${p.id}: ${v.mode}, ${v.match.phase} at ${v.match.pts.join(':')}`);
  // Triangles and draw calls of everything that belongs to it, with everybody there.
  const root = g.sites.live.get(`volley:${p.id}`).root; let tri = 0, calls = 0;
  root.traverseVisible((o) => { if (!o.isMesh) return; const G = o.geometry, n = min(G.index?.count ?? G.getAttribute('position').count, G.drawRange.count) / 3, k = G.isInstancedBufferGeometry ? G.instanceCount : o.isInstancedMesh ? o.count : 1; if (!k || !n) return; calls++; tri += n * k; });
  weight.push([p.id, Math.round(tri), calls]);
  quit(); s.run(0.3); input.clear(); input.stick = [0, 0];
}
t.ok(!blocked.length, `all four courts stand on free ground, with room around them${list(blocked)}`);
t.ok(!unreached.length, `one walks from the pin to the net and may join in${list(unreached)}`);
t.ok(!hidden.length, `nothing stands between the camera and the court, from the side and from behind${list(hidden)}`);
t.ok(!lost.length, `a game goes to its end everywhere, and the next pair comes on${list(lost)}`);
t.ok(weight.every(([, n, c]) => n <= 40000 && c <= 12), `triangles and draw calls with everybody there: ${weight.map(([k, n, c]) => `${k} ${(n / 1000).toFixed(1)} k in ${c}`).join(', ')}`);

// ------------------------------------------------------------------- the row, and leaving --
{
  const N = PLACES[0], bad = [], pay = [];
  // Ahead one may go and come back; behind the row ends.
  S.counts['volley:row'] = 3; await join(N); const v = V(), k0 = v.row; v.match.pts = [2, 1]; quit(); s.run(0.2); const kept = S.counts['volley:row']; await join(N); v.match.pts = [1, 2]; quit(); s.run(0.2);
  t.ok(k0 === 3 && kept === 3 && S.counts['volley:row'] === 0, `the row waits for whoever leaves ahead (${kept}) and ends for whoever leaves behind (${S.counts['volley:row']}), best ${S.best.volley}`);
  // Five in a row, the high five, the next game; then a lost one, the card, and again.
  const xp = S.xp; S.counts['volley:row'] = 4; await join(N); const hand = new Hand(v, input, PLAYERS['very good'], random(4)), see = watch(v, odd); v.match.pts = [4, 0];
  const five = s.run(200, () => { hand.step(); see(); if (v.mode === 'game' && v.match.phase === 'point' && v.match.won === null) v.match.pts = [4, 0]; return v.mode === 'five'; }, 1 / 30);
  s.run(2.5, () => { see(); }); const keys = v.act.keys.map((k) => k.label ?? k[2]).join(); s.tap('KeyE'); s.run(3.5, () => { see(); }); const after = v.mode;
  t.ok(five && g.quests.has('kings') && after === 'game' && v.row === 5, `five in a row: the quest is done (${S.xp - xp} XP), Joss gets a high five (${keys || 'E'}), and it goes on (${after})`);
  v.match.pts = [0, 4]; v.match.setLevel(1, 1.3); const poor = new Hand(v, input, PLAYERS['first time'], random(8)), card = s.run(120, () => { poor.step(); see(); return v.mode === 'card'; }, 1 / 30); input.stick = [0, 0]; input.clear();
  s.run(1); const best = S.best.volley; s.tap('Space'); s.run(4, () => { see(); }); const again = v.mode, rows = v.row; s.tap('KeyE'); s.run(0.3); clean('after the card', bad);
  t.ok(card && best === 5 && again === 'game' && rows === 0 && S.counts['volley:row'] === 0, `a lost game brings the card (best ${best}), Space a new row (${again})`);
  // The lesson, once.
  await join(N, 0); const teach = v.mode, pupil = new Hand(v, input, PLAYERS.good, random(5)); const learnt = s.run(60, () => { pupil.step(); see(); return v.mode === 'game'; }, 1 / 60), known = S.counts['volley:taught']; quit(); s.run(0.3); await join(N, known); const second = v.mode; quit(); s.run(0.3); input.stick = [0, 0]; input.clear();
  t.ok(teach === 'lesson' && learnt && known === 1 && second === 'game', `the lesson comes once and ends in a game (${teach}, then ${second})`);

  // Every way out, in the middle of a rally.
  const rally = async (p = N) => { await join(p); const h = new Hand(v, input, PLAYERS.good, random(6)); s.run(40, () => { h.step(); return v.match.phase === 'rally' && v.match.t - (v.match.arc?.t ?? 9e9) > 0.2; }, 1 / 60); input.stick = [0, 0]; };
  // No single key ends a match that has begun: E asks for a second one, and so does a vehicle key, as often as it is pressed.
  await rally(); s.tap('KeyE'); s.run(0.3); if (!g.act || !/again ends the match/.test(g.act.title)) bad.push(`one E: ${g.act?.title}`); s.run(3); if (/again/.test(g.act?.title ?? '')) bad.push('it asks for ever'); quit(); s.run(0.3); clean('E', bad);
  await rally(); await s.go(2062, 1180); s.run(0.5); clean('teleport', bad);
  await s.put(...pin(N).slice(0, 2)); await rally(); for (let k = 0; k < 3; k++) { g.garage.summon('bike'); s.run(0.3); } if (g.act !== v.act || !/again ends the match/.test(g.act.title) || g.garage.current) bad.push(`the bicycle in a match: ${g.act?.title}`); s.tap('KeyE'); s.run(0.3); clean('E after the bicycle', bad); g.garage.summon('bike'); s.run(0.6); clean('bike', bad); const rides = !!g.garage.current; g.garage.forget(); s.run(0.3); clean('bike gone', bad);
  await rally(); input.set('Space', true); s.run(0.1); const m = v.match, t0 = m.t; input.clear(); input.active = false; s.run(3); const still = m.t - t0; input.active = true; s.run(0.2); if (g.act !== v.act) bad.push('the menu ends the game'); if (still > 0.001) bad.push(`the match goes on behind the menu: ${still.toFixed(2)} s`); quit(); s.run(0.3); clean('menu', bad);
  // The season changes while one plays.
  await rally(); s.conditions.time = new Date('2026-12-20T17:30:00-06:00'); s.run(1); if (!v.on) bad.push('winter throws the player out'); quit(); s.run(0.5); for (let i = 0; i < 400 && !g.sites.live.get('volley:north'); i++) { s.frame(); await new Promise(setImmediate); } s.run(0.5); clean('winter', bad); const turned = V()?.live.get('north')?.cold;
  t.ok(!bad.length && rides && turned, `nothing is left behind by E, a jump, a bicycle, the menu, the card, a change of season${list(bad)}`);
  t.ok(!odd.size, `nobody walks through the net or jumps, on the court or beside it${list([...odd])}`);
}

// ---------------------------------------------------------------------------------- winter --
{
  U.uSnow.value = 1; U.uNight.value = 1; const spots = g.games.list.find((o) => o.id === 'volley').spots, gone = [], cold = new Set();
  for (const p of PLACES.slice(1)) { await s.put(p.x + 6, p.z + 6, 0); s.run(0.5); if (V()?.live.has(p.id)) gone.push(p.id); }
  const N = PLACES[0]; await s.put(pin(N)[0], pin(N)[1], 0); s.face(N.x, N.z); s.run(0.6); const v = V(), l = v.live.get('north'), lit = l.lit;
  let ask = ''; s.hold('KeyW', 4, () => { ask = g.prompts.current?.label ?? ''; return /^Join in/.test(ask); });
  await join(N); const run = v.match.run, hand = new Hand(v, input, PLAYERS['very good'], random(12)), see = watch(v, cold), done = s.run(240, () => { hand.step(); see(); return v.mode === 'change' || v.mode === 'card'; }, 1 / 30), orange = l.ball.userData.orange; quit(); input.stick = [0, 0]; s.run(0.3); const bad = []; clean('winter evening', bad);
  t.ok(spots.length === 1 && !gone.length && lit && /^Join in/.test(ask) && done && orange && run < 4.4 && !bad.length && !cold.size, `in winter one net is left, under bulbs, with an orange ball, and a game goes to its end${list([...gone, ...bad, ...cold])}`);
  U.uSnow.value = 0; U.uNight.value = 0; s.conditions.time = new Date('2026-06-21T15:40:00-05:00'); s.run(0.5);
}

// ------------------------------------------------------------------- with a controller, and wild --
{
  const N = PLACES[0]; await s.put(pin(N)[0], pin(N)[1], 0); for (let i = 0; i < 400 && V()?.live.get('north')?.cold !== false; i++) { s.frame(); await new Promise(setImmediate); }
  const B = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), G = { mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: B, index: 0, id: 'pad' }, was = navigator.getGamepads;
  const step = (n = 1) => { for (let i = 0; i < n; i++) { input.poll(1 / 60); s.frame(); } }, down = (i, on) => { B[i].pressed = on; B[i].value = on ? 1 : 0; };
  Object.defineProperty(navigator, 'getGamepads', { value: () => [G], configurable: true, writable: true });
  S.counts['volley:taught'] = 1; stand(...frame(N).at(-3.2, 5.4)); step(20); down(2, true); step(2); down(2, false); step(20);
  const v = V(), on = v.on !== null, x0 = v.match.men[0].x; G.axes[0] = 1; step(30); const ran = v.match.men[0].x - x0; G.axes[0] = 0;
  v.match.server = 0; v.match.order[0] = 0; let tossed = false; for (let i = 0; i < 900 && !tossed; i++) { if (v.match.phase === 'ready' && v.match.inHand === v.match.men[0] && !B[0].pressed) down(0, true); step(); if (v.match.phase === 'toss') tossed = true; }
  down(0, false); step(2); let hit = false; for (let i = 0; i < 90 && !hit; i++) { const due = v.match.due; if (due !== null && v.match.t > due - 0.12) down(0, true); if (due !== null && v.match.t > due - 0.01) down(0, false); step(); if (v.match.phase === 'rally') hit = v.match.arc !== null; } down(0, false);
  const side = v.cam.side; down(3, true); step(2); down(3, false); step(2); const turned = v.cam.side !== side; down(2, true); step(2); down(2, false); step(20); const first = `${g.act?.title}, ${v.mode} ${v.match.phase} ${v.match.pts}`, asked = v.on !== null && /^[XE] again ends/.test(g.act?.title ?? ''); down(2, true); step(2); down(2, false); step(20); const off = v.on === null;
  Object.defineProperty(navigator, 'getGamepads', { value: was ?? (() => []), configurable: true, writable: true }); step(2);
  t.ok(on && ran > 0.8 && tossed && hit && turned && asked && off, `with a controller: X joins, the stick runs (${ran.toFixed(1)} m), A serves, Y changes the view, X asks, X again leaves (${asked}, ${off})${asked ? "" : `: ${first}`}`);

  // Somebody who presses everything.
  const rnd = dice(7), KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'KeyC', 'ArrowLeft', 'ArrowRight'], wild = new Set(), see = watch(v, wild); let joined = 0;
  for (let k = 0; k < 240; k++) {
    if (!g.act && rnd() < 0.5) { stand(...frame(N).at(-4 + rnd() * 3, 4.6)); s.run(0.1); s.tap('KeyE'); if (v.on) joined++; }
    const key = KEYS[Math.floor(rnd() * KEYS.length)]; input.set(key, rnd() < 0.7); if (rnd() < 0.04) s.tap('KeyV'); if (rnd() < 0.015) quit(); if (rnd() < 0.02) input.clear();
    s.run(rnd() * 1.2, () => { if (v.on) see(); }, rnd() < 0.15 ? 0.1 : 1 / 60);
    if (g.garage.current) { g.garage.forget(); stand(...frame(N).at(-3, 6)); }
    if (![P.x, P.y, P.z, P.yaw, g.stage.camera.position.x, g.stage.camera.position.y].every(Number.isFinite)) wild.add('a position is not a number');
    if (v.on && !g.act) wild.add('the act is gone, the game is not');
  }
  input.clear(); if (g.act) g.leaveAct(); s.run(0.4); const bad = []; clean('wild', bad);
  t.ok(joined > 2 && !wild.size && !bad.length, `pressing everything breaks nothing, ${joined} times joined${list([...wild, ...bad])}`);
}
t.done();
