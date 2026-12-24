// Is the gold honest? Share of shots that go in from the early and from the late half of it, by distance and angle.   node --no-warnings --experimental-transform-types .v2/tools/hoops/gold.mts
import { Ball, release, RIM, shoot, window as gold } from '../../../src/landmarks/courts/ball.ts';
let seed = 4711; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hoop = { x: 0, y: RIM, z: 0, dx: 1, dz: 0, back: 1.9 }, ball = new Ball([hoop], { y: () => 0, bounce: () => 1 });
const one = (d: number, late: number, ang: number) => { const x = Math.cos(ang) * d, z = Math.sin(ang) * d, [bx, bz] = release(hoop, x, z); ball.place(bx, 2.13, bz); shoot(ball, hoop, { late, aside: 0, feet: 0 }, rnd); for (let s = 0; s < 240 && !ball.made; s++) { ball.step(1 / 60); if (ball.touches.some((q) => q.what === 'floor')) break; ball.touches.length = 0; } ball.touches.length = 0; return !!ball.made; };
const part = (d: number, ang: number, a: number, b: number, n = 700) => { let m = 0; for (let i = 0; i < n; i++) if (one(d, a + (b - a) * rnd(), ang)) m++; return Math.round((100 * m) / n); };
console.log('early / late half of the gold, %      0°        25°        50°        75°');
for (const d of [2, 3, 4.19, 5, 6, 6.9, 8.5, 12]) { const w = gold(d); console.log(`${d.toFixed(1).padStart(5)} m  ±${(w * 1000).toFixed(0).padStart(3)} ms`.padEnd(32), [0, 0.436, 0.873, 1.31].map((a) => `${part(d, a, -w, 0)}/${part(d, a, 0, w)}`.padStart(9)).join('  ')); }
