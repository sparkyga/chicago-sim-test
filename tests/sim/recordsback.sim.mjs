// Day jobs, the other way round: broken off in the middle, in winter, at night, with nobody about, without music, in two sessions, with an old save; and nobody there for ten minutes.
import { boot, pause, suite } from './boot.mjs';
import { player, S } from './dayjobs.mjs';
import { shopAt } from '../../src/landmarks/records/shop';
import { JOBS } from '../../src/landmarks/records/spots';
import { Soundtrack } from '../../src/game/soundtrack';
import { chicago, toMidnight } from '../../src/core/clock';
import { U } from '../../src/render/materials';

const t = suite('recordsback'), some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}` : '');
const WINTER = '2026-01-14T22:40:00-06:00', HOME = [-1880, -640];

// ------------------------------------------- a winter night, no music, no traffic, no animals --
{
  const s = await boot({ radius: 200, time: WINTER, save: { xp: 10, counts: {} }, settings: { life: 0, music: false } }), K = player(s), { J, B } = K; U.uIce.value = 1; U.uSnow.value = 1; s.conditions.snowCover = 1; const bad = [];
  for (const n of [1, 2, 3, 'cap', 4, 5, 6, 7, 8]) try { await J[n]({}); s.run(0.3); } catch (e) { bad.push(`${n}: ${e.message}`); }
  t.ok(!bad.length && B.many === 8 && s.game.quests.has('records'), `on a winter night with nobody about and no music all eight can be had${some(bad)}`);
  t.ok(s.said.some((l) => l.includes('mallard')) && s.said.filter((l) => /is in the journal, under Music/.test(l)).length >= 7, 'a mallard sits on the ice, and without music a line says where the songs are');
}

const s = await boot({ radius: 200, save: { xp: 5000, door: true, quests: { goat: 1 }, counts: { 'song:first-light': 1 } } }), { game: G, player: P, store, world: W } = s, K = player(s), { J, B, act, at, until } = K;
t.ok(B.many === 0 && G.quests.at('records') === 0 && !G.pages.get('records').when(), 'an old save knows nothing of it, and neither does the journal');

// ---------------------------------------------------------- broken off --
{
  const forget = (n) => { for (const k of Object.keys(store.data.counts)) if (k.startsWith('record') || k === 'step:records') delete store.data.counts[k]; delete store.data.quests.records; void n; };
  const free = () => { const q = [P.x, P.z]; let far = 0; for (let k = 0; k < 6 && far < 0.5; k++) { P.yaw = k * 1.05; s.hold(['KeyW'], 0.6); far = Math.max(far, Math.hypot(P.x - q[0], P.z - q[1])); } return far >= 0.5; };
  const BEGIN = {
    2: async () => { await at(S.table.x + 0.6, S.table.z - 1, [S.table.x, S.table.z]); act('Take the record'); },
    5: async () => { await at(S.dog.x + 3, S.dog.z + 5, [S.dog.x, S.dog.z]); act('Throw it', 25); },
    6: async () => { await at(S.pool.x + 0.7, S.pool.z, [S.pool.rx, S.pool.rz]); act('Sit down'); },
    7: async () => { B.set('3'); B.set('cap'); B.set('hubcap'); await at(S.drum.x + 1.9, S.drum.z + 0.3, [S.drum.x, S.drum.z]); act('Give Dez the hubcap', 4); },
    8: async () => { for (const j of JOBS) if (j.n < 8) B.set(`${j.n}`); await at(S.shop.x + 0.5, S.shop.z + S.shop.deep + 1.2, [S.shop.x + 0.5, S.shop.z]); act('Count them with Maxine'); },
    4: async () => { await J.up(); s.face(S.ladder.x, S.ladder.z); await s.put(S.ladder.x + S.ladder.nx, S.ladder.z + S.ladder.nz, 0, S.chimney.roof + 0.5); s.run(0.3); act('Climb down'); },
  }, AFTER = { 2: [1, 3.5, 7], 5: [0.4, 1.2], 6: [2, 12, 18.8, 21, 23.5], 7: [0.8, 3, 9, 19], 8: [2, 9, 14, 17, 20.5, 25, 32], 4: [0.2, 1.5, 3] }, wrong = [], redo = [];
  let n = 0;
  for (const [k, begin] of Object.entries(BEGIN)) for (const [i, sec] of AFTER[k].entries()) {
    forget(); if (k === '8') K.R.shop.clock = 0; for (const id of [...G.sites.live.keys()]) if (id.startsWith('records')) G.sites.drop(id);
    n++; try {
      await begin(); s.run(sec); const kids = G.act?.title; if (i % 2) { G.goTo(...HOME); await s.go(...HOME); } else { s.tap('KeyE'); s.run(0.4); if (G.act && k !== '4') until(() => !G.act, 9); if (k === '4') until(() => !G.act, 12); }
      s.run(0.5); if (G.act) wrong.push(`${k} after ${sec} s: still ${G.act.title}`); if (!free()) wrong.push(`${k} after ${sec} s: cannot walk (was ${kids})`); if (!G.avatar.root.visible) wrong.push(`${k} after ${sec} s: nobody there`); if (Math.abs(s.stage.zoom) > 0.5) wrong.push(`${k}: zoomed`);
    } catch (e) { wrong.push(`${k} after ${sec} s: ${e.message}`); }
  }
  t.ok(!wrong.length, `${n} scenes left in the middle, with E and by a teleport: on foot and free every time${some(wrong)}`);
  // And whatever was left can be begun again and finished.
  forget(); K.R.shop.clock = 0; await s.go(...HOME);
  for (const k of [2, 5, 6]) try { await BEGIN[k](); s.run(k === 6 ? 14 : 0.5); s.tap('KeyE'); s.run(0.5); if (G.act) until(() => !G.act, 5); await J[k]({}); } catch (e) { redo.push(`${k}: ${e.message}`); }
  t.ok(!redo.length && B.many === 3, `left once, done the second time${some(redo)}`);
}

// ------------------------------------------------------------ the table --
{
  for (const k of Object.keys(store.data.counts)) if (k === 'record:2') delete store.data.counts[k]; G.sites.drop('records-table'); await s.go(...HOME); const line = s.said.length;
  let idle = null; try { await at(S.table.x + 0.6, S.table.z - 1, [S.table.x, S.table.z]); act('Take the record'); s.run(6.5); idle = s.said.slice(line).some((l) => /Again\./.test(l)); s.tap('KeyE'); s.run(0.3); } catch (e) { idle = e.message; }
  t.ok(idle === true && !B.has(2), `whoever only stands there loses the meatball (${idle})`);
  const slow = await J[2]({ see: 0.42 }).catch((e) => e.message); t.ok(B.has(2), `and somebody slow gets there too (${typeof slow === 'number' ? `${slow} frames over the edge` : slow})`);
}

// ------------------------------------------------------ the second session --
{
  for (const k of Object.keys(store.data.counts)) if (k.startsWith('record')) delete store.data.counts[k]; await s.go(...HOME); const got = []; for (const n of [3, 'cap', 4]) try { await J[n]({}); } catch (e) { got.push(e.message); }
  const save = JSON.parse(JSON.stringify(store.data)), q = await boot({ radius: 200, save }), L = player(q); const root = async (id, x, z) => { await q.put(x, z, 0); q.run(0.4); return q.game.sites.live.get(id).root; };
  const shop = await root('records-shop', S.shop.x, S.shop.z + 4), roof = await root('records-roof', S.ladder.x - 3, S.ladder.z + 2); q.run(20); let rings = null; roof.traverse((o) => { if (o.name === 'smoke-rings') rings = o; }); await root('records-hole', S.hole.x, S.hole.z - 4);
  t.ok(!got.length && L.B.many === 2 && L.B.get('hubcap') && L.B.get('patch') && rings?.visible && !!shop, `the next day two are in the window, the chimney blows rings, the street has a patch, and the hubcap is still there${some(got)}`);
  const no = await L.J[7]().catch((e) => e.message); t.ok(L.B.has(7), `Dez takes it then${no ? `: ${no}` : ''}`);
  const B0 = shopAt(q.game); void B0;
}

// ----------------------------------------------- ten minutes without anybody --
{
  const l = [], places = { 'records-shop': [S.shop.x, S.shop.z + 16], 'records-birds': [S.birds.x - 12, S.birds.z], 'records-table': [S.table.x, S.table.z - 14], 'records-hole': [S.hole.x + 14, S.hole.z - 5], 'records-roof': [S.ladder.x - 14, S.ladder.z + 8], 'records-dog': [S.dog.x - 24, S.dog.z + 4], 'records-pool': [S.pool.x + 12, S.pool.z], 'records-drum': [S.drum.x + 2.5, S.drum.z + 16] };
  for (const done of [false, true]) for (const [id, [x, z]] of Object.entries(places)) { for (const j of JOBS) if (done) B.set(`${j.n}`); else delete store.data.counts[`record:${j.n}`]; G.sites.drop(id); await s.put(x, z, 0); const b = G.sites.live.get(id); if (!b) { l.push(`${id} is not there`); continue; } for (let i = 0; i < 12000; i++) b.update(0.05, 14); let odd = 0; b.root.traverse((o) => { if (![o.position.x, o.position.y, o.position.z, o.quaternion.w].every(Number.isFinite)) odd++; }); if (odd || !G.sites.live.has(id)) l.push(`${id}${done ? ' afterwards' : ''}: ${odd} things nowhere`); }
  t.ok(!l.length && W.isReady(P.x, P.z), `ten minutes of every scene, before and after, with nobody near${some(l)}`);
}

// ---------------------------------------------------------- Nearly Midnight --
{
  const log = [], deck = { play(q) { log.push(q.id); }, stop() {}, over: false, at: 0, volume: 1 }, Real = Date, M = new Soundtrack(G, deck, () => 0.4), run = (date, seconds) => { log.length = 0; const t0 = date.getTime(); let now = 0; M.rung = ''; M.eveT = 0; M.box.now = null; M.box.wait = 1e4; globalThis.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(t0 + now * 1000); } static now() { return t0 + now * 1000; } }; try { for (; now < seconds; now += 1 / 30) { M.update(1 / 30); if (log.length) return now; } } finally { globalThis.Date = Real; } return null; };
  const eve = (y, m, d) => new Real(chicago(y, m, d, 23, 57).getTime()), a = run(eve(2026, 12, 24), 200), id = log[0], b = run(eve(2027, 12, 31), 200), c = run(eve(2026, 12, 30), 200);
  t.ok(Math.abs(a - 103) < 0.12 && id === 'nearly-midnight' && Math.abs(b - 103) < 0.12 && c === null, `Nearly Midnight begins ${a?.toFixed(2)} s after 23:57 on December 24, ${b?.toFixed(2)} s on the 31st, and not on the 30th (${c}): its clocks meet at midnight`);
  t.ok(Math.abs(toMidnight(new Real(chicago(2026, 12, 24, 23, 58).getTime() + 43000)) - 77) < 0.01, '77 seconds before it');
}
await pause(0);
t.done();
