// Coming back with progress from version 1. The files in tests/saves were written by version 1 itself: a first evening, half way, everything done, in the
// middle of several quests, at the wheel of a boat in Belmont Harbor, and with every setting changed. `code` is the text it gives for another device.
import './env.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { boot, suite } from './boot.mjs';
import { packSave, unpackSave } from '../../src/core/save';
import { loadSettings } from '../../src/core/settings';
import { SLOTS } from '../../src/game/looks';
import { PLACES } from '../../src/game/places';
import { QUESTS } from '../../src/game/quests';
import { BLOWN } from '../../src/landmarks/jobs/dibs';
import { VEHICLES } from '../../src/game/vehicles';

const t = suite('oldsaves'), dir = `${process.env.SIM_ROOT ?? '.'}/tests/saves/`, all = readdirSync(dir).filter((f) => f.startsWith('v1-')).map((f) => [f.slice(3, -5), JSON.parse(readFileSync(dir + f, 'utf8'))]);
const only = process.env.ONLY?.split(','), some = (l) => (l.length ? `: ${l.slice(0, 5).join(', ')}` : '');
/** Everything in `a` that is not the same in `b`. */
const lost = (a, b, at = '') => Object.entries(a).flatMap(([k, v]) => (v && typeof v === 'object' ? (Array.isArray(v) && v.length !== b?.[k]?.length ? [at + k] : lost(v, b?.[k], `${at}${k}.`)) : v === b?.[k] ? [] : [at + k]));
t.ok(all.length === 6, `${all.length} saves of version 1`);

for (const [name, old] of all.filter(([n]) => !only || only.includes(n))) {
  localStorage.setItem('chicago-sim.save', JSON.stringify(old.save)); localStorage.setItem('chicago-sim.settings', JSON.stringify(old.settings));
  const set = loadSettings(), gone = lost(old.settings, set);
  t.ok(!gone.length, `${name}: every setting is as it was${some(gone)}`);
  const q = await unpackSave(old.code), odd = q ? lost(old.save, q) : ['all of it'];
  t.ok(!odd.length && (await unpackSave(await packSave(q)))?.counts['new:v2'] === 1, `${name}: its code for another device is still read${some(odd)}`);
  const s = await boot({ settings: { ...set, viewRadius: 200 } }), { game: G, player: P, world: W, store } = s, d = store.data, miss = lost(old.save, d);
  t.ok(!miss.length, `${name}: nothing is lost (${d.xp} XP)${some(miss)}`);
  // Whatever it names has to be there still: a record without its game would be in no list.
  const games = new Set([...G.games.list.map((g) => g.id), ...['bags', 'buoys', 'rings', 'sprint', 'trail606']]), ids = { quests: QUESTS.map((o) => o.id), places: PLACES.map((o) => o.id), hoods: G.atlas.hoods.map((o) => o.name) };
  const stray = [...Object.keys(d.best).filter((k) => !games.has(k)), ...Object.keys(d.quests).filter((k) => !ids.quests.includes(k)), ...d.places.filter((k) => !ids.places.includes(k)), ...Object.entries(d.look).filter(([slot, id]) => !SLOTS.find(([k]) => k === slot)?.[2].some((i) => i.id === id)).map(([k, v]) => `${k}:${v}`),
    ...Object.keys(d.counts).filter((k) => k.startsWith('met:') && !G.locals.list.some((l) => `met:${l.id}` === k))];
  t.ok(!stray.length, `${name}: everything it names still exists${some(stray)}`);
  // One greeting, not a message for each thing the XP pays for by now.
  s.said.length = 0; const more = G.progress.welcome(), first = [...s.said]; s.said.length = 0; const again = G.progress.welcome(); G.progress.gain(1);
  t.ok(/^The city has grown/.test(first[0]) && first.length === 1 && !again && !s.said.length, `${name}: one hears once that there is more now (${more || 'nothing to hand over'})${some(s.said)}`);
  // The old place.
  const at = old.save.at; await s.put(at.x, at.z, at.yaw); const wet = W.surface(at.x, at.z).water;
  if (old.save.ride) G.garage.summon(old.save.ride);
  s.run(1); const ride = G.garage.def?.id ?? '', x = P.x, z = P.z; let far = 0;
  for (let a = 0; a < 8 && far < 5; a++) { P.yaw = a * 0.785; if (ride) G.garage.current.yaw = P.yaw; s.hold('KeyW', 2); far = Math.max(far, Math.hypot(P.x - x, P.z - z)); }
  t.ok(ride === old.save.ride && Math.hypot(x - at.x, z - at.z) < 5 && far >= 5 && !P.swimming, `${name}: back where it was, ${ride ? `on the ${ride}` : 'on foot'}${wet ? ' on the water' : ''}, and free to go`);

  if (name === 'done') {
    const M = G.games.list.filter((g) => g.medals && d.best[g.id] !== undefined).map((g) => G.games.medal(g.id));
    t.ok(VEHICLES.every((v) => G.unlocked(v)) && M.length >= 5 && M.every((m) => m > 0), `done: every vehicle may be used, and old records have their medals (${M})`);
    const fresh = QUESTS.filter((o) => !o.secret && !G.quests.has(o.id)); t.ok(fresh.length >= 15, `done: ${fresh.length} quests are still to do`);
  }
  if (name === 'quest') {
    const n = (id) => G.quests.count(id); t.ok(n('talk') === '9 of 10' && n('zoo') === '7 of 10' && n('fish5') === '4 of 5', 'quest: half done stays half done');
    const l = G.locals.list.find((o) => !G.locals.heard(o) && o.y === undefined && !o.hours && !o.when); await s.put(l.x + 1.3, l.z + 0.6); s.face(l.x, l.z); s.run(1.5);
    if (/^Talk to/.test(G.prompts.current?.label ?? '')) s.tap('KeyE');
    t.ok(G.quests.has('talk'), `quest: the tenth local finishes "Small talk" (${l.name})`);
    await s.put(BLOWN.x - 1.2, BLOWN.z); s.run(1); const chair = G.prompts.current?.label ?? ''; t.ok(!G.quests.has('dibs') && chair === 'Pick up the lawn chair', `quest: the lawn chair that was in hand is back where the wind left it (${chair})`);
    const o = QUESTS.find((e) => e.id === 'dibs'); await s.go(o.x, o.z, { face: o.look }); s.hold('KeyW', 1); s.run(0.2);
    t.ok(G.prompts.current?.label === 'Read the note', `quest: the map leads to the parking spot where it belongs (${G.prompts.current?.label})`);
    d.keys = ['beach']; const c = G.games.list.find((e) => e.id === 'tennis').spots.find((e) => /Hamlin/.test(e.name)); await s.go(c.x, c.z, { face: c.look }); s.run(1);
    t.ok(/Dana|racket/.test(G.prompts.current?.label ?? ''), `quest: who comes to Hamlin Park for tennis is not handed the old key (${G.prompts.current?.label})`);
  }
}
t.done();
