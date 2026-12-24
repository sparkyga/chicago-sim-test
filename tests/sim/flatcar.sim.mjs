// Not in service: which train it is, getting on and off at every stop, the ride to Sedgwick, everything that cuts it short, and that the rest of the L goes on as ever.
import { boot, pause, suite, THREE } from './boot.mjs';
import { MONTHS, monthOf } from '../../src/landmarks/trains/flatcar.ts';
import { shut } from '../../src/landmarks/trains/fleet.ts';

const t = suite('flatcar'), at = (month, day, h, m = 0) => new Date(Date.UTC(2026, month - 1, day, h + (month > 3 && month < 11 ? 5 : 6), m)), DAY = { 12: 10, 1: 20, 5: 4, 7: 1, 10: 20, 11: 26, 6: 12 };
const s = await boot({ settings: { life: 1 } }), { player: P, game: g, store } = s, T = g.trains, F = T.fleet, L = T.lines[1], H = L.halts, R = T.ride, C = T.crowd, dt = 1 / 30; let RUN = 400;
const flat = T.flat, errors = []; { const was = console.error; console.error = (...a) => { errors.push(a.map(String).join(' ').slice(0, 200)); was(...a); }; }
const time = (d) => { s.conditions.time = d; s.run(0.6, undefined, dt); }, clock = (sec, run = RUN) => { F.clock = L.phase + run * T.HEADWAY + sec; };
const mine = () => F.list.find((tr) => tr.line === L && tr.run === RUN), st = (id) => T.stations.find((q) => q.plan.id === id);
/** On the platform in front of the gate of the flatcar, `after` seconds after it has come to a stand. */
const meet = async (h, after = 2) => {
  if (R.trip) R.end(); RUN += 4; /* one that nobody has stood in the way of */ const id = H[h].id, S = st(id);
  await s.go(...S.world(...S.plan.door)); for (let i = 0; i < 200 && !g.sites.live.has(`station:${id}:near`); i++) { s.frame(dt); if (i % 20 === 0) await pause(); }
  clock(H[h].from + after); s.input.active = true; F.update(0); const tr = mine(), q = {}; L.car(F.constructor.carAt(tr, tr.flat < 0 ? 2 : tr.flat), q);
  const c = Math.cos(q.a), n = Math.sin(q.a), z = 2.2 * tr.side; P.x = q.x + 3.55 * c + z * n; P.z = q.z - 3.55 * n + z * c; P.y = q.y + 1.12; P.vx = P.vy = P.vz = 0; P.yaw = q.a - Math.PI / 2 + (Math.PI / 2) * tr.side; g.prompts.only = null;
  s.run(0.1, undefined, dt); return tr;
};
const ride = (sec) => s.run(sec, undefined, dt), left = () => { const w = flat.now.rig?.month.world, b = g.stage.scene.children.filter((o) => o.name === 'flatcar').length; return { b, w: !!w }; };
const onPlat = (id) => { const S = st(id), [x, z] = S.local(P.x, P.z), q = S.on(x, z); return !!q && Math.abs(P.y - S.height(q, x, z)) < 0.1; };

// ---- which train it is ----
time(at(12, 10, 19));
{ let n = 0, bad = 0; for (let run = 0; run < 40; run++) { const f = L.flat(run, 300); if (f >= 0) { n++; if (run % 4 || f !== 2) bad++; } } t.ok(n === 10 && !bad, `every fourth train of the Brown Line to the Loop, its third car: ${n} of 40`); }
{ const h = []; for (const q of [16.9, 17.2, 20, 22.9, 23.1, 3, 12]) { s.conditions.time = at(12, 10, Math.floor(q), Math.round((q % 1) * 60)); flat.look = 0; flat.update(0); h.push(L.flat(RUN, 60) >= 0 ? 1 : 0); } t.ok(h.join('') === '0111000', `from five until eleven: ${h.join('')}`); }
t.ok(T.lines.every((l) => l === L || l.flat(RUN, 100) < 0), 'no other line has one');
{ const m = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => monthOf(at(k, 15, 19))), has = Object.keys(MONTHS).map(Number); t.ok(m.every((k, i) => has.includes(k) && (!has.includes(i + 1) || k === i + 1)), `the scene of each month: ${m.join(' ')}`); }

// ---- boards ----
time(at(12, 10, 19));
{
  const S = st('diversey'); await s.go(...S.world(...S.plan.door)); s.run(1, undefined, dt);
  const { Boards } = await import('../../src/landmarks/trains/furnish.ts'), b = new Boards(S, T.lines), i = S.plan.plats.findIndex((p) => p.lo === 1 || p.hi === 1), h = H.find((q) => q.id === 'diversey'), seen = [];
  for (const before of [560, 400, 250, 100, 20, -5]) { let w = ''; for (const o of [0, 5]) { b.wait = 0; b.update(1, L.phase + RUN * T.HEADWAY + h.from - before + o); if (!/true/.test(w)) w = b.shown[i]; } seen.push(w); }
  t.ok(seen.every((w) => /true/.test(w)) && /1,9 min,true/.test(seen[0]) && /1,7 min,true/.test(seen[1]) && /1,4 min,true/.test(seen[2]) && /1,2 min,true/.test(seen[3]) && /Due,true/.test(seen[4]) && /Now,true/.test(seen[5]), `the board counts its minutes: ${seen.join(' | ')}`);
}

// ---- on and off at every stop ----
let on = 0, off = 0, dark = 0;
for (let h = 0; h < H.length - 1; h++) {
  const tr = await meet(h), label = g.prompts.current?.label; s.tap('KeyE'); ride(0.1);
  if (label === 'Get on' && R.trip?.deck && R.trip.car === 2) on++; else console.log(H[h].id, label, tr.flat, !!R.trip);
  for (const i of [1, 3]) if (shut(tr, i)) dark++;
  s.tap('KeyE'); ride(0.1); if (!g.act && onPlat(H[h].id)) off++; else console.log('off', H[h].id);
}
t.ok(on === H.length - 1 && off === on && dark === 2 * on, `on and off again at ${on} stops`);
{ const tr = await meet(4), q = {}; let n = 0; for (const i of [1, 3]) { L.car(F.constructor.carAt(tr, i), q); const z = 2.2 * tr.side, c = Math.cos(q.a), k = Math.sin(q.a); P.x = q.x + 3.55 * c + z * k; P.z = q.z - 3.55 * k + z * c; s.run(0.1, undefined, dt); if (!g.prompts.current || !/Board|Get on/.test(g.prompts.current.label)) n++; } t.ok(n === 2, 'the dark cars beside it stay shut'); }

// ---- the whole ride, in every month ----
for (const m of Object.keys(MONTHS).map(Number)) {
  store.data.quests.flatcar = 0; delete store.data.counts[`flatcar:${m}`]; time(at(m, DAY[m], 19)); s.said.length = 0;
  await meet(m === 12 ? 4 : 7); s.tap('KeyE'); ride(0.2); const deck = R.trip?.deck; if (!deck) { t.ok(false, `${m}: aboard`); continue; }
  // Somebody who walks around, sits down, gets up, looks around and presses everything there is, all the way.
  const r = ((k) => () => (k = (k * 16807) % 2147483647) / 2147483647)(m * 77 + 5); let out = 0, sat = 0, did = 0, steps = 0, nan = 0, asked = 0;
  for (let k = 0; k < 4400 && R.trip; k++) {
    if (k % 12 === 0) { for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) s.input.set(c, r() < 0.3 && R.trip.tr.halt < 0 && L.next(R.trip.tr.t) >= 0); P.yaw += (r() - 0.5) * 2; }
    if (R.trip.tr.halt >= 0) for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) s.input.set(c, false);
    if (R.trip.tr.halt < 0 && k % 45 === 7) { s.input.set('KeyE', true); s.frame(dt); s.input.set('KeyE', false); did++; }
    if (k % 170 === 90) { s.input.set('Space', true); s.frame(dt); s.input.set('Space', false); if (R.trip?.seat >= 0) sat++; }
    if (g.asks) { asked++; g.answer(0); await pause(); }
    ride(0.12); steps++; if (k % 5 === 0) await pause();
    const q = R.trip; if (!q) break; if (Math.abs(q.x) > 7 || Math.abs(q.z) > 1.12 && q.tr.halt < 0 && q.seat < 0) out++;
    if (![P.x, P.y, P.z, P.yaw, g.stage.camera.position.x].every(Number.isFinite)) nan++;
  }
  for (const c of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) s.input.set(c, false);
  const here = onPlat('sedgwick'); if (!here) console.log('got off at', steps * 0.12, P.x, P.y, P.z, s.said.slice(-4)); ride(0.5);
  t.ok(here && !out && !nan && store.data.counts[`flatcar:${m}`] === 1 && store.data.quests.flatcar && !g.act, `month ${m}: to Sedgwick, ${did} presses, sat ${sat} times, ${asked} questions, off at the end`);
  ride(45); // what happens when it has gone
  if (m === 12) t.ok(s.said.some((w) => /roofs later/.test(w)) && s.said.some((w) => /have you been good|Candy cane/i.test(w)) && s.said.some((w) => /Watch the roofs/.test(w)), `December has its lines: ${s.said.filter((w) => /Santa/.test(w)).length}`);
}
t.ok(store.data.counts['flatcar:cap'] || Object.keys(MONTHS).length < 2, 'the cap comes with the second month');

// ---- cut short ----
time(at(12, 10, 19));
const bare = () => !g.act && !R.trip && !C.hail && Math.abs(g.stage.zoom) < 0.5;
{ await meet(5); s.tap('KeyE'); ride(25); await s.go(1246, -1500); ride(0.5); const a = bare(); ride(3); t.ok(a && !left().b, `a teleport in the middle leaves nothing: ${JSON.stringify(left())}`); }
{ await meet(6); s.tap('KeyE'); ride(26); s.input.active = false; const c = F.clock; ride(5); const held = Math.abs(F.clock - c) < 0.01; s.input.active = true; ride(1); t.ok(held && !!R.trip, 'it waits while a menu is open'); }
{ const run = R.trip.tr.run; s.conditions.time = at(12, 10, 23, 10); ride(2); const a = R.trip?.tr.flat === 2 && !!R.trip.deck; ride(90); t.ok(a && R.trip?.tr.run === run && R.trip.tr.flat === 2, 'eleven o’clock comes while aboard: this one goes on'); s.conditions.time = at(12, 10, 19); ride(1); }
{ const ms = Object.keys(MONTHS).map(Number); let ok = 0; for (const m of ms) { s.conditions.time = at(m, DAY[m], 19); ride(1.2); const d = flat.now.rig, q = R.trip; if (q && d?.month.id === m && (q.seat >= 0 || q.deck.free(q.x, q.z) || q.tr.halt >= 0)) ok++; else console.log('season', m, d?.month.id, q?.x, q?.z, q?.seat); } t.ok(ok === ms.length && g.stage.scene.children.filter((o) => o.name === 'flatcar').length === 1, `the month changes under one's feet: ${ok} of ${ms.length}`); if (R.trip) R.end(); }
{ time(at(12, 10, 19)); await meet(7); s.tap('KeyE'); ride(5); await s.go(1246, -1500); ride(1); const none = !flat.now.rig; await meet(0); ride(1); t.ok(none && flat.now.rig?.month.id === 12, `taken down out of sight, and put up again: ${none} ${flat.now.rig?.month.id}`); }

// ---- the other trains ----
{
  time(at(12, 10, 19)); const S = st('fullerton'); await s.go(...S.world(...S.plan.door)); clock(500); let gap = 1e9;
  for (let k = 0; k < 900; k++) { if (k % 300 === 0) s.frame(dt); F.update(1 / 3); flat.update(1 / 3); const l = F.list.filter((tr) => tr.line === L).sort((a, b) => a.s - b.s); for (let i = 1; i < l.length; i++) gap = Math.min(gap, l[i].s - l[i - 1].s - ((l[i].cars + l[i - 1].cars) / 2) * 14.95); }
  t.ok(gap > 120, `trains keep their distance: ${gap.toFixed(0)} m at least`);
}
{ time(at(12, 10, 12)); clock(H[6].from + 3); s.run(1, undefined, dt); const tr = mine(); t.ok(!tr || tr.flat === -1, 'by day it is a train like any other'); }

// ---- cost ----
for (const m of Object.keys(MONTHS).map(Number)) {
  time(at(m, DAY[m], 19)); await meet(4, 3); s.run(0.5, undefined, dt); const r = flat.now.rig; let tri = 0, calls = 0; const count = (o) => o.traverse((q) => { if (!(q.isMesh || q.isPoints) || !q.visible) return; const n = (q.geometry.index?.count ?? q.geometry.attributes.position.count) / 3; if (q.isMesh) tri += n * (q.isInstancedMesh ? q.count : 1); if (!q.isInstancedMesh || q.count) calls++; });
  count(r.group); count(r.month.world); const t0 = performance.now(); for (let i = 0; i < 300; i++) flat.update(1 / 60); const ms = (performance.now() - t0) / 300;
  t.ok(tri < 25000 && calls <= 12 && ms < 1, `month ${m}: ${Math.round(tri)} triangles in ${calls} draw calls, ${ms.toFixed(2)} ms a frame`);
}
t.ok(!errors.length, `no errors ${errors.slice(0, 3).join(' / ')}`);
void THREE;
t.done();
