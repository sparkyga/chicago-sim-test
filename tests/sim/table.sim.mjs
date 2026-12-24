// Back in ten minutes: the lantern of The Robey, the room in it, the hand over the city and what it puts down.
import { boot, pause, suite } from './boot.mjs';

const t = suite('table'), s = await boot({ radius: 200, save: { xp: 1e5, door: true } }), { game: g, player: P, world: W } = s, T = g.table, AX = -2325.83, AZ = 1044.01, F = 62.7;
const label = () => g.prompts.current?.label ?? '', wait = async (n = 60) => { for (let i = 0; i < n; i++) { s.frame(); await pause(); } };
const at = () => `${P.x.toFixed(1)} ${P.y.toFixed(1)} ${P.z.toFixed(1)}`;

// Up: the lift from North Avenue, the ladder, the little door.
await s.go(-2337.8, 1049.5); s.run(0.3);
await s.put(-2337.8, 1048.2, 0, 6.2); s.run(0.2);
t.ok(label() === 'Elevator to the roof', `in front of the tower: ${label()}`);
s.tap('KeyE'); s.run(3); t.ok(Math.abs(P.y - 50.1) < 0.3, `the lift ends on the terrace: ${at()}`);
for (let i = 0; i < 600 && !T.ready; i++) { s.frame(); await pause(1); }
t.ok(T.ready, `the room is made, ${T.blocks?.triangles} triangles on the table`);
s.face(AX - 0.944 * 2.2, AZ - 0.329 * 2.2); s.hold(['KeyW'], 14, () => !P.climb && P.y > 61);
t.ok(Math.abs(P.y - 61.35) < 0.3, `the ladder leads to the gallery: ${at()}`);
s.run(0.4); t.ok(label() === 'Go in', `at the lantern: ${label()}`);
s.tap('KeyE'); s.run(3.6);
t.ok(T.inside && !g.act && Math.abs(P.y - F) < 0.1, `inside: ${at()}`);
// All around the table, and nowhere through a wall.
let far = 0, low = 9; for (let i = 0; i < 24; i++) { P.yaw = i * 0.9; s.hold(['KeyW'], 1.2); far = Math.max(far, Math.hypot(P.x - AX, P.z - AZ)); low = Math.min(low, P.y - F); }
t.ok(far < 3.3 && low > -0.05, `walks about in it: at most ${far.toFixed(2)} m from the middle, ${low.toFixed(2)} m under the floor`);
await wait(2);
P.x = AX - 0.944 * 2.4; P.z = AZ - 0.329 * 2.4; s.run(0.2); t.ok(label() === 'Go out', `at the door: ${label()}`);
s.tap('KeyE'); s.run(2.6); t.ok(!T.inside && !g.act && Math.abs(P.y - 61.35) < 0.2, `out on the gallery: ${at()}`);

// The duck: from the shelf over the table onto Fullerton and Halsted.
const step = (sec) => s.run(sec), enter = () => { P.x = AX - 0.944 * 1.5; P.z = AZ - 0.329 * 1.5; P.y = 61.35; P.grounded = true; s.run(0.2); s.tap('KeyE'); step(3.6); }, stand = (x, z) => { P.x = AX + x; P.z = AZ + z; P.y = F; P.vx = P.vz = 0; s.run(0.1); };
/** Bring the hand to a point of the city with the keys, as somebody would. */
const steer = (x, z, max = 25) => { for (let i = 0; i < 4; i++) push(x, z, max); }, push = (x, z, max) => { const R = T.reach, tx = (x + 250) / 2500, tz = (z + 725) / 2500; for (let i = 0; i < max * 60; i++) { const dx = tx - R.x, dz = tz - R.z, [nx, nz] = R.n, f = dx * nx + dz * nz, r = -dx * nz + dz * nx; if (Math.hypot(dx, dz) < 0.008) break; for (const [k, on] of [['KeyW', f > 0.006], ['KeyS', f < -0.006], ['KeyD', r > 0.006], ['KeyA', r < -0.006]]) s.input.set(k, on); s.frame(); } for (const k of ['KeyW', 'KeyS', 'KeyD', 'KeyA']) s.input.set(k, false); s.run(0.4); };
enter(); t.ok(T.inside && s.said.some((l) => /touch nothing/.test(l)), 'the card says to touch nothing');
stand(-0.75, 2.05); t.ok(/^Take the/.test(label()), `at the shelf: ${label()}`);
stand(0.067, 2.09); t.ok(label() === 'Take the duck', label()); s.tap('KeyE'); t.ok(T.carry === 'duck', 'and is in the hand');
stand(-1.75, 0); t.ok(label() === 'Hold the duck over the city', label()); s.tap('KeyE'); step(0.5); t.ok(g.act?.title === 'The whole city', 'over the table');
step(9); steer(102, -606); t.ok(/Fullerton/.test(g.act.note), `the note reads ${g.act.note}`);
s.tap('Space'); step(1.2); t.ok(!T.out.has('duck'), 'a second of nothing'); step(1.2); const D = T.out.get('duck'); t.ok(D && Math.hypot(D.x - 102, D.z + 606) < 60 && D.y > 10 && D.y < 60, `the duck stands at ${D?.x} ${D?.y} ${D?.z}`);
step(9); s.tap('KeyE'); step(0.2); t.ok(!g.act && T.inside, 'back from the table');
stand(-0.944 * 2.4, -0.329 * 2.4); s.tap('KeyE'); step(2.6);
// Below it a hand comes and puts it straight.
await s.go(102, -520); s.face(D.x, D.z); P.pitch = 0.4; s.run(4);t.ok(T.visitor.here, `somebody comes to look at it (${at()})`); s.run(18); t.ok(g.quests.has('table') && !T.visitor.here, 'and has put it straight: done'); t.ok(Math.abs(T.out.get('duck').a - D.a) < 1e-9 && g.store.data.counts['table.duck'] === 1, 'the duck stays');

// Straight into the room from now on, without the way up.
const O = T.out, C = g.store.data.counts, inside = async () => { await s.go(-2337.8, 1049.5); for (let i = 0; i < 600 && !T.ready; i++) { s.frame(); await pause(1); } T.swap(true); T.stand(P, -1.78, 0.1, F, -1.57); s.run(0.2); }, over = (id = null) => { T.carry = id; T.layout(); s.run(0.1); s.tap('KeyE'); s.run(0.3); return g.act?.title === 'The whole city'; };
await inside();
{ // What it costs to look at.
  let calls = 0, tri = 0; T.room.traverseVisible((m) => { if (m.isMesh || m.isPoints) { calls++; const q = m.geometry, n = (q.index?.count ?? q.getAttribute('position')?.count ?? 0) / 3; tri += n * (q.instanceCount && q.instanceCount < 1e6 ? q.instanceCount : 1); } });
  t.ok(calls <= 40 && tri <= 150000, `the room takes ${calls} draw calls and ${Math.round(tri)} triangles, ${T.blocks.triangles} of them houses`);
  const ms = []; for (let i = 0; i < 300; i++) { const a = performance.now(); T.update(1 / 60, 1); ms.push(performance.now() - a); } ms.sort((a, b) => a - b); t.ok(ms[150] < 1, `and ${ms[150].toFixed(2)} ms a frame`);
}
// The hand at every edge, with keys held far too long. It never leaves the table, and nothing is put down where it may not be.
t.ok(over(), 'over the table again'); let off = 0; for (const k of [['KeyW'], ['KeyW', 'KeyA'], ['KeyA'], ['KeyS', 'KeyA'], ['KeyS'], ['KeyS', 'KeyD'], ['KeyD'], ['KeyW', 'KeyD']]) s.hold(k, 9, () => { off = Math.max(off, Math.abs(T.reach.x) - 1.3, Math.abs(T.reach.z) - 1.37); }); t.ok(off <= 0, 'the hand stays over the table'); s.tap('KeyV'); s.run(2); s.hold(['KeyA', 'KeyS'], 3); t.ok(g.act && T.reach.window, 'it moves on while one looks out'); s.tap('KeyE'); s.run(0.1);
t.ok(!g.act && T.reach.hand && !T.reach.hand.big.visible, 'and is gone with E');
over('ball'); T.reach.x = (AX + 250 + 60) / 2500; T.reach.z = (AZ + 725) / 2500; s.said.length = 0; s.tap('Space'); s.run(2.5); t.ok(!O.has('ball') && s.said.some((l) => /lantern/.test(l)), `not beside the tower: ${s.said.join(' ')}`); s.tap('KeyE'); s.run(0.1);
// The finger over the tiny lantern.
over(); T.reach.x = (AX + 250) / 2500; T.reach.z = (AZ + 725) / 2500; s.run(2.5); t.ok(T.tipped > 0.9 && g.act.note === 'You are here', `a finger fills the panes (${T.tipped.toFixed(2)})`); s.tap('KeyE'); s.run(0.5); t.ok(T.tipped === 0, 'and is taken away again');
T.carry = null; T.layout();
// 200 places by chance: on a roof or on the ground, never in the air, never in the street below twenty metres.
{ let r = 7, bad = [], wet = 0; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, IDS = ['duck', 'dog', 'ball', 'queen', 'umbrella', 'boot'];
  for (let i = 0; i < 200; i++) { const id = IDS[i % 6], x = -3480 + rnd() * 6460, z = -4130 + rnd() * 6800; if (O.why(x, z)) continue; T.drop(id, x, z, rnd() * 6); for (let k = 0; k < 70 && T.falling; k++) T.update(1 / 60, 500); const p = O.get(id); if (!p) { bad.push(`${id} gone at ${x | 0} ${z | 0}`); continue; }
    const low = W.surface(p.x, p.z).y; if (O.offshore(p.x, p.z)) wet++; if (p.y < -5 || p.y > 420 || !Number.isFinite(p.y) || Math.abs(p.x % 4) || Math.abs(p.z % 4)) bad.push(`${id} ${p.x} ${p.y} ${p.z}`); if (p.solids.prisms.some((q) => q.z0 < low + 19.9 || q.z1 <= q.z0)) bad.push(`${id} blocks the street at ${p.x} ${p.z}`); O.take(id); }
  t.ok(!bad.length, `200 places by chance, ${wet} of them far out on the lake${bad.length ? `: ${bad.slice(0, 4).join('; ')}` : ''}`); }
// Three at a time.
for (const [id, x, z] of [['duck', 102, -606], ['dog', -1100, -1400], ['boot', 640, -2400]]) { T.drop(id, x, z, 0.3); s.run(1.1); }
T.stand(P, 0.35, 2.0, F, 2.8); s.run(0.2); for (const x of [0.633, 0.35, 0.067, -0.216, -0.5, -0.78]) { T.stand(P, x, 1.98 + (0.35 - x) * -0.35, F, 2.8); s.run(0.1); if (/^Take the/.test(label())) break; } s.said.length = 0; s.tap('KeyE'); t.ok(O.list.length === 3 && !T.carry && s.said.some((l) => /Three are out/.test(l)), `no fourth one: ${s.said.join(' ')}`);
// One lands on its head and walks about there.
{ const [x, y, z] = O.top(O.get('duck')); T.swap(false); await s.put(x, z, 0, y + 0.5); s.run(0.5); t.ok(Math.abs(P.y - y) < 2.5, `one can stand on the head of the duck, ${(P.y - W.surface(x, z).y).toFixed(0)} m up`); const q = O.get('duck'); const f = W.surface(q.x, q.z).y; t.ok(!W.collision.near(q.x, q.z, 30).some((p) => q.solids.prisms.includes(p) && p.z0 < f + 19.9), 'and the street below it is free'); }
// A race on whose course a thing stands: while it runs the thing is not there.
{ const n = O.list.reduce((k, p) => k + p.solids.prisms.length, 0), on = g.races.on; Object.defineProperty(g.races, 'on', { value: { course: {} }, configurable: true, writable: true }); O.update(1 / 60); const none = O.list.every((p) => !p.solids) && !O.root.visible; g.races.on = on; O.update(1 / 60); t.ok(none && O.root.visible && O.list.reduce((k, p) => k + p.solids.prisms.length, 0) === n, 'they are away during a race and back after it'); }
// Reload: the same things in the same places; an old save has none.
{ const Out = O.constructor, again = new Out(g), was = O.list.map((p) => [p.id, p.x, p.y, p.z].join()).sort().join(' '); t.ok(again.list.map((p) => [p.id, p.x, p.y, p.z].join()).sort().join(' ') === was, 'a save brings them back'); for (const p of again.list) W.collision.remove(p.solids); const old = new Out({ ...g, world: W, store: { data: { counts: {} }, touch() {} } }); t.ok(!old.list.length, 'an old save has nothing out there'); }
// What does not float is back on the shelf next time.
{ await inside(); O.take('boot'); T.drop('boot', 2900, -1200, 0); s.run(1.2); T.drop('duck', 2900, -900, 0); s.run(1.2); T.swap(false); T.stand(P, -1.45, -0.5, 61.35, -1.2); s.run(0.2); s.tap('KeyE'); s.run(3.6); t.ok(!O.has('boot') && O.has('duck'), 'the boot comes back from the lake, the duck floats'); }
// Cards: another one on every visit, and none twice in a row.
{ const L = []; for (let i = 0; i < 6; i++) { T.swap(false); T.swap(true); C['table.visits']++; L.push(T.text); } t.ok(new Set(L).size >= 4 && L.every((l) => l.length < 90), L.join(' / ')); }
// The lamp goes round, and the day with it.
{ const T0 = []; for (let i = 0; i < 4; i++) { const k = T.lamp.position; for (const [a, b] of [[0.3, 0.3], [-0.2, 0.45], [0.45, -0.2]]) { T.stand(P, k.x + Math.sign(k.x) * a, k.z + Math.sign(k.z) * b, F, 0); s.run(0.1); s.face(AX + k.x, AZ + k.z); s.run(0.1); if (label() === 'Push the lamp on') break; } if (label() === 'Push the lamp on') s.tap('KeyE'); s.run(5); T0.push(g.settings.time); } t.ok(new Set(T0).size === 4, `the lamp: ${T0.join(', ')}`); g.outdoors({ time: 'live' }); }
// Away by map out of the room, and R: nobody stays in it, nothing of it stays solid.
await s.go(-1880, -640); t.ok(!T.inside && !g.act, 'a teleport leaves the room'); await inside(); s.tap('KeyR'); s.run(0.3); t.ok(!T.inside && P.y < 12, `R leads to the street: ${at()}`); t.ok(W.floor(AX, AZ, F + 2).y !== F, 'the floor of the room is gone');
// Fallen onto the lantern from above, or flown into it from the side.
for (let i = 0; i < 12; i++) { const a = i * 0.52; await s.put(AX + Math.cos(a) * 1.4, AZ + Math.sin(a) * 1.4, Math.atan2(Math.cos(a), Math.sin(a)), 61.4); s.hold(['KeyW', 'Space'], 1.2); if (T.inside || Math.hypot(P.x - AX, P.z - AZ) < 0.5 && P.y < 65) t.ok(false, `got into the lantern from ${i}: ${at()}`); }
t.ok(true, 'no way into the lantern but its door');
t.done();
