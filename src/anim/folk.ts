import { Shape } from '../world/build/shape';
import { arm, shirt, shoes, surface, trousers, trunkWeight, type Cloth } from './body';
import type { V3 } from './rig';
import { around, BIND, type Field, HIPS, J, melt, onto, put, Skin, soft, SPREAD, stiff, type Weigh, type Weight } from './skin';
import { hypot } from './quat';

/** The body of everybody but the player: the same skeleton and the same shapes with fewer corners, in plain cloth. Colours are numbers that stand for skin, top,
 *  trousers, hair and one more; what only some of them wear carries the number of its place in WEAR and is folded away on the others. */

/** What a colour code stands for. The forearm is skin or, under a coat, sleeve; the shin is trouser leg or, with a skirt or shorts, skin. Shoes keep their own
 *  colour unless somebody goes barefoot. */
export const CODE = { SKIN: 200, TOP: 201, LOW: 202, HAIR: 203, ACC: 204, FORE: 205, SHIN: 206, SHOE: 207 } as const;
const W = 0xffffff, SHOE = 0x2a2a2c, { sin, cos, PI, min, max } = Math, TAU = PI * 2;
const { SKIN, TOP, LOW, HAIR, ACC, FORE, SHIN } = CODE;
/** Places in WEAR, counted from 1. */
export const ON = { cap: 1, longHair: 2, backpack: 3, coat: 4, beanie: 5, apron: 6, tray: 7, bag: 8, skirt: 9, vest: 10, bun: 14, beard: 15, scarf: 22 };

const tee: Cloth = { puff: 1, sleeve: [0.06, 0.062, 0], long: false };
const headAt = (p: V3): V3 => [p[0] + BIND[J.head][0], p[1] + BIND[J.head][1], p[2]];

/** Someone close up: hands, a face, joints that bend like the player's. About 1,300 triangles without what is folded away. */
export function closeUp() {
  const S = new Skin(), T = trunkWeight();
  S.zone = 0;
  const made = shirt(S, W, tee, TOP, true);
  // Trousers down to above the knee, and on from there as a piece of their own, which may be bare.
  trousers(S, W, 0.857, 0, 0, LOW, true);
  shins(S);
  shoed(S, () => shoes(S, SHOE, 0x1d1d1f, 0, false, 0, true));
  hands(S);
  S.piece('torso', W, SKIN, () => { S.bands([[0.585, 0.044, 0.012], [0.52, 0.046, 0.006], [0.47, 0.056, 0]].map(([y, r, x]) => S.ring(around(6, [x, HIPS + y, 0], [1, 0, 0], [0, 0, 1], r, r), ([, Y]) => (Y - HIPS < 0.5 ? [J.neck, 0.2] : Y - HIPS < 0.55 ? [J.neck, 1] : [J.head, 0.8])))); });
  face(S);
  options(S, made.trunk, T, true);
  return S.geometry();
}

/** Marks what is drawn in between as shoes. */
function shoed(S: Skin, f: () => void) { const a = S.n; f(); for (let i = a; i < S.n; i++) S.col[i * 4 + 3] = CODE.SHOE; }

/** The lower half of the trouser leg is drawn again in its own colour code, a hair outside. */
function shins(S: Skin) {
  const { pos, idx, col } = S;
  // Corners below the thigh change their code. Those on the border are doubled, so the colour ends in a line.
  const low = (i: number) => col[i * 4 + 3] === LOW && pos[i * 3 + 1] < HIPS - 0.35, twin = new Map<number, number>();
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]];
    if (!v.every(low)) continue;
    const rim = v.some((i) => pos[i * 3 + 1] > HIPS - 0.37);
    v.forEach((i, k) => {
      if (!rim && pos[i * 3 + 1] < HIPS - 0.37) return;
      let j = twin.get(i);
      if (j === undefined) { j = S.n; twin.set(i, j); for (const [A, n] of [[S.pos, 3], [S.nrm, 3], [S.col, 4], [S.rig, 4]] as const) for (let e = 0; e < n; e++) A.push(A[i * n + e]); }
      idx[t + k] = j;
    });
  }
  const top = new Set(twin.values());
  for (let i = 0; i < S.n; i++) if (col[i * 4 + 3] === LOW && (top.has(i) || pos[i * 3 + 1] < HIPS - 0.37)) col[i * 4 + 3] = SHIN;
}

function hands(S: Skin) {
  const n = 6, V: V3 = [0, sin(SPREAD), cos(SPREAD)];
  for (const k of [1, -1] as const) {
    const X = k > 0 ? 'R' : 'L', up = J[`upper${X}`], fo = J[`fore${X}`], ha = J[`hand${X}`], fi = J[`fingers${X}`];
    S.flip = k < 0;
    const ring = (s: number, a: number, b: number, w: Weight) => S.ring(around(n, arm(k, s), [1, 0, 0], [0, V[1], k * V[2]], a, b), () => w);
    S.piece('torso', W, FORE, () => { S.bands([ring(0.12, 0.042, 0.042, [up, 1]), ring(0.225, 0.0385, 0.038, [fo, 0.1])]); });
    S.piece('torso', W, FORE, () => { S.bands([ring(0.225, 0.0385, 0.038, [fo, 0.1]), ring(0.272, 0.0375, 0.0365, [fo, 0.5]), ring(0.325, 0.0405, 0.0375, [fo, 0.95]), ring(0.43, 0.034, 0.029, [fo, 1]), ring(0.505, 0.029, 0.0235, [ha, 0.15])]); });
    // A hand: the palm, four fingers in one, and a thumb.
    S.piece('torso', W, SKIN, () => {
      const at = (x: number, y: number, z: number) => put(ha, x, y, z * k), slab = (y: number, a: number, b: number, w: Weight) => S.ring(Array.from({ length: n }, (_, i) => at(a * cos((i / n) * TAU + PI / 6) * 1.1, y, b * sin((i / n) * TAU + PI / 6))), () => w);
      const R = S.bands([ring(0.498, 0.0275, 0.022, [ha, 0.3]), slab(-0.03, 0.033, 0.021, [ha, 1]), slab(-0.066, 0.0375, 0.018, [fi, 0.35]), slab(-0.098, 0.036, 0.0145, [fi, 1]), slab(-0.128, 0.027, 0.0105, [fi, 1])]);
      S.lid(R[4], at(0, -0.134, 0), [fi, 1]);
    });
    S.piece('torso', W, SKIN, () => { const P: [V3, number][] = [[[0.018, -0.012, -0.005], 0.0135], [[0.042, -0.044, -0.01], 0.012], [[0.054, -0.07, -0.012], 0.0075]], R = S.bands(P.map(([p, r]) => S.ring(Array.from({ length: 4 }, (_, i) => { const t = (i / 4) * TAU; return put(ha, p[0] + cos(t) * r * 0.75, p[1] + cos(t) * r * 0.65, (p[2] + sin(t) * r) * k); }), () => [ha, 1]))); S.lid(R[2], put(ha, 0.0565, -0.0755, -0.012 * k), [ha, 1]); });
    S.flip = false;
  }
}

/** Head with nose, ears, eyes, and hair. */
function face(S: Skin) {
  const at = J.head, w = stiff(at), egg = (c: V3, r: V3): Field => (x, y, z) => (hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * min(...r), F = melt(0.035, egg([0, 0.1, 0], [0.108, 0.135, 0.099]), egg([0.032, 0.035, 0], [0.074, 0.066, 0.07])), n = 10;
  S.piece('head', W, SKIN, () => {
    const rows = [0.55, 0.08, -0.26, -0.6, -0.86].map((v) => S.ring(Array.from({ length: n }, (_, i): V3 => { const t = (i / n) * TAU, r = cos(v * PI / 2); return headAt(onto(F, [0.012 + 0.1 * r * cos(t), 0.08 + 0.14 * sin(v * PI / 2), 0.09 * r * sin(t)])); }), w));
    S.bands(rows);
    S.lid([...rows[0]].reverse(), headAt(onto(F, [0.012, 0.24, 0])), [at, 1]); S.lid(rows[4], headAt(onto(F, [0.012, -0.04, 0])), [at, 1]);
  });
  const D = new Shape();
  D.ball(0.113, 0.084, 0, 0.02, 0.023, 0.0145, 4, W, SKIN);
  for (const s of [1, -1]) { D.ball(-0.004, 0.086, s * 0.099, 0.018, 0.029, 0.01, 4, W, SKIN); D.box(0.0955, 0.112, s * 0.038, 0.014, 0.024, 0.017, 0x1f1a19, 0, 'kt'); D.box(0.0985, 0.143, s * 0.04, 0.01, 0.007, 0.036, W, HAIR, 'kb'); }
  D.quad([0.1075, 0.0335, 0.017], [0.1075, 0.0335, -0.017], [0.1075, 0.0385, -0.019], [0.1075, 0.0385, 0.019], 0x7d3f36);
  D.ball(-0.012, 0.112, 0, 0.117, 0.146, 0.11, 10, W, HAIR, 0.3, 1); D.ball(-0.046, 0.1, 0, 0.082, 0.112, 0.105, 6, W, HAIR, -0.68, 0.8);
  S.shape(D, 'head', w, at);
}

/** Things some of them wear. */
function options(S: Skin, F: Field, T: Weigh, near: boolean) {
  const at = J.head, w = stiff(at), n = near ? 10 : 4, on = (k: number, part: 'head' | 'torso', f: (D: Shape) => void, weigh: Weigh, joint = -1) => { const D = new Shape(); f(D); S.zone = k; S.shape(D, part, weigh, joint); S.zone = 0; };
  on(ON.cap, 'head', (D) => { D.ball(-0.006, 0.125, 0, 0.127, 0.135, 0.12, n, W, ACC, 0.05, 1); D.box(0.152, 0.137, 0, 0.12, 0.012, 0.15, W, ACC, near ? 'k' : 'kblrf'); }, w, at);
  on(ON.longHair, 'head', (D) => D.tube([[-0.045, 0.14, 0], [-0.072, 0.0, 0], [-0.08, -0.13, 0]], [[0.108, 0.08], [0.112, 0.055], [0.088, 0.03]], near ? 8 : 4, W, HAIR), ([, Y]) => [at, 1 - 0.5 * soft(BIND[at][1], BIND[at][1] - 0.13, Y)], at);
  on(ON.bun, 'head', (D) => D.ball(-0.125, 0.165, 0, 0.052, 0.05, 0.052, near ? 6 : 4, W, HAIR), w, at);
  if (near) on(ON.beard, 'head', (D) => D.ball(0.024, 0.0, 0, 0.099, 0.052, 0.083, 8, W, HAIR), w, at);
  on(ON.beanie, 'head', (D) => { D.ball(-0.008, 0.125, 0, 0.134, 0.16, 0.124, n, W, ACC, 0.08, 1); if (near) D.ball(-0.008, 0.292, 0, 0.034, 0.034, 0.034, 4, W, ACC); }, w, at);
  // A scarf: twice round the neck, one end in front.
  if (near) on(ON.scarf, 'torso', (D) => {
    const c = 6, R: [number, number, number, number][] = [[0.588, 0.069, 0.066, 0.012], [0.535, 0.101, 0.101, 0.008], [0.47, 0.084, 0.102, 0.002]], p = (r: number, i: number): V3 => { const [y, a, b, x] = R[r], t = (i / c) * TAU; return [x + a * cos(t), HIPS + y + 0.012 * sin(t + r), b * sin(t)]; };
    for (let r = 1; r < R.length; r++) for (let i = 0; i < c; i++) D.quad(p(r, i + 1), p(r, i), p(r - 1, i), p(r - 1, i + 1), W, ACC);
    const e = (x: number, y: number, z: number): V3 => [x, HIPS + y, z]; D.quad(e(0.141, 0.19, 0.088), e(0.141, 0.19, 0.008), e(0.104, 0.5, 0.02), e(0.104, 0.5, 0.082), W, ACC); for (const z of [0.088, 0.008]) { const u = z > 0.05 ? 0.082 : 0.02, q = [e(0.112, 0.19, z), e(0.141, 0.19, z), e(0.104, 0.5, u), e(0.07, 0.5, u)]; if (z < 0.05) q.reverse(); D.quad(q[0], q[1], q[2], q[3], W, ACC); }
  }, ([, y]) => [J.neck, 0.55 * soft(HIPS + 0.44, HIPS + 0.55, y)]);
  on(ON.backpack, 'torso', (D) => { D.at(0, HIPS, 0); D.box(-0.185, 0.29, 0, 0.14, 0.4, 0.27, W, ACC, 'fb'); if (near) for (const s of [1, -1]) for (const [a, b] of [[0.16, 0.3], [0.3, 0.42]]) { const p = (y: number, d: number) => surface(F, y, s * (0.72 - 0.1 * y) + d, 0.008); D.quad(p(a, s * 0.14), p(a, -s * 0.14), p(b, -s * 0.14), p(b, s * 0.14), W, ACC, true); } }, stiff(J.chest));
  // A coat to the knees, a skirt: cloth that hangs from the waist.
  const hang = (R: [number, number, number][], code: number, loose: number) => S.piece('torso', W, code, () => { const c = near ? 12 : 4; S.bands(R.map(([y, a, b]) => S.ring(around(c, [-0.002, HIPS + y, 0], [1, 0, 0], [0, 0, 1], b, a, near ? 0 : PI / 4), (p) => (p[1] > HIPS + 0.005 ? T(p) : flap(p, loose * soft(0.02, -0.12, p[1] - HIPS)))))); });
  S.zone = ON.coat; hang(near ? [[0.44, 0.13, 0.088], [0.34, 0.188, 0.133], [0.13, 0.162, 0.125], [0, 0.17, 0.13], [-0.12, 0.192, 0.153], [-0.27, 0.212, 0.172], [-0.262, 0.196, 0.156]] : [[0.42, 0.23, 0.17], [0, 0.23, 0.18], [-0.27, 0.27, 0.21]], TOP, 0.9);
  S.zone = ON.skirt; hang(near ? [[0.03, 0.15, 0.112], [-0.05, 0.17, 0.133], [-0.17, 0.2, 0.166], [-0.34, 0.225, 0.194], [-0.33, 0.21, 0.18], [-0.15, 0.17, 0.13]] : [[0, 0.2, 0.15], [-0.34, 0.3, 0.26]], LOW, 1);
  S.zone = 0;
  on(ON.vest, 'torso', (D) => { D.at(0, HIPS, 0); const c = near ? 12 : 6, Y = near ? [-0.035, 0.13, 0.29, 0.45] : [-0.03, 0.42]; for (let j = 1; j < Y.length; j++) for (let i = 0; i < c; i++) { const p = (y: number, e: number) => surface(F, y, (e / c) * TAU, near ? 0.013 : 0.03); D.quad(p(Y[j - 1], i + 1), p(Y[j - 1], i), p(Y[j], i), p(Y[j], i + 1), W, ACC); } }, T);
  on(ON.apron, 'torso', (D) => { D.at(0, HIPS, 0); const Y = near ? [-0.36, -0.24, -0.12, 0, 0.14, 0.36] : [-0.36, 0, 0.36], x = (y: number) => 0.012 + (y > -0.04 ? surface(F, max(y, -0.04), 0)[0] : 0.134 + 0.02 * (-y)); for (let j = 1; j < Y.length; j++) { const h = (y: number) => (y > 0.1 ? 0.1 : 0.145); for (const s of near ? [1, 0] : [2]) { const [a, b] = s === 2 ? [1, -1] : s ? [1, 0] : [0, -1], q = (y: number, u: number): V3 => [x(y) - 0.02 * Math.abs(u), y, u * h(y)]; D.quad(q(Y[j - 1], a), q(Y[j - 1], b), q(Y[j], b), q(Y[j], a), W, ACC, near); } } }, (p) => (p[1] > HIPS + 0.005 ? T(p) : flap(p, 0.95 * soft(0.02, -0.12, p[1] - HIPS))));
  if (near) on(ON.tray, 'torso', (D) => { D.at(0, HIPS, 0); D.box(0.4, 0.13, 0, 0.36, 0.03, 0.52, 0xb9bcbf, 0, 'b'); for (let i = 0; i < 6; i++) D.box(0.3 + (i % 2) * 0.18, 0.19, -0.17 + Math.floor(i / 2) * 0.17, 0.08, 0.1, 0.08, i % 3 ? 0xf3e3b0 : 0xd8432f, 0, 'b'); }, stiff(J.chest));
  on(ON.bag, 'torso', (D) => { D.box(0.01, -0.33, 0.01, 0.25, 0.3, 0.09, W, ACC, near ? '' : 'bt'); if (near) for (const s of [1, -1]) D.beam([s * 0.06, -0.18, 0.01], [s * 0.02, -0.075, 0], 0.012, W, ACC); }, stiff(J.handL), J.handL);
}
function flap(p: V3, w: number): Weight {
  const a = Math.abs(Math.atan2(p[2], p[0])) / PI, k = p[2] >= 0 ? 'R' : 'L';
  if (Math.abs(p[2]) < 0.02) return [p[0] > 0 ? J.flapF : J.flapB, w];
  return a < 0.4 ? [J[`flapF${k}`], w] : a > 0.6 ? [J[`flapB${k}`], w] : [J[`thigh${k}`], w * 0.6];
}

/** Someone far away: boxy tubes that still bend at every joint. About 250 triangles. */
export function distant() {
  const S = new Skin(), T = trunkWeight();
  S.zone = 0;
  const n = 4, sq = PI / 4, r = 1.25; // square tubes, a little wider so that they cover as much as round ones
  S.piece('torso', W, TOP, () => { const R = S.bands([[0.49, 0.085, 0.06], [0.42, 0.165, 0.1], [0.3, 0.17, 0.118], [0.12, 0.145, 0.11], [-0.05, 0.17, 0.13]].map(([y, a, b]) => S.ring(around(6, [0, HIPS + y, 0], [1, 0, 0], [0, 0, 1], b * 1.08, a * 1.08), T))); S.lid([...R[0]].reverse(), [0, HIPS + 0.5, 0], [J.chest, 1]); });
  for (const k of [1, -1] as const) {
    const X = k > 0 ? 'R' : 'L', up = J[`upper${X}`], fo = J[`fore${X}`], ha = J[`hand${X}`], th = J[`thigh${X}`], sh = J[`shin${X}`], ft = J[`foot${X}`], V: V3 = [0, sin(SPREAD), k * cos(SPREAD)];
    S.flip = k < 0;
    const A = (s: number, q: number, w: Weight) => S.ring(around(n, arm(k, s), [1, 0, 0], V, q * r, q * r, sq), () => w), L = (y: number, q: number, w: Weight, x = 0) => S.ring(around(n, [x, HIPS - y, 0.085 * k], [1, 0, 0], [0, 0, k], q * r, q * r, sq), () => w);
    S.piece('torso', W, TOP, () => { S.bands([A(-0.03, 0.045, [up, 0.4]), A(0.06, 0.058, [up, 0.9]), A(0.2, 0.05, [fo, 0.1])]); });
    S.piece('torso', W, FORE, () => { S.bands([A(0.2, 0.046, [fo, 0.1]), A(0.27, 0.042, [fo, 0.5]), A(0.49, 0.031, [ha, 0.1])]); });
    S.piece('torso', W, SKIN, () => { const R = S.bands([A(0.48, 0.031, [ha, 0.4]), A(0.63, 0.029, [J[`fingers${X}`], 1])]); S.lid(R[1], arm(k, 0.65), [ha, 1]); });
    S.piece('torso', W, LOW, () => { S.bands([L(0, 0.084, [th, 0.35]), L(0.28, 0.074, [th, 1])]); });
    S.piece('torso', W, SHIN, () => { S.bands([L(0.28, 0.074, [th, 1]), L(0.43, 0.062, [sh, 0.5]), L(0.86, 0.055, [sh, 1])]); });
    const D = new Shape(); D.box(0.05, -0.035, 0, 0.27, 0.08, 0.105, SHOE); S.flip = false; shoed(S, () => S.shape(D, 'footR', stiff(ft), ft));
  }
  const at = J.head, w = stiff(at), D = new Shape();
  D.ball(0.004, 0.08, 0, 0.112, 0.14, 0.1, 6, W, SKIN); D.ball(-0.016, 0.112, 0, 0.12, 0.15, 0.113, 6, W, HAIR, 0.22, 1); D.box(-0.06, 0.08, 0, 0.1, 0.13, 0.19, W, HAIR, 'tbf');
  S.shape(D, 'head', w, at);
  const flat: Field = (x, y, z) => { const t = y - HIPS, a = t > 0.42 ? 0.15 : 0.172, b = t > 0.42 ? 0.09 : 0.125; return (hypot(z / a, x / b) - 1) * b; };
  options(S, flat, T, false);
  return S.geometry();
}
