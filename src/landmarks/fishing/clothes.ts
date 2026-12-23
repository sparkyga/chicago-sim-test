import type { Look } from '../../core/save';
import type { Shape } from '../../world/build/shape';
import { draw } from './forms';

/** The clothes that fishing brings, drawn on top of the plain figure. The list with names and needs is in game/looks.ts. */

const FABRIC = 26, GLOSS = 10;
/** The torso of game/avatar.ts: height above the hip, half width, half depth. */
const TORSO: [number, number, number][] = [[-0.055, 0.176, 0.136], [0.03, 0.162, 0.121], [0.13, 0.146, 0.108], [0.32, 0.178, 0.12], [0.42, 0.172, 0.105], [0.485, 0.11, 0.075]];
const ORANGE = 0xe57a25, BIB = 0x3f4831, RUBBER = 0x2f3329;
const { sin, cos, PI } = Math;

/** Called by the avatar for every part of the body after it has been drawn, in the part's own frame. */
export function trim(part: string, S: Shape, look: Look) {
  if (part === 'torso') torso(S, look);
  else if (part === 'head') hat(S, look.hat);
  else if (part.startsWith('foot') && look.bottom === 'waders') { S.ball(0.055, -0.003, 0, 0.153, 0.072, 0.064, 10, RUBBER, 0, -0.65, 1); S.box(0.055, -0.0585, 0, 0.285, 0.041, 0.12, 0x1f221c); S.tube([[0, 0, 0], [0, 0.09, 0]], [0.062, 0.06], 9, RUBBER); }
  else if (part.startsWith('upper') && look.top === 'perch') S.tube([[0, -0.125, 0], [0, -0.152, 0]], [0.0625, 0.0625], 9, ORANGE);
  // Cloth of gold: everything of the shirt's colour shines.
  if (look.top === 'gold') { const c = S.col.a; for (let i = 0; i < S.col.n; i += 4) if (c[i] === 0xe3 && c[i + 1] === 0xad && c[i + 2] === 0x24) c[i + 3] = GLOSS; }
}

/** Pictures on the chest. `text` writes a centered line: words, height, size, color, weight. */
export function fishArt(c: CanvasRenderingContext2D, art: 'goby' | 'golden', w: number, h: number, text: (s: string, y: number, px: number, fill: string, wt?: number) => void) {
  if (art === 'goby') { text('NOT FROM', h * 0.2, 56, '#24485a', 900); draw(c, 'goby', w * 0.05, h * 0.52, w * 0.92); text('AROUND HERE', h * 0.84, 46, '#24485a', 900); return; }
  c.clearRect(0, 0, w, h); // only the fish, or the cloth around it would not shine
  for (let i = 0; i < 12; i++) draw(c, 'golden', w * 0.08 + 5 * cos(i * PI / 6), h * 0.5 + 5 * sin(i * PI / 6), w * 0.84, { dark: '#6d430a' });
  draw(c, 'golden', w * 0.08, h * 0.5, w * 0.84);
}

function torso(S: Shape, look: Look) {
  const at = (y: number, a: number, k: number) => { let i = 0; while (i < TORSO.length - 2 && y > TORSO[i + 1][0]) i++; const [p, q] = [TORSO[i], TORSO[i + 1]], t = (y - p[0]) / (q[0] - p[0]); return [cos(a) * (p[2] + (q[2] - p[2]) * t) * k, y, sin(a) * (p[1] + (q[1] - p[1]) * t) * k]; };
  /** A strip up the body around angle a (0 in front, positive to the right), w0 wide below and w1 above, bending where the body does. */
  const strip = (a: number, y0: number, y1: number, w0: number, w1: number, k: number, h: number, m = 0) => {
    const ys = [y0, ...TORSO.map((r) => r[0]).filter((y) => y > y0 + 0.005 && y < y1 - 0.005), y1], w = (y: number) => w0 + ((w1 - w0) * (y - y0)) / (y1 - y0);
    for (let i = 1; i < ys.length; i++) { const [p, q] = [ys[i - 1], ys[i]]; S.quad(at(p, a + w(p), k), at(p, a - w(p), k), at(q, a - w(q), k), at(q, a + w(q), k), h, m); }
  };
  const band = (y0: number, y1: number, k: number, h: number) => { const p = at(y0, 0, k), q = at(y1, 0, k), r = at(y0, PI / 2, k), s = at(y1, PI / 2, k); S.tube([[0, y0, 0], [0, y1, 0]], [[r[2], p[0]], [s[2], q[0]]], 16, h, 0, false); };
  if (look.top === 'perch') { for (let i = 0; i < 10; i++) strip((i + 0.5) * 0.6283, 0.035 + (i % 2) * 0.05, 0.47, 0.03, 0.15, 1.02, 0x3a4a22); band(-0.05, -0.02, 1.02, ORANGE); }
  if (look.top === 'vest') {
    const V = 0xa99a68, F = 0x8d7f52, tucked = look.bottom === 'waders', from = tucked ? 0.27 : -0.02;
    for (let i = 0; i < 15; i++) strip(0.42 + ((i + 0.5) * (2 * PI - 0.84)) / 15, from, 0.47, 0.187, 0.187, 1.07, V, FABRIC);
    for (const s of [1, -1]) {
      strip(s * 0.44, from, 0.47, 0.03, 0.03, 1.08, F);
      if (!tucked) for (const [y, h] of [[0.045, 0.1], [0.22, 0.085]]) { strip(s * 0.86, y, y + h, 0.27, 0.27, 1.14, V, FABRIC); strip(s * 0.86, y + h - 0.03, y + h + 0.012, 0.29, 0.29, 1.165, F); for (const e of [-0.27, 0.27]) S.quad(at(y, s * 0.86 + e, 1.06), at(y, s * 0.86 + e, 1.14), at(y + h, s * 0.86 + e, 1.14), at(y + h, s * 0.86 + e, 1.06), F, 0, true); }
    }
    // A patch of fleece with three flies.
    strip(-0.86, 0.35, 0.405, 0.2, 0.2, 1.1, 0xf1ead2);
    for (const [a, y, h] of [[-0.78, 0.365, 0xe4002b], [-0.9, 0.39, 0x2f6fb0], [-0.99, 0.367, 0xf2c84b]] as const) { const [x, , z] = at(y, a, 1.12); S.ball(x, y, z, 0.007, 0.009, 0.007, 5, h); }
  }
  if (look.bottom === 'waders') {
    const low = 0x5f6b48, k = 1.09;
    for (let i = 2; i < 5; i++) band(TORSO[i - 1][0], Math.min(0.29, TORSO[i][0]), k, low);
    S.tube([[0, 0.03, 0], [0, -0.05, 0], [0, -0.1, 0], [0, -0.14, 0]], [[0.162 * k, 0.12 * k], [0.18, 0.135], [0.168, 0.122], [0.13, 0.09]], 16, low); // the seat, which runs into the legs
    band(0.276, 0.297, k + 0.012, BIB); band(0.08, 0.105, k + 0.012, RUBBER);
    for (const s of [1, -1]) { strip(s * 0.72, 0.28, 0.47, 0.13, 0.12, k + 0.01, BIB); strip(PI - s * 0.72, 0.28, 0.47, 0.13, 0.12, k + 0.01, BIB); for (let i = 0; i < 6; i++) { const p = (j: number, w: number) => [0.079 * cos(0.3 + j * 0.42), 0.437 + 0.079 * sin(0.3 + j * 0.42), s * 0.093 + w]; S.quad(p(i, 0.018), p(i, -0.018), p(i + 1, -0.018), p(i + 1, 0.018), BIB, 0, true); } } // over the shoulder
    strip(0, 0.15, 0.25, 0.42, 0.42, k + 0.06, 0x55613f); strip(0, 0.236, 0.252, 0.43, 0.43, k + 0.075, BIB);
  }
}

function hat(S: Shape, id: string) {
  const X = -0.005;
  if (id === 'bucket') { // with a red fly stuck in the band
    const h = 0xb7aa80;
    S.tube([[X, 0.192, 0], [X, 0.175, 0], [X, 0.14, 0]], [[0.138, 0.128], [0.152, 0.142], [0.202, 0.19]], 18, h, FABRIC, false); S.tube([[X, 0.138, 0], [X, 0.175, 0]], [[0.2, 0.188], [0.15, 0.14]], 18, 0x8f8462, 0, false);
    S.tube([[X, 0.189, 0], [-0.008, 0.27, 0], [-0.008, 0.282, 0]], [[0.138, 0.128], [0.123, 0.113], [0.1, 0.092]], 18, h, FABRIC); S.tube([[X, 0.19, 0], [-0.006, 0.214, 0]], [[0.1395, 0.1295], [0.1355, 0.1255]], 18, 0x5d6b52, 0, false);
    S.ball(0.128, 0.209, 0.05, 0.012, 0.014, 0.012, 6, 0xe4002b); S.tube([[0.136, 0.204, 0.05], [0.15, 0.194, 0.056], [0.146, 0.182, 0.056]], [0.003, 0.003, 0.002], 4, 0xc9ced2);
  }
  if (id === 'burbot') { // knitted, with a zigzag
    S.ball(-0.008, 0.15, 0, 0.136, 0.17, 0.128, 16, 0x274660, FABRIC, 0.1, 1); S.tube([[-0.008, 0.138, 0], [-0.008, 0.19, 0]], [[0.137, 0.146], [0.134, 0.143]], 16, 0xd9a441, FABRIC);
    for (let i = 0; i < 16; i++) { const p = (j: number) => { const up = j % 2, a = j * PI / 8, r = up ? 0.857 : 0.955; return [-0.008 + cos(a) * 0.136 * r, up ? 0.243 : 0.208, sin(a) * 0.128 * r]; }; S.beam(p(i), p(i + 1), 0.011, 0xf3f1ea); }
  }
  if (id === 'turtle') { // a ball cap with a small enamel turtle on the front
    S.ball(X, 0.135, 0, 0.135, 0.14, 0.125, 16, 0x5b6a3a, FABRIC, 0.08, 1); S.box(0.165, 0.15, 0, 0.13, 0.012, 0.17, 0x47532c); S.ball(X, 0.275, 0, 0.014, 0.008, 0.014, 6, 0x47532c);
    S.ball(0.119, 0.207, 0, 0.014, 0.021, 0.025, 9, 0x2f9b57, GLOSS); S.ball(0.124, 0.233, 0, 0.009, 0.01, 0.009, 6, 0xf2c84b, GLOSS);
    for (const [y, z] of [[0.222, 0.023], [0.222, -0.023], [0.193, 0.024], [0.193, -0.024]]) S.ball(0.116, y, z, 0.008, 0.008, 0.008, 5, 0xf2c84b, GLOSS);
  }
}
