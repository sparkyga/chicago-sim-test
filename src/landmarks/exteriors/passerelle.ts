import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { box, SERIF, write, type Kit, type Place } from './kit';

/** Lincoln Park Passerelle, the footbridge over DuSable Lake Shore Drive at North Avenue Beach, from 1940. Two welded ribs 187 feet
 *  from pin to pin, a deck that hangs from them over the road, and hairpin ramps and stairs of thin concrete at both ends.
 *  Span, rise, taper, spacing of the hangers and the arc of the deck follow the engineering record, the plan follows the map. */
type P3 = [number, number, number];
type P2 = [number, number];

const STEEL = 0xbccddc, PALE = 0xd9e3ea, IRON = 0x23282c, STONE = 0xd4cab6, SHADE = 0xb8ae9a, WALK = 0xada495;
/** From the middle to a pin, height of the pins above the lake, rise of the ribs, middle of the deck, and its arc. */
const HALF = 28.5, PIN = 5, RISE = 7.62, TOP = 9.3, ARC = 1.83;
/** Metres between two hangers, middle line of a rib, half the width of the deck, and where the steps and ramps begin. */
const STEP = 2.54, RIB = 2.08, WIDE = 1.86, END = 33;
/** Middle of the span, and its heading: +x points at the lake. It stands a step further out than on the map, so that the trail fits under the arch. */
export const PASSERELLE = { x: 1861.12, z: 516.43, a: 0.3784 };

const rib = (x: number) => PIN + RISE * (1 - (x / HALF) ** 2), thick = (x: number) => 0.41 + 0.29 * Math.min(1, Math.abs(x) / HALF);
export const deck = (x: number) => TOP - ARC * (x / HALF) ** 2;

/** Pipe railing through points on the ground, with its rails at these heights. Solid, `over` metres up, so that a jump does not end on the road below. */
export function pipes(p: Place, pts: P3[], heights = [1.08, 0.82, 0.55, 0.28], color = IRON, posts = 1.6, over = 2.4) {
  const D = p.draw;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / posts)), at = (t: number, h: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t];
    for (const [k, h] of heights.entries()) D.beam(at(0, h), at(1, h), k ? 0.034 : 0.055, color);
    for (let j = 0; j < n + (i + 2 === pts.length ? 1 : 0); j++) D.beam(at(j / n, -0.04), at(j / n, heights[0]), 0.05, color);
    p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.25, Math.max(a[1], b[1]) + over, over > heights[0] + 0.1);
  }
}

/** Slab of concrete along a middle line, `w` wide, to walk on, with the shadow line along its edges that the cast parapets have. */
function slab(p: Place, line: P3[], w: number, cls: number = C.PAVED) {
  const D = p.draw, n = line.length, side = (i: number, s: number): P3 => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]), h = (w / 2) * s; return [line[i][0] - ((b[2] - a[2]) / l) * h, line[i][1], line[i][2] + ((b[0] - a[0]) / l) * h]; };
  const low = (q: P3, d: number): P3 => [q[0], q[1] - d, q[2]], W = (q: P3) => p.world(...q);
  for (let i = 0; i + 1 < n; i++) {
    const [a, b, c, d] = [side(i, 1), side(i + 1, 1), side(i + 1, -1), side(i, -1)];
    D.quad(a, b, c, d, WALK, M.CONCRETE); D.quad(low(d, 0.42), low(c, 0.42), low(b, 0.42), low(a, 0.42), SHADE);
    for (const [q, r] of [[b, a], [d, c]]) { D.quad(low(r, 0.42), low(q, 0.42), q, r, STONE, M.CONCRETE); }
    p.floors.quad(W(a), W(b), W(c), W(d), 0.3, cls);
  }
  return side;
}

export function passerelle(k: Kit) {
  const p = k.at(PASSERELLE.x, PASSERELLE.z, PASSERELLE.a, 0), D = p.draw, W = (x: number, y: number, z: number) => p.world(x, y, z);
  // The ribs: hollow boxes that grow thinner toward the pin in the middle.
  const N = 24, X = Array.from({ length: N + 1 }, (_, i) => -HALF + (2 * HALF * i) / N);
  for (const s of [1, -1]) {
    const at = (x: number, e: number, z: number): P3 => { const m = (-2 * RISE * x) / HALF ** 2, l = Math.hypot(1, m), t = (thick(x) / 2) * e; return [x - (m / l) * t, rib(x) + t / l, s * RIB + z * 0.16]; };
    for (let i = 0; i < N; i++) {
      const a = X[i], b = X[i + 1];
      for (const q of [1, -1]) { const u = q > 0 ? a : b, v = q > 0 ? b : a; D.quad(at(u, -1, q), at(v, -1, q), at(v, 1, q), at(u, 1, q), STEEL, M.GLOSS); }
      D.quad(at(a, 1, 1), at(b, 1, 1), at(b, 1, -1), at(a, 1, -1), PALE, M.GLOSS); D.quad(at(a, -1, -1), at(b, -1, -1), at(b, -1, 1), at(a, -1, 1), 0x93a3b1);
      for (const [u, v] of [[a, (a + b) / 2], [(a + b) / 2, b]]) p.block([[u, s * RIB - 0.16], [v, s * RIB - 0.16], [v, s * RIB + 0.16], [u, s * RIB + 0.16]], Math.min(rib(u), rib(v)) - 0.33, Math.max(rib(u), rib(v)) + 0.3);
    }
    D.box(0, rib(0), s * RIB, 0.16, 0.5, 0.4, 0x8d9ca9); // the pin in the middle
    // Hangers over the road, with thin rods crossed between them, and struts where the deck passes over the ribs.
    for (let i = -8; i <= 8; i++) {
      const x = i * STEP, y = deck(x) - 0.42, t = rib(x) - thick(x) / 2;
      D.box(x, (y + t) / 2, s * (RIB - 0.02), 0.13, t - y, 0.11, PALE);
      if (i < 8) { const u = x + STEP, z = s * (RIB - 0.08); D.beam([x + 0.05, deck(x) - 0.3, z], [u - 0.05, rib(u) - thick(u) / 2, z], 0.036, IRON); D.beam([x + 0.05, rib(x) - thick(x) / 2, z], [u - 0.05, deck(u) - 0.3, z], 0.036, IRON); }
    }
    for (const x of [9, 10, 11].flatMap((i) => [i * STEP, -i * STEP])) D.box(x, (rib(x) + deck(x)) / 2, s * (RIB - 0.12), 0.16, deck(x) - 0.2 - rib(x), 0.14, STEEL);
    // Feet of concrete that hold the pins.
    for (const e of [1, -1]) { const g = Math.min(p.under(e * HALF, s * RIB), p.under(e * (HALF + 1), s * RIB)); p.box(e * (HALF + 0.55), (g + PIN) / 2 - 0.1, s * RIB, 1.9, PIN - g + 0.5, 0.86, STONE, M.CONCRETE, 'b'); }
  }
  // Bracing over people's heads: one cross in every field.
  for (let i = -5; i < 5; i++) { const a = i * STEP, b = a + STEP; for (const s of [1, -1]) D.beam([a, rib(a) - 0.04, -s * RIB], [b, rib(b) - 0.04, s * RIB], 0.13, STEEL); }
  // The deck: a steel grid filled with concrete, on beams at every hanger, with a curb on both sides.
  const M0 = Array.from({ length: 27 }, (_, i) => (i === 0 ? -END : i === 26 ? END : (i - 13) * STEP));
  for (let i = 0; i < 26; i++) {
    const a = M0[i], b = M0[i + 1], ya = deck(a), yb = deck(b), out = Math.abs((a + b) / 2) > HALF, edge = out ? STONE : STEEL, th = out ? 0.42 : 0.3;
    D.quad([a, ya, WIDE], [b, yb, WIDE], [b, yb, -WIDE], [a, ya, -WIDE], WALK, out ? M.CONCRETE : M.TILE); D.quad([a, ya - th + 0.08, -WIDE], [b, yb - th + 0.08, -WIDE], [b, yb - th + 0.08, WIDE], [a, ya - th + 0.08, WIDE], out ? SHADE : 0x8494a2);
    for (const s of [1, -1]) {
      const [u, v, yu, yv] = s > 0 ? [a, b, ya, yb] : [b, a, yb, ya], z = s * WIDE;
      D.quad([u, yu - th, z], [v, yv - th, z], [v, yv + 0.1, z], [u, yu + 0.1, z], edge, out ? M.CONCRETE : 0);
      D.quad([u, yu + 0.1, z], [v, yv + 0.1, z], [v, yv + 0.1, z - s * 0.13], [u, yu + 0.1, z - s * 0.13], 0xb3aa9b, M.CONCRETE); D.quad([v, yv, z - s * 0.13], [u, yu, z - s * 0.13], [u, yu + 0.1, z - s * 0.13], [v, yv + 0.1, z - s * 0.13], 0xb3aa9b, M.CONCRETE);
    }
    if (!out) D.box(b, yb - 0.32, 0, 0.14, 0.24, RIB * 2, 0x8d9ca9);
    p.floors.quad(W(a, ya, -WIDE), W(b, yb, -WIDE), W(b, yb, WIDE), W(a, ya, WIDE), 0.3, C.DECK);
  }
  for (const s of [1, -1]) pipes(p, M0.map((x): P3 => [x, deck(x), s * (WIDE - 0.05)]), [1.08, 0.86, 0.64, 0.42, 0.2], IRON, STEP);
  // Both ends: steps on the north side that turn on a round landing, and a ramp on the south side that comes back beside itself.
  const y0 = deck(END), slope = (e: number, far: number, back: number) => {
    // `e` is -1 for the park and 1 for the beach, `far` where the ramp turns, `back` where it reaches the ground.
    const g = p.under(e * back, 4) + 0.02, R = 1.34, zc = 2.62, legs = [far - END, Math.PI * R, far - back], all = legs[0] + legs[1] + legs[2], y = (d: number) => y0 + ((g - y0) * d) / all, line: P3[] = [];
    for (let i = 0, n = Math.round(legs[0] / 2); i < n; i++) line.push([e * (END + (legs[0] * i) / n), y((legs[0] * i) / n), zc - R]);
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; line.push([e * (far + Math.sin(a) * R), y(legs[0] + (legs[1] * i) / 8), zc - Math.cos(a) * R]); }
    for (let i = 1, n = Math.round(legs[2] / 2); i <= n; i++) line.push([e * (far - (legs[2] * i) / n), y(legs[0] + legs[1] + (legs[2] * i) / n), zc + R]);
    const side = slab(p, line, 2.5, C.TRAIL), n = line.length, turn = Math.round(legs[0] / 2);
    // What carries it: walls across the ramp that are narrow at the foot, and solid concrete where it is low.
    let solid = false;
    for (let i = 0; i + 1 < n; i++) {
      const a = line[i], b = line[i + 1], h = Math.max(a[1] - p.under(a[0], a[2]), b[1] - p.under(b[0], b[2])), q = [side(i, 1), side(i + 1, 1), side(i + 1, -1), side(i, -1)], y1 = Math.min(a[1], b[1]) - 0.12, G = Math.min(...q.map((v) => p.under(v[0], v[2]))) - 0.5;
      if (h < 1.5) {
        for (const [u, v] of [[q[1], q[0]], [q[3], q[2]], ...(solid ? [] : [[q[0], q[3]]])]) D.quad([v[0], G, v[2]], [u[0], G, u[2]], [u[0], u[1] - 0.4, u[2]], [v[0], v[1] - 0.4, v[2]], STONE, M.CONCRETE);
        solid = true; if (y1 > G) p.block(q.map((v): P2 => [v[0], v[2]]), G, y1);
      }
      else if (i < turn && i % 2 === 1) { // a pier: flush with the edge toward the city, cut away below on the other
        const x = a[0], w = 0.27, out = 2.57, zi = 0.03, zf = 1.5, y = a[1] - 0.4, foot = p.under(x, 1) - 0.4, f = (z: number, Y: number, s: number): P3 => [x + s * w, Y, z];
        for (const s of [1, -1]) { const u = [f(out, foot, s), f(zf, foot, s), f(zi, y, s), f(out, y, s)]; D.quad(u[0], u[1], u[2], u[3], STONE, M.CONCRETE, false); }
        D.quad(f(out, foot, -1), f(out, foot, 1), f(out, y, 1), f(out, y, -1), STONE, M.CONCRETE); D.quad(f(zf, foot, 1), f(zf, foot, -1), f(zi, y, -1), f(zi, y, 1), SHADE, M.CONCRETE);
        p.block([[x - w, zf - 0.5], [x + w, zf - 0.5], [x + w, out], [x - w, out]], foot, y);
      } else if (i >= turn && h > 1.5 && i % 3 === 0) { const g2 = p.under(a[0], a[2]) - 0.4; D.cyl(a[0], a[2], g2, a[1] - 0.4, 0.34, 0.72, 10, STONE, M.CONCRETE); p.post(a[0], a[2], 0.5, g2, a[1] - 0.4); }
    }
    const edge = (s: number, from = 0, to = n) => line.slice(from, to).map((_, i): P3 => { const q = side(i + from, s), m = line[i + from], l = Math.hypot(q[0] - m[0], q[2] - m[2]); return [q[0] + ((m[0] - q[0]) / l) * 0.07, q[1], q[2] + ((m[2] - q[2]) / l) * 0.07]; });
    // Rail along the outer edge all the way, and one between the two legs.
    pipes(p, edge(-e)); pipes(p, edge(e, 0, turn + 1)); pipes(p, edge(e, turn + 8)); pipes(p, [[e * END, y0, WIDE - 0.05], [e * END, y0, zc - R + 1.18]]);
    // The steps. Down to the landing, round, and on down beside the bridge.
    const run = 2.3, x1 = END + run, yl = y0 - 1.36, g1 = p.under(e * (x1 - 2.9), -3.05) + 0.02, r = 2.02, zl = -2.0;
    p.stairs(e * END, y0, -0.95, e * x1, yl, -0.95, 1.7, WALK, M.CONCRETE, C.STEPS); p.stairs(e * x1, yl, -3.05, e * (x1 - 2.9), g1, -3.05, 1.7, WALK, M.CONCRETE, C.STEPS);
    const arc = Array.from({ length: 11 }, (_, i): P2 => { const a = (i / 10) * Math.PI; return [e * (x1 + Math.sin(a) * r), zl - Math.cos(a) * r * e]; });
    for (let i = 0; i < 10; i++) { const [a, b] = [arc[i], arc[i + 1]], c: P2 = [e * x1, zl], up = [[c[0], yl, c[1]], [a[0], yl, a[1]], [b[0], yl, b[1]]]; D.quad(up[0], up[2], up[1], up[1], WALK, M.CONCRETE); D.quad([c[0], yl - 0.3, c[1]], [a[0], yl - 0.3, a[1]], [b[0], yl - 0.3, b[1]], [b[0], yl - 0.3, b[1]], SHADE); D.quad([b[0], yl - 0.3, b[1]], [a[0], yl - 0.3, a[1]], [a[0], yl, a[1]], [b[0], yl, b[1]], STONE, M.CONCRETE); p.floors.tri3(W(up[0][0], yl, up[0][2]), W(a[0], yl, a[1]), W(b[0], yl, b[1]), 0.3, C.STEPS); }
    const gl = p.under(e * (x1 + 0.7), zl); D.cyl(e * (x1 + 0.62), zl, gl - 0.4, yl - 0.28, 0.52, 1.18, 14, STONE, M.CONCRETE, false); p.post(e * (x1 + 0.62), zl, 0.7, gl - 0.5, yl - 0.3);
    pipes(p, arc.map(([x, z]): P3 => [x - e * 0.04, yl, z]), undefined, IRON, 1.2); pipes(p, [[e * END, y0, -0.08], [e * x1, yl, -0.08]]); pipes(p, [[e * END, y0, -1.82], [e * x1, yl, -1.82]]);
    pipes(p, [[e * x1, yl, -3.9], [e * (x1 - 2.9), g1, -3.9]]); pipes(p, [[e * x1, yl, -2.2], [e * (x1 - 2.9), g1, -2.2]]);
    // The abutment under the end of the deck, stepped at its corners.
    for (const [a, b, w] of [[HALF + 1.4, END - 0.1, 1.5], [HALF + 1.9, END - 0.6, 1.72]] as const) { const m = (a + b) / 2, gm = Math.min(p.under(e * a, 0), p.under(e * b, 0)) - 0.4, yt = deck(b) - 0.38; D.box(e * m, (gm + yt) / 2, 0, b - a, yt - gm, w * 2, w > 1.6 ? STONE : SHADE, M.CONCRETE, 'b'); }
    p.block([[e * (HALF + 1.4), -1.7], [e * (END - 0.1), -1.7], [e * (END - 0.1), 1.7], [e * (HALF + 1.4), 1.7]], p.under(e * 31, 0) - 0.5, deck(END) - 0.4);
  };
  slope(-1, 50, 32.6); slope(1, 58, 50.4);
  // A plate at the foot of the ramp in the park.
  const x = -36.4, z = 5.75, g = p.under(x, z);
  p.box(x, g + 0.5, z - 0.06, 0.07, 1.2, 0.07, IRON); D.box(x, g + 1.32, z - 0.04, 1.13, 0.7, 0.04, IRON);
  p.board(1.05, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#2f4a45'); write(c, 'LINCOLN PARK PASSERELLE', w / 2, h * 0.2, w * 0.88, h * 0.15, '#f1e6c4', { font: SERIF, weight: 700 }); ['1940. A museum in New York put it among', 'the best structures in the country.', 'It is still too low for trucks.'].forEach((t, i) => write(c, t, w / 2, h * (0.44 + i * 0.19), w * 0.88, h * 0.115, '#f1e6c4', { font: SERIF, weight: 400 })); }, x, g + 1.32, z, { a: -Math.PI / 2, px: 300 });
}

/** Trees and furniture that the map has under the bridge and its ramps. */
export function clearPasserelle(g: Game) {
  const { x, z, a } = PASSERELLE, c = Math.cos(a), s = Math.sin(a), at = (u: number, v: number): P2 => [x + u * c + v * s, z - u * s + v * c];
  g.world.clearing([at(-54, -4.5), at(62, -4.5), at(62, 7), at(-54, 7)], { cars: false });
}
