// The rest of what one can do in the ballpark: sit down anywhere, order a hot dog, climb into the scoreboard, wave at people. And leave all of it halfway.
// Batting practice has its own suite.
import { boot, pause, suite } from './boot.mjs';
import { dugoutAt } from '../../src/landmarks/wrigley/field';
import { MOST, bench } from '../../src/landmarks/wrigley/game/crowd';
import { LOFT } from '../../src/landmarks/wrigley/game/loft';
import { runs } from '../../src/landmarks/wrigley/game/board';
import { BLOCKS, TOP, boardAt } from '../../src/landmarks/wrigley/outfield';
import { DECK_Y, DUGOUTS, HOME, TIERS, at, fromHome } from '../../src/landmarks/wrigley/plan';
import { rowS, rowY } from '../../src/landmarks/wrigley/seats';

const t = suite('ballpark'), s = await boot(), { game, player: P, store, world: W } = s, label = () => game.prompts.current?.label;
await s.put(...fromHome(4, 3), 0); s.run(0.6);
const G = s.stage.scene.children.find((o) => o.name === 'ballgame').userData, { crowd, counter, lunch } = G;

// Seats: in every tier, on the bleachers, under the scoreboard, in both dugouts. One sees the field, gets up and walks on.
const spots = [];
for (const T of TIERS) for (const [k, i] of [[9.2, 3], [27.3, 6], [43.2, T.rows - 2]]) { const r = Math.min(i, T.rows - 1); spots.push([`${T.id}, row ${r + 1}`, ...at(k, rowS(T, r) + 0.25), rowY(T, r, k)]); }
BLOCKS.forEach((b, n) => { const q = bench(b, 5, 4), l = Math.hypot(HOME.x - q.x, HOME.z - q.z); spots.push([`bleachers ${n + 1}`, q.x + ((HOME.x - q.x) / l) * 0.35, q.z + ((HOME.z - q.z) / l) * 0.35, q.y]); });
{ const deep = (TOP.p0 - TOP.p1) / TOP.rows; spots.push(['under the scoreboard', ...boardAt(7, TOP.p0 - 5 * deep - 0.15), TOP.y0 + 5 * TOP.rise]); }
for (const d of DUGOUTS) spots.push([`dugout of the ${d.side} side`, ...dugoutAt(d, 9, d.depth - 1.2), d.floor]);
const bad = [];
for (const [name, x, z, y] of spots) {
  await s.put(x, z, 0, y + 0.3); s.run(0.4);
  if (label() !== 'Take a seat') { if (!crowd.fans.some((f) => Math.hypot(f.x - x, f.z - z) < 1)) bad.push(`${name}: ${label() ?? 'nothing offered'}`); continue; }
  s.tap('KeyE'); s.run(1);
  const to = [-Math.sin(P.yaw), -Math.cos(P.yaw)], d = Math.hypot(HOME.x - P.x, HOME.z - P.z), facing = d < 30 || (to[0] * (HOME.x - P.x) + to[1] * (HOME.z - P.z)) / d > 0.3 || (to[0] * (-462 - P.x) + to[1] * (-3130 - P.z)) > 0;
  if (game.act?.title !== 'Your seat' || !facing) bad.push(`${name}: sits facing ${(P.yaw * 57.3).toFixed(0)}`);
  s.tap('KeyE'); s.run(0.4);
  const from = [P.x, P.z], floor = W.floor(P.x, P.z, P.y + 0.3).y; P.yaw += Math.PI / 2; s.hold('KeyW', 0.8);
  let went = Math.hypot(P.x - from[0], P.z - from[1]); if (went < 0.8) { P.yaw += Math.PI; s.hold('KeyW', 1.2); went = Math.hypot(P.x - from[0], P.z - from[1]); }
  if (game.act || Math.abs(floor - y) > 0.3 || went < 0.8) bad.push(`${name}: stuck after getting up (${went.toFixed(1)} m)`);
}
t.ok(spots.length > 20 && !bad.length, `${spots.length} seats all over the park${bad.length ? `: ${bad.join('; ')}` : ''}`);
// In third person one looks over the backs of the rows behind, at the player and the field.
{ const low = []; store.data.camera.foot = 'third'; for (const [name, x, z, y] of [spots[1], spots[4], spots[7], spots[13], spots[16]]) { await s.put(x, z, 0, y + 0.3); s.run(0.4); s.tap('KeyE'); s.run(1.5); const c = s.stage.camera.position, d = Math.hypot(c.x - P.x, c.z - P.z); if (!game.act || d < 1 || d > 3 || c.y - P.eyeY < 0.8) low.push(`${name}: ${d.toFixed(1)} m behind, ${(c.y - P.eyeY).toFixed(1)} above`); s.tap('KeyE'); s.run(0.3); }
  for (const [name, x, z, y] of spots.slice(-2)) { await s.put(x, z, 0, y + 0.3); s.run(0.4); s.tap('KeyE'); s.run(1.5); const c = s.stage.camera.position; if (!game.act || Math.hypot(c.x - P.x, c.z - P.z) > 0.05 || game.avatar.root.visible) low.push(name); s.tap('KeyE'); s.run(0.3); if (!game.avatar.root.visible) low.push(`${name}, afterwards`); } // with a wall behind, through one's own eyes
  store.data.camera.foot = 'first'; t.ok(!low.length, `sitting in third person one sees oneself and the field${low.length ? `, not at ${low.join('; ')}` : ''}`); }
const seat = spots[1]; await s.put(seat[1], seat[2], 0, seat[3] + 0.3); s.run(0.4); s.tap('KeyE'); s.run(0.2);
await s.go(-620, -3060); t.ok(!game.act, 'a teleport while sitting down leaves nothing behind');

// The counter: a line each time, XP once. A hot dog goes along and is eaten in a seat.
const order = async (n) => { s.said.length = 0; s.tap('KeyE'); await pause(5); s.run(0.1); s.tap(`Digit${n}`); await pause(5); s.run(0.2); return s.said.join(' '); };
await s.put(counter.at.x, counter.at.z, counter.at.yaw + Math.PI, counter.at.y + 0.3); s.run(0.4); // yaw is that of the seller
const xp0 = store.data.xp, offered = label(), a = await order(1), one = store.data.xp - xp0, held = lunch.dish, b = await order(2), c = await order(1);
t.ok(offered === 'Order something' && /mustard/.test(a) && /Shells/.test(b) && c && c !== a, `the counter has something to say: "${a.replace(/^.*?: /, '').slice(0, 60)}"`);
t.ok(one === 10 && store.data.xp - xp0 === 10, `three orders give ${store.data.xp - xp0} XP`);
s.tap('KeyE'); await pause(5); s.run(0.2); const asked = !game.question.root.hidden; P.yaw = counter.at.yaw; s.hold('KeyW', 1.6); await pause(5); s.run(0.2);
t.ok(asked && game.question.root.hidden && store.data.xp - xp0 === 10, 'one can walk away without ordering');
await s.put(seat[1], seat[2], 0, seat[3] + 0.3); s.run(0.4); s.tap('KeyE'); s.run(9);
t.ok(held === 'mustard' && !lunch.dish, 'the hot dog is eaten in the seat'); s.tap('KeyE'); s.run(0.3);

// The ladder.
const foot = [...boardAt(3.7, -2.3), 0, DECK_Y + 0.3], high = () => P.y - LOFT.floor;
await s.put(...foot); s.run(0.4);
const xp1 = store.data.xp, up = label(); s.tap('KeyE'); s.run(1.6); const half = high(); s.tap('KeyE'); s.run(3);
t.ok(up === 'Climb into the scoreboard' && half < -1 && half > -9 && !game.act && Math.abs(P.y - DECK_Y) < 0.1 && store.data.xp === xp1, 'halfway up the ladder one can turn back');
s.run(0.3); s.tap('KeyE'); s.run(6);
t.ok(Math.abs(high()) < 0.05 && !game.act && store.data.xp === xp1 + 20, `up in the scoreboard, ${store.data.xp - xp1} XP`);
{ let far = 0, top = 0; const x0 = P.x, z0 = P.z; for (let i = 0; i < 12; i++) { P.x = x0; P.z = z0; P.yaw = (i * Math.PI) / 6; s.hold(['KeyW', 'ShiftLeft', 'Space'], 1.4, () => { top = Math.max(top, high()); far = Math.max(far, Math.hypot(P.x - x0, P.z - z0)); }); s.run(0.6); if (Math.abs(high()) > 0.8) far = 99; } P.x = x0; P.z = z0; t.ok(far < 7 && top < 0.75, `floor, walls and ceiling of the room hold (${far.toFixed(1)} m along, ${top.toFixed(2)} m up)`); }
s.run(0.4); s.tap('KeyE'); s.run(5); s.run(0.3); s.tap('KeyE'); s.run(6);
t.ok(Math.abs(high()) < 0.05 && store.data.xp === xp1 + 20, 'down and up again gives nothing more');
s.run(0.3); s.tap('KeyE'); s.run(1); await s.go(-470, -3110);
t.ok(!game.act && P.y < 8, 'a teleport from the ladder ends on the field');

// People in the seats: how many, and what they do.
const count = (time, o = {}) => { Object.assign(s.conditions, { rain: 0, snow: 0, ...o, time: new Date(time) }); return crowd.size; };
const day = count('2026-06-21T20:00:00Z'), eve = count('2026-06-22T04:00:00Z'), night = count('2026-06-22T08:00:00Z'), rain = count('2026-06-21T20:00:00Z', { rain: 0.6 }), snow = count('2026-01-21T20:00:00Z', { snow: 0.6 });
s.settings.life = 2; const many = count('2026-06-21T20:00:00Z'); s.settings.life = 0; const none = count('2026-06-21T20:00:00Z'); s.settings.life = 1;
t.ok(day > 20 && many <= MOST && many <= 40 && eve < day && rain < day / 2 && snow < day / 2 && night === 0 && none === 0, `people: ${day} by day, ${many} when life is busy, ${eve} at 11 pm, ${night} at 3 am, ${rain} in rain, ${snow} in snow`);
{ const at = (time, o = {}) => { Object.assign(s.conditions, { rain: 0, snow: 0, ...o, time: new Date(time) }); s.run(9); return crowd.fans.length; }, noon = '2026-06-21T18:00:00Z', all = at(noon), wet = at(noon, { rain: 0.6 }), dry = at(noon); t.ok(all > 20 && wet < all && dry === all, `they go when it rains and come back when it is over (${all}, ${wet}, ${dry})`); }
{ const sunk = crowd.fans.filter((f) => { const g = W.floor(f.x - Math.sin(f.p.yaw) * f.step, f.z - Math.cos(f.p.yaw) * f.step, f.y + 0.3).y; return Math.abs(g - f.y) > 0.12; }), close = crowd.fans.filter((f, i) => crowd.fans.some((q, j) => j > i && Math.hypot(q.x - f.x, q.z - f.z) < 0.44)); t.ok(crowd.fans.length > 20 && !sunk.length && !close.length, `${crowd.fans.length} of them sit on seats, not in the air (${sunk.length}) and not on each other (${close.length})`); }
let answers = 0; for (let i = 0; i < 10; i++) { crowd.answer('wave', P.x, P.z); s.run(1.3); answers += crowd.fans.some((f) => f.p.mode === 'wave') ? 1 : 0; s.run(4.5); }
t.ok(answers > 1 && crowd.fans.every((f) => f.p.mode === 'sit'), `they answer a wave now and then (${answers} of 10), and sit down again`);

// What the scoreboard makes of the news.
const r = runs('Cubs beat Cardinals 5–3, Sep 27'), l = runs('Cubs lost to White Sox 2–4, Sep 26'), v = runs('Cubs 3, Brewers 2, live'), n = runs('Cubs vs Brewers in 98 days');
t.ok(r.cubs === 5 && r.them === 3 && l.cubs === 2 && l.them === 4 && l.name === 'White Sox' && v.cubs === 3 && v.them === 2 && n === null, 'the scoreboard reads a win, a loss, a game under way, and no game');
t.done();
