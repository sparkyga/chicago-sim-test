// It is only the South Side: the lever by day, before ten, at night and twice; the ring of lights, seven people through real doors, and every way to break it off.
import { boot, pause, suite } from './boot.mjs';
import { QUESTS } from '../../src/game/quests';
import { LIGHTS } from '../../src/render/patch';
import { LEVER, sirens, TIME } from '../../src/landmarks/siren';

const NIGHT = '2026-01-17T22:30:00-06:00', t = suite('siren'), some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}` : '');
const s = await boot({ radius: 200, time: '2026-01-17T14:00:00-06:00', save: { xp: 5000, quests: { goat: 1 }, counts: { 'kit:old': 2 } } }), { game: G, player: P, world: W, store, conditions } = s, D = sirens.at(-1);
const offered = () => G.prompts.current, hinted = () => JSON.stringify(store.data).includes('siren'), stand = async () => { await s.put(LEVER.x + 0.1, LEVER.z + 1.1, 0); s.run(0.4); }, pull = () => s.hold(['KeyE'], 1.3), again = () => { delete store.data.counts['siren:pull']; };
const hour = (h) => { conditions.time = new Date(h); s.run(0.3); };
/** What is left when nothing should be. */
const calm = () => { s.run(0.5); const l = []; if (D.state) l.push('it runs on'); if (D.people.length) l.push(`${D.people.length} people`); if (G.claims.by('waveland')) l.push('the street is taken'); if (G.act) l.push('busy'); return l; };

await stand();
t.ok(offered()?.label === 'Pull the lever' && !offered().hold && !hinted(), `by day there is a lever: "${offered()?.label}"`);
s.tap('KeyE'); s.run(0.3); t.ok(!D.state && s.said.some((l) => String(l).startsWith('Stuck')) && hinted() && QUESTS.find((q) => q.id === 'siren').secret, 'it is stuck, and the journal knows of a secret');
hour('2026-01-17T21:59:00-06:00'); s.tap('KeyE'); pull(); t.ok(!D.state, 'at 21:59 it does not give');
hour(NIGHT); await stand(); s.tap('KeyE'); s.run(0.3); t.ok(!D.state && offered()?.hold === 1, 'at night one has to hold on');
G.claims.take('waveland', 'hawk'); s.run(0.2); t.ok(offered()?.label !== 'Pull the lever', 'not while somebody else plays on the street'); G.claims.give('waveland', 'hawk'); s.run(0.2);
{
  pull(); t.ok(D.state === 'howl' && G.claims.by('waveland') === 'siren', 'then it gives');
  const xp = store.data.xp, bad = [], rings = [], last = new Map(); let most = 0, turned = 0, out = 0; const yaw = P.yaw;
  for (let i = 0; D.state && i < 60 * 70; i++) {
    s.frame(1 / 30); const now = D.t; if (now === null) break; if (i % 100 === 0) { rings.push(G.lamps.ring); await pause(); } turned = Math.max(turned, Math.abs(P.yaw - yaw));
    const l = D.people.filter((p) => !p.hidden); most = Math.max(most, l.length); if (now > TIME.ask && now < TIME.home) out = Math.max(out, l.length);
    l.forEach((p, k) => { const y = W.surface(p.x, p.z).y, q = last.get(p); if (p.y < y - 0.05 || p.y > y + 0.75) bad.push(`${now.toFixed(1)} s: ${(p.y - y).toFixed(2)} m over the ground`); if (q) { const v = Math.hypot(p.x - q[0], p.z - q[1]) * 30; if (v > 1.6) bad.push(`${now.toFixed(1)} s: ${v.toFixed(1)} m/s`); if (Math.abs(p.y - q[2]) > 0.09) bad.push(`${now.toFixed(1)} s: a step of ${(p.y - q[2]).toFixed(2)} m`); } last.set(p, [p.x, p.z, p.y]); for (const o of l) if (o !== p && Math.hypot(o.x - p.x, o.z - p.z) < 0.3) bad.push(`${now.toFixed(1)} s: two in one place`); void k; });
  }
  t.ok(most === 7 && out === 7 && !bad.length, `seven people come out, stand there and go in again${some(bad)}`);
  t.ok(rings[1] > 100 && Math.max(...rings) > 2500 && LIGHTS.uWake.value.w === 0, `the ring runs ${Math.max(...rings).toFixed(0)} m, and in the end all lights are as before`);
  t.ok(turned > 1, 'whoever pulls it is turned to the street');
  t.ok(G.quests.has('siren') && store.data.xp - xp >= 75 && ['Russians', 'South Side', 'worse'].every((w) => s.said.some((l) => String(l).includes(w))), `three lines, ${store.data.xp - xp} XP`);
  const l = calm(); t.ok(!l.length, `nothing is left${some(l)}`);
}
{
  await stand(); pull(); const state = D.state; s.run(9.5); t.ok(state === 'known' && !D.state && G.lamps.ring === 0 && s.said.some((l) => String(l).includes('We know.')) && !calm().length, 'the second time in a night they know');
}
{
  const wrong = [];
  for (const at of [0.5, 3, 8, 13, 19, 25, 33, 38, 46]) { again(); await stand(); pull(); s.run(at, () => !D.state, 1 / 30); if (!D.state) { wrong.push(`${at} s: it does not run`); continue; } G.goTo(-1880, -640); await s.go(-1880, -640); const l = calm(); if (LIGHTS.uWake.value.w) l.push('the lights are on'); if (l.length) wrong.push(`${at} s: ${l.join(', ')}`); }
  t.ok(!wrong.length, `left by the map at nine different seconds, nothing stays behind${some(wrong)}`);
}
{
  again(); await stand(); pull(); s.run(6); const a = D.t; s.input.active = false; s.run(3); const held = Math.abs(D.t - a) < 0.1; s.input.active = true; s.run(1); const on = D.state; conditions.time = new Date('2026-01-18T09:00:00-06:00'); s.run(50, () => !D.state, 1 / 30); const l = calm();
  t.ok(held && on === 'howl' && !l.length, `a menu holds it (${held}), daylight does not stop it (${on})${some(l)}`);
}
t.done();
