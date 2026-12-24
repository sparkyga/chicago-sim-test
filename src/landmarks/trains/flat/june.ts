import * as THREE from 'three';
import { clip, type Motion } from '../../../anim/clips';
import { Body } from '../../../anim/rig';
import { pose, type Pose } from '../../../anim/solve';
import { audio } from '../../../core/audio';
import { M, sign } from '../../../game/art';
import type { Game } from '../../../game/game';
import { People, WEAR, type Folk, type Person } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import { line, Tune } from '../../shows/kit';
import { FLOOR } from '../line';
import { cap } from './cap';
import { rides, type Bulb } from './deck';
import { abs, clamp, cos, ease, hypot, lane, lead, max, min, mix, once, PI, sin, span, speaker } from './kit';
import { place, type Month } from './month';
import { Loose, Worn } from './worn';

/** Where they stand, and the seconds of the run at which it happens: the rings after Armitage, the question right before the curve that screams, the answer after it. */
const OFF = { x: -5.75, z: 0 }, PAIR = [{ x: -4.95, z: 0.34 }, { x: -4.95, z: -0.34 }] as const, RINGS = 679, ASK = 735, SO = 747.5, KISS = 750.5, DANCE = 757, THROW = 788;
/** The chairs, in three and a half rows on both sides of the carpet. The last one is free. */
const ROWS: [number, number][] = [[-2.35, 0.82], [-2.35, -0.82], [-1.35, 0.82], [-1.35, -0.82], [-0.35, 0.82], [-0.35, -0.82], [0.65, -0.82], [0.65, 0.82]];
const PINK = 0xf0a0b4, WHITE = 0xf6f3ea, LEAF = 0x5f8f4a, CREAM = 0xf0e2c4;

const bloom = (S: Shape, x: number, y: number, z: number, r: number, c: number) => { S.ball(x, y, z, r, r * 0.8, r, 7, c); S.ball(x + r * 0.3, y + r * 0.4, z + r * 0.2, r * 0.5, r * 0.4, r * 0.5, 5, c === WHITE ? 0xf4d98a : 0xfbe6ea); };
function chapel() {
  const S = new Shape(), y = FLOOR;
  for (const s of [1, -1]) S.beam([-6.2, y, s * 0.95], [-6.2, y + 1.55, s * 0.95], 0.06, WHITE); const top: number[][] = []; for (let i = 0; i <= 18; i++) { const a = (i / 18) * PI; top.push([-6.2, y + 1.55 + sin(a) * 0.72, cos(a) * 0.95]); } S.tube(top, top.map(() => 0.03), 7, WHITE, 0, false);
  for (let i = 0; i < 64; i++) { const u = i / 63, a = u * PI * 1.5 - PI * 0.25, k = clamp(a / PI), low = a < 0 ? -a : a > PI ? a - PI : 0, z = cos(k * PI) * 0.95, h = low ? 1.55 - low * 1.5 : 1.55 + sin(k * PI) * 0.72, q = 0.07 * sin(i * 5.3), w = 0.06 * cos(i * 3.7); if (i % 3 === 0) S.ball(-6.17 + q, y + h + w, z, 0.1, 0.085, 0.1, 6, LEAF, M.FOLIAGE); else bloom(S, -6.15 + q, y + h + w, z + 0.05 * sin(i * 2.9), 0.055 + 0.02 * abs(sin(i * 1.7)), [WHITE, PINK, 0xe87f9a, CREAM][i % 4]); }
  S.box(-1.6, y + 0.006, 0, 7.0, 0.008, 0.62, WHITE, M.FABRIC, 'b'); for (let i = 0; i < 46; i++) { const x = -4.6 + ((i * 37) % 60) / 10, z = 0.28 * sin(i * 7.1); S.quad([x, y + 0.013, z + 0.02], [x + 0.03, y + 0.013, z + 0.012], [x + 0.026, y + 0.013, z - 0.016], [x - 0.006, y + 0.013, z - 0.01], [PINK, 0xe87f9a, CREAM][i % 3]); }
  for (const [x, z] of ROWS) { S.at(x, y, z, PI); S.box(0, 0.44, 0, 0.38, 0.03, 0.38, WHITE); for (const [u, w] of [[0.17, 0.17], [0.17, -0.17], [-0.17, 0.17], [-0.17, -0.17]]) S.beam([u, 0, w], [u * 0.97, u < 0 ? 0.9 : 0.43, w], 0.026, WHITE); for (const h of [0.6, 0.72, 0.86]) S.beam([-0.167, h, 0.17], [-0.167, h, -0.17], h > 0.8 ? 0.032 : 0.018, WHITE); S.at(0, 0, 0); }
  for (const [x, z] of ROWS) if (abs(x + 1.35) < 1.1) { const e = z > 0 ? -1 : 1; S.beam([x + 0.17, y + 0.88, z + e * 0.19], [x + 0.17, y + 0.62, z + e * 0.2], 0.012, 0xf2b8c6); bloom(S, x + 0.17, y + 0.88, z + e * 0.21, 0.05, PINK); bloom(S, x + 0.2, y + 0.82, z + e * 0.21, 0.035, WHITE); }
  // Garlands on the railings, the table with the cake, one with glasses, presents.
  for (const s of [1, -1]) for (const [a, b] of [[-6.9, -4.3], [-2.8, 0], [0, 2.8], [4.3, 6.9]]) { const n = 12; for (let i = 0; i <= n; i++) { const u = i / n, h = 1.1 - 0.2 * 4 * u * (1 - u), x = mix(a, b, u); S.ball(x, y + h, s * 1.385, 0.075, 0.05, 0.04, 5, i % 2 ? LEAF : 0x4f7f3e, M.FOLIAGE); if (i % 3 === 0) bloom(S, x, y + h + 0.01, s * 1.42, 0.05, [WHITE, PINK][i % 2]); } }
  for (const [x, z, r, h] of [[5.5, -0.62, 0.42, 0.72], [5.35, 0.78, 0.27, 0.95]] as const) { S.cyl(x, z, y + h - 0.02, y + h, r, r, 20, WHITE, M.FABRIC); for (let i = 0; i < 20; i++) { const p = (k: number, t: number) => { const a = (k / 20) * 2 * PI, q = r * (t ? 1 : 1.06 + 0.06 * (k % 2)); return [x + cos(a) * q, y + (t ? h - 0.01 : 0.06), z + sin(a) * q]; }; S.quad(p(i + 1, 0), p(i, 0), p(i, 1), p(i + 1, 1), i % 2 ? WHITE : 0xe9e3d6, M.FABRIC, true); } }
  for (let i = 0; i < 8; i++) { const a = i * 0.785, X = 5.35 + cos(a) * 0.17, Z = 0.78 + sin(a) * 0.17; S.cyl(X, Z, y + 0.95, y + 0.955, 0.024, 0.024, 8, 0xdfe9ec, M.GLOSS); S.cyl(X, Z, y + 0.955, y + 1.02, 0.004, 0.004, 5, 0xdfe9ec, M.GLOSS); S.cyl(X, Z, y + 1.02, y + 1.11, 0.013, 0.021, 8, 0xf2dfa0, M.GLOSS); }
  for (const [x, z, a, b, h, c, r] of [[6.45, 0.5, 0.42, 0.4, 0.3, 0x7fb0c8, WHITE], [6.4, 0.95, 0.34, 0.3, 0.22, 0xd98a9c, 0xd8a840], [6.5, 0.52, 0.26, 0.24, 0.2, 0xf2ead8, 0x5f8f4a]] as const) { const o = b < 0.25 ? 0.3 : 0; S.box(x, y + o + h / 2, z, a, h, b, c, M.SHOW, 'b'); S.box(x, y + o + h / 2, z, a + 0.012, h + 0.012, 0.045, r, 0, 'b'); S.box(x, y + o + h / 2, z, 0.045, h + 0.012, b + 0.012, r, 0, 'b'); }
  return S;
}
/** Three tiers, a pair on top, and the bouquet. */
const tier = (r: number, h: number, k: number) => { const S = new Shape(); S.cyl(0, 0, 0, h, r, r, 22, 0xfbf7ee, M.GLOSS); for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI; S.ball(cos(a) * r, 0.012, sin(a) * r, 0.02, 0.016, 0.02, 6, WHITE); S.ball(cos(a) * r * 0.97, h, sin(a) * r * 0.97, 0.014, 0.011, 0.014, 5, 0xf6dfe4); } for (let i = 0; i < 3; i++) { const a = i * 2.1 + k; bloom(S, cos(a) * r, h * 0.55, sin(a) * r, 0.032, [PINK, CREAM, 0xe87f9a][i]); } return S; };
const topper = () => { const S = new Shape(); for (const [z, c, d] of [[0.03, 0x24303a, 0], [-0.03, WHITE, 1]] as const) { S.cyl(0, z, 0, 0.07, d ? 0.03 : 0.014, 0.012, 9, c); S.ball(0, 0.09, z, 0.014, 0.016, 0.014, 7, 0xe3ad88); S.ball(-0.002, 0.098, z, 0.0155, 0.012, 0.0155, 7, d ? 0x7a5232 : 0x1f1a19); } return S; };
const bouquet = () => { const S = new Shape(); S.tube([[0, -0.2, 0], [0, -0.04, 0]], [0.018, 0.026], 7, LEAF); S.tube([[0, -0.13, 0], [0, -0.09, 0]], [0.026, 0.028], 8, WHITE, M.FABRIC); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.026 * Math.sqrt(i); bloom(S, cos(a) * r, 0.03 - r * 0.45, sin(a) * r, 0.036, [WHITE, PINK, 0xe87f9a, CREAM][i % 4]); } for (let i = 0; i < 6; i++) S.ball(cos(i) * 0.095, -0.02, sin(i) * 0.095, 0.035, 0.012, 0.035, 5, LEAF, M.FOLIAGE); return S; };
const veil = (S: Shape) => { for (let i = 0; i < 9; i++) bloom(S, -0.01 + 0.118 * cos(i * 0.7 - 2.8 + PI), 0.222, 0.112 * sin(i * 0.7 - 2.8 + PI), 0.018, i % 2 ? WHITE : PINK); const n = 10; for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const p = (a: number, t: number) => { const w = PI * 0.5 + (a / n) * PI, r = 0.13 + 0.07 * t; return [-0.02 + cos(w) * r - 0.05 * t, 0.22 - 0.62 * t, sin(w) * r * (1 + 0.25 * t)]; }; S.quad(p(i, (k + 1) / 5), p(i + 1, (k + 1) / 5), p(i + 1, k / 5), p(i, k / 5), i % 2 ? 0xfaf8f4 : 0xefece6, 0, true); } };
const flower = (S: Shape) => { bloom(S, 0.135, 0.12, -0.075, 0.022, PINK); for (const s of [1, -1]) S.tri([0.14, 0.222, 0.004 * s], [0.13, 0.2, 0.045 * s], [0.13, 0.24, 0.045 * s], WHITE), S.tri([0.13, 0.24, 0.045 * s], [0.13, 0.2, 0.045 * s], [0.14, 0.222, 0.004 * s], WHITE); };
const SONG = 'C5:1.5 A4:0.5 F4:1 A4:1 | C5:1.5 D5:0.5 C5:2 | Bb4:1.5 G4:0.5 E4:1 G4:1 | Bb4:1.5 C5:0.5 A4:2 | A4:1.5 Bb4:0.5 C5:1 F5:1 | E5:1.5 D5:0.5 D5:2 | C5:1 Bb4:1 G4:1 E4:1 | F4:3 .:1', UNDER = 'F2:1 A3+C4:1 C3:1 A3+C4:1 F2:1 A3+C4:1 C3:1 A3+C4:1 C3:1 G3+Bb3:1 E3:1 G3+Bb3:1 C3:1 G3+Bb3:1 F2:1 A3+C4:1 F2:1 A3+C4:1 A2:1 A3+C4:1 Bb2:1 Bb3+D4:1 F2:1 Bb3+D4:1 C3:1 G3+Bb3:1 C3:1 G3+Bb3:1 F2:1 A3+C4:1 F2:1 .:1';

/** A wedding on its way to Sedgwick. The best man is not on board. */
export function june(g: Game): Month {
  const root = new THREE.Group(), world = new THREE.Group(), people = new People(13, 200, 200), loose = new Loose([tier(0.2, 0.12, 0), tier(0.145, 0.11, 1), tier(0.095, 0.1, 2), topper(), bouquet()]), wed = sign('JUST MARRIED', 2.3, 0.42, '#c23a5c', '#fbf6ec', 0.5, 800);
  wed.rotation.y = -PI / 2; wed.position.set(0, FLOOR + 0.62, 1.445); root.add(rides(chapel(), false, true), loose.mesh, wed); world.add(people.root);
  const add = (f: Folk, scale = 1): Person => people.add({ x: 0, y: -99, z: 0, mode: 'stand', phase: people.all.length * 0.29 % 1, keen: true, lives: true, scale, folk: f }), f = (skin: number, hair: number, top: number, low: number, wear = 0): Folk => ({ skin, hair, top, low, accent: top, wear });
  const boss = add(f(0x704327, 0xa9a7a3, 0x26324a, 0x1f2733, WEAR.coat), 1.03), pair = [add(f(0xe3ad88, 0x4e3020, 0x2f5a4c, 0x2a4f44, WEAR.coat), 1.02), add(f(0x9a6038, 0x1f1a19, WHITE, WHITE, WEAR.skirt | WEAR.longHair), 0.98)];
  const guests = [f(0xf0c4a4, 0xe6e2da, 0x7fa3c0, 0x55606a, WEAR.longHair), f(0x9a6038, 0xa9a7a3, 0xb0788a, 0x3a3340), f(0xc78a5f, 0x1f1a19, 0x8f9a5a, 0x3d4a3a), f(0xe3ad88, 0xa5482a, 0xd9a05a, 0x6b5b4b, WEAR.longHair), f(0x704327, 0x1f1a19, 0x9a84b8, 0x2b2d31), f(0xf3cfb3, 0xd8b36a, 0x6fa8a0, 0x55606a, WEAR.longHair), f(0xc78a5f, 0x4e3020, 0xc86a5a, 0x3a3a42)].map((q, i) => add(q, [0.95, 1.02, 0.98, 0.96, 1.04, 0.94, 1][i]));
  const late = add(f(0xf0c4a4, 0x7a5232, 0xefe6cf, 0xe6dcc2, WEAR.coat), 1.01), worn = new Worn([{ p: boss, bone: 'head', draw: cap }, { p: pair[1], bone: 'head', draw: veil }, { p: pair[0], bone: 'chest', draw: flower }, { p: late, bone: 'chest', draw: flower }]); world.add(worn.mesh);
  const say = speaker(g, 'Conductor', { hz: 116, rough: 0.2, quick: 0.86 }), he = speaker(g, 'Best man', { hz: 150, quick: 1.15 }), V = new THREE.Vector3(), tune = new Tune([line(SONG, 0, 1), line(UNDER, 0, 0.6)], 104, (q, s, v, t) => { const L = v * loud; audio.tone(q, L * 0.05, s * 0.9, 'triangle', t, 0.02); audio.tone(q * 2.004, L * 0.022, s * 0.8, 'sine', t, 0.03); audio.tone(q * 1.004, L * 0.02, s * 0.85, 'square', t, 0.04, q * 1.004, [1200, 0.7]); });
  const [low, mid, high, two, bunch] = loose.list, bulbs: Bulb[] = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * PI; bulbs.push({ at: [-6.1, FLOOR + 1.5 + sin(a) * 0.62, cos(a) * 0.85], tone: 6, size: 0.55 }); }
  let loud = 0, washers = -1, caught = false, flown = -1, lean = 0, vl = 0, scream = 0, key = -1, bars = -1, gx = 0, gy = 0, gz = 0;
  const from = new THREE.Vector3(PAIR[1].x + 0.2, FLOOR + 1.7, PAIR[1].z), P0 = { x: 0, y: 0, z: 0 }, P1 = { x: 0, y: 0, z: 0 };

  /** Hands together, or in each other's. */
  const vow = (who: 0 | 1) => (t: number): Pose => { const k = kissed, s = who ? -1 : 1, rest: Pose = { hip: [0.05 * k, 0.9, 0], lean: 0.02 + 0.1 * k, hands: [[mix(0.3, 0.16, k), 1.0 + 0.24 * k, 0.1 + 0.13 * k], [mix(0.3, 0.16, k), 1.0 + 0.24 * k, -0.1 - 0.13 * k]], palm: [[0, who ? -1 : 1, 0], [0, who ? -1 : 1, 0]], tips: [[1, 0.1, 0], [1, 0.1, 0]], grip: [0.4, 0.4], feet: [[0, 0.075, 0.1], [0.02, 0.075, -0.1]], look: 0.04 + 0.05 * k, face: 0.05 * sin(t * 0.4 + who), tilt: 0.22 * k * s }; return rest; };
  let kissed = 0;
  boss.pose = (t: number): Pose => { const P: Pose = { hip: [0, 0.9, 0], lean: 0.02, hands: [[0.27, 1.06, 0.1], [0.27, 1.06, -0.1]], palm: [[-0.4, 1, 0], [-0.4, 1, 0]], tips: [[0.8, 0.4, -0.3], [0.8, 0.4, 0.3]], grip: [0.35, 0.35], feet: [[0, 0.075, 0.12], [0, 0.075, -0.12]], look: 0.24 + 0.03 * sin(t * 0.7) - 0.24 * open, face: 0.16 * sin(t * 0.33) }; lead(P, 0, [0.22, 1.3, 0.42], open, { palm: [0.6, 0.5, 0.2], tips: [0.2, 1, 0.5], grip: 0.1 }); lead(P, 1, [0.22, 1.3, -0.42], open, { palm: [0.6, 0.5, -0.2], tips: [0.2, 1, -0.5], grip: 0.1 }); return P; };
  let open = 0;
  const GROOVE = clip('groove'), CHEER = clip('cheer'), CLAP = clip('clap'), SWAY = clip('salsa');

  return {
    id: 6, root, world, bulbs, tones: [0xffe6b8, 0xffc4cf, 0xffe6b8, 0xfff4e0, 0xffc4cf], light: 0xffdcb8, wave: 0.15, noise: 0.7, sits: 'Sit',
    free: (x, z) => { if (x < -4.2) return false; if (x > 4.75) return hypot(x - 5.5, z + 0.62) > 0.62 && hypot(x - 5.35, z - 0.78) > 0.46 && x < 6.1; if (x < 1.0 && x > -2.75) return abs(z) < 0.5; return !lane(x) || abs(z) < 1.1; },
    seats: [[ROWS[7][0], ROWS[7][1], PI, 0]],
    does: (s) => {
      const T = s.tr.t; if ((s.halt && s.stood > 0.5) || s.out > 0) return null;
      if (washers < 0 && T > RINGS + 3 && T < RINGS + 21) return { label: 'Offer two washers', act: () => { washers = T; audio.tone(3100, 0.05, 0.3, 'sine', 0, 0.001); audio.tone(3700, 0.04, 0.3, 'sine', 0.16, 0.001); say(s, 'steel', 'Stainless steel. That will hold.'); } };
      if (flown >= 0 && flown < 1.55 && !caught) return { label: 'Catch', act: () => { if (flown > 0.75) { caught = true; audio.play('pop', 0.4); g.hud.say('You have the bouquet', 2.6); } } };
      return s.trip!.seat < 0 && T < SO && hypot(s.me.x - ROWS[7][0], s.me.z - ROWS[7][1]) < 1.7 ? { label: 'Sit down', act: () => s.sit(0) } : null;
    },
    step: (_dt, s) => {
      const T = s.tr.t; if (s.halt) return; const first = s.trip!.from === s.last;
      if (first && s.since > 8.6 && T < RINGS - 6) say(s, 'hello', 'Find a chair. Bride on the left, river on the right.');
      if (s.last === 'fullerton' && s.since > 18) say(s, 'here', 'We are gathered here. By now we are gathered over there.');
      if (T > RINGS && T < RINGS + 12) say(s, 'rings', 'Who has the rings?');
      if (T > RINGS + 21 && T < RINGS + 30 && washers < 0) say(s, 'brake', 'Then I take two washers off the brake. We have more.');
      if (T > RINGS + 33 && T < RINGS + 44) say(s, 'vows', 'In good times, in bad times, and between stations.');
      if (T > ASK && T < ASK + 6) say(s, 'ask', 'If anybody knows a reason why these two should not be married \u2026');
      if (T > SO && T < SO + 6) say(s, 'so', '\u2026 then I pronounce you.');
    },
    peek: () => ({ washers, caught, flown, late: [late.x, late.y, late.z, late.hidden], mode: guests[0].mode }),
    pose: (dt, s) => { if (!caught || s.trip!.seat >= 0) return false; g.avatar.update(dt, 'stand', 0, { on: s.q }); g.avatar.adjust((p) => { p.hands[1] = [0.24, 1.08, -0.1]; p.bar = [p.bar?.[0] ?? null, [0, 1, 0]]; p.grip = [p.grip?.[0] ?? 0.25, 0.9]; }); return true; },
    update: (dt, s) => {
      const T = s.tr.t, L = s.tr.line, H = L.halts, end = H[H.length - 1], far = s.tr.near > 190; root.visible = s.tr.near < 220; for (const p of people.all) p.hidden = far;
      if (s.tr.key !== key) { key = s.tr.key; washers = -1; caught = false; flown = -1; bars = -1; }
      wed.visible = T > SO && s.tr.near < 90;
      const since = T - SO, dances = T > DANCE && s.out < 0.35, up = since > 1.2; kissed = span(T, KISS, KISS + 4.2, 0.8); open = max(span(T, ASK, ASK + 4, 0.6), span(T, SO, SO + 4, 0.5));
      place(boss, s, OFF.x, OFF.z, 0); boss.look = null;
      const ang = dances ? (T - DANCE) * 0.5 : 0, go = dances ? ease((T - DANCE) / 3) : 0;
      // The two of them, face to face. Later they turn slowly between the chairs and the front, where there is room.
      PAIR.forEach((q, i) => { const p = pair[i], a = (i ? PI : 0) + ang, cx = mix(-4.95, -3.5, go), r = mix(0.34 - 0.13 * kissed, 0.25, go); place(p, s, cx + sin(a) * r * go, q.z * (1 - go) * (1 - 0.38 * kissed) + cos(a) * r * go, (i ? -PI / 2 : PI / 2) + ang); p.pose = go > 0.05 ? hold(i) : vow(i as 0 | 1); });
      guests.forEach((p, i) => {
        const [x, z] = ROWS[i]; const d = up ? min(1, (since - 1.2 - (i % 4) * 0.25) / 1.2) : 0, on = d > 0; place(p, s, x - (on ? 0.32 * ease(d) : 0), z, PI + (dances ? 0.5 * sin(T * 0.3 + i) : 0));
        p.mode = on ? 'stand' : 'sit'; p.seat = on ? undefined : 0.44; p.lives = on; p.on = s.q; p.motion = null; p.over = !on ? null : dances ? null : since < 6 ? (i % 2 ? CLAP : CHEER) : CLAP; if (dances && on) { p.motion = i % 3 ? GROOVE : SWAY; p.over = null; } else if (!on && T < SO) p.look = V.set(s.q.x, s.q.y, s.q.z).clone(); if (!on) p.look = { x: boss.x, y: boss.y + 1.4, z: boss.z };
        if (on) p.look = dances ? null : { x: pair[0].x, y: pair[0].y + 1.4, z: pair[0].z };
      });
      // The best man: along the street under the outside of the curve, both arms up. Later he stands on the platform at Sedgwick, out of breath.
      const S0 = L.pos(738) + 20, run = T - 734; late.hidden = true;
      if (run > 0 && run < 24 && !far) { const at = S0 + max(0, run - 1) * 5.4; L.at(at, P0); L.at(at + 1, P1); const l = hypot(P1.x - P0.x, P1.z - P0.z) || 1, nx = -(P1.z - P0.z) / l, nz = (P1.x - P0.x) / l; late.x = P0.x + nx * 9.4; late.z = P0.z + nz * 9.4; late.y = g.world.surface(late.x, late.z).y; late.yaw = Math.atan2(-(P1.x - P0.x), -(P1.z - P0.z)); late.mode = 'walk'; late.speed = 5.4; late.pose = null; late.over = WAVING; late.on = null; late.hidden = late.y > s.q.y - 3; late.look = { x: s.q.x, y: s.q.y + 2.4, z: s.q.z }; if (s.trip && run > 3 && run < 12 && !once(s, 'shout')) he(s, 'shout', '\u2014\u2014!'); }
      if (T > end.from - 40 && T < end.to + 60 && !far) { L.car(L.pos((end.from + end.to) / 2) + ((s.tr.cars - 1) / 2 - s.tr.flat) * 14.95, Q); const side = s.tr.halt === H.length - 1 ? s.tr.side : s.fleet.sideAt(L, H.length - 1), c = cos(Q.a), n = sin(Q.a), x = 0.4, z = 3.0 * side; late.x = Q.x + x * c + z * n; late.z = Q.z - x * n + z * c; late.y = Q.y + 1.1; late.yaw = Q.a - PI / 2 + (PI / 2) * side; late.mode = 'stand'; late.over = null; late.on = null; late.pose = puffed; late.hidden = false; late.look = null; if (s.halt === 'sedgwick' && s.stood > 6 && Math.hypot(g.player.x - late.x, g.player.z - late.z) < 14) he(s, 'cab', 'I had the rings. I took a cab.'); }

      if (dt > 0) {
        const h = min(dt, 0.05); vl += (s.curve * 0.075 * 30 - lean * 30 - vl * 2.4) * h; lean = clamp(lean + vl * h, -0.22, 0.22);
        loud = s.trip ? 1 : audio.near(s.q.x, s.q.z, 60); if (dances && loud > 0.02 && !far) { const t = (T - DANCE) % tune.length; if (Math.floor((T - DANCE) / tune.length) !== bars) { bars = Math.floor((T - DANCE) / tune.length); tune.rewind(); } tune.play(t); }
        // The wheels in the curve: six seconds in which nobody hears a word.
        if (T > ASK + 4.6 && T < SO - 0.6 && loud > 0.02 && (scream -= dt) < 0) { scream = 0.13; for (let i = 0; i < 2; i++) audio.tone(2100 + 1500 * Math.random(), 0.034 * loud, 0.4, 'sine', 0, 0.09, 2300 + 1200 * Math.random()); audio.hiss(3100, 5, 0.03 * loud, 0.3, 0, 0.08); }
        if (since > 1 && since < 5 && !far && Math.random() < dt * 60) { V.set(-4.95 + (Math.random() - 0.5) * 1.4, FLOOR + 2.5, (Math.random() - 0.5) * 1.6).applyMatrix4(s.m); const c = cos(s.q.a) * s.tr.v * 0.8, n = -sin(s.q.a) * s.tr.v * 0.8; g.fx.add(V.x, V.y, V.z, c, 0.4, n, 1.6, 0.045, [0xffffff, 0xf0a0b4, 0xfbe6b0][Math.floor(Math.random() * 3)], 0.95, 0, 1.6); }
        if (T > SO && !s.halt && loud > 0.1 && Math.random() < dt * min(7, s.tr.v * 0.5)) audio.tone(1500 + 2200 * Math.random(), 0.011 * loud, 0.07, 'triangle', 0, 0.001); // cans on a string
      }
      // The cake: every tier leans a little farther than the one below.
      low.position.set(5.5, FLOOR + 0.72, -0.62); low.rotation.set(0, 0, 0); let z = -0.62, h = FLOOR + 0.72; [low, mid, high, two].forEach((o, i) => { const a = -lean * (i + 0.4) * 0.5; z += lean * [0, 0.05, 0.06, 0.05][i]; o.position.set(5.5, h, z); o.rotation.set(-a, 0, 0); h += [0.12, 0.11, 0.1, 0][i]; });
      // The bouquet is in a hand, in the air, in yours, or on its way to somebody down there.
      if (T > THROW && T < THROW + 1.7 && s.out === 0) { if (flown < 0) { gx = s.trip ? s.me.x : 1.6; gy = s.trip ? FLOOR + 1.25 : FLOOR + 1.2; gz = s.trip ? s.me.z : 2.6; } flown = T - THROW; } else if (T > THROW + 1.7 && flown >= 0 && !caught && flown < 9) { flown = 10; if (s.trip) say(s, 'miss', 'That went over the railing. Somebody on Blackhawk Street is next.'); }
      bunch.visible = true; bunch.scale.setScalar(1);
      if (caught) { const m = g.avatar.hand(1); if (s.trip) { m.updateWorldMatrix(true, false); V.set(0, -0.075, 0.02).applyMatrix4(m.matrixWorld); inv.copy(s.m).invert(); V.applyMatrix4(inv); bunch.position.copy(V).y += 0.12; bunch.rotation.set(0.1, 0, -0.25); } else bunch.visible = false; } else if (flown >= 9) bunch.visible = false; else if (flown >= 0) { const u = min(1.25, flown / 1.3); bunch.position.set(mix(from.x + 1.4, gx, u), mix(from.y, gy, u) + 4 * 1.15 * u * (1 - u), mix(0, gz, u)); bunch.rotation.set(u * 9, 0, u * 7); } else if (people.bone(pair[1], 'handL', B4)) { V.setFromMatrixPosition(B4); inv.copy(s.m).invert(); V.applyMatrix4(inv); bunch.position.set(V.x, V.y - 0.02, V.z); bunch.rotation.set(0, 0, 0.2); } else bunch.visible = false;
      loose.done(); people.update(g.stage.camera.position); worn.update(people);
    },
    left: () => { caught = false; },
    dispose: () => { people.dispose(); worn.dispose(); loose.dispose(); },
  };
}
const inv = new THREE.Matrix4(), B4 = new THREE.Matrix4(), Q = { x: 0, y: 0, z: 0, a: 0, p: 0 };
/** Dancing close: one hand at the back, the others together out to the side, and a step from foot to foot. */
const hold = (i: number) => (t: number): Pose => { const b = sin(t * 2.72 + (i ? PI : 0)), s = i ? -1 : 1; return { hip: [0, 0.895, 0.03 * b], lean: 0.03, hands: i ? [[0.2, 1.2, 0.36], [0.3, 1.3, -0.12]] : [[0.32, 1.06, 0.1], [0.2, 1.2, -0.36]], palm: i ? [[1, 0, 0], [0.6, -0.8, 0]] : [[-1, 0, -0.3], [1, 0, 0]], tips: i ? [[0, 0.6, 0.8], [1, 0, 0.3]] : [[0, 0, -1], [0, 0.6, -0.8]], grip: [0.35, 0.35], feet: [[0, 0.075 + 0.03 * max(0, b), 0.1], [0, 0.075 + 0.03 * max(0, -b), -0.1]], look: 0.05, face: 0.3 * s, tilt: 0.1 * s }; };
/** Both arms over the head, to and fro, on top of legs that run. */
const ARMS = new Body(), WAVING: Motion = { length: 0.62, loop: true, sample: (t, o) => { const w = sin((t / 0.62) * 2 * PI); pose(ARMS, { hip: [0, 0.9, 0], lean: 0.14, hands: [[0.12, 1.78, 0.3 + 0.2 * w], [0.12, 1.78, -0.3 + 0.2 * w]], tips: [[0, 1, 0.5 * w], [0, 1, 0.5 * w]], palm: [[1, 0, 0], [1, 0, 0]], grip: [0.1, 0.1], feet: [[0, 0.075, 0.09], [0, 0.075, -0.09]], look: -0.35 }); o.hips.set(ARMS.hips); o.q.set(ARMS.q); } };
/** Bent over, hands on the knees. */
const puffed = (t: number): Pose => { const b = 0.03 * sin(t * 5.2); return { hip: [-0.16, 0.8, 0], lean: 0.95 + b, hands: [[0.2, 0.56, 0.14], [0.2, 0.56, -0.14]], palm: [[-0.6, -0.8, 0], [-0.6, -0.8, 0]], tips: [[0.6, -0.8, -0.3], [0.6, -0.8, 0.3]], feet: [[-0.02, 0.075, 0.15], [-0.02, 0.075, -0.15]], look: -0.5 + b, grip: [0.4, 0.4] }; };
