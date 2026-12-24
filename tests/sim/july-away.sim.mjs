// One car length of July, broken off: at any second, and by everything that can come between. Nothing may stay behind.
import { boot, pause, suite } from './boot.mjs';
import { live } from '../../src/landmarks/july';
import { R } from '../../src/landmarks/july/plan';
import { SPOT } from '../../src/landmarks/jobs/dibs';
import { BARS, CLOSED } from '../../src/landmarks/street/closed';

const t = suite('july-away'), s = await boot({ radius: 160, time: '2026-01-17T13:00:00-06:00', save: { tutorial: true, xp: 1e5, quests: { dibs: 1 } } }), { game: G, player: P, world: W, stage, store } = s, scene = stage.scene;
Object.assign(s.conditions, { snowCover: 0.9, cloud: 0.5 }); const calm = { ...s.conditions }, some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}` : '');
const start = async () => { await s.put(SPOT.x, -2707.2); s.run(0.6); s.tap('KeyE'); return live.evening; }, play = async (to) => { while (G.act && live.evening.t < to) { s.run(Math.min(1, to - live.evening.t + 0.01), null, 1 / 10); if (G.asking) { s.tap('Digit1'); await pause(); await pause(); } } };
/** What is still there. `near`: the player is still in the street, where the square belongs. */
const left = (near = true) => {
  const l = [], own = scene.children.filter((o) => /^july/.test(o.name) && o.name !== 'july-square' && o.name !== 'july-spaces' && o.name !== 'july-steps').map((o) => o.name);
  if (own.length) l.push(own.join(' ')); if (live.evening && !live.evening.over) l.push('it goes on'); if (G.spell.on) l.push('the spell'); if (CLOSED.box || BARS.length) l.push('the street is closed'); if (G.ambience.hush) l.push('silence'); if (G.act) l.push('busy'); if (Math.abs(G.patch.r - (near ? R.still : 0)) > 1e-6) l.push(`a patch of ${G.patch.r.toFixed(1)} m`);
  if (G.avatar.carrying) l.push('something in the hands'); if (!G.claims.free('newport', 'dibs')) l.push('the claim'); if (Math.abs(P.y - W.floor(P.x, P.z, P.y + 0.6).y) > 0.3) l.push('off the ground'); if (G.animals?.guests.length) l.push('the dog'); return l;
};
{ const label = () => G.prompts.current?.label ?? ''; await s.put(SPOT.x - 0.2, SPOT.z - 1.35); s.run(0.4); const back = label(); await s.put(SPOT.x, -2707.2); s.run(0.4); t.ok(back === 'Move the chair' && label() === 'Sit down', `from the sidewalk one can still try to move the chair, from the street one sits down (${back}, ${label()})`); }
const N = Number(process.env.JULY_STEP ?? 6), wrong = []; let n = 0;
for (let at = 1; at < 151; at += N) { n++; await start(); await play(at + (at % 5) * 0.37); if (!G.act) { wrong.push(`${at}: over already`); continue; } s.tap('KeyE'); s.run(0.1); if (G.act) wrong.push(`${at}: still seated`); s.run(4.6, null, 1 / 10); const l = left(); if (l.length) wrong.push(`${at}: ${l.join(', ')}`); }
t.ok(!wrong.length, `up at ${n} different seconds, and four seconds later nothing is left${some(wrong)}`);

const ways = {
  teleport: async () => { await s.go(-1880, -640); s.run(1); return left(false); },
  'the first bike': async () => { s.tap('Digit1'); s.run(1); if (G.act) { s.tap('KeyE'); } s.run(5, null, 1 / 10); if (G.garage.riding) G.garage.leave(true); s.run(1); return left(); },
  'a menu': async () => { const e = live.evening, at = e.t; s.input.active = false; s.run(5); const stood = Math.abs(e.t - at) < 0.05; s.input.active = true; s.run(1); if (!stood) return ['it goes on behind the menu']; if (!G.act) return ['the menu ends it']; s.tap('KeyE'); s.run(5, null, 1 / 10); return left(); },
  'night and a storm': async () => { Object.assign(s.conditions, { time: new Date('2026-01-17T23:30:00-06:00'), cloud: 1, snow: 1, wind: [11, 5], thunder: true }); s.run(3); const on = !!G.act; s.tap('KeyE'); s.run(5, null, 1 / 10); const l = left(); Object.assign(s.conditions, calm); s.run(1); return on ? l : ['the storm ends it']; },
  'another season': async () => { Object.assign(s.conditions, { time: new Date('2026-07-17T13:00:00-05:00'), snowCover: 0 }); s.run(3); const to = live.evening.to; s.tap('KeyE'); s.run(5.5, null, 1 / 10); const l = left(); if (to !== 'summer') l.push('it turned over in the middle'); if (G.patch.on !== 'winter') l.push('the square did not follow'); Object.assign(s.conditions, calm); s.run(1.5); return l; },
  'the N key': async () => { s.tap('KeyN'); s.run(1); const on = !!G.act && (live.evening.t > 131 || G.spell.on === 'july'); s.tap('KeyE'); s.run(5, null, 1 / 10); const l = left(); if (!on) l.push('no evening any more'); return l; },
  'starting over': async () => { G.leaveAct(); s.run(5, null, 1 / 10); return left(); },
};
for (const [name, way] of Object.entries(ways)) { const bad = []; for (const at of [6, 11, 47.2, 75, 138]) { await start(); await play(at); if (!G.act) { bad.push(`over at ${at}`); continue; } const l = await way(); if (l.length) bad.push(`at ${at} ${l.join(', ')}`); await pause(); } t.ok(!bad.length, `${name}, at five moments${some(bad)}`); }
{ const bad = []; for (let i = 0; i < 10; i++) { const e = await start(); await play(9 + i * 0.5); s.tap('KeyE'); s.run(1.2 + i * 0.1); if (!e) bad.push(`no ${i}`); } s.run(5); t.ok(!bad.length && !left().length, `ten times in a row, sitting down again while the ring still closes${some([...bad, ...left()])}`); }
{ // The chair is where it was.
  let c = null; scene.traverse((o) => { if (!c && o.isGroup && Math.abs(o.position.x - (SPOT.x - 0.1)) < 0.01 && Math.abs(o.position.z - SPOT.z) < 0.01) c = o; }); t.ok(!!c, 'the chair stands where it stood'); t.ok(!store.data.quests.july, 'whoever gets up early has not done it'); }
t.done();
