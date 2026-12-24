// The brass band that follows whoever walks in front (src/landmarks/parade.ts): ways of all kinds, lights, a ring, somebody who gives up on them, the lake, the hat.
// PARADE=lake,lights runs only these parts.
import { boot, suite } from './boot.mjs';
import { front, lead, route, span, watch, wrap } from './paradekit.mjs';
import { PLAYED, WALKING } from '../../src/landmarks/parade/score';
import { redLeft } from '../../src/landmarks/street/net';
import { U } from '../../src/render/materials';

const S = suite('parade'), only = process.env.PARADE?.split(','), part = async (n, f) => { if (!only || only.includes(n)) try { await f(); } catch (e) { S.ok(false, `${n}: ${e.stack?.split('\n').slice(0, 3).join(' ')}`); } }, { hypot, abs, PI, round } = Math;
const s = await boot({ radius: 160 }), g = s.game, R = g.parade, P = s.player, D = s.store.data;
const said = (t) => s.said.some((l) => l.includes(t));
/** The band at a place of its own, and the player in front of it. */
async function at(x, z, yaw) { delete D.quests.parade; g.garage.dismiss?.(); await s.go(x, z); s.run(0.3); R.make({ x, z, yaw, sign: -1 }); await front(s); s.said.length = 0; }
const fine = (w, name) => { const h = span(w.beats); S.ok(w.off <= 1 && w.wall === 0, `${name}: nobody is more than 1 m off the path (${w.off.toFixed(2)}) or in something (${w.wall} ${w.wallAt})`); return h; };
const late = (w) => { if (process.env.LATE) { const H = {}; for (const [, t, e, v] of w.late ?? []) { const k = Math.floor(t); (H[k] ??= []).push(`${e}@${v}`); } for (const k in H) console.log(k, H[k].length, H[k].slice(0, 9).join(" ")); }; };
const tidy = () => P.keeps === null && g.beat === null;

await part('score', () => {
  for (const [n, q] of [['march', WALKING], ['concert', PLAYED]]) { const ends = Object.values(q.notes).map((l) => Math.max(...l.map((e) => e.t + e.d))); S.ok(q.length % 4 === 0 && Math.max(...ends) <= q.length + 2, `the ${n} has whole bars (${q.length / 4})`); }
  S.ok(abs(PLAYED.length * 0.5 - 40) < 0.1, 'the concert lasts 40 s'); S.ok(WALKING.parts.find((p) => p.name === 'A').t * (60 / 128) < 20, 'all of them have come in after 20 s');
});

await part('corner', async () => {
  await s.go(1150, -604); s.run(1); const b = R.band; S.ok(R.state === 'stand' && b.men.length === 18, 'eighteen of them wait at the corner');
  // A whole round of the light: feet up at green, and nobody goes.
  let up = 0, high = 0; const x0 = b.men.map((m) => m.p.x); let was = false; s.run(62, () => { const l = b.men.filter((m) => { const B = b.people.acts.get(m.p)?.body; return B && B.p[19 * 3 + 1] > 0.15; }).length; high = Math.max(high, l); if (l > 14 && !was) up++; was = l > 14; });
  S.ok(high === 18 && up === 1, `at green all left feet come up, once (${high} feet, ${up})`); S.ok(b.men.every((m, i) => abs(m.p.x - x0[i]) < 0.02), 'and nobody goes');
  const G = b.men[1].p; await s.put(G.x + 1.6, G.z, PI / 2); s.run(0.3); s.said.length = 0; s.tap('KeyE'); s.run(9); S.ok(said('drum major') && said('at three') && g.quests.at('parade') === 1, 'Gil says whom they follow'); s.tap('KeyE'); s.run(1); S.ok(said('Until it gets wet'), 'and the second time, where');
  await s.put(1161, -611.2, PI / 2); s.run(4); s.hold('KeyS', 1); S.ok(R.state === 'stand', 'nobody follows somebody who looks at them');
});

await part('lights', async () => {
  await s.go(1150, -604); await front(s); let b = R.band; const w = R.crossing(1161, -611.4, 1, 0); S.ok(w >= 0, 'the crossing over Stockton has a light');
  const wait = (red) => { for (let i = 0; i < 70 && (redLeft(U.uTime.value, g.street.net.over[w]) > 6) === red; i++) s.run(1); };
  wait(true); while (redLeft(U.uTime.value, g.street.net.over[w]) > 0) s.run(0.5); await front(s); b = R.band; const x0 = b.men[1].p.x;
  lead(s, [[1172, -611.6]]); S.ok(b.men[1].p.x < 1155.7 && R.red >= 0, `at red they stop whatever one does (${(b.men[1].p.x - x0).toFixed(1)} m)`);
  let left = 0, right = 0; const f = []; s.run(8, () => { f.push(b.men.map((m) => m.play.face)); left = Math.max(left, Math.min(...b.men.map((m) => m.play.face))); right = Math.min(right, Math.max(...b.men.map((m) => m.play.face))); });
  S.ok(left > 0.7 && right < -0.7, 'and all of them look left and right at once'); let t = 0; while (b.men[1].p.x < 1165 && t++ < 60) s.run(1); S.ok(b.men[1].p.x > 1165 && redLeft(U.uTime.value, g.street.net.over[w]) >= 0, `at green they come after (${t} s)`);
});

await part('stop', async () => {
  await at(1696, -562, 0); const w = watch(s), x = P.x, z = P.z, b = R.band; lead(s, [[x, z - 26]], { watch: w }); const h0 = span(w.beats); S.ok(R.state === 'follow' && h0.near > 0.95, `they follow, heels within 40 ms of the beat (${(h0.near * 100).toFixed(1)} % of ${h0.n} steps)`); s.run(2.2, () => w.look()); S.ok(b.march.mode === 'mark' && b.mark > 0, 'they mark time');
  let ups = 0, was = 0; const m = b.men[5]; s.run(4, () => { const h = b.people.acts.get(m.p)?.body.p[15 * 3 + 1] ?? 0; if (h > 0.18 && was <= 0.18) ups++; was = h; }); S.ok(ups >= 3 && ups <= 5, `with their feet (${ups} times in 4 s)`);
  s.run(10); S.ok(b.march.practice >= 0, 'after ten seconds somebody practices scales');
  s.input.set('KeyW', true); s.input.set('KeyW', false); lead(s, [[x, z - 6], [x + 9, z - 6], [x + 9, z - 20], [x - 3, z - 20], [x - 3, z - 2]], { watch: w }); const h = fine(w, 'back through the middle of them and about'); late(w); S.ok(h.near > 0.85, `and there, too (${(h.near * 100).toFixed(1)} % of ${h.n} steps)`);
  s.run(2.5); s.tap('KeyE'); s.run(1); S.ok(said('way back') && R.state === 'stand' && tidy(), 'E sends them home'); await s.go(1500, -400); S.ok(tidy(), 'and nothing stays behind');
});

await part('run', async () => {
  await at(1696, -562, 0); const w = watch(s), x = P.x, z = P.z, b = R.band; let fast = 0, lag = 0; const o = { watch: w, run: true, until: () => { fast = Math.max(fast, b.march.bpm); lag = Math.max(lag, b.march.lag); return false; } };
  lead(s, [[x, z - 38], [x + 20, z - 38], [x + 20, z - 20], [x + 4, z - 24]], o); const h = fine(w, 'at a run round corners'); S.ok(fast > 160 && fast < 177, `the music hurries (${fast.toFixed(0)})`); S.ok(lag > 0.3, 'and the tuba falls behind'); late(w); S.ok(h.near > 0.9, `heels within 40 ms (${(h.near * 100).toFixed(1)} % of ${h.n} steps)`);
  S.ok(hypot(b.men[1].p.x - P.x, b.men[1].p.z - P.z) < 6, 'they keep up'); s.run(3); S.ok(b.v === 0, 'and stop');
});

await part('ring', async () => {
  delete D.quests.perpetual; await at(1696, -562, 0); const w = watch(s), b = R.band, x = P.x, z = P.z, q = []; for (let i = 0; i <= 44; i++) { const a = i * 0.16; q.push([x + 3.2 - Math.cos(a) * 3.2, z - 3 - Math.sin(a) * 3.2]); }
  lead(s, q, { watch: w, near: 0.5, until: () => R.closing > 0.6 }); S.ok(R.closing > 0.6, 'one comes round to the last rank'); const a = P.yaw; lead(s, [[x + 3.2 + (P.x - x - 3.2) * 2.6, z - 3 + (P.z - z + 3) * 2.6]], { watch: w }); void a;
  S.ok(b.ring > 0 && g.quests.has('perpetual'), `out of it, and it closes (${b.ring.toFixed(1)} m)`); const h0 = b.men[1].p, far = []; s.run(60, (t) => { if (round(t * 60) % 30 === 0) far.push(hypot(h0.x - x - 3.2, h0.z - z + 3)); }); S.ok(Math.max(...far) < 6 && R.band.v > 1.5 && tidy(), `they march round and round (${Math.min(...far).toFixed(1)} to ${Math.max(...far).toFixed(1)} m)`);
  let jump = 0, was = null; s.run(20, () => { if (was) jump = Math.max(jump, hypot(h0.x - was[0], h0.z - was[1])); was = [h0.x, h0.z]; }); S.ok(jump < 0.08, `without a jump at the seam (${(jump * 100).toFixed(1)} cm)`);
  for (const f of g.onEmote) f('clap'); s.run(1); S.ok(!b.ring && R.state !== 'follow', 'until somebody claps'); g.goTo(1150, -604); await s.go(1150, -604); s.run(1); S.ok(R.state === 'stand' && R.band.men[1].p.x < 1156, 'then they are back at their corner');
});

await part('gone', async () => {
  await at(1696, -562, 0); lead(s, [[P.x, P.z - 14]]); await s.go(300, -1500); s.run(1); S.ok(R.state === 'none' && tidy(), 'after a teleport nobody is there'); await s.go(1150, -604); s.said.length = 0; s.run(1); const G = R.band.men[1].p; await s.put(G.x + 3, G.z + 3); s.run(3); S.ok(said('It happens to us'), 'and at the corner they say so');
  await at(1696, -562, 0); lead(s, [[P.x, P.z - 14]]); g.garage.summon('bike'); s.run(0.5); s.input.set('KeyW', true); s.run(12); s.input.set('KeyW', false); S.ok(R.state !== 'follow' && tidy() && said('next light'), 'whoever rides off leaves them behind'); g.garage.leave?.(); s.run(2);
});
S.done();
