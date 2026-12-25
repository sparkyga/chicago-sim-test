// What people of the street do besides walking (src/landmarks/street/doings.ts): enough of it and not too much, nobody the same as everybody, nobody talks to the air, umbrellas come with the rain, and their joints stay whole.
import { boot, dice, suite } from './boot.mjs';
import { STYLES } from '../../src/anim/gait.ts';
import { B } from '../../src/anim/rig.ts';

Math.random = dice(Number(process.env.SIM_SEED ?? 4));
const t = suite('passersby'), s = await boot({ radius: 200, settings: { life: 2, weather: 'clear', season: 'summer', time: 'noon' } }), { game: g, player: P } = s, L = g.street;
for (let i = 0; i < 400 && !L.ready; i++) { s.frame(); await new Promise((r) => setTimeout(r, 5)); }
const F = L.walkers, DT = 1 / 30, saw = new Map(), add = (k) => saw.set(k, (saw.get(k) ?? 0) + 1), stops = new Map(), bad = { alone: [], slide: [], fast: [], hold: [] }, sums = { all: 0, still: 0, over: 0, near: 0 }, ms = [], aside = [], near = new Map(), walks = new Map(), idle = new Map(), kinds = new Set(); let lit = 0, waits = 0, early = 0, pairs = 0, tight = 9;
let eager = false;
const watch = (secs, wet) => {
  const was = new Map();
  s.run(secs, () => {
    ms.push(L.ms);
    for (const w of F.all) if (w.slot && w.wait > 2.5) { waits++; if (w.early > 0) early++; for (const u of F.all) if (u !== w && u.slot && u.wait > 2.5 && Math.hypot(u.p.x - w.p.x, u.p.z - w.p.z) < 3.5) { pairs++; tight = Math.min(tight, Math.hypot(u.p.x - w.p.x, u.p.z - w.p.z)); } }
    // As in the browser suite `sidewalk`, but with what they were doing.
    for (const w of F.all) { const e = walks.get(w), N = L.net, c = N.over[w.walk]; walks.set(w, w.walk); if (e === undefined || e === w.walk || N.wk[w.walk] !== 2) continue; const a = (((L.traffic.time - (c >> 3) * 1.875 - [0, 30, 0, 20, 40, 0, 38, 0][c & 7]) % 60) + 60) % 60; lit++; if (a < [25, 25, 15, 15, 15, 33, 17, 25][c & 7] + 3) near.set(`crosses on red ${w.p.x.toFixed(0)},${w.p.z.toFixed(0)} after ${w.own.last || 'nothing'}`, 1); }
    for (const w of F.all) { const o = idle.get(w), m = o ? Math.hypot(w.p.x - o[0], w.p.z - o[1]) : 1, n = m < 0.004 && !w.way ? (o?.[2] ?? 0) + DT : 0; idle.set(w, [w.p.x, w.p.z, n]); if (n > 62) near.set(`stands for a minute ${w.p.x.toFixed(0)},${w.p.z.toFixed(0)} ${w.own.stop?.what ?? 'walks'}`, 1); }
    if (!wet) for (let a = 0; a < F.all.length; a++) { const w = F.all[a], q = w.p, say = (v) => `${v.own.stop ? (v.own.stop.to ? 'to ' : '') + v.own.stop.what : v.way ? v.doing : v.wait > 0 ? (v.early > 0 ? 'steps off' : 'waits') : 'walks'}${v.own.jogs ? ' fast' : ''}${v.mate ? ' in two' : ''}`; if (w.ghost || w.spot) continue;
      const near2 = (u) => { for (const m of [w.p, w.mate, w.third]) for (const o of [u.p, u.mate, u.third]) if (m && o && Math.hypot(m.x - o.x, m.z - o.z) < 0.4) return true; return false; };
      for (let b = a + 1; b < F.all.length; b++) { const u = F.all[b]; if (!u.ghost && !u.spot && Math.abs(u.p.x - q.x) < 3 && Math.abs(u.p.z - q.z) < 3 && Math.abs(u.p.y - q.y) < 1.5 && near2(u)) { const k = `${say(w)} + ${say(u)}`; near.set(k, (near.get(k) ?? 0) + 1); } }
      if (!w.way) { const n = F.nearest(q.x, q.z, [w.walk]); if (n && n.d > 1.7) { const k = `off ${say(w)}`; near.set(k, `${Math.max(parseFloat(near.get(k)) || 0, n.d).toFixed(2)} m from the middle at ${q.x.toFixed(1)},${q.z.toFixed(1)}, ${Math.min(w.s, w.line.len - w.s).toFixed(1)} m from the corner`); } } }
    for (const w of F.all) {
      const o = w.own, p = w.p; if (eager) o.next = Math.min(o.next, 0.6);
      if (!(Math.hypot(p.x - P.x, p.z - P.z) < 45) || w.way) { was.delete(w); continue; }
      if (!eager) { sums.all++; if (o.stop) sums.still++; } if (o.near && !eager) { sums.near++; if (p.over) sums.over++; }
      const k = o.stop && !o.stop.to ? o.stop.what : ''; if (k && o.stop.t < DT * 1.5) { const n = F.nearest(p.x, p.z, [w.walk]); if (k !== 'sky' && n) aside.push(n.d); } if (k && o.stop.t < DT * 1.5) stops.set(k, (stops.get(k) ?? 0) + 1); if (o.near) for (const k of [o.name, o.aside && `+${o.aside}`, o.jogs && 'jog', p.led && 'hand']) if (k) kinds.add(k); if (o.near && !eager) { add(o.name || '-'); if (o.aside) add(`+${o.aside}`); if (o.jogs) add('jog'); if (p.led) add('hand'); }
      if (k === 'chat' && !(o.stop.o ?? w.mate)) bad.alone.push(p.phase.toFixed(2));
      if (k === 'chat' && o.stop.o && Math.hypot(o.stop.o.p.x - p.x, o.stop.o.p.z - p.z) > 1.7) bad.alone.push(`${p.phase.toFixed(2)} far`);
      const q = was.get(w); if (q && k && q[2] && Math.hypot(p.x - q[0], p.z - q[1]) > 0.01) bad.slide.push(k); was.set(w, [p.x, p.z, !!k]);
      const a = F.people.acts.get(p); if (a && !wet && p.led?.at([0, 0, 0]) && w.mate?.led?.at([0, 0, 0])) { const m = F.people.acts.get(w.mate); if (m && a.pull > 0.95 && m.pull > 0.95) { /* not while they still reach for each other */ const R = (e, z) => { const b = e.body.p, i = (z ? B.handL : B.handR) * 3, c = Math.cos(e.who.yaw + Math.PI / 2), n = Math.sin(e.who.yaw + Math.PI / 2), k2 = e.who.scale; return [e.who.x + (b[i] * c + b[i + 2] * n) * k2, e.who.y + b[i + 1] * k2, e.who.z + (-b[i] * n + b[i + 2] * c) * k2]; }, x = R(a, 1), y = R(m, 0); bad.hold.push(Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])); } }
    }
  }, DT);
};
const spots = [[-51.5, -2226.8], [85, -590], [-2190, 1160]], each = Number(process.env.SIM_SECS ?? 60);
// Where the people are: every ten seconds beside another one of them, a few steps off.
for (const [x, z] of spots) { await s.put(x, z, 1); for (let k = 0; k < each / 10; k++) { const l = F.all.filter((w) => !w.way && Math.hypot(w.p.x - x, w.p.z - z) < 90), n = (w) => F.all.filter((q) => Math.hypot(q.p.x - w.p.x, q.p.z - w.p.z) < 18).length, w = l.sort((a, b) => n(b) - n(a))[k % 3]; if (w) { P.x = w.p.x + 5; P.z = w.p.z + 5; P.y = g.world.surface(P.x, P.z).y; P.vx = P.vz = 0; } watch(10); } }
// And once more with people who cannot walk far without something: enough stops of every kind to look at.
const calm = ms.length; eager = true; for (const [x, z] of spots) { await s.put(x, z, 1); s.run(2); watch(60); }
const list = (m) => [...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '), mid = ms.sort((a, b) => a - b)[ms.length >> 1];
console.log(`     ${(sums.all / calm).toFixed(1)} within 45 m, ${(sums.near / calm).toFixed(1)} close by, hour ${L.hour.toFixed(1)}, ${F.doors.length} doors\n     stops: ${list(stops)}\n     habits (pictures of people close by): ${list(saw)}`);
t.ok(stops.size >= 4, `they stop for ${stops.size} different things`);
t.ok(kinds.size >= 8, `${kinds.size} different things on the way`);
t.ok(sums.still / sums.all > 0.02 && sums.still / sums.all < 0.3, `${(100 * sums.still / sums.all).toFixed(0)}% of them stand for something, the others walk`);
{ const p = { folk: { wear: 0 }, scale: 1, phase: 0.5 }; let none = 0; for (let k = 0; k < 600; k++) if (!F.doings.own(p).name) none++; t.ok(none > 100 && none < 300, `of 600 ${none} have nothing in their hands`); }
t.ok(!near.size, `nobody runs into anybody, leaves the sidewalk, stands for a minute or crosses on red (${lit} crossings with a light): ${[...near].map(([k, n]) => `${k} ${n}`).join(', ')}`);
t.ok(waits > 100 && tight > 0.5, `at red lights everybody has a place: ${(waits * DT).toFixed(0)} s of waiting, ${(pairs * DT / 2).toFixed(0)} s of them in company, never closer than ${tight === 9 ? '-' : (tight * 100).toFixed(0)} cm; stepped off early for ${(early * DT).toFixed(1)} s`);
t.ok(!bad.alone.length, `nobody talks to the air ${[...new Set(bad.alone)].slice(0, 5).join()}`);
t.ok(!bad.slide.length, `whoever stands does not slide ${[...new Set(bad.slide)].join()}`);
bad.hold.sort((a, b) => a - b); if (bad.hold.length > 60) t.ok(bad.hold[Math.floor(bad.hold.length * 0.8)] < 0.12, `hands that hold each other are together: ${(100 * bad.hold[bad.hold.length >> 1]).toFixed(0)} cm in the middle, ${(100 * bad.hold[Math.floor(bad.hold.length * 0.8)]).toFixed(0)} cm in eight of ten pictures`);
aside.sort((a, b) => a - b); console.log(`     aside: ${aside.map((v) => v.toFixed(1)).join(' ')} m`); t.ok(aside.filter((v) => v > 0.6).length >= 0.6 * aside.length, `who stops steps aside: ${aside.filter((v) => v > 0.6).length} of ${aside.length} stand more than 60 cm from the middle of the sidewalk`);
t.ok(mid < 1.5, `${mid.toFixed(2)} ms a frame`);
// Three who belong together: the last one keeps up, stays on the ground and out of the others.
{ await s.put(...spots[1], 1); s.run(3); const real = F.rnd; const T3 = []; for (const l of F.around) { if (T3.length > 5 || L.net.wk[l] !== 0 || L.net.line(l).len < 30) continue; F.rnd = () => 0.21; const w = F.add(l, 12, true); F.rnd = real; if (w?.third) { w.own.stop = null; T3.push(w); } }
  let far = 0, close = 9, up = 0, seen = 0; s.run(25, () => { for (const w of T3) { if (!F.all.includes(w)) continue; seen++; const d = Math.hypot(w.third.x - w.p.x, w.third.z - w.p.z), e = Math.hypot(w.third.x - w.mate.x, w.third.z - w.mate.z); far = Math.max(far, d); close = Math.min(close, d, e); up = Math.max(up, Math.abs(w.third.y - g.world.floor(w.third.x, w.third.z, w.third.y + 0.6).y)); } }, DT);
  t.ok(T3.length >= 3 && seen > 500 && far < 3.2 && close > 0.38 && up < 0.35, `${T3.length} groups of three stay together: at most ${far.toFixed(1)} m apart, never closer than ${(close * 100).toFixed(0)} cm, feet ${(up * 100).toFixed(0)} cm from the ground at worst`); }
// Nobody looks like somebody close by, and the rare things stay rare.
{ await s.put(...spots[0], 1); s.run(4); const l = F.all.flatMap((w) => [w.p, w.mate, w.third]).filter(Boolean), twins = l.filter((p, i) => l.some((q, j) => j < i && q.folk.top === p.folk.top && Math.hypot(q.x - p.x, q.z - p.z) < 40)).length, rare = ['flowers', 'pizza', 'ice', 'reads', 'case'].map((n) => F.all.filter((w) => w.own.name === n).length);
  t.ok(l.length > 5 && twins <= 0.08 * l.length && Math.max(...rare) <= 1, `${l.length} people about: ${twins} in the same top as somebody within 40 m, ${rare.reduce((a, b) => a + b)} with something rare, never two with the same`); }
// Two on a bench: both sit, both talk, both get up and walk on.
{ await s.put(-2251, 1262, 1); s.run(3); const a = F.seats.find((q) => F.seats.some((o) => o !== q && !o.who && !q.who && Math.hypot(o.x - q.x, o.z - q.z) < 1.1) && Math.hypot(q.x - P.x, q.z - P.z) < 20), b = a && F.seats.find((o) => o !== a && Math.hypot(o.x - a.x, o.z - a.z) < 1.1);
  let sat = 0, talk = 0, off = 9, up = false; if (b) { const n = F.nearest(a.x, a.z, F.around), fx = -Math.sin(a.yaw), fz = -Math.cos(a.yaw), y = g.world.surface(a.x, a.z).y, w = F.make(a.x + fx * 2, y, a.z + fz * 2, n.walk, true, L.net.line(n.walk), n.s), real = F.rnd; F.rnd = () => 0.5; F.pair(w); F.rnd = real; w.own.stop = null; w.own.hands = false; a.who = b.who = w; w.spot = a; w.spot2 = b; w.way = [a.x + fx * 0.62, a.z + fz * 0.62]; w.doing = 'sit'; w.rest = 22;
    s.run(40, () => { if (w.p.mode === 'sit' && w.mate.mode === 'sit') { sat++; if (w.own.talk >= 0) talk++; if (w.own.sat > 5 && w.own.sat2 > 5 && w.rest > 2) off = Math.min(off, 1.5 - Math.hypot(w.mate.x - b.x, w.mate.z - b.z)); } if (!w.way && w.p.mode === 'walk' && w.mate.mode === 'walk' && sat) up = true; }, DT); }
  t.ok(sat > 300 && talk > 200 && off > 1.45 && up, `two on a bench sit ${(sat * DT).toFixed(0)} s, talk ${(talk * DT).toFixed(0)} s and walk on ${up}`); }
const sky = (rain) => { s.conditions.rain = rain; };
sky(1); s.run(2); const wet = () => F.all.filter((w) => w.own.name === 'brolly').length / Math.max(1, F.all.length); s.run(32, null, DT); const up = wet(); const list0 = [...STYLES.plain.fidget];
sky(0); s.run(45, null, DT); const dry = wet();
t.ok(list0.includes('idle:wipe') && list0.length >= 5 && !STYLES.plain.fidget.includes('idle:wipe') && STYLES.plain.fidget.length > 10, `whoever stands in the rain, the player too, wipes the face and holds a hand out (${list0.length} things, ${STYLES.plain.fidget.length} when it is dry)`);
t.ok(up > 0.25 && dry < 0.2, `umbrellas: ${(100 * up).toFixed(0)}% in the rain, ${(100 * dry).toFixed(0)}% some time after it`);
t.done();
