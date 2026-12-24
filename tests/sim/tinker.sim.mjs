// Somebody who presses every key in the middle of everything: each game, seat and ride is begun, then disturbed in every
// way there is, left and thrown out of. Afterwards the player can walk, the picture is as before, and nothing stays behind.
//   SIM_ONLY=bags node tests/sim/run.mjs tinker      for the ones whose name has this in it
import { boot, dice, suite, pause } from './boot.mjs';
import { NINTH } from '../../src/landmarks/lawn/ninth';
import { BOARDS } from '../../src/landmarks/fishing/derby';
import { PILES } from '../../src/landmarks/lawn/piles';
import { RANGE } from '../../src/landmarks/lawn/range';
import { PLACES as COURTS } from '../../src/landmarks/volley/court';

const t = suite('tinker'), s = await boot({ settings: { life: 0 }, save: { xp: 1e5, door: true, counts: {} } }), { game, garage: G, input: I, player: P, world: W, stage, store } = s, rnd = dice(7);
const KEYS = ['KeyQ', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyT', 'KeyF', 'KeyH', 'KeyX', 'KeyV', 'KeyC', 'KeyZ', 'KeyN', 'KeyK', 'KeyB', 'KeyY', 'KeyU', 'KeyI', 'Space', 'Enter', 'Backspace', 'Tab', 'ShiftLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Mouse0', 'Digit1', 'Digit2', 'Digit3', 'Digit7', 'Digit0', 'KeyE'];
/** What to begin, and where it is offered: x, z, height. On the ground without one. */
const THINGS = [
  ['Pick up the ball', -2647.2, -2839.9, 5.75],
  ['Play bags', -2499.8, -1837.2, 5.1],
  ['Play with Dana', -2528.3, -1808.8, 4.93],
  ['Take a paddle', -802.39, 1291.11, 4.46],
  ['Fish here', -2809.3, -1533, 2.26], // within 2.2 m of the water
  ['Fish the derby', ...BOARDS.find((q) => q.id === 'wall').stand.slice(0, 2)],
  ['Skip a stone', ...(({ x, z }) => [x, z])(PILES.find((q) => q.id === 'river'))],
  ['Join in', ...(({ x, z }) => [x, z])(COURTS.find((q) => q.id === 'quiet'))],
  ['Sit on the swing', -1552.2, 661.8, 4.51],
  ['Take a seat', -1137.91, -3316.08, 7.43],
  ['Step up to the plate', -485, -3100.2, 5.87],
  ['Order something', -490.19, -3053.75, 5.55],
  ['Sit down', 500.4, -1123.51, 7.51],
  ['Order', 515.8, -1127.91, 7.61],
  ['Take a boat out', 1292.6, -2405.6, 3.05],
  ['Long drive', 1230.2, -1568.2, 3.25],
  ['Ten balls at the flags', ...RANGE.out(RANGE.bays[12], RANGE.tee - 0.4, -0.35), RANGE.deck],
  ['The ninth', ...NINTH.from],
  ['Take a putter', 1247.4, -1538.4, 3.37],
  ['Play hole #', 1247.4, -1534, 3.39],
  ['Ride the deer', 1453.6, -169.2, 7.3],
  ['Put on the jetpack', 1475.2, 269.8, 4.08],
  ['Sit on the towel', 2148.2, 658.2, 2.2],
  ['Climb the lifeguard chair', 2205.4, 664.8, 0.78],
  ['Look at the chess board', 2074.2, 958.8, 4.51],
  ['Get on a bike', 2189.2, 1886.7, 3.44],
];
const only = process.env.SIM_ONLY, bad = [], list = THINGS.filter(([n]) => !only || n.toLowerCase().includes(only.toLowerCase()));
let opened = 0;
game.menu = () => { opened++; };
const things = () => [stage.scene.children.length, W.collision.moving.length, game.rooms.list?.length ?? 0];
const sane = () => ([P.x, P.y, P.z, P.yaw, P.pitch, stage.camera.fov, stage.camera.position.x].every(Number.isFinite) ? '' : 'a number is not a number');
const begin = async ([name, x, z, h]) => {
  if (game.act) game.leaveAct();
  if (Math.hypot(P.x - x, P.z - z) < 60 && name === 'Pick up the ball') await s.go(2067, 655); // the ball lies where it fell
  I.clear(); I.active = true; G.forget(); game.rig.cut();
  if (Math.hypot(P.x - x, P.z - z) > 60) await s.go(x, z);
  for (let k = 0; k < 8 && !game.act; k++) {
    if (k === 4) s.run(14); // a carousel turns to its end before anybody gets on again
    const y = h ?? W.surface(x, z).y; game.arrive(x, z, k * 1.57); P.y = y; P.eyeY = y + 1.66; P.grounded = true;
    s.run(name === 'Fish here' ? 1.6 : 0.3);
    if (!game.prompts.current?.label.replace(/\d+/g, '#').replace('Go on with', 'Play').replace(/^Ride the .*/, 'Ride the deer').startsWith(name)) continue;
    s.tap('KeyE'); s.run(0.1); await pause();
    if (game.asking) { s.tap('Digit1'); await pause(); s.run(0.1); }
    s.run(0.4);
    return true;
  }
  return !!game.act;
};
/** Can one walk away from here? */
const walks = () => { let best = 0; const h = [P.x, P.z, P.y]; for (let i = 0; i < 8 && best < 1; i++) { [P.x, P.z, P.y] = h; P.vx = P.vy = P.vz = 0; P.yaw = i * 0.785; s.hold('KeyW', 1); best = Math.max(best, Math.hypot(P.x - h[0], P.z - h[1])); } return best; };
const after = (what, base) => {
  s.run(1.2);
  if (game.act) return `${what}: still in "${game.act.title}"`;
  const f = stage.camera.fov, n = things();
  if (stage.zoom > 6) return `${what}: the view stays zoomed (${stage.zoom.toFixed(1)})`;
  if (n[1] > base[1] + 3) return `${what}: ${n[1] - base[1]} solids left behind`;
  if (P.pitch < -1.5 || !Number.isFinite(f)) return `${what}: view is off`;
  if (!s.garage.riding) { const w = walks(); if (w < 1) return `${what}: cannot walk away (${w.toFixed(2)} m) from ${P.x.toFixed(1)}, ${P.z.toFixed(1)}, ${P.y.toFixed(1)}`; }
  return '';
};
const acts = new Map();
for (const q of list) {
  const name = q[0], say = (e) => { if (e) bad.push(`${name}: ${e}`); };
  if (!(await begin(q))) { bad.push(`${name}: was not offered at ${q.slice(1).map((v) => v.toFixed(1)).join(', ')} (${game.prompts.current?.label})`); continue; }
  const base = things(), title = game.act?.title;
  acts.set(name, title ?? '-');
  if (!title) continue;
  // The way out that the panel names.
  s.run(1); s.tap('KeyE'); s.run(3); if (game.act) { s.tap('KeyE'); s.run(9); }
  say(game.act ? 'E does not end it' : after('E', base));
  // Every key, one by one and then two at a time, begun again whenever it is over.
  for (const two of [false, true]) for (let k = 0; k < KEYS.length; k++) {
    if (!game.act && !(await begin(q))) { say(`not offered again after ${KEYS[k - 1]} (${game.prompts.current?.label}, ${G.def?.id ?? 'on foot'})`); break; }
    const a = KEYS[k], b = KEYS[Math.floor(rnd() * KEYS.length)];
    I.set(a, true); if (two) I.set(b, true); s.run(0.12); I.set(a, false); I.set(b, false); s.run(0.12);
    const e = sane(); if (e) { say(`${e} after ${a}`); break; }
  }
  // A menu in the middle, with a key held down.
  if (!game.act) await begin(q);
  for (const k of ['Space', 'KeyW', 'KeyD']) { I.set(k, true); s.run(0.3); I.active = false; I.clear(); s.run(0.5); I.active = true; s.run(0.3); I.set(k, false); s.run(0.1); }
  say(sane());
  // Very long and very short frames.
  for (const dt of [0.1, 0.1, 0.1, 0, 0, 0.001, 0.1]) s.frame(dt);
  say(sane());
  // Thrown out by a teleport, close by and far away.
  if (!game.act) await begin(q);
  const [x, z] = [P.x, P.z];
  await s.go(x + 30, z + 10); say(after('teleport close by', base));
  if (!game.act) await begin(q);
  I.set('Space', true); s.run(0.2);
  await s.go(2067, 655); I.set('Space', false); say(after('teleport far away', [1e4, 1e4, 1e4]));
  // A vehicle in the middle: it comes and works, or a word says why not.
  await begin(q);
  if (game.act) { const n = s.said.length; s.tap('Digit2'); s.run(0.3); if (!(G.riding && !game.act) && s.said.length === n && game.act) say('2 does nothing and says nothing'); }
  if (process.env.SIM_LOG) console.log(`     ${name}: ${title}`);
}
const taken = [...acts.values()].filter((v) => v !== '-').length; // the others are over in a moment, or ask a question
t.ok(process.env.SIM_ONLY ? list.length > 0 : taken >= 14, `there is something to try: ${list.length} things, ${taken} of them take over the player`);
t.ok(!bad.length, `nothing sticks${bad.length ? `:\n     ${bad.join('\n     ')}` : ''}`);
t.done();
