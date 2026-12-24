// @ts-nocheck
// The ninth hole of the Marovitz course on the game's own ground, played by made-up players with the new swing. Run it with run.mjs (see there), about 40 s.
import { boot } from '@sim/boot.mjs';
import { C } from '@src/world/classes';
import { CLUBS, fly, step as ballStep, STEP, YARD } from '@src/landmarks/lawn/drive';
import * as P from '@src/landmarks/lawn/putt';
const s = await boot({ radius: 420, save: { xp: 5000 }, settings: { life: 0 } }), { world: W } = s;
await s.put(640, -3720, 0); s.run(0.5, null, 1 / 10);
let seed = Number(process.argv[2] ?? 7); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd()), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// a quick copy of the ground: 1 m grid
const X0 = 480, Z0 = -3900, NX = 300, NZ = 340, H = new Float32Array(NX * NZ), K = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const q = W.surface(X0 + i, Z0 + j); H[j * NX + i] = q.y; K[j * NX + i] = q.cls; }
const at = (x, z) => { const u = clamp(x - X0, 0, NX - 2), v = clamp(z - Z0, 0, NZ - 2), i = u | 0, j = v | 0, f = u - i, g = v - j, o = j * NX + i; return (H[o] * (1 - f) + H[o + 1] * f) * (1 - g) + (H[o + NX] * (1 - f) + H[o + NX + 1] * f) * g; }, cls = (x, z) => W.surface(x, z).cls;
const TEE = [536, -3847], PIN = [708, -3606], flat = { ground: () => 0, wind: [0, 0] };
const launch = (c, v, x, z, yaw, bend, up = c.up) => { const h = v * Math.cos(up); return { x, y: at(x, z) + 0.05, z, vx: -Math.sin(yaw) * h, vy: v * Math.sin(up), vz: -Math.cos(yaw) * h, spin: c.spin, side: bend, state: 'fly', t: 0, land: null, net: false }; };
const TAB = CLUBS.map((c) => { const t = []; for (let k = 0.12; k <= 1.13; k += 0.01) { const q = { ...launch(c, c.v * k, TEE[0], TEE[1], 0, 0), x: 0, y: 0.05, z: 0 }; fly(q, flat); t.push([Math.hypot(q.x, q.z) / YARD, c.v * k]); } return t; }), FULL = CLUBS.map((c, i) => TAB[i].find((q) => q[1] >= c.v - 1e-9)[0]);
const speedFor = (i, yd) => { const t = TAB[i]; let j = 1; while (j < t.length - 1 && t[j][0] < yd) j++; const [a, b] = [t[j - 1], t[j]]; return a[1] + (b[1] - a[1]) * (yd - a[0]) / (b[0] - a[0] || 1); };
const LIE = { [C.LAWN]: ['fairway', 1, 1], [C.PITCH]: ['green', 1, 1], [C.SAND]: ['bunker', 0.75, 2], [C.PATH]: ['path', 0.95, 1.3] }, lie = (x, z) => LIE[cls(x, z)] ?? ['rough', 0.88, 1.6];
const field = { ground: at, wind: [0, 0] };
/** One full stroke; sand swallows the ball. */
const strike = (x, z, i, p, e, yaw, L) => { const c = CLUBS[i], q = Math.max(0, Math.abs(e) - 0.02 / L[2]), v = speedFor(i, FULL[i] * p) * L[1] * (1 - Math.min(0.5, 1.5 * q)) * (1 + gauss() * 0.006 * L[2]), bend = clamp(-Math.sign(e) * q * 2.4, -0.5, 0.5), b = launch(c, v, x, z, yaw - bend * 0.1 + gauss() * 0.004 * L[2], bend); for (let k = 0; k * STEP < 25 && b.state !== 'rest'; k++) { ballStep(b, field); if (b.land && cls(b.x, b.z) === C.SAND && b.y < at(b.x, b.z) + 0.3) { b.state = 'rest'; b.y = at(b.x, b.z); } } return b; };
const green = { tee: [0, 0], cup: PIN, h: (x, z) => at(x, z), walls: [] };
const putt = (x, z, dir, v) => { const b = P.ball(x, z); b.y = at(x, z); b.vx = Math.cos(dir) * v; b.vz = Math.sin(dir) * v; b.state = 'roll'; P.play(green, b, 0, 20); return b; };
const KIND = { beginner: [70, 75, 0.05, 0.16], casual: [42, 48, 0.03, 0.10], good: [26, 30, 0.018, 0.06], expert: [16, 18, 0.01, 0.035] };
const stats = {};
for (const [n, [a, b, da, dv]] of Object.entries(KIND)) { const res = [], put = []; const where = {}; for (let g = 0; g < 120; g++) { let [x, z] = TEE, st = 0, putts = 0, log = []; for (;;) { const D = Math.hypot(PIN[0] - x, PIN[1] - z), L = st ? lie(x, z) : ['tee', 1, 1], yd = D / YARD; if (st >= 9) { st = 10; break; }
  if (L[0] === 'green' || (yd < 9 && L[0] === 'fairway')) { // read the putt by trying a few in the head
    let best = null; const d0 = Math.atan2(PIN[1] - z, PIN[0] - x), v0 = Math.sqrt(2 * 0.56 * (D + 0.4)); for (let i = -4; i <= 4; i++) for (let j = -3; j <= 5; j++) { const q = putt(x, z, d0 + i * 0.07, v0 * (1 + j * 0.12)), c = q.state === 'in' ? 0 : Math.hypot(q.x - PIN[0], q.z - PIN[1]); if (!best || c < best[0]) best = [c, d0 + i * 0.07, v0 * (1 + j * 0.12)]; }
    const q = putt(x, z, best[1] + gauss() * da, best[2] * (1 + gauss() * dv)); st++; putts++; if (q.state === 'in') break; x = q.x; z = q.z; continue; }
  let i, p; if (L[0] === 'bunker') { i = 0; p = clamp(yd / FULL[0] / L[1], 0.3, 1.05); } else if (st === 0) { i = 3; p = 1; } else { i = FULL.findIndex((f) => f * L[1] >= yd * 0.99); if (i < 0) i = 3; if (i > 3) i = 3; p = clamp(yd / FULL[i] / L[1], 0.15, 1.05); }
  const yaw = Math.atan2(x - PIN[0], z - PIN[1]) + (st === 0 ? 0.03 : 0), q = strike(x, z, i, clamp(p + gauss() * a / 1000 / 0.95, 0.12, 1.1), gauss() * b / 1000, yaw + gauss() * 0.008, L); st++; x = q.x; z = q.z; const l = lie(x, z)[0]; where[l] = (where[l] ?? 0) + 1; log.push(`${CLUBS[i].id} ${l} ${(Math.hypot(PIN[0] - x, PIN[1] - z) / YARD).toFixed(0)}`); }
  res.push(st); put.push(putts); if (g < 2) console.log('  ', n, st, 'strokes:', log.join(', '), `, ${putts} putts`); } const h = {}; for (const r of res) h[r] = (h[r] ?? 0) + 1; console.log(n, 'mean', (res.reduce((q, v) => q + v, 0) / res.length).toFixed(1), JSON.stringify(h), 'putts', (put.reduce((q, v) => q + v, 0) / put.length).toFixed(1), JSON.stringify(where)); }
process.exit(0);
