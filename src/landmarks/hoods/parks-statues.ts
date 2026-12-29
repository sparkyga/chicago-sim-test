import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { body, Clay, curls, face, mix, type Joints, type V } from '../exteriors/clay';
import { pony } from '../exteriors/bronzes';
import { bed } from '../exteriors/garden';
import { Meadow } from '../exteriors/meadow';
import { box, clear, group, SERIF, warm, write, type Kit, type Place } from '../exteriors/kit';

// The monuments of the park nobody had made yet, after photographs. Sizes come from the pictures, with people, steps and the outlines on the map as a measure.
const G = M.GLOSS, CUT = M.CONCRETE, PI = Math.PI;
const blend = (a: number, b: number, t: number) => { const u = Math.min(1, Math.max(0, t)), q = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u); return (q(16) << 16) | (q(8) << 8) | q(0); };
/** Bronze that has gone green, and bronze that is waxed every year: hollow and height. */
const GREEN: [number, number] = [0x2f5a50, 0x7fb5a2], BROWN: [number, number] = [0x2b2622, 0x6d5f4e];
type Tone = [number, number];
const tint = ([a, b]: Tone, h: number) => ({ deep: 0.42, tint: (_x: number, y: number, _z: number, o: number) => blend(a, b, o * 0.8 + (y / h) * 0.2) });
/** The grid of the clay: 1.75 times as wide as the measures below say, and faces on 1.6 times the usual one. Enough from the lawn, a quarter of the triangles. */
const clay = (cell: number, soft: number) => new Clay(cell * 1.75, soft * 1.2), CELL = 0.0138;
const scale = (K: number) => (x: number, y: number, z: number): V => [x * K, y * K, z * K], big = (v: V, K: number): V => [v[0] * K, v[1] * K, v[2] * K];

/** Coat over a body: trunk, sleeves with cuffs, a skirt that is open in front by the angle `open`, lapels and a collar. Heights as for someone 1.8 m tall, `dy` for one who sits or stoops. */
function coat(c: Clay, K: number, j: Joints, o: { hem: number; open?: number; wide?: number; cuff?: boolean; skirt?: boolean; thick?: number }) {
  const Q = scale(K), t = o.thick ?? 0.044, ch = j.chest, hp = j.hips, at = (u: number, x: number, z: number): V => { const m = mix(hp, ch, u); return [(m[0] + x) * K, m[1] * K, (m[2] + z) * K]; };
  c.egg(at(0.7, -0.01, 0), [0.155 * K, 0.27 * K, 0.21 * K]); c.egg(at(0.2, -0.005, 0), [0.145 * K, 0.22 * K, 0.175 * K]);
  for (const [a, b, h] of [[j.rs, j.re, j.rh], [j.ls, j.le, j.lh]] as [V, V, V][]) { c.limb([big(a, K), big(mix(a, b, 0.5), K), big(b, K), big(mix(b, h, 0.82), K)], [0.08 * K, 0.071 * K, 0.066 * K, 0.058 * K], 0.03 * K); if (o.cuff) c.bar(big(mix(b, h, 0.62), K), big(mix(b, h, 0.8), K), 0.072 * K, 0.076 * K, 0.008 * K); }
  if (o.skirt !== false) {
    const top = hp[1] + 0.16, w = o.wide ?? 1, rows: V[][] = []; for (let i = 0; i < 5; i++) { const u = i / 4, y = top + (o.hem - top) * u, r = (0.15 + 0.075 * u) * w, a0 = (o.open ?? 0.4) * (1 + 0.6 * u); rows.push(Array.from({ length: 21 }, (_, n) => { const a = a0 + ((PI * 2 - a0 * 2) * n) / 20, f = 1 + u * 0.09 * Math.cos(n * 2.1); return Q(hp[0] + Math.cos(a) * r * f * 0.92 - 0.015, y, hp[2] + Math.sin(a) * r * f * 1.06); })); }
    c.cloth(rows, t * K, 0.012 * K);
  }
  for (const s of [1, -1]) c.limb([at(1.15, 0.03, s * 0.075), at(0.85, 0.115, s * 0.085), at(0.4, 0.14, s * 0.055), at(0.02, 0.15, s * 0.075)], [0.022 * K, 0.026 * K, 0.022 * K, 0.02 * K], 0.02 * K);
  c.limb([at(1.18, 0.02, 0.08), at(1.24, -0.05, 0.06), at(1.25, -0.075, 0), at(1.24, -0.05, -0.06), at(1.18, 0.02, -0.08)], [0.024 * K, 0.032 * K, 0.034 * K, 0.032 * K, 0.024 * K], 0.02 * K); c.egg(at(1.12, 0.065, 0), [0.034 * K, 0.045 * K, 0.04 * K], { k: 0.012 * K });
}
/** Trousers to the shoe, or breeches to the knee with stockings under them. */
function legs(c: Clay, K: number, j: Joints, knee = false) { for (const [n, a] of [[j.rk, j.ra], [j.lk, j.la]] as [V, V][]) { if (knee) { c.limb([big(mix(j.hips, n, 0.45), K), big(n, K), big(mix(n, a, 0.14), K)], [0.088 * K, 0.073 * K, 0.066 * K], 0.03 * K); c.bar(big(mix(n, a, 0.13), K), big(mix(n, a, 0.19), K), 0.07 * K, 0.07 * K, 0.008 * K); } else c.limb([big(mix(j.hips, n, 0.5), K), big(n, K), big(mix(n, a, 0.6), K), big([a[0] + 0.01, a[1] - 0.02, a[2]], K)], [0.088 * K, 0.074 * K, 0.069 * K, 0.068 * K], 0.03 * K); } }
type Hair = NonNullable<Parameters<typeof face>[5]>;
/** Hair combed back, as long as `down` in metres behind the ears. */
const mane = (down: number, bald = false, beard = 0): Hair => (f, a, q) => {
  for (const s of [1, -1]) { for (let i = 0; i < 4; i++) f.bar(a((bald ? -0.02 : 0.045) - i * 0.016, (bald ? 0.06 : 0.1) - i * 0.024, s * (0.05 + i * 0.011)), a(-0.09, 0.07 - i * 0.03, s * (0.05 + i * 0.009)), 0.019 * q, 0.02 * q, 0.012 * q); f.limb([a(-0.02, 0.0, s * 0.086), a(-0.05, -0.06 - down * 0.3, s * 0.09), a(-0.04, -0.08 - down, s * 0.085)], [0.026 * q, 0.03 * q, 0.02 * q], 0.012 * q); }
  if (!bald) f.egg(a(-0.035, 0.055, 0), [0.1 * q, 0.09 * q, 0.092 * q], { k: 0.02 * q }); f.limb([a(-0.1, 0, 0), a(-0.105, -0.08 - down * 0.4, 0), a(-0.085, -0.1 - down, 0)], [0.05 * q, 0.05 * q, 0.035 * q], 0.02 * q);
  if (beard) for (let i = 0; i < 9; i++) { const t = (i - 4) / 4; f.bar(a(0.062 - Math.abs(t) * 0.055, -0.075 + Math.abs(t) * 0.03, t * 0.06), a(0.074 - Math.abs(t) * 0.05, -0.1 - beard + Math.abs(t) * 0.05, t * 0.036), 0.021 * q, 0.014 * q, 0.008 * q); }
};
const words = (t: string, ink: string) => (c: CanvasRenderingContext2D, W: number, H: number) => { c.clearRect(0, 0, W, H); write(c, t, W / 2, H / 2, W * 0.96, H * 0.8, ink, { font: SERIF, weight: 700 }); };
/** Four sides that lean in. */
function taper(p: Place, y0: number, y1: number, a: number, b: number, color: number, code: number = CUT) { for (let i = 0; i < 4; i++) { const t = (i * PI) / 2, f = (r: number, y: number, s: number) => [Math.cos(t) * r - Math.sin(t) * r * s, y, Math.sin(t) * r + Math.cos(t) * r * s]; p.draw.quad(f(a, y0, 1), f(a, y0, -1), f(b, y1, -1), f(b, y1, 1), color, code); } p.block([[-a, -a], [a, -a], [a, a], [-a, a]], y0, y1); }
/** Square stone with the lowest corner of the ground in it. */
const foot = (p: Place, r: number, d = r) => Math.min(...[[r, d], [r, -d], [-r, d], [-r, -d]].map(([x, z]) => p.under(x, z)));

/** Altgeld, 1915 by Gutzon Borglum: the governor holds a hand over a workman and his family. Round base with a carved band, in the middle of a disc of slabs. */
function altgeld(k: Kit) {
  const p = k.at(1034.2, -1354.5, -2.5), D = p.draw, K = 1.5, st = 0xc9bba9;
  const ring = (r0: number, r1: number, n: number, off: number) => { for (let i = 0; i < n; i++) { const a = ((i + off) / n) * PI * 2, b = ((i + off + 0.96) / n) * PI * 2, q = (r: number, t: number) => { const x = Math.cos(t) * r, z = Math.sin(t) * r; return [x, p.under(x, z) + 0.05, z]; }; D.quad(q(r0, b), q(r1, b), q(r1, a), q(r0, a), [0xbfb4a4, 0xc9beae, 0xb6ab9b][(i * 7 + n) % 3], CUT); } }; ring(1.8, 3.1, 14, 0); ring(3.14, 4.4, 20, 0.4); ring(4.44, 5.7, 26, 0.2);
  D.cyl(0, 0, -0.3, 0.3, 2.35, 2.3, 32, st, CUT); D.cyl(0, 0, 0.3, 0.42, 1.95, 1.72, 32, st, CUT); D.cyl(0, 0, 0.42, 1.32, 1.62, 1.58, 32, 0xd2c6b5, CUT); D.cyl(0, 0, 1.32, 1.44, 1.68, 1.66, 32, st, CUT); p.post(0, 0, 2.3, -0.3, 0.3); p.post(0, 0, 1.65, 0.3, 4.4);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2; D.beam([Math.cos(a) * 1.64, 1.06 + 0.06 * Math.sin(i * 2.6), Math.sin(a) * 1.64], [Math.cos(a + 0.26) * 1.64, 1.06 + 0.06 * Math.sin(i * 2.6 + 2.6), Math.sin(a + 0.26) * 1.64], 0.05, 0xb3a693); }
  p.board(1.5, 0.24, words('JOHN P. ALTGELD', '#5b5148'), 1.68, 0.7, 0, { px: 140, cut: true });
  k.slow('altgeld', p, function* (p) {
    const D = p.draw, T = tint(GREEN, 3); p.frame(0, 1.42, 0); const c = clay(0.042, 0.045), j = body(c, K, { bulk: 1.02, hips: [-0.12, 0.98, 0.08], chest: [-0.09, 1.48, 0.08], look: [0.05, -0.1], rf: [-0.08, 0.06, 0.24], lf: [-0.24, 0.06, -0.02], rh: [0.3, 1.16, 0.56], re: [-0.5, -0.4, 0.8], lh: [0.22, 1.02, -0.32], le: [-0.4, -0.1, -1], out: 0.3 });
    coat(c, K, j, { hem: 0.6, open: 0.3 }); legs(c, K, j); c.egg([0, 0.02, 0], [1.05, 0.14, 1.0]); for (let i = 0; i < 7; i++) c.stone([Math.cos(i * 0.9 + 0.3) * 0.72, 0.06, Math.sin(i * 0.9 + 0.3) * 0.72], [0.28, 0.13, 0.26], 40 + i, 9, 0.05);
    // Under his left hand: a man who kneels, a woman who leans on him, and a child between them.
    const kin = (x: number, z: number, s: number, bend: number, woman = false) => { const q = (a: number, b: number, e: number): V => [(x + a * s) * K, (0.05 + b * s) * K, (z + e * s) * K]; c.egg(q(0, 0.32, 0), [0.15 * K * s, 0.2 * K * s, 0.17 * K * s]); c.egg(q(0.06 + bend, 0.56, 0), [0.14 * K * s, 0.2 * K * s, 0.18 * K * s]); c.egg(q(0.13 + bend, 0.84, 0), [0.088 * K * s, 0.108 * K * s, 0.078 * K * s]); if (woman) c.egg(q(0.08 + bend, 0.87, 0), [0.1 * K * s, 0.11 * K * s, 0.095 * K * s]); for (const e of [1, -1]) { c.limb([q(0.02, 0.28, e * 0.1), q(0.33, 0.42 - (e > 0 ? 0 : 0.26), e * 0.13), q(0.24 - (e > 0 ? 0 : 0.42), 0.05, e * 0.13)], [0.095 * K * s, 0.075 * K * s, 0.055 * K * s]); c.limb([q(0.06 + bend, 0.68, e * 0.17), q(0.2 + bend, 0.45, e * 0.22), q(0.36, 0.44, e * 0.08)], [0.062 * K * s, 0.05 * K * s, 0.04 * K * s]); } }; kin(0.14, -0.28, 0.94, 0.05); kin(-0.18, -0.46, 0.88, 0.02, true); kin(0.32, -0.08, 0.52, 0);
    yield* c.skin(D, 0, 0, T); yield* face(D, K, j, blend(...GREEN, 0.8), 0, mane(-0.06, false, 0.03), { cell: CELL });
  });
}

/** Schiller, 1886, after the statue in Marbach: a coat with a cloak over it, one hand at the breast. Three steps and a tall stone with his name. */
function schiller(k: Kit) {
  const p = k.at(1228.6, -223.4, -PI / 2), D = p.draw, st = 0x9f988d, K = 1.66, b = foot(p, 3);
  for (const [r, y0, y1] of [[3.0, b - 0.2, 0.24], [2.4, 0.24, 0.6], [1.85, 0.6, 0.98]]) p.box(0, (y0 + y1) / 2, 0, r * 2, y1 - y0, r * 2, st, CUT, 'b'); taper(p, 0.98, 1.3, 1.6, 1.28, 0x928b80); taper(p, 1.3, 3.2, 1.22, 1.08, st); D.box(0, 3.28, 0, 2.36, 0.16, 2.36, 0xaaa398, CUT); D.box(0, 3.46, 0, 2.66, 0.22, 2.66, st, CUT); D.box(0, 3.62, 0, 2.4, 0.12, 2.4, 0x928b80, CUT); taper(p, 3.68, 4.35, 1.02, 0.86, st); D.box(0, 4.41, 0, 1.6, 0.12, 1.6, blend(...GREEN, 0.9), G); p.post(0, 0, 0.6, 4.4, 7.4);
  for (const s of [1, -1]) for (const e of [1, -1]) D.box(s * 1.16, 2.2, e * 1.16, 0.22, 1.7, 0.22, 0xaaa398, CUT); D.box(1.16, 2.28, 0, 0.1, 0.62, 1.7, 0xaaa398, CUT); p.board(1.6, 0.44, words('SCHILLER', '#57504a'), 1.22, 2.28, 0, { px: 140, cut: true });
  p.board(0.44, 0.44, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#6a635a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = (i % 2 ? 0.2 : 0.48) * W; c.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } c.fill(); }, 0.96, 4.02, 0, { cut: true, lean: 0.23 });
  k.slow('schiller', p, function* (p) {
    const D = p.draw, T = tint(GREEN, 3); p.frame(-0.05, 4.47, 0); const c = clay(0.044, 0.045), Q = scale(K), j = body(c, K, { hips: [-0.01, 0.95, 0.02], chest: [-0.02, 1.45, 0], look: [-0.25, 0.08], rf: [-0.04, 0, 0.1], lf: [0.14, 0, -0.1], rh: [0.17, 1.24, 0.06], re: [-0.3, -0.5, 1], lh: [0.08, 0.86, -0.27], out: 0.34 });
    coat(c, K, j, { hem: 0.62, open: 0.62, cuff: true }); legs(c, K, j, true); c.egg([0, 0.0, 0], [0.62, 0.07, 0.55]);
    // The cloak from his shoulders down to his calves.
    const rows: V[][] = []; for (const [y, r] of [[1.5, 0.17], [1.2, 0.24], [0.85, 0.27], [0.5, 0.29], [0.2, 0.31]]) rows.push(Array.from({ length: 13 }, (_, i) => { const a = 1.75 + (2.8 * i) / 12, f = 1 + 0.07 * Math.cos(i * 2.2) * (1.5 - y); return Q(Math.cos(a) * r * f * 0.85 - 0.01, y, Math.sin(a) * r * f); })); c.cloth(rows, 0.075, 0.02);
    c.stone(Q(-0.2, 0.2, -0.12), [0.24, 0.36, 0.26], 9, 10); yield* c.skin(D, 0, 0, T); yield* face(D, K, j, blend(...GREEN, 0.8), 0, mane(0.07), { cell: CELL });
  });
}

/** Someone who sits: hips on the seat, feet in front, a robe or a coat over the lap. */
function* seated(p: Place, key: { K: number; x: number; y: number; tone: Tone; look: [number, number]; rh: V; lh: V; rf: V; lf: V; hair: Hair; robe?: boolean; more?: (c: Clay, Q: ReturnType<typeof scale>) => void }) {
  const { K } = key, D = p.draw, c = clay(0.04 * (K / 1.4), 0.04), Q = scale(K); p.frame(key.x, key.y, 0); const j = body(c, K, { hips: [0, 0.56, 0], chest: [-0.05, 1.06, 0], look: key.look, rh: key.rh, lh: key.lh, rf: key.rf, lf: key.lf, re: [-0.8, -0.2, 0.7], le: [-0.8, -0.2, -0.7], rk: [1, 0.9, 0.1], lk: [1, 0.9, -0.1] });
  coat(c, K, j, { hem: 0.1, skirt: false, cuff: true }); legs(c, K, j, !!key.robe);
  if (key.robe) { // Cloth from the shoulders over the arms of the chair, in folds down to the floor.
    for (const s of [1, -1]) { const rows: V[][] = []; for (const [y, o, x] of [[1.12, 0.17, -0.1], [0.92, 0.27, -0.08], [0.7, 0.36, 0.0], [0.4, 0.38, 0.04], [0.06, 0.41, 0.1]]) rows.push(Array.from({ length: 7 }, (_, i) => Q(x - 0.2 + i * 0.085, y - i * 0.01, s * (o + 0.02 * Math.cos(i * 2.6))))); c.cloth(rows, 0.07, 0.02); }
    for (let i = 0; i < 5; i++) c.limb([Q(0.16 - i * 0.02, 0.66, -0.12 + i * 0.06), Q(0.4, 0.5 - i * 0.02, -0.2 + i * 0.09), Q(0.34, 0.08, -0.22 + i * 0.09)], [0.04 * K, 0.05 * K, 0.035 * K], 0.03 * K);
  }
  key.more?.(c, Q); yield* c.skin(D, 0, G, tint(key.tone, 2)); yield* face(D, K, j, blend(...key.tone, 0.75), G, key.hair, { cell: CELL });
}

/** Shakespeare, 1894 by William Ordway Partridge: at ease in a chair, on dark polished granite low enough to sit beside. */
function shakespeare(k: Kit) {
  const p = k.at(1143.6, -424.8, 0), D = p.draw, b = foot(p, 2.4), K = 1.42, dark = 0x3b3d3f;
  for (const [r, y0, y1, c] of [[2.45, b - 0.2, 0.16, 0xa9a59c], [2.0, 0.16, 0.36, 0xb4b0a7]]) p.box(0, (y0 + y1) / 2, 0, r * 2, y1 - y0, r * 1.9, c, CUT, 'b'); p.box(0, 0.46, 0, 2.7, 0.2, 2.1, dark, G, 'b'); p.box(0, 0.98, 0, 2.45, 0.86, 1.85, 0x46484a, G, 'b'); D.box(0, 1.43, 0, 2.55, 0.08, 1.95, dark, G);
  p.board(1.6, 0.2, words('WILLIAM SHAKESPEARE', '#d6cfbd'), 1.26, 1.22, 0, { px: 150, cut: true }); p.post(-0.2, 0, 0.8, 1.4, 3.4);
  // The chair: posts, arms and a low back.
  const q = blend(...BROWN, 0.45); D.box(-0.1, 1.52, 0, 1.9, 0.1, 1.5, q, G); D.box(-0.25, 1.95, 0, 0.8, 0.14, 1.0, q, G); for (const s of [1, -1]) { D.box(-0.62, 2.05, s * 0.52, 0.14, 1.05, 0.12, q, G); D.box(0.2, 1.9, s * 0.52, 0.14, 0.74, 0.12, q, G); D.beam([-0.65, 2.48, s * 0.52], [0.22, 2.34, s * 0.52], 0.15, q, G); D.ball(0.28, 2.32, s * 0.52, 0.1, 0.1, 0.09, 8, q, G); } D.box(-0.66, 2.2, 0, 0.1, 0.9, 0.98, q, G);
  k.slow('shakespeare', p, (p) => seated(p, { K, x: -0.28, y: 1.55, tone: BROWN, look: [-0.18, 0.16], rh: [0.26, 0.78, 0.24], lh: [0.3, 0.82, -0.1], rf: [0.62, 0.04, 0.12], lf: [0.46, 0.04, -0.16], robe: true, hair: mane(0.02, true, 0.035) }));
}

/** Franklin, 1896 by Richard Henry Park: in his long coat, one fist on the hip, on a white stone that spreads at the foot, among flower beds. */
function franklin(k: Kit) {
  const p = k.at(1568.3, 688.2, -2.2), D = p.draw, st = 0xd8d3c7, b = foot(p, 1.7), K = 1.55;
  p.box(0, (b - 0.1) / 2 + 0.1, 0, 3.7, 0.5 - b, 3.7, st, CUT, 'b'); taper(p, 0.35, 0.62, 1.62, 1.42, st); let y = 0.62, r = 1.4; for (const [h, e] of [[0.45, 1.24], [0.55, 1.13], [0.75, 1.05], [0.95, 1.0]]) { taper(p, y, y + h, r, e, st); y += h; r = e; } D.box(0, y + 0.06, 0, 2.12, 0.12, 2.12, 0xe2ddd1, CUT); taper(p, y + 0.12, y + 0.72, 1.0, 1.0, st);
  p.board(1.3, 0.3, words('FRANKLIN', '#6c665b'), 1.05, y + 0.42, 0, { px: 150, cut: true }); y += 0.72; for (let i = 0; i < 4; i++) { const a = (i * PI) / 2; for (let u = -0.9; u < 1; u += 0.2) { p.frame(0, y, 0, a); D.box(1.06, 0.05, u, 0.1, 0.1, 0.1, 0xc6c0b3); } } p.frame(); D.box(0, y + 0.06, 0, 2.06, 0.12, 2.06, st, CUT); D.box(0, y + 0.22, 0, 2.5, 0.2, 2.5, 0xe2ddd1, CUT); D.box(0, y + 0.36, 0, 2.2, 0.1, 2.2, st, CUT); y += 0.41; D.box(0, y + 0.07, 0, 1.3, 0.14, 1.2, blend(...GREEN, 0.8), G); p.post(0, 0, 0.6, y, y + 2.9);
  // Beds of purple and pink, lower ones with white in front of the stone, in quarters with ways between them.
  const quarter = (i: number, r0: number, r1: number) => { const o = [0.2, 0.55, 0.9, 1.2, 1.37].map((t) => t + (i * PI) / 2), at = (r: number, t: number): [number, number] => { const [x, , z] = p.world(Math.cos(t) * r, 0, Math.sin(t) * r); return [x, z]; }; return [...o.map((t) => at(r0, t)), ...[...o].reverse().map((t) => at(r1, t))]; };
  for (let i = 0; i < 4; i++) bed(k, quarter(i, 6.5, 3.2), 0x5d4839, 0, 0.05);
  if (warm()) for (const fine of [true, false]) { const P = new Meadow(k.x, k.y, k.z, 77, !fine); for (let r = 3.55, n = 0; r < 6.4; r += 0.76, n++) for (let q = 0; q < 4; q++) for (let t = 0.24; t < 1.34; t += 0.8 / r) { const [x, , z] = p.world(Math.cos(t + (q * PI) / 2) * r, 0, Math.sin(t + (q * PI) / 2) * r), low = n < 2; P.mound(x, k.ground(x, z) + 0.04, z, 0.4, low ? 0.26 : 0.42 + (n % 2) * 0.1, [0x5f8a48, 0x6f9a4c, 0x4f7a40], { flowers: low ? [0xf6f2ea, 0xf0c6d6] : n % 2 ? [0x8d5fb5, 0xa97fcf, 0x7a4fa8] : [0xd86a9a, 0xe58fb0, 0xb06fc0] }); } k.patch(P.mesh(), fine ? 0 : 35, fine ? 35 : 120); }
  k.slow('franklin', p, function* (p) {
    const D = p.draw; p.frame(-0.05, y + 0.14, 0); const c = clay(0.042, 0.042), j = body(c, K, { bulk: 1.12, hips: [-0.02, 0.95, 0.03], chest: [-0.03, 1.43, 0], look: [-0.3, 0.1], rf: [-0.05, 0, 0.1], lf: [0.16, 0, -0.12], rh: [0.06, 0.84, 0.28], lh: [0.02, 1.02, -0.2], le: [-0.3, 0.1, -1], out: 0.4 });
    coat(c, K, j, { hem: 0.55, open: 0.62, cuff: true, wide: 1.1 }); legs(c, K, j, true); c.egg([0.18, 1.02 * K, 0], [0.16, 0.36, 0.24]); c.egg(big([0.09, 0.8, 0.3], K), [0.13, 0.1, 0.05]); // a waistcoat over a good dinner, and spectacles in his hand
    yield* c.skin(D, 0, 0, tint(GREEN, 2.8)); yield* face(D, K, j, blend(...GREEN, 0.8), 0, mane(0.11, true), { cell: CELL });
  });
}

/** La Salle, 1889 by Jacques de Lalaing: one boot up on a rock, a hand on the hip, a sword, on a block of rough red granite. */
function laSalle(k: Kit) {
  const p = k.at(1431.2, 735.9, 2.5), D = p.draw, st = 0xb98474, b = foot(p, 1.4), K = 1.42, top = 2.85;
  p.box(0, b / 2 + 0.08, 0, 2.7, 0.56 - b, 2.7, 0xc09082, CUT, 'b'); taper(p, 0.34, 0.5, 1.18, 1.04, 0xc09082); taper(p, 0.5, top - 0.2, 1.0, 0.8, st, M.ROCK); D.box(0, top - 0.1, 0, 1.72, 0.2, 1.72, 0xc09082, CUT); p.post(0, 0, 0.6, top, top + 2.7);
  p.board(0.85, 0.55, (c, W, H) => { box(c, 0, 0, W, H, '#3b332b'); c.strokeStyle = '#a58d5e'; c.lineWidth = W * 0.02; c.strokeRect(W * 0.04, H * 0.06, W * 0.92, H * 0.88); ['ROBERT CAVELIER', 'DE LA SALLE', '1643 · 1687'].forEach((t, i) => write(c, t, W / 2, H * (0.26 + i * 0.25), W * 0.8, H * 0.16, '#d8bf85', { font: SERIF, weight: 700 })); }, 0.93, 1.75, 0, { px: 170, lean: 0.09 });
  k.slow('lasalle', p, function* (p) {
    const D = p.draw, Q = scale(K); p.frame(-0.1, top, 0); const c = clay(0.04, 0.04), j = body(c, K, { bulk: 1.02, hips: [-0.03, 0.96, -0.02], chest: [-0.02, 1.46, 0], look: [-0.3, -0.06], rf: [0.3, 0.4, 0.14], rk: [1, 0.5, 0.2], lf: [-0.08, 0.04, -0.1], rh: [0.26, 0.92, 0.17], lh: [0.0, 1.04, -0.21], le: [-0.4, 0.1, -1], out: 0.3 });
    coat(c, K, j, { hem: 0.62, open: 0.7, cuff: true, wide: 1.08 }); legs(c, K, j, true); c.egg([0, 0.02, 0], [0.7, 0.08, 0.62]); c.stone(Q(0.3, 0.18, 0.14), [0.32, 0.32, 0.26], 5, 10); c.stone(Q(0.05, 0.06, 0.3), [0.28, 0.16, 0.24], 8, 9); for (const [n, a] of [[j.rk, j.ra], [j.lk, j.la]] as [V, V][]) c.limb([big(mix(n, a, 0.16), K), big(mix(n, a, 0.9), K)], [0.085 * K, 0.055 * K], 0.02);
    yield* c.skin(D, 0, 0, tint([0x36463f, 0x7f9a86], 2.6)); yield* face(D, K, j, 0x74907d, 0, mane(0.16), { cell: CELL }); D.beam(Q(0.12, 0.98, -0.2), Q(-0.42, 0.5, -0.28), 0.04, 0x5f7a6b, G); D.beam(Q(0.1, 1.05, -0.2), Q(0.14, 0.92, -0.2), 0.05, 0x5f7a6b, G);
  });
}

/** What is left of Garibaldi: the plinth of rough stone with his name. The bronze of 1901 went to a park on the Near West Side in 1982. How high the stones still stand is guessed. */
function garibaldi(k: Kit) {
  const p = k.at(1555.4, 422.8, -2.5), D = p.draw, stone = [0xb1a99b, 0xa39b8d, 0xbdb5a6, 0x9a9285], top = 0.35 + 4 * 0.45; k.cast = 60;
  p.box(0, 0.05, 0, 3.8, 0.6, 3.8, 0xa39b8d, M.ROCK, 'b'); for (let j = 0; j < 4; j++) { const y = 0.35 + j * 0.45, r = 1.6 - j * 0.115; for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + (j % 2) * 0.09; p.frame(0, y + 0.22, 0, a); for (const s of [-0.5, 0.5]) D.box(r - 0.35 + ((i + j) % 3) * 0.05, 0, s * r, 0.7, 0.46, r * 0.98, stone[(i * 3 + j + (s > 0 ? 1 : 0)) % 4], M.ROCK); } } p.frame(); D.box(0, top + 0.02, 0, 2.5, 0.12, 2.5, 0xb1a99b, CUT); p.block([[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]], 0, top + 0.08);
  p.board(1.3, 0.3, words('GARIBALDI', '#4d473e'), 1.52, 1.47, 0, { px: 140, cut: true });
}

/** G. V. Black, dentist, 1918 by Frederick Hibbard: he sits before an upright wall of granite on a round front, dark against the pale stone. */
function black(k: Kit) {
  const p = k.at(1851.4, 955.2, -PI / 2), D = p.draw, st = 0xc9c4b9, K = 1.42; p.box(-0.4, 0.1, 0, 1.7, 0.6, 5.6, st, CUT, 'b'); D.cyl(0.35, 0, -0.2, 0.34, 1.75, 1.72, 30, st, CUT); D.cyl(0.35, 0, 0.34, 0.42, 1.72, 1.62, 30, st, CUT); p.post(0.35, 0, 1.7, -0.2, 0.4); for (const s of [1, -1]) p.box(-0.5, 1.6, s * 1.35, 0.7, 2.5, 1.1, st, CUT, 'b'); p.box(-0.72, 1.55, 0, 0.5, 2.4, 1.7, 0x55534f, G, 'b'); D.cyl(0.05, 0, 0.42, 1.5, 0.98, 0.96, 26, 0xd2cdc2, CUT); p.post(0.05, 0, 0.95, 0.4, 3); D.box(-0.2, 1.75, 0, 1.0, 0.5, 1.1, 0x37322c, G); D.box(-0.52, 2.2, 0, 0.12, 1.2, 1.1, 0x37322c, G);
  p.board(1.5, 0.17, words('GREENE VARDIMAN BLACK', '#6b655b'), 1.09, 1.24, 0, { px: 150, cut: true });
  k.slow('gvblack', p, (p) => seated(p, { K, x: -0.12, y: 1.5, tone: BROWN, look: [0.05, 0.02], rh: [0.3, 0.74, 0.12], lh: [0.24, 0.7, -0.14], rf: [0.52, 0.0, 0.1], lf: [0.42, 0.0, -0.14], hair: mane(0, false, 0.05) }));
}

/** Eugene Field, 1922 by Edward McCartan: the Dream Lady with her wings bends over two sleeping children, between low walls with the poems cut into them. */
function field(k: Kit) {
  const p = k.at(1482.2, -127.3, PI), D = p.draw, st = 0xd9d3c4; p.box(0, 0.05, 0, 1.7, 0.6, 6.2, st, CUT, 'b'); p.box(-0.25, 1.05, 0, 0.55, 1.5, 5.8, st, CUT, 'b'); D.box(-0.25, 1.86, 0, 0.72, 0.14, 6.0, 0xe3ddcf, CUT); p.box(0.55, 0.62, 0, 1.3, 0.75, 2.0, 0xe3ddcf, CUT, 'b'); D.box(0.55, 1.03, 0, 1.45, 0.1, 2.15, st, CUT); p.post(0.1, 0, 0.7, 1, 3.8);
  for (const s of [1, -1]) p.board(1.55, 0.95, (c, W, H) => { box(c, 0, 0, W, H, '#cfc8b8'); c.strokeStyle = '#a79f8e'; c.lineWidth = H * 0.025; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = W * (0.14 + i * 0.24), y = H * (0.62 - (i % 2) * 0.12); c.beginPath(); c.arc(x, y - H * 0.24, H * 0.07, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, y - H * 0.15); c.quadraticCurveTo(x + W * 0.05, y, x - W * 0.03, y + H * 0.24); c.moveTo(x, y - H * 0.08); c.lineTo(x + W * 0.09, y - H * 0.02); c.stroke(); } c.beginPath(); c.moveTo(0, H * 0.9); c.quadraticCurveTo(W / 2, H * 0.8, W, H * 0.9); c.stroke(); }, 0.03, 1.2, s * 1.95, { key: `field${s}`, px: 100 });
  k.slow('dreamlady', p, function* (p) {
    const D = p.draw, K = 1.28, Q = scale(K); p.frame(-0.08, 1.92, 0); const c = clay(0.038, 0.04), j = body(c, K, { woman: true, hips: [0, 0.98, 0], chest: [0.1, 1.45, 0], look: [-0.1, 0.62], rh: [0.42, 1.08, 0.12], lh: [0.3, 0.98, -0.12], rf: [0.04, 0, 0.09], lf: [-0.04, 0, -0.08] });
    const rows: V[][] = []; for (const [y, r] of [[1.3, 0.13], [1.08, 0.135], [0.8, 0.185], [0.4, 0.22], [0.04, 0.28]]) rows.push(Array.from({ length: 23 }, (_, i) => { const a = (PI * 2 * i) / 22, f = 1 + 0.08 * Math.cos(i * 2.4) * (1.35 - y); return Q(Math.cos(a) * r * f + (1.3 - y > 0 ? 0.03 : 0), y, Math.sin(a) * r * f); })); c.cloth(rows, 0.07, 0.02); c.egg(Q(0.06, 1.32, 0), [0.13, 0.2, 0.17]);
    // Two children who sleep against each other.
    for (const [z, lean] of [[0.2, -0.12], [-0.2, 0.12]]) { const q = (x: number, y: number, e: number): V => [0.62 + x, -0.85 + y, z * 1.25 + e]; c.egg(q(-0.05, 0.22, 0), [0.2, 0.2, 0.2]); c.egg(q(-0.08, 0.52, lean * 0.4), [0.17, 0.26, 0.19]); c.egg(q(-0.02, 0.86, lean), [0.12, 0.14, 0.115]); for (const s of [1, -1]) { c.limb([q(0, 0.22, s * 0.1), q(0.36, 0.3 - (s > 0 ? 0 : 0.1), s * 0.14 + z * 0.3), q(0.5, 0.04, s * 0.1)], [0.1, 0.085, 0.06]); c.limb([q(-0.05, 0.66, s * 0.17), q(0.08, 0.42, s * 0.22), q(0.26, 0.38, s * 0.04)], [0.066, 0.055, 0.045]); } }
    yield* c.skin(D, 0, G, tint(BROWN, 2.6)); yield* face(D, K, j, blend(...BROWN, 0.7), G, curls(34, 0.022), { woman: true, cell: CELL });
    // Wings like a moth's: a tall upper pair and a round lower one, with veins.
    for (const s of [1, -1]) for (const [n, R] of [[0, [[0.12, 0.62], [0.34, 0.86], [0.56, 0.9], [0.68, 0.72], [0.62, 0.42], [0.42, 0.16]]], [1, [[0.42, 0.14], [0.6, 0.02], [0.62, -0.22], [0.46, -0.4], [0.26, -0.34], [0.08, -0.12]]]] as [number, [number, number][]][]) {
      const o: V = Q(-0.04, 1.34 - n * 0.08, s * 0.05), q = R.map(([u, v]): V => Q(-0.06 - u * 0.75, 1.36 - n * 0.08 + v, s * (0.06 + u * 0.72))), col = blend(...BROWN, 0.55), rim = blend(...BROWN, 0.85); for (let i = 0; i + 1 < q.length; i++) { D.quad(o, q[i], q[i + 1], q[i + 1], col, G, true); D.beam(q[i], q[i + 1], 0.03, rim, G); } for (const e of q) D.beam(o, e, 0.02, rim, G);
    }
    D.tube([Q(0.42, 1.08, 0.12), Q(0.5, 0.9, 0.12)], [0.02, 0.055], 8, blend(...BROWN, 0.6), G);
  });
}

/** Andersen, 1896 by Johannes Gelert: he sits on a stump, hands over the knee, the swan looks around him. A block of dark polished granite. */
function andersen(k: Kit) {
  const p = k.at(1272.2, 44.1, PI), D = p.draw, st = 0x4c3f3d, b = foot(p, 1.6), K = 1.4; p.box(0, b / 2 + 0.05, 0, 3.0, 0.4 - b, 3.0, 0x9d948a, CUT, 'b'); taper(p, 0.24, 1.72, 1.18, 1.14, st, G); D.quad([-1.14, 1.72, 1.14], [1.14, 1.72, 1.14], [1.14, 1.72, -1.14], [-1.14, 1.72, -1.14], 0x574947, G); D.box(0, 1.77, 0, 2.2, 0.1, 2.2, blend(...GREEN, 0.8)); p.post(0, 0, 0.8, 1.7, 3.8); p.board(1.7, 0.42, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'HANS CHRISTIAN', W / 2, H * 0.27, W * 0.8, H * 0.36, '#b9ada3', { font: SERIF, weight: 700 }); write(c, 'ANDERSEN', W / 2, H * 0.74, W * 0.7, H * 0.4, '#b9ada3', { font: SERIF, weight: 700 }); }, 1.185, 1.0, 0, { px: 140, cut: true, lean: 0.027 });
  k.slow('andersen', p, (p) => seated(p, { K, x: -0.3, y: 1.8, tone: GREEN, look: [0.15, 0.1], rh: [0.34, 0.77, -0.03], lh: [0.33, 0.75, 0.05], rf: [0.56, 0.0, 0.08], lf: [0.4, 0.0, -0.12], hair: mane(0.02), more(c, Q) {
    c.egg([0.2, 0.0, 0], [0.95, 0.09, 0.9]); c.stone(Q(-0.05, 0.24, 0), [0.42, 0.42, 0.46], 12, 12);
    c.egg([0.5, 0.25, 0.62], [0.42, 0.2, 0.2]); c.limb([[0.8, 0.3, 0.62], [0.98, 0.5, 0.6], [0.88, 0.74, 0.56], [0.96, 0.86, 0.52], [1.08, 0.8, 0.5]], [0.1, 0.06, 0.05, 0.062, 0.03], 0.03); c.egg([0.22, 0.32, 0.62], [0.3, 0.1, 0.16], { f: [1, -0.6, 0] });
  } }));
}

/** Swedenborg, 1924 by Adolf Jonsson: a bust with a wig on a tall stone. The first one was stolen in 1976, this is a cast. */
function swedenborg(k: Kit) {
  const p = k.at(1519.1, -1274.2, 0), D = p.draw, st = 0xb9a596, b = foot(p, 1); p.box(0, b / 2 + 0.05, 0, 2, 0.4 - b, 2, st, CUT, 'b'); taper(p, 0.24, 2.05, 0.56, 0.44, 0xc4b1a2); D.box(0, 2.1, 0, 1.0, 0.14, 1.0, st, CUT); p.board(0.8, 0.14, words('SWEDENBORG', '#594c42'), 0.56, 1.2, 0, { px: 170, cut: true, lean: 0.066 }); p.post(0, 0, 0.4, 2, 3.2);
  k.slow('swedenborg', p, function* (p) {
    const D = p.draw, K = 1.55; p.frame(-0.03, 2.17 - 1.27 * K, 0); const c = clay(0.034, 0.035), j = {} as Joints; Object.assign(j, { hips: [0, 0.98, 0], chest: [0, 1.45, 0], neck: [0.012, 1.5, 0], head: [0.024, 1.7, 0], f: [1, 0, 0], u: [0, 1, 0] }); c.egg([0, 1.43 * K, 0], [0.13 * K, 0.15 * K, 0.215 * K]); c.bar([0, 1.28 * K, 0], [0, 1.36 * K, 0], 0.1 * K, 0.14 * K); c.bar([0, 1.48 * K, 0], [0.015 * K, 1.6 * K, 0], 0.07 * K, 0.058 * K); for (const s of [1, -1]) c.limb([[0.02 * K, 1.56 * K, s * 0.07 * K], [0.12 * K, 1.42 * K, s * 0.05 * K]], [0.03 * K, 0.03 * K]);
    yield* c.skin(D, 0, 0, tint(GREEN, 3)); yield* face(D, K, j, blend(...GREEN, 0.75), 0, mane(0.13), { cell: CELL });
  });
}

/** Sheridan, 1924 by Gutzon Borglum: the horse throws up its head on a rock, one foreleg in the air, and the general, without a hat, turns and swings his arm back at his men. Two rounds of granite to sit on, a block that spreads at the foot, the name on the long side. That he looks west by north follows from the houses behind him in the photograph. */
function sheridan(k: Kit) {
  const p = k.at(892.2, -2273.1, 2.7), D = p.draw, st = 0xb3aea6, lt = 0xbeb9b1; for (const [r, y0, y1] of [[4.5, -0.4, 0.62], [3.75, 0.62, 1.2]]) { D.cyl(0, 0, y0, y1 - 0.14, r, r - 0.12, 40, st, CUT, false); D.cyl(0, 0, y1 - 0.14, y1, r, r, 40, lt, CUT); p.post(0, 0, r, y0, y1); p.floors.poly(Array.from({ length: 20 }, (_, i) => { const v = p.world(Math.cos((i / 10) * PI) * r, 0, Math.sin((i / 10) * PI) * r); return [v[0], v[2]] as [number, number]; }), p.y + y1); }
  taper2(p, 1.2, 1.55, [2.45, 1.45], [2.45, 1.45], lt); D.box(0, 1.56, 0, 4.9, 0.02, 2.9, lt, CUT); taper2(p, 1.57, 1.8, [2.35, 1.35], [2.02, 1.05], st); taper2(p, 1.8, 2.05, [2.02, 1.05], [1.88, 0.92], st); taper2(p, 2.05, 3.1, [1.88, 0.92], [1.84, 0.88], st); D.box(0, 3.08, 0, 3.68, 0.06, 1.76, lt, CUT); p.post(-0.6, 0, 0.8, 3, 6.4); p.post(0.7, 0, 0.8, 3, 6.4);
  for (const a of [0, PI]) p.board(1.9, 0.36, words('SHERIDAN', '#4f6a5e'), 0, 2.62, a ? -0.93 : 0.93, { a: a ? PI / 2 : -PI / 2, px: 130, cut: true, lean: 0.04 });
  k.slow('sheridan', p, function* (p) {
    const D = p.draw, s0 = 1.45, T = tint([0x2f4f46, 0x7aa593], 4.4), c = clay(0.052, 0.07), q = (x: number, y: number, z: number): V => [x * s0, y * s0, z * s0], R = (v: number) => v * s0; p.frame(0, 3.1, 0);
    // The rock, highest under the forefoot.
    for (const [x, y, z, a, h, w, n] of [[-0.6, 0.02, 0, 0.75, 0.2, 0.5, 3], [0.25, 0.08, 0.05, 0.7, 0.34, 0.5, 5], [0.85, 0.0, 0, 0.45, 0.2, 0.42, 8], [-1.0, 0.0, 0.1, 0.35, 0.14, 0.4, 11]]) c.stone(q(x, y, z), [R(a), R(h), R(w)], n, 11, 0.06);
    // The horse: haunches under it, chest up, neck nearly upright, nose to the sky.
    c.egg(q(-0.62, 1.1, 0), [R(0.34), R(0.31), R(0.27)]); c.egg(q(-0.12, 1.22, 0), [R(0.56), R(0.27), R(0.26)], { f: [1, 0.26, 0] }); c.egg(q(0.36, 1.38, 0), [R(0.29), R(0.33), R(0.25)]); c.limb([q(0.42, 1.5, 0), q(0.56, 1.9, 0), q(0.6, 2.26, 0)], [R(0.22), R(0.145), R(0.11)]); c.limb([q(0.32, 1.66, 0), q(0.45, 2.0, 0), q(0.52, 2.34, 0)], [R(0.08), R(0.07), R(0.055)]);
    c.limb([q(0.6, 2.32, 0), q(0.76, 2.42, 0), q(0.98, 2.52, 0)], [R(0.1), R(0.085), R(0.056)], 0.04); c.limb([q(0.68, 2.28, 0), q(0.9, 2.3, 0)], [R(0.055), R(0.036)], 0.02); for (const z of [1, -1]) c.limb([q(0.52, 2.36, z * 0.05), q(0.4, 2.42, z * 0.07)], [R(0.036), R(0.012)], 0.02);
    c.limb([q(0.42, 1.22, 0.14), q(0.42, 0.84, 0.14), q(0.4, 0.5, 0.13), q(0.4, 0.36, 0.13), q(0.46, 0.32, 0.13)], [R(0.13), R(0.066), R(0.045), R(0.05), R(0.058)], 0.035); c.limb([q(0.46, 1.26, -0.14), q(0.88, 1.36, -0.16), q(0.92, 1.0, -0.16), q(0.76, 0.9, -0.16)], [R(0.13), R(0.07), R(0.046), R(0.056)], 0.035);
    for (const [z, d] of [[1, 0], [-1, 0.16]]) c.limb([q(-0.66, 1.0, z * 0.17), q(-0.46 + d, 0.72, z * 0.19), q(-0.74 + d, 0.44, z * 0.18), q(-0.58 + d, 0.18, z * 0.18), q(-0.5 + d, 0.14, z * 0.18)], [R(0.2), R(0.09), R(0.052), R(0.05), R(0.058)], 0.035); c.limb([q(-0.9, 1.24, 0), q(-1.1, 1.3, 0.02), q(-1.26, 1.16, 0.04), q(-1.24, 0.96, 0.05)], [R(0.07), R(0.11), R(0.12), R(0.06)]);
    yield* c.skin(D, 0, 0, T);
    // The rider looks down over his right shoulder.
    const K = 1.4, r = clay(0.042, 0.042), Q = scale(K), j = body(r, K, { bulk: 1.06, hips: [-0.12, 1.62, 0], chest: [-0.17, 2.1, 0.02], twist: -0.75, look: [-1.15, 0.3], rf: [0.16, 0.92, 0.36], lf: [0.16, 0.92, -0.36], rk: [1, 0.5, 0.8], lk: [1, 0.5, -0.8], rh: [-0.6, 1.84, 0.42], re: [-0.2, -1, 0.3], lh: [0.2, 1.86, -0.05], le: [-0.4, 0, -1] }); coat(r, K, j, { hem: 1.48, open: 0.8, cuff: true }); legs(r, K, j, true); r.bar(Q(-0.62, 1.83, 0.43), Q(-0.72, 1.76, 0.46), 0.1, 0.07);
    r.cloth([[Q(0.12, 1.54, 0.2), Q(-0.4, 1.54, 0.2)], [Q(0.08, 1.26, 0.29), Q(-0.42, 1.22, 0.29)]], 0.08, 0.02); r.cloth([[Q(0.12, 1.54, -0.2), Q(-0.4, 1.54, -0.2)], [Q(0.08, 1.26, -0.29), Q(-0.42, 1.22, -0.29)]], 0.08, 0.02);
    yield* r.skin(D, 0, 0, T); yield* face(D, K, j, 0x6b9786, 0, (f, a, e, o) => { mane(-0.06)(f, a, e, o); for (const z of [1, -1]) f.bar(a(0.088, -0.044, z * 0.004), a(0.07, -0.06, z * 0.034), 0.014 * e, 0.009 * e, 0.004 * e); }, { cell: CELL }); for (const z of [1, -1]) D.beam(q(0.92, 2.42, z * 0.05), Q(0.2, 1.86, z * 0.03 - 0.03), 0.02, 0x4c7365, G);
  });
}
function taper2(p: Place, y0: number, y1: number, a: [number, number], b: [number, number], color: number) { const D = p.draw; for (const s of [1, -1]) { D.quad([-a[0] * s, y0, a[1] * s], [a[0] * s, y0, a[1] * s], [b[0] * s, y1, b[1] * s], [-b[0] * s, y1, b[1] * s], color, CUT); D.quad([a[0] * s, y0, a[1] * s], [a[0] * s, y0, -a[1] * s], [b[0] * s, y1, -b[1] * s], [b[0] * s, y1, b[1] * s], color, CUT); } p.block([[-a[0], -a[1]], [a[0], -a[1]], [a[0], a[1]], [-a[0], a[1]]], y0, y1); }

/** Charitas, 1922 by Ida McClelland Stout, eight feet tall: a woman with a small child on her shoulder and a baby asleep in the crook of her arm. It was made for the sanitarium that is a theater now. Stands on its old base; the base is guessed. */
function charitas(k: Kit) {
  const p = k.at(1644.2, -733, 2.2), D = p.draw, st = 0xc2b8a6, b = foot(p, 1.5), K = 1.4; D.cyl(0, 0, b - 0.2, 0.22, 1.7, 1.66, 24, 0xb3aa9a, CUT); D.cyl(0, 0, 0.22, 0.4, 1.1, 0.98, 24, st, CUT); D.cyl(0, 0, 0.4, 1.0, 0.86, 0.82, 24, st, CUT); D.cyl(0, 0, 1.0, 1.12, 0.94, 0.94, 24, 0xcdc3b1, CUT); p.post(0, 0, 0.95, b, 1.1); p.post(0, 0, 0.45, 1.1, 3.6); p.board(0.56, 0.13, words('CHARITAS', '#5f564a'), 0.885, 0.72, 0, { px: 170, cut: true });
  k.slow('charitas', p, function* (p) {
    const D = p.draw, Q = scale(K); p.frame(0, 1.12, 0); const c = clay(0.036, 0.04), j = body(c, K, { woman: true, hips: [0, 0.98, 0], chest: [-0.01, 1.46, 0], look: [-0.25, 0.12], rf: [0.05, 0, 0.09], lf: [-0.03, 0, -0.09], rh: [0.12, 1.62, 0.3], re: [0.2, -0.6, 1], lh: [0.2, 1.16, -0.02], le: [-0.2, -0.6, -1] });
    const rows: V[][] = []; for (const [y, r] of [[1.36, 0.14], [1.08, 0.15], [0.78, 0.2], [0.4, 0.22], [0.03, 0.27]]) rows.push(Array.from({ length: 21 }, (_, i) => { const a = (PI * 2 * i) / 20, f = 1 + 0.09 * Math.cos(i * 2.5) * (1.4 - y); return Q(Math.cos(a) * r * f, y, Math.sin(a) * r * f); })); c.cloth(rows, 0.07, 0.02);
    // The child on the right shoulder, the baby in the left arm.
    c.egg(Q(0.0, 1.74, 0.24), [0.13, 0.19, 0.13]); c.egg(Q(0.03, 1.98, 0.2), [0.115, 0.13, 0.11]); for (const s of [0.17, 0.3]) c.limb([Q(0.03, 1.64, s), Q(0.17, 1.6, s), Q(0.19, 1.42, s)], [0.07, 0.06, 0.045]); c.limb([Q(0.02, 1.84, 0.14), Q(0.06, 1.8, 0.05)], [0.05, 0.04]); c.egg(Q(0.16, 1.24, -0.12), [0.13, 0.12, 0.27]); c.egg(Q(0.15, 1.31, -0.29), [0.1, 0.1, 0.1]);
    yield* c.skin(D, 0, 0, tint(GREEN, 2.7)); yield* face(D, K, j, blend(...GREEN, 0.8), 0, curls(26, 0.024), { woman: true, cell: CELL });
  });
}

/** Small notice on a post, at a point of `p`, turned by `a`. */
function notice(k: Kit, p: Place, x: number, z: number, a: number, name: string, line: string, ink: string) {
  const [X, , Z] = p.world(x, 0, z), q = k.at(X, Z, p.a + a), D = q.draw; D.box(0, 0.45, 0, 0.06, 1.1, 0.06, 0x2c3236); D.box(0.02, 1.08, 0, 0.04, 0.36, 0.54, 0x2c3236); q.post(0, 0, 0.08, 0, 1.2);
  q.board(0.5, 0.32, (c, W, H) => { box(c, 0, 0, W, H, '#f1ead9'); write(c, name, W / 2, H * 0.36, W * 0.88, H * 0.24, ink, { weight: 700 }); write(c, line, W / 2, H * 0.7, W * 0.7, H * 0.16, '#3a3a36'); }, 0.045, 1.08, 0, { px: 220 });
}
/** Tierra Nuestra, a guest of the Park District beside A Signal of Peace since April 2026, for two years: a young man stands on the back of his horse, a boom box on his arm, and looks at the older
 *  rider. Cast metal with a patina like that of the old bronze; benches of city trees with the stripes of a serape. After descriptions, no photo was open to us: his clothes, the
 *  low base and where the benches stand are guessed. */
function tierra(k: Kit) {
  const p = k.at(1531.6, -1469.4, -0.36), D = p.draw, base = foot(p, 1.5), wood = 0x8d6a48, lt = 0xa9825a; D.box(0, (base + 0.34) / 2, 0, 2.5, 0.34 - base, 1.15, 0x6c6a63, CUT, 'b'); D.box(0, 0.36, 0, 2.36, 0.05, 1.02, 0x4a524f, 0, 'b'); p.block([[-1.25, -0.58], [1.25, -0.58], [1.25, 0.58], [-1.25, 0.58]], base, 0.38); p.post(0, 0, 0.5, 0.3, 3.6);
  k.slow('tierra', p, function* (p) {
    const D = p.draw, T = tint([0x2a5a55, 0x7fbfae], 3.6); p.frame(0, 0.38, 0); const c = clay(0.03, 0.045); pony(c); yield* c.skin(D, 0, 0, T);
    // His feet are apart on the back of the horse, his knees soft. The box sits on his left shoulder, his left hand on its top.
    const K = 0.95, y = 1.375 / K, Q = scale(K), r = clay(0.02, 0.03), j = body(r, K, { hips: [-0.1, y + 0.9, 0], chest: [-0.07, y + 1.38, 0], look: [-0.12, 0.02], rf: [0.1, y, 0.12], lf: [-0.24, y, -0.12], rk: [1, 0, 0.5], lk: [1, 0, -0.5], rh: [0.12, y + 0.86, 0.33], re: [-1, -0.2, 0.6], lh: [-0.02, y + 1.68, -0.32], le: [0.9, -0.5, -0.7] });
    legs(r, K, j); coat(r, K, j, { hem: y + 0.7, skirt: false }); r.egg(Q(-0.09, y + 0.96, 0), [0.17 * K, 0.1 * K, 0.19 * K]); r.egg(Q(-0.17, y + 1.42, 0), [0.08 * K, 0.09 * K, 0.12 * K]); for (const [x, z] of [[0.1, 0.12], [-0.24, -0.12]]) r.bar(Q(x - 0.09, y + 0.05, z), Q(x + 0.16, y + 0.04, z), 0.058 * K, 0.05 * K);
    yield* r.skin(D, 0, 0, T); yield* face(D, K, j, 0x6fae9f, 0, mane(0.2), { cell: CELL });
    const [bx, by, bz] = Q(-0.23, y + 1.53, -0.3); D.box(bx, by, bz, 0.56, 0.27, 0.17, 0x3d7268, G); D.box(bx, by + 0.17, bz, 0.42, 0.03, 0.04, 0x5b9a8b, G); for (const s of [1, -1]) { D.box(bx + s * 0.19, by + 0.15, bz, 0.03, 0.05, 0.04, 0x5b9a8b); for (const z of [1, -1]) { p.frame(bx + s * 0.17, 0.38 + by, bz + z * 0.09, z > 0 ? -PI / 2 : PI / 2); D.disc(0, -0.02, 0, 0.1, 14, 0x7fbfae); D.disc(0.004, -0.02, 0, 0.065, 12, 0x274f4a); D.disc(0.008, -0.02, 0, 0.028, 10, 0x8fcfbe); } p.frame(0, 0.38, 0); } for (const z of [1, -1]) D.box(bx, by + 0.02, bz + z * 0.088, 0.13, 0.1, 0.01, 0x274f4a);
  });
  // Benches: a squared trunk on two feet, stripes across its top.
  for (const [x, z, a] of [[1.6, 3.1, PI * 0.36], [-1.9, 3.1, PI * 0.64], [-3.5, 0.2, 0]] as const) {
    const y = p.under(x, z); p.frame(x, y, z, a); D.box(0, 0.25, 0, 0.5, 0.36, 2, wood, M.PLANKS); for (const e of [-0.7, 0.7]) D.box(0, 0.02, e, 0.4, 0.2, 0.2, 0x4a4e4f); D.box(0, 0.445, 0, 0.46, 0.03, 1.96, lt); ['#b3312c', '#e0a033', '#2f7d86', '#e9dfc8', '#7a2a5a', '#e9dfc8', '#2f7d86', '#e0a033', '#b3312c'].forEach((h, i) => D.box(0, 0.463, -0.8 + i * 0.2, 0.44, 0.008, i % 2 ? 0.1 : 0.15, parseInt(h.slice(1), 16)));
    p.bump(-0.25, 0.25, -1, 1, -0.2, 0.46); p.seat(1.9, 0.47); p.frame();
  }
  notice(k, p, 2.5, 1.2, -PI * 0.3, 'TIERRA NUESTRA', 'OUR LAND, 2026', '#7a2a2a');
}

/** We Still Here, at the foot of Sheridan since April 2026, for two years: two tall horns of a bison, a curtain of ceramic bones and beads hung between them, plants of the prairie, small skulls of clay.
 *  After descriptions, no photo was open to us: size, side and order of things are guessed. */
function still(k: Kit) {
  const p = k.at(889.3, -2266.9, 2.7 + PI / 2), D = p.draw, bone = 0xece4d2, y0 = Math.min(p.under(0, -1.5), p.under(0, 1.5)), arc = (s: number, t: number): V => [0, y0 + 0.1 + 2.75 * Math.sin(t * 1.5), s * (0.62 + 1.15 * Math.sin(t * PI * 0.86) - 0.12 * t)];
  for (const s of [1, -1]) { const P = Array.from({ length: 9 }, (_, i) => arc(s, i / 8)); D.tube(P, [0.24, 0.225, 0.2, 0.175, 0.15, 0.12, 0.09, 0.06, 0.02], 10, 0x6a5a49, CUT); D.tube(P.slice(5), [0.123, 0.093, 0.063, 0.021], 10, 0x2f2922, CUT); D.cyl(0, P[0][2], y0 - 0.2, y0 + 0.24, 0.36, 0.27, 10, 0x8a7a63, M.ROCK); p.post(0, P[2][2], 0.24, y0, y0 + 2.4); }
  // The curtain hangs from a bar between the horns: strings of bones and beads, longest at the sides.
  const h = y0 + 2.2, w = 1.66; D.beam([0, h, -w], [0, h, w], 0.045, 0x4a4138);
  for (let i = 0; i < 15; i++) { const z = -w * 0.8 + (i / 14) * w * 1.6, n = 5 + Math.round(Math.abs(i - 7) * 0.4), l = 0.2; D.beam([0, h, z], [0, h - n * (l + 0.045), z], 0.008, 0x6d6252); for (let q = 0; q < n; q++) { const y = h - 0.05 - q * (l + 0.045); D.cyl(0, z, y - l, y, 0.024, 0.017, 6, (i + q) % 5 ? bone : 0xd9c7a4); if ((i + q) % 3 === 0) D.ball(0, y + 0.02, z, 0.026, 0.02, 0.026, 6, (i + q) % 2 ? 0x2f7d86 : 0xa63a2c); } }
  // Skulls of clay, no longer than a hand, on flat stones before it.
  for (const [x, z, a] of [[0.75, -1.1, 0.3], [0.95, -0.35, -0.2], [0.9, 0.45, 0.15], [0.7, 1.15, -0.4]]) { const y = p.under(x, z); p.frame(x, y, z, a); D.cyl(0, 0, -0.1, 0.09, 0.27, 0.24, 9, 0xa39a8a, M.ROCK); D.tube([[-0.09, 0.2, 0], [0.02, 0.19, 0], [0.16, 0.13, 0]], [[0.085, 0.07], [0.075, 0.06], [0.04, 0.03]], 7, bone); for (const s of [1, -1]) { D.tube([[-0.07, 0.21, s * 0.07], [-0.08, 0.23, s * 0.16], [-0.06, 0.3, s * 0.18]], [0.022, 0.016, 0.005], 5, 0xcdbf9f); D.ball(0, 0.2, s * 0.058, 0.02, 0.018, 0.012, 5, 0x3a332c); } p.frame(); }
  for (const fine of [true, false]) { const P = new Meadow(k.x, k.y, k.z, 41, !fine); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = -0.75 + ((i * 7) % 13) * 0.09, z = s * (0.35 + ((i * 5) % 26) * 0.09), [X, , Z] = p.world(x - (Math.abs(z) < 1.5 ? 0.35 : 0), 0, z), Y = k.ground(X, Z); if (i % 5 === 0) P.bloom(X, Y, Z, i % 3, 1); else P.grass(X, Y, Z, 0.75 + (i % 4) * 0.1); } k.patch(P.mesh(), fine ? 0 : 35, fine ? 35 : 120); }
  notice(k, p, 1.3, -2.3, 0.25, 'WE STILL HERE', 'UNTIL MARCH 2028', '#3d3024');
}

export function statues(g: Game) {
  const all: [string, number, number, number, (k: Kit) => void][] = [['altgeld', 1034, -1355, 6.5, altgeld], ['schiller', 1228.6, -223.4, 5, schiller], ['shakespeare', 1143.6, -424.8, 4, shakespeare], ['franklin', 1568.3, 688.2, 7, franklin], ['lasalle', 1431.2, 735.9, 4, laSalle], ['garibaldi', 1555.4, 422.8, 5, garibaldi], ['gvblack', 1851.4, 955.2, 4.5, black], ['dreamlady', 1482.2, -127.3, 4, field], ['andersen', 1272.2, 44.1, 4, andersen], ['swedenborg', 1519.1, -1274.2, 3, swedenborg], ['sheridan', 892.2, -2273.1, 8, sheridan], ['charitas', 1644.2, -733, 3, charitas], ['tierra', 1531.6, -1469.4, 4.5, tierra], ['still', 889.3, -2266.9, 2.6, still]];
  for (const [id, x, z, r, f] of all) { clear(g, x, z, r); group(g, `lp-${id}`, x, z, 170, f); }
}
