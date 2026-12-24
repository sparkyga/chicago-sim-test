// Which aim makes the gold honest: share of shots that go in from the early and from the late half of the gold. node --experimental-transform-types <file>
import { Ball, release, RIM, G, window as win } from '../../../src/landmarks/courts/ball.ts';
let seed = 4711; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, normal = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.283185 * rnd());
const hoop = { x: 0, y: RIM, z: 0, dx: 1, dz: 0, back: 1.9 }, ball = new Ball([hoop], { y: () => 0, bounce: () => 1 });
export function shoot2(b: Ball, late: number, off: number, early = 0.8, steep = 1.42) {
  const ox = -b.x, oz = -b.z, d = Math.hypot(ox, oz), rise = RIM - b.y, far = Math.max(0, d - 5), pure = Math.abs(late) < 0.014, wild = Math.max(0, Math.abs(late) - 0.05), shaky = (pure ? 0.0015 + far * 0.0006 : 0.003 + far * 0.0011) + wild * 0.15;
  const power = 1 + 0.38 * late * (late < 0 ? early : 1) + normal() * shaky, side = normal() * ((pure ? 0.002 + far * 0.0011 : 0.005 + far * 0.0024) + wild * 0.5), D = d + off, q = rise / D, tan = (q + Math.sqrt(1 + q * q)) * (steep - Math.min(0.24, 0.03 * far)), v = Math.sqrt((G * D * D) / (2 * (D * tan - rise)));
  let vh = v, vy = v * tan; const up = rise + 0.62, high = Math.sqrt(2 * G * up); if (vy < high) { vy = high; vh = (d + 0.01) / (vy / G + Math.sqrt((2 * (up - rise)) / G)); }
  const a = Math.atan2(oz, ox) + side; b.vx = Math.cos(a) * vh * power; b.vz = Math.sin(a) * vh * power; b.vy = vy * power; b.wx = -Math.sin(a) * 15; b.wy = 0; b.wz = Math.cos(a) * 15; b.still = false; b.made = null;
}
const one = (d: number, late: number, ang: number, off: number) => { const x = Math.cos(ang) * d, z = Math.sin(ang) * d, [bx, bz] = release(hoop, x, z); ball.place(bx, 2.15, bz); shoot2(ball, late, off); for (let s = 0; s < 240 && !ball.made; s++) { ball.step(1 / 60); if (ball.touches.some((q) => q.what === 'floor')) break; ball.touches.length = 0; } ball.touches.length = 0; return !!ball.made; };
for (const off of [-0.02, 0, 0.02, 0.04, 0.06]) { let row = `off ${off}`.padEnd(10); for (const d of [4.19, 5, 6, 6.9, 8.5]) for (const ang of [0, 1.3]) { const w = win(d) * 1000, part = (a: number, b: number) => { let m = 0, n = 0; for (let t = a; t <= b; t += 3) for (let i = 0; i < 50; i++) { n++; if (one(d, t / 1000, ang, off)) m++; } return Math.round((100 * m) / n); }; row += ` ${part(-w, -1)}/${part(1, w)}`.padEnd(9); } console.log(row); }
console.log('columns: 4.19 front, side, 5 front, side, 6, 6.9, 8.5   early half / late half of the gold');
