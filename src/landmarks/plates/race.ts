import * as THREE from 'three';
import { audio } from '../../core/audio';
import { B } from '../../anim/rig';
import { M, solid } from '../../game/art';
import type { Person } from '../../render/people';
import { C } from '../../world/classes';
import { Shape } from '../../world/build/shape';
import { lathe } from './lathe';
import { cos, ease, max, min, Once, PI, type Play, sin, type Stage } from './stage';

/** The lakefront: what belongs on a hot dog runs past, in step. Then, alone, what does not. */
const G = M.GLOSS, RED = 0xc3231d, GREEN = 0x4d8a2a;
type Draw = (S: Shape) => void;
/** Somebody looks out of it: a round hole with a face. */
const face = (S: Shape, x: number, y: number, r = 0.115) => { S.disc(x, y, 0, r + 0.022, 16, 0x1b1715); S.disc(x + 0.004, y, 0, r, 16, 0xe2ab84); for (const s of [1, -1]) { S.disc(x + 0.008, y + 0.026, s * 0.042, 0.019, 8, 0xf7f4ee); S.disc(x + 0.011, y + 0.026, s * 0.040, 0.0095, 6, 0x1f1a18); } S.quad([x + 0.008, y - 0.05, 0.03], [x + 0.008, y - 0.05, -0.03], [x + 0.008, y - 0.038, -0.035], [x + 0.008, y - 0.038, 0.035], 0x6d2f28); };
const lamp = (S: Shape, x: number, y: number) => { S.box(x - 0.006, y, 0, 0.02, 0.05, 0.075, 0x23272a); S.disc(x + 0.007, y, 0, 0.022, 9, 0xfff2cf, M.LAMP); };
/** All of them in the frame of the chest: about 1.17 m above the ground, +x ahead. */
const SUITS: { name: string; draw: Draw; tights: number; tall?: number }[] = [
  { name: 'mustard', tights: 0xd9a514, draw(S) { lathe(S, [[0.24, -0.44, 0xe8b417, G], [0.30, -0.42, 0xe8b417, G], [0.305, 0.22, 0xe8b417, G], [0.295, 0.42, 0xe8b417, G], [0.22, 0.58, 0xe8b417, G], [0.14, 0.64, 0xd49a08, G], [0.12, 0.70, 0xd49a08, G], [0.025, 0.98, 0xd49a08, G], [0.0, 0.99]], 22, 0, 0, 0.92); S.box(0.292, -0.2, 0, 0.03, 0.17, 0.3, 0xb52a1c, G); face(S, 0.309, 0.12); lamp(S, 0.302, 0.36); } },
  { name: 'relish', tights: 0x3e7a3a, draw(S) { lathe(S, [[0.26, -0.44, 0x2f7d3c, G], [0.33, -0.40, 0x2f7d3c, G], [0.34, 0.32, 0x2f7d3c, G], [0.27, 0.42, 0xe9e4d4, G], [0.29, 0.44, 0xe9e4d4, G], [0.29, 0.58, 0xe9e4d4, G], [0.0, 0.59]], 22, 0, 0, 0.92); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = -0.36 + (i % 9) * 0.062, r = 0.335; if (cos(a) < 0.85) S.box(cos(a) * r, y, sin(a) * r * 0.92, 0.05, 0.04, 0.05, i % 3 ? 0x59a845 : 0x8bc34f, G); } face(S, 0.343, 0.10); lamp(S, 0.293, 0.5); } },
  { name: 'onion', tights: 0xc9bfae, draw(S) { lathe(S, [[0.10, -0.45, 0xb9a88a], [0.27, -0.38, 0xf0e8da, G], [0.39, -0.16, 0xf0e8da, G], [0.415, 0.08, 0xeadfe6, G], [0.37, 0.33, 0xe5d3df, G], [0.25, 0.52, 0xd9c7a6, G], [0.075, 0.66, 0xc9b184], [0.03, 0.80]], 22, 0, 0, 0.92, (a) => 1 + 0.018 * cos(a * 9)); for (let i = 0; i < 4; i++) S.tube([[0, 0.66, 0], [cos(i * 1.7) * 0.05, 0.80, sin(i * 1.7) * 0.05], [cos(i * 1.7) * 0.13, 0.90, sin(i * 1.7) * 0.13]], [0.02, 0.016, 0.004], 4, 0x8aa04a); face(S, 0.418, 0.09); lamp(S, 0.372, 0.34); } },
  { name: 'tomato', tights: 0xa32019, draw(S) { lathe(S, [[0.14, -0.44, RED, G], [0.34, -0.36, RED, G], [0.46, -0.10, RED, G], [0.475, 0.12, RED, G], [0.42, 0.36, RED, G], [0.28, 0.54, RED, G], [0.10, 0.60, RED, G], [0.0, 0.57]], 20, 0, 0, 0.94, (a) => 1 + 0.03 * cos(a * 5)); for (let i = 0; i < 6; i++) { const a = i * 1.047, u = [cos(a), sin(a)], v = [-u[1] * 0.045, u[0] * 0.045]; S.tri([v[0], 0.615, v[1]], [-v[0], 0.615, -v[1]], [u[0] * 0.23, 0.60, u[1] * 0.23], GREEN); S.tri([-v[0], 0.615, -v[1]], [v[0], 0.615, v[1]], [u[0] * 0.23, 0.60, u[1] * 0.23], GREEN); } S.cyl(0, 0, 0.58, 0.74, 0.03, 0.022, 6, GREEN); face(S, 0.478, 0.12); lamp(S, 0.43, 0.36); } },
  { name: 'pickle', tights: 0x3f6325, draw(S) { lathe(S, [[0.10, -0.46, 0x5d8c2c, G], [0.22, -0.40, 0x4f7f26, G], [0.27, -0.12, 0x4f7f26, G], [0.265, 0.20, 0x5d8c2c, G], [0.255, 0.45, 0x5d8c2c, G], [0.21, 0.66, 0x6b9a35, G], [0.10, 0.76, 0x6b9a35, G], [0.0, 0.78]], 14); for (let i = 0; i < 34; i++) { const a = i * 2.4 + 0.6, y = -0.36 + ((i * 0.618) % 1) * 0.98, r = y > 0.5 ? 0.235 : 0.262; if (cos(a) < 0.8) S.ball(cos(a) * r, y, sin(a) * r, 0.026, 0.02, 0.026, 5, 0x86b04a, G); } face(S, 0.268, 0.13); lamp(S, 0.262, 0.36); } },
  ...[0, 1].map((k) => ({ name: `pepper ${k + 1}`, tights: 0x7f9a22, tall: k ? 0.84 : 0.9, draw(S: Shape) { const s = k ? -1 : 1; S.tube([[0.02, -0.46, 0.02 * s], [0, -0.25, 0], [0, 0.10, 0], [0, 0.42, 0.02 * s], [-0.03, 0.66, 0.09 * s], [-0.10, 0.80, 0.20 * s]], [0.11, 0.205, 0.235, 0.215, 0.13, 0.012], 14, k ? 0xa9bd2e : 0xb9c93a, G); lathe(S, [[0.13, -0.44, GREEN], [0.12, -0.50, GREEN], [0.0, -0.5]], 10); face(S, 0.236, 0.13, 0.108); lamp(S, 0.226, 0.34); } })),
  { name: 'salt', tights: 0xb9bdc0, draw(S) { lathe(S, [[0.25, -0.44, 0xe9eef0, G], [0.29, -0.42, 0xe9eef0, G], [0.25, 0.22, 0xf6f8f8, G], [0.25, 0.26, 0xaab0b4, M.METAL], [0.26, 0.36, 0xaab0b4, M.METAL], [0.20, 0.50, 0xaab0b4, M.METAL], [0.09, 0.56, 0xaab0b4, M.METAL], [0.0, 0.57]], 10); for (let i = 0; i < 7; i++) { const a = i * 1.047, r = i ? 0.11 : 0; S.ball(cos(a) * r, 0.545 + (i ? -0.0 : 0.02), sin(a) * r, 0.016, 0.010, 0.016, 5, 0x24282b); } for (let i = 0; i < 30; i++) { const a = i * 2.4; if (cos(a) < 0.8) S.box(cos(a) * 0.272, -0.36 + (i % 7) * 0.05, sin(a) * 0.272, 0.02, 0.02, 0.02, 0x9fb06a); } face(S, 0.262, 0.05); lamp(S, 0.262, 0.31); } },
  { name: 'ketchup', tights: 0x8c1711, tall: 1.06, draw(S) { lathe(S, [[0.26, -0.46, RED, G], [0.32, -0.42, RED, G], [0.32, 0.24, RED, G], [0.30, 0.42, RED, G], [0.19, 0.62, RED, G], [0.135, 0.72, RED, G], [0.15, 0.73, 0xf4f1ea, G], [0.15, 0.88, 0xf4f1ea, G], [0.0, 0.89]], 22, 0, 0, 0.92); lathe(S, [[0.326, -0.34, 0xf4f1ea], [0.326, -0.08, 0xf4f1ea]], 22, 0, 0, 0.92); face(S, 0.323, 0.10, 0.122); lamp(S, 0.306, 0.37); } },
];

/** The middle of a path from a spot onward, a point every two metres, for as long as it goes on. */
function trail(s: Stage, x: number, z: number, dx: number, dz: number, n: number) {
  const out: [number, number][] = [], W = s.g.world;
  for (let i = 0; i < n; i++) {
    let a = 0, b = 0, any = false; for (let q = -4; q <= 4; q += 0.25) if (W.surface(x - dz * q, z + dx * q).cls === C.PATH) { if (!any) a = q; b = q; any = true; }
    const m = any && b - a < 6.5 ? ((a + b) / 2) * 0.7 : 0; x -= dz * m; z += dx * m; out.push([x, z]);
    const p = out[max(0, i - 5)], l = Math.hypot(x - p[0], z - p[1]); if (l > 6) { dx += ((x - p[0]) / l - dx) * 0.35; dz += ((z - p[1]) / l - dz) * 0.35; const k = Math.hypot(dx, dz); dx /= k; dz /= k; }
    x += dx * 2; z += dz * 2;
  }
  return out;
}

export function race(s: Stage): Play {
  // From behind the right shoulder, past the bench, and away along the lake to the left.
  const X = 1658.7, Z = -604.6, D = [0.515, -0.857], ahead = trail(s, X, Z, D[0], D[1], 60), behind = trail(s, X - D[0] * 2, Z - D[1] * 2, -D[0], -D[1], 16), WAY = [...behind.reverse(), ...ahead], ZERO = 16;
  const spot = (u: number, out: number): [number, number, number] => { const k = max(0, min(WAY.length - 1.001, u / 2 + ZERO)), i = Math.floor(k), f = k - i, a = WAY[i], b = WAY[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [a[0] + dx * f - (dz / l) * out, a[1] + dz * f + (dx / l) * out, Math.atan2(-dx, -dz)]; };
  interface Runner { p: Person; o: THREE.Mesh; u: number; v: number; sway: number; last: boolean; i: number }
  const all: Runner[] = SUITS.map((c, i) => {
    const S = new Shape(); c.draw(S); const o = solid(S), last = i === SUITS.length - 1; o.visible = false; s.root.add(o);
    const p = s.person({ scale: c.tall ?? 0.97 + 0.03 * sin(i * 5), style: 'plain', phase: last ? 0.4 : 0.3 }, { wear: 0, top: c.tights, low: c.tights });
    return { p, o, u: last ? -27 : -17 - i * 1.95, v: 2.6, sway: 0, last, i };
  });
  const once = new Once(), LATE = 13.0, LOOK = 17.5;
  return { length: 33, gift: 20, step(t, dt) {
    const K = all[all.length - 1];
    for (const r of all) {
      const n = all.length - 2 - r.i, panic = r.last ? 0 : ease(t, LOOK + 0.7 + n * 0.16, LOOK + 2.4 + n * 0.16);
      r.v = r.last ? (t < LATE ? 0 : min(7.1, 6.9 + 0.2 * sin(t * 3))) : 2.6 + panic * 3.9; r.u += r.v * dt;
      const [x, z, yaw] = spot(r.u, r.last ? 0.1 : 0.28 * (r.i % 2 ? 1 : -1)), p = r.p; p.hidden = r.last && t < LATE;
      p.x = x; p.z = z; p.y = s.ground(x, z); p.yaw = yaw; p.mode = 'walk'; p.speed = r.v;
      // A look over the shoulder, those at the back first. After that nobody looks round any more.
      p.look = !r.last && t > LOOK + n * 0.14 && t < LOOK + 1.5 + n * 0.1 ? { x: K.p.x, y: K.p.y + 1.5, z: K.p.z } : null;
      r.o.visible = !p.hidden && s.g.locals.wear(p, B.chest, r.o);
      // It is soft and heavy, and comes along a little late.
      const step = r.u * (r.last ? 2.05 : 2.75) + (r.last ? 0.7 : 0); r.sway = r.last ? 0.15 : 0.085 + 0.05 * panic; r.o.rotateX(sin(step) * r.sway); r.o.rotateZ(-0.03 + sin(step * 2 + 0.6) * r.sway * 0.4); r.o.position.y += 0.018 * sin(step * 2); r.o.translateX(-0.045);
      const away = Math.hypot(x - s.x, z - s.z); if (away > 84) { p.hidden = true; r.o.visible = false; }
    }
    if (s.narrow) { const q = t < LATE + 3 ? all[Math.min(7, Math.floor(max(0, t - 5) * 1.05))].p : K.p; if (t > 4.6) s.glance(q.x, q.y + 1.1, q.z, dt, 1.6); }
    // One beat for all of them: feet, and the rustle of foam.
    const beat = Math.floor((all[0].u * 2.75) / PI), k = beat * 1e-3; once.at(t, t > 0 ? k - 1e3 : 1e9, () => { const p = all[Math.floor(s.rnd() * 8)].p, L = s.near(p.x, p.z, 42); audio.hiss(620, 0.6, 0.12 * L, 0.10, 0, 0.03); s.hush(); });
    if (t > LATE && t < LATE + 10) { const b = Math.floor(K.u * 0.66); once.at(t, b * 1e-3 - 2e3, () => { const L = s.near(K.p.x, K.p.z, 60); audio.hiss(240, 0.8, 0.30 * L, 0.07); audio.hiss(900, 0.6, 0.14 * L, 0.14, 0.05, 0.04); s.hush(); }); }
    once.at(t, LOOK + 0.75, () => { const L = s.near(all[3].p.x, all[3].p.z, 90); for (const [f, a] of [[520, 0], [610, 0.12], [470, 0.2]]) audio.tone(f, 0.05 * L, 0.3, 'triangle', a, 0.03, f * 1.35); s.hush(); });
  } };
}
