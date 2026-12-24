// Party of seventeen: every sea lion in its place, from three sides, by key and by wave, and the way home. The choir and the eighteenth are in seventeen-song.
//   ONLY=4,9 node tests/sim/run.mjs seventeen
import { boot, pause, suite } from './boot.mjs';
import { heard } from '../../src/landmarks/seventeen/lion';
import { OUT } from '../../src/landmarks/seventeen/outing';
import { STRAYS } from '../../src/landmarks/seventeen/plan';
import { POSTURES, Sealion } from '../../src/anim/sealion';
import { sealion } from '../../src/landmarks/seventeen/body';
import { U } from '../../src/render/materials';
import { HELD, TAKEN } from '../../src/landmarks/musicbox/show';

const t = suite('seventeen'), s = await boot({ radius: 160, time: '2026-07-10T13:00:00-05:00', save: { xp: 5000 } }), { game: G, player: P, world: W, store, conditions } = s, C = store.data.counts, only = process.env.ONLY?.split(',').map(Number);
const { hypot, atan2, PI, cos, sin } = Math, some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}` : ''), offered = () => G.prompts.current?.label ?? '';

// ---------------------------------------------------------------- the table
{
  const hoods = STRAYS.map((q) => q.hood), all = G.atlas.hoods.map((h) => h.name), wrong = STRAYS.filter((q) => (G.atlas.hoodAt(...q.at) ?? G.atlas.hoodBy(...q.at, 30))?.name !== q.hood).map((q) => `${q.n} is in ${G.atlas.hoodAt(...q.at)?.name}`);
  t.ok(hoods.length === 17 && new Set(hoods).size === 17 && all.every((h) => h === 'Lincoln Park' || hoods.includes(h)), `one in each of the ${hoods.length} neighborhoods that are not the zoo's`);
  t.ok(!wrong.length, `each in the neighborhood that the journal names${some(wrong)}`);
  t.ok(STRAYS.map((q) => q.midi).join() === '60,72,69,67,64,67,62,60,72,69,67,64,67,69,68,69,64' && STRAYS.every((q, i) => q.on === STRAYS.slice(0, i).reduce((a, b) => a + b.beats, 0)), 'their notes are the first seventeen of the song, one after the other');
}
// ---------------------------------------------------------------- the animal
{
  const dt = 1 / 60, bad = [], { bones } = sealion({ size: 1, hex: 0 }); let slide = 0, deep = 0, steps = 0;
  for (const [name, v, spin] of [['gallop', 1.6, 0], ['stroll', 0.7, 0], ['curve', 1.6, 0.7], ['turn', 0, 1.4]]) {
    const S = new Sealion(bones, 0.85); let x = 0, z = 0, a = 0, was = null; S.eye = 0; for (let i = 0; i < 600; i++) { a += spin * dt; x += cos(a) * v * dt; z -= sin(a) * v * dt; S.update(dt, x, z, a, v); if (i > 60) { S.spots.forEach((p, k) => { if (was && S.down[k] && was[k][3]) slide = Math.max(slide, hypot(p[0] - was[k][0], p[2] - was[k][2])); if (was && S.down[k] && !was[k][3]) steps++; deep = Math.min(deep, p[1]); }); if (!S.P.m.every(Number.isFinite)) bad.push(name); } was = S.spots.map((p, k) => [p[0], p[1], p[2], S.down[k]]); }
  }
  for (const [id, P] of Object.entries(POSTURES)) { const S = new Sealion(bones, 1); S.want = P; S.free = P.roll > 0 || id === 'swim' || id === 'bob'; S.eye = 0; for (let i = 0; i < 200; i++) S.update(dt, 0, 0, 0, 0); if (!S.P.m.every(Number.isFinite)) bad.push(id); if (!S.free) for (const [b, bx] of [['head', 1.0], ['belly', 0], ['hip', -0.5], ['tail', -0.7]]) { S.P.at(bones.id[b], bx, 0, 0); if (S.P.y < 0.03) bad.push(`${id}: ${b} at ${S.P.y.toFixed(2)}`); } }
  t.ok(slide < 0.002 && deep > -0.001 && steps > 60 && !bad.length, `flippers stay where they land, also on curves and turning on the spot (${(slide * 1000).toFixed(1)} mm, ${steps} steps), and no posture sinks into the ground${some(bad)}`);
}
/** Stand beside it on side k of three, as far as the ground allows, or below it for those that are high up. */
const beside = async (q, o, k) => {
  const L = o.L;
  if (q.n === 9 || q.n === 15) { const [x, z] = q.stand, d = [-5, 0, 5][k]; await s.put(x + (q.n === 9 ? d : 0), z + (q.n === 15 ? d * 0.6 : 0)); P.yaw = atan2(-(L.x - P.x), -(L.z - P.z)); P.pitch = atan2(L.y + 0.8 - P.eyeY, hypot(L.x - P.x, L.z - P.z)); store.data.camera.foot = 'first'; s.run(0.5); P.pitch = atan2(L.y + 0.8 - P.eyeY, hypot(L.x - P.x, L.z - P.z)); s.run(0.3); return true; }
  const a0 = atan2(-(q.stand[1] - q.at[1]), q.stand[0] - q.at[0]), y = q.n === 4 || q.n === 2 ? o.y : undefined;
  for (const r of q.n === 7 ? [6.2] : q.n === 6 ? [12, 9] : [2.4, 1.9, 3.2]) for (const f of [0, 0.35, -0.35, 0.8, -0.8]) { const a = a0 + (k - 1) * (q.n === 7 ? 2.09 : 1) + f, x = (q.n === 6 ? q.stand[0] : L.x) + (q.n === 6 ? cos(a) : cos(a) * r), z = (q.n === 6 ? q.stand[1] : L.z) - (q.n === 6 ? sin(a) : sin(a) * r), fl = W.floor(x, z, (y ?? W.surface(x, z).y) + 0.7); if (W.collision.tight(x, z, fl.y + 0.6, fl.y + 1.7, 0.3) || fl.kind === 'water' || Math.abs(fl.y - (y ?? fl.y)) > 0.9) continue; await s.put(x, z, atan2(-(L.x - x), -(L.z - z)), fl.y + 0.02); s.run(0.35); return true; }
  return false;
};
const come = async (q) => { store.data.camera.foot = 'third'; const [x, z] = q.stand; await s.go(x, z); if (q.n === 2) await s.put(x, z, 0, 8.2); s.run(1.2); return OUT.get(q.n); };

// ---------------------------------------------------------------- all of them: seen, heard, greeted, gone
{
  const missing = [], mute = [], stuck = [], paid = [], slow = [], held = [];
  for (const q of STRAYS) {
    if (only && !only.includes(q.n)) continue; const o = await come(q); if (!o) { missing.push(`${q.n} is not there`); continue; }
    const notes = []; heard.on = (m, l) => notes.push([m, l]); s.run(16, null, 1 / 30); if (!notes.length || notes.some((n) => n[0] !== q.midi)) mute.push(`${q.n} barks ${notes.map((n) => n[0]).join()}`); else if (notes.length > 4) mute.push(`${q.n} barks ${notes.length} times in 16 s`);
    let tight = 0; for (let k = 0; k < 3; k++) { if (!(await beside(q, o, k))) { if (tight++) missing.push(`${q.n}: no place on side ${k + 1}`); continue; } if (!offered().startsWith('Say hello')) missing.push(`${q.n}, side ${k + 1}, ${hypot(P.x - o.L.x, P.z - o.L.z).toFixed(1)} m: "${offered()}"`); }
    // Nobody is held by one: walk at it, then away.
    if (![2, 7, 9, 13, 15, 6].includes(q.n)) { await beside(q, o, 1); s.hold(['KeyW'], 1.2); const [x, z] = [P.x, P.z]; let best = 0; for (let k = 0; k < 6 && best < 0.8; k++) { await s.put(x, z, k * 1.05); s.hold(['KeyW'], 0.6); best = Math.max(best, hypot(P.x - x, P.z - z)); } if (best < 0.8) held.push(`${q.n}: ${best.toFixed(2)} m`); }
    await beside(q, o, 1); const xp = store.data.xp; notes.length = 0;
    if (q.n % 2 || q.n === 2) s.tap('KeyE'); else G.gesture(0); s.frame(); if (o.phase === 'waits') { paid.push(`${q.n} does not answer`); continue; }
    if (!C[`lion:${q.n}`] || store.data.xp - xp < 25) paid.push(`${q.n}: ${store.data.xp - xp} XP`);
    let time = 0, bad = 0, y = o.L.y; while (o.phase !== 'home' && time < 60) { s.frame(1 / 30); time += 1 / 30; const L = o.L; if (o.phase === 'goes') { if (W.collision.tight(L.x, L.z, L.y + 0.55, L.y + 0.9, 0.12)) { bad++; if (process.env.SIM_LOG && bad % 4 === 1) console.log(q.n, L.x.toFixed(1), L.y.toFixed(2), L.z.toFixed(1), o.way.i); } if (Math.abs(L.y - y) > 0.35) bad += 5; } y = L.y; }
    if (bad > 6) stuck.push(`${q.n} goes through things for ${bad} frames`); if (notes[0]?.[0] !== q.midi) mute.push(`${q.n} does not answer with its note`);
    // Somebody who stands still sees it leave; then it is home and stays there.
    if (o.phase !== 'home') { const L = o.L; slow.push(`${q.n} is still in sight at ${L.x.toFixed(0)}, ${L.z.toFixed(0)}, ${hypot(L.x - P.x, L.z - P.z).toFixed(0)} m away`); }
  }
  heard.on = null; store.data.camera.foot = 'third';
  t.ok(!missing.length, `all of them are there and offer a hello from three sides${some(missing)}`); t.ok(!mute.length, `each barks its one note and nothing else${some(mute)}`); t.ok(!held.length, `nobody is held by one${some(held)}`);
  t.ok(!paid.length, `by key or by wave they answer, once, for 25 XP${some(paid)}`); t.ok(!stuck.length, `on their way they go round things${some(stuck)}`); t.ok(!slow.length, `within a minute each is out of sight of somebody who stands still${some(slow)}`);
}
if (!only) {
  await s.go(1700, 1300); await come(STRAYS[4]); t.ok(!OUT.has(5) && !offered().startsWith('Say'), 'who has gone home is not there again');
  const n = Object.keys(C).filter((k) => k.startsWith('lion:')).length; t.ok(n === 17, `all seventeen are written down (${n})`); for (const q of STRAYS) delete C[`lion:${q.n}`]; s.run(0.5);
  // Gone in the middle of the gallop.
  const o = await come(STRAYS[10]); await beside(STRAYS[10], o, 1); s.tap('KeyE'); s.run(4); const was = o.phase; await s.go(1700, 1300); s.run(1); t.ok(was === 'goes' && C['lion:11'] && !OUT.has(11), 'who leaves while it gallops finds it at home');
  // Seat eleven is taken, and free afterwards.
  await come(STRAYS[1]); const seat = HELD.length; const l = OUT.get(2); await beside(STRAYS[1], l, 1); s.tap('KeyE'); s.run(8); t.ok(seat === 1 && !HELD.length && TAKEN.every(([a, b]) => a !== 4 || b !== 10), 'row five, seat eleven belongs to it, and to anybody once it has left');
  // A game in the ballpark: it is not on the field.
  delete C['lion:3']; await s.go(-476, -3116); s.run(1); const f = OUT.get(3); G.claims.take('wrigley', 'batting'); s.run(0.5); const hidden = !f.L.shown && !f.waved; G.claims.give('wrigley', 'batting'); s.run(0.5); t.ok(hidden && f.L.shown, 'while there is a game at Wrigley Field it is not on first base');
  // Winter: the pool is empty and it waits.
  await s.go(1700, 1300); conditions.time = new Date('2026-01-14T12:00:00-06:00'); const w = await come(STRAYS[5]); s.run(3); t.ok(w && !w.L.body.free && w.L.v === 0 && Math.abs(w.L.y - w.y) < 0.05, 'in winter it sits in the pool and waits'); await beside(STRAYS[5], w, 1); s.tap('KeyE'); s.run(5); t.ok(w.phase === 'goes', 'and goes home from there too');
  // Night: asleep, snoring, and it wakes up for a quiet hello.
  await s.go(1700, 1300); conditions.time = new Date('2026-07-11T01:00:00-05:00'); U.uNight.value = 1; s.run(1); const z = await come(STRAYS[13]); s.run(2); t.ok(z.asleep, 'at night they sleep'); await beside(STRAYS[13], z, 1); const lab = offered(); s.tap('KeyE'); s.run(3.5); t.ok(lab === 'Say hello, quietly' && z.phase === 'goes' && !z.asleep, `and wake up for a quiet hello ("${lab}")`);
}
await pause(); t.done();
