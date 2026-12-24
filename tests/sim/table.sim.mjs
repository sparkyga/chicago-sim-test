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
await s.go(102, -520); s.face(D.x, D.z); P.pitch = 0.4; s.run(4); console.log(g.quests.at('table'), T.inside, !!T.visitor.hand, T.visitor.look, !!g.act, T.out.top(D)); t.ok(T.visitor.here, `somebody comes to look at it (${at()})`); s.run(18); t.ok(g.quests.has('table') && !T.visitor.here, 'and has put it straight: done'); t.ok(Math.abs(T.out.get('duck').a - D.a) < 1e-9 && g.store.data.counts['table.duck'] === 1, 'the duck stays');
t.ok(!g.act && !g.stage.scene.children.some((c) => c.name === 'x'), 'nothing left over');
t.done();
