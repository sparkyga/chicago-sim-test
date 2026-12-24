// Batting practice at Clemente field and derbies at two fields in the parks: the same game as at Wrigley Field, with its own line, its own people, and the same record.
import { boot, suite } from './boot.mjs';
import { play, swing, until } from './bat.mjs';
import { ahead } from '../../src/landmarks/baseball/plate';
import { FIELDS, diamond } from '../../src/landmarks/fields/plan';

const t = suite('diamonds'), s = await boot({ save: { best: { homer: 333, derby: 1 }, counts: { 'rounds:homer': 3, 'rounds:derby': 1, 'how:bat': 9 } } }), { game, store } = s;
s.conditions.wind = [0, 0];
const ground = (id) => s.stage.scene.children.filter((c) => c.name === 'ground').map((c) => c.userData.ground).find((g) => g.p.id === id);
const come = async (id) => { const p = FIELDS.find((q) => q.id === id), d = diamond(p, s.world); await s.put(...ahead(d, -1.3, 1.4), -d.aim); s.run(0.6); return { p, d, G: ground(id), label: game.prompts.current?.label }; };
const gone = (G) => { const L = [], B = G.batting; if (game.act) L.push('act'); if (B.on) L.push('on'); if (s.stage.zoom) L.push('lens'); if (game.avatar.root.children.some((o) => o.name === 'bat')) L.push('bat'); if (B.group.visible || B.plate.group.visible) L.push('balls'); if (G.net.visible) L.push('screen'); if (G.crew.field.some((f) => f.p.hidden)) L.push('hidden'); return L.join(' '); };
const seed = (B, n) => { let a = n; B.rnd = B.plate.rnd = () => (a = (a * 16807) % 2147483647) / 2147483647; };

// Practice: a baseball field with its own line.
{ const { p, G, label } = await come('clemente'), B = G.batting; seed(B, 11); B.start('practice');
  const r = play(s, B, [{}, { late: 0.02 }, { late: -0.02, dy: 0.035 }, null, { dy: -0.04 }, { late: 0.17 }, { late: 0.01, dy: 0.02 }]);
  t.ok(label === 'Step up to the plate' && B.phase === 'over' && r.marks.length === 10 && r.t.homers >= 2 && store.data.best.homer === Math.max(333, r.score), `${p.name}: ten pitches, ${r.marks.join(' ')}, longest ${r.score} ft`);
  t.ok(B.choices.map((k) => k.label).join() === 'Again,Derby,Leave', `afterwards ${B.choices.map((k) => k.label).join(', ')}`);
  s.run(1); s.tap('KeyE'); t.ok(!gone(G), `E puts everything away ${gone(G)}`); }

// A derby under the lights, with neighbors.
{ const { p, G } = await come('hamlin'), B = G.batting; seed(B, 12); s.tap('KeyE'); const begun = B.round?.mode, sit = G.crowd.fans.length; let up = 0;
  until(s, () => B.phase === 'run', 8); for (let i = 0; i < 40 && B.phase !== 'over'; i++) { if (!swing(s, B, i < 5 ? {} : { late: 0.17 })) break; until(s, () => { up = Math.max(up, G.crowd.fans.filter((f) => f.mode !== 'sit').length); return B.beat < 0.5 || B.phase === 'over'; }, 6); } until(s, () => B.phase === 'over', 15);
  const r = B.round; t.ok(begun === 'derby' && r.outs === 10 && r.t.homers >= 4 && store.data.best.derby === r.t.homers && sit === 8 && up >= 4, `${p.name}: a derby begins at once, ${r.t.homers} home runs, ${up} of ${sit} neighbors get up for one`);
  s.tap('KeyE'); s.run(0.3); t.ok(!gone(G), `E puts everything away ${gone(G)}`);
  const left = []; for (const [n, f] of Object.entries({ title: () => s.run(1), pitch: () => { until(s, () => B.plate.pitch, 9); s.run(0.2); }, ball: () => { swing(s, B, {}); s.run(1); } })) for (const way of ['E', 'map']) { await come('hamlin'); seed(B, 5); B.start('derby'); s.frame(); f(); if (way === 'E') s.tap('KeyE'); else await s.go(-2300, -1700); s.run(0.4); if (gone(G)) left.push(`${n} by ${way} (${gone(G)})`); }
  t.ok(!left.length, `one can leave at any moment${left.length ? `, but not ${left.join(', ')}` : ''}`); }

// One record each, several places.
{ const q = (id) => game.games.list.find((k) => k.id === id); t.ok(q('homer').spots.length === 2 && q('derby').spots.length === 3 && q('sixteen').spots.length === 4 && [...q('homer').spots, ...q('derby').spots, ...q('sixteen').spots].every((k) => Number.isFinite(k.x + k.z + k.look[0])), `on the map: ${['homer', 'derby', 'sixteen'].map((id) => `${q(id).name} at ${q(id).spots.map((k) => k.name).join(', ')}`).join('; ')}`); }
t.done();
