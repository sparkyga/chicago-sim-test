// 16-inch softball in the parks: the fields themselves, the rules of an inning, the odds of made-up players, an inning as a player has it, daring, fakes, leaving.
import { boot, dice, suite, THREE } from './boot.mjs';
import { until } from './bat.mjs';
import { SLOW } from '../../src/landmarks/baseball/button';
import { follow, meet } from '../../src/landmarks/baseball/catch';
import { launch, MPH, STEP, step } from '../../src/landmarks/baseball/flight';
import { ahead, back } from '../../src/landmarks/baseball/plate';
import { ASSIST, MARK, SWING, contact, lobbed, off } from '../../src/landmarks/baseball/swing';
import { FOUR, Inning, LEGS, reaches, rule } from '../../src/landmarks/fields/inning';
import { FIELDS, bags, diamond } from '../../src/landmarks/fields/plan';
import { Yard } from '../../src/landmarks/fields/yard';

const t = suite('softball'), D = Math.PI / 180, rnd = dice(777), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

// The rules on their own.
{ const I = new Inning(), s = () => `${I.on.map(Number).join('')} ${I.runs}`, L = [];
  I.safe(1); L.push(s()); I.safe(1); L.push(s()); for (let i = 0; i < 4; i++) I.ball(); L.push(s()); for (let i = 0; i < 4; i++) I.ball(); L.push(s()); I.safe(2); L.push(s()); I.caught(50); L.push(s()); I.grounded(); L.push(s()); I.safe(4); L.push(s()); I.strike(); I.strike(); I.strike(true); I.strike(true); L.push(`${I.strikes}`); I.strike(); L.push(`${I.outs} ${I.over}`);
  t.ok(L.join(' | ') === '100 0 | 110 0 | 111 0 | 111 1 | 011 3 | 010 4 | 001 4 | 000 6 | 2 | 3 true', `an inning: ${L.join(' | ')}`);
  const J = new Inning(); J.safe(1); J.tagged(2); t.ok(J.outs === 1 && J.on.join() === 'false,true,false', 'tagged at second: the ghost has gone on in the meantime'); }

const s = await boot(), { game, player: P, store } = s;
s.conditions.wind = [0, 0]; store.data.counts['how:bat'] = 9;
const parks = FIELDS.filter((p) => p.games.includes('sixteen'));
const soft = () => s.stage.scene.children.find((c) => c.name === 'softball')?.userData.softball;
const come = async (p) => { const d = diamond(p, s.world); await s.put(...ahead(d, -1.3, 1.4), -d.aim); s.run(0.6); return d; };

// Every field: what is drawn, what one stands on, and 400 hits that all come to rest.
const odds = [];
for (const p of FIELDS) {
  const d = await come(p), W = s.world, root = game.sites.live.get(`field:${p.id}`)?.root; let tris = 0, calls = 0; root?.traverse((o) => { if (o.isMesh) { calls++; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.getAttribute('position').count) / 3; } });
  const at = (f, r) => { const [x, z] = ahead(d, f, r); return W.floor(x, z, d.y(x, z) + 1).y - d.y(x, z); }, step1 = Math.max(...[[0.5, 0.5], [6, 2], [p.mound, 0], ...bags(p).slice(0, 3).map(([f, r]) => [f - 0.6, r])].map(([f, r]) => Math.abs(at(f, r) - (p.hard && Math.hypot(f - p.mound, r) < 3 ? at(f, r) : 0))));
  let lost = 0, over = 0, foul = 0; const yard = new Yard(W, p, d); yard.wind = [2, -1];
  for (let i = 0; i < 400; i++) { yard.reset(); const [x, z] = ahead(d, 0.75, 0), b = launch(x, d.y(x, z) + 0.8, z, d.aim, (25 + rnd() * (p.speed - 20)) * MPH, (-12 + rnd() * 70) * D, (-100 + rnd() * 200) * D, 0, 0, p.hard || p.lights ? 'hard' : 'big'); let n = 0; while (b.state !== 'rest' && n++ < 14 / STEP) step(b, yard); if (b.state !== 'rest' || !Number.isFinite(b.x + b.y + b.z) || b.y < W.surface(b.x, b.z).y - 0.4) lost++; if (yard.homer) over++; if (yard.ruling === 'foul') foul++; }
  t.ok(root && tris < 12000 && calls <= 8 && step1 < 0.06 && !lost && foul > 100, `${p.name}: ${Math.round(tris)} triangles in ${calls} meshes, one stands on the dirt (${(100 * step1).toFixed(1)} cm), 400 hits come to rest, ${over} over the line${lost ? `, ${lost} lost` : ''}`);
  if (!p.games.includes('sixteen')) continue;
  // Odds of made-up players: timing, how often and how well they aim, how often a fake or a bad idea gets them.
  const WHO = { new: [0.060, 0, 0, 0.3, 0.5], okay: [0.037, 0.7, 0.08, 0.12, 0.35], good: [0.025, 0.88, 0.055, 0.04, 0.2], ace: [0.017, 0.97, 0.04, 0.01, 0.1] }, legs = [...(p.id === 'trebes' ? [[20, 2], [29, 0]] : FOUR(p)).map((q) => [q, LEGS]), [[p.mound + 0.4, 0], { ...LEGS, speed: 3.4, notice: 0.75 }]].map(([[f, r], l]) => { const [x, z] = ahead(d, f, r); return { x, z, ...l }; });
  const low = { trebes: 0, wicker: 0.02 }[p.id] ?? 0.05, wind = p.lake ? [-Math.sin(d.aim) * p.lake, Math.cos(d.aim) * p.lake] : [0, 0];
  const play = ([ms, aims, hand, bite, wrong]) => { const I = new Inning(); while (!I.over) {
    if (rnd() < 0.18) { if (rnd() < bite) I.strike(); continue; }
    const ok = rnd() < 0.8, q = lobbed(2.2 + 1.6 * rnd(), ok ? 0.8 + 0.22 * (2 * rnd() - 1) : 0.8 + 0.4 * (2 * rnd() - 1), ok ? 0.2 * (2 * rnd() - 1) : (rnd() < 0.5 ? 1 : -1) * (0.3 + 0.12 * rnd()), [p.mound - 0.6, 0.95, 0.1]);
    if (Math.abs(q.r) > 0.3 && rnd() > 0.35 + bite) { I.ball(); continue; }
    const on = rnd() < aims, A = ASSIST.park, h = contact(ms * gauss(), (q.r - (on ? q.r + hand * gauss() : MARK.x)) * (1 - A), (q.y - (on ? q.y - low + hand * gauss() : MARK.y)) * (1 - A), q.r, p.speed, rnd, 'big'); if (!h) { I.strike(); continue; }
    const [x, z] = ahead(d, 0.75, q.r), b = off(h, x, d.y(x, z) + q.y, z, d.aim, 'big'); yard.reset(); yard.wind = wind; const way = follow(b, yard, d.y, 11, () => yard.homer); let got = null; if (!yard.homer) for (const l of legs) { const m = meet(way, l); if (m && (!got || m.t < got.t)) got = m; }
    const f = rule(p, d, { homer: yard.homer, foul: yard.ruling === 'foul', under: yard.under, mph: h.v, up: h.up, got, way }, rnd);
    if (f.call === 'homer') I.safe(4); else if (f.call === 'path') I.safe(1); else if (f.call === 'windows') I.caught(0); else if (f.call === 'foul') I.strike(true); else if (f.call === 'caught') I.caught(Math.hypot(...back(d, got.x, got.z))); else if (f.call === 'first') I.grounded();
    else { let n = f.bases; if (f.dare && (f.dare.seen - reaches(n + 1) > -0.25 ? rnd() > wrong : rnd() < wrong)) { n++; if (f.dare.comes <= reaches(n)) { I.tagged(n); continue; } } I.safe(n); } } return I.runs; };
  odds.push([p.id, ...Object.values(WHO).map((w) => { const L = Array.from({ length: 41 }, () => play(w)).sort((a, b) => a - b); return L[20]; })]);
}
t.ok(odds.every(([, a, b, c, e]) => a <= 5 && e >= 4 && e <= 16 && c <= 13) && odds.filter(([, a, , c]) => c > a).length >= 3, `runs in an inning, middle of 41, for new, okay, good and very good players: ${odds.map(([n, ...v]) => `${n} ${v.join('/')}`).join(', ')}`);

/** Bat at the next pitch: `late` seconds off, the ball `dy` over the bat. */
const swing = (S, { late = 0, dy = 0.03, dt = 1 / 60 } = {}) => {
  const Q = S.plate; if (!until(s, () => (Q.pitch && !Q.gone && !Q.asked) || S.phase === 'over' || !S.on, 40, dt) || !Q.pitch || Q.gone || Q.asked) return false;
  const p = Q.pitch, T = p.time - SWING + late + SLOW.keys, A = Q.assist; Q.free = true; Q.want.x = Q.mark.x = p.r; Q.want.y = Q.mark.y = p.y - dy / (1 - A);
  while (Q.t + dt < T) { s.frame(dt); if (Q.pitch !== p) return false; }
  S.button.fake = Q.t + dt - T; s.input.set('Space', true); s.frame(dt); s.input.set('Space', false); return true;
};
/** A whole inning with a list of swings. */
const inning = (S, list, dt = 1 / 60, each) => { for (let i = 0; i < 90 && S.phase !== 'over'; i++) { if (!swing(S, { ...list[i % list.length], dt })) break; until(s, () => { each?.(); return S.phase === 'ready' || S.phase === 'over' || S.phase === 'windup'; }, 25, dt); } until(s, () => S.phase === 'over', 20, dt); return S.I; };
const seed = (S, n) => { let a = n; S.rnd = S.plate.rnd = () => (a = (a * 16807) % 2147483647) / 2147483647; };
const LIST = [{ late: 0.01, dy: 0.02 }, { late: -0.03, dy: 0.03 }, { late: 0.02, dy: -0.02 }, { dy: 0.05 }, { late: 0.05, dy: 0.0 }];

// An inning in every park, as a player has it.
for (const [i, p] of parks.entries()) {
  const d = await come(p), S = soft(); seed(S, 31 + i);
  const label = game.prompts.current?.label; s.tap('KeyE'); let far = 0, ghosts = 0, called = null;
  const I = inning(S, LIST, 1 / 60, () => {
    const f = S.what; if (S.told && f && S.phase === 'play' && called !== f && (f.call === 'safe' || f.call === 'path')) { called = f; const [x, z] = ahead(d, ...bags(p)[S.goal - 1]), R = game.avatar.root.position; if (S.dared < 0) far = Math.max(far, Math.hypot(R.x - x, R.z - z) - (S.goal === 1 ? 2.7 : 0)); } // one runs on past first base
    if (S.phase === 'ready' && S.ghosts.map((q) => q.at).join() !== S.I.on.flatMap((q, k) => (q ? [k + 1] : [])).join()) ghosts++;
  });
  t.ok(label === 'Bat an inning' && S.phase === 'over' && (I.outs === 3 || I.runs >= 20) && store.data.counts[`sixteen:${p.id}`] === 1 && far < 2.6 && !ghosts, `${p.name}: ${I.runs} runs, ${I.hits} hits, ${I.walks} walks; the runner is at the bag when it is called (${far.toFixed(1)} m), the ghosts are where they should be${ghosts ? `, but not ${ghosts} times` : ''}`);
  s.run(1); s.tap('KeyE'); t.ok(!game.act && !S.on && !S.ghosts.length && s.stage.zoom === 0, `${p.name}: E leaves`);
}
t.ok(game.quests.has('shorthanded') && store.data.best.sixteen > 0, `three parks make a quest; the best inning is kept (${store.data.best.sixteen} runs)`);

// The same inning at any frame rate.
{ await come(parks[1]); const S = soft(), R = []; for (const dt of [1 / 60, 1 / 30, 1 / 144]) { seed(S, 4711); S.start(); const I = inning(S, LIST, dt); R.push(`${I.runs} runs, ${I.hits} hits, ${I.longest} ft`); S.leave(); s.run(0.5); } t.ok(new Set(R).size === 1, `the same inning at 60, 30 and 144 pictures a second: ${[...new Set(R)].join(' / ')}`);

  // A fake: whoever swings has a strike, whoever waits has not. Daring: one more base, or an out.
  seed(S, 5); S.start(); S.I.hits = 1; S.rnd = () => 0.1; until(s, () => S.phase === 'windup' && S.crew.fake, 12); s.run(0.5); const before = S.I.strikes; s.tap('Space'); until(s, () => S.phase === 'ready' || S.phase === 'windup' && !S.crew.fake, 6); const bit = S.I.strikes; S.rnd = () => 0.1; until(s, () => S.phase === 'windup' && S.crew.fake, 6); until(s, () => !S.crew.fake || S.phase === 'ready', 6); t.ok(before === 0 && bit === 1 && S.I.strikes === 1, 'swinging at a fake is a strike, waiting is not'); S.leave(); s.run(0.3);
  const dare = (comes, press) => { seed(S, 5); S.start(); swing(S, { dy: 0.0 }); until(s, () => S.what, 3); S.what = { call: 'safe', bases: 1, dropped: false, pick: 3.4, to: 2, clear: 3.3, dare: { base: 2, seen: 6.2, comes } }; S.goal = 1; until(s, () => S.since > press, 6); const open = S.open; s.tap('Space'); until(s, () => S.told, 8); until(s, () => S.phase !== 'play', 8); const q = `${S.I.on.map(Number).join('')} ${S.I.outs}`; S.leave(); s.run(0.3); return [open, q]; }, A = dare(6.6, 3), Z = dare(5.9, 3), N = dare(6.6, 4.4);
  t.ok(A[0] && A[1] === '010 0' && Z[0] && Z[1].endsWith('1') && !N[0] && N[1] === '100 0', `one more base: in time ${A[1]}, too late ${Z[1]}, and nobody asks after a second (${N[1]})`); }

// Leaving at any moment, by key or by the map.
{ const S = soft(), at = { wait: () => s.run(0.3), windup: () => { until(s, () => S.phase === 'windup'); s.run(0.4); }, pitch: () => { until(s, () => S.phase === 'pitch'); s.run(0.4); }, swing: () => swing(S), run: () => { swing(S, { dy: 0.01 }); until(s, () => S.since > 1.5, 5); }, call: () => { swing(S, { dy: 0.01 }); until(s, () => S.told, 12); }, over: () => { S.I.outs = 3; S.next(0.3, true); s.run(0.4); } }, left = [];
  for (const [n, f] of Object.entries(at)) for (const way of ['E', 'map']) { await come(parks[1]); seed(S, 5); S.start(); s.frame(); f(); if (way === 'E') s.tap('KeyE'); else await s.go(1640, 700); s.run(0.4); const L = []; if (game.act) L.push('act'); if (S.on || S.ghosts.length) L.push('ghosts'); if (s.stage.zoom) L.push('lens'); if (game.avatar.root.children.some((o) => o.name === 'bat')) L.push('bat'); if (S.group.visible || S.plate.group.visible) L.push('signs'); if (s.stage.camera.position.distanceTo(new THREE.Vector3(P.x, P.y + 1.6, P.z)) > 8) L.push('camera'); if (L.length) left.push(`${n} by ${way} (${L.join(' ')})`); }
  t.ok(!left.length, `one can leave at any moment, with E or by the map${left.length ? `, but not ${left.join(', ')}` : ''}`); }
t.done();
