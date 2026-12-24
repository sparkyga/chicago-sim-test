import * as THREE from 'three';
import type { Pose } from '../../../anim/solve';
import { audio } from '../../../core/audio';
import { M } from '../../../game/art';
import type { Game } from '../../../game/game';
import { People, WEAR, type Person } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import { FLOOR } from '../line';
import { SIT } from '../ride';
import type { Bulb } from './deck';
import { rides } from './deck';
import { abs, clamp, cos, ease, hypot, lane, lead, max, min, mix, once, PI, sin, span, speaker } from './kit';
import { place, type Month } from './month';
import { Loose, Worn } from './worn';

/** The table: half length, half width, its middle, how high it is. It stands to the left, so that one gets past behind the chairs on the right. */
const TX = 2.3, TZ = 0.4, ZM = -0.25, TOP = 0.75;
/** Who sits where: x, z, how far they are turned to the left, size, skin, hair, sweater, what else they wear. The end at the front is free. */
const FAMILY: [number, number, number, number, number, number, number, number][] = [
  [-2.78, ZM, 0, 0.93, 0xe8bc9c, 0xe6e2da, 0x6b4d86, WEAR.longHair], [-1.5, ZM + 0.76, PI / 2, 1.02, 0xe3ad88, 0xa9a7a3, 0x8f3f2c, 0], [0, ZM + 0.76, PI / 2, 0.97, 0x9a6038, 0x1f1a19, 0x2f5f4a, WEAR.longHair], [1.5, ZM + 0.76, PI / 2, 0.74, 0xc78a5f, 0x2c1f18, 0xd98a2a, 0],
  [-1.5, ZM - 0.76, -PI / 2, 1.0, 0xe3ad88, 0xa5482a, 0x3a5a78, WEAR.longHair], [0, ZM - 0.76, -PI / 2, 1.03, 0x9a6038, 0x1f1a19, 0x7a2f3a, 0], [1.5, ZM - 0.76, -PI / 2, 0.8, 0xc78a5f, 0x2c1f18, 0x4f7f9a, WEAR.longHair],
], MINE = { x: 2.8, z: ZM }, SOFA = { x: -5.75, z: 0.15 };
/** What is on the table: its name at the first bite, how large it is, where it begins. The candles are not to eat. */
const DISHES: [string, number, number, number][] = [['Turkey', 0.2, -0.2, 0], ['Potatoes', 0.125, 0.55, 0.16], ['Gravy', 0.085, -0.75, -0.16], ['Cranberries', 0.095, 0.95, -0.14], ['Green beans', 0.12, -1.2, 0.12], ['Stuffing', 0.125, 1.45, 0.1], ['Rolls', 0.12, -1.75, -0.1], ['Pumpkin pie', 0.135, 0.2, -0.22], ['', 0.05, -0.6, 0.2], ['', 0.05, 1.15, 0.22]], EAT = 8;

const chair = (S: Shape, x: number, z: number, a: number, c: number, up = 0) => { S.at(x, FLOOR, z, a); S.box(0, 0.42 + up, 0, 0.4, 0.035, 0.4, c, M.BOARDS); if (up) S.box(0, 0.44 + up / 2, 0, 0.3, up, 0.26, 0xe0a93b, 0); for (const [u, w] of [[0.18, 0.18], [0.18, -0.18], [-0.18, 0.18], [-0.18, -0.18]]) S.beam([u * 1.08, 0, w * 1.08], [u, u < 0 ? 0.92 : 0.42, w], 0.03, c); for (const w of [-0.1, 0, 0.1]) S.beam([-0.18, 0.44, w], [-0.185, 0.86, w], 0.018, c); S.box(-0.185, 0.9, 0, 0.03, 0.09, 0.42, c); S.at(0, 0, 0); };
/** Table with a long white cloth, chairs of three kinds, and the rest of the house as far as it fits. */
function home() {
  const S = new Shape(), y = FLOOR, W = 0xf2ece0, N = 24;
  S.box(0, y + TOP - 0.02, ZM, 2 * TX, 0.03, 2 * TZ, W, M.FABRIC, 'b');
  for (const s of [1, -1]) for (let i = 0; i < N; i++) { const p = (k: number, h: number) => { const x = -TX + (2 * TX * k) / N, f = h ? 0 : 0.028 * sin(k * 1.7); return [x, y + TOP - 0.02 - (h ? 0 : 0.3 + 0.015 * sin(k * 0.9)), ZM + s * (TZ + 0.004 + f)]; }; const q = [p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1)]; if (s < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], i % 2 ? W : 0xe6dfd0, M.FABRIC, true); }
  for (const s of [1, -1]) { const q = [[s * (TX + 0.004), y + TOP - 0.32, ZM + s * TZ], [s * (TX + 0.004), y + TOP - 0.32, ZM - s * TZ], [s * (TX + 0.004), y + TOP - 0.02, ZM - s * TZ], [s * (TX + 0.004), y + TOP - 0.02, ZM + s * TZ]]; S.quad(q[0], q[1], q[2], q[3], W, M.FABRIC, true); }
  S.box(0, y + TOP + 0.0, ZM, 2 * TX - 0.3, 0.004, 0.16, 0xb5652a, M.FABRIC, 'b'); for (const x of [-1.9, 1.9]) for (const z of [0.28, -0.28]) S.beam([x, y, ZM + z], [x, y + TOP - 0.04, ZM + z], 0.07, 0x6b4a30);
  FAMILY.forEach(([x, z, a, size], i) => chair(S, x, z, a, [0x7a5234, 0x7a5234, 0x9a7048, 0xf0ece2][i % 4], size < 0.85 ? 0.12 : 0)); chair(S, MINE.x, MINE.z, PI, 0x5a7a5a);
  // Plates that stay where they are, because somebody holds on to them.
  for (const [x, z] of [...FAMILY.map(([a, b]) => [abs(a) > 2 ? Math.sign(a) * (TX - 0.16) : a, abs(a) > 2 ? ZM : ZM + Math.sign(b - ZM) * (TZ - 0.115)]), [TX - 0.16, ZM]]) { S.cyl(x, z, y + TOP, y + TOP + 0.012, 0.085, 0.105, 16, 0xfaf8f2, M.GLOSS); S.cyl(x, z, y + TOP + 0.012, y + TOP + 0.014, 0.07, 0.07, 14, 0xe9e4d6); }
  // A rug, a floor lamp, the armchair, a set with the game on, a sideboard with more pie, coats.
  S.box(-5.4, y + 0.008, 0.0, 2.6, 0.016, 1.9, 0x7a3a34, M.FABRIC, 'b'); for (const s of [1, -1]) S.box(-5.4, y + 0.018, s * 0.84, 2.5, 0.004, 0.07, 0xd9b26a, M.FABRIC, 'b');
  { const { x, z } = SOFA, c = 0x6f7a4a; S.box(x, y + 0.26, z, 0.62, 0.3, 0.6, c, M.FABRIC, 'b'); S.box(x - 0.33, y + 0.56, z, 0.2, 0.96, 0.84, c, M.FABRIC, 'b'); for (const s of [1, -1]) S.box(x + 0.02, y + 0.34, z + s * 0.39, 0.72, 0.52, 0.17, c, M.FABRIC, 'b'); S.box(x + 0.6, y + 0.2, z, 0.34, 0.3, 0.46, c, M.FABRIC); }
  S.cyl(-6.55, -0.62, y, y + 0.03, 0.15, 0.14, 12, 0x8a6a3a); S.cyl(-6.55, -0.62, y, y + 1.5, 0.014, 0.014, 6, 0xc9a24a, M.METAL); S.cyl(-6.55, -0.62, y + 1.42, y + 1.72, 0.2, 0.12, 14, 0xffd79a, M.LAMP, false);
  S.box(-4.62, y + 0.26, -0.86, 0.44, 0.5, 0.5, 0x8a6240, M.BOARDS, 'b'); S.box(-4.62, y + 0.72, -0.86, 0.42, 0.4, 0.5, 0x5a3f28, M.BOARDS); S.box(-4.84, y + 0.74, -0.8, 0.012, 0.28, 0.32, 0x9fd0ea, M.LIT); S.box(-4.838, y + 0.655, -0.8, 0.014, 0.1, 0.32, 0x4f9a4a, M.LIT); for (const h of [0.66, 0.78]) S.cyl(-4.85, -1.03, y + h, y + h + 0.03, 0.018, 0.018, 6, 0xd9d2c2); for (const s of [1, -1]) S.beam([-4.62, y + 0.92, -0.86], [-4.62 - 0.05, y + 1.3, -0.86 + s * 0.22], 0.007, 0xc9ccd0);
  S.box(6.5, y + 0.42, 0.52, 0.5, 0.84, 1.3, 0x7a5234, M.BOARDS, 'b'); S.box(6.5, y + 0.86, 0.52, 0.56, 0.04, 1.38, 0x8f6440, M.BOARDS); for (const [z, c] of [[0.12, 0xc8702a], [0.5, 0x8f3a3a], [0.88, 0xc8702a]] as const) { S.cyl(6.48, z, y + 0.88, y + 0.92, 0.12, 0.15, 14, 0xc9ccd0, M.GLOSS); S.cyl(6.48, z, y + 0.905, y + 0.925, 0.14, 0.14, 14, c); } S.cyl(6.6, 1.05, y + 0.88, y + 1.06, 0.045, 0.05, 9, 0xf4f1ea, M.GLOSS);
  S.cyl(6.55, -0.85, y, y + 1.7, 0.02, 0.016, 6, 0x6b4a30); for (const [a, c] of [[0.4, 0x3a4a5e], [2.3, 0x8a3a34], [4.2, 0x5a5a4a]] as const) { S.beam([6.55, y + 1.6, -0.85], [6.55 + cos(a) * 0.14, y + 1.66, -0.85 + sin(a) * 0.14], 0.016, 0x6b4a30); S.tube([[6.55 + cos(a) * 0.13, y + 1.62, -0.85 + sin(a) * 0.13], [6.55 + cos(a) * 0.16, y + 1.3, -0.85 + sin(a) * 0.16], [6.55 + cos(a) * 0.17, y + 0.72, -0.85 + sin(a) * 0.17]], [0.03, 0.12, 0.14], 9, c, M.FABRIC); }
  for (const [x, z, c, r] of [[4.62, 1.08, 0xd9772a, 0.17], [4.95, 1.12, 0xcf8f3a, 0.12], [-6.75, 1.0, 0xd9772a, 0.2]] as const) { S.ball(x, y + r * 0.74, z, r, r * 0.76, r, 12, c); for (let i = 0; i < 8; i++) { const a = i * 0.785; S.ball(x + cos(a) * r * 0.5, y + r * 0.74, z + sin(a) * r * 0.5, r * 0.56, r * 0.78, r * 0.56, 8, c); } S.beam([x, y + r * 1.4, z], [x + 0.02, y + r * 1.8, z], 0.025, 0x5f6a34); }
  return S;
}
function dish(i: number): Shape {
  const S = new Shape(), bowl = (r: number, h: number, c: number, fill: number, up = 0.02) => { S.tube([[0, 0, 0], [0, h * 0.35, 0], [0, h, 0]], [r * 0.55, r * 0.9, r], 14, c, M.GLOSS, false); S.ball(0, h - 0.012, 0, r * 0.93, up + 0.012, r * 0.93, 12, fill, 0, 0, 1); };
  if (i === 0) { S.at(0, 0, 0); S.tube([[0, 0, 0], [0, 0.018, 0]], [[0.21, 0.15], [0.24, 0.17]], 18, 0xdfe3e4, M.GLOSS); S.ball(0, 0.1, 0, 0.155, 0.095, 0.115, 14, 0xa85a24, M.GLOSS); S.ball(-0.06, 0.12, 0, 0.09, 0.075, 0.09, 10, 0xb5652a, M.GLOSS); for (const s of [1, -1]) { S.ball(0.1, 0.09, 0.075 * s, 0.075, 0.045, 0.045, 9, 0x9c4f1e, M.GLOSS); S.tube([[0.15, 0.1, 0.07 * s], [0.215, 0.125, 0.05 * s]], [0.014, 0.017], 7, 0xf4ecd8); S.ball(0.225, 0.13, 0.047 * s, 0.022, 0.022, 0.022, 6, 0xffffff); } for (let k = 0; k < 9; k++) { const a = k * 0.7; S.ball(cos(a) * 0.19, 0.03, sin(a) * 0.13, 0.026, 0.014, 0.026, 6, k % 3 ? 0x4f8a3a : 0xc23a30); } }
  if (i === 1) { bowl(0.125, 0.075, 0x3f6f9f, 0xf6edca, 0.05); S.box(0.01, 0.13, 0, 0.035, 0.014, 0.03, 0xf4cf4a); }
  if (i === 2) { S.tube([[0, 0, 0], [0, 0.05, 0], [0, 0.075, 0]], [[0.05, 0.035], [0.085, 0.05], [0.095, 0.05]], 14, 0xf4f1ea, M.GLOSS, false); S.ball(0, 0.066, 0, 0.082, 0.006, 0.044, 12, 0x6b3f1e, M.GLOSS); S.tube([[-0.085, 0.07, 0], [-0.13, 0.075, 0], [-0.13, 0.03, 0], [-0.075, 0.025, 0]], [0.008, 0.008, 0.008, 0.008], 6, 0xf4f1ea, M.GLOSS); }
  if (i === 3) { bowl(0.095, 0.06, 0xd9e4e8, 0xa81f34, 0.02); for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 0.018 * Math.sqrt(k); S.ball(cos(a) * r, 0.076 - r * 0.12, sin(a) * r, 0.013, 0.012, 0.013, 6, 0xc22a3c, M.GLOSS); } }
  if (i === 4) { S.tube([[0, 0, 0], [0, 0.045, 0]], [[0.11, 0.075], [0.135, 0.095]], 14, 0xb5653a, M.GLOSS, false); S.ball(0, 0.03, 0, 0.125, 0.012, 0.086, 10, 0x35602a); for (let k = 0; k < 26; k++) { const a = k * 1.9, x = 0.085 * cos(k * 2.4) * Math.sqrt((k % 9) / 9), z = 0.055 * sin(k * 2.4); S.beam([x - 0.035 * cos(a), 0.045 + 0.004 * (k % 4), z - 0.035 * sin(a)], [x + 0.035 * cos(a), 0.05 + 0.004 * (k % 4), z + 0.035 * sin(a)], 0.009, k % 3 ? 0x4f9a3a : 0x3f8230); } }
  if (i === 5) { bowl(0.125, 0.06, 0x7a8f5a, 0xb07a40, 0.045); for (let k = 0; k < 22; k++) { const a = k * 2.4, r = 0.022 * Math.sqrt(k); S.box(cos(a) * r, 0.1 - r * 0.25, sin(a) * r, 0.026, 0.022, 0.024, [0xc99350, 0xa86a34, 0x5f8a3a][k % 3]); } }
  if (i === 6) { S.tube([[0, 0, 0], [0, 0.05, 0]], [0.095, 0.125], 14, 0xa9803f, M.FABRIC, false); S.ball(0, 0.03, 0, 0.11, 0.01, 0.11, 10, 0xf0ead8); for (let k = 0; k < 7; k++) { const a = k * 0.9, r = k ? 0.066 : 0; S.ball(cos(a) * r, k ? 0.06 : 0.085, sin(a) * r, 0.04, 0.03, 0.04, 9, 0xc98a42); } }
  if (i === 7) { S.tube([[0, 0, 0], [0, 0.032, 0]], [0.1, 0.135], 16, 0xc9ccd0, M.GLOSS, false); S.cyl(0, 0, 0.012, 0.03, 0.122, 0.122, 18, 0xc06a24, M.GLOSS); for (let k = 0; k < 20; k++) { const a = k * PI / 10; S.ball(cos(a) * 0.126, 0.034, sin(a) * 0.126, 0.018, 0.01, 0.018, 5, 0xd9a55e); } S.ball(0, 0.036, 0, 0.034, 0.024, 0.034, 9, 0xfaf6ea); }
  if (i > 7) { S.cyl(0, 0, 0, 0.02, 0.05, 0.035, 12, 0xc9a24a, M.METAL); S.cyl(0, 0, 0.02, 0.05, 0.016, 0.022, 9, 0xc9a24a, M.METAL); S.cyl(0, 0, 0.05, 0.19, 0.012, 0.011, 8, 0xf4ead2); S.ball(0, 0.212, 0, 0.0065, 0.017, 0.0065, 6, 0xffc65a, M.LIT); }
  return S;
}
const glasses = (S: Shape) => { for (const s of [1, -1]) { const p: number[][] = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * 2 * PI; p.push([0.121, 0.1 + sin(a) * 0.02, 0.04 * s + cos(a) * 0.024]); } S.tube(p, p.map(() => 0.0028), 4, 0xc9a24a, M.METAL, false); } S.beam([0.123, 0.103, -0.016], [0.123, 0.103, 0.016], 0.005, 0xc9a24a); };
const hatOf = (S: Shape) => { S.tube([[-0.01, 0.17, 0], [-0.01, 0.18, 0]], [[0.185, 0.18], [0.18, 0.175]], 18, 0x24262a); S.tube([[-0.01, 0.18, 0], [-0.012, 0.31, 0]], [[0.135, 0.128], [0.105, 0.1]], 16, 0x24262a); S.tube([[-0.01, 0.182, 0], [-0.01, 0.215, 0]], [[0.137, 0.13], [0.129, 0.122]], 16, 0xd9a63c, 0, false); S.box(0.126, 0.2, 0, 0.012, 0.045, 0.045, 0xe9c25a, M.METAL); };

/** Thanksgiving. Eight chairs, and one of them has been free for a while. */
export function november(g: Game): Month {
  const root = new THREE.Group(), world = new THREE.Group(), people = new People(8, 160, 160), who: Person[] = [], loose = new Loose(DISHES.map((_, i) => dish(i))); root.add(rides(home(), false, true), loose.mesh); world.add(people.root);
  FAMILY.forEach(([, , , scale, skin, hair, top, wear], i) => who.push(people.add({ x: 0, y: -99, z: 0, mode: 'sit', phase: (i * 0.41) % 1, keen: true, scale, folk: { skin, hair, top, low: [0x3d4a5a, 0x55483a, 0x2b2d31][i % 3], accent: top, wear } })));
  const nap = people.add({ x: 0, y: -99, z: 0, mode: 'sit', phase: 0.7, keen: true, scale: 1.02, folk: { skin: 0xe3ad88, hair: 0xa9a7a3, top: 0x7a6a4a, low: 0x55483a, accent: 0x7a6a4a, wear: 0 } });
  const worn = new Worn([{ p: who[0], bone: 'head', draw: glasses }, { p: who[3], bone: 'head', draw: hatOf }]); world.add(worn.mesh);
  const say = speaker(g, 'Dot', { hz: 205, rough: 0.35, quick: 0.95 }), ray = speaker(g, 'Ray', { hz: 105, rough: 0.2, quick: 0.8 });
  const D = DISHES.map(([, r, x, z]) => ({ x, z, vx: 0, vz: 0, r, a: 0 })), full = FAMILY.map(() => 0), tasted = new Set<number>(); let key = -1, clink = 0, tugX = 0, tugZ = 0, bite = -1, sits = false, eaten = '', drowsy = 0;
  const bulbs: Bulb[] = [{ at: [-6.55, FLOOR + 1.56, -0.62], tone: 6, size: 1.6, turn: 0.98 }];
  /** The dish that is in reach of the free end, and has not been tried, or null. */
  const near = () => { let b = -1, bd = 0.92; D.slice(0, EAT).forEach((d, i) => { const q = hypot(d.x - TX - 0.05, d.z * 0.8) + (tasted.has(i) ? 0.35 : 0); if (q < bd) { bd = q; b = i; } }); return b; };
  FAMILY.forEach(([fx, , fa, size], i) => { who[i].pose = (t: number): Pose => {
    const up = size < 0.85 ? 0.16 : 0, b = (t * 0.42 + i * 0.37) % 1, e = full[i] * (1 - drowsy), fork = e * span(b, 0.12, 0.62, 0.17), z = drowsy, side = abs(fx) > 2 ? 0 : 1;
    const P: Pose = { hip: [-0.05, 0.49 + up, 0], lean: 0.1 + 0.1 * e + 0.26 * z, hands: [[0.36, 0.8 / size, 0.15 + 0.05 * (i % 3)], [0.33 + 0.03 * (i % 2), 0.8 / size, -0.14 - 0.03 * (i % 3)]], palm: [[0, -1, -0.1], [0, -1, 0.1]], tips: [[1, 0.12, -0.7], [1, 0.12, 0.7]], grip: [mix(0.25, 0.8, e), 0.25], hold: [0.8, 0.8], seat: true, feet: [[0.36, 0.08 + up * 0.6, 0.11], [0.31, 0.08 + up * 0.6, -0.11]], toe: [0, 0], look: mix(0.18 + 0.05 * sin(t * 0.6 + i), 0.85, z), face: (1 - z) * clamp(gaze(i) * side, -1, 1) * (1 - e * 0.6), tilt: z * 0.22 * (i % 2 ? 1 : -1) };
    if (fork > 0.01) lead(P, 0, [0.2, 1.17 + up * 0.8, 0.05], fork, { palm: [-1, 0, -0.2], tips: [-0.1, 0.3, -1], grip: 0.8 }); void fa; return P;
  }; });
  /** Where somebody looks: to the turkey. */
  const gaze = (i: number) => { const [x, z, a] = FAMILY[i], t = Math.atan2(-(D[0].z + ZM - z), D[0].x - x) - a; return Math.atan2(sin(t), cos(t)); };
  nap.pose = (t: number): Pose => { const b = 0.02 * sin(t * 1.3); return { hip: [-0.08, 0.44, 0], lean: -0.4 + b * 0.4, hands: [[0.16, 0.66 + b, 0.07], [0.17, 0.63 + b, -0.05]], palm: [[-0.7, -0.7, 0], [-0.7, -0.7, 0]], tips: [[0.2, 0, -1], [0.2, 0, 1]], seat: true, feet: [[0.72, 0.42, 0.09], [0.74, 0.43, -0.07]], toe: [0.7, 0.7], look: 0.5, face: 0.25, tilt: 0.3, grip: [0.3, 0.3] }; };

  return {
    id: 11, root, world, bulbs, tones: [0xffb45a, 0xffa040, 0xffc070, 0xff8a3a, 0xffb45a], light: 0xffc27a, wave: 0.12, sits: 'Sit', holds: true,
    free: (x, z) => { if (x > -3.0 && x < 3.05) return z > 0.82 && z < 1.1 || (x > 2.5 && z > 0.12) || (x < -2.5 && z > 0.12); if (x < -4.25) return x > -5.05 && z > -0.5 && z < 0.9 || (z > 0.72 && x > -6.4 && z < 1.0); if (x > 4.25) return x < 6.05 && z < 0.85 && !(hypot(x - 6.55, z + 0.85) < 0.42); return !lane(x) || abs(z) < 1.1; },
    seats: [[MINE.x, MINE.z, PI, -0.02]],
    does: (s) => { if ((s.halt && s.stood > 0.5) || s.out > 0) return null; if (s.trip!.seat !== 0) return { label: 'Sit down', act: () => s.sit(0) }; const n = near(); return { label: n < 0 ? 'Wait for a dish' : 'Take a bite', act: () => { if (n < 0 || bite >= 0) { audio.play('nope', 0.3); return; } bite = 0; eaten = DISHES[n][0]; const was = tasted.size; tasted.add(n); audio.hiss(900, 1.2, 0.06, 0.09, 0.35); audio.hiss(700, 1.2, 0.05, 0.08, 0.6); g.hud.say(tasted.size === was ? `${eaten}, again` : tasted.size === EAT ? `${eaten}. That was all eight. Nobody has ever had all eight.` : `${eaten}. ${tasted.size} of ${EAT}`, tasted.size === EAT ? 4.5 : 2.4); } }; },
    seated: (n, s) => { sits = n === 0; if (sits && !once(s, 'sit')) { say(s, 'cloth', 'Reach is for amateurs. Lift the cloth.'); g.hud.say(g.hud.how('A, D, W and S lift the tablecloth', 'The stick lifts the tablecloth', 'The stick lifts the tablecloth'), 4.5); } if (sits && !s.trip?.outside) g.player.pitch = -0.32; },
    step: (dt, s) => {
      const [f, r] = sits ? g.input.move() : [0, 0], k = 1 - Math.exp(-9 * dt); tugX += (-f - tugX) * k; tugZ += (-r - tugZ) * k; if (bite >= 0 && (bite += dt) > 1.3) bite = -1;
      if (s.halt) return; const first = s.trip!.from === s.last;
      if (first && s.since > 8.6) say(s, 'late', 'You are late. Sit. Pass the potatoes before the curve.');
      if (s.last === 'fullerton' && s.since > 18) ray(s, 'ray', 'In my day the turkey stayed where it was.');
      if (s.last === 'armitage' && s.since > 27) say(s, 'curve', 'Curve. Everybody hold on to what they want to keep.');
      if (s.last === 'armitage' && s.since > 88) ray(s, 'seconds', 'Whoever sits outside in the curve gets seconds. It is a system.');
    },
    pose: (dt) => { if (!sits) return false; const e = bite >= 0 ? span(bite, 0.1, 1.2, 0.3) : 0, P: Pose = { ...SIT, lean: 0.12, hands: [[0.42, 0.78 + 0.1 * max(0, tugZ, tugX * 0.7), 0.27], [0.42, 0.78 + 0.1 * max(0, -tugZ, tugX * 0.7), -0.27]], palm: [null, null], tips: [null, null], bar: [[0, 0, -1], [0, 0, -1]], grip: [0.8, 0.8], hold: [1, 1] }; lead(P, 0, [0.2, 1.16, 0.05], e, { palm: [-1, 0, -0.2], tips: [-0.1, 0.3, -1], grip: 0.8 }); g.avatar.update(dt, 'ride', 0, { pose: P }); return true; },
    peek: () => ({ x: D.map((d) => d.x), z: D.map((d) => d.z), near: near(), tasted: tasted.size }),
    update: (dt, s) => {
      const far = s.tr.near > 170; root.visible = s.tr.near < 220; for (const p of people.all) p.hidden = far;
      if (s.tr.key !== key) { key = s.tr.key; tasted.clear(); DISHES.forEach(([, , x, z], i) => Object.assign(D[i], { x, z, vx: 0, vz: 0 })); }
      if (dt > 0) {
        // A waxed cloth: what is on it stays until something pulls harder than it holds, and then goes on for a while.
        const n = Math.ceil(min(dt, 0.1) / 0.017), h = min(dt, 0.1) / n; let hit = 0;
        for (let q = 0; q < n; q++) {
          for (const d of D) { const mine = clamp((d.x + 1.6) / 3.2), ax = -s.push * 1.15 + tugX * 1.5 * mine, az = s.curve * 1.05 + tugZ * -1.3 * mine, a = hypot(ax, az), v = hypot(d.vx, d.vz), hold = 0.42 + d.r; if (v < 0.02 && a < hold) { d.vx = d.vz = 0; continue; } const fx = v > 0.02 ? d.vx / v : ax / a, fz = v > 0.02 ? d.vz / v : az / a; d.vx += (ax - fx * hold * 0.75) * h; d.vz += (az - fz * hold * 0.75) * h; const w = hypot(d.vx, d.vz); if (w > 1.3) { d.vx *= 1.3 / w; d.vz *= 1.3 / w; } d.x += d.vx * h; d.z += d.vz * h; d.a += d.vz * h * 1.5; }
          for (let i = 0; i < D.length; i++) for (let k = i + 1; k < D.length; k++) { const a = D[i], b = D[k], dx = b.x - a.x, dz = b.z - a.z, m = a.r + b.r, l = hypot(dx, dz) || 1e-3; if (l >= m) continue; const o = (m - l) / 2, nx = dx / l, nz = dz / l, rel = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o; if (rel < 0) { a.vx += nx * rel * 0.55; a.vz += nz * rel * 0.55; b.vx -= nx * rel * 0.55; b.vz -= nz * rel * 0.55; hit = max(hit, -rel); } }
          for (const d of D) { const X = TX - 0.03 - d.r, Z = max(0.02, TZ - 0.02 - d.r); if (abs(d.x) > X) { d.x = Math.sign(d.x) * X; hit = max(hit, abs(d.vx)); d.vx *= -0.15; } if (abs(d.z) > Z) { d.z = Math.sign(d.z) * Z; hit = max(hit, abs(d.vz) * 0.7); d.vz *= -0.15; } }
        }
        if ((clink -= dt) < 0 && hit > 0.12 && !far) { clink = 0.09; const l = (s.trip ? 1 : audio.near(s.q.x, s.q.z, 40)) * min(1, hit * 1.6); audio.tone(1900 + 1500 * Math.random(), 0.03 * l, 0.14, 'sine', 0, 0.001); audio.tone(4100 + 1800 * Math.random(), 0.016 * l, 0.07, 'sine', 0, 0.001); }
        // Whoever has something in front of them eats.
        FAMILY.forEach(([x, z], i) => { let c = 0; for (const d of D.slice(0, EAT)) if (hypot(d.x - clamp(x, -TX, TX), d.z - clamp(z - ZM, -TZ, TZ)) < 0.42 + d.r) c++; full[i] += ((c > 0 ? 1 : 0) - full[i]) * (1 - Math.exp(-2.5 * dt)); });
      }
      drowsy = s.gone > 0 ? 1 : ease(s.out * 1.6); if (s.out > 0.05 && s.trip) say(s, 'bye', 'Take some home. Take all of it home.');
      D.forEach((d, i) => { const o = loose.list[i]; o.position.set(d.x, FLOOR + TOP + 0.006, ZM + d.z); o.rotation.set(0, d.a + i, 0); }); loose.done();
      FAMILY.forEach(([x, z, a, size], i) => place(who[i], s, x, z, a, size < 0.85 ? 0.02 : 0)); place(nap, s, SOFA.x, SOFA.z, 0, 0.0);
      people.update(g.stage.camera.position); worn.update(people);
    },
    left: () => { sits = false; },
    dispose: () => { people.dispose(); worn.dispose(); loose.dispose(); },
  };
}
