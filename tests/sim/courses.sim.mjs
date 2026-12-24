// Every boat course: a bot drives it from end to end without a miss and as fast as the medals ask for. Start places, gates, water, medals, the runs that ship.
import { readFileSync } from 'node:fs';
import { boot, suite } from './boot.mjs';
import { Pilot, race } from './pilot.mjs';
import { layout, stamp } from '../../src/game/race';
import { Replay } from '../../src/game/race/ghost';
import { byId, Vehicle } from '../../src/game/vehicles';

const t = suite('courses'), s = await boot({ settings: { life: 0, raceAgainst: 'gold' }, save: { xp: 0 } }), { game: g, world: W } = s, R = g.races, lines = JSON.parse(readFileSync('tests/sim/lines.json', 'utf8')), all = R.list.filter((c) => c.kind === 'water');
for (let i = 0; i < 200 && !Object.keys(R.gold).length; i++) await new Promise((r) => setTimeout(r, 5));

// ---- on paper
t.ok(all.length >= 11 && new Set(all.map((c) => c.id)).size === all.length && new Set(all.map((c) => c.name)).size === all.length, `${all.length} courses, each with a name of its own`);
const bad = (f) => all.filter(f).map((c) => c.id), none = (l, text) => t.ok(!l.length, `${text}${l.length ? `: not ${l.join(', ')}` : ''}`);
none(bad((c) => !(c.medals[0] > c.medals[1] && c.medals[1] > c.medals[2] && c.medals[2] > c.medals[3])), 'bronze, silver, gold and the fourth ask for more each time');
none(bad((c) => c.line.length > 150 || /!!|[“”]/.test(c.line)), 'one sentence or two on every card');
none(bad((c) => c.after && !R.find(c.after)), 'whatever a course waits for exists');
none(bad((c) => [c.start, ...c.gates].some((p) => { for (let a = 0; a < 6.3; a += 0.5) if (!W.inPlay(p.x + Math.cos(a) * 60, p.z + Math.sin(a) * 60)) return true; return false; })), 'no gate is closer than 60 m to the edge of the map');

// ---- the shipped runs
none(bad((c) => !R.gold[c.id]), 'every course has a fast run to race against');
none(bad((c) => { const q = R.gold[c.id]; return !q || q.t > c.medals[3] + 0.005 || q.t < c.medals[3] * 0.96 || q.ride !== c.rides[0] || q.s.length !== c.gates.length * (c.laps ?? 1); }), 'and it wins the fourth medal, with little to spare');
none(bad((c) => { const q = R.gold[c.id], p = q && new Replay(q), a = p && { ...p.at(0) }, b = p && { ...p.at(q.t) }, e = layout(c).at(-1); return !q || Math.hypot(a.x - c.start.x, a.z - c.start.z) > 0.5 || Math.hypot(b.x - e.x, b.z - e.z) > 16; }), 'from the grid to the arch');
{ const c = all[0], b = `race:${c.id}`; delete s.store.data.best[b]; const p = [R.pace(c.id)]; for (const m of [0, 1, 2]) { s.store.data.best[b] = c.medals[m] - 0.01; p.push(R.pace(c.id)); } delete s.store.data.best[b]; t.ok(p.join() === [...c.medals.slice(0, 3), R.gold[c.id].t].join(), `the pace boat goes for the next medal: ${p.map(stamp).join(', ')}`); }

// ---- the places where one starts, in summer and in winter, when no boats are moored
const wrong = [], blocked = [];
for (const time of ['2026-07-04T14:00:00-05:00', '2026-01-20T14:00:00-06:00']) {
  s.conditions.time = new Date(time);
  for (const c of all) {
    if (!c.after) {
      await s.go(c.at.x, c.at.z, { face: c.at.look }); s.run(0.4);
      const P = g.player, said = g.prompts.current?.label;
      if (Math.hypot(P.x - c.at.x, P.z - c.at.z) > 1.5 || P.swimming || said !== `Race: ${c.name}`) wrong.push(`${c.id} (${Math.hypot(P.x - c.at.x, P.z - c.at.z).toFixed(1)} m off, offers ${said ?? 'nothing'})`);
    }
    await s.put(c.start.x, c.start.z); s.run(0.1);
    const v = new Vehicle(byId(c.rides[0]), W); if (v.fits(c.start.x, c.start.z, c.start.yaw) === null) blocked.push(`${c.id} in month ${new Date(time).getMonth() + 1}`); v.dispose();
  }
}
t.ok(!wrong.length, `"Go there" ends on dry ground in front of every board${wrong.length ? `: ${wrong.join(', ')}` : ''}`);
t.ok(!blocked.length, `every grid is open water, summer and winter${blocked.length ? `: not ${blocked.join(', ')}` : ''}`);

// ---- driven, with the moored boats of July in the harbor. The first way round has to bring gold, since gold opens the other.
s.conditions.time = new Date('2026-07-04T14:00:00-05:00');
for (const c of all) {
  const no = R.locked(c.id), r = await race(s, c.id, new Pilot(c, lines[c.id]), { most: c.medals[2] + 20 }), q = R.gold[c.id];
  t.ok(!no && r && !r.misses && r.medal >= 3 && Math.abs(r.time - (q?.t ?? 0)) < 0.35, `${c.name}: ${r ? `${stamp(r.time)}, ${r.misses} missed, medal ${r.medal}, the shipped run took ${q ? stamp(q.t) : '-'}` : `stuck at gate ${R.on?.next}`}${no ? `, and it was locked: ${no}` : ''}`);
  if (R.on) R.on.stop(); g.garage.forget();
}
t.ok(!g.stage.scene.children.some((o) => o.name === 'race') && !g.act, 'nothing is left behind');
t.done();
