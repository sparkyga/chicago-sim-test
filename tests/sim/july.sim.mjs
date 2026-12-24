// One car length of July: how it is found, the whole evening in snow, again, and the other way round in summer. Breaking it off is in july-away.
import { boot, pause, suite } from './boot.mjs';
import { live } from '../../src/landmarks/july';
import { AGAIN } from '../../src/landmarks/july/evening';
import { R, SPACES, T } from '../../src/landmarks/july/plan';
import { FIRST } from '../../src/landmarks/july/small';
import { SPOT } from '../../src/landmarks/jobs/dibs';
import { BARS, CLOSED } from '../../src/landmarks/street/closed';
import { QUESTS } from '../../src/game/quests';
import { C } from '../../src/world/classes';

const t = suite('july'), WINTER = '2026-01-17T13:00:00-06:00', SUMMER = '2026-07-17T13:00:00-05:00';
const s = await boot({ radius: 160, time: WINTER, save: { tutorial: true, xp: 1e5 } }), { game: G, player: P, world: W, stage, store } = s, scene = stage.scene;
Object.assign(s.conditions, { snowCover: 0.9, cloud: 0.5 });
const label = () => G.prompts.current?.label ?? '', find = (n) => { let o = null; scene.traverse((q) => { if (q.name === n) o = q; }); return o; }, street = () => s.put(SPOT.x, -2707.2), some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}` : '');
const kids = () => scene.children.map((o) => o.name || o.type).filter((n) => /^july/.test(n) && n !== 'july-spaces').sort().join(' ');

await street(); s.run(1.5);
t.ok(!QUESTS.some((q) => q.id === 'july') && !find('july-square') && G.patch.r === 0 && !/Sit down/.test(label()), 'before the chair is back there is no quest, no grass and nothing to sit on');
{ // The spaces: saved by their things in winter, never by a car.
  const l = [], m = find('july-spaces'); let n = 0; for (const q of [{ id: 'dibs', ...SPOT }, ...SPACES]) for (let x = -1.7; x <= 1.7; x += 0.17) for (const z of [-0.6, 0, 0.6]) { n++; const y = W.surface(q.x + x, q.z + z).y; if (W.collision.blocked(q.x + x, q.z + z, y + 0.95, y + 1.25)) { l.push(q.id); break; } }
  t.ok(m && !l.length, `eight spaces without a car in them, ${n} spots tried${some([...new Set(l)])}`);
  t.ok(SPACES.every((q) => !W.surface(...q.porch).water && [C.LAWN, C.GRASS].includes(W.surface(...q.porch).cls)), 'in summer their things stand on lawns');
}
store.data.quests.dibs = 1; s.run(1);
{ const q = QUESTS.find((e) => e.id === 'july'); t.ok(q && q.xp === 300 && !store.data.quests.july, 'an old save with "Dibs" done has the quest at once'); t.ok(G.quests.text(q).includes('green under that chair'), 'and the journal says where'); }
t.ok(find('july-square') && Math.abs(G.patch.r - R.still) < 1e-6 && G.patch.on === 'summer', 'a square of July lies under the chair'); t.ok(label() === 'Sit down', `from the street one can sit down (${label()})`);
await s.put(SPOT.x + 90, SPOT.z + 4); s.run(1.2); t.ok(!find('july-square') && G.patch.r === 0, 'ninety metres away there is nothing left of it');
await street(); s.run(1);

/** Sit through it. `each` runs every quarter of a second with the time of the show, `pick` answers questions. */
async function sit(each = () => {}, pick = ['Digit1', 'Digit1']) {
  await street(); s.run(0.5); s.tap('KeyE'); const e = live.evening, a = G.act; let asked = 0; if (!e || !a) return null;
  for (let i = 0; i < 900 && G.act === a; i++) { s.run(0.25, null, 1 / 24); if (G.asking && asked < pick.length) { s.tap(pick[asked++]); await pause(); await pause(); } each(e, e.t); if (i % 20 === 0) await pause(); }
  return { e, asked };
}

// ------------------------------------------------------------ the whole evening --
{
  const from = s.said.length, early = [], miss = [], many = [], far = []; let hush = 0, wide = 0, stares = 0, calls = 0, hour = null, food = 0, shut = false;
  const r = await sit((e, u) => {
    const n = e.cast.all.filter((q) => !q.p.hidden).length; if (u < 6.5 && n) early.push(u); if (u > 17 && u < T.back && n !== 12) miss.push(`${n} at ${u.toFixed(0)}`); many.push(n); wide = Math.max(wide, G.patch.r); if (G.ambience.hush === 1) hush += 0.25;
    if (G.ambience.hush === 1) stares = Math.max(stares, e.cast.all.filter((q) => q.p.look).length); if (u > 20 && u < 21) hour = stage.conditions.time; if (e.mine.what) food += 0.25; if (CLOSED.box) shut = true;
    for (const q of e.cast.all) if (q.up < 0 && !q.p.hidden && Math.hypot(q.p.x - q.role.at[0], q.p.z - q.role.at[1]) > 0.01) far.push(q.w); calls = Math.max(calls, scene.children.filter((o) => /^july/.test(o.name)).length);
  });
  const said = s.said.slice(from).filter((l) => l.startsWith('Eddie')).map((l) => l.slice(7)), all = s.said.slice(from);
  t.ok(r?.asked === 2 && G.act === null, 'two questions, and it ends by itself');
  t.ok(said.length === 9 && said[0].startsWith('You are the one') && said[6] === 'On the burger.' && said[7] === 'It does that.' && said[8].startsWith('January'), `Eddie says nine things in their order (${said.length})`);
  t.ok(!early.length && !miss.length, `twelve neighbors, from when the ring has passed them until it comes back${some(miss)}`); t.ok(!far.length, `nobody leaves their seat before it is time${some([...new Set(far)])}`);
  t.ok(wide > 59 && wide < 61, `July reaches ${wide.toFixed(0)} m`); t.ok(hush >= 2.5 && hush <= 4 && stares === 11, `ketchup: ${hush} s of silence and ${stares} faces, one is asleep`);
  t.ok(hour && Math.abs(hour.getUTCHours() - 5 + 24 - 19.8 + hour.getUTCMinutes() / 60) % 24 < 0.6 && hour.getUTCMonth() === 6, `it is an evening in July (${hour?.toISOString()})`);
  t.ok(food > 15, `something to eat for ${food} s`); t.ok(shut && !CLOSED.box, 'no car comes through, and afterwards the street is open'); t.ok(String(r.e.seen) === String(FIRST), `the first time these happen: ${r.e.seen}`);
  t.ok(all.some((l) => /^It is \d+ degrees\. It will keep\.$/.test(l)), 'the notice has a temperature'); t.ok(store.data.quests.july && store.data.counts.july === 1, 'the quest is done');
  s.run(0.5); t.ok(r.e.mine.what === 'popsicle' && G.avatar.carrying, 'one stands there with a popsicle'); t.ok(live.steps.on, 'and every step is one of July');
  const at = [P.x, P.z]; s.hold(['KeyW'], 2.5); t.ok(Math.hypot(P.x - at[0], P.z - at[1]) > 2, 'one can walk'); s.run(131, null, 1 / 12); t.ok(!live.steps.on && !G.avatar.carrying && !find('july-steps'), 'two minutes later both are gone');
  await street(); s.run(1); t.ok(G.spell.on === null && Math.abs(G.patch.r - R.still) < 1e-6 && kids() === 'july-square', `nothing is left but the square (${kids()})`); t.ok(!BARS.length, 'no bar across the street');
}
// ---------------------------------------------------------------- no answer --
{
  store.data.counts.july = 0; await street(); s.run(0.4); s.tap('KeyE'); const e = live.evening; let open = 0; for (let i = 0; i < 180 && e.t < 57; i++) { s.run(0.5, null, 1 / 16); if (G.asking) open += 0.5; await pause(); }
  t.ok(open > 26 && open < 30 && !G.asking && e.t >= 57 && e.mine.what === 'burger', `whoever says nothing gets a burger, and no question stays on the screen (asked for ${open} s, ${e.mine.what})`);
  s.tap('KeyE'); s.run(5, null, 1 / 16); await street(); s.run(0.4); s.tap('KeyE'); const f = live.evening; f.act.cues.skip(46.5); for (let i = 0; i < 20 && !G.asking; i++) { s.run(0.2); await pause(); } const was = !!G.asking; G.leaveAct(); s.run(5, null, 1 / 16); t.ok(was && !G.asking && !G.act, 'nor when somebody leaves in the middle of one');
}
// ------------------------------------------------------------------- again --
{
  const heard = new Set(), odd = []; const lines = [];
  for (let i = 0; i < 7; i++) { store.data.counts.july = i + 1; const n = s.said.length; await street(); s.run(0.4); s.tap('KeyE'); const e = live.evening; s.run(27, null, 1 / 16); const l = s.said.slice(n).filter((q) => q.startsWith('Eddie')); lines.push(l[0]?.slice(7)); if (G.asking) odd.push('a question'); if (!e.mine.what) odd.push(`nothing to eat, visit ${i + 2}`); heard.add(l[0]); s.tap('KeyE'); s.run(5, null, 1 / 16); if (live.evening && !live.evening.over) odd.push('it goes on'); }
  t.ok(heard.size === 6 && String(lines.slice(0, 6)) === String(AGAIN) && !odd.length, `six other lines, then the first again${some(odd)}`);
}
// -------------------------------------------------------------- in summer --
{
  Object.assign(s.conditions, { time: new Date(SUMMER), snowCover: 0, cloud: 0.1 }); delete store.data.quests.july; store.data.counts.july = 0; s.run(2); await street(); s.run(1);
  t.ok(G.patch.on === 'winter' && label() === 'Sit down', 'in July a square of January lies there'); const n = s.said.length; let ice = false, coats = false, sled = false;
  const r = await sit((e, u) => { if (u > 30 && u < 31) { ice = e.things.shows('fountain') && !e.things.shows('sprinkler'); coats = e.cast.all.every((q) => q.p.folk.wear & 8); } if (e.things.shows('sled')) sled = true; }, ['Digit2', 'Digit1']);
  const l = s.said.slice(n); t.ok(ice && coats && sled, `the sprinkler is ice, everybody wears a coat, and there is a sled (${ice}, ${coats}, ${sled})`); t.ok(l.some((q) => q.includes('In July I miss it')) && l.some((q) => q.includes('July wants the spot back')) && !l.some((q) => q.includes('On the burger')), 'Eddie has other words for it, and none for ketchup on a hot dog'); t.ok(l.some((q) => /^It is \d+ degrees\. Drink faster\.$/.test(q)), 'and the slush does not keep'); t.ok(r.e.mine.what === 'slush' && store.data.quests.july, 'the quest can be done in summer too');
}
t.done();
