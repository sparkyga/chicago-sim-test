// The brass band that follows whoever walks in front (src/landmarks/parade.ts): ways of all kinds, lights, a ring, somebody who gives up on them, the lake, the hat.
// PARADE=lake,lights runs only these parts.
import { boot, pause, suite } from './boot.mjs';
import { ready, Walker } from './walker.mjs';
import { B } from '../../src/anim/rig';
import { PACE, tempo } from '../../src/landmarks/parade/march';
import { front, lead, route, span, watch, wrap } from './paradekit.mjs';
import { straight } from '../../src/landmarks/parade/trail';
import { PLAYED, WALKING } from '../../src/landmarks/parade/score';
import { redLeft } from '../../src/landmarks/street/net';
import { U } from '../../src/render/materials';
import { QUESTS } from '../../src/game/quests';

const S = suite('parade'), only = process.env.PARADE?.split(','), part = async (n, f) => { if (!only || only.includes(n)) try { await f(); } catch (e) { S.ok(false, `${n}: ${e.stack?.split('\n').slice(0, 3).join(' ')}`); } }, { hypot, abs, PI, round } = Math;
const s = await boot({ radius: 160 }), g = s.game, R = g.parade, P = s.player, D = s.store.data;
const said = (t) => s.said.some((l) => l.includes(t));
/** There, with the map around it. `put` waits for the map like a jump does, and after a jump nobody is there any more: so it has to have come before. */
async function go(x, z) { await s.go(x, z); for (let i = 0; i < 4000 && !(s.world.isReady(P.x, P.z, 90) && g.sites.ready(P.x, P.z)); i++) { s.frame(); await pause(2); } }
/** The band at a place of its own, and the player in front of it. */
async function at(x, z, yaw) { delete D.quests.parade; g.garage.dismiss?.(); await go(x, z); s.run(0.3); R.make({ x, z, yaw, sign: -1 }); await front(s); s.said.length = 0; }
const fine = (w, name) => { const h = span(w.beats); S.ok(w.off <= 1 && w.wall === 0, `${name}: nobody is more than 1 m off the path (${w.off.toFixed(2)}) or in something (${w.wall} ${w.wallAt})`); return h; };
const late = (w) => { if (process.env.LATE) { const H = {}; for (const [, t, e, v] of w.late ?? []) { const k = Math.floor(t); (H[k] ??= []).push(`${e}@${v}`); } for (const k in H) console.log(k, H[k].length, H[k].slice(0, 9).join(" ")); }; };
const tidy = () => P.keeps === null && g.beat === null;

await part('score', () => {
  for (const [n, q] of [['march', WALKING], ['concert', PLAYED]]) { const ends = Object.values(q.notes).map((l) => Math.max(...l.map((e) => e.t + e.d))); S.ok(q.length % 4 === 0 && Math.max(...ends) <= q.length + 2, `the ${n} has whole bars (${q.length / 4})`); }
  S.ok(abs(PLAYED.length * 0.5 - 40) < 0.1, 'the concert lasts 40 s'); S.ok(WALKING.parts.find((p) => p.name === 'A').t * (60 / 128) < 20, 'all of them have come in after 20 s');
});

await part('legs', async () => {
  // At the pace of the march no leg is at its end, and no joint jerks for a single picture.
  await ready; const D = 180 / PI, turn = (q, p, i) => { let d = 0; for (let e = 0; e < 4; e++) d += q[i * 4 + e] * p[i * 4 + e]; return 2 * Math.acos(Math.min(1, abs(d))) * D * 60; };
  for (const v of [PACE, 3.6]) { let worst = 0, torn = 0; for (const seed of [1, 5, 9, 12, 17, 23]) { const w = new Walker((t) => ({ f: t < 0.4 ? 0 : v }), { seed, style: 'parade' }), J = [B.shinR, B.shinL, B.thighR, B.thighL], rate = tempo(v) / 120; let at = 0, q = null, a = null, b = null; for (let i = 0; i < 480; i++) { at += rate / 60; w.m.go.beat = { at, rate, mark: 0 }; const o = w.step(1 / 60).body; if (i > 120 && w.m.feet.some((f) => f.torn)) torn++; const u = q ? J.map((j) => turn(o.q, q, j)) : null; if (u && a && b && i > 150) J.forEach((_, k) => { worst = Math.max(worst, a[k] - Math.max(b[k], u[k])); }); b = a; a = u; q = Float32Array.from(o.q); } }
    S.ok(torn < 5 && worst < (v > 3 ? 420 : 200), `${v} m/s at ${tempo(v).toFixed(0)} beats a minute: no leg at its end (${torn}), no jerk (${worst.toFixed(0)} degrees a second)`); }
});

await part('corner', async () => {
  await go(1150, -604); s.run(1); const b = R.band; S.ok(R.state === 'stand' && b.men.length === 18, 'eighteen of them wait at the corner');
  // A whole round of the light: feet up at green, and nobody goes.
  let up = 0, high = 0; const x0 = b.men.map((m) => m.p.x); let was = false; s.run(62, () => { const l = b.men.filter((m) => { const B = b.people.acts.get(m.p)?.body; return B && B.p[19 * 3 + 1] > 0.15; }).length; high = Math.max(high, l); if (l > 14 && !was) up++; was = l > 14; });
  S.ok(high === 18 && up === 1, `at green all left feet come up, once (${high} feet, ${up})`); S.ok(b.men.every((m, i) => abs(m.p.x - x0[i]) < 0.02), 'and nobody goes');
  const G = b.men[1].p; await s.put(G.x + 1.6, G.z, PI / 2); s.run(0.3); s.said.length = 0; s.tap('KeyE'); s.run(9); S.ok(said('drum major') && said('at three') && g.quests.at('parade') === 1, 'Gil says whom they follow'); s.tap('KeyE'); s.run(1); S.ok(said('Until it gets wet'), 'and the second time, where');
  await s.put(1161, -611.2, PI / 2); s.run(4); s.hold('KeyS', 1); S.ok(R.state === 'stand', 'nobody follows somebody who looks at them');
});

await part('lights', async () => {
  await go(1150, -604); await front(s); let b = R.band; const w = R.crossing(1161, -611.4, 1, 0); S.ok(w >= 0, 'the crossing over Stockton has a light');
  const wait = (red) => { for (let i = 0; i < 70 && (redLeft(U.uTime.value, g.street.net.over[w]) > 6) === red; i++) s.run(1); };
  wait(true); while (redLeft(U.uTime.value, g.street.net.over[w]) > 0) s.run(0.5); await front(s); b = R.band; const x0 = b.men[1].p.x;
  await lead(s, [[1172, -611.6]]); S.ok(b.men[1].p.x < 1155.7 && R.red >= 0, `at red they stop whatever one does (${(b.men[1].p.x - x0).toFixed(1)} m)`);
  let left = 0, right = 0; const f = []; s.run(8, () => { f.push(b.men.map((m) => m.play.face)); left = Math.max(left, Math.min(...b.men.map((m) => m.play.face))); right = Math.min(right, Math.max(...b.men.map((m) => m.play.face))); });
  S.ok(left > 0.7 && right < -0.7, 'and all of them look left and right at once'); let t = 0; while (b.men[1].p.x < 1165 && t++ < 60) s.run(1); S.ok(b.men[1].p.x > 1165 && redLeft(U.uTime.value, g.street.net.over[w]) >= 0, `at green they come after (${t} s)`);
});

await part('stop', async () => {
  await at(1696, -562, 0); const w = watch(s), x = P.x, z = P.z, b = R.band; await lead(s, [[x, z - 26]], { watch: w }); const h0 = span(w.beats); S.ok(R.state === 'follow' && h0.near > 0.95, `they follow, heels within 40 ms of the beat (${(h0.near * 100).toFixed(1)} % of ${h0.n} steps)`); s.run(2.2, () => w.look()); S.ok(b.march.mode === 'mark' && b.mark > 0, 'they mark time');
  let ups = 0, was = 0; const m = b.men[5]; s.run(4, () => { const h = b.people.acts.get(m.p)?.body.p[15 * 3 + 1] ?? 0; if (h > 0.18 && was <= 0.18) ups++; was = h; }); S.ok(ups >= 3 && ups <= 5, `with their feet (${ups} times in 4 s)`);
  s.run(10); S.ok(b.march.practice >= 0, 'after ten seconds somebody practices scales');
  s.input.set('KeyW', true); s.input.set('KeyW', false); await lead(s, [[x, z - 6], [x + 9, z - 6], [x + 9, z - 20], [x - 3, z - 20], [x - 3, z - 2]], { watch: w }); const h = fine(w, 'back through the middle of them and about'); late(w); S.ok(h.near > 0.85, `and there, too (${(h.near * 100).toFixed(1)} % of ${h.n} steps)`);
  s.run(2.5); s.tap('KeyE'); s.run(1); S.ok(said('way back') && R.state === 'stand' && tidy(), 'E sends them home'); await go(1500, -400); S.ok(tidy(), 'and nothing stays behind');
});

await part('run', async () => {
  await at(1696, -562, 0); const w = watch(s), x = P.x, z = P.z, b = R.band; let fast = 0, lag = 0; const o = { watch: w, run: true, until: () => { fast = Math.max(fast, b.march.bpm); lag = Math.max(lag, b.march.lag); return false; } };
  await lead(s, [[x, z - 38], [x + 20, z - 38], [x + 20, z - 20], [x + 4, z - 24]], o); const h = fine(w, 'at a run round corners'); S.ok(fast > 160 && fast < 177, `the music hurries (${fast.toFixed(0)})`); S.ok(lag > 0.3, 'and the tuba falls behind'); late(w); S.ok(h.near > 0.9, `heels within 40 ms (${(h.near * 100).toFixed(1)} % of ${h.n} steps)`);
  S.ok(hypot(b.men[1].p.x - P.x, b.men[1].p.z - P.z) < 6, 'they keep up'); s.run(3); S.ok(b.v === 0, 'and stop');
});

await part('ring', async () => {
  delete D.quests.perpetual; await at(1696, -562, 0); const w = watch(s), b = R.band, x = P.x, z = P.z, q = []; for (let i = 0; i <= 44; i++) { const a = i * 0.16; q.push([x + 3.2 - Math.cos(a) * 3.2, z - 3 - Math.sin(a) * 3.2]); }
  await lead(s, q, { watch: w, near: 0.5, until: () => R.closing > 0.6 }); S.ok(R.closing > 0.6, 'one comes round to the last rank'); const a = P.yaw; await lead(s, [[x + 3.2 + (P.x - x - 3.2) * 2.6, z - 3 + (P.z - z + 3) * 2.6]], { watch: w }); void a;
  S.ok(b.ring > 0 && g.quests.has('perpetual'), `out of it, and it closes (${b.ring.toFixed(1)} m)`); const h0 = b.men[1].p, far = []; s.run(60, (t) => { if (round(t * 60) % 30 === 0) far.push(hypot(h0.x - x - 3.2, h0.z - z + 3)); }); S.ok(Math.max(...far) < 6 && R.band.v > 1.5 && tidy(), `they march round and round (${Math.min(...far).toFixed(1)} to ${Math.max(...far).toFixed(1)} m)`);
  let jump = 0, was = null; s.run(20, () => { if (was) jump = Math.max(jump, hypot(h0.x - was[0], h0.z - was[1])); was = [h0.x, h0.z]; }); S.ok(jump < 0.08, `without a jump at the seam (${(jump * 100).toFixed(1)} cm)`);
  for (const f of g.onEmote) f('clap'); s.run(1); S.ok(!b.ring && R.state !== 'follow', 'until somebody claps'); g.goTo(1150, -604); await go(1150, -604); s.run(1); S.ok(R.state === 'stand' && R.band.men[1].p.x < 1156, 'then they are back at their corner');
});

await part('gone', async () => {
  await at(1696, -562, 0); await lead(s, [[P.x, P.z - 14]]); const Q = QUESTS.find((q) => q.id === 'parade'), told = g.quests.text(Q); await go(300, -1500); s.run(1); S.ok(R.state === 'none' && tidy(), 'after a teleport nobody is there'); S.ok(told.startsWith('They follow you') && g.quests.text(Q).includes('at its light'), 'and the journal does not say that they follow'); await go(1150, -604); s.said.length = 0; s.run(1); const G = R.band.men[1].p; await s.put(G.x + 3, G.z + 3); s.run(3); S.ok(said('It happens to us'), 'and at the corner they say so');
  await at(1696, -562, 0); await lead(s, [[P.x, P.z - 14]]); g.garage.summon('bike'); s.run(0.5); s.input.set('KeyW', true); s.run(12); s.input.set('KeyW', false); S.ok(R.state !== 'follow' && tidy() && said('next light'), 'whoever rides off leaves them behind'); g.garage.leave?.(); s.run(2);
});
await part('lake', async () => {
  // The whole way, from the first word to the last one.
  delete D.quests.parade; delete D.counts['step:parade']; await go(1150, -604); await front(s); s.said.length = 0; const w = watch(s), way = await route(s, [P.x, P.z], [1657, -796]), o = { watch: w, until: () => R.state === 'lake' }; let most = 0, slow = 0, T = 0;
  await lead(s, way, o); let late = 0; for (; late < 90 && R.state === 'follow'; late++) s.run(1, () => w.look()); // a car or a light may have held them up
  S.ok(R.state === 'lake', `at the lake after ${o.t.toFixed(0)} s, the band ${late} s later (${P.x.toFixed(0)}, ${P.z.toFixed(0)}, ${R.state})`); const h = fine(w, 'along Fullerton and under the Drive'); S.ok(h.near > 0.95, `heels on the beat (${(h.near * 100).toFixed(1)} % of ${h.n})`); S.ok(R.tail.many === 4, `others have joined at the back (${R.tail.many})`); S.ok(tidy(), 'the player is free');
  s.run(30, () => { most = Math.max(most, R.phase); }); const y = R.band; S.ok(said('There was a light') && said('years late') && said('play'), 'they talk'); S.ok(R.phase === 2 && y.men.every((m) => m.there), 'and stand in a half circle, playing'); const L = y.men.map((m) => [m.p.x, m.p.z]); let close = 9; for (let i = 0; i < 18; i++) for (let j = 0; j < i; j++) close = Math.min(close, hypot(L[i][0] - L[j][0], L[i][1] - L[j][1])); S.ok(close > 0.8, `nobody in anybody else (${close.toFixed(2)} m)`);
  for (T = 0; T < 60 && R.state !== 'home'; T++) s.run(1); S.ok(R.state === 'home' && g.quests.has('parade') && said('most of them'), 'then the quest is done'); let water = 0; s.run(45, () => { for (const m of y.men) if (!m.p.hidden && s.world.surface(m.p.x, m.p.z).water) water++; }); S.ok(!water, 'on the way home nobody walks into the lake'); s.run(85); S.ok(R.state === 'none', 'and they are gone'); void slow;
  await go(1150, -604); s.run(2); S.ok(R.state === 'none' && !!R.plate, 'the corner is empty but for a plate');
});

await part('water', async () => {
  await go(2110, 580); let best = null; for (let a = 0; a < 6.28; a += 0.1) for (let r = 24; r < 150; r += 2) { const x = 2110 + r * Math.cos(a), z = 580 + r * Math.sin(a), k = [x - 16 * Math.cos(a), z - 16 * Math.sin(a)]; if (s.world.surface(x, z).water) { if ((!best || r < best.r) && straight(s.world, k[0], s.world.surface(...k).y, k[1], k[0] - 9 * Math.cos(a), s.world.surface(...k).y, k[1] - 9 * Math.sin(a))) best = { r, a, k }; break; } }
  await at(...best.k, Math.atan2(-Math.cos(best.a), -Math.sin(best.a))); const w = watch(s), b = R.band; let deep = 0, wet = 0; await lead(s, [[P.x + 45 * Math.cos(best.a), P.z + 45 * Math.sin(best.a)]], { watch: w, most: 60, until: () => { deep = Math.max(deep, ...b.men.map((m) => s.world.surface(m.p.x, m.p.z).water ? s.world.surface(m.p.x, m.p.z).y - m.p.y : 0)); wet = Math.max(wet, b.wet); return false; } }); s.run(6, () => { wet = Math.max(wet, b.wet); });
  S.ok(P.swimming, `the player swims (${P.x.toFixed(0)}, ${P.z.toFixed(0)})`); S.ok(R.state === 'follow' && wet > 0.6, `and they come after, up to the chest (${wet.toFixed(2)})`); S.ok(deep < 1.4, `the hats stay above it (${deep.toFixed(2)} m)`);
});

await part('wall', async () => {
  await at(1696, -562, 0); const b = R.band, x = P.x, z = P.z; await lead(s, [[x, z - 8]]); // up onto something that nobody walks onto, and down again beside it
  const prism = { rings: [[x - 3, z - 13, x + 3, z - 13, x + 3, z - 10, x - 3, z - 10]], z0: 0, z1: s.world.surface(x, z - 11).y + 1.6, minX: x - 3, maxX: x + 3, minZ: z - 13, maxZ: z - 10 }; s.world.collision.moving.push(prism);
  s.input.set('KeyW', true); P.yaw = 0; for (let i = 0; i < 200 && P.y < prism.z1 - 0.1; i++) { s.input.set('Space', i % 20 < 3); s.frame(); } s.input.set('Space', false); s.input.set('KeyW', false); s.run(3); S.ok(P.y > prism.z1 - 0.1 && b.v === 0 && b.men.every((m) => m.p.y < prism.z1 - 1), 'they wait at the foot of a wall');
  await lead(s, [[x + 6, z - 11.5]]); s.run(5); const d = hypot(b.men[1].p.x - P.x, b.men[1].p.z - P.z); S.ok(P.y < prism.z1 - 1 && d < 4, `until one comes down (${d.toFixed(1)} m)`); s.world.collision.moving.splice(s.world.collision.moving.indexOf(prism), 1);
});

const b_ = (R) => R.band.men;
await part('car', async () => {
  // It pulls in between the player and the first rank, and stops there.
  await at(1696, -562, 0); const b = R.band, x = P.x, z = P.z, K = s.world.collision, y = s.world.surface(x, z - 12).y, car = { rings: [[x - 2.4, z - 12.8, x + 2.4, z - 12.8, x + 2.4, z - 12, x - 2.4, z - 12]], z0: y, z1: y + 1.5, minX: x - 2.4, maxX: x + 2.4, minZ: z - 12.8, maxZ: z - 12 }, first = () => Math.min(...b.men.map((m) => m.p.z)); let there = false;
  await lead(s, [[x, z - 20]], { until: () => { if (!there && P.z < car.minZ - 0.45) { there = true; K.moving.push(car); } return false; } }); s.run(1); S.ok(there && first() > car.maxZ + 0.15 && first() < car.maxZ + 3, `they stop in front of a car (${(first() - car.maxZ).toFixed(2)} m)`);
  K.moving.splice(K.moving.indexOf(car), 1); s.run(6); S.ok(first() < car.minZ - 3, 'and go on when it has gone');
});
await part('ramp', async () => {
  // From the street at California Avenue up the ramp to the trail: always along where it rises.
  await go(-3088, 668); s.run(0.3); const W = s.world, way = [[-3083, 669.8]]; let y = W.floor(-3083, 669.8, 6).y; for (let i = 0; i < 110; i++) { const [x, z] = way.at(-1), l = [0, 0.25, -0.25, 0.5, -0.5].map((a) => [x + 1.5, z + a, W.floor(x + 1.5, z + a, y + 0.4).y]).filter((q) => q[2] > y - 0.3 && straight(W, x, y, z, ...[q[0], q[2], q[1]])); const best = l.sort((a, b) => b[2] - a[2] || abs(a[1] - z) - abs(b[1] - z))[0]; if (!best) break; way.push([best[0], best[1]]); y = best[2]; }
  S.ok(way.length > 30 && y > 9, `a ramp up to The 606 (${way.length} paces, ${y.toFixed(1)} m)`); delete D.quests.parade; await s.put(-3088, 669); R.make({ x: -3088, z: 669, yaw: -PI / 2, sign: -1 }); await front(s);
  const w = watch(s), y0 = P.y, o = { watch: w, most: 260 }; let hi = 0; o.until = () => { hi = Math.max(hi, P.y); return false; }; const got = await lead(s, way.filter((p) => p[0] > P.x + 1), o); fine(w, 'up a ramp'); S.ok(got && hi - y0 > 4, `and it leads up (${got}, ${(hi - y0).toFixed(1)} m higher, ${P.x.toFixed(0)}, ${P.z.toFixed(0)}, ${o.t.toFixed(0)} s)`); s.run(4); S.ok(R.state === 'follow' && b_(R).every((m) => abs(m.p.y - P.y) < 2.5) && hypot(b_(R)[1].p.x - P.x, b_(R)[1].p.z - P.z) < 5, 'all of them are up there');
});

await part('hat', async () => {
  D.quests.parade = 1; D.look.hat = 'major'; let got = 0; const tried = [], N = () => g.street.net;
  await go(1150, -604); s.run(1); const lit = []; for (let w = 0; w < N().walks && lit.length < 400; w++) if (N().wk[w] === 2) lit.push(w);
  for (let k = 0; k < 10; k++) {
    const L = N().line(lit[Math.floor((k + 0.5) * lit.length / 10)]), w = lit[Math.floor((k + 0.5) * lit.length / 10)], d = hypot(L.x[L.n - 1] - L.x[0], L.z[L.n - 1] - L.z[0]), tx = (L.x[L.n - 1] - L.x[0]) / d, tz = (L.z[L.n - 1] - L.z[0]) / d; await go(L.x[0], L.z[0]); await s.put(L.x[0] - tx * 1.2, L.z[0] - tz * 1.2, Math.atan2(-tx, -tz)); for (let i = 0; i < 70 && redLeft(U.uTime.value, N().over[w]) > 0; i++) s.run(1); s.run(8.5);
    const ok = R.state === 'follow' && R.band.men.every((m) => hypot(m.p.x - P.x, m.p.z - P.z) < 13); if (ok) got++; tried.push(`${L.x[0].toFixed(0)},${L.z[0].toFixed(0)}:${ok ? 'yes' : R.state}`);
    if (ok && k % 2) { for (const f of g.onEmote) f('clap'); s.run(1.5); if (R.state !== 'bow') got -= 1; s.run(3); P.yaw += PI * 0; }
  }
  S.ok(got >= 9, `with the hat on they are there at ten lights (${got}: ${tried.join(' ')})`); D.look.hat = 'none';
});
S.done();
