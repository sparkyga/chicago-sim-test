// Faults that players ran into, one check each. Every one of them failed before it was repaired.
import { boot, dice, suite, pause } from './boot.mjs';
import { FRESH, Store } from '../../src/core/save';
import { QUESTS } from '../../src/game/quests';

const t = suite('bugs'), s = await boot({ settings: { life: 0 }, save: { xp: 1e5, door: true, camera: { foot: 'third', ride: 'third' } } }), { game, garage: G, input: I, player: P, world: W, stage, store } = s;
const news = () => s.said.splice(0).join(' | ');

// Out of the door and onto the bike: the camera is still in the lobby, the player is not.
{
  await s.go(-1175, -3317); await s.put(-1161.2, -3317, Math.PI / 2, 9); s.run(0.6); news();
  const lobby = game.rooms.at(stage.camera.position.x, stage.camera.position.y, stage.camera.position.z); s.tap('Digit1');
  t.ok(lobby && G.def?.id === 'bike', `on the sidewalk of the Music Box a bike comes while the camera is still inside (${news() || 'nothing said'})`);
  G.forget(); await s.put(-1147, -3317, Math.PI / 2, 9); s.run(0.6); news(); s.tap('Digit1');
  t.ok(!G.riding && /Not in here/.test(news()), 'in the lobby it does not');
  // From a hall straight to the street: the first key press already counts.
  await s.go(-364.4, -3120); s.run(1); await s.put(-1147, -3317, Math.PI / 2, 9); s.run(0.6); news(); game.arrive(-1175, -3317, 0); s.tap('Digit1');
  t.ok(G.def?.id === 'bike', `right after a jump out of a hall the bike comes too (${news() || 'nothing said'})`); G.forget();
}
await pause();

// With a wall at the back or at the shoulder the camera in third person stays out of the wall, and far enough from it that the picture is not cut open.
{
  const spots = [[-401.976, -1550.043], [-449.984, -1596.902], [-416.227, -1572.139]], C = stage.camera.position, bad = []; let n = 0;
  await s.go(-426, -1578);
  for (const [x, z] of spots) for (let i = 0; i < 16; i++) for (const pitch of [-0.3, 0.2]) {
    game.arrive(x, z, i * 0.3927); Object.assign(P, { x, z, pitch }); s.run(0.4, () => { P.yaw = i * 0.3927; P.pitch = pitch; }, 1 / 30); n++;
    if (W.collision.tight(C.x, C.z, C.y - 0.05, C.y + 0.05, 0.08)) bad.push(`${x.toFixed(0)},${z.toFixed(0)} looking ${i}`);
  }
  t.ok(!bad.length, `beside a wall the camera stays out of it in ${n - bad.length} of ${n} views${bad.length ? ` (${bad.slice(0, 5).join('; ')})` : ''}`);
}

// A thumb that pushes the stick only half way, out on the water: the game said that the wall was too high to climb, and there was no wall.
{
  await s.go(1250, -2500); await s.put(1250, -2500, 1.57); let most = 0; const x = P.x;
  for (const k of [0.3, 0.6, 1]) s.run(3, () => { I.stick = [0, k]; most = Math.max(most, P.against); }); I.stick = [0, 0];
  t.ok(P.swimming && Math.abs(P.x - x) > 4 && most < 0.3, `nothing is in the way of a swimmer in open water (${Math.abs(P.x - x).toFixed(1)} m, held up for ${most.toFixed(1)} s)`);
}

// Somebody who does exactly what the tutorial says, and presses something else once along the way. The bike or the jetpack was gone then, while the line
// went on asking to ride or to rise, and who had found the bike early got nowhere with the step about walking.
{
  const T = game.tutorial, hud = game.hud, keep = { ...store.data }, was = game.menu; let task = null; const stuck = [];
  hud.setTask = (q) => { task = q; }; game.menu = () => { game.mapOpened = true; };
  const DO = [[/Look around/, () => s.run(1, () => { I.dx = 60; }, 1 / 30)], [/^Walk a little/, () => s.hold('KeyW', 5)], [/Get your bike/, () => s.tap('Digit1')], [/Ride it/, () => s.hold('KeyW', 8)], [/jetpack/, () => s.tap('Digit2')], [/rise/, () => s.hold('Space', 5)], [/map/, () => game.menu('map')]];
  const next = () => { DO.find(([q]) => q.test(task.text))[1](); s.run(0.7); };
  for (const [at, what, oops] of [[0, 'the bike first', () => s.tap('Digit1')], [3, 'off the bike', () => s.tap('KeyE')], [3, 'the bike key twice', () => { s.tap('Digit1'); s.run(0.2); s.tap('Digit1'); }], [5, 'the jetpack key again', () => s.tap('Digit2')], [5, 'a jump to Wrigley Field', () => s.go(-459, -3018)]]) {
    G.forget(); I.clear(); await s.put(2067, 655, -2.95); T.begin(); s.run(0.1);
    for (let i = 0; i < 9 && task.i < at; i++) next();
    const there = task?.i === at; await oops(); s.run(0.4); let n = 0; for (; n < 12 && T.running; n++) next();
    if (!there || T.running) stuck.push(`${what}: ${there ? `"${task.text}"` : 'did not get that far'}`); T.running = false; await pause();
  }
  // Who took the bike and rode off before looking around has done three steps, not none.
  G.forget(); I.clear(); await s.put(2067, 655, -2.95); T.begin(); s.run(0.1); s.tap('Digit1'); s.run(0.3); s.hold('KeyW', 9); const before = task.text; DO[0][1](); s.run(0.7);
  t.ok(/Look around/.test(before) && /jetpack/.test(task.text), `what was done early counts: after "${before}" comes "${task.text}"`); T.running = false; await pause();
  game.menu = was; Object.assign(store.data, keep); G.forget(); news();
  t.ok(!stuck.length, `the tutorial always says how to go on${stuck.length ? `; no way on after ${stuck.join(', ')}` : ''}`);
}
await pause();

// Left and right are also the arrow keys, as in every other game. Whoever holds the mouse in the left hand could not milk the cow.
{
  await s.put(1359, 251.4, 0, 6.1); let on = false;
  for (let i = 0; i < 600 && game.prompts.current?.label !== 'Milk the cow'; i++) { s.frame(); await pause(); } // the barn is built part by part
  s.tap('KeyE'); on = game.act?.title === 'Milking';
  let n = 0; for (; n < 24 && on && !/full pail/i.test(news()); n++) { s.tap(n % 2 ? 'ArrowRight' : 'ArrowLeft'); s.run(0.1); }
  t.ok(on && n > 10 && n < 24, `the arrow keys milk the cow (${on ? `${n} pulls` : 'the game did not start'})`); if (game.act) game.leaveAct();
}
await pause();

// Saves with one to four things broken anywhere in them: the journal, the quests, the figure and the garage take what is left.
// A vehicle that this version does not know kept the start card at "Loading map" for ever.
{
  const seed = Math.floor(Math.random() * 1e6), rnd = dice(seed), pick = (l) => l[Math.floor(rnd() * l.length)], bad = new Map(), was = store.data, err = console.error;
  const full = { v: 1, xp: 5200, hoods: ['Lake View'], places: ['wrigley'], quests: { lride: 1766e9 }, best: { hoops: 7, homer: 402, skips: 9 }, look: { ...FRESH.look, hat: 'cap' }, known: ['cab'], keys: ['beach'], door: false, tutorial: true, at: { x: -459, z: -3018, yaw: 0.3 }, pin: { x: 1, z: 2, label: 'here' }, pins: { a: { x: 1, z: 2, label: 'q', color: '#ff0000' } }, last: { 1: { x: 4, z: 5, label: 'z' } }, ride: 'bike', camera: { foot: 'third', ride: 'first' }, far: { foot: 1200.5 }, counts: { animals: 3, 'met:ruth': 2 }, fish: { ...FRESH.fish, landed: 2, kinds: { perch: { n: 2, len: 9, lb: 0.4, at: 1 } }, junk: { boot: 1 }, got: { first: 3 } } };
  const hurt = () => { const q = structuredClone(full), log = []; for (let k = 1 + Math.floor(rnd() * 4); k; k--) { let o = q, path = ''; for (;;) { const n = pick(Object.keys(o)); if (n === undefined) break; path += `.${n}`; if (o[n] && typeof o[n] === 'object' && rnd() < 0.6) { o = o[n]; continue; } if (rnd() < 0.2) delete o[n]; else o[n] = structuredClone(pick([null, 0, -1, 1e99, '', 'x', [], {}, [null], { a: null }, true, [[1]], { x: 'y' }, '<b>'])); break; } log.push(path); } return [q, log.join(' ')]; };
  const known = [{ ride: 'zeppelin' }, { fish: { ...full.fish, kinds: { perch: null } } }, { fish: { ...full.fish, kinds: null } }, { fish: { ...full.fish, kinds: [] } }, { fish: { ...full.fish, got: null } }, { fish: null }, { look: null }, { pins: { a: null } }, { last: { 1: null } }, { best: [] }, { quests: null }];
  const desk = { again() {}, show() {}, close() {} };
  let n = 0, now = '';
  console.error = (...a) => bad.set(a.map((q) => q?.message ?? q).join(' ').slice(0, 160), now);
  for (const until = performance.now() + 2500; n < 150 || performance.now() < until; n++) { // on a busy machine it takes longer
    const [q, what] = known[n] ? [{ ...structuredClone(full), ...known[n] }, JSON.stringify(known[n])] : hurt(); now = what; localStorage.setItem('chicago-sim.save', JSON.stringify(q));
    try {
      store.data = new Store().data;
      game.avatar.dress(store.data.look); game.quests.check(); for (const e of QUESTS) { game.quests.text(e); game.quests.begun(e); }
      for (const p of game.pages.list) { p.count?.(); p.build(desk); }
      for (const e of game.games.list) { const b = game.games.best(e.id); if (b !== undefined) e.say(b); }
      if (n % 5 === 0 || known[n]) { if (store.data.ride) G.summon(store.data.ride); s.run(0.1, null, 1 / 20); G.forget(); }
    } catch (e) { bad.set(e.message, what); }
  }
  console.error = err; store.data = was; localStorage.removeItem('chicago-sim.save');
  t.ok(!bad.size, `${n} damaged saves do no harm (seed ${seed})${bad.size ? `: ${[...bad].slice(0, 4).map(([e, w]) => `${e} from ${w}`).join('; ')}` : ''}`);
}
t.done();
