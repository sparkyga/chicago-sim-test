import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { Clay, type V } from '../exteriors/clay';
import { box, clear, group, SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { bronze } from '../zoo/bronze';
import * as Z from '../zoo/beasts';

// Sculptures and curiosities of the park that are smaller than its monuments. The modern ones are only hinted at, in shape, size and colour.
const G = M.GLOSS, CUT = M.CONCRETE, { cos, PI, sin } = Math;
const plate = (p: Place, title: string, lines: string[], x: number, z: number, a: number) => { const D = p.draw, y = p.under(x, z); p.frame(x, y, z, a); D.box(-0.06, 0.3, 0, 0.2, 0.7, 0.46, 0x8d8779, CUT); p.frame(); p.board(0.44, 0.3, (c, W, H) => { box(c, 0, 0, W, H, '#4a3a26'); write(c, title, W / 2, H * 0.26, W * 0.86, H * 0.2, '#e2c98f', { font: SERIF, weight: 700 }); lines.forEach((t, i) => write(c, t, W / 2, H * (0.52 + i * 0.18), W * 0.88, H * 0.12, '#e2c98f', { font: SERIF, weight: 600 })); }, x + 0.055 * cos(a), y + 0.48, z - 0.055 * sin(a), { a, px: 220 }); p.post(x, z, 0.25, y, y + 0.65); };

/** Curve XXII, 1981: a blade of steel eleven metres tall, one edge straight and one a shallow arc. */
function curve(k: Kit) {
  const p = k.at(1378.7, -685.6, 0.7), D = p.draw, H = 11, n = 14, w = (t: number) => 0.62 + 0.62 * (1 - (2 * t - 1) ** 2), c = 0xb9c0c3; D.cyl(0, 0, -0.1, 0.12, 1.3, 1.3, 24, 0xb9b3a6, CUT);
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, y0 = 0.1 + H * a, y1 = 0.1 + H * b, u = w(a), v = w(b); for (const s of [1, -1]) { const x = s * 0.09; if (s > 0) D.quad([x, y0, 0.45], [x, y0, 0.45 - u], [x, y1, 0.45 - v], [x, y1, 0.45], c, G); else D.quad([x, y0, 0.45 - u], [x, y0, 0.45], [x, y1, 0.45], [x, y1, 0.45 - v], c, G); } D.quad([-0.09, y0, 0.45 - u], [-0.09, y1, 0.45 - v], [0.09, y1, 0.45 - v], [0.09, y0, 0.45 - u], c, G, true); D.quad([0.09, y0, 0.45], [0.09, y1, 0.45], [-0.09, y1, 0.45], [-0.09, y0, 0.45], c, G, true); }
  D.quad([-0.09, H + 0.1, 0.45], [0.09, H + 0.1, 0.45], [0.09, H + 0.1, -0.17], [-0.09, H + 0.1, -0.17], c, G, true); p.block([[-0.12, -0.8], [0.12, -0.8], [0.12, 0.45], [-0.12, 0.45]], 0, H);
}
/** Chevron: square beams of blue steel, leaning across one another like a windmill, fifteen metres high. */
function chevron(k: Kit) {
  const p = k.at(1607.6, -1487.4, 1.95), D = p.draw, c = 0x2456a6; D.box(0, 0.02, 0, 5.4, 0.3, 3.2, 0xb9b3a6, CUT, 'b');
  for (const [a, b] of [[[-2.1, 0, 0.3], [3.9, 13.4, 0.3]], [[2.1, 0, -0.35], [-4.6, 12.2, -0.35]], [[-0.2, 0.1, 0.95], [-0.9, 15, 0.95]], [[-5.2, 6.4, 0.95], [4.9, 9.6, 0.95]], [[-3.4, 10.9, -1.0], [4.6, 5.2, -1.0]]] as [V, V][]) D.beam(a, b, 0.55, c, G);
  p.block([[-2.6, -0.1], [-1.6, -0.1], [-1.2, 0.7], [-2.2, 0.7]], 0, 2.2); p.block([[1.5, -0.75], [2.5, -0.75], [2.2, 0.05], [1.2, 0.05]], 0, 2.2); p.post(-0.2, 0.95, 0.4, 0, 5);
}
/** Passenger pigeon, taller than a person, black and smooth, one of five birds that no longer exist. */
function lostBird(k: Kit) {
  const p = k.at(1313.1, -714.4, -0.6); p.draw.cyl(0, 0, -0.2, 0.14, 1.0, 0.98, 22, 0xa8a196, CUT); p.post(0, 0, 0.6, 0, 1.9); plate(p, 'PASSENGER PIGEON', ['Once billions. The last wild ones', 'were seen around 1900.'], 1.35, 0.5, 0);
  k.slow('lostbird', p, function* (p) { p.frame(0, 0.1, 0); const c = new Clay(0.045, 0.08); c.egg([0.02, 0.85, 0], [0.36, 0.62, 0.36], { u: [0.28, 1, 0] }); c.limb([[0.12, 1.2, 0], [0.24, 1.5, 0], [0.27, 1.66, 0]], [0.24, 0.16, 0.15], 0.1); c.bar([0.36, 1.68, 0], [0.54, 1.66, 0], 0.06, 0.03, 0.04); c.limb([[-0.14, 0.55, 0], [-0.34, 0.2, 0], [-0.5, 0.05, 0]], [0.28, 0.17, 0.08], 0.1); c.egg([0.05, 0.1, 0], [0.34, 0.12, 0.28]); yield* c.skin(p.draw, 0x33343a, G, { deep: 0.35 }); });
}
/** A dead tree that bears fruit again: a bare white trunk, and on top of it a lemon bigger than a car wheel. */
function lemonTree(k: Kit) {
  const p = k.at(1643.9, 539.4, 0.4), D = p.draw, w = 0xb8a68c, y = 0xf2cf2f; D.tube([[0, -0.2, 0], [0.05, 1.6, 0.03], [0.02, 3.6, -0.05], [0.12, 5.2, 0.02]], [0.42, 0.3, 0.25, 0.17], 11, w, M.ROCK); for (const [a, h, l] of [[0.4, 3.2, 1.7], [2.4, 3.7, 1.5], [4.3, 2.9, 1.8], [5.5, 4.2, 1.2]]) { const e: V = [cos(a) * l, h + l * 0.85, sin(a) * l]; D.tube([[0.03, h, 0], [e[0] * 0.55, h + l * 0.3, e[2] * 0.55], e], [0.15, 0.1, 0.06], 8, w, M.ROCK); D.ball(e[0], e[1] + 0.12, e[2], 0.24, 0.3, 0.24, 10, y, G); } D.ball(0.12, 5.75, 0.02, 0.6, 0.78, 0.6, 16, y, G); D.ball(0.12, 6.55, 0.02, 0.13, 0.16, 0.13, 8, y, G); p.post(0, 0, 0.42, 0, 5);
}
/** Starlight: broad ribbons of red steel that sweep up from three feet into a star. */
function starlight(k: Kit) {
  const p = k.at(1187.7, -1449.6, 0.3), D = p.draw, c = 0xc4281f; D.cyl(0, 0, -0.2, 0.1, 2.6, 2.6, 26, 0xb9b3a6, CUT);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2, q = (r: number, y: number, t: number): number[] => [cos(a + t) * r, y, sin(a + t) * r]; D.tube([q(2.1, 0, 0), q(1.5, 1.4, 0.25), q(0.5, 2.9, 0.7), q(0.7, 4.4, 1.5), q(1.9, 5.7, 1.9), q(2.4, 6.7, 2.0)], [[0.1, 0.5], [0.1, 0.55], [0.12, 0.42], [0.1, 0.42], [0.08, 0.3], [0.03, 0.05]], 8, c, G); D.tube([q(0.45, 3.1, 0.9), q(1.3, 3.5, 0.3), q(2.5, 3.3, 0.1)], [[0.09, 0.3], [0.08, 0.3], [0.03, 0.05]], 8, c, G); const [x, , z] = q(1.95, 0, 0.05); p.post(x, z, 0.45, 0, 2); }
}
/** A mountain lion and her cub, cast in bronze, in the playground at Lincoln Park West. */
function lions(k: Kit) { const p = k.at(1148.8, -92.8, 0.2), y = p.under(0, 0); p.draw.box(0, y + 0.12, 0, 2.6, 0.45, 1.7, 0x9c958a, M.ROCK); p.block([[-1.3, -0.85], [1.3, -0.85], [1.3, 0.85], [-1.3, 0.85]], y, y + 1.1); bronze(p, 'lion', Z.lion(false, 1), 0, y + 0.35, -0.25, { size: 0.82, act: 'stand', color: 0x6b5a40 }); bronze(p, 'lion', Z.lion(false, 1), 0.35, y + 0.35, 0.5, { size: 0.42, act: 'sit', color: 0x6b5a40 }); }
/** What was left of a hardware store after the fire of 1871: iron melted into a lump. */
function relic(k: Kit) {
  const p = k.at(1466, 784, 1.2); p.box(0, 0.1, 0, 2.3, 0.35, 1.7, 0xb3aca0, CUT, 'b'); p.post(0, 0, 0.75, 0, 1.2); plate(p, 'RELIC OF THE FIRE', ['October 1871. Metal goods of a', 'store, melted together.'], 1.6, 0, 0);
  k.slow('firerelic', p, function* (p) { p.frame(0, 0.25, 0); const c = new Clay(0.05, 0.05); for (let i = 0; i < 9; i++) c.stone([cos(i * 2.4) * (0.2 + i * 0.05), 0.25 + ((i * 5) % 4) * 0.13, sin(i * 2.4) * (0.15 + i * 0.035)], [0.36, 0.3, 0.3], 60 + i, 10); for (let i = 0; i < 6; i++) c.bar([cos(i * 1.9) * 0.4, 0.5, sin(i * 1.9) * 0.3], [cos(i * 1.9 + 0.8) * 0.75, 0.3 + (i % 3) * 0.25, sin(i * 1.9 + 0.8) * 0.5], 0.05, 0.04); yield* c.skin(p.draw, 0x5b4437, 0, { deep: 0.5 }); });
}
/** Finial of the city hall that burned down with everything else, a pointed cap of carved limestone. */
function finial(k: Kit) { const p = k.at(1152, 126, 0.3), D = p.draw, st = 0xc4b79f; p.box(0, 0.15, 0, 1.5, 0.5, 1.5, 0xa9a194, CUT, 'b'); D.box(0, 0.75, 0, 0.95, 0.7, 0.95, st, CUT); D.box(0, 1.15, 0, 1.15, 0.12, 1.15, st, CUT); D.cyl(0, 0, 1.2, 1.5, 0.36, 0.46, 12, st, CUT); D.ball(0, 1.75, 0, 0.44, 0.34, 0.44, 12, st, CUT); D.cyl(0, 0, 2.0, 2.65, 0.24, 0.03, 10, st, CUT); for (let i = 0; i < 4; i++) D.ball(cos((i * PI) / 2) * 0.42, 1.38, sin((i * PI) / 2) * 0.42, 0.14, 0.2, 0.14, 7, st, CUT); p.post(0, 0, 0.6, 0, 2.6); }
/** Boulder on the grave of David Kennison, who said he had been at the Boston Tea Party. */
function kennison(k: Kit) { const p = k.at(1283, 369, 2.4); p.post(0, 0, 0.95, 0, 1.4); plate(p, 'DAVID KENNISON', ['Died 1852. By his own account', 'the last man of the Tea Party.'], 1.35, 0, 0); k.slow('kennison', p, function* (p) { p.frame(0, 0, 0); const c = new Clay(0.07, 0.06); c.stone([0, 0.5, 0], [0.95, 0.85, 1.25], 17, 14); yield* c.skin(p.draw, 0x9a8f85, M.ROCK, { deep: 0.3 }); }); }

/** Steelroots, 2007 by Steve Tobin: roots of brown steel without a tree, high enough to walk under. */
function roots(k: Kit) {
  const p = k.at(1309.2, -680.9, 0.4), D = p.draw, c = [0x6b4a34, 0x5c3f2d]; for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.2, r = 1.9 + ((i * 5) % 4) * 0.45, q = (u: number, y: number, t = 0): number[] => [Math.cos(a + t) * u, y, Math.sin(a + t) * u], e = q(r, 0, 0.3), y = p.under(e[0], e[2]); D.tube([q(0.1, 3.5 + (i % 3) * 0.35, 0), q(0.5, 3.2), q(r * 0.62, 2.0, 0.12), q(r * 0.86, 0.9, 0.24), [e[0], y - 0.15, e[2]]], [0.13, 0.17, 0.15, 0.11, 0.05], 7, c[i % 2], G); if (i % 2) D.tube([q(r * 0.6, 2.05, 0.12), q(r * 0.7, 1.2, 0.5), q(r * 0.95, p.under(...(q(r * 0.95, 0, 0.62).filter((_, n) => n !== 1) as [number, number])) - 0.1, 0.62)], [0.1, 0.08, 0.04], 6, c[0], G); p.post(e[0], e[2], 0.12, y, y + 1.2); }
}
/** The bison at the edge of the museum's prairie, dark bronze. Its posture is guessed. */
function bison(k: Kit) {
  const p = k.at(1295.7, -728.8, 2.4), y = p.under(0, 0); p.draw.box(0, y + 0.06, 0, 2.6, 0.3, 1.2, 0x9c958a, M.ROCK); p.block([[-1.2, -0.45], [1.2, -0.45], [1.2, 0.45], [-1.2, 0.45]], y, y + 1.6);
  k.slow('bison', p, function* (p) { p.frame(0, y + 0.2, 0); const c = new Clay(0.062, 0.08); c.egg([-0.45, 0.98, 0], [0.62, 0.36, 0.3]); c.egg([0.3, 1.16, 0], [0.58, 0.52, 0.36], { u: [0.1, 1, 0] }); c.egg([0.3, 1.55, 0], [0.34, 0.24, 0.18]); c.egg([0.92, 0.92, 0], [0.27, 0.32, 0.24], { u: [0.5, 1, 0] }); c.egg([1.05, 0.62, 0], [0.12, 0.16, 0.13]); c.bar([0.86, 0.6, 0], [0.84, 0.42, 0], 0.1, 0.05); for (const s of [1, -1]) { c.limb([[0.94, 1.12, s * 0.2], [0.96, 1.22, s * 0.36], [0.98, 1.38, s * 0.34]], [0.055, 0.05, 0.04]); c.limb([[0.42, 0.85, s * 0.2], [0.46, 0.45, s * 0.19], [0.46, 0.05, s * 0.19]], [0.19, 0.1, 0.075]); c.limb([[-0.8, 0.85, s * 0.18], [-0.86, 0.45, s * 0.18], [-0.8, 0.05, s * 0.18]], [0.18, 0.08, 0.07]); } c.limb([[-1.05, 1.1, 0], [-1.18, 0.8, 0], [-1.16, 0.55, 0]], [0.05, 0.04, 0.06]); yield* c.skin(p.draw, 0x4d3f30, 0, { deep: 0.45 }); });
}

export function art(g: Game) {
  const all: [string, number, number, number, number, (k: Kit) => void][] = [['curve', 1378.7, -685.6, 3, 380, curve], ['chevron', 1607.6, -1487.4, 6, 420, chevron], ['lostbird', 1313.1, -714.4, 2.5, 140, lostBird], ['lemontree', 1643.9, 539.4, 3, 220, lemonTree], ['starlight', 1187.7, -1449.6, 5, 280, starlight], ['parklions', 1148.8, -92.8, 2, 120, lions], ['firerelic', 1466, 784, 3, 120, relic], ['finial', 1152, 126, 2, 120, finial], ['kennison', 1283, 369, 3, 120, kennison], ['roots', 1309.2, -680.9, 4, 170, roots], ['bison', 1295.7, -728.8, 2.5, 150, bison]];
  for (const [id, x, z, r, far, f] of all) { clear(g, x, z, r); group(g, `lp-${id}`, x, z, far, f); }
}
