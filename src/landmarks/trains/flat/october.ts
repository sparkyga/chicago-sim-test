import * as THREE from 'three';
import type { V3 } from '../../../anim/rig';
import type { Pose } from '../../../anim/solve';
import { audio } from '../../../core/audio';
import { M } from '../../../game/art';
import type { Game } from '../../../game/game';
import { People, WEAR, type Person } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import { line, Tune } from '../../shows/kit';
import { FLOOR } from '../line';
import { SIT } from '../ride';
import type { Bulb } from './deck';
import { rides } from './deck';
import { abs, clamp, cos, ease, hypot, lane, max, min, mix, once, PI, sin } from './kit';
import { place, type Month, type Scene } from './month';
import { Worn } from './worn';

type Kind = 'violin' | 'viola' | 'cello' | 'bass' | 'clarinet' | 'flute';
/** Eleven of them: x, z, how far they are turned to the left, and what they play. The twelfth chair faces them all. */
const BAND: [number, number, number, Kind][] = [
  [2.15, 0.8, 0.42, 'violin'], [2.15, -0.8, -0.42, 'viola'], [1.05, 0.8, 0.36, 'violin'], [1.05, -0.8, -0.36, 'viola'], [-0.05, 0.8, 0.3, 'violin'], [-0.05, -0.8, -0.3, 'clarinet'],
  [-1.15, 0.8, 0.26, 'violin'], [-1.15, -0.8, -0.26, 'flute'], [-2.2, 0.74, 0.3, 'cello'], [-2.2, -0.74, -0.3, 'cello'], [-5.25, 0.0, 0, 'bass'],
], CHAIR = { x: 5.05, z: 0 }, BPM = 92, BEAT = 60 / BPM, BARS = 32, LONG = BARS * 3 * BEAT;
/** The bar in which nobody plays but one, in beats: it is written on the twelfth stand. */
const REST = 90, NEXT = 93;

// ------------------------------------------------------------------- music --
const TUNE = 'A4:2 D5:1 | F5:3 | E5:1 D5:1 Bb4:1 | G4:3 | A4:1 C#5:1 E5:1 | G5:2 F5:1 | F5:1 E5:1 D5:1 | A4:3 | C5:2 A4:1 | F#5:3 | G5:1 F5:1 D5:1 | Bb4:3 | A4:1 D5:1 F5:1 | E5:2 C#5:1 | D5:3 | D5:2 .:1 | C5:1.5 D5:0.5 C5:1 | A5:3 | G5:1.5 A5:0.5 G5:1 | E5:3 | Bb4:1 C5:1 E5:1 | G5:2 Bb5:1 | A5:1 G5:1 F5:1 | C5:3 | D5:1 F5:1 Bb5:1 | A5:2 G5:1 | F5:1 E5:1 F5:1 | D5:2 C5:1 | Bb4:1 D5:1 G5:1 | F5:1 E5:1 C#5:1 | .:3 | D5:3';
const SONG = '.:12 | .:3 | .:3 | D5:1 C5:1 Bb4:1 | F4:3 | .:12 | D5:3 | G4:1 A4:1 Bb4:1 | F4:3 | G4:2 A4:1 | F4:3 | .:3 | A4:3 | F5:1.5 E5:0.5 F5:1 | Bb4:3 | C5:2 Bb4:1 | G4:3 | E5:3 | C5:1 Bb4:1 A4:1 | F4:3 | Bb4:3 | D5:2 C5:1 | A4:3 | F#4:3 | G4:3 | A4:2 G4:1 | .:3 | F4+A4:3';
const CHORDS = 'Dm Dm Gm Gm A7 A7 Dm Dm D7 D7 Gm Gm Dm A7 Dm Dm F F C7 C7 C7 C7 F F Bb Bb F D7 Gm A7 - Dm'.split(' ');
const UPPER: Record<string, string> = { Dm: 'F3+A3+D4', Gm: 'G3+Bb3+D4', A7: 'G3+A3+C#4', D7: 'F#3+A3+C4', F: 'F3+A3+C4', C7: 'E3+G3+Bb3', Bb: 'F3+Bb3+D4' }, ROOT: Record<string, [string, string]> = { Dm: ['D2', 'A2'], Gm: ['G2', 'D2'], A7: ['A2', 'E2'], D7: ['D2', 'F#2'], F: ['F2', 'C2'], C7: ['C2', 'G2'], Bb: ['Bb2', 'F2'] };
/** A string or a reed: two copies that beat a little, through a narrow window. */
const bowed = (level: () => number, body: number, soft = 1) => (f: number, s: number, v: number, t: number) => { const L = v * level(); for (const [k, q] of [[1, 1], [1.0035, 0.8]]) audio.tone(f * k, L * q, s * 0.95 + 0.12, 'sawtooth', t, min(0.22, 0.32 * s) * soft, f * k, [min(3200, f * body), 0.55]); audio.tone(f, L * 0.5, s * 0.9 + 0.1, 'sine', t, 0.08); };

// ------------------------------------------------------------------ things --
const BROWN = 0x7a3b1a, BLACK = 0x17181b;
/** Body of a string instrument from the button up along +y, the strings toward +x. `k` 1 is a violin: 59 cm with its neck. */
function fiddle(S: Shape, k: number, c: number, at: (p: number[]) => number[]) {
  const half = (u: number) => (u < 0.06 ? 0.045 + u : u < 0.42 ? mix(0.105, 0.062, ease((u - 0.1) / 0.32)) : mix(0.062, 0.086, ease((u - 0.44) / 0.26)) * (u > 0.88 ? 1 - ((u - 0.88) / 0.12) ** 2 * 0.65 : 1)), N = 14, L = 0.355;
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, p = (u: number, s: number, x: number) => at([x * k, u * L * k, s * half(u) * k]); for (const [x, o] of [[0.019, 1], [-0.019, -1]]) { const q = [p(a, 1, x), p(a, -1, x), p(b, -1, x), p(b, 1, x)]; S.quad(q[0], q[1], q[2], q[3], o > 0 ? c : 0x5f2c14, M.GLOSS, true); } for (const s of [1, -1]) S.quad(p(a, s, -0.019), p(a, s, 0.019), p(b, s, 0.019), p(b, s, -0.019), 0x5a2a13, M.GLOSS, true); }
  const T = (pts: number[][], r: number[], h: number, m = 0) => S.tube(pts.map((p) => at(p.map((v) => v * k))), r.map((v) => v * k), 6, h, m);
  T([[0.022, 0.03, 0], [0.032, 0.12, 0]], [0.012, 0.016], BLACK); T([[0.026, 0.27, 0], [0.026, 0.4, 0], [0.018, 0.5, 0]], [0.012, 0.012, 0.011], BLACK); T([[0.002, 0.34, 0], [0.004, 0.52, 0], [-0.012, 0.575, 0], [0.006, 0.59, 0]], [0.013, 0.013, 0.012, 0.007], c, M.GLOSS); T([[0.022, 0.16, 0.022], [0.04, 0.16, 0], [0.022, 0.16, -0.022]], [0.003, 0.004, 0.003], 0xd9b27a);
  for (const s of [1, -1]) { T([[0.0205, 0.125, 0.03 * s], [0.0205, 0.19, 0.024 * s]], [0.0025, 0.0025], BLACK); T([[-0.004, 0.535, 0.03 * s], [-0.004, 0.535, -0.004 * s]], [0.005, 0.003], BLACK); }
}
const bow = (long: number) => (S: Shape) => { S.tube([[-0.05, -0.072, 0], [long * 0.5, -0.066, 0], [long - 0.05, -0.074, 0]], [0.0048, 0.0042, 0.0034], 5, 0x4a2412, M.GLOSS); S.beam([-0.02, -0.088, 0], [long - 0.05, -0.086, 0], 0.004, 0xf2ecd8); S.box(0.0, -0.082, 0, 0.045, 0.014, 0.012, BLACK); };
/** White front, black tie, and lapels over it. */
const tails = (tie: number) => (S: Shape) => { const p = (u: number, y: number, o: number) => [0.147 + o - 0.32 * u * u - 0.05 * max(0, y - 0.1), y, u]; for (let i = 0; i < 4; i++) { const u0 = -0.06 + i * 0.03, u1 = u0 + 0.03; S.quad(p(u1, -0.06, 0.006), p(u0, -0.06, 0.006), p(u0, 0.215, -0.012), p(u1, 0.215, -0.012), 0xf4f2ea, 0); } for (const s of [1, -1]) { S.tri([0.142, 0.222, 0.004 * s], [0.132, 0.2, 0.045 * s], [0.132, 0.24, 0.045 * s], tie, 0); S.tri([0.132, 0.24, 0.045 * s], [0.132, 0.2, 0.045 * s], [0.142, 0.222, 0.004 * s], tie, 0); } S.ball(0.142, 0.221, 0, 0.008, 0.01, 0.01, 5, tie); };

/** Twelve chairs with cane backs, twelve stands with a lamp each. */
function hall() {
  const S = new Shape(), y = FLOOR; let k = 0;
  const chair = (x: number, z: number, a: number) => { S.at(x, y, z, a); S.box(0, 0.44, 0, 0.4, 0.035, 0.4, 0x7c2430, M.FABRIC); for (const [u, w] of [[0.18, 0.18], [0.18, -0.18], [-0.18, 0.18], [-0.18, -0.18]]) S.beam([u, 0, w], [u * 0.95, u < 0 ? 0.88 : 0.43, w], 0.026, 0xc79a45, M.METAL); for (const h of [0.62, 0.74, 0.86]) S.beam([-0.175, h, 0.18], [-0.175, h, -0.18], h > 0.8 ? 0.032 : 0.018, 0xc79a45, M.METAL); S.at(0, 0, 0); };
  const stand = (x: number, z: number, a: number, h: number) => { S.at(x, y, z, a); S.cyl(0, 0, 0.1, h, 0.012, 0.01, 6, BLACK); for (let i = 0; i < 3; i++) { const b = i * 2.094; S.beam([0, 0.14, 0], [cos(b) * 0.2, 0.01, sin(b) * 0.2], 0.014, BLACK); } S.quad([-0.02, h - 0.05, -0.23], [-0.02, h - 0.05, 0.23], [0.1, h + 0.24, 0.23], [0.1, h + 0.24, -0.23], 0x1c1d20, 0, true); S.box(-0.03, h - 0.05, 0, 0.05, 0.015, 0.46, BLACK);
    for (const s of [1, -1]) { const p = (u: number, v: number) => [-0.026 + 0.12 * v, h - 0.03 + 0.26 * v, s * 0.107 + u * 0.1]; S.quad(p(-1, 0), p(1, 0), p(1, 0.95), p(-1, 0.95), 0xe9dcb4, M.SIGN); for (let l = 0; l < 5; l++) { const v = 0.12 + l * 0.17; for (const e of [0, 0.03, 0.06]) S.quad(...q4(p, -0.86, 0.86, v + e, 0.006), 0x6b5a40); if (s > 0 && x > 4) continue; for (let n = 0; n < 6; n++) { const u = -0.7 + n * 0.27, d = ((n * 7 + l * 5 + k) % 5) * 0.012; S.quad(...q4(p, u, u + 0.06, v + d, 0.022), BLACK); } } }
    S.tube([[0.09, h + 0.22, 0], [0.06, h + 0.31, 0], [-0.02, h + 0.315, 0]], [0.007, 0.007, 0.007], 5, 0xb58a3c, M.METAL); S.tube([[-0.02, h + 0.31, -0.09], [-0.02, h + 0.31, 0.09]], [0.022, 0.022], 7, 0xb58a3c, M.METAL); S.at(0, 0, 0); k++; };
  for (const [x, z, a, what] of BAND) { if (what === 'bass') { stand(x + 0.95, z + 0.22, a, 1.08); continue; } chair(x, z, a); const d = what === 'cello' ? 0.98 : 0.72; stand(x + cos(a) * d, z - sin(a) * d, a, 0.86); }
  chair(-5.7, -0.72, 0.5); chair(CHAIR.x, CHAIR.z, PI); stand(CHAIR.x - 0.66, CHAIR.z + 0.4, PI + 0.54, 0.88);
  // Cases, open and shut, chrysanthemums in pots, a chandelier hook on the wire.
  for (const [x, z, a, l] of [[6.2, 0.9, 0.05, 0.78], [6.35, -0.86, -0.12, 0.78], [-6.55, 0.75, 1.45, 0.82]] as const) { S.at(x, y, z, a); S.box(0, 0.06, 0, l, 0.12, 0.27, 0x3a2a20, M.FABRIC); S.box(0, 0.123, 0, l - 0.06, 0.008, 0.22, 0x7c2430, M.FABRIC); S.quad([-l / 2, 0.12, -0.135], [l / 2, 0.12, -0.135], [l / 2, 0.36, -0.26], [-l / 2, 0.36, -0.26], 0x3a2a20, 0, true); S.at(0, 0, 0); }
  for (const [x, z, c] of [[6.82, 0.4, 0xd98a2a], [6.82, -0.3, 0xb5452a], [-6.8, -0.3, 0xd98a2a], [-6.82, 0.2, 0xe3b23a], [-6.8, -0.95, 0xb5452a], [6.8, -1.05, 0xe3b23a]] as const) { S.cyl(x, z, y, y + 0.2, 0.09, 0.115, 9, 0x8a4a30); for (let i = 0; i < 14; i++) { const b = i * 2.4, r = 0.03 + 0.012 * i; S.ball(x + cos(b) * r, y + 0.3 + 0.06 * cos(i * 0.24) - r * 0.3, z + sin(b) * r, 0.045, 0.032, 0.045, 6, i % 4 ? c : 0x4f7040); } }
  S.quad([-2.75, y + 0.006, 0.31], [2.9, y + 0.006, 0.31], [2.9, y + 0.006, -0.31], [-2.75, y + 0.006, -0.31], 0x6f1f2a, M.FABRIC); for (const s of [1, -1]) S.quad([-2.75, y + 0.008, s * 0.28 + 0.015], [2.9, y + 0.008, s * 0.28 + 0.015], [2.9, y + 0.008, s * 0.28 - 0.015], [-2.75, y + 0.008, s * 0.28 - 0.015], 0xc79a45);
  return S;
}
const q4 = (p: (u: number, v: number) => number[], a: number, b: number, v: number, w: number): [number[], number[], number[], number[]] => { const o = (q: number[]) => [q[0] - 0.004, q[1] + 0.002, q[2]]; return [o(p(a, v)), o(p(b, v)), o(p(b, v + w)), o(p(a, v + w))]; };
function triangle() { const S = new Shape(), h = 0.115, p = [[0, -0.12, 0.024], [0, -0.12 - h, 0.075], [0, -0.12 - h, -0.06], [0, -0.128, 0.01]]; S.tube(p, [0.0038, 0.0038, 0.0038, 0.0038], 6, 0xd8dde0, M.METAL); S.beam([0, -0.06, 0.02], [0, -0.122, 0.022], 0.002, 0xe8e0c8); return rides(S, false, true); }
const beater = () => { const S = new Shape(); S.tube([[-0.05, -0.075, 0], [0.16, -0.075, 0]], [0.004, 0.004], 5, 0xd8dde0, M.METAL); return rides(S, false, true); };

/** Eleven people in evening dress. Nobody looks up, except once. */
export function october(g: Game): Month {
  const root = new THREE.Group(), world = new THREE.Group(), people = new People(12, 160, 160), who: Person[] = [], tri = triangle(), stick = beater();
  root.add(rides(hall())); world.add(people.root);
  const skins = [0xf0c4a4, 0x704327, 0xe3ad88, 0x9a6038, 0xf3cfb3, 0xc78a5f], hairs = [0x1f1a19, 0xa9a7a3, 0x4e3020, 0x1f1a19, 0xd8b36a, 0xa5482a, 0xa9a7a3], tops = [BLACK, BLACK, 0x4a1722, BLACK, 0x173a34, BLACK, BLACK, 0x26224a, BLACK, BLACK, BLACK];
  BAND.forEach(([, , , what], i) => who.push(people.add({ x: 0, y: -99, z: 0, mode: what === 'bass' ? 'stand' : 'sit', phase: (i * 0.37) % 1, keen: true, scale: 0.96 + (i % 4) * 0.02, folk: { skin: skins[(i * 5) % 6], hair: hairs[(i * 3) % 7], top: tops[i], low: BLACK, accent: BLACK, wear: WEAR.coat | (tops[i] !== BLACK || i === 9 ? WEAR.longHair : 0) } })));

  // Where hands and instruments are, in the frame of whoever plays. A bow goes to and fro on its string, across the neck.
  const V0: V3 = [0.035, 1.02, -0.13], D: V3 = [0.775, 0.03, -0.63], E: V3 = [0.56, -0.36, 0.745], add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], neg = (a: V3): V3 => [-a[0], -a[1], -a[2]];
  const C0: V3 = [0.46, 0.13, 0.04], CD: V3 = [-0.36, 0.925, -0.12], CE: V3 = [0.22, -0.08, 0.97], B0: V3 = [0.42, 0.18, 0.0], BD: V3 = [-0.17, 0.98, -0.1];
  /** Turns the frame of an instrument (y along the neck, x toward the strings) into a place on the player; y in the frame of the hips. */
  const lay = (o: V3, d: V3, up: V3, hip: number) => { const Y = new THREE.Vector3(...d).normalize(), X = new THREE.Vector3(...up).addScaledVector(Y, -new THREE.Vector3(...up).dot(Y)).normalize(), Z = new THREE.Vector3().crossVectors(X, Y), v = new THREE.Vector3(); return (p: number[]) => { v.set(o[0], o[1] - hip, o[2]).addScaledVector(X, p[0]).addScaledVector(Y, p[1]).addScaledVector(Z, p[2]); return [v.x + 0.04, v.y, v.z]; }; };
  const parts: ConstructorParameters<typeof Worn>[0] = [];
  BAND.forEach(([, , , what], i) => {
    const p = who[i]; parts.push({ p, bone: 'chest', draw: tails(i % 3 ? BLACK : 0xf4f2ea) });
    if (what === 'violin' || what === 'viola') { const at = lay(V0, D, [0.1, 1, 0.25], 0.77); parts.push({ p, bone: 'chest', draw: (S) => fiddle(S, what === 'viola' ? 1.13 : 1, what === 'viola' ? 0x8f4a20 : BROWN, at) }, { p, bone: 'handR', draw: bow(0.72) }); }
    if (what === 'cello') { const at = lay(C0, CD, [1, 0.35, 0.05], 0.52); parts.push({ p, bone: 'hips', draw: (S) => { fiddle(S, 2.12, 0x8a4420, at); S.tube([at([0, 0, 0]), at([0, -0.14, 0])], [0.008, 0.004], 5, 0x9aa2a6, M.METAL); } }, { p, bone: 'handR', draw: bow(0.7) }); }
    if (what === 'bass') { const at = lay(B0, BD, [1, 0.2, 0.05], 0.9); parts.push({ p, bone: 'hips', draw: (S) => { fiddle(S, 3.05, 0x7a3a1a, at); S.tube([at([0, 0, 0]), at([0, -0.17, 0])], [0.012, 0.006], 5, 0x9aa2a6, M.METAL); } }, { p, bone: 'handR', draw: bow(0.68) }); }
    if (what === 'clarinet') parts.push({ p, bone: 'chest', draw: (S) => { const a = [0.155, 0.36, 0], b = [0.4, -0.13, 0], q = (u: number) => [mix(a[0], b[0], u), mix(a[1], b[1], u), 0]; S.tube([q(0), q(0.12), q(0.9), q(1)], [0.006, 0.013, 0.014, 0.032], 9, BLACK, M.GLOSS); for (let k = 1; k < 9; k++) S.tube([q(0.12 + k * 0.085), q(0.13 + k * 0.085)], [0.0165, 0.0165], 8, 0xd0d6da, M.METAL); } });
    if (what === 'flute') parts.push({ p, bone: 'head', draw: (S) => { S.tube([[0.132, 0.058, -0.07], [0.165, -0.075, 0.54]], [0.0095, 0.0095], 8, 0xd8dde0, M.METAL); for (let k = 0; k < 9; k++) S.ball(0.146 + k * 0.0022, 0.02 - k * 0.0092, 0.14 + k * 0.042, 0.009, 0.004, 0.009, 6, 0xbac2c6, M.METAL); } });
  });
  const worn = new Worn(parts); world.add(worn.mesh);
  // A lamp on every stand, which goes out when its musician goes: from the front to the back, the bass last.
  const bulbs: Bulb[] = BAND.map(([x, z, a, what], i) => { const d = what === 'bass' ? 0.93 : (what === 'cello' ? 0.98 : 0.72) - 0.02; return { at: [x + cos(a) * d, FLOOR + (what === 'bass' ? 1.38 : 1.165), z - sin(a) * d + (what === 'bass' ? 0.22 : 0)], tone: 6, size: 0.85, turn: gone(i) }; }); bulbs.push({ at: [CHAIR.x - 0.66, FLOOR + 1.18, CHAIR.z + 0.4], tone: 6, size: 0.85, turn: 0.99 });

  let mt = (Date.now() / 1000) % LONG, held = 0, struck = -1, ting = -9, near = 0, gaze = 0, nod = 0, sits = false, lap = -1, out = 0; const left = () => BAND.filter((_, i) => out < gone(i)).length;
  const lev = (n: number) => () => near * n * (left() / 11) ** 0.5, melody = new Tune([line(TUNE, 0, 1)], BPM, bowed(lev(0.095), 2.6)), reed = new Tune([line(SONG, 0, 1)], BPM, (f, s, v, t) => { const L = v * near * 0.045 * (out > 0.35 ? 0 : 1); audio.tone(f, L, s + 0.1, 'sine', t, 0.07); audio.tone(f * 3, L * 0.35, s * 0.9, 'sine', t, 0.08); audio.tone(f * 5, L * 0.12, s * 0.7, 'sine', t, 0.08); });
  const oom = new Tune([line(CHORDS.map((c, i) => (c === '-' ? '.:3' : i === 31 ? `${UPPER[c]}:3` : `.:1 ${UPPER[c]}:1 ${UPPER[c]}:1`)).join(' '), 0, 1)], BPM, bowed(lev(0.034), 3.2, 0.6)), low = new Tune([line(CHORDS.map((c, i) => (c === '-' ? '.:3' : `${ROOT[c][i % 2]}:${i === 31 ? 3 : 2} ${i === 31 ? '' : '.:1'}`)).join(' '), 0, 1)], BPM, (f, s, v, t) => { const L = v * near * 0.12; audio.tone(f * 2, L * 0.45, s * 0.8, 'triangle', t, 0.03); audio.tone(f, L, s, 'triangle', t, 0.03); });
  const R4 = new THREE.Matrix4(), Q4s = new THREE.Quaternion(), all = [melody, reed, oom, low];
  const hit = (s: Scene) => {
    ting = 0; for (const [f, l, d] of [[4186, 0.045, 1.8], [5587, 0.026, 1.3], [8372, 0.012, 0.8], [2793, 0.012, 0.6]]) audio.tone(f, l, d, 'sine', 0, 0.001);
    const b = mt / BEAT; if (b > REST - 0.7 && b < NEXT + 0.01 && struck !== lap) { struck = lap; nod = 1; if (!once(s, 'ting')) g.hud.say('Thirty bars of rest, one note. That was it.', 3.4); }
  };

  const look = (i: number, t: number): [number, number] => { const [x, z, a] = BAND[i], to = Math.atan2(-(CHAIR.z - z), CHAIR.x - x) - a, k = ease(gaze * 1.6 - (i % 5) * 0.13); return [mix(0.05 * sin(t * 0.4 + i), clamp(Math.atan2(sin(to), cos(to)), -1.2, 1.2), k), mix(0.24 + 0.03 * sin(t * 0.5 + i * 2), -0.02, k) + 0.3 * span01(nod, i)]; };
  BAND.forEach(([, , , what], i) => { who[i].pose = (t: number): Pose => {
    // To and fro with the bar; the others play two short notes after the first beat.
    const b = mt / BEAT, bar = Math.floor(b / 3), u = b / 3 - bar, quiet = (b > REST - 0.15 && b < NEXT) || left() === 0 ? 1 : 0, tune = what === 'violin' || (what === 'viola' && i === 1), stroke = tune || what === 'cello' ? (bar % 2 ? 1 - ease(u * 1.04) : ease(u * 1.04)) : 0.4 + 0.22 * (u < 0.33 ? 1 - ease(u * 3) : u < 0.67 ? ease(u * 3 - 1) : 1 - ease(u * 3 - 2)), h = mix(0.15, 0.52, stroke), rock = 0.05 * sin(b * PI / 3 + i) * (1 - quiet), [face, down] = look(i, t), wob = 0.006 * sin(t * 34 + i);
    const P: Pose = { hip: [-0.04, 0.49, 0], lean: 0.03 + rock * 0.4, hands: [[0.3, 0.6, 0.2], [0.3, 0.6, -0.2]], seat: true, feet: [[0.4, 0.08, 0.13], [0.33, 0.08, -0.13]], toe: [0, 0], grip: [0.8, 0.7], hold: [1, 1], look: down, face, twist: rock, bar: [null, null], palm: [null, null], tips: [null, null], tilt: 0 };
    const draw = (o: V3, d: V3, at: number, e: V3, k: number, lift: V3) => { P.hands[0] = add(add(add(o, d, at), e, h * k), lift, quiet * 0.05 + 0.012); P.bar![0] = neg(e); };
    if (what === 'violin' || what === 'viola') { draw(V0, D, 0.19, E, 1, [0, 1, 0]); const f = add(V0, D, 0.47 + 0.04 * sin(b * 1.1 + i) + wob); P.hands[1] = [f[0], f[1] - 0.045, f[2]]; P.bar![1] = D; P.tilt = -0.2; P.face = face - 0.28 * (1 - gaze); P.bend = [null, [0.1, -1, 0.35]]; }
    if (what === 'cello') { draw(C0, CD, 0.36, CE, 1, [1, 0, 0]); P.hands[1] = add(add(C0, CD, 1.0 + 0.09 * sin(b * 0.7) + wob), [1, 0.35, 0.05], 0.05); P.bar![1] = neg(CD); P.feet = [[0.46, 0.08, 0.27], [0.46, 0.08, -0.27]]; P.out = [0.5, 0.5]; P.knee = [0.55, 0.55]; P.lean = 0.02; }
    if (what === 'bass') { P.hip = [-0.02, 0.88, 0.02]; P.seat = false; P.feet = [[0.02, 0.075, 0.17], [-0.06, 0.075, -0.15]]; P.out = [0.35, 0.3]; draw(B0, BD, 0.55, CE, 0.9, [1, 0, 0]); P.hands[1] = add(add(B0, BD, 1.36 + 0.12 * sin(b * 0.5) + wob), [1, 0.2, 0.05], 0.07); P.bar![1] = neg(BD); P.lean = 0.12; }
    if (what === 'clarinet') { const sw = 0.02 * sin(b * 0.9); P.hands = [[0.36 + sw, 0.77, 0.045], [0.27 + sw, 0.93, -0.045]]; P.palm = [[-0.3, 0, -1], [-0.3, 0, 1]]; P.tips = [[0.7, 0.3, -0.5], [0.7, 0.3, 0.5]]; P.bar = undefined; P.grip = [0.6 + 0.1 * sin(b * 6), 0.6 + 0.1 * sin(b * 7)]; P.look = min(down, 0.12); }
    if (what === 'flute') { P.hands = [[0.15, 1.06, 0.36], [0.23, 1.1, 0.13]]; P.palm = [[0.9, 0.2, -0.2], [-1, 0.2, 0]]; P.tips = [[0.3, 0.8, -0.4], [-0.2, 0.75, 0.5]]; P.bar = undefined; P.grip = [0.55 + 0.1 * sin(b * 6), 0.55 + 0.1 * sin(b * 5)]; P.look = min(down, 0.05); P.face = face * gaze + 0.12; P.bend = [[-0.1, -1, 0.35], [0.15, -1, -0.2]]; }
    return P;
  }; });

  return {
    id: 10, root, world, bulbs, tones: [0xffb45a, 0xffa94a, 0xffb45a, 0xffc070, 0xffa94a], light: 0xffb870, wave: 0.1, noise: 0.3, sits: 'Sit',
    free: (x, z) => { if (hypot(x - CHAIR.x, z - CHAIR.z) < 0.36 || hypot(x - CHAIR.x + 0.66, z - CHAIR.z - 0.4) < 0.26) return false; if (abs(x) < 2.9) return abs(z) < 0.26; if (x < -4.25) return z < -0.45 && x > -5.3 && z > -1.0 ? x > -5.2 : abs(z) > 0.62 && x > -4.7; if (x > 4.4) return x < 6.05 || abs(z) < 0.3; return !lane(x) || abs(z) < 1.1; },
    seats: [[CHAIR.x, CHAIR.z, PI, 0]],
    does: (s) => { if ((s.halt && s.stood > 0.5) || s.out > 0) return null; if (s.trip!.seat === 0) return { label: 'Strike the triangle', act: () => { if (ting > 0.25 || ting < 0) hit(s); } }; return hypot(s.me.x - CHAIR.x, s.me.z - CHAIR.z) < 1.9 ? { label: 'Take the twelfth chair', act: () => s.sit(0) } : null; },
    seated: (n, s) => { sits = n === 0; if (sits && !once(s, 'chair')) { const b = mt / BEAT, bars = Math.floor(((REST - b + 96) % 96) / 3); g.hud.say(`The sheet says: rest for ${bars} bars, then one note`, 4.5); } if (!sits) { tri.removeFromParent(); g.avatar.hold(null); } },
    pose: (dt) => {
      if (!sits) return false; const A = g.avatar, up = ting >= 0 && ting < 0.35 ? sin(ting / 0.35 * PI) : 0, b = mt / BEAT, ready = ease((b - REST + 6) / 4) * (b < NEXT + 1 ? 1 : 0);
      if (stick.parent !== A.hand(0)) A.hold(stick); if (tri.parent !== A.hand(1)) A.hand(1).add(tri);
      A.update(dt, 'ride', 0, { pose: { ...SIT, lean: 0.02, hands: [[0.33 + 0.02 * up, 0.72 + 0.14 * ready + 0.02 * up, 0.17 - 0.07 * ready - 0.06 * up], [0.42, 0.84 + 0.18 * ready, -0.13]], palm: [null, null], tips: [null, null], bar: [[0.75, 0.2, -0.6], [1, 0, 0]], grip: [0.8, 0.9] } });
      // It hangs straight down from the hand, whichever way that is turned.
      const H = A.hand(1); H.updateWorldMatrix(true, false); tri.position.set(0, -0.075, 0.02); tri.quaternion.setFromRotationMatrix(R4.extractRotation(H.matrixWorld)).invert().multiply(Q4s.setFromRotationMatrix(R4.extractRotation(A.root.matrixWorld)));
      return true;
    },
    peek: () => ({ beat: mt / BEAT, held, gaze, struck: struck === lap, left: left() }),
    update: (dt, s) => {
      const far = s.tr.near > 170; root.visible = s.tr.near < 220; out = s.gone > 0 ? 1 : s.out * 1.02;
      near = s.trip ? 1 : far ? 0 : audio.near(s.q.x, s.q.z, 75) * 0.9; if (!g.input.active) near = 0;
      if (dt > 0) {
        const b = mt / BEAT, wait = sits && b >= NEXT - 0.05 && b < NEXT && struck !== lap && held < 3.4 && out === 0;
        // For one bar nobody plays. If the twelfth chair is taken, they wait for it, bows in the air, and look.
        if (wait) { held += dt; if (held > 2.6 && held - dt <= 2.6) audio.hiss(700, 1.5, 0.05, 0.16); } else mt += dt; if (mt >= LONG) { mt -= LONG; for (const q of all) q.rewind(); held = 0; } if (lap !== Math.floor((s.tr.t - mt) / LONG + 0.5)) { lap = Math.floor((s.tr.t - mt) / LONG + 0.5); }
        const lookUp = sits && ((b > REST - 1.5 && b < NEXT && struck !== lap) || held > 0.1 && struck !== lap && b < NEXT); gaze += ((lookUp ? 1 : 0) - gaze) * (1 - Math.exp(-(lookUp ? 3.2 : 5) * dt)); nod = max(0, nod - dt * 0.8); if (ting >= 0) ting = ting > 4 ? -9 : ting + dt;
        if (near > 0.01 && out < 0.999) for (const q of all) q.play(mt, 1);
      }
      BAND.forEach(([x, z, a, what], i) => { const p = who[i]; p.hidden = far || out >= gone(i); place(p, s, x - (what === 'bass' ? 0.0 : 0.02), z, a, 0); });
      people.update(g.stage.camera.position); worn.update(people);
    },
    left: () => { sits = false; tri.removeFromParent(); g.avatar.hold(null); },
    dispose: () => { tri.removeFromParent(); if (stick.parent) g.avatar.hold(null); tri.geometry.dispose(); stick.geometry.dispose(); people.dispose(); worn.dispose(); },
  };
}
/** The turn in which each of them puts out the lamp and is not there any more. */
const gone = (i: number) => 0.1 + i * 0.082;
const span01 = (n: number, i: number) => { const u = 1 - n - (i % 4) * 0.06; return n > 0 && u > 0 && u < 0.6 ? sin((u / 0.6) * PI) : 0; };
