import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { corbels, fill, lancet, lantern, planks, Q, quoins, ring } from './arches';
import { clocks, dial } from './clock';
import { person } from './figures';
import type { Place } from './kit';
import { bar, cross, pitched, square, stage } from './roofs';

const B = M.BRICK, CUT = M.CONCRETE, ROOF = M.SHINGLE, brick = 0x9c6250, st = 0xddd6c6, dim = 0xb9b1a0, slate = 0x59636b, spire = 0x4c5857, wood = 0xb06a32, pane = 0x4c5a52;
/** Middle of the tower, in the frame of the front door. */
const X = -5.5, Z = 18.2;

/** Gable on a wall that faces +x: a brick field with a coping of white stone, and a foot under each end of it. */
function gable(D: Shape, x: number, z: number, half: number, y0: number, y1: number, deep: number, o: { roof?: number; t?: number } = {}) {
  const { roof = slate, t = 0.42 } = o;
  pitched(D, [x, z], [x - deep, z], half, y0, y1, roof, ROOF, { wall: brick, wallCode: B });
  for (const s of [1, -1]) { bar(D, [x + 0.12, y0 - 0.1, z + s * (half + 0.1)], [x + 0.12, y1 + 0.16, z], t, st, CUT); D.box(x + 0.12, y0 - 0.15, z + s * half, t + 0.1, 0.4, 0.6, st, CUT); }
}

/** The tower from the first stage up, seen from all over the neighbourhood. 88 m to the top of the cross. */
export function michaelTower(S: Shape) {
  S.box(X, 20.5, Z, 9.2, 25, 9.2, brick, B, 'tb'); S.box(X, 33.4, Z, 9.9, 0.7, 9.9, st, CUT); S.box(X, 40.2, Z, 8.5, 13, 8.5, brick, B, 'tb'); S.box(X, 46.9, Z, 9.2, 0.5, 9.2, st, CUT);
  for (const i of [1, -1]) for (const j of [1, -1]) { S.box(X + i * 4.15, 34.5, Z + j * 4.15, 1.3, 1.6, 1.3, brick, B, 'b'); square(S, X + i * 4.15, Z + j * 4.15, 35.3, 36.5, 0.78, 0.04, st, CUT); }
  // Four gables round the foot of the spire, which runs up out of them.
  for (const t of [0, 1, 2, 3]) {
    const c = Math.cos(t * Q), s = Math.sin(t * Q), f = 4.3, P = (u: number, v: number, y: number) => [X + c * u - s * v, y, Z + s * u + c * v];
    pitched(S, [X + c * f, Z + s * f], [X + c * 0.6, Z + s * 0.6], 4.1, 47.1, 52.6, spire, ROOF, { wall: brick, wallCode: B });
    for (const k of [1, -1]) bar(S, P(f + 0.08, k * 4.25, 47), P(f + 0.08, 0, 52.8), 0.42, st, CUT);
  }
  stage(S, X, Z, 47.4, 53.5, 5.1, 3.3, 8, spire, ROOF, { turn: Math.PI / 8 }); stage(S, X, Z, 53.5, 82, 3.3, 0.16, 8, spire, ROOF, { turn: Math.PI / 8 });
  S.ball(X, 82.1, Z, 0.5, 0.5, 0.5, 10, 0xc9a24a, M.GLOSS); cross(S, X, Z, 82.4, 5.6, 0xc9a24a, M.GLOSS, Q);
}

/** The front of the nave and the lower parts of the tower: round arches in white stone, one inside the other, on dark brick. */
export function michaelFront(p: Place) {
  const D = p.draw, W = 0.9; // the front wall stands up free of the roof behind it
  p.box(W / 2 - 0.05, 10, 0, W + 0.1, 21.4, 26.6, brick, B, 'b');
  D.box(W / 2 - 0.05, 21.4, 0, W + 0.1, 2.2, 10.2, brick, B, 'b');
  gable(D, W, 0, 4.9, 22.4, 27.9, 1.3); cross(D, W - 0.2, 0, 28, 1.9, st, CUT, Q);
  for (const z of [9.1, -9.1]) gable(D, W, z, 2.5, 20.6, 23.6, 1.3, { t: 0.36 });
  for (const [z, h] of [[12.45, 21.6], [5.75, 23.4], [-5.75, 23.4], [-12.45, 21.6]]) {
    D.box(W + 0.15, h / 2, z, 0.9, h, 1.7, brick, B, 'kb'); for (const y of [7.9, 16.9]) D.box(W + 0.18, y, z, 1.08, 0.3, 1.86, st, CUT, 'k');
    D.box(W - 0.05, h + 0.12, z, 1.7, 0.3, 1.95, st, CUT); pitched(D, [W + 0.75, z], [W - 0.85, z], 0.95, h + 0.27, h + 1.45, st, CUT); D.ball(W, h + 1.55, z, 0.16, 0.22, 0.16, 6, st, CUT);
    fill(D, W + 0.62, h - 3.1, z, 0.34, 1.7, 0x7d463a, B, 6);
  }
  // White courses, with teeth of brick under them.
  for (const [a, b] of [[-11.6, -6.6], [6.6, 11.6]]) { corbels(D, W, 16.4, a, b, brick, B, { course: st, h: 0.6 }); }
  corbels(D, W, 17.9, -4.9, 4.9, brick, B, { course: st, h: 0.6 }); for (const s of [1, -1]) { D.box(W + 0.08, 11, s * 4.55, 0.3, 0.3, 0.75, st, CUT, 'k'); D.box(W + 0.08, 11, s * 6.85, 0.3, 0.3, 0.5, st, CUT, 'k'); D.box(W + 0.08, 11, s * 11.35, 0.3, 0.3, 0.5, st, CUT, 'k'); }

  // The great window: three lights and two little roses in a field of carved stone.
  const y = 8.2, foot = 5.1;
  fill(D, W + 0.04, y, 0, 3.35, foot, dim, CUT, 16); ring(D, W, y, 0, 3.55, 0.6, foot, 0.42, st, CUT, { n: 18 }); ring(D, W, y, 0, 3.05, 0.5, foot, 0.26, dim, CUT, { n: 18 }); ring(D, W, y, 0, 2.75, 0.3, foot, 0.16, st, CUT, { n: 18 });
  lancet(D, W + 0.05, y, 0, 1.9, 6.6, { glass: pane, trim: st, sill: false, band: 0.2 }); for (const s of [1, -1]) { lancet(D, W + 0.05, y, s * 1.85, 1.2, 4.7, { glass: pane, trim: st, sill: false, band: 0.16 }); for (const [r, c] of [[0.56, st], [0.4, dim]] as const) D.disc(W + (r > 0.5 ? 0.12 : 0.15), y + 5.85, s * 1.62, r, 14, c, CUT); for (let i = 0; i < 6; i++) D.disc(W + 0.17, y + 5.85 + Math.sin(i * 1.047) * 0.25, s * 1.62 + Math.cos(i * 1.047) * 0.25, 0.1, 6, pane, M.GLASS); }
  for (const s of [1, -1]) for (const [z, r] of [[1.13, 0.1], [2.95, 0.12], [3.45, 0.12]]) { D.cyl(W + 0.3, s * z, y, y + foot - 0.3, r, r, 8, st, CUT); D.box(W + 0.3, y + foot - 0.2, s * z, 0.36, 0.3, 0.36, st, CUT); }
  D.box(W + 0.25, y - 0.12, 0, 0.6, 0.28, 8.6, st, CUT, 'k');
  for (const z of [9.1, -9.1]) { ring(D, W, 8.4, z, 1.6, 0.5, 4, 0.34, st, CUT, { n: 14, jambs: false }); lancet(D, W + 0.02, 8.4, z, 2.5, 5.25, { glass: pane, trim: dim, band: 0.34, d: 0.2, n: 12 }); for (const s of [1, -1]) { D.cyl(W + 0.24, z + s * 1.72, 8.4, 12.2, 0.12, 0.12, 8, st, CUT); D.box(W + 0.24, 12.3, z + s * 1.75, 0.4, 0.3, 0.5, st, CUT); } }

  // Galleries of small arches under the gables, and the archangel in his niche.
  for (const c of [9.1, -9.1]) { for (const s of [1, -1]) { lancet(D, W, 18, c + s * 0.62, 0.8, 2.1, { glass: 0x20262a, trim: st, band: 0.12, bars: 0 }); D.cyl(W + 0.2, c + s * 1.55, 17.2, 20.2, 0.11, 0.11, 7, st, CUT); D.box(W + 0.2, 20.3, c + s * 1.55, 0.34, 0.26, 0.34, st, CUT); } D.cyl(W + 0.18, c, 18, 19.5, 0.09, 0.09, 7, st, CUT); }
  for (const s of [1, -1]) for (const [z, v] of [[1.75, 20.7], [2.7, 20], [3.65, 19.3]]) { lancet(D, W, v, s * z, 0.52, 1.7, { glass: 0x20262a, trim: brick, band: 0, bars: 0 }); D.cyl(W + 0.17, s * (z + 0.48), v - 0.1, v + 1.3, 0.09, 0.09, 7, st, CUT); D.box(W + 0.17, v + 1.42, s * (z + 0.48), 0.28, 0.22, 0.3, st, CUT); }
  fill(D, W + 0.03, 20.9, 0, 0.95, 2.5, 0x59372f, B); ring(D, W, 20.9, 0, 0.95, 0.24, 2.5, 0.3, st, CUT, { n: 10 }); D.box(W + 0.35, 20.65, 0, 0.9, 0.5, 1.9, st, CUT); D.box(W + 0.22, 20.25, 0, 0.55, 0.4, 1.1, st, CUT);
  p.frame(W + 0.42, 20.9, 0); person(D, { k: 1.25, rh: [0.3, 2.0, 0.24], lh: [0.32, 1.0, -0.2], look: [0.05, 0.1], rf: [0.1, 0, 0.12], lf: [-0.05, 0, -0.1] }, { skin: 0xe9e4d8, cloth: 0xe9e4d8, code: CUT, hem: 0.5, flare: 1.1, bare: true, sleeve: 0 }); for (const s of [1, -1]) D.quad([-0.16, 1.9, s * 0.1], [-0.2, 2.35, s * 0.42], [-0.22, 1.3, s * 0.58], [-0.18, 0.7, s * 0.3], 0xe9e4d8, CUT, true); p.frame();

  // The hall across the foot of it, with three doors under gables.
  const F = 2.75;
  p.box(F / 2, 2.9, 0, F, 6.8, 25.6, brick, B, 'kb'); D.box(F / 2 + 0.06, 0.35, 0, F + 0.1, 1.1, 25.8, st, CUT, 'kb'); D.box(F / 2, 6.42, 0, F + 0.24, 0.26, 25.9, st, CUT);
  const door = (z: number, r: number, spring: number, w: number, half: number, y0: number, y1: number) => {
    gable(D, F, z, half, y0, y1, F, { roof: 0x8c9187, t: 0.38 }); cross(D, F - 0.1, z, y1 + 0.1, z ? 1.3 : 1.7, st, CUT, Q);
    // Teeth under the coping.
    for (const s of [1, -1]) for (let i = 1; i < 7; i++) { const f = i / 7; D.box(F + 0.1, y0 + (y1 - y0) * f - 0.42, z + s * half * (1 - f), 0.18, 0.34, 0.2, st, CUT, 'k'); }
    ring(D, F, 0, z, r + w * 3, w * 1.1, spring, 0.5, st, CUT, { n: 16 }); ring(D, F, 0, z, r + w * 2, w, spring, 0.38, dim, CUT, { n: 16 }); ring(D, F, 0, z, r + w, w, spring, 0.27, st, CUT, { n: 16 }); ring(D, F, 0, z, r, w, spring, 0.16, dim, CUT, { n: 16 });
    D.box(F + 0.27, spring + 0.02, z + r + w * 2.05, 0.56, 0.26, w * 4.5, st, CUT, 'k'); D.box(F + 0.27, spring + 0.02, z - r - w * 2.05, 0.56, 0.26, w * 4.5, st, CUT, 'k');
    for (const s of [1, -1]) { for (const [e, x] of [[1, 0.32], [2, 0.43], [3, 0.55]]) D.cyl(F + x, z + s * (r + w * e), 0.35, spring - 0.1, w * 0.24, w * 0.24, 7, 0xe9e4d8, CUT); quoins(D, F, 0.2, z + s * (r + w * 4.1), spring - 0.1, s as 1 | -1, st); }
    // Glass in the arch, amber panes over the leaves, and the doors.
    fill(D, F + 0.05, spring, z, r, 0, 0x5d6a60, M.GLASS, 12); for (const a of [0.52, 1.57, 2.62]) D.beam([F + 0.08, spring, z], [F + 0.08, spring + Math.sin(a) * r, z + Math.cos(a) * r], 0.07, dim); ring(D, F + 0.05, spring, z, r * 0.45, 0.07, 0, 0.05, dim, 0, { n: 8, jambs: false });
    const top = spring - 0.75; D.box(F + 0.05, spring - 0.36, z, 0.06, 0.62, r * 2, 0xd99a3a, M.WINDOW, 'k'); for (let i = 0; i <= 6; i++) D.box(F + 0.09, spring - 0.36, z - r + (r * i) / 3, 0.03, 0.62, 0.05, 0x24282a, 0, 'k'); D.box(F + 0.08, top, z, 0.1, 0.12, r * 2, 0x24282a, 0, 'k');
    planks(D, F + 0.02, 0.3, z, r, top - 0.33, wood); lantern(D, F + 0.3, spring + 0.35, z, 1.15);
    for (const [e, h] of [[1.7, 0.15], [1.25, 0.3]]) p.floor(F, z - r - w * 3.4, F + e, z + r + w * 3.4, h, 0xc3bcae, CUT, 0.3);
    p.block([[F, z - r - w * 4], [F + 0.55, z - r - w * 4], [F + 0.55, z - r - w], [F, z - r - w]], -0.4, spring); p.block([[F, z + r + w], [F + 0.55, z + r + w], [F + 0.55, z + r + w * 4], [F, z + r + w * 4]], -0.4, spring);
  };
  door(0, 1.5, 3.75, 0.42, 5, 6.5, 11); for (const z of [9.1, -9.1]) door(z, 1.0, 3.35, 0.3, 3.5, 6, 9);
  ring(D, F, 8.9, 0, 0.0, 0.42, 0, 0.12, st, CUT, { n: 10, jambs: false }); D.disc(F + 0.13, 8.8, 0, 0.42, 12, st, CUT); for (const a of [Q, Q + 2.09, Q + 4.19]) D.disc(F + 0.15, 8.8 + Math.sin(a) * 0.18, Math.cos(a) * 0.18, 0.13, 8, 0x59372f);
  for (const s of [1, -1]) for (const z of [4.35, 5.45]) { D.cyl(F + 0.3, s * z, 3.9, 5.7, 0.11, 0.11, 7, st, CUT); D.box(F + 0.22, 5.85, s * z, 0.5, 0.36, 0.42, st, CUT, 'k'); D.box(F + 0.22, 3.75, s * z, 0.44, 0.34, 0.34, st, CUT, 'k'); }
}

/** What is too fine on the tower for the view from afar: openings, clocks, courses. */
export function michaelStages(p: Place): Parameters<typeof clocks>[1] {
  const D = p.draw, face: Parameters<typeof clocks>[1] = [], h = 4.6, k = 4.25;
  for (let i = 0; i < 4; i++) {
    const a = i * Q, c = Math.cos(a), s = Math.sin(a);
    p.frame(X + c * h, 0, Z - s * h, a);
    // Corner strips up the lower stages.
    for (const e of [1, -1]) D.box(0.12, 16.5, e * 3.95, 0.34, 33, 1.3, brick, B, 'kb');
    ring(D, 0, 6.4, 0, 1.9, 0.3, 5, 0.24, st, CUT, { n: 12, jambs: false }); fill(D, 0.03, 11.4, 0, 1.9, 0, 0x8b4f41, B, 12); for (const z of [0.85, -0.85]) lancet(D, 0.04, 6.4, z, 1.05, 5.6, { trim: brick, glass: 0x2c3434, band: 0.12 });
    corbels(D, 0, 14.6, -3.3, 3.3, brick, B, { course: st }); for (const z of [0.95, -0.95]) lancet(D, 0, 16.7, z, 0.95, 2.6, { trim: brick, glass: 0x20262a });
    corbels(D, 0, 21.2, -3.3, 3.3, brick, B, { course: st }); ring(D, 0, 23.2, 0, 1.55, 0.42, 4.6, 0.32, st, CUT, { n: 14, jambs: false }); lancet(D, 0.02, 23.2, 0, 2.4, 5.8, { trim: dim, band: 0.3, d: 0.18, glass: 0x2c3434, n: 12 }); for (const z of [1.7, -1.7]) { D.cyl(0.24, z, 23.2, 27.6, 0.13, 0.13, 8, st, CUT); D.box(0.22, 27.75, z, 0.42, 0.3, 0.5, st, CUT); }
    corbels(D, 0, 32.1, -4.4, 4.4, brick, B, {});
    p.frame(X + c * k, 0, Z - s * k, a);
    for (const z of [3.1, -3.1]) for (const e of [0.45, -0.45]) D.box(0.1, 40, z + e, 0.2, 12.4, 0.42, brick, B, 'kb');
    ring(D, 0, 36, 0, 1.5, 0.38, 3.6, 0.3, st, CUT, { n: 14, jambs: false }); lancet(D, 0.02, 36, 0, 2.3, 4.75, { trim: dim, band: 0.3, d: 0.16, glass: 0x20262a, code: M.LOUVER, n: 12 }); D.box(0.12, 35.7, 0, 0.3, 0.3, 4.4, st, CUT, 'k');
    p.frame();
    const x = X + c * (k + 0.14), z = Z - s * (k + 0.14); p.board(3.3, 3.3, dial(), x, 45.6, z, { a, key: 'dial', px: 110 });
    const [wx, wy, wz] = p.world(x, 45.6, z); face.push({ x: wx, y: wy, z: wz, a: p.a + a, r: 1.65 });
  }
  return face;
}
export { brick };
