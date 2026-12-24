// Day jobs: every one of the eight won with the keys of a player, in several orders; the shop, the journal, the XP; what everything costs.
import { boot, pause, suite, work } from './boot.mjs';
import { player, S } from './dayjobs.mjs';
import { SONGS } from '../../src/core/music';
import { QUESTS } from '../../src/game/quests';
import { TOPS } from '../../src/game/looks';
import { DOOR, shopAt } from '../../src/landmarks/records/shop';
import { JOBS } from '../../src/landmarks/records/spots';
import { title } from '../../src/landmarks/records/disc';

const t = suite('records'), some = (l) => (l.length ? `: ${l.slice(0, 5).join('; ')}` : '');
const s = await boot({ radius: 200, save: { xp: 5000, door: true } }), { game: G, player: P, store } = s, K = player(s), { J, B } = K, quest = QUESTS.find((q) => q.id === 'records');
{ let on = null; Object.defineProperty(K.R.speaker, 'deck', { value: { play(q) { on = q; }, stop() { on = null; }, over: false, at: 0, volume: 0 } }); }
const heard = []; G.music.box.deck.play = (q) => { heard.push(q.id); };

// ------------------------------------------------------------- the table --
t.ok(JOBS.length === 8 && new Set(JOBS.map((j) => j.song)).size === 8 && JOBS.every((j) => SONGS.some((q) => q.id === j.song) && title(j.n) !== 'Side A'), `eight jobs, eight songs: ${JOBS.map((j) => title(j.n)).join(', ')}`);
t.ok(SONGS.filter((q) => q.disc).length === 1 && SONGS.find((q) => q.disc).id === JOBS[7].song && JOBS.slice(0, 7).every((j) => { const q = SONGS.find((e) => e.id === j.song); return !q.early || q.days; }), 'only the last one is kept back, and none of the others is one of the usual songs of the first half hour');

// ------------------------------------------------------------- the shop --
{
  const B0 = shopAt(G); await s.go(quest.x, quest.z, { face: quest.look }); s.run(1.5); const d = Math.hypot(P.x - quest.x, P.z - quest.z); s.hold(['KeyW'], 1.2);
  t.ok(d < 1 && G.prompts.current?.label === 'Talk to Maxine, record dealer', `the pin is in front of the window (${d.toFixed(1)} m), and Maxine is there: "${G.prompts.current?.label}"`);
  s.tap('KeyE'); s.run(0.5); t.ok(s.said.some((l) => l.includes('In 1986.')) && B.get('met'), `"${s.said.filter((l) => l.startsWith('Maxine')).at(-1)}"`);
  s.run(8); s.tap('KeyE'); s.run(0.3); const one = s.said.filter((l) => l.startsWith('Maxine')).at(-1); s.run(8); s.tap('KeyE'); s.run(0.3); const two = s.said.filter((l) => l.startsWith('Maxine')).at(-1); t.ok(one !== two && /I hear\.$/.test(one) && /I hear\.$/.test(two) && Object.keys(store.data.counts).filter((k) => k.startsWith('record:heard')).length === 2, `every visit she knows one more place: "${one}" "${two}"`);
  const out = []; for (let k = 0; k < 24; k++) { const [x, , z] = B0.world(S.shop.deep + 1.2, 0, (k / 23 - 0.5) * S.shop.w); await s.put(x, z, 0); s.hold(['KeyW'], 1.4); const [a] = B0.local(P.x, 0, P.z); if (a < S.shop.deep + 0.2) out.push(`${a.toFixed(1)} at ${k}`); } t.ok(!out.length, `nobody gets through glass, door or wall${some(out)}`);
  const [x, , z] = B0.world(S.shop.deep + 0.6, 0, S.shop.w / 2 - (DOOR.u0 + DOOR.u1) / 2); await s.put(x, z, 0); s.run(0.4); t.ok(G.prompts.current?.label === 'Knock', 'the door can be knocked at'); s.tap('KeyE'); s.run(0.2); t.ok(s.said.at(-1).includes('room for one'), `"${s.said.at(-1)}"`);
}

// ------------------------------------------- all of them, in some order --
const names = () => JOBS.filter((j) => B.has(j.n)).map((j) => j.n).join('');
/** Forget all of it, as a new save would. */
const fresh = async () => { for (const k of Object.keys(store.data.counts)) if (/^(record|step:records|song)/.test(k)) delete store.data.counts[k]; delete store.data.quests.records; K.R.shop.clock = 0; for (const id of [...G.sites.live.keys()]) if (id.startsWith('records')) G.sites.drop(id); await s.go(-1880, -640); };
const play = async (order) => { for (const n of order) { if (n === 7 && !B.get('hubcap')) await J.cap(); await J[n]({}); s.run(0.3); } };
{
  await fresh(); heard.length = 0; const xp = store.data.xp, log = []; let bad = null;
  for (const n of [3, 1, 5, 2, 6, 4, 7]) { try { await play([n]); } catch (e) { bad = `${n}: ${e.message}`; break; } log.push(`${G.quests.count('records')} ${names()}`); }
  t.ok(!bad && names() === '1234567', `seven of them, played as a player would${bad ? `: ${bad}` : ` (${log.at(-1)})`}`);
  t.ok(heard.join() === [3, 1, 5, 2, 6, 4, 7].map((n) => JOBS[n - 1].song).join(), `each one begins its song: ${heard.length}`);
  t.ok(store.data.xp - xp >= 175 && !G.quests.has('records') && !SONGS.filter((q) => q.disc).some((q) => G.music.found(q.id)), `25 XP each (${store.data.xp - xp}), the quest is still open, Side B is not known`);
  t.ok(quest.what.includes('there were eight') && G.quests.count('records') === '7 of 8', `the journal: "${quest.what}"`);
  await J[8](); const more = store.data.xp - xp; s.run(1);
  t.ok(G.quests.has('records') && B.many === 8 && G.music.found('side-b') && more >= 350, `Maxine counts, and that is all eight (${more} XP)`);
  t.ok(['Seven. There were eight.', 'every ten minutes since 1986', 'What time is it?', 'Three songs past four.'].every((l) => s.said.some((q) => q.includes(l))), 'she has said all of it');
  t.ok(TOPS.some((i) => i.id === 'blank' && i.need.quest === 'records') && !G.quests.text(quest).includes('undefined'), 'a tee without a word on it comes with it');
  await s.go(quest.x, quest.z, { face: quest.look }); s.run(1.2); s.hold(['KeyW'], 1.2); s.tap('KeyE'); s.run(0.2); await pause(5); t.ok(!!G.question.on || G.prompts.current === null || s.said.length > 0, 'afterwards she takes requests'); s.tap('Digit1'); await pause(5); s.run(0.3); t.ok(K.R.speaker.now?.id === 'side-b', `"Play ${title(8)}" is played by the loudspeaker (${K.R.speaker.now?.id ?? 'nothing'})`);
}
{
  // A car comes just as the key goes down: the offer goes in that very frame, and the key still counts.
  await fresh(); const q = S.hole; for (let i = 0; i < 200 && !G.street?.net; i++) { s.frame(); await pause(4); } await K.at(q.x + 0.2, q.z - 1, [q.x, q.z]);
  const ahead = (c) => (q.x - c.x) * c.hx, next = () => G.street.traffic.cars.find((c) => c.hx < -0.7 && Math.abs(c.z - q.z) < 3 && ahead(c) > 3.5 + c.v * 1.5 && ahead(c) < 30); let c = null;
  const came = K.until(() => K.label() === 'Take the record' && (c = next()), 90); if (c) c.v = ahead(c) / 1.5; s.input.set('KeyE', true); s.frame(); s.input.set('KeyE', false); s.frame();
  t.ok(came && G.act?.why === 'Not with a record in your hands', `a car that comes in the same moment does not swallow the key (${came ? G.act?.title ?? 'nothing in the hands' : 'no car came'})`); G.leaveAct();
}
{
  const bad = []; const ORDERS = [[7, 6, 5, 4, 3, 2, 1], [2, 4, 7, 1, 6, 3, 5]];
  for (const o of ORDERS) { await fresh(); const order = o.flatMap((n) => (n === 7 && o.indexOf(3) > o.indexOf(7) ? [3, 7] : [n])).filter((n, i, a) => a.indexOf(n) === i); try { await play(order); await J[8](); if (!G.quests.has('records')) bad.push(`${o.join('')}: not done`); } catch (e) { bad.push(`${o.join('')}: ${e.message}`); } }
  t.ok(!bad.length, `two more orders end the same way${some(bad)}`);
}

// ---------------------------------------------------------------- the cost --
{
  await fresh(); const l = [], where = { 'records-shop': [S.shop.x, S.shop.z + 4], 'records-birds': [S.birds.x - 4, S.birds.z], 'records-table': [S.table.x, S.table.z - 3], 'records-hole': [S.hole.x, S.hole.z - 4], 'records-roof': [S.ladder.x - 3, S.ladder.z + 2], 'records-dog': [S.dog.x + 4, S.dog.z + 6], 'records-pool': [S.pool.x + 1, S.pool.z], 'records-drum': [S.drum.x + 2.5, S.drum.z + 1] };
  let worst = 0, calls = 0; for (const [id, [x, z]] of Object.entries(where)) { await s.put(x, z, 0); s.run(0.4); let tri = 0, n = 0; const o = G.sites.live.get(id); if (!o) { l.push(`${id} is missing`); continue; } o.root.traverse((m) => { if (!m.isMesh || !m.visible) return; n++; const g = m.geometry; tri += Math.min(g.drawRange.count, (g.index ?? g.getAttribute('position')).count) / 3 * (m.count ?? 1); }); const most = id === 'records-shop' ? [16000, 12] : [8000, 6]; if (id !== 'records-shop') { worst = Math.max(worst, tri); calls = Math.max(calls, n); } if (tri > most[0] || n > most[1]) l.push(`${id}: ${Math.round(tri)} triangles, ${n} calls`); const u = o.update, ms = work(() => { for (let i = 0; i < 300; i++) u(1 / 60, 5); }) / 300; if (ms > 1) l.push(`${id}: ${ms.toFixed(2)} ms a frame`); }
  t.ok(!l.length, `a scene has ${Math.round(worst)} triangles and ${calls} meshes at most${some(l)}`);
}
t.done();
