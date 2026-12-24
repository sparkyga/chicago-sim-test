// Three rolling lanes on the beach house without a browser: on foot from the main deck, a whole round, the roll one sees against the roll the ball feels, stars for all 21 signs of the city, made-up players, random keys.
import { boot, dice, pause, suite } from './boot.mjs';
import { crowds, putters } from './golfkit.mjs';
import { ART } from '../../src/landmarks/lawn/artgolf';
import { HOLES, toWorld } from '../../src/landmarks/lawn/course';
import { DECK, swell } from '../../src/landmarks/lawn/deckgolf';
import { course } from '../../src/landmarks/lawn/greens';
import { builder, MAIN, SHIP } from '../../src/landmarks/beachhouse/plan';

const t = suite('deck'), s = await boot({ radius: 200, save: { xp: 5000 }, settings: { life: 0 } }), { game: g, player: P, world: W, input: I, store, stage } = s, S = store.data, rnd = dice(Number(process.env.SIM_SEED ?? 3)), B = builder(), Y = SHIP.y + 3.06;
const { C, peek, label, until, press, traces, inHand, walk, think, stroke, finish } = putters(s, DECK), at = (x, z) => { const [X, , Z] = B.world(x, 0, z); return [X, Z]; };
const live = async () => { for (let i = 0; i < 400 && !g.sites.live.has('deckgolf'); i++) { s.frame(); await pause(); } s.run(0.3); };

{ // From the bar on the main deck down the steps to the first tee, then lane by lane.
  await s.put(...at(-26, -6.5), 0, SHIP.y + MAIN + 0.2); await live(); const high = P.y - SHIP.y;
  walk(...at(-27.8, -7), 0.5); const lost = []; for (const x of [-28, -29, -30, -31, -32]) { walk(...at(x, -7.4), 0.5); } walk(...at(-33, -9), 0.5); walk(...at(-32.4, -11), 0.4, /hole 1/); walk(...toWorld(DECK[0], -0.75, 0), 0.4, /hole 1/); const say = label(), y = P.y - SHIP.y;
  s.tap('KeyE'); const held = inHand(), score = []; let late = 0;
  for (const [i, h] of DECK.entries()) {
    if (i) { s.run(0.4); s.tap('KeyE'); s.run(0.2); walk(...at(-8 + i * 7, -9.4), 0.6); walk(...toWorld(h, -1.2, 1.35), 0.4); walk(...toWorld(h, -0.75, 0.1), 0.35, new RegExp(`hole ${i + 1}`)); if (label() !== `Play hole ${i + 1}`) lost.push(`no way to tee ${i + 1}: "${label()}"`); s.tap('KeyE'); }
    if (peek()?.phase !== 'look') lost.push(`no look at lane ${i + 1}`); s.tap('Space'); const r = finish(DECK, lost, `lane ${i + 1}`); score.push(r.n); late = Math.max(late, r.late);
  }
  t.ok(high > 3.4 && say === 'Play hole 1' && y > 2.8 && y < 3.3 && held && !lost.length && late < 1.6, `from the main deck to the lower one on foot, "${say}", three lanes in ${score.join(', ')}${lost.length ? `: ${lost.join('; ')}` : ''}`);
  t.ok(C.on?.title === 'Deck golf' && C.on.boxes.length === 3 && S.counts['rounds:minigolf'] === undefined && S.best.minigolf === undefined, `they have a card, but do not count for the record: "${C.on?.big} ${C.on?.unit}"`);
  s.run(0.7); s.tap('KeyE'); s.run(0.4); t.ok(!g.act && !traces() && !inHand(), `E ends it ${traces()}`);
}
{ // What one sees and what the ball feels.
  let off = 0; const roll = stage.scene.getObjectByName('deckgolf-roll'), h = DECK[1], c = Math.cos(h.a), n = Math.sin(h.a), V = roll.position.clone();
  for (let i = 0; i < 40; i++) { s.run(0.21); const T = course.clock[h.id]; for (const w of [-0.9, 0.9]) { const [x, z] = toWorld(h, 3, w); V.set(x - roll.parent.position.x, Y, z - roll.parent.position.z).applyQuaternion(roll.quaternion).add(roll.position); off = Math.max(off, Math.abs(V.y - Y - h.h(3, w, T))); } } void c; void n;
  t.ok(off < 0.002 && Math.abs(swell(1.75)) > 0.05, `the lanes lean as much as the ball feels (${(off * 1000).toFixed(1)} mm off at the border)`);
}
{ // A star for every first ace, 21 in the city.
  const all = [...HOLES, ...ART, ...DECK].length, keep = { ...S.counts }; for (const h of [...HOLES, ...ART, ...DECK]) S.counts[`ace:${h.id}`] = 1; const say = g.quests.count('aces'); store.data.counts = keep;
  t.ok(all === 21 && say === '21 of 21 stars', `"${say}"`);
  let ace = 0; const h = DECK[0]; for (let n = 0; n < 30 && !ace; n++) { P.place(...toWorld(h, -0.75, 0), 0); P.y = Y; s.run(0.3); if (!/hole 1/.test(label())) { for (let i = 0; i < 3 && g.act; i++) s.tap('KeyE'); await s.put(...at(-60, -40), 0); s.run(0.4); await s.put(...toWorld(h, -0.75, 0), 0, Y + 0.1); await live(); } s.tap('KeyE'); until(() => peek()?.phase === 'aim', 3); const k = think(); stroke(k.yaw, k.frames); if (peek()?.card[21] === 1) ace = 1; g.act?.cancel?.(); g.act = null; s.run(0.1); }
  t.ok(ace && store.data.counts['ace:21'] === 1, 'an ace on the rolling lane puts its star on the sign');
}
{ // Walking off with the putter, and who plays how.
  s.said.length = 0; await s.put(...toWorld(DECK[2], -0.75, 0), 0, Y + 0.1); await live(); s.tap('KeyE'); s.tap('Space'); press(0.4); until(() => peek()?.phase === 'aim', 9); s.tap('KeyE'); s.run(0.3); const had = inHand(); await s.put(...at(-60, -40), 0); s.run(0.5);
  t.ok(had && !inHand() && !traces(), 'the putter does not leave the ship');
  const crowd = crowds(rnd, new Set([21, 22, 23])), first = crowd(DECK, false, 80), good = crowd(DECK, true, 12);
  t.ok(first.mean > 6.5 && first.mean < 11 && good.mean > 4.5 && good.mean < 8.2 && good.mean < first.mean && Object.values({ ...first.stuck, ...good.stuck }).every((n) => n < 3), `a first time takes ${first.mean.toFixed(1)} strokes for par 8, with practice ${good.mean.toFixed(1)}: ${good.say}`);
}
{ // Somebody presses it all.
  const bad = [], K = ['KeyA', 'KeyD', 'KeyW', 'KeyS'], once = ['KeyV', 'KeyX', 'KeyR', 'KeyC', 'Digit1', 'KeyT', 'KeyE']; let secs = 0;
  for (const h of DECK) { await s.put(...toWorld(h, -0.75, 0), 0, Y + 0.1); await live(); s.tap('KeyE'); if (!g.act) { bad.push(`lane ${h.id - 20} did not start, "${label()}"`); continue; } let clock = 0, phase = '', since = 0; const go = (n) => { for (let i = 0; i < n && g.act; i++) { s.frame(); clock += 1 / 60; if (![P.x, P.y, P.z, P.yaw, ...stage.camera.position.toArray()].every(Number.isFinite)) bad.push('not a number'); } };
    while (g.act && clock < 20 && bad.length < 5) { const r = rnd(); if (r < 0.55) { I.set('Space', true); go(rnd() < 0.2 ? 3 : 10 + rnd() * 80); I.set('Space', false); } else if (r < 0.72) { const k = K[Math.floor(rnd() * K.length)]; I.set(k, true); go(rnd() * 40); I.set(k, false); } else if (r < 0.77) s.tap(once[Math.floor(rnd() * once.length)]); else if (r < 0.79) { I.active = false; s.run(rnd()); I.active = true; } else go(rnd() * 70); const q = peek(); if (!q) break; if (q.phase !== phase || q.phase === 'aim' || q.phase === 'card') { phase = q.phase; since = clock; } else if (clock - since > 32) { bad.push(`${phase} for ever`); break; } }
    secs += clock; for (let i = 0; i < 3 && g.act; i++) { s.run(0.4); s.tap('KeyE'); } s.run(0.3); if (traces()) bad.push(`lane ${h.id - 20} leaves ${traces()}`); }
  t.ok(!bad.length, `random hands on the keys, ${secs.toFixed(0)} s${bad.length ? `: ${bad.slice(0, 4).join('; ')}` : ''}`);
}
void W;
t.done();
