// The player who stands: what they do fits the place, nothing comes twice within two minutes, and no joint jumps.
//   WHERE=1 names what was done where; PLACE=platform looks at one place only
import { boot, pause, suite } from './boot.mjs';
import { ready } from '../../src/anim/clips';
import { HERE, PLACES } from '../../src/anim/fidgets';
import { moveOf } from '../../src/anim/gait';
import { B, N } from '../../src/anim/rig';

await ready;
const t = suite('pastime'), s = await boot({ radius: 140 }), { game: G, player: P, conditions: C, world: W } = s, A = G.avatar, M = A.mover, names = Object.keys(B), T = G.pastime;
s.store.data.camera.foot = 'third'; { const m = Object.values(PLACES).flat().filter((n) => { try { return !(moveOf(n).length > 1); } catch { return true; } }); t.ok(!m.length, `everything that fits a place is there (${Object.keys(HERE).length} new things) ${m}`); }
const log = [], soon = [], fell = []; let clock = 0; { const last = new Map(), pick = M.another; M.another = (l) => { const n = pick(l); if (n) { log.push([n, [...T.here]]); const k = n.replace('track2', 'track'); const now = T.now; /* the clock of the game: the seconds between two places count, too */ if (last.has(k) && now - last.get(k) < 120) soon.push(`${k} after ${(now - last.get(k)).toFixed(1)} s`); last.set(k, now); } return n; }; }
const was = new Float32Array(N * 3), v = new Float32Array(N * 3); let worst = [0, ''], n = 0; const jumps = new Map();
function watch(dt = 1 / 30) { clock += dt; const p = A.body.p; if (n > 1) for (let e = 0; e < N * 3; e += 3) { const x = p[e] - was[e], y = p[e + 1] - was[e + 1], z = p[e + 2] - was[e + 2], j = Math.hypot(x - v[e], y - v[e + 1], z - v[e + 2]); const k = `${log.at(-1)?.[0]} ${names[e / 3]}`; if (j > 0.06 && j > (jumps.get(k)?.[0] ?? 0)) jumps.set(k, [j, clock.toFixed(1), M.act?.t?.toFixed(2)]); if (j > worst[0]) worst = [j, `${names[e / 3]} in ${log.at(-1)?.[0]}`]; v[e] = x; v[e + 1] = y; v[e + 2] = z; } was.set(p); n++; }
/** Stand somewhere for two minutes and a half and say what was done. */
async function stay(place, x, z, yaw, o = {}) {
  if (process.env.PLACE && process.env.PLACE !== place) return [];
  await s.put(x, z, yaw); if (o.y) { P.y = o.y; P.eyeY = o.y + 1.66; for (let i = 0; i < 60; i++) { P.vy = 0; await pause(5); s.frame(); if (i < 40) { P.y = o.y; P.x = x; P.z = z; } } }
  P.yaw = yaw; G.faceYaw = yaw; s.run(1.2); if (o.run) { M.work = 0.8; T.ran = -1e9; T.done.clear(); } n = 0; const from = log.length; s.run(o.long ?? 150, () => watch(), 1 / 30);
  const l = log.slice(from), fit = l.filter(([m]) => PLACES[place].includes(m)).length; if (process.env.WHERE) console.log(`     ${place} at ${P.x.toFixed(1)}, ${P.y.toFixed(1)}, ${P.z.toFixed(1)}${P.swimming ? ' swimming' : ''}${G.act ? ' act' : ''} next ${M.next.toFixed(1)}: ${T.here} | ${l.map(([m]) => m).join(' ')}`);
  if (!T.here.includes(place) && !o.run) fell.push(`${place} is ${T.here}`); if (fit < (o.least ?? 2)) fell.push(`${place}: ${fit} of ${l.length} fit`); return l;
}
const set = (o) => Object.assign(C, { cloud: 0.2, rain: 0, snow: 0, snowCover: 0, wind: [2, 0], time: new Date('2026-05-12T10:00:00-05:00') }, o);
// The shore: from the park toward the lake until there is water.
set(); await s.put(1100, -1900, 0); { let x = 1100; for (let k = 0; k < 8; k++) { let d = 0; while (d < 130 && ![27, 28, 29].includes(W.surface(x + d, -1900).cls)) d++; if (d < 130) { x += d; break; } x += 120; await s.put(x, -1900, 0); } await stay('water', x - 4, -1900, -Math.PI / 2); }
await s.put(-51.5, -2226.8, 0); for (let i = 0; i < 600 && !(G.street?.walkers?.doors.length > 3); i++) { s.frame(); await pause(5); }
{ // a shop, and an apartment house, whose door is no shop window
  const home = G.street.walkers.doors.filter((q) => q.out > 0.93 && q.out <= 1); t.ok(G.street.walkers.doors.some((q) => q.out < 0.93) && home.every((q) => !G.street.walkers.shop(q.x, q.z, 0.05)), `shops are told from apartment houses (${home.length} of those here)`);
  const d = G.street.walkers.doors.filter((q) => q.out < 0.93).find((q) => { const x = q.x + q.ox * 1.4, z = q.z + q.oz * 1.4, y = W.surface(x, z).y, r = W.collision.resolve(x, z, y, y + 1.7, 0.4, 0.35); return Math.hypot(r.x - x, r.z - z) < 0.01; }); await stay('shop', d.x + d.ox * 1.3, d.z + d.oz * 1.3, Math.atan2(d.ox, d.oz)); }
{ const S = G.trains.stations.find((q) => q.plan.id === 'belmont'), p = S.plan.plats[0]; await s.put(S.plan.x, S.plan.z, 0); // not where a flight of stairs comes up
  for (let u = (p.from + p.to) / 2; u < p.to; u += 2) { const [a, b] = S.span(p, u), m = (a + b) / 2, [x, z] = S.world(u, m), y = S.height(p, u, m); if (Math.abs(W.floor(x, z, y + 0.4).y - y) < 0.05) { await stay('platform', x, z, S.yaw(0, 1), { y: y + 0.05 }); break; } } }
set({ rain: 0.7, cloud: 1 }); await stay('rain', -150, -3300, 0);
set({ time: new Date('2026-01-20T10:00:00-06:00'), snowCover: 0.8 }); await stay('cold', -150, -3300, 0);
set({ time: new Date('2026-07-20T14:00:00-05:00') }); await stay('hot', -150, -3300, 0);
set({ time: new Date('2026-05-12T23:30:00-05:00') }); await stay('night', -150, -3300, 0, { least: 1 });
set();
if (!process.env.PLACE || process.env.PLACE === 'run') { const r = await stay('run', -150, -3300, 0, { run: true, long: 25, least: 1 }); t.ok(PLACES.run.includes(r[0]?.[0]), `who has run catches their breath first: ${r[0]?.[0]}`); }
t.ok(!fell.length, `what they do fits the place ${fell.join('; ')}`);
t.ok(!soon.length, `${log.length} things in ${(clock / 60).toFixed(0)} minutes, ${new Set(log.map(([m]) => m)).size} different ones, none twice within two minutes ${soon.join('; ')}`);
t.ok(worst[0] < 0.25, `no joint changes its speed by more than ${(worst[0] * 100).toFixed(1)} cm from one picture to the next at 30 a second (${worst[1]})`);
if (process.env.WHERE) for (const [k, l] of [...jumps].sort((a, b) => b[1][0] - a[1][0]).slice(0, 14)) console.log(`     ${k} ${l}`);
t.done();
