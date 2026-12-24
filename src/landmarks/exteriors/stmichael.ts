import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { corbels, fill, lancet, lantern, planks, Q, quoins, ring } from './arches';
import { clocks, dial } from './clock';
import { person } from './figures';
import type { Place } from './kit';
import { bar, pitched, stage } from './roofs';

const B = M.BRICK, CUT = M.CONCRETE, ROOF = M.SHINGLE, brick = 0x9c6250, st = 0xddd6c6, dim = 0xb9b1a0, slate = 0x59636b, spire = 0x4c5857, wood = 0xb06a32, pane = 0x66746a, blind = 0x764a3e, lead = 0x434d4e;
/** Middle of the tower, in the frame of the front door. */
const X = -5.5, Z = 18.2;

/** Gable on a wall that faces +x: a brick field with a coping of white stone, and a foot under each end of it. */
function gable(D: Shape, x: number, z: number, half: number, y0: number, y1: number, deep: number, o: { roof?: number; t?: number } = {}) {
  const { roof = slate, t = 0.42 } = o;
  pitched(D, [x, z], [x - deep, z], half, y0, y1, roof, ROOF, { wall: brick, wallCode: B });
  for (const s of [1, -1]) { bar(D, [x + 0.12, y0 - 0.1, z + s * (half + 0.1)], [x + 0.12, y1 + 0.16, z], t, st, CUT); D.box(x + 0.12, y0 - 0.15, z + s * half, t + 0.1, 0.4, 0.6, st, CUT); }
}
/** Broad stone cross on a block, as they stand on every gable of the front. It faces +x. */
function stout(D: Shape, x: number, z: number, y: number, h: number) { const t = h * 0.2; D.box(x, y + h * 0.07, z, t * 1.9, h * 0.14, t * 2.4, st, CUT); D.box(x, y + h * 0.52, z, t, h * 0.92, t * 1.05, st, CUT, 'b'); D.box(x, y + h * 0.66, z, t, t * 1.05, h * 0.68, st, CUT); }
/** Little arches climbing under the coping of a gable: a white block under each, a dark hollow between them. */
function climb(D: Shape, x: number, z: number, half: number, y0: number, y1: number, n: number, drop = 0.75) { const pitch = (y1 - y0) / half; for (const s of [1, -1]) for (let i = 0; i < n; i++) { const v = (half * (i + 0.6)) / n, y = y1 - pitch * v - drop; D.box(x + 0.09, y, z + s * v, 0.18, 0.2, 0.2, st, CUT, 'k'); fill(D, x + 0.02, y - 0.12, z + s * (v - half / n / 2), (half / n) * 0.3, 0.2, 0x4d322b, 0, 5); } }
/** Small house of white stone on top of a pier, with a flower for a cross. */
function cap(D: Shape, x: number, y: number, z: number, w: number, d: number, h: number, turn = 0) { D.box(x, y + 0.13, z, d + 0.22, 0.26, w + 0.22, st, CUT); if (turn) pitched(D, [x, z + w / 2], [x, z - w / 2], d / 2 + 0.06, y + 0.26, y + h, st, CUT); else pitched(D, [x + d / 2, z], [x - d / 2, z], w / 2 + 0.06, y + 0.26, y + h, st, CUT); fill(D, x + d / 2 + 0.015, y + 0.42, z, w * 0.13, h * 0.22, dim, CUT, 6); }
/** Carved leaves on a band of stone round an arch, from the inner radius to the outer one, painted. */
const carved = (r0: number, r1: number, foot: number, n: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.clearRect(0, 0, W, H); const u = W / (r1 * 2), R = ((r0 + r1) / 2) * u, t = (r1 - r0) * u, cx = W / 2, cy = r1 * u, leaf = (x: number, y: number, a: number, f: number) => { c.save(); c.translate(x, y); c.rotate(a); for (const [k, q] of [['#8f877a', 0.06], ['#f3eee2', 0]] as [string, number][]) { c.fillStyle = k; for (const e of [-0.7, 0, 0.7]) { c.save(); c.translate(t * q, t * q); c.rotate(e * f); c.beginPath(); c.ellipse(0, -t * 0.2, t * 0.09, t * 0.24, 0, 0, 7); c.fill(); c.restore(); } } c.restore(); };
  c.lineWidth = Math.max(1.5, t * 0.07); c.strokeStyle = '#968e80'; for (const r of [r0 * u + t * 0.06, r1 * u - t * 0.06]) { c.beginPath(); c.arc(cx, cy, r, Math.PI, 0); c.stroke(); }
  for (let i = 0; i < n; i++) { const a = Math.PI * (1 + (i + 0.5) / n); leaf(cx + Math.cos(a) * R, cy + Math.sin(a) * R, a + Q, i % 2 ? 1 : -1); c.strokeStyle = '#968e80'; c.beginPath(); c.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, t * 0.36, a + 0.6, a + 3.6); c.stroke(); }
  for (const e of [-1, 1]) for (let i = 0; i < Math.round((foot * u) / (t * 0.95)); i++) leaf(cx + e * R, cy + t * 0.6 + i * t * 0.95, i % 2 ? 0.4 : -0.4, 1);
};
const wreath = (p: Place, x: number, y: number, z: number, r0: number, r1: number, foot: number, n: number, key: string, px = 72) => p.board(r1 * 2, r1 + foot, carved(r0, r1, foot, n), x, y + (r1 + foot) / 2, z, { cut: true, key, px });

/** The top storey of the tower is a square with its corners cut off: half its side, how much is cut, the eaves, and the tips of its four gables. */
const H4 = 4.25, CUTOFF = 1.15, EAVES = 46, TIP = 49.4;
/** The tower from the first stage up, seen from all over the neighbourhood. 88 m to the top of the cross. */
export function michaelTower(S: Shape) {
  S.box(X, 20.5, Z, 9.2, 25, 9.2, brick, B, 'tb'); S.box(X, 33.2, Z, 9.7, 0.5, 9.7, st, CUT); S.box(X, 33.58, Z, 9.95, 0.26, 9.95, 0xe9e3d5, CUT);
  for (const i of [1, -1]) for (const j of [1, -1]) { const x = X + i * 4.05, z = Z + j * 4.05; S.box(x, 34.6, z, 1.5, 1.8, 1.5, brick, B, 'b'); S.box(x, 35.55, z, 1.75, 0.24, 1.75, st, CUT); stage(S, x, z, 35.6, 36.6, 0.72, 0.62, 8, st, CUT, { turn: Math.PI / 8 }); stage(S, x, z, 36.6, 37.7, 0.78, 0.06, 8, st, CUT, { turn: Math.PI / 8 }); S.ball(x, 37.75, z, 0.13, 0.17, 0.13, 6, st, CUT); }
  const e = H4 - CUTOFF;
  for (const t of [0, 1, 2, 3]) {
    const c = Math.cos(t * Q), s = Math.sin(t * Q), P = (u: number, v: number, y: number) => [X + c * u - s * v, y, Z + s * u + c * v];
    S.quad(P(H4, e, 33.6), P(H4, -e, 33.6), P(H4, -e, EAVES), P(H4, e, EAVES), brick, B); S.quad(P(H4, e, EAVES), P(H4, -e, EAVES), P(H4, 0, TIP), P(H4, 0, TIP), brick, B); S.quad(P(H4, -e, 33.6), P(e, -H4, 33.6), P(e, -H4, EAVES), P(H4, -e, EAVES), brick, B);
    // Dark metal along the edges, and the roofs that run from the gables into the spire.
    for (const k of [1, -1]) { bar(S, P(H4 + 0.1, k * (e + 0.06), EAVES + 0.02), P(H4 + 0.1, 0, TIP + 0.14), 0.4, lead); S.quad(P(H4 + 0.1, k * e, EAVES + 0.1), P(H4 + 0.1, 0, TIP + 0.2), P(0.5, 0, TIP + 0.2), P(0.5, k * e, EAVES + 0.1), spire, ROOF, true); }
    bar(S, P(H4 + 0.1, -e, EAVES + 0.02), P(e, -H4 - 0.1, EAVES + 0.02), 0.4, lead); S.quad(P(H4 + 0.1, -e, EAVES + 0.14), P(e, -H4 - 0.1, EAVES + 0.14), P(0, -0.5, EAVES + 1.8), P(0.5, 0, EAVES + 1.8), spire, ROOF, true);
    // Small windows with their own roofs at the foot of the spire.
    { const u = 2.75, h = 50.6; for (const k of [1, -1]) S.quad(P(u + 0.5, k * 0.62, h), P(u + 0.5, 0, h + 1.5), P(u - 1.1, 0, h + 1.5), P(u - 1.1, k * 0.62, h), lead, 0, true); S.quad(P(u + 0.42, 0.55, h - 0.9), P(u + 0.42, -0.55, h - 0.9), P(u + 0.42, -0.55, h), P(u + 0.42, 0.55, h), 0x2b3030); S.quad(P(u + 0.42, 0.55, h), P(u + 0.42, -0.55, h), P(u + 0.42, 0, h + 1.3), P(u + 0.42, 0, h + 1.3), 0x2b3030); for (const k of [1, -1]) S.quad(P(u + 0.42, k * 0.55, h - 0.9), P(u - 1, k * 0.55, h - 0.9), P(u - 1, k * 0.55, h), P(u + 0.42, k * 0.55, h), spire, ROOF, true); }
  }
  stage(S, X, Z, 46.2, 53.5, 4.3, 3.05, 8, spire, ROOF, { turn: Math.PI / 8 }); stage(S, X, Z, 53.5, 80.6, 3.05, 0.42, 8, spire, ROOF, { turn: Math.PI / 8 });
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * (Math.PI / 4); S.beam([X + Math.cos(a) * 3.07, 53.5, Z + Math.sin(a) * 3.07], [X + Math.cos(a) * 0.44, 80.6, Z + Math.sin(a) * 0.44], 0.16, 0x66716f); }
  // The cross stands on a dark collar with eight sides.
  stage(S, X, Z, 80.4, 81.0, 0.5, 0.95, 8, lead, 0, { turn: Math.PI / 8 }); stage(S, X, Z, 81.0, 81.7, 0.95, 0.95, 8, lead, 0, { turn: Math.PI / 8 }); stage(S, X, Z, 81.7, 82.4, 1.05, 0.4, 8, lead, 0, { turn: Math.PI / 8, cap: true });
  S.box(X, 85.1, Z, 0.5, 5.8, 0.5, 0xb8954a, M.GLOSS, 'b'); S.box(X, 85.9, Z, 0.5, 0.5, 3.7, 0xb8954a, M.GLOSS);
}

/** The front of the nave and the lower parts of the tower: round arches in white stone, one inside the other, on dark brick. */
export function michaelFront(p: Place) {
  const D = p.draw, W = 0.9; // the front wall stands up free of the roof behind it
  p.box(W / 2 - 0.05, 10, 0, W + 0.1, 21.4, 26.6, brick, B, 'b');
  D.box(W / 2 - 0.05, 21.4, 0, W + 0.1, 2.2, 10.2, brick, B, 'b');
  gable(D, W, 0, 4.9, 22.4, 27.9, 1.3); stout(D, W - 0.2, 0, 27.95, 1.9); climb(D, W, 0, 4.6, 22.6, 27.7, 7);
  for (const z of [9.1, -9.1]) { gable(D, W, z, 2.5, 20.6, 23.6, 1.3, { t: 0.36 }); climb(D, W, z, 2.3, 20.75, 23.5, 4, 0.62); }
  for (const [z, h] of [[12.45, 21.6], [5.75, 23.4], [-5.75, 23.4], [-12.45, 21.6]]) {
    D.box(W + 0.15, h / 2, z, 0.9, h, 1.7, brick, B, 'kb'); for (const y of [7.9, 16.9]) D.box(W + 0.18, y, z, 1.08, 0.3, 1.86, st, CUT, 'k');
    D.box(W - 0.05, h + 0.12, z, 1.7, 0.3, 1.95, st, CUT); cap(D, W - 0.05, h + 0.85, z, 1.7, 1.5, 1.75); D.box(W - 0.05, h + 0.56, z, 1.4, 0.62, 1.6, brick, B, 'tb'); for (const e of [0.42, 0, -0.42]) fill(D, W + 0.665, h + 0.34, z + e, 0.12, 0.26, blind, 0, 5); stout(D, W + 0.45, z, h + 2.5, 0.75);
    // Hollow panels in the brick, white stones at their springing.
    for (const [y, l] of [[h - 3.4, 2.0], [12.4, 2.6]] as const) { fill(D, W + 0.62, y, z, 0.34, l, blind, B, 8); for (const s of [1, -1]) D.box(W + 0.66, y + l + 0.2, z + s * 0.42, 0.1, 0.18, 0.2, st, CUT, 'k'); D.box(W + 0.66, y - 0.06, z, 0.14, 0.12, 0.95, st, CUT, 'k'); }
    for (const y of [h - 0.55]) for (const e of [0.5, 0, -0.5]) D.box(W + 0.68, y, z + e, 0.16, 0.3, 0.2, st, CUT, 'k');
  }
  // White courses, with teeth of brick under them.
  for (const [a, b] of [[-11.6, -6.6], [6.6, 11.6]]) { corbels(D, W, 16.4, a, b, brick, B, { course: st, h: 0.6 }); }
  corbels(D, W, 17.55, -4.9, 4.9, brick, B, { course: st, h: 0.6 }); for (const s of [1, -1]) { D.box(W + 0.08, 11, s * 4.55, 0.3, 0.3, 0.75, st, CUT, 'k'); D.box(W + 0.08, 11, s * 6.85, 0.3, 0.3, 0.5, st, CUT, 'k'); D.box(W + 0.08, 11, s * 11.35, 0.3, 0.3, 0.5, st, CUT, 'k'); }

  // The great window: three lights and two little roses in a field of carved stone.
  const y = 8.2, foot = 5.1;
  fill(D, W + 0.04, y, 0, 3.35, foot, dim, CUT, 16); ring(D, W, y, 0, 3.55, 0.6, foot, 0.42, st, CUT, { n: 18 }); ring(D, W, y, 0, 3.05, 0.5, foot, 0.26, dim, CUT, { n: 18 }); ring(D, W, y, 0, 2.75, 0.3, foot, 0.16, st, CUT, { n: 18 });
  lancet(D, W + 0.05, y, 0, 1.9, 6.6, { code: M.GLOSS, glass: pane, trim: st, sill: false, band: 0.2 }); for (const s of [1, -1]) { lancet(D, W + 0.05, y, s * 1.85, 1.2, 4.7, { code: M.GLOSS, glass: pane, trim: st, sill: false, band: 0.16 }); }
  for (const s of [1, -1]) for (const [z, r] of [[1.13, 0.1], [2.95, 0.12], [3.45, 0.12]]) { D.cyl(W + 0.3, s * z, y, y + foot - 0.3, r, r, 8, st, CUT); D.box(W + 0.3, y + foot - 0.2, s * z, 0.36, 0.3, 0.36, st, CUT); }
  D.box(W + 0.25, y - 0.12, 0, 0.6, 0.28, 8.6, st, CUT, 'k'); wreath(p, W + 0.44, y, 0, 3.58, 4.1, foot, 30, 'mi-w1'); wreath(p, W + 0.28, y, 0, 3.08, 3.52, foot, 26, 'mi-w2'); for (const s of [1, -1]) rosette(D, W + 0.16, y + 5.85, s * 1.62, 0.56);
  for (const z of [9.1, -9.1]) { ring(D, W, 8.4, z, 1.6, 0.5, 4, 0.34, st, CUT, { n: 14, jambs: false }); lancet(D, W + 0.02, 8.4, z, 2.5, 5.25, { code: M.GLOSS, glass: pane, trim: dim, band: 0.34, d: 0.2, n: 12 }); wreath(p, W + 0.36, 8.4 + 4, z, 1.62, 2.06, 0, 16, 'mi-w3'); for (const s of [1, -1]) { D.cyl(W + 0.24, z + s * 1.72, 8.4, 12.2, 0.12, 0.12, 8, st, CUT); D.box(W + 0.24, 12.3, z + s * 1.75, 0.4, 0.3, 0.5, st, CUT); } }

  // Galleries of small blind arches under the gables. In the middle one the string course climbs in steps to the archangel.
  for (const c of [9.1, -9.1]) { for (const s of [1, -1]) { lancet(D, W, 18, c + s * 0.62, 0.8, 2.1, { code: M.GLOSS, glass: 0x3d4a48, trim: st, band: 0.12, bars: 0 }); D.cyl(W + 0.2, c + s * 1.55, 17.2, 20.2, 0.13, 0.13, 8, st, CUT); D.box(W + 0.2, 20.3, c + s * 1.55, 0.42, 0.3, 0.42, st, CUT); } D.cyl(W + 0.18, c, 18, 19.5, 0.1, 0.1, 8, st, CUT); }
  const hole = 0x45302a; for (const s of [1, -1]) { [[1.72, 20.75], [2.68, 20.05], [3.64, 19.35]].forEach(([z, v], i) => { fill(D, W + 0.03, v, s * z, 0.31, 1.45, hole, 0, 8); D.cyl(W + 0.22, s * (z + 0.48), v - 0.02, v + 1.15, 0.12, 0.12, 8, st, CUT); D.box(W + 0.22, v + 1.3, s * (z + 0.48), 0.38, 0.32, 0.4, st, CUT); D.box(W + 0.22, v - 0.12, s * (z + 0.24), 0.46, 0.24, 1.0, st, CUT); D.box(W + 0.22, v - 0.46, s * (z + 0.72), 0.46, 0.5, 0.24, st, CUT); if (!i) D.box(W + 0.22, v - 0.12, s * 1.15, 0.46, 0.24, 0.4, st, CUT); }); }
  fill(D, W + 0.03, 20.7, 0, 1.0, 2.75, hole); ring(D, W, 20.7, 0, 1.0, 0.16, 2.75, 0.1, brick, B, { n: 12 }); for (const a of [0.35, Q, Math.PI - 0.35]) D.box(W + 0.1, 23.45 + Math.sin(a) * 1.1, Math.cos(a) * 1.1, 0.2, 0.34, 0.34, st, CUT); stage(D, W + 0.42, 0, 19.75, 20.5, 0.22, 0.95, 8, st, CUT, { turn: Math.PI / 8 }); stage(D, W + 0.42, 0, 20.5, 20.78, 1.05, 1.05, 8, st, CUT, { turn: Math.PI / 8, cap: true });
  // The archangel: wings, a robe in the wind, a lance, and what is left of the dragon.
  const w = 0xefeadf; p.frame(W + 0.48, 20.78, 0); person(D, { k: 1.42, rh: [0.34, 1.86, 0.3], lh: [0.36, 1.02, -0.18], look: [0.1, 0.25], hips: [0.02, 0.98, 0.03], rf: [0.16, 0.12, 0.13], lf: [-0.04, 0.02, -0.13] }, { skin: w, cloth: w, code: CUT, hem: 0.42, flare: 1.35, bare: true, sleeve: 0, long: true });
  for (const s of [1, -1]) { D.tube([[-0.14, 2.05, s * 0.14], [-0.26, 2.72, s * 0.42], [-0.3, 2.45, s * 0.76], [-0.3, 1.6, s * 0.82], [-0.26, 0.85, s * 0.6]], [[0.05, 0.12], [0.06, 0.2], [0.06, 0.26], [0.05, 0.22], [0.03, 0.06]], 7, w, CUT); D.tube([[-0.1, 1.7, s * 0.1], [-0.05, 1.05, s * 0.36], [0.1, 0.45, s * 0.52]], [0.12, 0.13, 0.05], 6, 0xdad3c4, CUT); }
  D.beam([0.52, 2.95, 0.5], [0.55, 0.1, -0.35], 0.055, 0xc9b27a, M.GLOSS); D.tube([[0.4, 0.12, -0.75], [0.5, 0.22, -0.4], [0.42, 0.14, 0], [0.5, 0.2, 0.4], [0.38, 0.14, 0.75], [0.3, 0.32, 0.92]], [0.06, 0.15, 0.17, 0.15, 0.09, 0.03], 7, 0xcfc8b8, CUT); D.ball(0.5, 0.26, -0.8, 0.2, 0.12, 0.13, 7, 0xcfc8b8, CUT); p.frame();

  // The hall across the foot of it, with three doors under gables.
  const F = 2.75;
  p.box(F / 2, 2.9, 0, F, 6.8, 25.6, brick, B, 'kb'); D.box(F / 2 + 0.06, 0.35, 0, F + 0.1, 1.1, 25.8, st, CUT, 'kb'); D.box(F / 2, 6.42, 0, F + 0.24, 0.26, 25.9, st, CUT);
  const door = (z: number, r: number, spring: number, w: number, half: number, y0: number, y1: number) => {
    gable(D, F, z, half, y0, y1, F, { roof: 0x8c9187, t: 0.38 }); stout(D, F - 0.05, z, y1 + 0.1, z ? 1.5 : 1.95);
    // Teeth under the coping.
    for (const s of [1, -1]) for (let i = 1; i < 7; i++) { const f = i / 7; D.box(F + 0.1, y0 + (y1 - y0) * f - 0.42, z + s * half * (1 - f), 0.18, 0.34, 0.2, st, CUT, 'k'); }
    ring(D, F, 0, z, r + w * 3, w * 1.1, spring, 0.5, st, CUT, { n: 16 }); ring(D, F, 0, z, r + w * 2, w, spring, 0.38, dim, CUT, { n: 16 }); ring(D, F, 0, z, r + w, w, spring, 0.27, st, CUT, { n: 16 }); ring(D, F, 0, z, r, w, spring, 0.16, dim, CUT, { n: 16 });
    D.box(F + 0.27, spring + 0.02, z + r + w * 2.05, 0.56, 0.26, w * 4.5, st, CUT, 'k'); D.box(F + 0.27, spring + 0.02, z - r - w * 2.05, 0.56, 0.26, w * 4.5, st, CUT, 'k');
    for (const s of [1, -1]) { for (const [e, x] of [[1, 0.32], [2, 0.43], [3, 0.55]]) D.cyl(F + x, z + s * (r + w * e), 0.35, spring - 0.1, w * 0.24, w * 0.24, 7, 0xe9e4d8, CUT); quoins(D, F, 0.2, z + s * (r + w * 4.1), spring - 0.1, s as 1 | -1, st); }
    // Glass in the arch, amber panes over the leaves, and the doors.
    fill(D, F + 0.05, spring, z, r, 0, 0x5d6a60, M.GLASS, 12); for (const a of [0.52, 1.57, 2.62]) D.beam([F + 0.08, spring, z], [F + 0.08, spring + Math.sin(a) * r, z + Math.cos(a) * r], 0.07, dim); ring(D, F + 0.05, spring, z, r * 0.45, 0.07, 0, 0.05, dim, 0, { n: 8, jambs: false });
    const top = spring - 0.75; D.box(F + 0.1, spring - 0.36, z, 0.06, 0.62, r * 2, 0x4a4030, M.WINDOW, 'k'); for (let i = 0; i <= 6; i++) D.box(F + 0.14, spring - 0.36, z - r + (r * i) / 3, 0.03, 0.62, 0.05, 0x24282a, 0, 'k'); D.box(F + 0.12, top, z, 0.1, 0.12, r * 2, 0x24282a, 0, 'k');
    planks(D, F + 0.1, 0.3, z, r, top - 0.33, wood); wreath(p, F + 0.4, spring, z, r + w * 2.08, r + w * 2.92, 0, z ? 16 : 22, `mi-d${z ? 1 : 0}`); lantern(D, F + 0.3, spring + 0.35, z, 1.15);
    for (const [e, h] of [[1.7, 0.15], [1.25, 0.3]]) p.floor(F, z - r - w * 3.4, F + e, z + r + w * 3.4, h, 0xc3bcae, CUT, 0.3);
    p.block([[F, z - r - w * 4], [F + 0.55, z - r - w * 4], [F + 0.55, z - r - w], [F, z - r - w]], -0.4, spring); p.block([[F, z + r + w], [F + 0.55, z + r + w], [F + 0.55, z + r + w * 4], [F, z + r + w * 4]], -0.4, spring);
    // Handrails on the steps.
    for (const s of [1, -1]) { const v = z + s * (r + 0.35); D.tube([[F + 0.6, 1.25, v], [F + 1.3, 1.1, v], [F + 2.15, 0.85, v], [F + 2.2, 0.0, v]], [0.028, 0.028, 0.028, 0.028], 5, 0x24282a); D.beam([F + 0.62, 0.3, v], [F + 0.62, 1.25, v], 0.045, 0x24282a); }
  };
  door(0, 1.5, 3.75, 0.42, 5, 6.5, 11); for (const z of [9.1, -9.1]) door(z, 1.0, 3.35, 0.3, 3.5, 6, 9);
  D.disc(F + 0.13, 8.8, 0, 0.42, 12, st, CUT); for (const a of [Q, Q + 2.09, Q + 4.19]) D.disc(F + 0.15, 8.8 + Math.sin(a) * 0.18, Math.cos(a) * 0.18, 0.13, 8, 0x59372f);
  for (const s of [1, -1]) for (const z of [4.35, 5.45]) { D.cyl(F + 0.3, s * z, 3.9, 5.7, 0.11, 0.11, 7, st, CUT); D.box(F + 0.22, 5.85, s * z, 0.5, 0.36, 0.42, st, CUT, 'k'); D.box(F + 0.22, 3.75, s * z, 0.44, 0.34, 0.34, st, CUT, 'k'); }
}

/** Round window of eight petals in a wheel of stone, on a wall that faces +x. */
function rosette(D: Shape, x: number, y: number, z: number, r: number, c = st, glass = pane) {
  D.disc(x, y, z, r, 16, glass, M.GLASS); const o = (q: number, w: number) => D.tube(Array.from({ length: 17 }, (_, i) => [x + 0.04, y + Math.sin(i * Math.PI / 8) * q, z + Math.cos(i * Math.PI / 8) * q]), Array(17).fill(w), 4, c, CUT, false); o(r, r * 0.12); o(r * 0.26, r * 0.07);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; D.beam([x + 0.04, y + Math.sin(a) * r * 0.26, z + Math.cos(a) * r * 0.26], [x + 0.04, y + Math.sin(a) * r, z + Math.cos(a) * r], r * 0.09, c); }
}
/** What is too fine on the tower for the view from afar: openings, clocks, courses. */
export function michaelStages(p: Place): Parameters<typeof clocks>[1] {
  const D = p.draw, face: Parameters<typeof clocks>[1] = [], h = 4.6;
  for (let i = 0; i < 4; i++) {
    const a = i * Q, c = Math.cos(a), s = Math.sin(a);
    p.frame(X + c * h, 0, Z - s * h, a);
    // Piers up the corners: wide ones that end in a white cap beside the great window, narrow ones with two hollows above.
    for (const e of [1, -1]) {
      D.box(0.2, 10.9, e * 3.95, 0.5, 21.9, 1.5, brick, B, 'kb'); cap(D, 0.1, 21.8, e * 3.95, 1.5, 0.7, 2.0); D.box(0.12, 27.3, e * 4.05, 0.28, 11.4, 1.1, brick, B, 'kb');
      for (const [y, l] of [[2.2, 3.6], [8.2, 4.6], [15.6, 4.2]] as const) { fill(D, 0.46, y, e * 3.95, 0.3, l, blind, B, 7); for (const q of [1, -1]) D.box(0.49, y + l + 0.2, e * 3.95 + q * 0.38, 0.08, 0.16, 0.18, st, CUT, 'k'); }
      for (const q of [0.24, -0.24]) fill(D, 0.27, 24.6, e * 4.05 + q, 0.14, 5.4, blind, B, 6); for (const y of [6.0, 14.9]) D.box(0.22, y, e * 3.95, 0.6, 0.3, 1.62, st, CUT, 'k');
    }
    // A pair of tall lights in one round arch.
    ring(D, 0, 6.4, 0, 1.9, 0.3, 5, 0.24, brick, B, { n: 12, jambs: false }); fill(D, 0.03, 11.4, 0, 1.9, 0, st, CUT, 12); fill(D, 0.05, 11.95, 0, 0.5, 0, 0x8b4f41, B, 8); for (const z of [0.85, -0.85]) { lancet(D, 0.06, 6.4, z, 1.05, 5.6, { trim: brick, glass: 0x2c3434, band: 0.12 }); } D.cyl(0.2, 0, 6.4, 11.1, 0.14, 0.14, 8, brick, B); D.box(0.2, 11.25, 0, 0.42, 0.34, 0.5, st, CUT); for (const z of [1.95, -1.95]) D.box(0.12, 11.25, z, 0.3, 0.3, 0.6, st, CUT);
    corbels(D, 0, 14.6, -3.1, 3.1, st, CUT, { course: st, step: 0.62, h: 0.34, d: 0.16 }); for (const z of [0.95, -0.95]) { lancet(D, 0, 16.7, z, 0.95, 2.6, { trim: brick, glass: 0x20262a }); } D.cyl(0.16, 0, 16.7, 18.7, 0.14, 0.14, 8, brick, B); D.box(0.16, 18.8, 0, 0.34, 0.26, 0.42, st, CUT);
    // The great window: three lights under a wheel, and a hood of white stone on two shafts.
    corbels(D, 0, 21.2, -3.1, 3.1, st, CUT, { course: st, step: 0.62, h: 0.34, d: 0.16 }); ring(D, 0, 23.2, 0, 1.6, 0.5, 4.6, 0.36, st, CUT, { n: 16, jambs: false }); fill(D, 0.03, 23.2, 0, 1.6, 4.6, 0x2c3434, M.GLASS, 16); rosette(D, 0.06, 27.95, 0, 0.86, 0x6d6a60, 0x2c3434); for (const z of [0.53, -0.53]) D.cyl(0.1, z, 23.2, 26.6, 0.07, 0.07, 6, 0x6d6a60); for (const z of [1.06, 0, -1.06]) ring(D, 0.04, 26.45, z, 0.42, 0.1, 0, 0.1, 0x6d6a60, 0, { n: 8, jambs: false }); for (const y of [24.2, 25.2, 26.2]) D.box(0.07, y, 0, 0.04, 0.05, 3.1, 0x23292a, 0, 'k');
    for (const z of [1.85, -1.85]) { D.cyl(0.26, z, 23.2, 27.5, 0.17, 0.17, 9, st, CUT); D.box(0.24, 27.68, z, 0.5, 0.42, 0.62, st, CUT); D.box(0.2, 23.12, z, 0.44, 0.3, 0.5, st, CUT); } corbels(D, 0, 32.35, -3.4, 3.4, st, CUT, { step: 0.62, h: 0.36, d: 0.18 });
    // The top storey: louvers under a hood, the clock over them, teeth along the gable.
    const k = H4; p.frame(X + c * k, 0, Z - s * k, a);
    ring(D, 0, 36, 0, 1.55, 0.42, 3.7, 0.32, st, CUT, { n: 16 }); fill(D, 0.04, 36, 0, 1.55, 3.7, 0x2b3032, M.LOUVER, 14); for (const z of [0.52, -0.52]) D.cyl(0.1, z, 36, 40.6, 0.08, 0.08, 6, 0x5f665f); D.box(0.12, 35.7, 0, 0.3, 0.3, 4.4, st, CUT, 'k'); ring(D, 0, 43.4, 0, 1.75, 0.22, 0, 0.14, brick, B, { n: 14, jambs: false }); for (const q of [1, -1]) D.box(0.1, 43.3, q * 1.86, 0.2, 0.26, 0.26, st, CUT);
    climb(D, 0, 0, H4 - CUTOFF, EAVES, TIP, 6, 0.62);
    const m = (H4 * 2 - CUTOFF) / Math.SQRT2 / 1.0, d = Q / 2; p.frame(X + Math.cos(a + d) * m, 0, Z - Math.sin(a + d) * m, a + d); D.box(0.03, 41.6, 0, 0.06, 3.6, 0.7, blind, B, 'k'); for (const e of [0.45, 0, -0.45]) D.box(0.09, EAVES - 0.6, e, 0.18, 0.22, 0.2, st, CUT, 'k');
    p.frame();
    const x = X + c * (k + 0.1), z = Z - s * (k + 0.1); p.board(3.0, 3.0, dial(true, '#a9c4c1', '#1f3438'), x, 43.4, z, { a, key: 'dial', px: 110 });
    p.frame(X + c * (k + 0.12), 0, Z - s * (k + 0.12), a); D.tube(Array.from({ length: 25 }, (_, q) => [0, 43.4 + Math.sin((q * Math.PI) / 12) * 1.5, Math.cos((q * Math.PI) / 12) * 1.5]), Array(25).fill(0.09), 5, 0xf1ede2, 0, false); p.frame();
    const [wx, wy, wz] = p.world(x, 43.4, z); face.push({ x: wx, y: wy, z: wz, a: p.a + a, r: 1.45 });
  }
  return face;
}
export { brick };
