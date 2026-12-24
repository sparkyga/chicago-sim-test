// Fishing: whoever walks up to the water gets the offer, nobody gets it where they should not, and no key at the
// wrong moment breaks anything or leaves anything behind.
import { boot, dice, pause, suite } from './boot.mjs';
import * as K from '../../src/landmarks/fishing/kinds';

const t = suite('fishing'), s = await boot({ radius: 260, save: { hoods: ['The lakefront', 'Lake Michigan'] } }), { game, player: P, world: W, input } = s;
const F = game.fishing, A = () => F.angler, L = () => s.store.data.fish, rnd = dice(5), label = () => game.prompts.current?.label ?? '';
const release = () => { for (const k of ['Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) input.set(k, false); };

/** Walk straight on until water is one step ahead, stop there and wait. */
async function toWater(x, z, yaw, max = 60) {
  await s.put(x, z, yaw);
  if (W.surface(x, z).water || W.collision.blocked(x, z, P.y + 0.3, P.y + 1.7)) return false;
  input.set('KeyW', true);
  let near = false;
  for (let i = 0; i < max * 10 && !near; i++) { s.run(0.1); if (i % 10 === 0) await pause(); near = P.swimming || W.surface(P.x - Math.sin(yaw) * 1.4, P.z - Math.cos(yaw) * 1.4).water; if (i > 20 && Math.hypot(P.vx, P.vz) < 0.1) break; }
  release();
  s.run(2.4);
  const open = [2.5, 3, 3.5, 4, 4.5, 5].every((d) => { const x = P.x - Math.sin(yaw) * d, z = P.z - Math.cos(yaw) * d; return W.surface(x, z).water && W.floor(x, z, P.y + 0.5).kind === 'water'; }); // a gap between two docks does not count
  return near && !P.swimming && open;
}

// --------------------------------------------------------------- where one can fish --
const E = -Math.PI / 2, OUT = -2.75; // straight at the lake from the top of a groyne
for (const [name, want, yaw, x0, z0, x1, z1] of [
  ['North Avenue Beach', 'lake', E, 1800, 60, 1880, 620], ['the lakefront north of Fullerton', 'lake', E, 1560, -900, 1700, -640], ['Oak Street Beach', 'lake', E, 2100, 1500, 2160, 2000],
  ['the South Lagoon', 'lagoon', E, 1600, -40, 1650, 260], ['Diversey Harbor', 'harbor', E, 1262, -1120, 1274, -930], ['South Pond', 'pond', E, 1385, 290, 1398, 350], ['North Pond', 'pond', -E, 1165, -860, 1235, -720],
]) {
  let walks = 0, offers = 0, right = 0;
  const missed = [];
  for (let i = 0; i < 40 && walks < 7; i++) {
    const a = yaw + (rnd() - 0.5) * 0.9;
    if (!(await toWater(x0 + (x1 - x0) * rnd(), z0 + (z1 - z0) * rnd(), a))) continue;
    walks++;
    if (label() !== 'Fish here') { missed.push(`${P.x.toFixed(0)}, ${P.z.toFixed(0)} facing ${a.toFixed(2)}: ${label() || 'nothing'}`); continue; }
    offers++;
    s.tap('KeyE'); s.run(0.3);
    if (F.water === want && game.act.note.includes(want) && F.span) right++; else missed.push(`${P.x.toFixed(0)}, ${P.z.toFixed(0)} is ${F.water}, says ${game.act.note}`);
    if (A()) s.tap('KeyE');
  }
  t.ok(walks > 5 && offers >= walks - 1 && right === offers, `${name}: ${offers} of ${walks} walks to the water end with an offer, all of them ${want}${missed.length ? ` (${missed.join('; ')})` : ''}`);
}
{
  const wrong = [];
  for (const [x, z] of [[1330, -62], [1294, -152], [1318, -492], [1226, -307], [-1700, 1047], [-462, -3128]]) { await s.put(x, z, 0); for (let i = 0; i < 8; i++) { P.yaw = i * 0.785; s.run(1.3); if (/Fish/.test(label())) { wrong.push(`${x}, ${z}`); break; } } }
  t.ok(!wrong.length, `no fishing in the zoo, at the lily pool, at a fountain or in a street${wrong.length ? `: ${wrong.join('; ')}` : ''}`);
}

// ----------------------------------------------------------------- a clumsy newcomer --
const until = (f, m = 30) => { for (let i = 0; i < m * 60 && !f(); i++) s.frame(); }, word = () => F.gauge.word.textContent;
await s.put(1893.9, 214.5, OUT); L().got = {}; L().casts = L().landed = 0; game.tutorial.begin(); s.run(3);
const lesson = label(); s.tap('Backspace'); s.run(2.6);
t.ok(lesson === '' && label() === 'Fish here', 'no offer in the middle of the tutorial, but right after it');
s.tap('KeyE'); s.run(0.5); P.yaw += Math.PI; s.run(0.4); s.tap('Space'); s.run(0.2);
t.ok(A().phase === 'ready' && word() === 'Face the water', 'with the back to the water there is no cast, but a word');
P.yaw -= Math.PI; s.run(0.4); s.tap('Space'); s.run(2); for (let i = 0; i < 9; i++) { s.tap('Space'); s.run(0.25); }
t.ok(['wait', 'fight', 'back', 'ready'].includes(A().phase) && L().casts >= 1, `a tap casts ${A().dist.toFixed(0)} m, and hammering the key does no harm`);
s.said.length = 0; for (const k of ['Digit1', 'KeyT', 'KeyT', 'KeyH', 'KeyF', 'KeyR', 'KeyN', 'KeyN', 'KeyP', 'KeyP']) { s.tap(k); s.run(0.3); }
t.ok(game.act?.title === 'Fishing' && !s.garage.current && s.said.some((q) => /Pack up the rod/.test(q)), 'other keys do not take the rod away, and no bike lands on it');
if (A().phase === 'wait') { input.set('KeyW', true); s.run(1.4); release(); } else s.tap('KeyE');
t.ok(!A() && !game.act, 'walking on ends it');

// ------------------------------------------------------------------ out on the water --
{
  const G = s.garage, bad = [], xp = s.store.data.xp; let beside = 0;
  s.store.data.xp = 20000;
  for (const [id, x, z, yaw, want] of [['boat', 1900, -100, E, 'lake'], ['boat', 1330, -1180, 2.4, 'harbor'], ['swan', 1440, 330, 0, 'pond'], ['hover', 1900, -100, E, '']]) {
    await s.put(x, z, yaw); s.run(0.5); G.summon(id); s.run(0.6);
    if (!G.riding) { bad.push(`no ${id}`); continue; }
    s.hold('KeyW', 2.5); const moving = label(); input.set('KeyS', true); until(() => Math.hypot(G.current.vx, G.current.vz) < 0.3, 6); release(); s.run(3);
    const v = G.current, at = label(); if (/Fish/.test(moving) || /Fish/.test(at) !== !!want) bad.push(`${id}: ${moving || 'nothing'} under way, ${at || 'nothing'} at rest`);
    if (want) {
      s.tap('KeyC'); s.run(1); const x0 = P.x, z0 = P.z; if (id === 'swan') beside = Math.abs(Math.atan2(Math.sin(P.yaw - v.yaw), Math.cos(P.yaw - v.yaw)));
      s.hold('Space', 0.8); until(() => A()?.phase === 'wait', 5); if (A()?.phase !== 'wait' || F.water !== want) bad.push(`${id}: ${A()?.phase} in the ${F.water}`);
      s.tap('KeyE'); s.run(0.4); if (A() || !G.riding || G.current !== v || Math.hypot(P.x - x0, P.z - z0) > 1) bad.push(`${id}: not aboard afterwards`);
    }
    s.run(0.5); s.tap('KeyE'); s.run(0.5);
  }
  s.store.data.xp = xp;
  t.ok(!bad.length && beside > 0.4, `from a boat at rest, not under way, and still aboard afterwards; in a swan boat past the neck of the swan (${(beside * 57.3).toFixed(0)} degrees)${bad.length ? `, but ${bad.join('; ')}` : ''}`);
}

// ----------------------------------------------------------- leaving at every moment --
{
  const bad = [], paid = [], kids = () => [...s.stage.scene.children, ...game.avatar.root.children];
  const plan = (id, at) => { const q = K.kind(id), a = A(); a.o.rnd = dice(5); a.plan = { what: { kind: q, junk: null, len: q.len[1], lb: q.lb }, at: a.t + at, nibbles: [], window: 1.2, again: false }; };
  const bring = { ready() {}, load() { input.set('Space', true); s.run(0.5); }, fly() { this.load(); input.set('Space', false); until(() => A().phase === 'fly', 2); }, wait() { this.fly(); until(() => A().phase === 'wait', 5); s.run(0.4); },
    fight() { this.wait(); plan('perch', 0.4); until(() => A().biting, 3); s.run(0.2); input.set('Space', true); until(() => A().phase === 'fight', 1); }, land() { this.fight(); A().fish.energy = 0; A().fish.slips = 1e9; until(() => { input.set('Space', A().tension < A().limit * 0.6); return A().phase === 'land'; }, 60); s.run(0.4); }, back() { this.wait(); plan('perch', 0.2); until(() => A().phase === 'back', 6); } };
  F.shoal.who = () => null;
  for (const [phase, way] of Object.keys(bring).flatMap((q) => [[q, 'E'], [q, 'teleport']])) {
    await s.put(1893.9, 214.5, OUT); s.run(2.7); const had = new Set(kids()); s.tap('KeyE'); s.run(0.4);
    if (!A()) { bad.push(`no rod before ${phase}`); continue; }
    bring[phase](); if (A().phase !== phase) bad.push(`${A().phase} instead of ${phase}`);
    release(); const xp = s.store.data.xp, mine = kids().filter((c) => !had.has(c)); // the rod, and everything in the water
    if (way === 'E') { s.tap('KeyE'); s.run(0.3); } else await s.go(1850, 420);
    const left = kids().filter((c) => mine.includes(c)).length;
    if (A() || game.act || !F.gauge.root.hidden || mine.length < 2 || left) bad.push(`${phase}, ${way}: ${left} of ${mine.length} things left`);
    if (phase === 'land') paid.push(s.store.data.xp - xp);
  }
  t.ok(!bad.length && paid.length === 2 && paid.every((q) => q >= 5), `E and a teleport end it in all seven phases, and a fish in the hands is paid (${paid.join(', ')} XP)${bad.length ? `, but ${bad.join('; ')}` : ''}`);
}

// ----------------------------------------------------------- a big one along the shore --
{
  const bad = [], went = [], had = [L().rod, L().got.five]; L().got.five = 1; L().rod = 'spin'; // the cane has no line to give, a chinook is gone after 5 s
  for (const [x, z, yaw] of [[1893.9, 214.5, OUT], [1279.6, -1060, -1.18], [1652.8, 117.8, -1.18], [1578.6, -1108, -1.4], [1411, 330, -0.39], [2441, 578, -2.36]]) for (const to of [1, -1]) {
    await s.put(x, z, yaw); s.run(2.7); s.tap('KeyE'); s.run(1.5); if (label() === 'Fish the derby' || F.derby) { if (A()) s.tap('KeyE'); s.run(0.3); continue; }
    if (!A()) { bad.push(`no rod at ${x}, ${z}`); continue; }
    input.set('Space', true); s.run(0.9); input.set('Space', false); until(() => A().phase === 'wait', 5); const q = K.kind('chinook'), a = A(); a.o.rnd = dice(8); a.plan = { what: { kind: q, junk: null, len: 34, lb: 15 }, at: a.t + 0.3, nibbles: [], window: 2, again: false }; until(() => a.biting, 3); s.run(0.15); input.set('Space', true); until(() => a.phase === 'fight', 1); a.fish.slips = 1e9;
    const x0 = P.x, z0 = P.z; let wet = 0;
    for (let i = 0; i < 12 * 60 && A()?.fish; i++) { const f = a.fish; f.dir = to; f.turn = 9; f.energy = 1; a.slack = a.strain = 0; a.limit = 1; input.set('Space', a.tension < 0.8 && f.move.name !== 'jump'); s.frame(); const g2 = W.floor(P.x, P.z, P.y + 0.4); if (g2.kind === 'water' || P.swimming || Math.abs(g2.y - P.y) > 0.1 || W.collision.blocked(P.x, P.z, P.y + 0.3, P.y + 1.6)) wet++; }
    release(); went.push(Math.hypot(P.x - x0, P.z - z0)); if (wet) bad.push(`${wet} frames in the water or inside something at ${x}, ${z}`); s.tap('KeyE'); s.run(0.3); await pause();
  }
  L().rod = had[0]; if (had[1]) L().got.five = had[1]; else delete L().got.five;
  t.ok(!bad.length && went.length === 10 && [0, 2, 4, 6].every((i) => Math.max(went[i], went[i + 1]) > 2) && Math.max(...went) < 9.5, `a chinook leads one along the shore, up to ${Math.max(...went).toFixed(1)} m where the water is wide enough, and never off it (${went.map((d) => d.toFixed(1)).join(', ')})${bad.length ? `, but ${bad.slice(0, 4).join('; ')}` : ''}`);
}

// ------------------------------------------------------------- a cat on the keyboard --
const keys = ['Space', 'Space', 'Space', 'KeyE', 'KeyV', 'KeyC', 'KeyA', 'KeyD', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'Digit1', 'Digit2', 'Digit3', 'KeyT', 'KeyX', 'KeyR', 'KeyN', 'KeyF', 'KeyH', 'KeyZ', 'ShiftLeft', 'Backspace'];
await s.put(1153.7, -775.6, 1.4); s.run(1); await s.put(1893.9, 214.5, OUT); s.run(1); // the way it ends below
/** What stands about in the world and hangs on the player. Landmarks do not count: they come and go with the distance. */
const things = () => { const marks = new Set([...game.sites.live.values()].map((b) => b.root)); return [s.stage.scene.children.filter((c) => !marks.has(c)).length, game.avatar.root.children.length].join(); };
const before = things(), casts = L().casts, odd = new Set();
let times = 0;
for (let i = 0; i < 24; i++) {
  const [x, z, yaw] = [[1893.9, 214.5, OUT], [1279.6, -1060, -1.18], [1411, 330, -0.39], [1652.8, 117.8, -1.4], [-560, 1010.9, 0], [1153.7, -775.6, 1.4]][i % 6], down = new Set();
  P.autoRun = false; await s.put(x, z, yaw); s.run(2.7);
  if (label() === 'Fish here') { s.tap('KeyE'); times++; } else odd.add(`${label() || 'nothing'} instead of fishing at ${x}, ${z}`);
  for (let q = 0; q < 220; q++) {
    const k = keys[Math.floor(rnd() * keys.length)];
    if (down.delete(k)) input.set(k, false); else if (down.size < 3) { input.set(k, true); down.add(k); }
    P.yaw += (rnd() - 0.5) * 0.25; s.run(0.12, null, rnd() < 0.1 ? 0.1 : 1 / 60); if (q % 9 === 0) await pause();
    if (!!A() !== (game.act?.title === 'Fishing')) odd.add('rod and activity disagree');
    if (![P.x, P.y, P.z, P.yaw, s.stage.camera.position.x, s.stage.camera.position.y].every(Number.isFinite)) odd.add('not a number');
    if (A() && !(A().dist >= 0 && A().dist < 47)) odd.add(`a fish ${A().dist} m away`);
  }
  for (const k of down) input.set(k, false);
  game.wheel.close();
}
await s.put(1893.9, 214.5, OUT); s.run(1);
t.ok(times === 24 && L().casts > casts && !odd.size && things() === before && !A(), `ten minutes of random keys at six shores: ${times} times fishing, ${L().casts - casts} casts, nothing left lying about${odd.size ? `, but ${[...odd].join(', ')}` : ''}`);
t.done();
