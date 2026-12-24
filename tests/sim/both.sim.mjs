// A second thing is begun while the first one still runs: something in the hands or on the clock, and then a bike, the jetpack, a train, a swim, another game.
// Nobody may ride with a lawn chair in their arms or bat with a hot dog, no clock may run on somewhere else, and a teleport ends all of it.
import { boot, pause, suite } from './boot.mjs';
import { fresh, SCENES, take } from './scenes.mjs';
import { runs } from '../../src/landmarks/jobs/run';
import { BLOWN } from '../../src/landmarks/jobs/dibs';
import * as plan from '../../src/landmarks/wrigley/plan';

const t = suite('both'), s = await boot({ radius: 200, save: { xp: 1e5, door: true, keys: ['beach', 'hamlin', 'walsh'] } }), { game: G, player: P, world: W, store } = s, A = G.avatar, T = G.trains, R = runs(G);
/** Drawn in the hands or held in the arms. What is put away for a while still belongs to the player, but is not in sight. */
const full = () => A.carrying || A.held?.visible;
const HOME = [-1880, -640], some = (l) => (l.length ? `: ${l.slice(0, 8).join('; ')}${l.length > 8 ? ` and ${l.length - 8} more` : ''}` : '');
const home = async () => { await s.go(...HOME); s.run(0.6); };
/** At an open door of a train of line `r` at station `id`. */
const door = async (id, r) => {
  const st = T.stations.find((q) => q.plan.id === id), l = T.lines[r], h = l.halts.findIndex((k) => k.id === id), q = {};
  await fresh(s, ...st.world(...st.plan.door)); for (let i = 0; i < 400 && !G.sites.live.has(`station:${id}:near`); i++) { s.frame(1 / 30); await pause(); }
  s.run(0.2); T.fleet.clock = l.phase + 3 * T.HEADWAY + l.halts[h].from + 3; const [sx, sz] = st.world(0, 0); P.x = sx; P.z = sz; T.fleet.update(0);
  const tr = T.fleet.list.find((k) => k.line === l && k.halt === h); l.car(T.fleet.constructor.carAt(tr, 3), q);
  const c = Math.cos(q.a), n = Math.sin(q.a), x = 3.55, z = 2.35 * tr.side; Object.assign(P, { x: q.x + x * c + z * n, z: q.z - x * n + z * c, y: q.y + 1.12, vx: 0, vy: 0, vz: 0, yaw: q.a - Math.PI / 2 + (Math.PI / 2) * tr.side }); s.run(0.07);
};

/** First things: how to begin them, and whether they are still on. */
const FIRST = {
  chair: { begin: () => take(s, 'Pick up the lawn chair', BLOWN.x, BLOWN.z), on: () => !!A.carrying },
  'hot dog': { begin: () => SCENES.wieners(s), on: () => !!A.held },
  putter: { begin: () => take(s, 'Take a putter', 1246.2, -1537.2, { r: 2 }), on: () => !!A.held },
  rings: { begin: async () => { await take(s, 'Put on the jetpack', 1475.5, 270.6); s.hold(['Space'], 1); }, on: () => G.garage.def?.id === 'jetpack' },
  buoys: { begin: async () => { await take(s, 'Take a boat out', 1294, -2402, { r: 4 }); s.hold(['KeyW'], 1); }, on: () => G.garage.def?.kind === 'water' },
  search: { begin: async () => { await take(s, 'Read the note', -1041, -2706, { r: 4 }); s.run(0.3); }, on: () => !!R.current },
};
/** Second things. Each says what is wrong, if anything. */
const SECOND = {
  bike() { s.tap('Digit1'); s.run(1); },
  jetpack() { s.tap('Digit2'); s.run(0.4); s.hold(['Space'], 1.2); },
  swim() { Object.assign(P, { x: 2350, z: 300, y: -0.8, vx: 0, vy: 0, vz: 0 }); s.run(2); },
  gesture() { G.gesture(0); s.run(1.5); },
  /** A race from the board on the jetty, begun and then driven a little. */
  async race() { const c = G.races.find('oval'); await fresh(s, c.at.x, c.at.z); G.races.open('oval'); G.races.begin('oval', false); for (let i = 0; i < 3000 && G.races.on?.state !== 'run'; i++) { s.frame(1 / 30); if (i % 10 === 0) await pause(); } if (!G.races.on) return 'no race'; s.hold(['KeyW'], 1.5); const v = G.races.on.v; if (Math.hypot(v.x - c.start.x, v.z - c.start.z) < 3) return 'the boat stays on the grid'; },
  menu() { s.input.active = false; s.run(2); s.input.active = true; s.run(0.5); },
  async train() { await door('addison-red', T.lines.findIndex((l) => l.halts.some((h) => h.id === 'addison-red'))); const l = G.prompts.current?.label ?? ''; if (!/^Board/.test(l)) return `no train to board, only "${l}"`; s.tap('KeyE'); s.run(2); return G.act ? null : 'not on the train'; },
};
console.log('     stations', T.stations.map((q) => q.plan.id).join(' ').slice(0, 300));
await home(); const wrong = [], fails = [], left = [];
for (const [one, f] of Object.entries(FIRST)) for (const [two, g] of Object.entries(SECOND)) {
  const name = `${one}, then ${two}`; let step = 'begin';
  try {
    await f.begin(); s.run(0.4); if (!f.on()) { fails.push(`${one} does not begin`); break; }
    step = two; const no = await g(); if (no) { fails.push(`${name}: ${no}`); }
    const v = G.garage.riding ? G.garage.def : null;
    if (v && v.kind !== 'pack' && full()) wrong.push(`${name}: on the ${v.name.toLowerCase()} with something in the hands`);
    if (v && v.kind === 'pack' && G.garage.flying && A.carrying) wrong.push(`${name}: in the air with something in the arms`);
    if (G.act && full()) wrong.push(`${name}: something in the hands meanwhile`);
    if (P.swimming && full()) wrong.push(`${name}: swims with something in the hands`);
    if (G.act && v && !G.act.drives) wrong.push(`${name}: busy and riding`);
    if (G.races.on && R.current) wrong.push(`${name}: two clocks at once`);
    step = 'home'; await home();
    const l = []; if (G.act) l.push('busy'); if (G.races.on) l.push('a race'); if (R.current) l.push(`the clock of ${R.current.name}`); if (A.carrying) l.push('something in the arms'); if (A.held) l.push('something in the hand'); if (G.garage.riding) l.push('on a vehicle'); if (l.length) left.push(`${name}: ${l.join(', ')}`);
  } catch (e) { fails.push(`${name}, ${step}: ${e.message.slice(0, 200)}`); await home(); }
}
// Out of a building by the map, and at once on a bike.
{ const [x, z] = plan.at(39.5, 24); let no = 0; for (let k = 0; k < 6; k++) { await s.put(x, z, 0, 6); s.run(0.3 + k * 0.023); const was = !!G.inside; G.arrive(-364.4, -3120, Math.PI / 2); s.tap('Digit1'); if (!was || !G.garage.riding) no++; G.garage.forget(); }
  t.ok(!no, `whoever comes out of the ballpark by the map gets a bike at once${no ? `, but not ${no} of 6 times` : ''}`); }
// The page can be closed in the middle of a race on a jet ski that was only lent. Whoever comes back must not be refused it and swim.
{ const xp = store.data.xp; store.data.xp = 0; G.races.begin('waves', false); for (let i = 0; i < 3000 && G.races.on?.state !== 'run'; i++) { s.frame(1 / 30); if (i % 10 === 0) await pause(); } s.hold(['KeyW'], 4);
  t.ok(G.garage.def?.id === 'jetski' && !G.unlocked(G.garage.def) && store.data.ride === '', `a borrowed vehicle is not kept in the save (on the ${G.garage.def?.id}, kept "${store.data.ride}")`); store.data.xp = xp; await home(); }
// The tutorial is still open when a game begins: its next step waits, out of the picture, and comes back afterwards.
{ let task; G.hud.setTask = (q) => { task = q; }; G.tutorial.begin(); await take(s, 'Pick up the ball', 224.7, -167.2, { r: 9 }); s.run(0.5); const busy = !!G.act, during = task; s.hold(['KeyE'], 0.3); s.run(0.5);
  t.ok(busy && during === null && !G.act && G.tutorial.running && task?.i === 0, `the tutorial steps aside for a game and goes on after it (${during ? 'still shown' : 'hidden'}, then ${task ? `step ${task.i + 1}` : 'nothing'})`); G.tutorial.stop(false); await home(); }
// Somebody drives a cab onto the ground of a game, gets out and plays: the cab is put away, or they would play through it.
{ const stays = []; for (const id of ['volleyserve', 'bags', 'bat', 'hoops', 'tennis', 'hamlin', 'strikeout', 'crates', 'goat', 'drive', 'tee', 'ninth']) { // one more for every game that learns it, see Garage.makeRoom
    await SCENES[id](s); s.run(1); const [x, z, yaw] = [P.x, P.z, P.yaw]; G.leaveAct(); s.run(0.5); await fresh(s, x + 14, z + 6); G.garage.summon('cab'); s.run(0.3);
    const v = G.garage.current, away = G.garage.forget; if (!v) { stays.push(`${id}: no cab`); continue; } v.place(x - Math.sin(yaw) * 3, W.surface(x, z).y, z - Math.cos(yaw) * 3, 0.3); P.x = v.x; P.z = v.z; s.run(0.2); s.tap('KeyE'); s.run(0.5);
    G.garage.forget = function () { if (!/fresh/.test(new Error().stack)) away.call(this); }; try { await SCENES[id](s); s.run(1); } finally { G.garage.forget = away; } // the scene clears the street itself, but not this time
    if (G.garage.current === v) stays.push(id); s.input.clear(); G.leaveAct(); s.run(0.3); }
  t.ok(!stays.length, `a cab parked on the ground of a game is put away when it begins${some(stays)}`); await home(); }
t.ok(!fails.length, `${Object.keys(FIRST).length} things to carry or to time, each with ${Object.keys(SECOND).length} others${some(fails)}`);
t.ok(!wrong.length, `nothing stays in the hands where hands are needed${some(wrong)}`);
t.ok(!left.length, `a teleport ends all of it${some(left)}`);
t.done();
