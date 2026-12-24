import { M } from '../../../game/art';
import type { Game } from '../../../game/game';
import { tone } from '../../shows/kit';
import type { Group } from '../data';
import { paddle } from '../look';
import { at, bar, IRON, PAPER, Plot, POLE, STEEL, WOOD, type Dress } from './kit';
import { DIVERSEY, WAVELAND, type P2 } from './plan';

const HALF = Math.PI / 2;
/** The lamps of a group in the frame of a plot. */
const lamps = (B: Plot, q: Group): P2[] => q.masts.map(([x, z]) => { const [u, , v] = B.local(x, 0, z); return [u, v]; });

/** Ten courts by the lake, a fence with a gate on every path, and the things of a retired judge. */
export function waveland(g: Game, q: Group) {
  const B = Plot.on(g, 'Waveland courts', q, WAVELAND, [512, 360]), D = B.draw, dress: Dress = { pole: POLE, wire: 0x3c4f48, cloth: 0x27463b };
  B.enclose(WAVELAND, dress, lamps(B, q));

  // Numbers over the screens in the middle: 1 to 5 in the north row, 6 to 10 in the south.
  const mids = [-29.34, -14.41, 0, 14.46, 29.38];
  mids.forEach((v, i) => { for (const s of [1, -1]) B.plate(B.text(64, 64, String(i + (s > 0 ? 1 : 6)), [], '#27463b', PAPER), -18.44 + s * 0.05, v, 2.46, 0.46, 0.46, s, 0, 0x27463b); });
  const rules = B.text(400, 192, 'WAVELAND COURTS', ['One hour when others are waiting', 'No bikes, no dogs, no excuses']);
  B.plate(rules, -16.62, -37.79, 1.62, 1.5, 0.72, 0, -1); B.plate(rules, -24.6, 38.14, 1.62, 1.5, 0.72, 0, 1); B.plate(rules, -54.64, -31.6, 1.62, 1.5, 0.72, -1, 0);

  // Irene's bench between her court and the next one: balls, tea, a towel, and what is left of thirty years in court.
  const y = B.bench(-3.35, -7.2, 0);
  B.basket(-4.85, -7.2, 0.25); B.bottle(-2.72, y, -7.24, 0x4f7f8f); B.towel(-3.15, y, -7.18, 0.2, 0x8a93a0);
  D.tube([[-3.86, y + 0.034, -7.27], [-3.78, y + 0.034, -7.17]], [0.033, 0.033], 8, 0x6b3f26, M.GLOSS); D.beam([-3.82, y + 0.034, -7.22], [-3.64, y + 0.02, -7.36], 0.018, 0x6b3f26);
  umpire(B, -1.98, 7.23, HALF, () => {
    const l = g.locals.list.find((p) => p.id === 'irene'), C = g.store.data.counts;
    if (l && g.locals.figure(l)) g.hud.line(l.name, ['Sit, sit. From up there everything looks out.', 'Now say "quiet, please." Nobody will be, but it feels good.', 'Up there you are always right. I miss that.'][(C.umpire ?? 0) % 3], 5);
    C.umpire = (C.umpire ?? 0) + 1; g.store.touch();
  });
  for (const [u, v] of [[-3.3, 21.93], [-3.3, -21.86], [-39.9, -7.2], [-39.9, 21.93]]) B.bench(u, v, 0);
  return B.finish();
}

/** The high chair beside a net, looking along local +x. Nobody has sat in it for years, so somebody has pushed it aside. */
function umpire(B: Plot, u: number, v: number, a: number, then: () => void) {
  const W = 0xe9e6dc, G = 0x35594a, y = B.h(u, v);
  at(B, u, v, a, (D) => {
    for (const s of [0.3, -0.3]) {
      D.beam([0.44, 0, s * 1.12], [0.16, 1.52, s * 0.88], 0.055, W); bar(D, [-0.46, 0, s * 1.12], [-0.27, 2.2, s * 0.84], 0.055, W);
      D.beam([-0.4, 0.42, s * 1.08], [0.34, 0.42, s * 1.06], 0.04, W); bar(D, [-0.31, 1.78, s * 0.98], [0.23, 1.78, s * 0.98], 0.055, G); D.beam([0.17, 1.5, s * 0.94], [0.18, 1.78, s * 0.98], 0.04, W);
    }
    for (const [h, x] of [[0.3, 0.4], [0.6, 0.345], [0.9, 0.29]]) D.box(x, h, 0, 0.1, 0.035, 0.6, G);
    D.beam([-0.42, 0.42, -0.32], [-0.32, 1.35, 0.27], 0.03, W);
    D.box(0.34, 1.1, 0, 0.3, 0.035, 0.56, G); D.box(-0.03, 1.52, 0, 0.46, 0.05, 0.54, G);
    for (const h of [1.84, 1.98, 2.12]) D.box(-0.27 + (h - 2.12) * -0.04, h, 0, 0.03, 0.1, 0.52, G);
    D.box(0.12, 1.815, -0.3, 0.3, 0.02, 0.22, W); // for the score card
  });
  const c = Math.cos(a), s = Math.sin(a), p = (x: number, z: number): P2 => [u + x * c + z * s, v - x * s + z * c];
  B.block([p(-0.46, -0.34), p(0.44, -0.34), p(0.44, 0.34), p(-0.46, 0.34)], y - 0.2, y + 2.2); B.mark(u, v, 1.2, 2.2);
  B.seat(...p(-0.02, 0), y + 1.12, c, -s, 0.43, { title: 'The umpire\'s chair', label: 'Climb the umpire\'s chair', leave: 'Climb down', then });
}

/** Green clay in three yards. It wants a broom after every match and water before it, and both are at the fence. */
export function diversey(g: Game, q: Group) {
  const B = Plot.on(g, 'Diversey clay courts', q, DIVERSEY[0], [512, 360]), dress: Dress = { pole: 0x23292c, wire: 0x3b4347, cloth: 0x2b4a5e };
  for (const y of DIVERSEY) B.enclose(y, dress, lamps(B, q));

  const no = (s: number) => B.text(64, 64, String(s), [], '#2b4a5e', PAPER);
  [[1.58, -21.2, 2], [-13.68, -21.2, 1], [14.58, 17.45, 3], [0, 17.45, 4], [-14.56, 17.45, 5], [-29.36, 17.45, 6], [14.28, 56.3, 7], [-0.24, 56.3, 8], [-14.63, 56.3, 9], [-29.49, 56.3, 10]].forEach(([v, u, n]) => B.plate(no(n), u, v, 2.46, 0.46, 0.46, -1, 0, 0x2b4a5e));
  const rules = B.text(400, 192, 'CLAY COURTS', ['Flat soles only', 'Drag the court when you are done']);
  B.plate(rules, 17.6, 5.35, 1.62, 1.5, 0.72, 1, 0); B.plate(rules, -17.75, -5.25, 1.62, 1.5, 0.72, -1, 0); B.plate(rules, 20.95, 8.95, 1.62, 1.5, 0.72, -1, 0); B.plate(rules, -36.2, 9.55, 1.62, 1.5, 0.72, 0, 1);

  // Oskar's bench, with a roll of tuning tools on it.
  const y = B.bench(4.9, -7.28, 0), D = B.draw;
  B.basket(6.45, -7.28, -0.3); B.bottle(5.5, y, -7.22, 0x8f5f3f); B.towel(5.15, y, -7.3, -0.2, 0xb7ae98);
  at(B, 4.35, -7.28, 0.15, () => { D.box(0, y - B.h(4.35, -7.28) + 0.008, 0, 0.36, 0.014, 0.24, 0x5b3d2a, M.FABRIC, 'b'); for (let i = 0; i < 5; i++) { const x = -0.13 + i * 0.062, h = y - B.h(4.35, -7.28) + 0.024; D.beam([x, h, -0.08], [x, h, 0.02], 0.014, STEEL); D.beam([x, h, 0.02], [x, h, 0.09], 0.022, i % 2 ? 0x7c2f22 : 0x2b2f31); } });
  for (const [u, v, a] of [[4.9, 7.3, 0], [-3.4, -22, 0], [43, -7.4, 0], [35, 21.6, Math.PI], [-34, -6.1, 0]]) B.bench(u, v, a);
  tools(B, 17.32, 11.1);
  tools(B, 21.25, 11.1, -1);
  return B.finish();
}

/** Drag broom, line brush, tap with a hose and a watering can, along a fence that runs across the end of a court. `s` 1: the court is on the -u side. */
function tools(B: Plot, u: number, v: number, s = 1) {
  const D = B.draw, y = B.h(u, v), n = -s;
  // The broom: a beam as wide as a person is long, bristles, and a handle that leans on the fence.
  at(B, u + n * 0.34, v, 0, () => {
    D.box(0, 0.16, 0, 0.11, 0.05, 2.1, WOOD, M.BOARDS); D.box(0, 0.068, 0, 0.085, 0.135, 2.06, 0x2f3b33, M.FABRIC, 'tb');
    for (const k of [0.42, -0.42]) D.beam([0, 0.18, k], [-n * 0.13, 0.95, 0], 0.03, STEEL);
    D.beam([-n * 0.13, 0.93, 0], [-n * 0.27, 1.75, 0], 0.036, STEEL); bar(D, [-n * 0.27, 1.75, -0.16], [-n * 0.27, 1.75, 0.16], 0.04, IRON);
  });
  // The brush for the lines.
  at(B, u + n * 0.3, v + 1.5, 0, () => { D.box(0, 0.05, 0, 0.12, 0.1, 0.4, 0xc9b27c, M.FABRIC); D.box(0, 0.115, 0, 0.13, 0.03, 0.42, WOOD); bar(D, [0, 0.12, 0], [-n * 0.24, 1.42, 0.06], 0.028, 0xb98a55); });
  // The tap.
  const t = v + 2.35, at2 = u + n * 0.12;
  D.cyl(at2, t, y - 0.1, y + 0.92, 0.03, 0.03, 6, STEEL); D.beam([at2, y + 0.86, t], [at2 + n * 0.16, y + 0.86, t], 0.034, 0xb08d3c); D.cyl(at2 + n * 0.15, t, y + 0.76, y + 0.86, 0.016, 0.02, 6, 0xb08d3c); bar(D, [at2 + n * 0.06, y + 0.92, t - 0.05], [at2 + n * 0.06, y + 0.92, t + 0.05], 0.022, 0xa33d2a);
  B.post(at2, t, 0.05, y - 0.3, y + 0.92);
  for (let k = 0; k < 3; k++) D.tube(Array.from({ length: 13 }, (_, i) => [at2 + n * (0.03 + k * 0.032), y + 0.62 + Math.sin(i * 0.5236) * (0.2 + k * 0.006), t + 0.42 + Math.cos(i * 0.5236) * (0.2 + k * 0.006)]), Array(13).fill(0.014), 4, 0x3f7a4c, 0, false);
  bar(D, [at2, y + 0.8, t + 0.42], [at2 + n * 0.14, y + 0.82, t + 0.42], 0.03, IRON);
  bar(D, [at2, y, t + 0.42], [at2, y + 0.84, t + 0.42], 0.045, POLE);
  at(B, at2 + n * 0.32, t - 0.3, 0.6, () => { D.cyl(0, 0, 0, 0.27, 0.125, 0.115, 9, 0x4d7a63); D.beam([0.1, 0.08, 0], [0.36, 0.31, 0], 0.034, 0x4d7a63); D.cyl(0.37, 0, 0.29, 0.335, 0.05, 0.03, 7, tone(0x4d7a63, 0.8)); D.tube([[-0.09, 0.25, 0], [-0.13, 0.38, 0], [0.02, 0.44, 0], [0.09, 0.27, 0]], Array(4).fill(0.012), 4, 0x4d7a63, 0, false); });
  B.mark(u, v + 1, 3, 1.8);
}

/** The many pickleball courts at Throop Street: a few benches, water, and a rack for the paddles of those who wait. */
export function throop(g: Game, q: Group, spots: { x: number; z: number; a: number; rack?: boolean; jug?: boolean }[]) {
  const B = Plot.on(g, 'Pickleball courts', q, { x: q.x, z: q.z, a: 0 }, [512, 128]), D = B.draw, note = B.text(440, 104, 'FOUR OFF, FOUR ON', ['Paddles up, left to right'], '#2f5f86', PAPER);
  for (const s of spots) {
    const [u, , v] = B.local(s.x, 0, s.z), c = Math.cos(s.a), i = Math.sin(s.a), p = (x: number, z: number): P2 => [u + x * c + z * i, v - x * i + z * c], y = B.bench(u, v, s.a);
    B.bottle(p(-0.6, 0)[0], y, p(-0.6, 0)[1], 0x4aa5d8); B.towel(p(0.35, 0)[0], y, p(0.35, 0)[1], s.a + 0.2, 0xc9582f);
    if (s.jug) {
      const [a, b] = p(1.35, 0.02), h = B.h(a, b);
      D.box(a, h + 0.22, b, 0.42, 0.44, 0.42, 0x8d6f4a, M.BOARDS, 'b'); D.cyl(a, b, h + 0.44, h + 0.86, 0.17, 0.18, 12, 0xe07a22); D.cyl(a, b, h + 0.86, h + 0.93, 0.19, 0.17, 12, 0xf3f1ea); D.beam([p(1.35, 0.2)[0], h + 0.5, p(1.35, 0.2)[1]], [p(1.35, 0.25)[0], h + 0.5, p(1.35, 0.25)[1]], 0.035, 0xf3f1ea);
      B.block([p(1.14, -0.19), p(1.56, -0.19), p(1.56, 0.23), p(1.14, 0.23)], h - 0.2, h + 0.93);
    }
    B.mark(u, v, 2, 1);
    if (!s.rack) continue;
    // Two posts, a board with slots, and the paddles of whoever is next.
    const [a, b] = p(-2.2, 0), h = B.h(a, b), q2 = (x: number, up: number, z = 0) => [p(x - 2.2, z)[0], h + up, p(x - 2.2, z)[1]];
    for (const k of [0.8, -0.8]) bar(D, q2(k, -0.1), q2(k, 1.62), 0.075, POLE);
    at(B, a, b, s.a, () => { D.box(0, 0.86, 0, 1.6, 0.17, 0.12, WOOD, M.BOARDS); });
    [0x2f6f9c, 0xc9582f, 0x3f7a4c, 0x6a5a9a, 0xd8a13a].forEach((color, k) => { const [x, , z] = q2(-0.6 + k * 0.24, 0); D.at(x, h + 0.86, z, s.a + HALF); paddle(D, color, true); D.at(0, 0, 0, 0); });
    for (const o of [1, -1]) B.plate(note, ...p(-2.2, o * 0.05), 1.44, 1.4, 0.33, i * o, c * o, 0x2f5f86);
    B.block([p(-3.04, -0.08), p(-1.36, -0.08), p(-1.36, 0.08), p(-3.04, 0.08)], h - 0.2, h + 1.62); B.mark(a, b, 1.2, 1.7);
  }
  return B.finish();
}
