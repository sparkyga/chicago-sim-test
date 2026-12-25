// Dryer No. 7: in from the street, sit, watch, take what is in the drum; and every way to break that off. The film itself is looked at with tests/tools/reel.cjs, its cost is measured in tests/browser/dryer.cjs.
import { boot, pause, suite } from './boot.mjs';
import { audio } from '../../src/core/audio';
import { EMOTES } from '../../src/game/emotes';
import { QUESTS } from '../../src/game/quests';
import { shows } from '../../src/landmarks/dryer';
import { CARDS, cardsOf, THANKS } from '../../src/landmarks/dryer/cards';
import { PER, TURN, TURNS } from '../../src/landmarks/dryer/film';
import { builder, CHAIR, CHAIRS, DOOR, MIDDLE, ROOM, SEVEN, Z0, Z1 } from '../../src/landmarks/dryer/plan';

const NIGHT = '2026-01-17T01:00:00-06:00', t = suite('dryer'), B = builder();
let s = await boot({ radius: 200, time: NIGHT, save: { xp: 5000, quests: { goat: 1 }, counts: { 'kit:old': 2 } } }), { game: G, player: P, world: W, store, stage } = s, D = shows.at(-1);
const L = () => B.local(P.x, P.y, P.z), offered = () => G.prompts.current?.label ?? '', some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}` : '');
/** Stand at a place of the room or the street, looking along local dx, dz. */
const stand = async (x, z, dx = 1, dz = 0) => { const [X, Y, Z] = B.world(x, 0, z); await s.put(X, Z, B.yaw(dx, dz), Y + 0.4); s.run(0.3); };
const chair = (i = 3) => stand(CHAIR.x - 0.75, CHAIRS[i]);
const room = () => D.hands.room, lit = () => room().level > 0.8, dark = () => room().level < 0.3;
/** Everything as before: on foot, on the floor, free to walk, the usual lens, the lamps on, no film. */
const calm = () => {
  const l = [], [x, y, z] = L(); s.run(1.7, null, 1 / 30);
  if (G.act) l.push('still busy'); if (D.sat !== null || D.turns !== null || D.playing) l.push('the show runs on'); if (!lit()) l.push(`the lamps are at ${room().level.toFixed(2)}`); if (D.hands.pool.visible) l.push('light of the film on the floor');
  if (Math.abs(stage.zoom) > 0.2 || Math.abs(stage.camera.fov - s.settings.fov) > 0.2) l.push(`the lens is at ${stage.camera.fov.toFixed(0)}`); if (Math.abs(y) > 0.06 || Math.abs(P.eyeY - P.y - 1.66) > 0.03) l.push(`${y.toFixed(2)} m off the floor`);
  if (x < ROOM.x0 || x > ROOM.x1 || z < Z0 || z > Z1) l.push(`at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  const q = [P.x, P.z]; let far = 0; for (let k = 0; k < 4 && far < 0.5; k++) { [P.x, P.z] = q; P.yaw = k * 1.571; s.hold(['KeyW'], 0.5); far = Math.max(far, Math.hypot(P.x - q[0], P.z - q[1])); } if (far < 0.5) l.push('cannot walk'); [P.x, P.z] = q; s.run(0.05);
  return l;
};

// ---------------------------------------------------------------- the way in
{
  const pin = QUESTS.find((q) => q.id === 'dryer'), [lx, , lz] = B.local(pin.x, 0, pin.z);
  t.ok(Math.abs(lz - DOOR.z) < 1.2 && lx < 0 && lx > -3.5, `the pin is on the sidewalk at the door (${lx.toFixed(1)} m out, ${(lz - DOOR.z).toFixed(1)} m to the side)`);
  await stand(-2.4, DOOR.z + 0.1); const lock = G.inside; s.hold(['KeyW'], 1.9); const [x] = L(); t.ok(!lock && x > 1.5 && G.inside, `straight ahead from the sidewalk one is in the laundry (${x.toFixed(1)} m behind the glass)`);
  s.face(...B.world(CHAIR.x, 0, CHAIRS[3]).filter((_, i) => i !== 1)); s.hold(['KeyW'], 6, () => offered() === 'Sit down'); t.ok(offered() === 'Sit down', `and straight on to the chair in front of number 7: "${offered()}"`);
}
{
  // Nobody walks through machines, glass or walls: from every place of the room in every direction.
  const out = [], start = [[1.4, 34.0], [2.5, 38.6], [6.5, MIDDLE], [9.2, 34.4], [10, 39.0], [12.2, MIDDLE]]; let n = 0;
  for (const [x, z] of start) for (let k = 0; k < 16; k++) { await stand(x, z, Math.cos(k * 0.3927), Math.sin(k * 0.3927)); let gate = null; s.hold(['KeyW'], 1.6, () => { const [a, , b] = L(); if (a < ROOM.x0) gate ??= b; }); const [a, y, b] = L(); n++; if (a > ROOM.x1 - 0.15 || (gate === null && (b < Z0 + 0.15 || b > Z1 - 0.15 || Math.abs(y) > 0.3)) || (gate !== null && Math.abs(gate - DOOR.z) > DOOR.w / 2)) out.push(`from ${x}, ${z} to ${a.toFixed(1)}, ${b.toFixed(1)}`); }
  t.ok(!out.length, `${n} walks through the room end in the room or on the street${some(out)}`);
}

// ---------------------------------------------------------------- once from the beginning to the end
const heard = []; for (const f of ['tone', 'hiss']) { const was = audio[f].bind(audio); audio[f] = (...a) => { heard.push([f, a[0], a[1]]); was(...a); }; }
/** Sit down and watch until the act is over. Gives what happened when. */
const watch = async (hz, { odd } = {}) => {
  await chair(); s.tap('KeyE'); const log = { t: 0, pictures: [], levels: [], first: 0, begin: null, dark: null, end: null, heard: 0, music: G.act?.music }, F = D.hands.film, draw = F.picture; heard.length = 0; let n0 = null;
  F.picture = function (f) { log.pictures.push(f); draw.call(this, f); };
  for (let i = 0; G.act && log.t < 130; i++) { const dt = odd?.(i) ?? 1 / hz; s.frame(dt); log.t += dt; if (D.playing && G.ambience.hush < 1) log.loud = true; log.levels.push([log.t, room().level]); if (dark() && log.dark === null) log.dark = log.t; if (D.playing && log.begin === null) { log.begin = log.t; log.from = D.beat - D.turns * 8; } if (!D.playing && log.begin !== null && log.end === null) log.end = log.t; if (D.turns >= 0.02 && n0 === null) n0 = heard.length; if (D.turns !== null && D.turns >= TURNS - 0.003) log.heard ||= heard.length - n0; if (D.turns !== null && F.canvas && D.playing && log.pictures.length && log.pictures.at(-1) !== Math.min(TURNS * PER - 1, Math.floor(D.turns * PER + 1e-6))) log.late = true; }
  F.picture = draw; return log;
};
// The street has to be awake, or its cars could not be heard in the film at all.
for (let i = 0; i < 400 && !G.street.ready; i++) { await pause(5); s.frame(1 / 60); }
const one = await watch(60);
t.ok(one.music === 'none' && one.dark > 2.5 && one.dark < one.begin && one.begin > 6.5 && one.begin < 9.5, `the tubes go out after ${one.dark?.toFixed(1)} s, the film begins after ${one.begin?.toFixed(1)}, the soundtrack is silent`);
t.ok(Math.abs(one.from / 2 - Math.round(one.from / 2)) < 1e-6, `it begins on a beat of the shoe: beat ${one.from}`);
{ const p = one.pictures, gaps = p.filter((f, i) => f !== i).length; t.ok(p.length === TURNS * PER && !gaps && !one.late && Math.abs(one.end - one.begin - TURNS * TURN) < 0.05, `${p.length} pictures, ${gaps} out of order${gaps ? ` (${p.slice(0, 4)} … ${p.slice(-4)})` : ''}, in ${(one.end - one.begin).toFixed(1)} s`); }
{ let worst = 0; const turn = []; let last = one.levels[0][1], dir = 0, peak = last; for (const [at, v] of one.levels) { if (v - last > 0) { if (dir < 0 && Math.abs(v - peak) > 0.1) { turn.push(at); dir = 1; peak = v; } else if (dir >= 0) { dir = 1; peak = Math.max(peak, v); } } else if (v < last) { if (dir > 0 && Math.abs(v - peak) > 0.1) { turn.push(at); dir = -1; peak = v; } else if (dir <= 0) { dir = -1; peak = Math.min(peak, v); } } last = v; } for (const a of turn) worst = Math.max(worst, turn.filter((b) => b >= a && b < a + 1).length); t.ok(worst <= 6, `the lamps never flash more than three times in a second: at most ${worst} changes of direction`); }
{ const [x, , z] = L(); t.ok(D.open > 0.95 && D.waiting && D.hands.pair.visible && D.hands.drum.visible && lit() && Math.abs(z - CHAIRS[3]) < 0.1 && x > CHAIR.x + 0.3, `afterwards the lights are on, the door is open, a pair lies in the drum and the player stands in front of the chair`); }
t.ok(offered() === 'Take them' && !G.quests.has('dryer') && store.data.counts['dryer:film'] === 1, `"${offered()}"`);
{ const xp = store.data.xp; s.tap('KeyE'); s.run(0.2); const got = store.data.xp - xp, a = [G.quests.has('dryer'), D.waiting, D.hands.pair.visible]; s.run(3); const twice = offered(); t.ok(a.join() === 'true,false,false' && got === 150 && twice !== 'Take them', `taken once: ${got} XP, and then the drum is empty ("${twice}")`); s.run(4); t.ok(D.open < 0.02 && !D.hands.drum.visible, 'the door shuts again'); }
t.ok(EMOTES.filter((e) => e.id === 'sock').length === 1 && EMOTES.find((e) => e.id === 'sock').need.quest === 'dryer' && EMOTES.findIndex((e) => e.id === 'sock') >= 10, 'one gesture more, behind those that were there');

t.ok(G.street.ready && !one.loud && G.ambience.hush === 0, 'no car and no bird goes into the film, and afterwards the street is heard again');

// ---------------------------------------------------------------- again, at other speeds
{
  const slow = await watch(24), quick = await watch(144), jerky = await watch(60, { odd: (i) => (i % 97 === 0 ? 0.1 : i % 7 === 0 ? 0.045 : 1 / 60) }), k = [slow, quick, jerky];
  t.ok(k.every((q) => q.heard === one.heard && !q.late && q.pictures.every((f, i) => !i || f > q.pictures[i - 1]) && q.pictures.length > 1000), `24 and 144 pictures a second and a phone that stutters: ${k.map((q) => q.heard)} notes and noises instead of ${one.heard}, ${k.map((q) => q.pictures.length)} pictures`);
  t.ok(!D.waiting && !D.hands.pair.visible && D.open > 0.9 && offered() !== 'Take them' && store.data.counts['dryer:film'] === 4, 'whoever has the pair finds an empty drum');
}

// ---------------------------------------------------------------- left at every second
const fresh = () => { delete store.data.quests.dryer; delete store.data.counts['dryer:film']; };
{
  const wrong = []; let n = 0, seen = 0; const total = one.t;
  for (let at = 0; at < total + 0.9; at += 1) {
    fresh(); await chair(); s.run(0.4); s.tap('KeyE'); if (!G.act) { wrong.push(`${at} s: no chair ("${offered()}")`); continue; }
    s.run(at, () => !G.act, at > 12 ? 0.2 : 0.1); const over = D.after !== null, on = !!G.act; if (on) s.tap('KeyE'); const l = calm(); n++; if (over) seen++;
    if (over !== D.waiting) l.push(over ? 'no pair after the end' : 'a pair before the end'); if (l.length) wrong.push(`${at} s: ${l.join(', ')}`);
  }
  t.ok(!wrong.length && seen >= 4, `left after ${n} different seconds: everything as before, and a pair only when the film was over (${seen} times)${some(wrong)}`);
}
{
  // By the map, by a menu, by something else that takes the player over.
  const l = []; const HOME = [-1880, -640];
  for (const at of [1, 5, 30, 97, 101]) { fresh(); await chair(); s.tap('KeyE'); s.run(at, null, 0.1); const was = D.after !== null; await s.go(...HOME); s.run(1); if (G.act || D.sat !== null || D.turns !== null || Math.abs(stage.zoom) > 0.2 || Math.hypot(P.x - HOME[0], P.z - HOME[1]) > 30) l.push(`by the map after ${at} s`); await chair(); s.run(2.6); const c = calm(); if (c.length) l.push(`back after ${at} s: ${c.join(', ')}`); if (was !== D.waiting || (was && (D.open < 0.9 || !D.hands.pair.visible))) l.push(`the pair after ${at} s: ${D.waiting}, door ${D.open.toFixed(1)}`); }
  t.ok(!l.length, `a teleport in the middle, and back again${some(l)}`);
  fresh(); await chair(); s.tap('KeyE'); s.run(40, null, 0.1); const a = D.turns, act = G.act; s.input.active = false; s.run(25, null, 0.1); const b = D.turns; s.input.active = true; s.run(2, null, 0.1); const c = D.turns; t.ok(a === b && G.act === act && Math.abs(c - b - 2 / TURN) < 1e-6, `a menu stops the film at turn ${a.toFixed(2)}, and it goes on from there`);
  G.act = { update() {} }; s.run(0.2); G.act = null; const d = calm(); t.ok(!d.length, `another act ends it${some(d)}`);
}
{
  // Twice in a row, with the pair still in there; then left in the middle of a second time.
  fresh(); await watch(30); const first = D.waiting; s.run(0.5); s.face(...B.world(CHAIR.x, 0, CHAIRS[3]).filter((_, i) => i !== 1));
  await chair(); const lab = offered(); s.tap('KeyE'); s.run(1.4); const shut = D.open < 0.3, gone = !D.waiting; s.run(20, null, 0.1); s.tap('KeyE'); s.run(4.5, null, 1 / 30); const back = D.waiting && D.open > 0.9 && D.hands.pair.visible;
  const two = await watch(30), again = D.waiting; t.ok(first && lab === 'Sit down' && shut && gone && back && again && two.pictures.length > 1000 && store.data.counts['dryer:film'] === 2, `twice in a row: the door shuts, the film begins again, and the pair waits also for somebody who leaves in the middle (${[first, lab, shut, gone, back, again]})`);
}
{
  // Seen and not taken, and the game closed. The next day it is still there, also in a save from before there was a laundry.
  const save = structuredClone(store.data); s = await boot({ radius: 200, time: NIGHT, save }); ({ game: G, player: P, world: W, store, stage } = s); D = shows.at(-1);
  await chair(); s.run(0.5); await stand(CHAIR.x + 0.9, SEVEN.z); s.run(0.3); const here = [D.waiting, D.open > 0.95, D.hands.pair.visible, offered()]; s.tap('KeyE'); s.run(0.2); t.ok(here.join() === 'true,true,true,Take them' && G.quests.has('dryer'), `after a restart the door still stands open: ${here.join(', ')}`);
  G.restart(); Object.assign(store.data, { tutorial: true }); s.run(0.3); await chair(); s.run(5.5); const neu = [D.waiting, G.quests.has('dryer'), D.open < 0.02, offered()]; t.ok(neu.join() === 'false,false,true,Sit down', `a new game: number 7 is shut and runs (${neu})`);
}

// ---------------------------------------------------------------- the board
{
  const now = Date.now, noon = (d) => new Date(Date.UTC(2026, 11, 26 + d, 18)).getTime(), days = []; const l = [];
  for (let d = 0; d < 10; d++) { Date.now = () => noon(d); days.push(cardsOf()); await stand(-30, MIDDLE); s.run(0.3); await stand(2.6, Z1 - 1.6, 0, 1); s.run(0.2); if (D.board.length !== 3 || D.board.some((c, i) => c !== CARDS[days[d][i]])) l.push(`day ${d}: ${D.board.map((c) => c[0])}`); }
  const overnight = days.some((a, i) => i && a.some((c) => days[i - 1].includes(c))), all = new Set(days.flat()).size;
  t.ok(!l.length && !overnight && all === 9 && days.every((a) => new Set(a).size === 3), `ten days: three cards each, none two days running, all ${all} of them seen${some(l)}`);
  store.data.counts['dryer:film'] = 1; await stand(CHAIR.x + 0.9, SEVEN.z); s.run(2.4); const lab = offered(); s.tap('KeyE'); s.run(0.3); const soon = D.board.includes(THANKS); await stand(-30, MIDDLE); s.run(0.3); await s.go(-1880, -640); s.run(0.5); await stand(2.6, Z1 - 1.6, 0, 1); s.run(0.5);
  t.ok(lab === 'Take them' && !soon && D.board.length === 4 && D.board[0] === THANKS, `the thank-you hangs there from the next visit on (${D.board.map((c) => c[0]).join(' / ')})`);
  Date.now = now;
}
{
  // What one hears from the street, and that the room falls silent when one is gone.
  const at = async (x, z) => { await stand(x, z); s.run(5.5); heard.length = 0; s.run(4); return heard.filter(([f, hz, v]) => f === 'tone' && hz === 104 && v > 0.002).length; };
  const near = await at(-24, DOOR.z), far = await at(-50, MIDDLE - 14); t.ok(near >= 5 && near <= 7 && !far, `the shoe is heard from 24 m in front of the shop (${near} times in 4 s, 90 a minute) and not from 50 (${far})`);
}
await pause(); t.done();
