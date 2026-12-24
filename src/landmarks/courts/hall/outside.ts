import * as THREE from 'three';
import { M } from '../../../game/art';
import type { Builder } from '../../../game/builder';
import type { Shape } from '../../../world/build/shape';
import { Face, facing, type Hole, type P3, type Prints, rod, words } from '../../shows/kit';
import { deck, DOOR, FALL, IN, LOBBY, OUT, PASS, RIDGE, roof, slice, SKIN, sloped, type Spot, TOP } from './plan';

export const BRICK = 0x9f5e49, PIER = 0x8c4f3e, FILL = 0xb98a6f, STONE = 0xd8cfbb, SIDING = 0xd9d6ca, TRIM = 0x2f5445, ROOF = 0x9aa2a2, CREAM = '#f1ead6', GREEN = '#27493c';
/** Where the walls begin, well below the ground, the top of their concrete foot, and where the brick ends in the gables. */
const FOOT = -2.1, PLINTH = -0.34, BAND = 3.72, DEEP = 0.14, OVER = 0.34;
/** Factory windows, bricked up long ago. On the street side two rows of glass blocks were left at the top. */
export const SILL = 0.5, HEAD = 3.32, BLOCKS = 2.6;
type C2 = CanvasRenderingContext2D;

/** A tennis ball, as everybody draws it. */
export function ball(c: C2, x: number, y: number, r: number, line = '#fbfaf0', fill = '#d9e04a') {
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); c.clip();
  c.strokeStyle = line; c.lineWidth = r * 0.13;
  for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 1.18, y - s * r * 0.3, r * 0.82, 0, 7); c.stroke(); }
  c.restore();
}
/** Paint that has been out in the weather: small chips of the wall come through. */
function worn(c: C2, w: number, h: number, wall: string, n: number, seed: number) {
  let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  c.fillStyle = wall; c.globalAlpha = 0.42;
  for (let i = 0; i < n; i++) { const s = 0.6 + r() * r() * 3.4; c.fillRect(r() * w, Math.floor(r() * h / 5) * 5, s * 2.2, Math.min(4, s)); }
  c.globalAlpha = 1;
}

/** Walls, roof and entrance of the hall as the street sees them, and everything solid about them. */
export function outside(B: Builder, art: Prints) {
  const D = B.draw, sides = OUT.map((a, i) => { const b = OUT[(i + 1) % OUT.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), rx = (b[0] - a[0]) / L; return { F: new Face(D, a[0], 0, a[1], rx, (b[1] - a[1]) / L), L, x: (u: number) => a[0] + rx * u }; });
  const [west, south1, step1, south2, step2, south3, east, slant, north, cut] = sides;

  /** One wall: brick with openings, its foot, and above the eaves the pale sheets of the gable. */
  const wall = ({ F, L, x }: (typeof sides)[number], holes: Hole[], gable: boolean) => {
    const top = gable ? BAND : Math.min(deck(x(0)), deck(x(L)));
    F.wall(0, FOOT, L, top, 0, holes, BRICK, M.BRICK, DEEP, PIER, M.BRICK);
    for (const [a, b] of spans(0, L, holes.filter((h) => h.v0 < PLINTH + 0.1))) F.bar(a, FOOT, b, PLINTH, 0, 0.05, 0xb3ada0, M.CONCRETE, 'b');
    if (!gable) return;
    F.bar(-0.03, BAND, L + 0.03, BAND + 0.2, 0, 0.07, STONE, M.STONE);
    const at = (u: number) => deck(x(u)), us = [0, L], k = (RIDGE - x(0)) / ((x(L) - x(0)) / L);
    if (k > 0 && k < L) us.push(k);
    for (const s of [-1, 1]) { const q = (RIDGE + (s * (TOP - SKIN - BAND - 0.2)) / FALL - x(0)) / ((x(L) - x(0)) / L); if (q > 0 && q < L) us.push(q); } // where the gable runs out
    us.sort((p, q) => p - q);
    for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [us[i], us[i + 1]], lo = BAND + 0.2; if (at((a + b) / 2) > lo + 0.01) D.quad(F.p(a, lo), F.p(b, lo), F.p(b, Math.max(lo, at(b))), F.p(a, Math.max(lo, at(a))), SIDING, M.CORRUGATED); }
  };
  /** Fill an old window: brick of another firing below, glass blocks above if there are any left. */
  const fill = ({ F }: (typeof sides)[number], u0: number, u1: number, glass: boolean) => {
    const mid = glass ? BLOCKS : HEAD, n = 3;
    F.rect(u0, SILL, u1, mid, -DEEP, FILL, M.BRICK);
    F.bar(u0 - 0.1, SILL - 0.13, u1 + 0.1, SILL, -DEEP, 0.07, STONE); F.bar(u0 - 0.16, HEAD, u1 + 0.16, HEAD + 0.2, 0, 0.025, TRIM);
    for (let i = 1; i < n; i++) { const u = u0 + ((u1 - u0) * i) / n; F.bar(u - 0.05, SILL, u + 0.05, mid, -DEEP, -DEEP + 0.03, 0xa67a61, M.BRICK, 'tb'); }
    if (!glass) return;
    F.bar(u0, BLOCKS - 0.06, u1, BLOCKS + 0.03, -DEEP, -0.06, STONE);
    F.rect(u0, BLOCKS + 0.03, u1, HEAD, -0.1, 0x9fb9ba, M.WINDOW);
    const b = 0.225, k = Math.round((u1 - u0) / b); // the joints between the blocks
    for (let i = 0; i <= k; i++) { const u = u0 + ((u1 - u0) * i) / k; F.rect(u - 0.012, BLOCKS + 0.03, u + 0.012, HEAD, -0.092, 0xc9c6ba); }
    for (const v of [BLOCKS + 0.255, BLOCKS + 0.48]) F.rect(u0, v - 0.012, u1, v + 0.012, -0.092, 0xc9c6ba);
  };
  const pier = ({ F }: (typeof sides)[number], u: number, top: number, w = 0.3) => { F.bar(u - w, FOOT, u + w, top, 0, 0.12, PIER, M.BRICK, 'b'); F.bar(u - w - 0.04, FOOT, u + w + 0.04, PLINTH, 0, 0.17, 0xb3ada0, M.CONCRETE, 'b'); };
  /** Windows in the middle of the bays between two piers. */
  const row = (s: (typeof sides)[number], piers: number[], wide: number, glass: boolean, skip: number[] = [], more: Hole[] = [], gable = false) => {
    const mids = piers.slice(1).map((p, i) => (p + piers[i]) / 2).filter((_, i) => !skip.includes(i)), H = mids.map((m) => ({ u0: m - wide / 2, u1: m + wide / 2, v0: SILL, v1: HEAD }));
    wall(s, [...H, ...more], gable);
    for (const h of H) fill(s, h.u0, h.u1, glass);
    for (const p of piers) if (p > 0.3 && p < s.L - 0.3) pier(s, p, gable ? BAND : 3.62);
  };

  // Damen Avenue: u runs north from the corner of Elston.
  const u = (z: number) => 31.96 - z, door: Hole = { u0: u(DOOR.z + DOOR.half), u1: u(DOOR.z - DOOR.half), v0: -0.2, v1: DOOR.h }, big: Hole = { u0: u(-29.35), u1: u(-30.55), v0: 0.62, v1: DOOR.h }, small: Hole = { u0: u(-25.98), u1: u(-26.5), v0: 0.62, v1: DOOR.h };
  row(east, [1.48, 9.1, 16.72, 24.34, 31.96, 39.58, 47.2, 54.82, 63.35, 69.6], 4.7, true, [0, 7], [door, big, small]);
  row(west, [0, 7.06, 14.68, 22.3, 29.92, 37.54, 45.5], 4.4, false, [0]);
  row(south1, [0, 11.65], 5.4, false, [], [], true);
  wall(step1, [], false); wall(step2, [], false); wall(cut, [], true);
  row(south2, [0, 5.2, 10.4], 3.3, false, [], [], true);
  wall(south3, [], true);
  row(north, [0, 6.37, 12.74, 19.1], 3.7, false, [1], [], true);
  row(slant, [0, 6.15, 12.3, 18.4], 3.4, false, [], [], true);
  for (const s of [south3, east]) pier(s, s === east ? 0.3 : s.L - 0.3, s === east ? 3.62 : BAND);
  pier(south3, 0.3, BAND); pier(south2, 0.3, BAND); pier(south1, 0.3, BAND);
  back(B, west.F, north.F);
  entrance(B, east.F, art, u);

  // Painted on the brick for people who come up Elston, and an arrow for those who then stand at the wrong corner.
  const sheet = (w: number, h: number, seed: number, f: (c: C2) => void) => art.paint(w, h, (c) => { c.fillStyle = GREEN; c.fillRect(-4, -4, w + 8, h + 8); c.strokeStyle = CREAM; c.lineWidth = h * 0.022; c.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h * 0.88); f(c); worn(c, w, h, '#9f5e49', w * 0.7, seed); });
  art.on(south3.F, sheet(980, 200, 11, (c) => { ball(c, 118, 100, 58); words(c, 'INDOOR TENNIS', 565, 104, 740, 150, CREAM, 800); }), 1.0, 0.75, 13.6, 3.32, 0.012);
  art.on(east.F, sheet(560, 200, 5, (c) => { words(c, 'COURTS', 190, 62, 300, 84, CREAM, 800); words(c, 'DOOR UP THE STREET', 190, 144, 300, 44, CREAM, 700); c.fillStyle = '#d9e04a'; c.beginPath(); for (const [x, y] of [[380, 76], [455, 76], [455, 42], [524, 100], [455, 158], [455, 124], [380, 124]]) c.lineTo(x, y); c.fill(); }), 2.3, 0.9, 8.3, 3.04, 0.012);

  top(D);
  solids(B);
}

/** What is left of a stretch when the holes are taken out. */
function spans(a: number, b: number, holes: Hole[]): [number, number][] { const out: [number, number][] = []; let at = a; for (const h of [...holes].sort((p, q) => p.u0 - q.u0)) { out.push([at, h.u0]); at = h.u1; } out.push([at, b]); return out.filter(([p, q]) => q - p > 0.02); }

/** The side toward the parking lot: a loading door nobody uses, meters, fans. */
function back(B: Builder, W: Face, N: Face) {
  const D = B.draw;
  // Steel door on a landing, with steps down along the wall.
  W.bar(1.9, 0, 3.1, 2.2, 0, 0.05, 0x5d6b66); W.bar(1.8, 2.2, 3.2, 2.32, 0, 0.09, STONE); W.bar(2.92, 0.98, 2.98, 1.16, 0.05, 0.11, 0xcfd3d2);
  B.box(-18.68, -0.85, -19.85, 1.1, 1.66, 1.7, 0xb3ada0, M.CONCRETE); B.stairs(-18.68, -0.02, -19.0, -18.68, -1.52, -16.5, 1.05, 0xb3ada0, M.CONCRETE);
  B.rail(-19.2, -0.02, -20.66, -19.2, -0.02, -19.0); B.rail(-19.2, -0.02, -19.0, -19.2, -1.52, -16.5); B.rail(-18.2, -0.02, -20.66, -19.2, -0.02, -20.66);
  W.bar(2.35, 2.5, 2.65, 2.62, 0, 0.3, 0x3c4442); D.quad(W.p(2.65, 2.495, 0.06), W.p(2.35, 2.495, 0.06), W.p(2.35, 2.495, 0.28), W.p(2.65, 2.495, 0.28), 0xfff2d8, M.LAMP);
  // Wall fans, gas meters and a downpipe at every pier.
  for (const u of [18.5, 33.7]) { W.bar(u - 0.55, 2.0, u + 0.55, 3.1, 0, 0.12, 0x8d9694); W.rect(u - 0.45, 2.1, u + 0.45, 3.0, 0.125, 0x59635f, M.LOUVER); }
  for (const u of [40.2, 40.75, 41.3]) { W.bar(u - 0.16, -0.95, u + 0.16, -0.5, 0.05, 0.3, 0x9aa09c, M.GLOSS); D.beam(W.p(u, -0.5, 0.17), W.p(u, 0.2, 0.17), 0.05, 0x8a7a3c); }
  D.beam(W.p(39.9, 0.2, 0.17), W.p(41.6, 0.2, 0.17), 0.06, 0x8a7a3c);
  for (const u of [7.5, 22.75, 37.98]) { D.beam(W.p(u, FOOT, 0.07), W.p(u, 3.72, 0.07), 0.1, 0x77827e); D.beam(W.p(u, 3.72, 0.07), W.p(u, 3.86, 0.3), 0.1, 0x77827e); }
  // Emergency exit to the outdoor courts.
  N.bar(8.95, -0.5, 10.05, 1.75, 0, 0.05, 0x5d6b66); N.bar(8.85, 1.75, 10.15, 1.87, 0, 0.08, STONE); N.bar(9.0, 0.5, 9.9, 0.6, 0.05, 0.12, 0xcfd3d2);
}

/** Canopy, lettering, the sign that sticks out over the sidewalk, and frames for the lobby's windows. */
function entrance(B: Builder, F: Face, art: Prints, u: (z: number) => number) {
  const D = B.draw, X = F.x, z = DOOR.z;
  // Stone round the door, steel round the glass. The bars have no back, so whoever looks out of the lobby gets the same again.
  const frame = (u0: number, v0: number, u1: number, v1: number, w: number) => { for (const [a, b, c, d] of [[u0, v0, u0 + w, v1], [u1 - w, v0, u1, v1], [u0, v1 - w, u1, v1], ...(v0 > 0 ? [[u0, v0, u1, v0 + w]] : [])]) { F.bar(a, b, c, d, -0.13, -0.05, TRIM); F.back(a, b, c, d, -0.13, TRIM); } };
  const [a, b] = [u(z + DOOR.half), u(z - DOOR.half)];
  F.bar(a - 0.26, -0.3, a, DOOR.h + 0.26, 0, 0.05, STONE, M.STONE); F.bar(b, -0.3, b + 0.26, DOOR.h + 0.26, 0, 0.05, STONE, M.STONE); F.bar(a, DOOR.h, b, DOOR.h + 0.26, 0, 0.05, STONE, M.STONE);
  frame(a, 0, b, DOOR.h, 0.07);
  for (const [p, q] of [[-29.35, -30.55], [-25.98, -26.5]]) { frame(u(p), 0.62, u(q), DOOR.h, 0.06); F.bar(u(p) - 0.08, 0.5, u(q) + 0.08, 0.62, -0.13, 0.08, STONE); F.bar(u(p) - 0.08, DOOR.h, u(q) + 0.08, DOOR.h + 0.16, 0, 0.03, TRIM); }
  frame(u(-29.35), 1.72, u(-30.55), 1.78, 0.03);
  // The sill one steps over.
  D.box(X + 0.02, -0.06, z, 0.62, 0.12, DOOR.half * 2 + 0.5, 0xb9b2a3, M.CONCRETE, 'b');
  // Canopy with three lamps under it, hung from two rods.
  const y = 2.72, w = 2.45, deep = 1.35;
  B.box(X + deep / 2, y, z, deep, 0.3, w * 2, TRIM);
  D.box(X + deep / 2, y + 0.16, z, deep + 0.08, 0.035, w * 2 + 0.08, 0xc9cbc4);
  D.quad([X + 0.08, y - 0.156, z - w + 0.08], [X + deep - 0.08, y - 0.156, z - w + 0.08], [X + deep - 0.08, y - 0.156, z + w - 0.08], [X + 0.08, y - 0.156, z + w - 0.08], 0xefe8d6);
  for (const k of [-1.5, 0, 1.5]) facing(D, [X + 0.42, y - 0.165, z + k - 0.3], [X + 0.92, y - 0.165, z + k - 0.3], [X + 0.92, y - 0.165, z + k + 0.3], [X + 0.42, y - 0.165, z + k + 0.3], [0, -1, 0], 0xfff0d2, M.LAMP);
  for (const k of [-1.9, 1.9]) rod(D, [[X + deep - 0.12, y + 0.16, z + k], [X + 0.02, y + 0.82, z + k]], 0.022, 0x3c4442);
  const name = art.paint(760, 46, (c, W, H) => { c.fillStyle = GREEN; c.fillRect(-4, -4, W + 8, H + 8); c.letterSpacing = '9px'; words(c, 'INDOOR TENNIS', W / 2, H / 2, W * 0.9, H * 0.94, CREAM, 800); c.letterSpacing = '0px'; }), G = new Face(D, X + deep, 0, z + w, 0, -1);
  art.on(G, name, 0.02, y - 0.14, w * 2 - 0.02, y + 0.14, 0.012);
  // The sign across the sidewalk: two sides, for both ways along Damen.
  const x0 = X + 0.5, x1 = X + 1.42, lo = 3.12, hi = 6.5, t = 0.1;
  const tall = art.paint(150, 540, (c, W, H) => { c.fillStyle = GREEN; c.fillRect(-4, -4, W + 8, H + 8); c.strokeStyle = CREAM; c.lineWidth = 4; c.strokeRect(9, 9, W - 18, H - 18); ball(c, W / 2, 76, 46); [...'TENNIS'].forEach((l, i) => words(c, l, W / 2, 168 + i * 64, W * 0.6, 68, CREAM, 800)); });
  B.box((x0 + x1) / 2, (lo + hi) / 2, z, x1 - x0, hi - lo, t * 2, TRIM);
  art.quad(tall, [x0 + 0.02, lo + 0.02, z + t + 0.012], [x1 - 0.02, lo + 0.02, z + t + 0.012], [x1 - 0.02, hi - 0.02, z + t + 0.012], [x0 + 0.02, hi - 0.02, z + t + 0.012]);
  art.quad(tall, [x1 - 0.02, lo + 0.02, z - t - 0.012], [x0 + 0.02, lo + 0.02, z - t - 0.012], [x0 + 0.02, hi - 0.02, z - t - 0.012], [x1 - 0.02, hi - 0.02, z - t - 0.012]);
  D.beam([X, 3.5, z], [x0, 3.5, z], 0.07, 0x3c4442); rod(D, [[X - 0.6, roof(X - 0.6) + 0.02, z], [x1 - 0.2, hi - 0.1, z]], 0.018, 0x3c4442);
}

/** The outline pushed out by the overhang of the roof. */
const eaves: Spot[] = OUT.map((p, i) => {
  const n = OUT.length, off = (a: Spot, b: Spot) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, a = off(OUT[(i + n - 1) % n], p), b = off(p, OUT[(i + 1) % n]), k = OVER / (1 + a[0] * b[0] + a[1] * b[1]);
  return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
});
/** Two slopes of sheet metal with standing seams, the boards along their edge, a ridge that breathes. */
function top(D: Shape) {
  const y = (x: number, up = 0) => roof(x) + up, up: P3 = [0, 1, 0];
  for (const r of [slice(eaves, -99, RIDGE), slice(eaves, RIDGE, 99)]) for (const t of THREE.ShapeUtils.triangulateShape(r.map((q) => new THREE.Vector2(q[0], q[1])), [])) { const [a, b, c] = t.map((i): P3 => [r[i][0], y(r[i][0]), r[i][1]]); facing(D, a, b, c, c, up, ROOF); }
  eaves.forEach((a, i) => {
    const j = (i + 1) % eaves.length, b = eaves[j], p = OUT[i], q = OUT[j], cuts = [0, 1], k = (RIDGE - a[0]) / (b[0] - a[0] || 1e9);
    if (k > 0 && k < 1) cuts.splice(1, 0, k);
    for (let e = 0; e + 1 < cuts.length; e++) {
      const at = (r: Spot, s: Spot, f: number): Spot => [r[0] + (s[0] - r[0]) * f, r[1] + (s[1] - r[1]) * f], A = at(a, b, cuts[e]), C = at(a, b, cuts[e + 1]), P = at(p, q, cuts[e]), Q = at(p, q, cuts[e + 1]);
      D.quad([A[0], y(A[0], -0.34), A[1]], [C[0], y(C[0], -0.34), C[1]], [C[0], y(C[0], 0.03), C[1]], [A[0], y(A[0], 0.03), A[1]], TRIM);
      facing(D, [A[0], y(A[0], -0.34), A[1]], [C[0], y(C[0], -0.34), C[1]], [Q[0], y(Q[0], -0.34), Q[1]], [P[0], y(P[0], -0.34), P[1]], [0, -1, 0], 0xcfcabb);
    }
  });
  // Seams run down the slope.
  for (let z = -37.4; z < 32; z += 1.27) {
    const X: number[] = []; eaves.forEach((a, i) => { const b = eaves[(i + 1) % eaves.length]; if (a[1] > z !== b[1] > z) X.push(a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])); });
    if (X.length < 2) continue;
    const x0 = Math.min(...X), x1 = Math.max(...X), w = 0.025, h = 0.06;
    for (const [p, q] of [[x0, Math.min(RIDGE, x1)], [Math.max(RIDGE, x0), x1]]) {
      if (q - p < 0.2) continue;
      const a = (x: number, s: number, e: number): P3 => [x, y(x, e), z + s * w];
      D.quad(a(p, 1, h), a(q, 1, h), a(q, -1, h), a(p, -1, h), 0xa9b0af); D.quad(a(p, 1, 0), a(q, 1, 0), a(q, 1, h), a(p, 1, h), 0x8c9494); D.quad(a(q, -1, 0), a(p, -1, 0), a(p, -1, h), a(q, -1, h), 0x8c9494);
    }
  }
  const z0 = -26.0, z1 = 29.68;
  D.box(RIDGE, TOP + 0.09, (z0 + z1) / 2, 0.62, 0.2, z1 - z0, 0x868e8d, 0, 'b');
  for (const z of [-19, -7.6, 3.8, 15.2]) { D.cyl(RIDGE, z, TOP + 0.15, TOP + 0.5, 0.24, 0.24, 9, 0x9ba2a1); D.ball(RIDGE, TOP + 0.66, z, 0.34, 0.26, 0.34, 10, 0xb9bfbd, M.LOUVER); }
  for (const [x, z] of [[9.2, -27.4], [13.4, 27.2]]) { D.cyl(x, z, roof(x) - 0.2, roof(x) + 1.5, 0.13, 0.13, 8, 0xa2a9a8); D.cyl(x, z, roof(x) + 1.56, roof(x) + 1.72, 0.24, 0.05, 8, 0x8d9493); }
  // Gutters along both eaves.
  for (const [x, a, b] of [[-18.46, -22.2, 23.4], [19.22, -37.5, 32.1]]) D.box(x, roof(x) - 0.08, (a + b) / 2, 0.15, 0.16, b - a, 0x77827e);
}

/** Walls, the closed corners behind them, and the roof, which carries whoever lands on it. */
function solids(B: Builder) {
  const lo = -3.2, X = 18.84, w = IN, [d0, d1] = [DOOR.z - DOOR.half, DOOR.z + DOOR.half], put = (r: Spot[], y0 = lo) => sloped(B.block(r, y0, TOP));
  B.block(OUT, lo, -0.07); // nobody gets under the floor
  put([[w.x1, 32], [X, 32], [X, d1], [w.x1, d1]]); put([[w.x1, d0], [X, d0], [X, -37.9], [w.x1, -37.9]]); put([[w.x1, d1], [X, d1], [X, d0], [w.x1, d0]], DOOR.h);
  put([OUT[0], OUT[1], [w.x0, 23.24], [w.x0, -22.39]]); put([OUT[0], [w.x0, -22.39], [-14.07, w.z0], OUT[9]]); put([OUT[9], [-14.07, w.z0], [4.9, w.z0], OUT[8]]);
  put([...OUT.slice(1, 7), [18.83, w.z1], [-17.84, w.z1]]);
  // Between lobby and courts, with the way through, and the two corners that stay shut.
  const [a, b] = [LOBBY.z1, w.z0];
  put([[4.9, a], [PASS.x0, a], [PASS.x0, b], [4.9, b]]); put([[PASS.x1, a], [w.x1, a], [w.x1, b], [PASS.x1, b]]); put([[PASS.x0, a], [PASS.x1, a], [PASS.x1, b], [PASS.x0, b]], PASS.h);
  put([OUT[8], [4.9, a + 0.02], [LOBBY.x0, a + 0.02], [LOBBY.x0, -31.61]]); put([[LOBBY.x0, LOBBY.z0], [18.7, LOBBY.z0], OUT[7], [LOBBY.x0, -31.61]]);
  put([[LOBBY.x0, LOBBY.z0], [w.x1, LOBBY.z0], [w.x1, a], [LOBBY.x0, a]], LOBBY.h);
  // The roof in strips, so that its underside follows the slope for whoever flies about in the hall.
  const n = 16, step = (18.84 + 18.12) / n;
  for (let i = 0; i < n; i++) { const x0 = -18.12 + i * step, x1 = x0 + step; put(slice(OUT, x0, x1), Math.min(deck(x0), deck(x1))); }
}
