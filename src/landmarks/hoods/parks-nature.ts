import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { awning, box, clear, group, warm, write, type Kit, type Place } from '../exteriors/kit';
import { parkSign } from '../exteriors/northside';
import { chainFence } from './parts';

type XZ = [number, number];
const IRON = 0x24282b;

/** The fence round the bird sanctuary by the map, with its three gates, in pieces. It stops on both sides of the platform. In reality the gates are locked but for guided walks; here they stand open. */
const FENCE: XZ[][] = [
  [[843.2, -3229.1], [840.2, -3250.1], [845.3, -3253.8], [843.2, -3266.9], [818.2, -3287.2], [774.5, -3281.2]], [[774.5, -3281.2], [667.2, -3270.3], [655.5, -3265.5]], [[655.5, -3265.5], [660.4, -3217.8], [664.8, -3200.8], [681.1, -3165.7]],
  [[681.1, -3165.7], [682.7, -3151.3], [710.9, -3131.1], [720.2, -3127.2], [721.6, -3123.8], [731.9, -3119.1], [757.9, -3126.4]], [[757.9, -3126.4], [762.4, -3113.8], [773.9, -3116.1], [814.9, -3106.6], [842.1, -3115.5]], [[842.1, -3115.5], [841.3, -3135], [848.7, -3141.4], [850.4, -3161.5], [842.4, -3171.9], [843.5, -3192.7], [850, -3202]],
];
const GATES: XZ[] = [[797.7, -3110.6], [842.7, -3251.9], [703.4, -3136.5]];

/** Slanted board on two legs: what lives here, in pictures of a few strokes. */
function board(p: Place, title: string, lines: string[], what: 'bird' | 'leaf') {
  const D = p.draw, y = p.under(0, 0); for (const s of [0.5, -0.5]) { D.box(-0.05, y + 0.45, s, 0.08, 1.0, 0.08, 0x5d4a35, M.BOARDS); p.post(-0.05, s, 0.07, y, y + 1); } D.box(-0.02, y + 1.0, 0, 0.62, 0.05, 1.24, 0x5d4a35, M.BOARDS); p.fence(0, -0.6, 0, 0.6, y, y + 1);
  p.board(1.16, 0.6, (c, W, H) => {
    box(c, 0, 0, W, H, '#efe8cf'); box(c, 0, 0, W, H * 0.2, '#3d5a3f'); write(c, title, W / 2, H * 0.1, W * 0.92, H * 0.12, '#f5efdc', { weight: 700 }); lines.forEach((t, i) => write(c, t, W / 2, H * (0.78 + i * 0.12), W * 0.92, H * 0.085, '#3a3a32', { weight: 600 }));
    for (let i = 0; i < 5; i++) { const x = W * (0.12 + i * 0.19), v = H * 0.47, s = H * 0.13; c.fillStyle = (what === 'bird' ? ['#c9a227', '#3f6fa8', '#a8452e', '#4a4a44', '#7a8f4a'] : ['#7d9a4e', '#b06fa8', '#d8b13a', '#5f8a5a', '#c96a4a'])[i]; c.beginPath(); if (what === 'bird') { c.ellipse(x, v, s, s * 0.6, -0.25, 0, 7); c.fill(); c.beginPath(); c.arc(x + s * 0.8, v - s * 0.55, s * 0.42, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - s * 0.7, v + s * 0.1); c.lineTo(x - s * 1.7, v + s * 0.6); c.lineTo(x - s * 0.6, v + s * 0.5); } else { for (let q = 0; q < 6; q++) c.ellipse(x + Math.cos(q * 1.05) * s * 0.55, v + Math.sin(q * 1.05) * s * 0.55, s * 0.42, s * 0.25, q * 1.05, 0, 7); } c.fill(); }
  }, 0.01, y + 1.035, 0, { lean: 1.1, px: 170, key: title });
}

/** Low rail of two boards along the edge of a bed or a meadow, from point to point. Keeps feet out, not people: one steps over it. */
function rail(k: Kit, pts: XZ[]) { const p = k.at(pts[0][0], pts[0][1]), D = p.draw; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 3)), at = (j: number): number[] => { const x = a[0] + ((b[0] - a[0]) * j) / n - p.x, z = a[1] + ((b[1] - a[1]) * j) / n - p.z; return [x, p.under(x, z), z]; }; for (let j = 0; j < n; j++) { const u = at(j), v = at(j + 1); D.box(u[0], u[1] + 0.2, u[2], 0.08, 0.5, 0.08, IRON); D.beam([u[0], u[1] + 0.42, u[2]], [v[0], v[1] + 0.42, v[2]], 0.035, IRON); } } }

/** Saturday market at the south end of the park from spring to autumn: white tents, tables with crates of what is ripe. */
function market(k: Kit) {
  if (!warm()) return; const crops = [0xc9402f, 0xe08a2c, 0x5f8f3c, 0x8a4f8f, 0xe3c23a, 0xb9d07a];
  for (let i = 0; i < 8; i++) {
    const p = k.at(1361 + (i % 4) * 5.2 - 7.8, 464 + (i < 4 ? -4.2 : 4.2), i < 4 ? -Math.PI / 2 : Math.PI / 2), D = p.draw, y = p.under(0, 0), c = [0xf3f1ea, 0xf3f1ea, 0x2f7a4d, 0xf3f1ea, 0xc9402f, 0xf3f1ea, 0xf3f1ea, 0x2f6fb0][i];
    for (const s of [1.4, -1.4]) for (const u of [1.4, -1.4]) p.column(u, s, y - 0.1, y + 2.2, 0.03, 0xc3c8c6, M.GLOSS, 5); for (const [u, v, U, V] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) D.quad([u * 1.5, y + 2.15, v * 1.5], [U * 1.5, y + 2.15, V * 1.5], [0, y + 3.1, 0], [0, y + 3.1, 0], c, M.FABRIC, true);
    D.box(1.0, y + 0.76, 0, 0.75, 0.05, 2.5, 0xa58359, M.BOARDS); D.box(1.37, y + 0.4, 0, 0.03, 0.72, 2.5, 0x3d6b4a, M.FABRIC); p.block([[0.6, -1.25], [1.4, -1.25], [1.4, 1.25], [0.6, 1.25]], y, y + 1.1); for (let n = 0; n < 4; n++) { D.box(1.0, y + 0.9, -0.93 + n * 0.62, 0.56, 0.22, 0.5, 0xb8935f, M.BOARDS); D.ball(1.0, y + 0.99, -0.93 + n * 0.62, 0.24, 0.13, 0.21, 7, crops[(i + n) % 6]); }
  }
}

export function nature(g: Game) {
  const near = (x: number, z: number, r: number) => clear(g, x, z, r, { trees: false, furniture: false, plants: true });
  for (const [i, line] of FENCE.entries()) { const m = line[Math.floor(line.length / 2)], gates = GATES.filter(([x, z]) => line.some((a, j) => { const b = line[j + 1]; if (!b) return false; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l ** 2; return t > 0 && t < 1 && Math.abs(((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l) < 4; })); group(g, `lp-birdfence${i}`, m[0], m[1], 190, (k) => { k.cast = 0; chainFence(k, line.map(([x, z]): [number, number] => [x + 0.05, z]), { /* a hand's breadth from the one of the platform */ h: 1.5, color: 0x5f6a62, gates: gates.length ? gates : false, gap: 2.4 }); }); }
  const B: [string, number, number, number, string, string[], 'bird' | 'leaf'][] = [
    ['birdsnorth', 838, -3291, 1.4, 'BIRDS OF THE SANCTUARY', ['Warblers in May, owls in winter.', 'Please stay outside the fence.'], 'bird'], ['birdssouth', 799, -3105, -1.4, 'RESTING PLACE', ['Birds follow the shore of the lake', 'and stop here on their way.'], 'bird'],
    ['diverseyleaf', 1113.5, -1955, 0.3, 'DIVERSEY NATURAL AREA', ['A low meadow that takes up rain', 'and feeds bees and butterflies.'], 'leaf'], ['gardenleaf', 1150, -470, 0, "GRANDMOTHER'S GARDEN", ['Old-fashioned flowers', 'that come back every year.'], 'leaf'], ['pondleaf', 1007.6, -1140, 0.6, 'NORTH POND', ['Prairie plants hold the bank.', 'Herons fish in the reeds.'], 'leaf']];
  for (const [id, x, z, a, t, l, w] of B) { near(x, z, 1.4); group(g, `lp-${id}`, x, z, 90, (k) => { k.cast = 0; board(k.at(x, z, a), t, l, w); }); }
  for (const [i, x, z, a, t, s] of [[0, 1135, -442, Math.PI / 2, "GRANDMOTHER'S GARDEN", 'LINCOLN PARK'], [1, 1212, -1822, -Math.PI / 2, 'DIVERSEY', 'NATURAL AREA'], [2, 668, -3278, 2.6, 'BILL JARVIS', 'MIGRATORY BIRD SANCTUARY']] as const) { near(x, z, 2); group(g, `lp-naturesign${i}`, x, z, 130, (k) => { k.cast = 40; parkSign(k.at(x, z, a), t, s); }); }
  group(g, 'lp-meadowrail', 1200, -1832, 150, (k) => { k.cast = 0; rail(k, [[1171, -1890], [1199, -1833.5], [1217, -1826.5], [1263, -1833.5], [1277, -1826.5]]); });
  clear(g, 1361, 464, 11, { trees: false, furniture: false, plants: true }); group(g, 'lp-market', 1361, 464, 130, market);
  // Two more small houses: a window for pizza, and the desk of the driving range.
  group(g, 'lp-grill', 1205, -1507, 130, (k) => { k.cast = 50; const p = k.wall(1205.92, -1501.09, 1209.44, -1503.21), D = p.draw; D.box(0.06, 1.7, 0, 0.08, 1.2, 2.4, 0x2a2622, 0, 'k'); D.box(0.24, 1.06, 0, 0.42, 0.08, 2.6, 0xb9bfbf, M.GLOSS); D.box(0.1, 2.16, 0, 0.04, 0.14, 2.2, 0xffdca0, M.LAMP, 'k'); awning(p, 0, 3, 2.6, 1.1, 0x2f7a4d, 0xf3efe5); });
  group(g, 'lp-rangehouse', 1240, -1530, 130, (k) => { k.cast = 0; const p = k.wall(1235.56, -1529.64, 1243.61, -1531.59); p.draw.box(0.05, 2.95, 1.1, 0.07, 0.56, 4.2, 0x24382a, 0, 'k'); p.board(4.1, 0.46, (c, W, H) => { box(c, 0, 0, W, H, '#2f4a35'); write(c, 'DIVERSEY DRIVING RANGE', W / 2, H / 2, W * 0.92, H * 0.6, '#f2ead2', { weight: 700 }); }, 0.1, 2.95, 1.1, { px: 110 }); });
}
