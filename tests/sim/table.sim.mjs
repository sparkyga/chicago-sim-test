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
t.done();
