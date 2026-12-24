// The barber on Division Street in the whole game: the door and its password, the shop by day, the back room, playing with keys, mouse, two thumbs and a controller, the raid, the card,
// and every way to break off. The table itself is checked in `pinball`.
import { boot, pause, suite } from './boot.mjs';
import { QUESTS } from '../../src/game/quests';
import { HAIR } from '../../src/game/looks';
import { card } from '../../src/ui/card';
import { parlor } from '../../src/landmarks/pinball';
import { STEP } from '../../src/landmarks/pinball/ball';
import { builder, CURTAIN, DOOR, IN, SHOP, STAND } from '../../src/landmarks/pinball/plan';
import { Player, SKILL } from './pinbot.mjs';

const NIGHT = '2026-01-17T23:10:00-06:00', DAY = '2026-01-17T13:00:00-06:00', t = suite('barber'), B = builder(), s = await boot({ radius: 200, time: NIGHT }), { game: G, player: P, store, stage, input: I } = s, L = () => B.local(P.x, P.y, P.z), offered = () => G.prompts.current?.label ?? '', some = (l) => (l.length ? `: ${l.slice(0, 5).join('; ')}` : '');
const stand = async (x, z, dx = 1, dz = 0) => { const [X, Y, Z] = B.world(x, 0, z); await s.put(X, Z, B.yaw(dx, dz), Y + 0.4); s.run(0.3); }, clock = (iso) => { stage.conditions.time = new Date(iso); s.run(1); }, rest = async (sec) => { for (let i = 0; i < sec * 4; i++) { s.run(0.25, null, 1 / 30); await pause(); } };
const heard = (w) => s.said.some((l) => l.includes(w)), answer = async (i) => { for (let k = 0; k < 40 && !G.asking; k++) await rest(0.25); const on = !!G.asking; s.tap(i === null ? 'Backspace' : `Digit${i + 1}`); await rest(0.3); return on; }, play = async () => { await stand(STAND.x, STAND.z); s.tap('KeyE'); };
/** On foot, on the floor, usual lens, nothing left of the game. */
const calm = () => { const l = [], [, y] = L(); s.run(1.2); if (G.act) l.push('still playing'); if (parlor.play.on || parlor.play.round) l.push('the round goes on'); if (Math.abs(stage.camera.fov - s.settings.fov) > 0.3) l.push(`lens ${stage.camera.fov}`); if (Math.abs(y) > 0.08) l.push(`${y.toFixed(2)} m off the floor`); if (card(G).on) l.push('the card is still there'); if (!G.world.root.visible) l.push('the city is gone'); if (I.halves) l.push('the halves of the screen are still flippers'); if (parlor.den && parlor.den.machine.over) l.push('the table is still turned over'); const q = [P.x, P.z]; let far = 0; for (let k = 0; k < 4; k++) { [P.x, P.z] = q; P.yaw = k * 1.571; s.hold('KeyW', 0.5); far = Math.max(far, Math.hypot(P.x - q[0], P.z - q[1])); } if (far < 0.4) l.push('cannot walk'); [P.x, P.z] = q; return l; };

// ---------------------------------------------------------------- the door
{
  const Q = QUESTS.find((q) => q.id === 'haircut'); t.ok(Q.secret && Q.x === undefined && !G.games.list.some((q) => q.id === 'pinball') && HAIR.find((h) => h.id === 'flattop').need.text === '???', 'it is a secret: no pin, no game in the list, no name in the Look tab');
  await stand(-1.2, DOOR.z); t.ok(parlor.mode() === 'late' && offered() === 'Knock', `at eleven at night one can knock: "${offered()}"`);
  s.hold('KeyW', 1.5); t.ok(L()[0] < 0.1, 'and not walk in'); await stand(-1.2, DOOR.z); t.ok(store.data.counts['hint:haircut'] || Object.keys(store.data.counts).some((k) => k.includes('haircut')), 'the journal has a hint from now on');
  s.tap('KeyE'); t.ok(await answer(0), 'Sal asks what one wants'); t.ok(parlor.ajar() === 0 && heard('look at something else'), 'the light is not an answer'); t.ok(await answer(1), 'he asks again'); await rest(11);
  t.ok(heard('It is eleven at night.') && heard('Nobody gets a haircut at eleven at night.'), 'a haircut is, though nobody gets one now'); t.ok(parlor.ajar() > 0.9, 'and the door opens');
  P.yaw = B.yaw(1, 0); s.hold('KeyW', 1.2); await rest(1); t.ok(L()[0] > 0.8, `in one goes, ${L()[0].toFixed(1)} m`); await stand(3.2, 2.4); await rest(2); t.ok(parlor.ajar() === 0, 'and it is shut behind one');
  await stand(6.9, CURTAIN.z); await rest(1.2); t.ok(parlor.drape() > 0.9, 'the curtain gives way'); s.hold('KeyW', 1.4); await rest(5); t.ok(L()[0] > IN.back && heard('you are here for a haircut'), `behind it Sal explains, ${L()[0].toFixed(1)} m in`);
  await rest(8); const q = parlor.crew(), [sx, , sz] = B.local(q.sal.x, 0, q.sal.z); t.ok(sx > 11 && sz < 2 && q.men.every((m) => !m.p.hidden), 'and goes to his post; four men sit there');
}
// ---------------------------------------------------------------- a game, with every kind of button
{
  await play(); const R = () => parlor.play.round; t.ok(G.act?.game === 'pinball' && R().phase === 'serve', 'E starts a game, and the ball is there at once');
  s.run(0.3); I.set('Space', true); s.run(0.3); const pull = R().pull; s.run(0.6); I.set('Space', false); s.run(0.1); t.ok(pull > 0.2 && R().phase === 'play', 'Space held pulls the plunger, let go it shoots'); const bats = () => R().field.bats.map((b) => b.on);
  const odd = []; for (const [code, side] of [['KeyA', 0], ['ArrowLeft', 0], ['Mouse0', 0], ['KeyD', 1], ['ArrowRight', 1], ['Mouse2', 1]]) { I.set(code, true); s.frame(); const on = bats(); I.set(code, false); s.frame(); if (!on[side] || on[1 - side] || bats()[side]) odd.push(code); } t.ok(!odd.length, `both flippers with keys, arrows and mouse buttons${some(odd)}`);
  I.set('KeyA', true); I.set('KeyD', true); s.frame(); t.ok(bats().every((b) => b), 'and both at once'); I.set('KeyA', false); I.set('KeyD', false); s.frame();
  I.padded = true; const was = I.trigger; I.trigger = (i) => (i === 5 ? 1 : 0); s.frame(); const rb = bats(); I.trigger = (i) => (i === 6 ? 1 : 0); s.frame(); const lt = bats(); I.trigger = was; I.padded = false; s.frame(); t.ok(rb[1] && !rb[0] && lt[0] && !lt[1], 'shoulder buttons and triggers of a controller');
  t.ok(I.halves?.join() === 'KeyA,KeyD', 'on a phone the halves of the picture are the flippers'); I.set('KeyA', true); I.set('KeyA', false); const f = R().field; let up = 0; const st = f.step.bind(f); f.step = () => { st(); up = Math.max(up, f.bats[0].a); }; s.frame(); s.frame(); t.ok(up > -0.45, 'a press shorter than a picture still counts');
  const no = R(); I.set('KeyE', true); s.frame(); I.set('KeyE', false); t.ok(!G.act && no !== R(), 'E leaves'); const l = calm(); t.ok(!l.length, `and everything is as before${some(l)}`);
}
// ---------------------------------------------------------------- the same presses, however fast the pictures come
{
  const run = async (hz, hold) => { await play(); parlor.play.seed = 40; parlor.play.begin(); const R = parlor.play.round, dt = 1 / hz; let now = 5000, k = 0; const keys = []; for (let i = 0; i < 60; i++) keys.push([1.52 + i * 0.3134, i % 2 ? 'KeyA' : 'KeyD', true], [1.52 + i * 0.3134 + 0.11, i % 2 ? 'KeyA' : 'KeyD', false]); keys.push([0.31, 'Space', true], [0.31 + hold, 'Space', false]); keys.sort((a, b) => a[0] - b[0]);
    const n = Math.round(12 * hz); for (let i = 1; i <= n; i++) { now = 5000 + i * dt * 1000; while (k < keys.length && 5000 + keys[k][0] * 1000 <= now) { I.set(keys[k][1], keys[k][2], 5000 + keys[k][0] * 1000); k++; } I.clock(now, dt); s.frame(dt); } const b = R.field.balls[0]; const out = `${R.score} ${R.ball} ${b ? [b.x, b.y].map((v) => v.toFixed(2)) : ''}`; I.clock(0, 0); I.set('KeyE', true); s.frame(); I.set('KeyE', false); s.frame(); return out; };
  const a = await run(60, 0.9), b = await run(30, 0.9), c = await run(144, 0.9); t.ok(a.split(' ')[0] === b.split(' ')[0] && a.split(' ')[0] === c.split(' ')[0], `the same game at 60, 30 and 144 pictures a second: ${a} | ${b} | ${c}`);
}
// ---------------------------------------------------------------- to the end
{
  const xp = store.data.xp; await play(); const bot = (who) => { const r = parlor.play.round, p = new Player(r, SKILL[who], 5, (k, d) => r.press(k, d)), step = r.step.bind(r); r.step = () => { p.press(); step(); }; return r; }; let r = bot('beginner'); let most = 0; const M = parlor.den.machine;
  s.run(400, () => { most = Math.max(most, M.shown - r.score); return r.phase === 'over'; }, 1 / 30); await pause(); t.ok(r.phase === 'over' && most <= 0, `a made-up beginner plays to the end: ${r.score}`); s.run(1.6);
  t.ok(card(G).on?.big === r.score.toLocaleString('en-US') && store.data.quests.haircut && store.data.best.pinball === r.score && store.data.xp > xp, 'the card, the quest and the record'); t.ok(G.games.list.some((q) => q.id === 'pinball') && G.games.rounds('pinball') === 1, 'now the game is in the list'); s.run(4); t.ok(M.shown === r.score, 'the drums have caught up');
  s.tap('Space'); t.ok(parlor.play.round !== r && !card(G).on && parlor.play.round.phase === 'serve', 'Space begins the next one at once');
  // The raid from the seat of whoever shoved.
  r = parlor.play.round; r.press('P', true); s.run(0.9); r.press('P', false); s.run(0.4); for (let i = 0; i < 3; i++) { r.press('P', true); r.press('P', false); } s.said.length = 0; let over = 0, dark = 1; s.run(8.9, () => { over = Math.max(over, M.over); dark = Math.min(dark, parlor.den.machine.over); }); t.ok(over > 0.99 && heard('Hubert: Evening, Sal.') && heard('Sal: Evening.'), 'three shoves: the table turns over, and two men say good evening'); s.run(1.2); t.ok(M.over === 0 && r.phase === 'serve' && r.ball === 2 && !card(G).on, 'then it is the second ball');
}
// ---------------------------------------------------------------- every way to break off
{
  const bad = [], M = () => parlor.den?.machine; for (const [name, when] of [['on the plunger', 0.3], ['in play', 2.5], ['in a raid', 4]]) for (const how of ['E', 'teleport', 'menu', 'restart']) {
    await play(); const r = parlor.play.round; s.run(0.2); I.set('Space', true); s.run(when > 1 ? 0.8 : 0.2); if (when > 1) { I.set('Space', false); s.run(0.8); } if (when > 3) { for (let i = 0; i < 3; i++) { r.press('P', true); r.press('P', false); } s.run(2.9); }
    if (how === 'E') { I.set('KeyE', true); s.frame(); I.set('KeyE', false); } else if (how === 'teleport') { await s.go(-1424, 1845); } else if (how === 'restart') G.leaveAct(); else { const p = r.phase, b = r.ball, at = r.time; I.clear(); I.active = false; s.run(3); I.active = true; s.run(0.2); if (r.time - at > 0.5 || parlor.play.round !== r || (when < 1 && r.phase !== 'serve')) bad.push(`menu ${name}: ${p} ${b} to ${r.phase} ${r.ball}`); I.set('KeyE', true); s.frame(); I.set('KeyE', false); }
    I.set('Space', false); s.run(0.3); if (how === 'teleport' && L()[0] > 0) bad.push(`${how} ${name}: still inside`); if (how !== 'teleport') { const l = calm(); if (l.length) bad.push(`${how} ${name}: ${l}`); } else if (G.act || parlor.play.on) bad.push(`teleport ${name}: still on`);
  }
  t.ok(!bad.length, `E, a teleport, the menu and starting over, on the plunger, in play and in a raid${some(bad)}`); void M;
}
// ---------------------------------------------------------------- hours
{
  await play(); s.run(0.5); clock('2026-01-18T03:20:00-06:00'); t.ok(parlor.mode() === 'late' && G.act, 'at three nobody is thrown out'); I.set('KeyE', true); s.frame(); I.set('KeyE', false); clock('2026-01-18T04:00:00-06:00'); s.run(1); const kept = parlor.mode();
  await stand(9.2, CURTAIN.z, -1, 0); s.hold('KeyW', 1.6); await rest(0.5); const mid = L()[0]; await stand(1.8, DOOR.z, -1, 0); await rest(1); s.hold('KeyW', 2); const [x] = L(); t.ok(kept === 'late' && mid < IN.part && x < -0.3, `and gets out again: ${mid.toFixed(1)}, ${x.toFixed(1)}`);
  await rest(3); t.ok(parlor.mode() === 'shut' && parlor.ajar() === 0, 'then it is shut'); await stand(-1.2, DOOR.z); s.said.length = 0; s.tap('KeyE'); await rest(3); t.ok(heard('Nobody.') && parlor.ajar() === 0, 'and nobody answers');
  clock(DAY); await stand(-1.1, DOOR.z); await rest(1.2); s.hold('KeyW', 2); t.ok(parlor.mode() === 'day' && L()[0] > 1, `by day the door is open: ${L()[0].toFixed(1)}`); await stand(7.3, CURTAIN.z); s.hold('KeyW', 1.5); t.ok(L()[0] < IN.part, 'but not the curtain'); const c = parlor.crew(), [sx, , sz] = B.local(c.sal.x, 0, c.sal.z); await stand(sx, sz - 1.1, 0, 1); s.said.length = 0; const say = offered(); s.tap('KeyE'); t.ok(say === 'Talk' && s.said.some((l) => l.startsWith('Sal:')), `and Sal cuts hair: ${s.said[0]}`);
  // Loaded there by day, in the back room: one gets out.
  await stand(12, 3.6, -1, 0); await stand(9.3, CURTAIN.z, -1, 0); await rest(1); s.hold('KeyW', 1.6); t.ok(L()[0] < IN.part, 'whoever wakes up in the back room by day gets out');
}
// ---------------------------------------------------------------- the fifth time
{
  clock(NIGHT); store.data.counts['pinball:in'] = 5; await stand(-1.2, DOOR.z); await rest(1.5); s.said.length = 0; s.tap('KeyE'); await rest(5); t.ok(parlor.ajar() > 0.9, `those he knows are let in without a password: ${s.said[0]}`); await stand(3, 2.4); await rest(14); const c = parlor.crew(), [x, , z] = B.local(c.sal.x, 0, c.sal.z); await stand(x, z + 1.1, 0, -1); s.said.length = 0; s.tap('KeyE'); const asked = await answer(0); await rest(8); t.ok(asked && heard('Not so loud'), 'then there is something new to say');
  await stand(-1.5, 0.4, -1, -1); await rest(10); t.ok(heard('I read the papers') && heard('somebody who whistles'), 'and Hubert has an answer');
}
const cost = (() => { const a = process.cpuUsage(); s.run(2); const b = process.cpuUsage(a); return (b.user + b.system) / 1000 / 120; })(); t.ok(cost < 25, `a frame of the whole game beside the shop: ${cost.toFixed(1)} ms`);
void STEP; void SHOP; t.done();
