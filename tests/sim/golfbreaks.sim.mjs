// What can get in between at every stage of every golf game: E, a teleport, a bike, a menu, somebody who calls. Nothing stays behind, nobody is stuck, and old records last.
// Blocks: 1 Diversey, 2 the Flat Iron, 3 the beach house, 4 the long drive, 5 the flags on the range, 6 the flags at the ballpark, 7 the ninth, 8 an old save. SIM_ONLY=1,4 runs some of them.
import { boot, pause, suite } from './boot.mjs';
import { putters } from './golfkit.mjs';
import { ART } from '../../src/landmarks/lawn/artgolf';
import { HOLES, toWorld } from '../../src/landmarks/lawn/course';
import { DECK } from '../../src/landmarks/lawn/deckgolf';
import { holdFor } from '../../src/landmarks/lawn/drive';
import { course } from '../../src/landmarks/lawn/greens';
import { NINTH } from '../../src/landmarks/lawn/ninth';
import { ball, hit, play } from '../../src/landmarks/lawn/putt';
import { RANGE } from '../../src/landmarks/lawn/range';
import { UPPER } from '../../src/landmarks/lawn/upperdeck';
import { LOFT } from '../../src/landmarks/exteriors/flatiron';

const only = (n) => !process.env.SIM_ONLY || process.env.SIM_ONLY.split(',').includes(String(n)), OLD = { bags: 12, minigolf: 18, drive: 257, skips: 14 };
const t = suite('golfbreaks'), s = await boot({ radius: 260, save: { xp: 5000, best: { ...OLD }, counts: { 'rounds:bags': 9, 'rounds:skips': 4, 'rounds:minigolf': 2, 'rounds:drive': 3 } }, settings: { life: 0 } }), { game: g, player: P, world: W, input: I, store, stage } = s, S = store.data, D = Math.hypot;
const { C, peek, label, until, press, think, still, stroke } = putters(s, HOLES), list = (r) => `${r.length ? `: ${[...new Set(r)].slice(0, 6).join('; ')}` : ''}`;
/** What a game may not leave behind; `far` is after a teleport, when the club is given back too. */
const traces = (far) => { let lit = 0; stage.scene.traverse((o) => { if (o.name === 'golf-flags') { const a = o.geometry.getAttribute('lit'); for (let i = 0; i < a.count; i++) lit = Math.max(lit, a.getX(i)); } }); return [g.act && 'a game', ...stage.scene.children.filter((o) => /^(lawn-(dots|swing|yards|golfball|putt|line|ball)|trail)$/.test(o.name) && o.visible).map((o) => o.name), Math.abs(stage.zoom) > 0.3 && 'zoom', P.autoRun && 'auto-walk', C.on && 'a card', g.avatar.root.getObjectByName('lawn-club') && 'a club', far && g.avatar.root.getObjectByName('lawn-putter') && 'a putter', lit > 0.05 && 'a lit flag', document.body.classList.contains('playing') && 'an empty screen', !g.avatar.root.visible && 'an unseen player', stage.scene.getObjectByName('ballplayers')?.visible === false && 'no players'].filter(Boolean).join(); };
/** Free to go: at least one way to walk. */
const free = (what) => { if (!Number.isFinite(P.x + P.y + P.z)) return [`${what}: the player is nowhere`]; const x = P.x, z = P.z, y = P.y; let far = 0; for (let i = 0; i < 6 && far < 0.8; i++) { P.x = x; P.z = z; P.y = y; P.yaw = i * 1.05; s.hold('KeyW', 0.6); far = Math.max(far, D(P.x - x, P.z - z)); } P.x = x; P.z = z; P.y = y; P.vx = P.vy = P.vz = 0; s.frame(); return far < 0.8 ? [`${what}: stuck at ${x.toFixed(1)}, ${y.toFixed(1)}, ${z.toFixed(1)}`] : []; };
const live = async (id) => { for (let i = 0; i < 900 && !g.sites.live.has(id); i++) { s.frame(); await pause(); } };
const over = () => { if (g.act) { g.act.cancel?.(); g.act = null; } g.garage.forget(); I.clear(); };

/** What can get in between. Each gives what is wrong, or nothing. */
const WAYS = {
  leave: () => { s.tap('KeyE'); s.run(0.3); if (g.act) s.tap('KeyE'); }, // the last hole left by E shows its card first
  teleport: async () => { await s.go(P.x + 150, P.z - 60); },
  bike: () => { g.garage.summon('bike'); s.run(0.3); if (g.garage.riding) return 'a bike in the middle of a game'; if (!g.act) return 'the bike ended it'; end(); },
  menu: () => { I.active = false; I.clear(); s.run(0.4); I.active = true; s.run(0.3); if (!g.act) return 'the menu ended it'; end(); },
  call: async () => { const q = g.ask('Somebody', 'Have you got a minute?', ['Yes', 'No']); s.run(0.4); s.tap('Digit2'); await pause(1); void q; s.run(0.3); if (g.asking) return 'the question stays'; if (!g.act) return 'the call ended it'; end(); },
};
const end = () => { I.set('Space', false); for (let i = 0; i < 4 && g.act; i++) { s.tap('KeyE'); s.run(0.5); } };
/** Every way at every stage: `begin` starts a game, a stage gets it there and says whether it did. */
const between = async (what, begin, stages, skip = () => false) => {
  const bad = []; let n = 0;
  for (const [stage, reach] of Object.entries(stages)) for (const [i, [way, f]] of Object.entries(WAYS).entries()) {
    if (skip(stage, i)) continue;
    over(); if (!(await begin(stage, i))) { bad.push(`${what}: no game for ${way} at ${stage}, "${label()}" at ${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)}`); continue; }
    if (!(await reach(i))) { bad.push(`${what}: never gets to "${stage}", but ${peek()?.phase}`); continue; }
    n++; const odd = await f(); if (odd) bad.push(`${what} at ${stage}: ${odd}`);
    I.set('Space', false); s.run(0.8); if (g.act) bad.push(`${what}, ${way} at ${stage}: the game goes on, ${peek()?.phase}`); over(); s.run(0.1);
    const left = traces(way === 'teleport'); if (left) bad.push(`${what}, ${way} at ${stage}: leaves ${left}`);
    if (i < 2) bad.push(...free(`${what}, ${way} at ${stage}`));
  }
  return [n, bad];
};
const phase = (p, most = 30) => { until(() => !peek() || p.test(peek().phase), most); return p.test(peek()?.phase ?? ''); };

// ------------------------------------------------------------------ mini golf, three places --
/** Seven stages of a hole. */
const putting = (list_) => {
  const aim = () => { if (peek().phase === 'look') s.tap('Space'); s.run(0.3); return peek().phase === 'aim'; }, hold = () => { const ok = aim(); I.set('Space', true); s.run(0.35); return ok && peek().phase === 'aim'; }, swing = () => { const ok = hold(); I.set('Space', false); s.frame(); return ok && peek().phase === 'swing'; };
  const sink = () => { aim(); for (let n = 0; n < 8 && peek() && !/end|card/.test(peek().phase); n++) { until(() => peek().phase === 'aim', 4); const k = think(list_); P.yaw = k.yaw; press((k.frames - 0.5) / 60); s.run(0.1); until(() => /end|card/.test(peek()?.phase ?? 'card') || (peek().phase === 'aim' && peek().state === 'rest'), 25); } return peek()?.phase === 'end'; };
  return { look: () => peek().phase === 'look', aim, hold, swing, roll: () => { swing(); return phase(/roll/, 2) && (s.run(0.3), true); }, end: sink, card: () => { sink(); return phase(/card/, 4) && (s.run(0.7), true); } };
};
/** Far away the putter is given back, and with it the holes that are played. */
const anew = async () => { await s.put(1500, 300, 0); s.run(0.3); };
/** At the tee of a hole, on its floor. A look comes once for each hole, so every way of getting in between needs one of its own. */
const teeUp = (list_, site) => async (stage, i) => { const h = list_[stage === 'look' ? i : 0]; if (/end|card/.test(stage)) await anew(); if (!g.sites.live.has(site) || D(P.x - h.x, P.z - h.z) > 60) await s.put(...toWorld(h, -0.75, 0), 0); await live(site); s.run(0.1); P.place(...toWorld(h, -0.75, 0), 0); P.y = course.base[h.id] + 0.05; P.grounded = true; s.run(0.3); if (!/hole/.test(label())) return false; s.tap('KeyE'); return !!peek()?.hole; };
if (only(1)) { const [n, bad] = await between('Diversey', teeUp(HOLES, 'minigolf'), putting(HOLES)); t.ok(!bad.length && n === 35, `mini golf on Diversey: ${n} times something gets in between, at seven stages, and nothing stays behind${list(bad)}`); }
if (only(2)) {
  const [A, B] = LOFT.outline, far = D(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / far, (B[1] - A[1]) / far], step = (d) => [A[0] + u[0] * LOFT.door - u[1] * d, A[1] + u[1] * LOFT.door + u[0] * d], Y = () => W.surface(...LOFT.ground).y + LOFT.floor;
  const up = async () => { if (g.sites.live.has('flatiron:room') && Math.abs(P.y - Y()) < 0.4 && course.base[11] !== undefined) return true; await s.put(...step(6), 0); { const [x, z] = step(1.6); await s.put(x, z, 0, W.surface(x, z).y + 0.2); } s.run(0.4); if (!/elevator/.test(label())) return false; s.tap('KeyE'); for (let n = 0; g.act?.peek?.().game === 'lift' && n < 600; n++) { s.frame(); if (n % 6 === 0) await pause(); } return course.base[11] !== undefined; };
  const [n, bad] = await between('the Flat Iron', async (stage, i) => { if (/end|card/.test(stage)) await anew(); if (!(await up())) return false; const h = ART[stage === 'look' ? i : 0]; [P.x, P.z] = toWorld(h, -0.75, 0); P.y = course.base[h.id] + 0.05; P.vx = P.vy = P.vz = 0; P.grounded = true; s.run(0.3); if (!/hole/.test(label())) return false; s.tap('KeyE'); return !!peek()?.hole; }, putting(ART));
  t.ok(!bad.length && n === 35, `the third floor of the Flat Iron: ${n} times, and nothing stays behind${list(bad)}`);
}
if (only(3)) { const [n, bad] = await between('the beach house', teeUp(DECK, 'deckgolf'), putting(DECK), (stage, i) => stage === 'look' && i >= DECK.length); t.ok(!bad.length && n === 33, `three rolling lanes on the beach house: ${n} times, and nothing stays behind${list(bad)}`); }

// ------------------------------------------------------------------------ the full swing --
const frames = (n) => { for (let i = 0; i < n; i++) s.frame(); }, full = (p) => { I.set('Space', true); frames(Math.round(holdFor(p) * 60)); I.set('Space', false); frames(20); s.tap('Space'); };
const swinging = (balls) => {
  const aim = () => phase(/aim/, 3) && (s.run(0.3), true), back = () => { aim(); I.set('Space', true); s.run(0.6); return peek().phase === 'aim' && peek().swing !== 'ready'; }, fly = () => { aim(); full(0.8); s.run(0.3); return peek().phase === 'fly'; };
  return { aim, back, down: () => { back(); I.set('Space', false); s.run(0.12); return true; }, fly, landing: () => fly() && (until(() => peek().cut, 4), s.run(0.3), !!peek().cut), told: () => fly() && phase(/told/, 9), card: () => { for (let i = 0; i < balls; i++) { if (!phase(/aim/, 9)) break; full(0.8); s.run(0.45); s.tap('Space'); s.run(0.3); s.tap('Space'); phase(/aim|card/, 9); } return phase(/card/, 9) && (s.run(0.7), true); } };
};
const bay = (up) => async () => { const b = RANGE.bays[up ? 12 : 9], y = up ? RANGE.deck : RANGE.floor; await s.put(...RANGE.out(b, -1.4, -0.3), 0, y + 0.3); await live('range'); s.run(0.3); if (!label()) return false; s.tap('KeyE'); return peek()?.game === (up ? 'pins' : 'drive'); };
if (only(4)) { const [n, bad] = await between('long drive', bay(false), swinging(5)); t.ok(!bad.length && n === 35, `the long drive: ${n} times, and nothing stays behind${list(bad)}`); }
if (only(5)) { const [n, bad] = await between('flags', bay(true), swinging(10)); t.ok(!bad.length && n === 35, `the flags on the range: ${n} times, and nothing stays behind${list(bad)}`); }
if (only(6)) { const [n, bad] = await between('ballpark', async () => { await s.put(UPPER.tee[0], UPPER.tee[2], 0, 22.4); await live('wrigley:field'); s.run(0.4); if (!/flags/.test(label())) return false; s.tap('KeyE'); return peek()?.game === 'pins'; }, swinging(10)); t.ok(!bad.length && n === 35, `the flags at the ballpark: ${n} times, and nothing stays behind, the players come back${list(bad)}`); }
if (only(7)) {
  const q = swinging(1), [px, pz] = NINTH.pin, green = NINTH.green(W);
  const toGreen = () => { q.aim(); for (let i = 0; i < 9 && peek() && peek().phase !== 'putt'; i++) { if (peek().phase === 'card') return false; const k = peek(); P.yaw = k.yaw; s.run(0.05); full(Math.min(1, k.yards / k.full)); until(() => /aim|putt|card/.test(peek()?.phase ?? 'card'), 14); s.run(0.2); } return peek()?.phase === 'putt'; };
  const read = () => { const k = peek(), d0 = Math.atan2(pz - k.z, px - k.x); let best = null; for (let f = 4; f <= 81; f += 5) for (let i = 0; i < 13; i++) { const dir = d0 + (i / 6 - 1) * 0.4, c = { ...ball(k.x, k.z), y: NINTH.top(W, k.x, k.z) }; hit(c, dir, f / 81); play(green, c, 0); const v = c.state === 'in' ? f * 0.001 : 1 + D(c.x - px, c.z - pz); if (!best || v < best[0]) best = [v, dir, f]; } P.yaw = -best[1] - Math.PI / 2; s.hold('Space', (best[2] - 0.5) / 60); s.run(0.4); };
  const [n, bad] = await between('the ninth', async (stage) => { await s.put(NINTH.from[0] - 0.4, NINTH.from[1] - 0.7, 0); await live('ninth'); s.run(0.3); if (!/ninth/.test(label())) return false; s.tap('KeyE'); if (stage !== 'look') { s.tap('Space'); s.run(0.3); } return peek()?.game === 'ninth'; }, { look: () => peek().phase === 'look' && (s.run(0.8), true), aim: q.aim, back: q.back, down: q.down, fly: q.fly, told: q.told, putt: toGreen, roll: () => { if (!toGreen()) return false; s.hold('Space', 0.5); s.run(0.4); return /roll|stroke/.test(peek().phase); }, card: () => { for (let i = 0; i < 9 && peek() && peek().phase !== 'card'; i++) { if (!toGreen()) break; read(); until(() => /putt|aim|card/.test(peek()?.phase ?? 'card'), 20); } return phase(/card/, 6) && (s.run(0.7), true); } });
  t.ok(!bad.length && n === 45, `the ninth: ${n} times at nine stages, and nothing stays behind${list(bad)}`);
}
if (only(8)) { // Bags, mini golf, drive and stones of the first version, whatever is played now.
  over(); const say = ['bags5', 'minigolf', 'drive', 'skips'].map((id) => { const q = g.games.list.find((e) => e.id === id), n = g.games.best(id); return `${q.name}: ${n === undefined ? 'none' : q.say(n)}`; });
  t.ok(Object.entries(OLD).every(([k, v]) => S.best[k] === v), `an old save keeps bags 12, mini golf 18, 257 yards and 14 skips: ${say.join('; ')}`);
  await teeUp(HOLES, 'minigolf')('card', 0); s.tap('Space'); let holes = 0; while (peek() && holes < 9) { for (let n = 0; n < 8 && peek() && peek().phase !== 'card'; n++) { if (peek().phase === 'look') s.tap('Space'); until(() => peek().phase === 'aim', 3); stroke(P.yaw, 30 + n * 6); until(still, 25); } holes++; s.run(0.7); if (holes < 9) s.tap('Space'); s.frame(); }
  const total = Number(C.on?.big), note = C.on?.note; s.tap('KeyE'); s.run(0.4);
  await bay(false)(); for (let i = 0; i < 5; i++) { phase(/aim/, 9); full(0.7); s.run(0.45); s.tap('Space'); s.run(0.3); s.tap('Space'); } phase(/card/, 9); const yards = Number(C.on?.big), note2 = C.on?.note; over();
  t.ok(total > 18 && yards < 257 && Object.entries(OLD).every(([k, v]) => S.best[k] === v) && S.counts['rounds:minigolf'] === 3 && S.counts['rounds:drive'] >= 4, `poorer rounds of now, ${total} strokes ("${note}") and ${yards} yards ("${note2}"), do not touch them; ${S.counts['rounds:minigolf']} rounds in all`);
}
t.done();
