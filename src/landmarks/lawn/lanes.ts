import * as THREE from 'three';
import { M } from '../../game/art';
import { Builder } from '../../game/builder';
import type { Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { U } from '../../render/materials';
import type { Room } from '../../render/rooms';
import { WEAR, type Folk } from '../../render/people';
import type { Shape } from '../../world/build/shape';
import { ART, type Draw } from './bagart';
import { Boards, cos, D, hypot, max, min, PI, seeded, sin, type V3 } from './kit';
import { APART, BOARD, deck } from './toss';

type P2 = [number, number];
/** Somebody who is always there and plays along. */
export interface Regular {
  name: string; job: string;
  folk: Folk; /** Colours of the coat for the cold. */ coat?: number; scale?: number;
  /** Said during a game, at most two of them and never while the player holds a bag. */
  lines: [string, string];
  /** Said at the end: when the player has won, and when not. */
  won: string; lost: string;
  /** Own ways of throwing: how far the shoulder drops, and how big the swing is. */
  drop?: number; swing?: number;
}
/** A pair of boards: middle of the lane and its direction, as in Shape.at. */
export interface Lane {
  id: string; name: string; x: number; z: number; a: number;
  /** Side of the chairs. */
  chairs: 1 | -1;
  who: Regular;
  /** Light after dark: strings of bulbs on poles, one tall lamp, or lamps on the columns that stand there anyway. */
  light: 'bulbs' | 'mast' | 'columns';
  /** What the board lies on, for the picture on the screen. */
  ground: 'grass' | 'sand' | 'stone';
  /** Boards as rough as they come: the same friction in any weather. */
  rough?: boolean;
  wind?: boolean; train?: boolean; lit?: boolean;
  /** Comes only when everybody else has been beaten. */
  last?: boolean;
}

const f = (skin: number, hair: number, top: number, low: number, accent: number, wear = 0): Folk => ({ skin, hair, top, low, accent, wear });
/** The nine, weakest first: the place in the list is the place in LADDER of toss.ts. */
export const LANES: Lane[] = [
  { id: 'beach', name: 'North Avenue Beach', x: 1806, z: 275, a: 120 * D, chairs: 1, light: 'bulbs', ground: 'grass', who: { name: 'Ray', job: 'lifeguard, off duty', folk: f(0xe3ad88, 0x7a5232, 0xa8483c, 0x55606a, 0x8d3a32, WEAR.cap), lines: ['I only watch until it leaves my hand.', 'No running near the boards.'], won: 'I have pulled people out of the lake who threw worse. Not many.', lost: 'You did fine. You are dry.', drop: 9 } },
  { id: 'hamlin', name: 'Hamlin Park', x: -2494, z: -1836, a: 165 * D, chairs: -1, light: 'mast', ground: 'grass', who: { name: 'Minnie', job: 'drives a school bus', folk: f(0x704327, 0x2c1f18, 0xb08a3e, 0x3d4650, 0x3d4650, WEAR.longHair), lines: ['Everybody stays seated until the bag has stopped.', 'I have had worse Mondays.'], won: 'Fine. You get to sit in the back row.', lost: 'That is your stop.', swing: 0.92 } },
  { id: 'wicker', name: 'Wicker Park', x: -2244, z: 1306, a: 90 * D, chairs: 1, light: 'bulbs', ground: 'grass', who: { name: 'Ezra', job: 'barber', folk: f(0xc78a5f, 0x1f1a19, 0x7f8b93, 0x2b2d31, 0x5d7f9e, WEAR.apron), lines: ['A little off the left.', 'It grows back.'], won: 'That was a close shave. For me.', lost: 'Same time next month?' } },
  { id: 'oz', name: 'Oz Park', x: 411, z: -102, a: 120 * D, chairs: 1, light: 'mast', ground: 'grass', who: { name: 'Pilar', job: 'florist', folk: f(0xc78a5f, 0x4e3020, 0x6f7f9a, 0x55606a, 0x3f6a4c, WEAR.apron | WEAR.longHair), lines: ['That one needs water.', 'I never said I was only a florist.'], won: 'I will send flowers.', lost: 'Do not take it to heart. Take a daisy.', scale: 0.95 } },
  { id: 'tracks', name: 'Under the Brown Line', x: 1070, z: 1836, a: 60 * D, chairs: -1, light: 'columns', ground: 'grass', train: true, who: { name: 'Leon', job: 'retired motorman', folk: f(0x9a6038, 0xa9a7a3, 0x4b5f73, 0x33404d, 0x26323f, WEAR.cap), lines: ['That was the train. It counts.', 'That one is eleven seconds late.'], won: 'End of the line. For me, that is.', lost: 'Doors are closing. There is always a next one.' } },
  { id: 'oak', name: 'Oak Street Beach', x: 2270, z: 1960, a: 150 * D, chairs: 1, light: 'bulbs', ground: 'sand', wind: true, who: { name: 'Faye', job: 'pastry cook', folk: f(0xf3cfb3, 0xa5482a, 0xe3dccb, 0x55606a, 0xb9788c, WEAR.apron | WEAR.longHair), lines: ['The wind is from the lake. It is always from the lake.', 'I have been up since three.'], won: 'Well done. You are still not getting the recipe.', lost: 'It was the wind. It is always the wind.' } },
  { id: 'salt', name: 'Salt Shed', x: -712, z: 1492, a: 90 * D, chairs: -1, light: 'bulbs', ground: 'stone', rough: true, lit: true, who: { name: 'Hector', job: 'stage hand', folk: f(0xc78a5f, 0x1f1a19, 0x2f3236, 0x26282b, 0x1d1f22, WEAR.cap), lines: ['Nobody looks at the stage hand. Did you see that one?', 'Load-out is at two.'], won: 'And the crowd goes home. Good show.', lost: 'You were great. You were just not on the list.' } },
  { id: 'gallagher', name: 'Gallagher Way', x: -580, z: -3142, a: 0, chairs: -1, light: 'bulbs', ground: 'grass', who: { name: 'Rosie', job: 'usher', folk: f(0xe3ad88, 0xd8b36a, 0x2f4a78, 0xa08a62, 0x2f4a78, WEAR.vest | WEAR.longHair), lines: ['Your seat is over there. My bag is in here.', 'May I see your ticket for that throw?'], won: 'Section one, row one. You have earned it.', lost: 'Exits are on both sides.' } },
  { id: 'walsh', name: 'Walsh Park', x: -1535, z: 708, a: 0, chairs: 1, light: 'bulbs', ground: 'grass', last: true, who: { name: 'Mavis', job: 'eighty-one, taught all of them', folk: f(0x4b2c1c, 0xd9d7d2, 0x7d4a7a, 0x55606a, 0x7d4a7a, WEAR.skirt), lines: ['I taught all eight of them. You may stand a little closer.', 'Ray still drops his shoulder.'], won: 'Good. Now go and teach somebody.', lost: 'Again. I have all day, and I am eighty-one.', scale: 0.92, swing: 0.8 } },
];
for (const l of LANES) l.who.coat ??= l.who.folk.top;

export const HALF = APART / 2;
/** Where a player stands: behind the front edge of the board, and to its side. */
export const BACK = 1.07, SIDE = 0.82;
/** Lane frame (x along it, z to the right) to the world and back. */
export const at = (l: { x: number; z: number; a: number }, x: number, z: number): P2 => { const c = cos(l.a), s = sin(l.a); return [l.x + x * c + z * s, l.z - x * s + z * c]; };
export const into = (l: { x: number; z: number; a: number }, X: number, Z: number): P2 => { const c = cos(l.a), s = sin(l.a), dx = X - l.x, dz = Z - l.z; return [dx * c - dz * s, dx * s + dz * c]; };
/** Height a board stands at: level, on the highest ground under it, give or take. */
export const footing = (g: Game, l: Lane, e: number) => { const y = (u: number, w: number) => g.world.surface(...at(l, e * (HALF + u), w)).y, H = BOARD.half; return max(y(0.6, 0) + 0.005, ...[0, 0.6, 1.2].flatMap((u) => [y(u, -H), y(u, H)]).map((v) => v - 0.02)); };
/** Place to wait beside the boards at one end (1 or -1). */
export const home = (l: Lane, end: number): P2 => at(l, -end * (HALF + BACK - 0.1), -SIDE - 0.2);

/** The nearer lawn chair: where to sit and which way to look. */
export const seat = (l: Lane): [number, number, number] => { const [x, z] = at(l, -0.9, l.chairs * 2.75); return [x, z, (l.chairs > 0 ? PI / 2 + 0.25 : -PI / 2 - 0.25) + l.a - PI / 2]; };

/** Boards, chairs, a cooler and the light of a lane. `tremble` shifts the boards for a frame, for a train overhead. */
export function buildLane(g: Game, l: Lane): Built & { tremble: (y: number) => void } {
  const W = g.world, y0 = W.surface(l.x, l.z).y, B = new Builder(l.x, y0, l.z, l.a), G = B.draw, signs = new Boards(512, 400), ground = (x: number, z: number) => W.surface(...at(l, x, z)).y - y0;
  const art = signs.draw(0.61, 1.2, ART[l.id] as Draw), PLY = l.rough ? 0x8f6c42 : 0xcaa06a, EDGE = l.rough ? 0x77562f : 0xb98d58;
  for (const e of [-1, 1]) {
    const y = footing(g, l, e) - y0, L = BOARD.len, H = BOARD.half, T = 0.085, dip = 0.14; // legs and front reach into uneven ground
    // Its own frame: +x from the front edge to the back.
    G.at(e * HALF, y, 0, e > 0 ? 0 : PI);
    const q = (u: number, w: number, d = 0): V3 => [u, deck(u) - d, w];
    for (const s of [1, -1]) { const a = [q(0, s * H, T), q(L, s * H, T), q(L, s * H, 0), q(0, s * H, 0)]; if (s > 0) G.quad(a[0], a[1], a[2], a[3], PLY); else G.quad(a[1], a[0], a[3], a[2], PLY); G.beam([L - 0.12, -dip, s * (H - 0.05)], [L - 0.12, deck(L - 0.12) - 0.02, s * (H - 0.05)], 0.05, EDGE); }
    G.quad([0, -dip, -H], [0, -dip, H], [0, deck(0), H], [0, deck(0), -H], PLY); // front
    G.quad(q(L, H, T), q(L, -H, T), q(L, -H), q(L, H), PLY); // back
    G.quad(q(0, -H, T), q(L, -H, T), q(L, H, T), q(0, H, T), 0x7a5a36); // underside
    if (l.rough) for (const s of [1, -1]) for (const u of [0.02, L - 0.06]) G.box(u + 0.02, deck(u) / 2 - 0.02, s * (H + 0.012), 0.07, deck(u) + 0.02, 0.024, 0x6a4a28);
    // Hole: a dark cup under the deck. Where there is a stage hand it has a ring of light.
    const n = 24, h = BOARD.hole, r = BOARD.hr, ring = (i: number, d: number, k = 1): V3 => { const a = (i / n) * PI * 2, u = h + cos(a) * r * k; return [u, deck(u) - d, sin(a) * r * k]; };
    for (let i = 0; i < n; i++) { G.quad(ring(i, 0.05), ring(i + 1, 0.05), ring(i + 1, 0), ring(i, 0), l.lit ? 0x9a5a1c : 0x8a6a42, l.lit ? M.SIGN : 0); const c: V3 = [h, deck(h) - 0.045, 0]; G.quad(c, c, ring(i, 0.045), ring(i + 1, 0.045), 0x14110e); G.quad(c, c, ring(i + 1, 0.045), ring(i, 0.045), 0x14110e); if (l.lit) G.quad(ring(i, -0.007), ring(i, -0.007, 1.1), ring(i + 1, -0.007, 1.1), ring(i + 1, -0.007), 0xffb347, M.SIGN); }
    // The deck in pieces around the hole, a hair above the plywood.
    const c0 = e > 0 ? 1 : -1, lift = 0.004, put = (pts: P2[]) => signs.skew(art, pts.map(([u, w]): V3 => [e * HALF + c0 * u, y + deck(u) + lift, c0 * w]), pts.map(([u, w]) => [(w + H) / (2 * H), u / L]));
    const rect = (a: number, b: number, c: number, d: number) => put([[a, d], [b, d], [b, c], [a, c]]), k = 0.13;
    rect(0, h - k, -H, H); rect(h + k, L, -H, H); rect(h - k, h + k, -H, -k); rect(h - k, h + k, k, H);
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, sq = (t: number): P2 => { const m = k / max(Math.abs(cos(t)), Math.abs(sin(t))); return [h + cos(t) * m, sin(t) * m]; }, ci = (t: number): P2 => [h + cos(t) * r, sin(t) * r]; put([ci(a), ci(b), sq(b), sq(a)]); }
    B.block(([[0, -H], [L, -H], [L, H], [0, H]] as P2[]).map(([u, w]) => [e * HALF + c0 * u, c0 * w]), y - 0.1, y + 0.2);
  }
  // Chairs and a cooler for whoever waits.
  const s = l.chairs;
  [[-0.9, 0], [0.5, 1]].forEach(([x, i]) => { const z = s * 2.75, y = ground(x, z); G.at(x, y, z, s > 0 ? PI / 2 + 0.25 - i * 0.5 : -PI / 2 - 0.25 + i * 0.5); chair(G, [0x3f8f5b, 0x3a7fb8][i]); B.block([[x - 0.27, z - 0.27], [x + 0.27, z - 0.27], [x + 0.27, z + 0.27], [x - 0.27, z + 0.27]], y - 0.1, y + 0.42); });
  { const x = 1.5, z = s * 2.7, y = ground(x, z); G.at(x, y, z, 0.3); G.box(0, 0.17, 0, 0.56, 0.32, 0.34, 0xc9382f); G.box(0, 0.36, 0, 0.58, 0.07, 0.36, 0xf3efe4); G.box(0, 0.40, 0, 0.3, 0.02, 0.05, 0xc9382f); B.block([[x - 0.3, z - 0.2], [x + 0.3, z - 0.2], [x + 0.3, z + 0.2], [x - 0.3, z + 0.2]], y - 0.1, y + 0.4); }
  G.at(0, 0, 0, 0);
  const room: Room = { x: l.x, z: l.z, a: l.a, hx: 10, hz: 6, y0: y0 - 1.5, y1: y0 + 7.5, color: 0xffd79c, level: 0, keep: 1, soft: 4.6 };
  if (l.light === 'bulbs') bulbs(B, ground, -s); else if (l.light === 'mast') { mast(B, ground, -s); room.color = 0xf2f1ea; } else columns(g, l, B, y0);
  const flag = l.wind ? banner(B, ground, -s) : null, wood = B.built({ extra: [signs.mesh(0.3), ...(flag ? [flag.pole] : [])], rooms: [room] }), root = wood.root!;
  return {
    ...wood, tremble: (y) => { root.position.y = y0 + y; },
    update: (dt) => { room.level = 0.4 * U.uNight.value; flag?.update(dt, g.stage.conditions.wind, l.a); },
  };
}

/** Poles with a string of bulbs from one to the next, along the side away from the chairs and once across at both ends. */
function bulbs(B: Builder, ground: (x: number, z: number) => number, s: number) {
  const G = B.draw, TOP = 2.95, P: P2[] = [[-6.9, -s * 2.5], [-6.7, s * 2.35], [0, s * 2.6], [6.7, s * 2.35], [6.9, -s * 2.5]], top = P.map(([x, z]): V3 => { const y = ground(x, z); G.cyl(x, z, y - 0.2, y + TOP + 0.08, 0.035, 0.03, 7, 0x4b4f4a); G.cyl(x, z, y, y + 0.16, 0.13, 0.11, 8, 0x3a3d39); B.post(x, z, 0.12, y - 0.2, y + TOP); return [x, y + TOP, z]; });
  for (let i = 1; i < top.length; i++) {
    const a = top[i - 1], b = top[i], l = hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(3, Math.round(l / 0.62)), sag = 0.055 * l, p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    for (let k = 0; k < n; k++) { const u = p(k / n), v = p((k + 1) / n), m = p((k + 0.5) / n); G.beam(u, v, 0.012, 0x24282a); G.cyl(m[0], m[2], m[1] - 0.05, m[1], 0.014, 0.014, 5, 0x24282a, 0, false); G.ball(m[0], m[1] - 0.085, m[2], 0.036, 0.044, 0.036, 6, 0xffcb7d, M.SIGN); }
  }
}
/** One tall lamp beside the middle of the lane, bent over it. */
function mast(B: Builder, ground: (x: number, z: number) => number, s: number) {
  const G = B.draw, x = 0, z = s * 3, y = ground(x, z), h = 5.4, C = 0x3f4a44;
  G.cyl(x, z, y - 0.2, y + h, 0.075, 0.05, 8, C); G.cyl(x, z, y, y + 0.3, 0.16, 0.13, 8, C); B.post(x, z, 0.16, y - 0.2, y + h);
  G.tube([[x, y + h - 0.05, z], [x, y + h + 0.28, z - s * 0.35], [x, y + h + 0.26, z - s * 1.05]], [0.045, 0.04, 0.035], 7, C);
  for (const e of [-1, 1]) { G.beam([x, y + h + 0.26, z - s * 1.05], [x + e * 0.42, y + h + 0.22, z - s * 1.2], 0.05, C); G.box(x + e * 0.62, y + h + 0.19, z - s * 1.2, 0.5, 0.07, 0.24, C); G.box(x + e * 0.62, y + h + 0.148, z - s * 1.2, 0.42, 0.02, 0.18, 0xfff4da, M.LAMP); }
}
/** Lamps in cages on the columns of the L beside the lane. They hang where the columns are: found by walking outward from the lane. */
function columns(g: Game, l: Lane, B: Builder, y0: number) {
  const G = B.draw, C = g.world.collision, seen: P2[] = [];
  for (const s of [-1, 1]) for (let x = -8; x <= 8; x += 0.35) for (let z = 1.7; z < 7; z += 0.25) {
    const [X, Z] = at(l, x, s * z);
    if (!C.blocked(X, Z, y0 + 2.2, y0 + 2.7) || C.blocked(X, Z, y0 + 11, y0 + 12)) continue;
    if (seen.some(([a, b]) => hypot(a - x, b - s * z) < 2.2)) break;
    seen.push([x, s * z]);
    const f = s * (z - 0.05); G.at(x, 0, f, s > 0 ? PI / 2 : -PI / 2); // its +x toward the lane
    G.box(0.03, 2.5, 0, 0.06, 0.2, 0.2, 0x33383a); G.ball(0.11, 2.5, 0, 0.07, 0.08, 0.08, 8, 0xffd590, M.SIGN); for (const a of [-0.06, 0, 0.06]) G.tube([[0.05, 2.41, a], [0.19, 2.5, a], [0.05, 2.59, a]], [0.007, 0.007, 0.007], 4, 0x2a2e30); G.beam([0.02, 2.6, 0], [0.02, 5, 0], 0.025, 0x33383a); G.at(0, 0, 0, 0);
    break;
  }
}
/** A strip of cloth on a stick, to see the wind by. */
function banner(B: Builder, ground: (x: number, z: number) => number, s: number) {
  const x = 3.1, z = s * 1.75, y = ground(x, z), h = 1.75, n = 9, L = 0.85, g = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 2 * 3), col = new Float32Array((n + 1) * 2 * 3), idx: number[] = [], C = [new THREE.Color(0xe8683f), new THREE.Color(0xfbf6e9)];
  B.draw.cyl(x, z, y - 0.3, y + h, 0.014, 0.012, 6, 0xd9c79a); B.draw.ball(x, y + h, z, 0.026, 0.026, 0.026, 6, 0xe8683f); B.post(x, z, 0.05, y, y + h);
  for (let i = 0; i <= n; i++) { for (const k of [0, 1]) C[Math.floor(i / 2) % 2].toArray(col, (i * 2 + k) * 3); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), pole = new THREE.Group(), r = seeded(5);
  m.frustumCulled = false; m.castShadow = true; pole.add(m); pole.position.set(x, y + h - 0.03, z);
  let t = r() * 9, turn = 0;
  return { pole, update(dt: number, w: P2, a: number) {
    if (!dt) return;
    const v = hypot(...w), k = min(1, v / 4.5); t += dt * (2 + v * 1.6);
    // Where it blows to, in the frame of the lane.
    const c = cos(a), n0 = sin(a), wx = w[0] * c - w[1] * n0, wz = w[0] * n0 + w[1] * c;
    turn = Math.atan2(-wz, wx); pole.rotation.y = turn;
    let X = 0, Y = 0, Z = 0;
    for (let i = 0; i <= n; i++) {
      const u = i / n, d = (1 - k) * 1.35 + 0.12 * sin(t * 1.9 - u * 5), side = (0.25 + 0.5 * k) * sin(t * 2.6 - u * 6.5) * u;
      if (i) { X += (L / n) * cos(d) * cos(side); Y -= (L / n) * sin(d); Z += (L / n) * cos(d) * sin(side); }
      const o = i * 6, half = 0.105 * (1 - 0.35 * u); pos[o] = X; pos[o + 1] = Y; pos[o + 2] = Z; pos[o + 3] = X + 0.03 * (1 - k); pos[o + 4] = Y - half * 2; pos[o + 5] = Z;
    }
    g.getAttribute('position').needsUpdate = true; g.computeVertexNormals();
  } };
}

/** Folding lawn chair, facing +x. */
function chair(S: Shape, color: number) {
  const A = 0xc8ccce;
  for (const s of [-1, 1]) { const z = s * 0.26; S.beam([-0.22, 0.0, z], [0.24, 0.42, z], 0.025, A); S.beam([0.24, 0.0, z], [-0.2, 0.42, z], 0.025, A); S.beam([-0.2, 0.42, z], [-0.38, 0.92, z], 0.025, A); S.beam([-0.27, 0.62, z], [0.24, 0.62, z], 0.03, A); S.beam([0.24, 0.42, z], [0.24, 0.62, z], 0.022, A); }
  for (let i = 0; i < 6; i++) { const x = -0.17 + i * 0.075; S.box(x, 0.415, 0, 0.055, 0.008, 0.5, i % 2 ? 0xf3efe4 : color, M.FABRIC); const h0 = i / 5, h = 0.47 + h0 * 0.42, k = -0.218 - h0 * 0.151; S.quad([k + 0.006, h - 0.03, 0.25], [k + 0.006, h - 0.03, -0.25], [k - 0.014, h + 0.028, -0.25], [k - 0.014, h + 0.028, 0.25], i % 2 ? 0xf3efe4 : color, M.FABRIC, true); }
}
