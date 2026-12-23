import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import type { World } from '../../world/world';
import { Kit, PAINT, Signs, UP, shade } from './kit';
import type { P2 } from './plan';

/** Gallagher Way: bandstand, benches, lights over the promenade, three bronze ballplayers, and the market in December.
 *  The lawn and the paving come from the map. Also the announcer by the bleacher gate and the seats on the roofs across the street. */

type V = [number, number, number];
/** A pose: joints in metres for someone 1.8 m tall, +x to the front, +z to the right. Pairs are right, left. `turn` twists the shoulders and `look` the head, both to the left, in radians. */
interface Figure { hip: V; chest: V; turn: number; look: number; nod?: number; hands: [V, V]; elbows: [V, V]; knees: [V, V]; feet: [V, V]; toes?: [number, number]; bat?: [V, V]; glove?: boolean; mic?: boolean }
const POSES: Record<'waiting' | 'swinging' | 'fielding' | 'calling', Figure> = {
  // Right-handed, waiting for the pitch, which comes from his left.
  waiting: { hip: [-0.05, 0.92, 0.04], chest: [0.03, 1.27, 0.06], turn: 0.25, look: 1.25, hands: [[0.17, 1.4, 0.26], [0.2, 1.33, 0.24]], elbows: [[-0.1, 1.27, 0.5], [0.3, 1.2, -0.02]], knees: [[0.09, 0.49, 0.3], [0.1, 0.49, -0.26]], feet: [[-0.03, 0, 0.36], [-0.02, 0, -0.34]], toes: [0, 0.3], bat: [[0.17, 1.33, 0.25], [-0.02, 2.08, 0.5]] },
  // Left-handed, just after he has hit it.
  swinging: { hip: [0, 0.9, 0.05], chest: [0.05, 1.25, 0], turn: -0.9, look: -0.95, nod: 0.25, hands: [[0.42, 1.12, 0.4], [0.47, 1.1, 0.34]], elbows: [[0.2, 1.16, 0.42], [0.36, 1.2, 0.1]], knees: [[0.09, 0.46, 0.34], [0.2, 0.5, -0.2]], feet: [[0, 0, 0.5], [0.04, 0.05, -0.4]], toes: [-0.5, -1], bat: [[0.42, 1.09, 0.35], [0.98, 1.32, 1.02]] },
  // Down for a ground ball.
  fielding: { hip: [-0.24, 0.62, 0], chest: [0.06, 0.88, 0], turn: 0, look: 0, nod: -0.35, hands: [[0.46, 0.5, 0.17], [0.52, 0.34, -0.12]], elbows: [[0.2, 0.62, 0.34], [0.24, 0.58, -0.32]], knees: [[0.13, 0.44, 0.34], [0.13, 0.44, -0.34]], feet: [[-0.04, 0, 0.42], [-0.04, 0, -0.42]], toes: [-0.35, 0.35], glove: true },
  // Leaning out of the booth with the crowd on his arm.
  calling: { hip: [-0.02, 0.94, 0], chest: [0.05, 1.3, 0], turn: 0.3, look: 0.35, nod: 0.12, hands: [[0.29, 1.5, 0.02], [0.32, 1.62, -0.78]], elbows: [[0.2, 1.17, 0.3], [0.16, 1.42, -0.46]], knees: [[0.05, 0.49, 0.12], [0.02, 0.49, -0.13]], feet: [[0.02, 0, 0.15], [-0.02, 0, -0.17]], toes: [-0.2, 0.3], mic: true },
};
function bronze(S: Shape, x: number, y: number, z: number, a: number, f: Figure, k = 1.22) {
  const c = PAINT.bronze, g = M.GLOSS, add = (p: V, r: V, t = 1): V => [p[0] + r[0] * t, p[1] + r[1] * t, p[2] + r[2] * t], K = (p: V): V => [p[0] * k, p[1] * k, p[2] * k], flat = (t: number, d: number, s: number, h = 0): V => [Math.cos(t) * d + Math.sin(t) * s, h, -Math.sin(t) * d + Math.cos(t) * s]; // d forward and s to the right of someone turned by t
  const tube = (pts: V[], r: (number | [number, number])[], n = 10) => S.tube(pts.map(K), r.map((v) => (typeof v === 'number' ? v * k : [v[0] * k, v[1] * k] as [number, number])), n, c, g), ball = (p: V, rx: number, ry: number, rz: number, n = 9, col = c) => { const v = K(p); S.ball(v[0], v[1], v[2], rx * k, ry * k, rz * k, n, col, g); };
  S.at(x, y, z, a);
  // Trunk along the spine, shoulders across it.
  const d: V = [f.chest[0] - f.hip[0], f.chest[1] - f.hip[1], f.chest[2] - f.hip[2]], l = Math.hypot(...d), up: V = [d[0] / l, d[1] / l, d[2] / l], neck = add(f.chest, up, 0.2), sh = (s: number) => add(add(f.chest, up, 0.115), flat(f.turn, 0, 0.185 * s)), nod = f.nod ?? 0, head = add(add(neck, up, 0.1), flat(f.look, 0.04, 0, 0.065));
  tube([add(f.hip, up, -0.12), f.hip, add(f.hip, up, 0.12), f.chest, add(f.chest, up, 0.12), neck], [[0.13, 0.105], [0.165, 0.128], [0.148, 0.115], [0.172, 0.13], [0.15, 0.115], [0.062, 0.062]], 12);
  tube([sh(1), add(f.chest, up, 0.12), sh(-1)], [0.074, 0.1, 0.074]); tube([neck, add(head, [0, -0.06, 0])], [0.06, 0.054], 8);
  const face = (fw: number, s: number, h: number): V => add(head, flat(f.look, fw * Math.cos(nod) - h * Math.sin(nod), s, h * Math.cos(nod) + fw * Math.sin(nod)));
  ball(head, 0.1, 0.125, 0.092, 12); ball(face(0.03, 0, -0.065), 0.07, 0.06, 0.066, 8); ball(face(0.102, 0, -0.02), 0.02, 0.024, 0.015, 5);
  if (f.mic) { for (const s of [1, -1]) { const p = face(0.098, s * 0.043, 0.014); ball(p, 0.034, 0.034, 0.034, 7, 0x35291b); } ball(face(-0.02, 0, 0.045), 0.104, 0.1, 0.102, 9); } else { ball(face(-0.004, 0, 0.05), 0.112, 0.098, 0.106, 12); const v = [face(0.09, -0.075, 0.035), face(0.09, 0.075, 0.035), face(0.215, 0.05, 0.02), face(0.215, -0.05, 0.02)].map(K); S.quad(v[0], v[1], v[2], v[3], c, g, true); }
  for (const i of [0, 1] as const) {
    const s = i ? -1 : 1, hp = add(f.hip, [0, -0.05, 0.088 * s]), an = add(f.feet[i], [-0.02, 0.085, 0]), t = f.toes?.[i] ?? 0, mid = (p: V, q: V, e: number): V => add(p, [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e);
    tube([sh(s), mid(sh(s), f.elbows[i], 0.5), f.elbows[i], mid(f.elbows[i], f.hands[i], 0.45), f.hands[i]], [0.072, 0.064, 0.047, 0.046, 0.032], 9); ball(sh(s), 0.076, 0.076, 0.076); ball(f.elbows[i], 0.047, 0.047, 0.047, 7);
    if (f.glove && i) ball(f.hands[i], 0.1, 0.14, 0.12, 9); else ball(f.hands[i], 0.046, 0.05, 0.042, 7);
    tube([hp, mid(hp, f.knees[i], 0.45), f.knees[i], mid(f.knees[i], an, 0.4), an], [0.1, 0.096, 0.07, 0.073, 0.046]); ball(f.knees[i], 0.07, 0.07, 0.07, 8);
    ball(add(add(f.feet[i], flat(t, 0.055, 0)), [0, 0.045, 0]), 0.075, 0.05, 0.06, 8); ball(add(add(f.feet[i], flat(t, 0.13, 0)), [0, 0.035, 0]), 0.07, 0.036, 0.05, 8);
  }
  if (f.bat) { const [p, r] = f.bat, e = (t: number): V => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, p[2] + (r[2] - p[2]) * t]; tube([e(-0.06), e(0), e(0.4), e(0.75), e(1)], [0.024, 0.016, 0.02, 0.034, 0.034], 9); }
  if (f.mic) { const h = f.hands[0]; tube([add(h, [0, -0.09, 0]), add(h, [0, 0.05, 0])], [0.016, 0.02], 7); ball(add(h, [0.005, 0.085, 0]), 0.034, 0.044, 0.034, 8); }
  S.at(0, 0, 0, 0);
}
/** Statue on a granite block. `yaw` is the way it looks, as for the player. */
function statue(K: Kit, x: number, z: number, y: number, yaw: number, f: Figure, h = 1.1) {
  const D = K.draw, a = yaw + Math.PI / 2, X = x - K.x, Z = z - K.z, g = 0x6d6a66;
  D.at(X, y, Z, a); D.box(0, 0.08, 0, 1.7, 0.3, 1.7, shade(g, 0.85), M.STONE, 'b'); D.box(0, h / 2 + 0.1, 0, 1.36, h, 1.36, g, M.GLOSS, 'b'); D.box(0.69, h * 0.6, 0, 0.03, 0.34, 0.72, PAINT.brass, M.GLOSS); D.at(0, 0, 0, 0);
  bronze(D, X, y + h + 0.1, Z, a, f);
  K.post(X, Z, 0.88, y - 1, y + h + 0.1); K.post(X, Z, 0.45, y, y + h + 2.3);
}
const turned = (x: number, z: number, e: P2) => (u: number, d: number): P2 => [x + e[0] * u - e[1] * d, z + e[1] * u + e[0] * d];

function bench(K: Kit, x: number, y: number, z: number, yaw: number) {
  const D = K.draw, a = yaw + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), wood = 0x7a5a3c, iron = 0x2e3a35;
  D.at(x - K.x, y, z - K.z, a); for (const o of [-0.14, 0, 0.14]) D.box(0.04 + o, 0.44, 0, 0.12, 0.05, 1.8, wood, M.BOARDS); for (const h of [0.62, 0.78]) D.box(-0.2 - (h - 0.6) * 0.25, h, 0, 0.045, 0.12, 1.8, wood, M.BOARDS); for (const o of [-0.78, 0.78]) { D.box(0.02, 0.21, o, 0.42, 0.42, 0.06, iron, 0, 'b'); D.beam([-0.18, 0.4, o], [-0.27, 0.86, o], 0.05, iron); } D.at(0, 0, 0, 0);
  K.block(([[0.26, -0.9], [0.26, 0.9], [-0.28, 0.9], [-0.28, -0.9]] as P2[]).map(([p, q]): [number, number] => [x - K.x + p * c + q * s, z - K.z - p * s + q * c]), y - 0.5, y + 0.46);
  { const q = (o: number): [number, number] => [x - K.x - 0.24 * c + o * s, z - K.z + 0.24 * s + o * c]; K.fence(...q(-0.9), ...q(0.9), y + 0.3, y + 0.85); } // the back
}

/** A sagging line with bulbs that glow after dark. */
function lights(K: Kit, a: number[], b: number[], sag = 0.7, gap = 0.75) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.round(l / gap)), D = K.draw, at = (f: number) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - sag * 4 * f * (1 - f), a[2] + (b[2] - a[2]) * f], side = [b[2] - a[2], 0, a[0] - b[0]];
  for (let i = 0; i < n; i += 2) K.strip(at(i / n), at(Math.min(1, (i + 2) / n)), 0.025, side, 0x2b2b28);
  for (let i = 1; i < n; i++) { const p = at(i / n); D.ball(p[0], p[1] - 0.06, p[2], 0.055, 0.075, 0.055, 4, 0xffe9bd, M.LAMP); }
}

const STAGE = { x: -568.9, z: -3107.9, e: [0.9375, -0.348] as P2 };
export function plaza(w: World, signs: Signs): Kit {
  const K = new Kit(), D = K.draw, G = (x: number, z: number) => w.surface(x, z).y, cream = PAINT.cream;
  // Bandstand: a low stage under a roof, open toward the lawn.
  { const P = turned(STAGE.x, STAGE.z, STAGE.e), y = Math.max(G(STAGE.x, STAGE.z), G(...P(-3, 1.6)), G(...P(3, -1.6))), a = Math.atan2(-STAGE.e[1], STAGE.e[0]), T = y + 0.62, W = 3.5, d0 = -1.9, d1 = 1.9, L = (u: number, d: number, h: number) => { const p = P(u, d); return K.w(p[0], h, p[1]); };
    // d is positive to the back, which is the south.
    D.at(STAGE.x - K.x, 0, STAGE.z - K.z, a); D.box(0, (T + y - 0.5) / 2, 0, 2 * W, T - y + 0.5, d1 - d0, PAINT.stone, M.STONE, 'tb'); D.box(0, T - 0.03, 0, 2 * W + 0.1, 0.08, d1 - d0 + 0.1, PAINT.wood, M.BOARDS);
    for (const u of [-W + 0.25, W - 0.25]) for (const d of [d0 + 0.25, d1 - 0.25]) D.box(u, T + 1.55, d, 0.22, 3.1, 0.22, PAINT.steel, 0, 'tb');
    D.box(0, T + 1.15, d1 - 0.1, 2 * W - 0.6, 2.3, 0.08, shade(cream, 0.94), M.BOARDS); D.box(0, T + 3.12, 0, 2 * W + 0.3, 0.28, d1 - d0 + 0.3, cream, 0, 't');
    for (const u of [-2, 0, 2]) D.quad([u - 0.2, T + 2.97, 0.2], [u - 0.2, T + 2.97, -0.2], [u + 0.2, T + 2.97, -0.2], [u + 0.2, T + 2.97, 0.2], 0xfff2d8, M.LAMP, true);
    D.at(0, 0, 0, 0);
    { const h = T + 3.26, r = T + 4.35, o = 0.5, q = [L(-W - o, d0 - o, h), L(W + o, d0 - o, h), L(W + o, d1 + o, h), L(-W - o, d1 + o, h)], t0 = L(-W + 1.5, 0, r), t1 = L(W - 1.5, 0, r); D.quad(q[1], q[0], t0, t1, PAINT.tile, M.SHINGLE, true); D.quad(q[3], q[2], t1, t0, PAINT.tile, M.SHINGLE, true); D.quad(q[0], q[3], t0, t0, PAINT.tile, M.SHINGLE, true); D.quad(q[2], q[1], t1, t1, PAINT.tile, M.SHINGLE, true); for (let i = 0; i < 4; i++) K.bar(q[i], q[(i + 1) % 4], 0.14, PAINT.steel, 0, 3); }
    K.floors.quad([...at3(P(-W, d0), T)], [...at3(P(-W, d1), T)], [...at3(P(W, d1), T)], [...at3(P(W, d0), T)], 0.3, C.BOARDWALK);
    K.block([P(-W, d0), P(W, d0), P(W, d1), P(-W, d1)].map((p): [number, number] => [p[0] - K.x, p[1] - K.z]), y - 1, T - 0.01); // the stage itself, or one stands with half the body in its sides
    K.block([P(-W + 0.3, d1 - 0.15), P(W - 0.3, d1 - 0.15), P(W - 0.3, d1 - 0.05), P(-W + 0.3, d1 - 0.05)].map((p): [number, number] => [p[0] - K.x, p[1] - K.z]), T - 0.2, T + 2.3);
    for (const u of [-W + 0.25, W - 0.25]) for (const d of [d0 + 0.25, d1 - 0.25]) { const p = P(u, d); K.post(p[0] - K.x, p[1] - K.z, 0.16, y - 1, T + 3.2); }
    // Steps along the whole front.
    for (let i = 0; i < 3; i++) { const h = T - 0.2 * (i + 1), c = d0 - 0.15 - i * 0.3, q = [L(-W, c - 0.15, h), L(W, c - 0.15, h), L(W, c + 0.15, h), L(-W, c + 0.15, h)]; D.quad(q[0], q[1], q[2], q[3], PAINT.stone, M.STONE, true); D.quad(L(W, c - 0.15, h - 0.2), L(-W, c - 0.15, h - 0.2), q[0], q[1], shade(PAINT.stone, 0.85), M.STONE, true); for (const u of [-W, W]) D.quad(L(u, c - 0.15, y - 0.5), L(u, c + 0.15, y - 0.5), L(u, c + 0.15, h), L(u, c - 0.15, h), shade(PAINT.stone, 0.92), M.STONE, true); }
    K.floors.quad(at3(P(-W, d0 - 0.95), y), at3(P(-W, d0), T), at3(P(W, d0), T), at3(P(W, d0 - 0.95), y), 0.3, C.PAVED); }
  // Statues along the north side, looking south over the lawn.
  statue(K, -580.7, -3162.9, G(-580.7, -3162.9), Math.PI, POSES.swinging); statue(K, -576, -3163.1, G(-576, -3163.1), Math.PI, POSES.fielding); statue(K, -571.5, -3163.1, G(-571.5, -3163.1), Math.PI, POSES.waiting);
  // Benches round the lawn, planters, and lines of bulbs over the promenade.
  for (const [x, z, a] of [[-586.4, -3131.6, 0], [-577.4, -3130.8, 0], [-563.6, -3145, Math.PI / 2], [-563.6, -3151, Math.PI / 2], [-586, -3164.4, Math.PI], [-566.8, -3163, Math.PI]] as const) bench(K, x, G(x, z), z, a);
  for (const [x, z] of [[-561.4, -3141.6], [-561.4, -3126.4], [-561.6, -3154.8]]) { const y = G(x, z); D.cyl(x - K.x, z - K.z, y - 0.1, y + 0.62, 0.5, 0.62, 12, 0x5b5f5b); planter(K, x - K.x, y + 0.62, z - K.z); K.post(x - K.x, z - K.z, 0.6, y - 0.5, y + 0.9); }
  const poles: P2[] = [[-588.6, -3129.2], [-580, -3112.8], [-575.4, -3129.6], [-572.4, -3113], [-560.6, -3129.5], [-560.6, -3113.4]], hgt = 5.2;
  const tops = poles.map(([x, z]) => { const y = G(x, z); D.cyl(x - K.x, z - K.z, y - 0.2, y + hgt, 0.08, 0.06, 8, PAINT.steel); D.cyl(x - K.x, z - K.z, y - 0.1, y + 0.35, 0.17, 0.13, 8, PAINT.steel); K.post(x - K.x, z - K.z, 0.14, y - 0.5, y + hgt); return K.w(x, y + hgt - 0.05, z); });
  for (const [i, j] of [[0, 1], [0, 3], [2, 1], [2, 3], [2, 5], [4, 3], [4, 5]]) lights(K, tops[i], tops[j]);
  signs.put(signs.text('GALLAGHER WAY', 6.5, '#f4efe0', '#234a39', 72, { edge: '#5d8c75' }), K.w(-591.35, G(-591, -3131) + 2.75, -3130.95), [0.514, 0, 0.858], UP, 3.4, 0.52, true);
  { const e: P2 = [0.514, 0.858], y = G(-591, -3131); for (const u of [-1.8, 1.8]) { const p: P2 = [-591.3 + e[0] * u, -3131 + e[1] * u]; D.box(p[0] - K.x, y + 1.5, p[1] - K.z, 0.16, 3.4, 0.16, PAINT.steel, 0, 'b'); K.post(p[0] - K.x, p[1] - K.z, 0.13, y - 0.5, y + 3); } D.at(-591.3 - K.x, y + 2.75, -3131 - K.z, Math.atan2(-e[1], e[0])); D.box(0, 0, 0, 3.6, 0.66, 0.07, PAINT.steel); D.at(0, 0, 0, 0); }
  return K;
}
const at3 = (p: P2, y: number) => [p[0], y, p[1]];
/** What grows in a tub: a low green mound with small flowers on it. */
function planter(K: Kit, x: number, y: number, z: number) {
  const D = K.draw;
  D.ball(x, y - 0.06, z, 0.56, 0.34, 0.56, 10, 0x4f8442, M.FOLIAGE, 0);
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 22), h = Math.sqrt(1 - r * r * 0.86); D.ball(x + Math.cos(a) * r * 0.52, y - 0.04 + h * 0.33, z + Math.sin(a) * r * 0.52, 0.055, 0.045, 0.055, 4, [0xc8455a, 0xe0b23b, 0xe9e4da][i % 3]); }
}

/** Six wooden booths for the weeks before Christmas. */
export function market(w: World, signs: Signs): Kit {
  const K = new Kit(), D = K.draw, list: [number, number, number, string][] = [[-583.2, -3127.6, 1, 'HOT COCOA'], [-577.8, -3126.9, 1, 'PRETZELS'], [-572.4, -3127.3, 1, 'ORNAMENTS'], [-577.6, -3118.6, -1, 'ROASTED NUTS'], [-572.2, -3118.2, -1, 'WOOL HATS'], [-566.8, -3118, -1, 'WOODEN TOYS']];
  list.forEach(([x, z, s, name], n) => {
    // s = 1 opens to the south, -1 to the north.
    const y = w.surface(x, z).y, X = x - K.x, Z = z - K.z, wood = [0x8d6440, 0x7c5636, 0x946b45][n % 3], W = 1.75, H = 2.35, q = (u: number, h: number, d: number) => [X + u * s, y + h, Z + d * s], R = (u0: number, u1: number, h0: number, h1: number, d: number, c: number, m = 0) => D.quad(q(u0, h0, d), q(u1, h0, d), q(u1, h1, d), q(u0, h1, d), c, m), dep = 1.15;
    // Walls: back, sides and a counter in front, drawn from both sides.
    const both = (a: number[], b: number[], c: number[], d: number[], col: number, m: number) => D.quad(a, b, c, d, col, m, true);
    both(q(-W, 0, -dep), q(W, 0, -dep), q(W, H, -dep), q(-W, H, -dep), wood, M.BOARDS); for (const u of [-W, W]) both(q(u, 0, -dep), q(u, 0, dep), q(u, H, dep), q(u, H, -dep), wood, M.BOARDS);
    both(q(-W, 0, dep), q(W, 0, dep), q(W, 0.98, dep), q(-W, 0.98, dep), wood, M.BOARDS); D.quad(q(-W, 1, dep + 0.22), q(W, 1, dep + 0.22), q(W, 1, dep - 0.2), q(-W, 1, dep - 0.2), shade(wood, 1.25), M.BOARDS); R(-W, W, 0.92, 1, dep + 0.22, shade(wood, 1.1)); both(q(-W, 2.02, dep), q(W, 2.02, dep), q(W, H, dep), q(-W, H, dep), wood, M.BOARDS);
    // Gabled roof with snow along the eaves, boards of the gables.
    const e = 0.4, r = H + 1.05; for (const o of [-1, 1]) { const a = [q(-W - e, H - 0.12, o * (dep + e)), q(W + e, H - 0.12, o * (dep + e)), q(W + e, r, 0), q(-W - e, r, 0)]; D.quad(a[0], a[1], a[2], a[3], 0x6a3b2c, M.SHINGLE, true); const b = [q(-W - e, H - 0.08, o * (dep + e)), q(W + e, H - 0.08, o * (dep + e)), q(W + e, H + 0.24, o * (dep + e) * 0.72), q(-W - e, H + 0.24, o * (dep + e) * 0.72)]; D.quad(b[0], b[1], b[2], b[3], 0xf2f5f8, 0, true); }
    for (const u of [-W, W]) both(q(u, H, -dep), q(u, H, dep), q(u, r - 0.06, 0), q(u, r - 0.06, 0), wood, M.BOARDS);
    // Goods, a warm lamp, a sign, bulbs along the gutter and a wreath.
    for (let i = 0; i < 8; i++) { const p = q(-1.435 + i * 0.41, 1, dep - 0.02), h = 0.14 + ((i * 5 + n * 3) % 4) * 0.05; D.box(p[0], p[1] + h / 2, p[2], 0.24, h, 0.2, [0xb23a32, 0x3d7a52, 0xd9b14a, 0xe9dfc8, 0x6d4a8a][(i + n) % 5], 0, 'b'); } for (const h of [1.35, 1.75]) { D.quad(q(-W + 0.1, h, -dep + 0.3), q(W - 0.1, h, -dep + 0.3), q(W - 0.1, h, -dep + 0.02), q(-W + 0.1, h, -dep + 0.02), shade(wood, 1.2)); for (let i = 0; i < 7; i++) { const p = q(-W + 0.35 + i * 0.5, h, -dep + 0.16); D.box(p[0], p[1] + 0.1, p[2], 0.2, 0.2, 0.18, [0xd9b14a, 0xb23a32, 0xe9dfc8, 0x3d7a52][(i * 3 + n) % 4], 0, 'b'); } }
    { const p = q(0, 1.98, 0.2); D.box(p[0], p[1], p[2], 1.6, 0.06, 0.3, 0xffe2ae, M.LIT); }
    R(-1.3, 1.3, H + 0.02, H + 0.5, dep + e + 0.03, 0x5a2f22, M.BOARDS); const c = q(0, H + 0.26, dep + e + 0.05); signs.put(signs.text(name, 6.2, '#fbeecb', '#6b2f22', 64), c, [s, 0, 0], UP, 2.5, 0.4, true);
    for (let i = 0; i <= 12; i++) { const p = q(-W - e + (i * (2 * (W + e))) / 12, H - 0.2 - 0.05 * Math.abs(Math.sin(i * 1.57)), dep + e + 0.02); D.ball(p[0], p[1], p[2], 0.05, 0.06, 0.05, 4, [0xffd98a, 0xff8a6a, 0x9fe0a0, 0x9ac8ff][i % 4], M.LIT); }
    K.block([[-W, -dep], [W, -dep], [W, dep + 0.2], [-W, dep + 0.2]].map(([u, d]): [number, number] => [X + u * s, Z + d * s]), y - 0.5, y + H);
  });
  // Lines of coloured bulbs from booth to booth, across the lane.
  for (const [i, j] of [[0, 3], [1, 3], [1, 4], [2, 4], [2, 5]]) { const a = list[i], b = list[j], p = (q: typeof a) => K.w(q[0], w.surface(q[0], q[1]).y + 3.35, q[1] + q[2] * 0.2); lights(K, p(a), p(b), 0.5, 0.55); }
  return K;
}

/** The announcer by the bleacher gate, microphone in hand. */
export function announcer(w: World): Kit { const K = new Kit(); statue(K, -371.8, -3217.8, w.surface(-371.8, -3217.8).y, -Math.PI / 4, POSES.calling, 0.9); return K; }

/** Rows of seats on the roofs across Waveland and Sheffield: corners of each stand, the front edge first, and how many rows. `lift` puts one on a frame above the machinery of the roof. */
const ROOFS: { ring: [P2, P2, P2, P2]; rows: number; lift?: number }[] = [
  { ring: [[-486.7, -3239], [-478, -3239.3], [-478.2, -3247.1], [-486.9, -3246.9]], rows: 7 }, { ring: [[-519.2, -3242.6], [-513.2, -3242.7], [-513.3, -3248.9], [-519.2, -3248.7]], rows: 6, lift: 1.95 }, { ring: [[-526.1, -3246.7], [-521.3, -3246.8], [-521.6, -3256.4], [-526.4, -3256.2]], rows: 9 },
  { ring: [[-533.1, -3241.8], [-528.3, -3241.9], [-528.5, -3250.4], [-533.4, -3250.2]], rows: 8 }, { ring: [[-495.3, -3240.2], [-490.9, -3240.2], [-491, -3250], [-495.4, -3250]], rows: 9 }, { ring: [[-412, -3239], [-397.5, -3239.4], [-397.8, -3250.6], [-412.3, -3250.2]], rows: 11 },
  { ring: [[-345.6, -3070.6], [-341.8, -3064.1], [-335.4, -3067.8], [-339.2, -3074.3]], rows: 7 }, { ring: [[-345.6, -3099.1], [-345.3, -3081], [-336.6, -3081.2], [-336.9, -3099.3]], rows: 8 }, { ring: [[-339.6, -3113.5], [-339.3, -3105.1], [-334.2, -3105.3], [-334.5, -3113.6]], rows: 5 },
];
/** The stands that belong together because their houses are on the same piece of the map, and a point on that piece. */
export const ROOF_GROUPS: { x: number; z: number; list: number[] }[] = [{ x: -522, z: -3246, list: [1, 2, 3] }, { x: -450, z: -3245, list: [0, 4, 5, 7, 8] }, { x: -340.5, z: -3068, list: [6] }];
export function rooftops(w: World, list: number[]): Kit { const K = new Kit(); for (const i of list) rooftop(K, w, i); return K; }
function rooftop(K: Kit, w: World, i: number) {
  const D = K.draw, { ring: [a, b, c, d], rows, lift = 0 } = ROOFS[i], mix = (p: P2, q: P2, f: number): P2 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  let y = -1e9; for (const f of [0.05, 0.5, 0.95]) for (const g of [0.05, 0.5, 0.95]) { const p = mix(mix(a, b, f), mix(d, c, f), g); y = Math.max(y, w.collision.floor(p[0], p[1], 1e4).y); }
  if (y < 8) return; // no roof there
  y += lift;
  const P = (f: number, g: number, h: number) => { const p = mix(mix(a, b, f), mix(d, c, f), g); return K.w(p[0], y + h, p[1]); }, W = (f: number, g: number, h: number) => { const p = mix(mix(a, b, f), mix(d, c, f), g); return [p[0], y + h, p[1]]; }, rise = 0.36, steel = 0x7d8588, seat = [0x2b4f86, 0x2f6a4a, 0x9aa1a3][i % 3];
  for (let r = 0; r < rows; r++) {
    const g0 = r / rows, g1 = (r + 1) / rows, h = 0.3 + r * rise, m = g0 + 0.52 / rows;
    D.quad(P(0, g0, h), P(1, g0, h), P(1, g1, h), P(0, g1, h), 0xa7aaa6, M.CORRUGATED, true); D.quad(P(0, g0, h - rise), P(1, g0, h - rise), P(1, g0, h), P(0, g0, h), shade(steel, 0.8), 0, true);
    D.quad(P(0.02, m, h + 0.42), P(0.98, m, h + 0.42), P(0.98, g1 - 0.05 / rows, h + 0.42), P(0.02, g1 - 0.05 / rows, h + 0.42), seat, M.BOARDS, true); D.quad(P(0.02, m, h + 0.24), P(0.98, m, h + 0.24), P(0.98, m, h + 0.42), P(0.02, m, h + 0.42), shade(seat, 0.85), 0, true);
    for (const f of [0.03, 0.35, 0.65, 0.97]) K.thin.quad(P(f, m, h), P(f, g1 - 0.05 / rows, h), P(f, g1 - 0.05 / rows, h + 0.42), P(f, m, h + 0.42), shade(steel, 0.8)); // feet of the bench
    K.floors.quad(W(0, g0, h), W(1, g0, h), W(1, g1, h), W(0, g1, h), 0.15, C.DECK).quad(W(0.02, m, h + 0.42), W(0.98, m, h + 0.42), W(0.98, g1, h + 0.42), W(0.02, g1, h + 0.42), 0.06, C.DECK);
  }
  const top = 0.3 + (rows - 1) * rise;
  // Legs down to the roof, which may be pitched or lie lower on one side, with a frame where they are long. Braces, and railings on the open sides.
  const inner = (e: number) => Math.min(0.95, Math.max(0.05, e)), roof = (f: number, g: number) => { const p = mix(mix(a, b, f), mix(d, c, f), g); return w.collision.floor(p[0], p[1], 1e4).y - y; }, foot = (f: number, g: number) => { const h = roof(f, g); return h > -8 ? h : roof(inner(f), inner(g)); }; // a corner may hang over the edge of the house
  for (const f of [0, 0.5, 1]) for (const g of [0, 0.5, 1]) { const h = foot(f, g), t = g ? 0.3 + (g * rows - 1) * rise : 0.06; if (g || h < -0.15) K.bar(P(f, g, h - 0.03), P(f, g, t), 0.1, steel); }
  for (const f of [0, 1]) { K.bar(P(f, 0.5, 0), P(f, 1, top), 0.08, steel); if (foot(f, 0) < -1) { K.bar(P(f, 0, -0.06), P(f, 1, -0.06), 0.08, steel); K.bar(P(f, 0, foot(f, 0)), P(f, 0.5, -0.06), 0.06, steel); } }
  K.bar(P(0, 1, 0), P(1, 1, top), 0.08, steel); if (Math.min(foot(0, 0), foot(1, 0)) < -1) K.bar(P(0, 0, foot(0, 0)), P(1, 0, -0.06), 0.06, steel);
  const side = (f: number) => Array.from({ length: 4 }, (_, j) => P(f, j / 3, 0.3 + Math.max(0, (j / 3) * rows - 1) * rise)); K.handrail(side(0), 1.05, steel); K.handrail(side(1), 1.05, steel); K.handrail([P(0, 1, top), P(1, 1, top)], 1.05, steel);
}
