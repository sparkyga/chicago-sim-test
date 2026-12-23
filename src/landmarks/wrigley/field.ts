import * as THREE from 'three';
import { M } from '../../game/art';
import { lambert } from '../../render/materials';
import { C } from '../../world/classes';
import { FLOOD, FLOOD_GLSL } from './flood';
import { GRASS, STEP_OUT, split } from './ground';
import { Kit, PAINT, shade } from './kit';
import { AIM, DIAMOND, DUGOUTS, FENCE, FOUL, FT, HOME, OX, OZ, POLES, diamondY, fieldY, fromHome, type Dugout, type P2 } from './plan';

/** Rounded copy of a ring of corners. */
const smooth = (r: P2[], times = 2): P2[] => (times ? smooth(r.flatMap((p, i) => { const q = r[(i + 1) % r.length]; return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]] as P2[]; }), times - 1) : r);

/** Corner of a dugout: u metres along the wall from its first end, w metres away from the field. */
export const dugoutAt = (d: Dugout, u: number, w: number): P2 => { const l = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]); return [d.a[0] + ((d.b[0] - d.a[0]) / l) * u + d.n[0] * w, d.a[1] + ((d.b[1] - d.a[1]) / l) * u + d.n[1] * w]; };
export const dugoutLength = (d: Dugout) => Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]);

/** Edge of the turf: the walls, with bays where the dugout steps go down. */
function rim(): P2[] {
  const r: P2[] = FENCE.map((p): P2 => [p[0], p[1]]);
  for (let i = FOUL.length - 2; i > 0; i--) {
    const p = FOUL[i], d = DUGOUTS.find((q) => q.b[0] === p[0] && q.b[1] === p[1]);
    r.push([p[0], p[1]]);
    if (d) { const l = dugoutLength(d), s = d.step; for (const [u, w] of [[l, -STEP_OUT], [l - s, -STEP_OUT], [l - s, 0], [s, 0], [s, -STEP_OUT], [0, -STEP_OUT]]) r.push(dugoutAt(d, u, w)); }
  }
  return r;
}

/** Grass, dirt, chalk and mowing stripes, drawn from the distances of the rule book. Follows season, rain and snow like the parks do. */
function turfMaterial() {
  const f = (v: number) => v.toFixed(4), od = DIAMOND.onDeck;
  const m = lambert({
    name: 'wrigley-turf',
    vHead: 'attribute float zone;\nvarying float vZ;',
    vBegin: 'vZ = zone;',
    fHead: `varying float vZ;\nuniform vec3 uGrassTint;\n${FLOOD_GLSL}`,
    uniforms: { uFlood: FLOOD },
    color: `rm = vec4(flood(vWP, n), 1.0);
      vec2 q = w - vec2(${f(HOME.x)}, ${f(HOME.z)});
      float S = ${f(Math.sin(AIM))}, K = ${f(Math.cos(AIM))}, fw = q.x * S - q.y * K, r = q.x * K + q.y * S, a = (fw + r) * 0.70710678, b = (fw - r) * 0.70710678, B = ${f(90 * FT)};
      float px = max(length(fwidth(w)) * 0.7, 0.002), nz = (vnoise(w * 2.7) - 0.5) * 0.10 + (vnoise(w * 11.0) - 0.5) * 0.03, near = 1.0 - smoothstep(0.02, 0.10, px), mid = 1.0 - smoothstep(0.1, 0.5, px);
      // Edges are softened by how fast the distance itself changes, so a line stays sharp when one looks along it.
      #define COVER(d) clamp(0.5 - (d) / max(fwidth(d), 0.004), 0.0, 1.0)
      // Dirt: circle at the plate, mound, skin of the infield, paths to first and third.
      float lo = min(a, b), hi = max(a, b), d = length(vec2(fw - 0.3, r)) - ${f(DIAMOND.plateR)};
      d = min(d, length(vec2(fw - ${f(18.44 - 0.457)}, r)) - ${f(DIAMOND.moundR)});
      d = min(d, max(max(length(vec2(fw - 18.44, r)) - ${f(DIAMOND.dirtR)}, B - 0.9 - hi), -1.6 - lo));
      d = min(d, max(max(abs(lo) - 0.9, hi - B), -hi));
      float base = min(length(vec2(a - B, b - B)), length(vec2(hi - B, lo)));
      d = min(d, max(base - ${f(DIAMOND.plateR)}, -1.6 - lo));
      d += nz;
      float dirt = max(vZ, COVER(d));
      vec3 grass = vec3(0.150, 0.352, 0.078) * uGrassTint;
      float cut = 0.5 * (smoothstep(0.46, 0.54, abs(fract(r / 9.4) * 2.0 - 1.0)) + smoothstep(0.46, 0.54, abs(fract((a + 2.0) / 11.0) * 2.0 - 1.0)));
      grass *= 0.86 + 0.24 * cut + 0.06 * vnoise(w * 0.5) + 0.10 * mid * (vnoise(w * 2.3) - 0.5) + 0.22 * near * (vnoise(w * vec2(13.0, 11.0)) - 0.5);
      vec3 soil = mix(vec3(0.420, 0.205, 0.092), vec3(0.385, 0.180, 0.092), vZ) * (0.92 + 0.10 * vnoise(w * 0.45) + 0.06 * vnoise(w * 1.9) + near * (0.10 * (vnoise(w * 31.0) - 0.5) + 0.07 * (vnoise(w * 9.0 + 7.0) - 0.5)));
      vec3 c = mix(grass, soil, dirt);
      // Chalk: foul lines, runner's lane, batter's boxes, catcher's box, coaches' boxes.
      float chalk = 0.0;
      #define LINE(d, on) chalk = max(chalk, clamp(0.5 - (abs(d) - 0.05) / max(fwidth(d), 0.03), 0.0, 1.0) * (on))
      LINE(b + 0.05, step(1.75, a)); LINE(a + 0.05, step(1.75, b));
      LINE(b + 0.96, step(B * 0.5, a) * step(a, B)); LINE(a - B * 0.5, step(-0.96, b) * step(b, -0.05));
      vec2 bx = vec2(fw - 0.216, abs(r) - 0.978), bd = abs(bx) - vec2(0.914, 0.610);
      LINE(max(bd.x, bd.y), 1.0);
      LINE(abs(r) - 0.55, step(-2.45, fw) * step(fw, -0.75)); LINE(fw + 2.45, step(abs(r), 0.6));
      LINE(lo + 4.57, step(B - 6.1, hi) * step(hi, B)); LINE(hi - B, step(-4.57, lo) * step(lo, -3.2)); LINE(hi - B + 6.1, step(-4.57, lo) * step(lo, -3.2));
      c = mix(c, vec3(0.86, 0.85, 0.80), chalk * (0.80 + 0.20 * vnoise(w * 23.0)));
      // Mats where the next batter waits.
      float od = min(length(w - vec2(${f(od[0][0])}, ${f(od[0][1])})), length(w - vec2(${f(od[1][0])}, ${f(od[1][1])})));
      c = mix(c, mix(vec3(0.020, 0.052, 0.200), vec3(0.75), COVER(abs(od - 0.66) - 0.04)), COVER(od - 0.76));
      diffuseColor.rgb = weathered(c, n, w, 1.0);`,
  });
  m.userData.own = true;
  return m;
}

/** The playing surface: one mesh in the local frame, crowned, with the mound. */
export function turf(): THREE.Mesh {
  const pos: number[] = [], nrm: number[] = [], zone: number[] = [], idx: number[] = [], STEP = 8;
  const put = (x: number, z: number, y: number, h: (x: number, z: number) => number, k: number) => { const e = 0.2, l = [-(h(x + e, z) - h(x - e, z)) / (2 * e), 1, -(h(x, z + e) - h(x, z - e)) / (2 * e)], n = Math.hypot(l[0], 1, l[2]); pos.push(x - OX, y, z - OZ); nrm.push(l[0] / n, 1 / n, l[2] / n); zone.push(k); return zone.length - 1; };
  const V = (r: P2[]) => r.map((p) => new THREE.Vector2(p[0], p[1])), grass = smooth(GRASS), edge = rim();
  for (const [k, contour, holes] of [[0, grass, []], [1, edge, [grass]]] as [number, P2[], P2[][]][]) {
    const all = [...contour, ...holes.flat()];
    for (const t of THREE.ShapeUtils.triangulateShape(V(contour), holes.map(V))) {
      const p = t.map((i) => all[i]), flip = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]) > 0;
      if (flip) p.reverse();
      // Cut into a grid so that the crown is smooth.
      let list = [p.map((q) => [q[0], 0, q[1]])];
      const X = p.map((q) => q[0]), Z = p.map((q) => q[1]);
      for (let x = Math.ceil(Math.min(...X) / STEP) * STEP; x < Math.max(...X); x += STEP) list = list.flatMap((c) => split(c, x, -4000, x, -2000));
      for (let z = Math.ceil(Math.min(...Z) / STEP) * STEP; z < Math.max(...Z); z += STEP) list = list.flatMap((c) => split(c, -1000, z, 0, z));
      for (const c of list) { const o = c.map((q) => put(q[0], q[2], fieldY(q[0], q[2]), fieldY, k)); for (let i = 1; i + 1 < o.length; i++) idx.push(o[0], o[i], o[i + 1]); }
    }
  }
  const [mx, mz] = DIAMOND.mound, N = 30, R = [0, 0.8, 1.2, 1.6, 2, 2.4, DIAMOND.moundR, DIAMOND.moundR + 0.12], first = zone.length;
  R.forEach((r, j) => { for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, x = mx + Math.cos(a) * r, z = mz + Math.sin(a) * r; put(x, z, diamondY(x, z) + (j === R.length - 1 ? -0.03 : 0.006), diamondY, 1); if (i && j) { const o = first + j * (N + 1) + i; idx.push(o - N - 2, o, o - 1, o - N - 2, o - N - 1, o); } } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('zone', new THREE.Float32BufferAttribute(zone, 1)); g.setIndex(idx);
  const m = new THREE.Mesh(g, turfMaterial());
  m.receiveShadow = true;
  return m;
}

/** Bases, plate, rubber, foul poles and the dugouts. */
export function fieldFittings(): Kit {
  const K = new Kit(), D = K.draw, turn = Math.PI / 2 - AIM; // +x of a model points to centre field
  const bag = (p: P2, s: number, h: number, a = turn + Math.PI / 4) => { D.at(p[0] - OX, diamondY(p[0], p[1]), p[1] - OZ, a).box(0, h / 2, 0, s, h, s, 0xf6f4ec, 0, 'b'); D.at(0, 0, 0, 0); };
  for (const [a, b] of [[90 * FT - 0.23, 0.23], [0.23, 90 * FT - 0.23]]) bag(fromHome((a + b) * Math.SQRT1_2, (a - b) * Math.SQRT1_2), 0.46, 0.09); // first and third lie inside the lines
  bag(DIAMOND.second, 0.46, 0.09);
  // Home plate: a pentagon with its tip to the back.
  { const y = fieldY(HOME.x, HOME.z), c = [[0, 0], [0.216, 0.216], [0.432, 0.216], [0.432, -0.216], [0.216, -0.216]].map(([f, r]) => { const p = fromHome(f, r); return [p[0] - OX, p[1] - OZ]; }), q = (i: number, h: number) => [c[i][0], y + h, c[i][1]];
    D.quad(q(0, 0.02), q(1, 0.02), q(2, 0.02), q(3, 0.02), 0xf6f4ec); D.quad(q(0, 0.02), q(3, 0.02), q(4, 0.02), q(4, 0.02), 0xf6f4ec);
    for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; D.quad(q(i, -0.03), q(j, -0.03), q(j, 0.02), q(i, 0.02), 0xd9d6cc, 0, true); } }
  { const p = DIAMOND.rubber; D.at(p[0] - OX, diamondY(p[0], p[1]), p[1] - OZ, turn).box(0.076, 0.012, 0, 0.152, 0.05, 0.61, 0xf6f4ec, 0, 'b'); D.at(0, 0, 0, 0); }
  // Foul poles with the wire screen on the fair side.
  POLES.forEach((p, i) => {
    const x = p.x - OX, z = p.z - OZ, y = fieldY(p.x, p.z), Y = 0xf2c230, side = fromHome(0, i ? -1 : 1), u = [side[0] - HOME.x, side[1] - HOME.z];
    D.cyl(x, z, y - 0.2, y + p.h, 0.16, 0.12, 10, Y); K.post(x, z, 0.18, y - 1, y + p.h);
    const s = (o: number, h: number) => [x + u[0] * o, y + h, z + u[1] * o];
    K.thin.quad(s(0.14, 5.2), s(0.75, 5.2), s(0.75, p.h - 0.2), s(0.14, p.h - 0.2), Y, M.CHAINLINK);
    D.beam(s(0.75, 5.2), s(0.75, p.h - 0.2), 0.05, Y); for (const h of [5.2, 9.7, 14.2, p.h - 0.2]) D.beam(s(0.1, h), s(0.75, h), 0.05, Y);
  });
  for (const d of DUGOUTS) dugout(K, d);
  return K;
}

function dugout(K: Kit, d: Dugout) {
  const L = dugoutLength(d), D = K.draw, W = (u: number, w: number, y: number) => { const p = dugoutAt(d, u, w); return [p[0] - OX, y, p[1] - OZ]; }, G = (u: number, w: number) => { const p = dugoutAt(d, u, w); return fieldY(p[0], p[1]); };
  const wall = shade(PAINT.steel, 0.95), floor = shade(PAINT.wood, 0.75), dep = d.depth, s = d.step, F = d.floor, top = d.roof, th = 0.16, soffit = top - th;
  // u runs along the wall and w away from the field, so (u, w, up) is left-handed for one of the two dugouts and right-handed for the other: both have n on their left.
  const flat = (u0: number, u1: number, w0: number, w1: number, y: number, c: number, m = 0, up = true) => { const q = [W(u0, w1, y), W(u0, w0, y), W(u1, w0, y), W(u1, w1, y)]; if (faceUp(q) !== up) q.reverse(); D.quad(q[0], q[1], q[2], q[3], c, m); };
  const upright = (u0: number, w0: number, u1: number, w1: number, y0: number, y1: number, c: number, m = 0, y0b = y0, y1b = y1) => { const q = [W(u0, w0, y0), W(u1, w1, y0b), W(u1, w1, y1b), W(u0, w0, y1)]; D.quad(q[0], q[1], q[2], q[3], c, m, true); };
  flat(0, L, STEP_OUT, dep, F, floor, M.BOARDS); flat(s, L - s, 0.18, STEP_OUT, F, floor, M.BOARDS);
  upright(0, dep, L, dep, F, soffit, wall, M.BOARDS);
  for (const u of [0.01, L - 0.01]) upright(u, -STEP_OUT, u, dep, F, G(u, -STEP_OUT), PAINT.creamDark, M.CONCRETE, F, soffit);
  // Front below the grass between the steps, with a padded rail.
  upright(s, 0, L - s, 0, F, G(L / 2, 0) + 0.12, PAINT.creamDark, M.CONCRETE); upright(s, 0.18, L - s, 0.18, F, G(L / 2, 0) + 0.12, PAINT.creamDark, M.CONCRETE); flat(s, L - s, 0, 0.18, G(L / 2, 0) + 0.12, PAINT.creamDark, M.CONCRETE);
  for (const u of [s, L - s]) upright(u, -STEP_OUT, u, 0.18, F, G(u, -STEP_OUT) + 0.005, PAINT.creamDark, M.CONCRETE, F, G(u, 0) + 0.12);
  { const n = 8, h = G(L / 2, 0) + 1.02; for (let i = 0; i <= n; i++) { const u = s + ((L - 2 * s) * i) / n; K.bar(W(u, 0.09, G(u, 0)), W(u, 0.09, h), 0.06, PAINT.steel); } K.bar(W(s, 0.09, h), W(L - s, 0.09, h), 0.16, shade(PAINT.steel, 0.8), M.FABRIC, 3); K.bar(W(s, 0.09, h - 0.42), W(L - s, 0.09, h - 0.42), 0.05, PAINT.steel, 0, 3); }
  const c = (u: number, w: number): [number, number] => { const p = W(u, w, 0); return [p[0], p[2]]; };
  K.block([c(s, 0), c(L - s, 0), c(L - s, 0.18), c(s, 0.18)], F - 0.5, G(L / 2, 0) + 1.1);
  // Steps at both ends.
  for (const u0 of [0, L - s]) {
    const n = 6, y0 = G(u0 + s / 2, -STEP_OUT), run = (STEP_OUT * 2) / n, rise = (y0 - F) / n;
    for (let i = 0; i < n; i++) { const w = -STEP_OUT + run * i, y = y0 - rise * (i + 1); flat(u0, u0 + s, w, w + run, y, PAINT.concrete, M.CONCRETE); upright(u0, w, u0 + s, w, y, y + rise, shade(PAINT.concrete, 0.8), M.CONCRETE); if (w + run > 0.2 && y > F + 0.01) upright(u0 || s, Math.max(w, 0.18), u0 || s, w + run, F, y, shade(PAINT.concrete, 0.85), M.CONCRETE); }
  }
  // Roof, with the bench, bat rack and a row of hooks below it.
  flat(-0.15, L + 0.15, 0.1, dep + 0.3, top, PAINT.steel); flat(-0.15, L + 0.15, 0.1, dep + 0.3, soffit, shade(PAINT.cream, 0.5), M.BOARDS, false);
  upright(-0.15, 0.1, L + 0.15, 0.1, soffit, top, PAINT.steel); upright(-0.15, dep + 0.3, L + 0.15, dep + 0.3, F, top, wall); for (const u of [-0.15, L + 0.15]) upright(u, 0.1, u, dep + 0.3, soffit, top, PAINT.steel);
  for (const u of [-0.15, L + 0.15]) upright(u, 0.1, u, dep + 0.3, F, soffit, PAINT.brick, M.BRICK); // from inside the low wall, which may meet it at an angle
  K.floors.quad(...([[-0.15, 0.1], [L + 0.15, 0.1], [L + 0.15, dep + 0.3], [-0.15, dep + 0.3]].map(([u, w]) => { const p = dugoutAt(d, u, w); return [p[0], top, p[1]]; }) as [number[], number[], number[], number[]]), th, C.BUILDING);
  for (let u = s + 0.9; u < L - s; u += 4.2) { const p = W(u, 0.3, 0); D.cyl(p[0], p[2], F, soffit, 0.06, 0.06, 8, PAINT.steel, 0, false); K.post(p[0], p[2], 0.08, F, soffit); }
  const bench = (w: number, y: number, dw: number, h: number, u0 = s * 0.4, u1 = L - s * 0.4, col = PAINT.wood) => { flat(u0, u1, w, w + dw, y + h, col, M.BOARDS); upright(u0, w, u1, w, y, y + h, col, M.BOARDS); upright(u0, w + dw, u1, w + dw, y, y + h, col, M.BOARDS); for (const u of [u0, u1]) upright(u, w, u, w + dw, y, y + h, col, M.BOARDS); };
  bench(dep - 0.85, F + 0.36, 0.42, 0.08); bench(dep - 0.36, F + 0.62, 0.06, 0.4);
  for (let i = 0; i <= 8; i++) { const u = s * 0.4 + 0.3 + ((L - s * 0.8 - 0.6) * i) / 8; upright(u, dep - 0.8, u, dep - 0.35, F, F + 0.38, PAINT.steel); K.bar(W(u, dep - 0.33, F), W(u, dep - 0.33, F + 0.64), 0.05, PAINT.steel); } // the last one holds the back
  K.block([c(s * 0.4, dep - 0.85), c(L - s * 0.4, dep - 0.85), c(L - s * 0.4, dep - 0.28), c(s * 0.4, dep - 0.28)], F - 0.5, F + 0.44);
  for (const [a, b, e, g] of [[0, dep, L, dep], [-0.1, -STEP_OUT, -0.1, dep], [L + 0.1, -STEP_OUT, L + 0.1, dep]] as const) K.block([c(a, b), c(e, g), c(e + (a === e ? 0.12 : 0), g + (b === g ? 0.12 : 0)), c(a + (a === e ? 0.12 : 0), b + (b === g ? 0.12 : 0))], F - 0.5, a === e ? G(a, 0) + 0.02 : soffit);
  for (const u of [-0.1, L + 0.1]) K.block([c(u, 0.45), c(u, dep), c(u + 0.05, dep), c(u + 0.05, 0.45)], F - 0.5, soffit);
}
/** Does this quad of local corners face up? */
const faceUp = (q: number[][]) => { const u = [q[2][0] - q[0][0], q[2][2] - q[0][2]], v = [q[3][0] - q[1][0], q[3][2] - q[1][2]]; return u[1] * v[0] - u[0] * v[1] > 0; };
