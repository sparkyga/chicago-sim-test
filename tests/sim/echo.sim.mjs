// The North Side Echo: what stands on the front page for 200 made-up saves and for somebody who has done nothing, and the sixteen boxes it lies in.
import { boot, dice, pause, suite } from './boot.mjs';
import { dayOf } from '../../src/core/days';
import { FRESH } from '../../src/core/save';
import { QUESTS } from '../../src/game/quests';
import { BOXES, tin } from '../../src/landmarks/echo/box';
import { edition, forecast, hash, printed } from '../../src/landmarks/echo/edition';
import { ads, BEST, facts, FILLER, GOAT, isDone, NEAR, NO_ADS, PAST, QUEST, STAMP, TRUE } from '../../src/landmarks/echo/lines';
import { desk, today } from '../../src/landmarks/echo/paper';
import { PRINTS } from '../../src/landmarks/echo/prints';
import { KINDS } from '../../src/landmarks/fishing/kinds';

const t = suite('echo'), some = (l) => (l.length ? `: ${l.slice(0, 4).join(' | ')}` : ''), s = await boot({ radius: 120 }), { game: G, player: P, world: W, store } = s, K = desk(G);
const D = 20800, NOON = (d) => d * 86400000 + 18 * 3600000, box = BOXES[0], weather = { text: 'Clear', kind: 'clear', temp: 23, feels: 10, cloud: 0, rain: 0, snow: 0, depth: 0, visibility: 16000, wind: 22, gust: 30, from: 270, source: '' };
const fresh = () => structuredClone(FRESH), text = (p) => [p.main.head, p.main.story, ...p.more.flatMap((m) => [m.head, m.story]), p.weather, ...p.ads, p.correction, p.date, p.box, ...(p.past ? [p.past[1]] : [])];

// ---------------------------------------------------------------- somebody who has done nothing
{
  const p = edition(fresh(), K, { day: D, box, weather });
  t.ok(p.main.head === 'NOTHING HAPPENED' && !p.more.length && p.ads.length === 3, `nothing done: "${p.main.head}", ${p.more.length} other stories, ${p.ads.length} small ads`);
  t.ok(p.weather.startsWith('23'), `the weather is the real one: ${p.weather}`);
}

// ---------------------------------------------------------------- made-up saves
/** Somebody who has done a share `k` of everything, some of it lately. */
function made(r, k) {
  const d = fresh(), at = () => NOON(D) - (r() < 0.4 ? r() * 4 : 4 + r() * 300) * 86400000;
  for (const q of K.quests) if (r() < k) d.quests[q.id] = at();
  for (const g of K.games) if (r() < k) { const m = g.medals ?? [5, 10, 20]; d.best[g.id] = Math.max(1, Math.round(g.low ? m[2] + r() * 9 : m[2] * r() * 1.2)); if (r() < 0.7) d.counts[STAMP + g.id] = at(); }
  for (const c of K.courses) if (r() < k) { d.best[c.slot] = c.medals[2] * (0.9 + r() * 0.8); if (r() < 0.7) d.counts[STAMP + c.slot] = at(); }
  for (const h of G.atlas.hoods) if (r() < k) d.hoods.push(h.name);
  for (let i = 0; i < K.places; i++) if (r() < k) d.places.push(`p${i}`);
  for (const f of KINDS) if (r() < k) d.fish.kinds[f.id] = { n: 1 + Math.floor(r() * 9), len: f.len[0] + r() * (f.len[2] - f.len[0]), lb: 1, at: at() };
  d.fish.landed = Math.floor(r() * 200 * k); d.fish.lost = Math.floor(r() * 90); if (r() < k) d.fish.junk.boot = 1;
  d.far = { foot: r() * 90000 * k, wheels: r() * 200000 * k }; if (r() < k / 2) d.door = true; else if (r() < k) d.keys.push('beach');
  d.film = ''; return d;
}
{
  const r = dice(7), empty = [], long = [], done = [], ghost = [], odd = [], two = [], other = [], heads = new Set(), t0 = performance.now(); let shy = 0, near = 0, local = 0;
  for (let i = 0; i < 200; i++) {
    const d = made(r, r() ** 1.4), b = BOXES[i % 16], o = { day: D, box: b, weather: i % 5 ? { ...weather, temp: r() * 110 - 10, wind: r() * 30, kind: ['clear', 'partly', 'cloudy', 'fog', 'rain', 'snow', 'storm'][i % 7] } : null }, p = edition(d, K, o);
    for (const l of text(p)) { if (!l || l.length < 3) empty.push(`${i}: ${l}`); if (/undefined|NaN|null|\[object|Infinity|  /.test(l)) odd.push(l); }
    for (const f of facts(d, K)) { heads.add(f.head.replace(/[\d,.:]+/g, '#')); if (f.head.length > 112 || f.story.length > 150) long.push(f.head); if (!PRINTS.includes(f.print)) odd.push(`${f.id}: no print ${f.print}`); if (f.head !== f.head.toUpperCase() && !/ft/i.test(f.head)) odd.push(f.head); }
    if (p.ads.some((a) => a.length > 96)) long.push(p.ads.find((a) => a.length > 96));
    if (p.ads.length !== 3 || new Set(p.ads).size !== 3 || (p.more.length !== 2 && p.main.id !== 'nothing') || new Set([p.main.head, ...p.more.map((m) => m.head)]).size !== 1 + p.more.length) two.push(`${i}: ${p.ads.length} ads, ${p.more.length} stories`);
    const all = ads(d, K); for (const a of all) { if (a.id !== 'door' && !a.id.startsWith('races:')) { if (isDone(d, K, a.id)) done.push(a.id); if (!K.quests.some((q) => q.id === a.id) && !K.games.some((q) => q.id === a.id)) ghost.push(a.id); } if (a.id === 'door' && d.door) done.push(a.id); }
    if (all.some((a) => a.secret)) { shy++; if (p.ads.some((a) => all.find((e) => e.text === a)?.secret)) near++; }
    const close = all.filter((a) => !a.secret && a.x !== undefined && Math.hypot(a.x - b.x, a.z - b.z) < 1500).length, got = p.ads.filter((a) => { const e = all.find((q) => q.text === a); return e && !e.secret && e.x !== undefined && Math.hypot(e.x - b.x, e.z - b.z) < 1500; }).length; if (got >= Math.min(2, close)) local++;
    // The same page all day, at whatever hour one looks, also after it has been read; and tomorrow another headline, if there is one.
    printed(d, D, p.main); const q = edition(d, K, o); if (JSON.stringify(q) !== JSON.stringify(p)) other.push(`${i}: ${p.main.head} / ${q.main.head}`);
    let was = p.main.head; for (let k = 1; k < 5; k++) { const n = edition(d, K, { ...o, day: D + k }); printed(d, D + k, n.main); if (n.main.head === was && facts(d, K).length > 1) other.push(`day ${k}: ${was}`); was = n.main.head; }
  }
  t.ok(!empty.length && !odd.length, `200 saves: no empty field and nothing odd${some([...empty, ...odd])}`);
  t.ok(!long.length, `no headline of more than two rows, no long small ad${some(long)}`);
  t.ok(!two.length, `three small ads and two smaller stories, all different${some(two)}`);
  t.ok(!done.length && !ghost.length, `no ad for what is done or is not there${some([...done, ...ghost])}`);
  t.ok(local === 200, `ads from within 1.5 km come first (${local} of 200)`);
  t.ok(near === shy, `there is one for a secret as long as there is a secret left (${near} of ${shy})`);
  t.ok(!other.length, `the same page all day, and never the same main headline two days running${some(other)}`);
  t.ok(heads.size >= 90, `${heads.size} different headlines were printed`);
  console.log(`     ${((performance.now() - t0) / 200 / 7).toFixed(2)} ms for one edition`);
}

// ---------------------------------------------------------------- every line has a cause, and every number is the player's
{
  const d = fresh(), at = Date.now(); d.best.homer = 431; d.counts[STAMP + 'homer'] = NOON(D) - 3600000; d.quests.dibs = NOON(D) - 50 * 3600000;
  const o = { day: D, box, weather }, p = edition(d, K, o); void at;
  t.ok(p.main.head === '431 FEET. BALL STILL MISSING.' && p.more[0].head.startsWith('LAWN CHAIR RETURNED'), `${p.main.head} ${p.more[0].head}`);
  printed(d, D, p.main); d.quests.hoods = NOON(D); const late = edition(d, K, o);
  t.ok(late.late && !p.late && late.main.id === 'hoods', `news in the course of the day makes a late edition: ${late.main.head}`);
  d.best.homer = 445; d.counts[STAMP + 'homer'] = NOON(D) + 1; t.ok(facts(d, K).some((f) => f.head.startsWith('445 FEET')), 'a better one makes another headline');
  const e = fresh(); e.door = true; e.counts[STAMP + 'door'] = NOON(D); const g = edition(e, K, o); printed(e, D, g.main); e.quests.fish1 = NOON(D + 1); const n = edition(e, K, { ...o, day: D + 1 });
  t.ok(g.main.head.includes(`AFTER ${K.year - 1945} YEARS`) && n.correction === GOAT && g.correction !== GOAT, `${g.main.head} And on the day after: ${n.correction}`);
}
// ---------------------------------------------------------------- what the jobs have given to g.news, and what is written here for all the rest
{
  const no = QUESTS.filter((q) => !QUEST[q.id]).map((q) => q.id), mute = QUESTS.filter((q) => !QUEST[q.id]?.ad && !G.news.list.some((n) => n.id === q.id)).map((q) => q.id), games = G.games.list.filter((g) => !facts({ ...fresh(), best: { [g.id]: g.medals?.[1] ?? 5 } }, K).some((f) => f.id === g.id)).map((g) => g.id), bare = QUESTS.filter((q) => q.secret && !NEAR[q.id]).map((q) => q.id);
  t.ok(!no.length && !mute.length && !games.length, `a story, a headline and an ad for all ${QUESTS.length} quests and ${G.games.list.length} games${some([...no, ...mute, ...games])}`);
  t.ok(!bare.length, `every secret has boxes it is close to${some(bare)}`);
  // An ad for a secret must not give it away: neither its name nor what the journal says once it is done.
  const told = ads(fresh(), K).filter((a) => a.secret).filter((a) => { const q = QUESTS.find((e) => e.id === a.id); return q && a.text.toLowerCase().includes(q.name.toLowerCase()); }).map((a) => a.id);
  t.ok(!told.length, `no ad names a secret${some(told)}`);
  t.ok(FILLER.length > 3 && TRUE.length > 9 && NO_ADS.length > 2 && Object.values(PAST).every(([y, l]) => y > 1800 && y < 2020 && l.length < 60), `${Object.keys(PAST).length} days with a headline of their own, ${TRUE.length} corrections`);
  const p = edition(fresh(), K, { day: Date.UTC(2027, 9, 8) / 86400000, box, weather: null }); t.ok(p.past?.[0] === 1871 && /October 8, 2027/.test(p.date), `${p.date}: ${p.past?.[1]}`);
  t.ok(dayOf(Date.parse('2026-12-25T05:30:00Z')) === Date.UTC(2026, 11, 24) / 86400000 && dayOf(Date.parse('2026-07-02T04:59:00Z')) === Date.UTC(2026, 6, 1) / 86400000, 'the day begins at midnight in Chicago, in winter and in summer');
  t.ok(hash('a') !== hash('b') && !!forecast(null, D), 'without weather there is still a line about it');
}

// ---------------------------------------------------------------- the boxes
{
  const g = tin().done(), bad = []; t.ok(g.idx.length / 3 <= 900, `a box has ${g.idx.length / 3} triangles`);
  for (const b of BOXES) {
    const nx = Math.cos(b.a), nz = -Math.sin(b.a), x = b.x + nx * 0.95, z = b.z + nz * 0.95; await s.go(x, z); s.run(0.3);
    const c = W.collision.resolve(x, z, P.y, P.y + 1.7, 0.3, 0.3), y = W.surface(b.x, b.z).y;
    await s.put(x, z, Math.atan2(x - b.x, z - b.z)); s.run(0.2); const say = G.prompts.current?.label;
    if (c.hx || c.hz) bad.push(`${b.name}: no room before it`); if (say !== 'Take a paper') bad.push(`${b.name}: ${say}`); if (Math.abs(W.surface(x, z).y - y) > 0.2) bad.push(`${b.name}: on a step`);
    s.hold(['KeyW'], 0.8); if (Math.hypot(P.x - b.x, P.z - b.z) < 0.4) bad.push(`${b.name}: one walks through it`);
  }
  t.ok(!bad.length, `sixteen boxes on sidewalks, each can be reached and gives a paper${some(bad)}`);
}

// ---------------------------------------------------------------- reading
{
  const b = BOXES[3], x = b.x + Math.cos(b.a), z = b.z - Math.sin(b.a), c = store.data.counts, stand = async () => { await s.put(x, z, Math.atan2(x - b.x, z - b.z)); s.run(0.3); s.tap('KeyE'); };
  store.data.best.skips = 9; s.run(1.2); store.data.best.skips = 14; s.run(1.2); t.ok(Math.abs(c[`${STAMP}skips`] - Date.now()) < 60000 && !c[`${STAMP}homer`], 'a best result gets its date when it falls');
  t.ok(today(G, b).main.head.startsWith('STONE SKIPS 14 TIMES'), today(G, b).main.head);
  await stand(); s.run(1.5); const sheet = () => G.hud.root.children?.some?.((e) => /echo/.test(e.className) && e.classList.contains('on')); void sheet;
  t.ok(G.act?.keys.map((k) => k.code).join() === 'KeyE,KeyK' && c['echo:day'] > 0, 'E closes it, K keeps it, and the save knows what was read');
  s.tap('KeyE'); s.run(1); t.ok(!G.act && G.garage.walking, 'closed, and on foot again');
  await stand(); s.run(0.4); s.tap('KeyE'); s.run(1); t.ok(!G.act, 'closed before it was open');
  await stand(); s.run(1.2); s.tap('Digit1'); s.run(0.5); t.ok(!G.act && G.garage.riding, 'the bike comes, the paper goes'); G.garage.leave(true);
  await pause();
}
t.done();
