import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { Face, facing, type P3, type Prints, rod, words } from '../shows/kit';
import { shell } from '../shows/shell';
import { BLUE, DEEP, RED, WHITE } from './hull';
import { FUNNELS, half as halfAt, low, MAIN, R1, TOP } from './plan';

const Y = MAIN, ROOF = MAIN + 3.2;
/** Bridge: floor height, and where the wheel stands. */
export const HELM = { x: 29.5, y: MAIN + 0.34, z: 0, hub: 1.12 };
export const MAST = { x: 26.75, top: 13.5, yard: 9.2 }, AFTMAST = { x: -39.5, top: 10.2 };
/** Bar rail at the starboard railing, facing the lake: from and to along the ship. */
export const RAIL: [number, number] = [-15.5, -5.5];
export const BAR: [number, number] = [-17.2, -7.8];

/** Everything that stands on the decks all year. */
export function topside(B: Builder, glass: Shape, art: Prints) {
  const D = B.draw, up: P3 = [0, 1, 0], down: P3 = [0, -1, 0];
  const slab = (o: [number, number][], y0: number, y1: number, h: number, solid = true) => {
    // Flat roof from an outline that is convex: top, underside, edge.
    for (let i = 1; i + 1 < o.length; i++) { facing(D, [o[0][0], y1, o[0][1]], [o[i][0], y1, o[i][1]], [o[i + 1][0], y1, o[i + 1][1]], [o[i + 1][0], y1, o[i + 1][1]], up, h); facing(D, [o[0][0], y0, o[0][1]], [o[i][0], y0, o[i][1]], [o[i + 1][0], y0, o[i + 1][1]], [o[i + 1][0], y0, o[i + 1][1]], down, 0xffffff); }
    o.forEach((a, i) => { const b = o[(i + 1) % o.length], cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, mx = o.reduce((s, q) => s + q[0], 0) / o.length, mz = o.reduce((s, q) => s + q[1], 0) / o.length; facing(D, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [cx - mx, 0, cz - mz], BLUE); });
    if (solid) B.block(o, y0, y1);
  };
  /** A wall of the deckhouse with windows, blue frames around them. */
  const white = { h: WHITE }, inside = { h: 0xf4f0e4 };
  const house = (a: [number, number], b: [number, number], holes: { u0: number; u1: number; v0: number; v1: number; door?: boolean }[]) => {
    const w = shell(B, a, b, Y, ROOF, 0.16, white, inside, holes.map((h) => ({ u0: h.u0, u1: h.u1, v0: h.v0, v1: h.v1 })), { edge: { h: BLUE } });
    for (const h of holes) { const k = 0.06; for (const [p, q, r, t] of [[h.u0 - k, h.v1, h.u1 + k, h.v1 + k], [h.u0 - k, h.v0, h.u0, h.v1], [h.u1, h.v0, h.u1 + k, h.v1], ...(h.door ? [] : [[h.u0 - k, h.v0 - k, h.u1 + k, h.v0]])]) w.out.bar(p, q, r, t, 0, 0.035, BLUE); }
    return w;
  };

  // Forward house around the first funnel: rounded front, a door on each side, open to the bar behind.
  const F0: [number, number][] = [[-5.2, 4.7], [2.35, 4.7], [3.7, 4.1], [4.6, 2.9], [5.05, 1.3], [5.05, -1.3], [4.6, -2.9], [3.7, -4.1], [2.35, -4.7], [-5.2, -4.7]];
  for (let i = 0; i + 1 < F0.length; i++) {
    const a = F0[i], b = F0[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), side = i === 0 || i === F0.length - 2;
    // Seen from outside the walls run the other way round on the port side; the outline goes from starboard over the bow to port, which is left to right.
    house(a, b, side ? (i === 0 ? [{ u0: 0.5, u1: 1.9, v0: Y + 0.95, v1: Y + 2.15 }, { u0: 2.6, u1: 4.0, v0: Y + 0.95, v1: Y + 2.15 }, { u0: 6.05, u1: 7.3, v0: Y, v1: Y + 2.2, door: true }] : [{ u0: 0.25, u1: 1.5, v0: Y, v1: Y + 2.2, door: true }, { u0: 3.55, u1: 4.95, v0: Y + 0.95, v1: Y + 2.15 }, { u0: 5.65, u1: 7.05, v0: Y + 0.95, v1: Y + 2.15 }]) : [{ u0: 0.22, u1: l - 0.22, v0: Y + 0.95, v1: Y + 2.15 }]);
  }
  for (const s of [1, -1]) facing(D, [-5.2, Y, s * 4.7], [-5.2, Y, s * 4.54], [-5.2, ROOF, s * 4.54], [-5.2, ROOF, s * 4.7], [-1, 0, 0], BLUE);
  const grow = (o: [number, number][], k: number): [number, number][] => { const cx = -0.4; return o.map(([x, z]) => [x + (x > 2 ? k : 0) * Math.min(1, (x - cx) / 3), z + Math.sign(z) * k * (Math.abs(z) > 1.4 ? 1 : 0.4)]); };
  // The roof leaves room for the funnel.
  const roof = (x0: number, x1: number, cx: number, front: [number, number][] | null, W: number) => {
    for (const s of [1, -1]) slab([[cx - R1, s * (R1 - 0.45)], [cx + R1, s * (R1 - 0.45)], [cx + R1, s * W], [cx - R1, s * W]], ROOF, ROOF + 0.2, 0xe9e9e2);
    slab([[x0, -W], [cx - R1 + 0.35, -W], [cx - R1 + 0.35, W], [x0, W]], ROOF, ROOF + 0.2, 0xe9e9e2);
    slab(front ?? [[cx + R1 - 0.35, -W], [x1, -W], [x1, W], [cx + R1 - 0.35, W]], ROOF, ROOF + 0.2, 0xe9e9e2);
  };
  const G0 = grow(F0, 0.35).filter(([x]) => x > 1.5);
  roof(-5.35, 0, FUNNELS[0], [[FUNNELS[0] + R1 - 0.35, 5.05], ...G0, [FUNNELS[0] + R1 - 0.35, -5.05]], 5.05);

  // Aft house around the second funnel, closed: galley and stores.
  const back: [number, number][] = [[-33, 3.4], [-32, 4.4], [-30.6, 4.7], [-20.9, 4.7]], A = [...[...back].reverse().map(([x, z]) => [x, -z] as [number, number]), ...back];
  for (let i = 0; i + 1 < A.length; i++) { const w = shell(B, A[i], A[i + 1], Y, ROOF, 0.16, white, null, [], { solid: false }).out, l = Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1]), G = new Face(glass, w.x, w.y, w.z, w.rx, w.rz); if (l > 3) for (let u = 1.5; u < l - 0.8; u += 2.3) { w.ring(u, Y + 1.6, 0.3, 0.4, 0, 0.06, BLUE, 0, 0, 1, 14); G.disc(u, Y + 1.6, 0.31, 0.02, 14, 0xf0b968); } }
  for (const s of [1, -1]) { const w = s > 0 ? shell(B, [-20.9, 4.7], [-20.9, 1.9], Y, ROOF, 0.16, white, null, [], { solid: false }) : shell(B, [-20.9, -1.9], [-20.9, -4.7], Y, ROOF, 0.16, white, null, [], { solid: false }); w.out.bar(0.9, Y, 1.9, Y + 2.1, 0, 0.04, BLUE); w.out.bar(1.0, Y + 0.06, 1.8, Y + 2.0, 0.04, 0.06, DEEP); }
  B.block(A.filter(([x]) => x < -24.4).concat([[-24.4, 4.7], [-24.4, -4.7]]), Y, ROOF); for (const s of [1, -1]) B.block([[-24.4, s * 1.95], [-20.9, s * 1.95], [-20.9, s * 4.7], [-24.4, s * 4.7]], Y, ROOF);
  const a1: [number, number][] = [[-33.4, 3.6], [-32.2, 4.75], [-30.6, 5.05]];
  for (const s of [1, -1]) slab([[FUNNELS[1] - R1, s * (R1 - 0.45)], [FUNNELS[1] + R1, s * (R1 - 0.45)], [FUNNELS[1] + R1, s * 5.05], [FUNNELS[1] - R1, s * 5.05]], ROOF, ROOF + 0.2, 0xe9e9e2);
  slab([...[...a1].reverse(), ...a1.map(([x, z]) => [x, -z] as [number, number]), [FUNNELS[1] - R1 + 0.35, -5.05], [FUNNELS[1] - R1 + 0.35, 5.05]], ROOF, ROOF + 0.2, 0xe9e9e2);

  // Barrel roof over the bar between the funnels, on thin columns, open on both sides.
  const n = 12, V = (i: number): [number, number] => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * 4.95, ROOF - 0.1 + Math.sin(a) * 1.05]; }, x0 = FUNNELS[1] + R1 - 0.1, x1 = -5.3;
  for (let i = 0; i < n; i++) {
    const [za, ya] = V(i), [zb, yb] = V(i + 1), m: P3 = [0, (ya + yb) / 2 - ROOF + 0.6, (za + zb) / 2];
    facing(D, [x0, ya + 0.12, za], [x1, ya + 0.12, za], [x1, yb + 0.12, zb], [x0, yb + 0.12, zb], m, i % 2 ? 0xdfe6ea : WHITE); facing(D, [x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb], [0, -m[1], -m[2]], 0xffffff, M.BOARDS);
    for (const [x, d] of [[x0, -1], [x1, 1]]) { facing(D, [x, ya, za], [x, yb, zb], [x, yb + 0.12, zb], [x, ya + 0.12, za], [d, 0, 0], BLUE); facing(D, [x, ROOF - 0.1, za], [x, ROOF - 0.1, zb], [x, yb, zb], [x, ya, za], [d, 0, 0], WHITE); facing(D, [x, ROOF - 0.1, za], [x, ROOF - 0.1, zb], [x, yb, zb], [x, ya, za], [-d, 0, 0], WHITE); }
    B.floors.quad(B.world(x0, ya + 0.12, za), B.world(x1, ya + 0.12, za), B.world(x1, yb + 0.12, zb), B.world(x0, yb + 0.12, zb), 0.12, C.DECK);
  }
  for (const s of [1, -1]) {
    { const z = s * 4.95, y = ROOF - 0.1; facing(D, [x0, y, z], [x1, y, z], [x1, y + 0.12, z], [x0, y + 0.12, z], [0, 0, s], BLUE); }
    D.box((x0 + x1) / 2, ROOF - 0.02, s * 4.8, x1 - x0, 0.26, 0.22, WHITE); D.box((x0 + x1) / 2, ROOF - 0.02, s * 4.92, x1 - x0, 0.08, 0.02, BLUE);
    for (let i = 0; i < 6; i++) { const x = x0 + 0.5 + ((x1 - x0 - 1) * i) / 5; if (s < 0 && x > BAR[0] - 0.2 && x < BAR[1] + 0.2) continue; B.column(x, s * 4.8, Y, ROOF - 0.12, 0.07, WHITE, 0, 10); D.cyl(x, s * 4.8, Y, Y + 0.08, 0.13, 0.13, 10, BLUE); }
    for (let i = 0; i < 9; i++) D.ball(x0 + 0.9 + ((x1 - x0 - 1.8) * i) / 8, ROOF - 0.22, s * 4.72, 0.05, 0.06, 0.05, 7, 0xffe6b0, M.LAMP);
  }

  // The bar: counter toward the open side, shelves against a back wall.
  const [b0, b1] = BAR, bm = (b0 + b1) / 2, bl = b1 - b0;
  B.wall(b0, -4.62, b1, -4.62, Y, ROOF - 0.12, 0.1, WHITE); D.box(bm, Y + 0.5, -4.35, bl - 0.3, 1.0, 0.44, 0xc9b79a, M.BOARDS); B.block([[b0, -4.57], [b1, -4.57], [b1, -4.1], [b0, -4.1]], Y, Y + 1.05);
  D.box(bm, Y + 0.52, -2.0, bl, 1.04, 0.5, BLUE); D.box(bm, Y + 1.07, -1.95, bl + 0.16, 0.06, 0.78, 0xc69a63, M.BOARDS); for (let i = 0; i < 9; i++) D.box(b0 + 0.6 + (i * (bl - 1.2)) / 8, Y + 0.52, -1.742, 0.9, 0.78, 0.02, i % 2 ? WHITE : 0x8fcbe8); B.block([[b0, -2.3], [b1, -2.3], [b1, -1.56], [b0, -1.56]], Y, Y + 1.1);
  for (const y of [1.45, 1.95]) D.box(bm, Y + y, -4.42, bl - 0.6, 0.035, 0.26, 0xc69a63);
  const sign = (w: number, h: number, bg: string, lines: [string, number, number, string][]) => art.paint(w, h, (c, W, H) => { c.fillStyle = bg; c.fillRect(-4, -4, W + 8, H + 8); for (const [t, y, s, k] of lines) words(c, t, W / 2, H * y, W * 0.92, H * s, k, 800); });
  const bar = sign(420, 100, '#1e5a9b', [['UPPER DECK BAR', 0.5, 0.72, '#f7f5ee']]);
  art.quad(bar, [bm - 1.7, Y + 2.3, -4.555], [bm + 1.7, Y + 2.3, -4.555], [bm + 1.7, Y + 2.95, -4.555], [bm - 1.7, Y + 2.95, -4.555]);

  // A counter along the lake side railing, with a foot rail.
  const y0 = low(-10), z = 13.35; D.box((RAIL[0] + RAIL[1]) / 2, y0 + 1.08, z, RAIL[1] - RAIL[0], 0.05, 0.36, 0xc69a63, M.BOARDS); for (let x = RAIL[0] + 0.3; x < RAIL[1]; x += 1.9) { D.beam([x, y0 + 1.05, z - 0.12], [x, y0 + 0.72, z + 0.42], 0.045, WHITE); D.box(x, y0 + 1.03, z, 0.05, 0.05, 0.34, WHITE); }
  B.block([[RAIL[0], z - 0.18], [RAIL[1], z - 0.18], [RAIL[1], z + 0.6], [RAIL[0], z + 0.6]], y0 + 0.6, y0 + 1.1);

  // Two small cabins on either side of the way to the bow.
  for (const [x, zc, w, d, t] of [[9.0, 5.4, 6.8, 4.4, 'STORES'], [9.0, -6.5, 7.4, 2.9, 'TOILETS']] as const) {
    B.box(x, Y + 1.35, zc, w, 2.7, d, WHITE, 0, 'tb'); slab([[x - w / 2 - 0.2, zc - d / 2 - 0.2], [x + w / 2 + 0.2, zc - d / 2 - 0.2], [x + w / 2 + 0.2, zc + d / 2 + 0.2], [x - w / 2 - 0.2, zc + d / 2 + 0.2]], Y + 2.7, Y + 2.86, 0xe9e9e2);
    const s = Math.sign(-zc), f = new Face(D, x, 0, zc + (s * d) / 2, s, 0), G = new Face(glass, x, 0, zc + (s * d) / 2, s, 0), o = new Face(D, x, 0, zc - (s * d) / 2, -s, 0), O = new Face(glass, x, 0, zc - (s * d) / 2, -s, 0);
    for (const u of [-1.5, 1.5]) { f.bar(u - 0.52, Y, u + 0.52, Y + 2.12, 0, 0.03, DEEP); f.bar(u - 0.45, Y + 0.05, u + 0.45, Y + 2.05, 0.03, 0.055, BLUE); f.ring(u, Y + 1.5, 0.13, 0.18, 0.055, 0.075, WHITE, 0, 0, 1, 12); G.disc(u, Y + 1.5, 0.14, 0.062, 12, 0xf0b968); f.bar(u + 0.33, Y + 1.0, u + 0.38, Y + 1.16, 0.055, 0.1, 0xd8b24a); }
    for (const u of [-w / 2 + 0.8, w / 2 - 0.8]) { o.ring(u, Y + 1.55, 0.27, 0.36, 0, 0.05, BLUE, 0, 0, 1, 14); O.disc(u, Y + 1.55, 0.28, 0.02, 14, 0xf0b968); }
    art.on(f, sign(210, 56, '#f7f5ee', [[t, 0.5, 0.8, '#16365f']]), -0.62, Y + 2.22, 0.62, Y + 2.55, 0.02);
  }

  bridge(B, art);

  // Masts with yards and stays.
  const mast = (x: number, top: number, yard: number, w: number, foot: number) => {
    D.cyl(x, 0, foot, top, 0.11, 0.05, 10, 0xe6d9b8); D.ball(x, top + 0.06, 0, 0.09, 0.09, 0.09, 8, 0xd8b24a); B.post(x, 0, 0.14, foot, top); D.cyl(x, 0, foot, foot + 0.35, 0.2, 0.16, 10, WHITE);
    rod(D, [[x, yard, -w], [x, yard, w]], 0.045, 0xe6d9b8, 0, 7);
    for (const s of [1, -1]) { rod(D, [[x, yard + 0.02, s * w], [x, top - 0.8, 0]], 0.012, 0x4b5358, 0, 4); rod(D, [[x - 0.9, foot, s * 4.6], [x, top - 1.4, 0]], 0.014, 0x4b5358, 0, 4); rod(D, [[x - 2.4, foot, s * 4.6], [x, top - 1.4, 0]], 0.014, 0x4b5358, 0, 4); }
  };
  mast(MAST.x, MAST.top, MAST.yard, 2.2, Y); mast(AFTMAST.x, AFTMAST.top, 8.1, 1.5, Y);
  rod(D, [[MAST.x, MAST.top - 0.2, 0], [50.4, low(50) + 1.15, 0]], 0.012, 0x4b5358, 0, 4); rod(D, [[MAST.x, MAST.top - 0.2, 0], [FUNNELS[0] + R1, TOP - 0.1, 0]], 0.012, 0x4b5358, 0, 4); rod(D, [[AFTMAST.x, AFTMAST.top - 0.2, 0], [FUNNELS[1] - R1, TOP - 0.1, 0]], 0.012, 0x4b5358, 0, 4); rod(D, [[AFTMAST.x, AFTMAST.top - 0.2, 0], [-50.9, low(-50) + 1.05, 0]], 0.012, 0x4b5358, 0, 4);

  // Ventilators: a pipe that opens into a red mouth.
  const cowl = (x: number, y: number, z0: number, k: number, turn: number) => { const c = Math.cos(turn), s = Math.sin(turn), p = (a: number, h: number): P3 => [x + a * c * k, y + h * k, z0 - a * s * k]; D.tube([p(0, 0), p(0, 0.75), p(0.05, 1.02), p(0.2, 1.2), p(0.42, 1.25)], [0.17 * k, 0.17 * k, 0.2 * k, 0.27 * k, 0.36 * k], 12, WHITE, 0, false); const q = p(0.415, 1.25); B.thin.tube([p(0.06, 1.08), p(0.2, 1.19), q], [0.13 * k, 0.24 * k, 0.345 * k], 12, RED, 0, false); B.thin.tube([p(0.0, 0.9), p(0.07, 1.09)], [0.15 * k, 0.14 * k], 10, 0x3a0f0c, 0, true); D.cyl(x, z0, y, y + 0.1 * k, 0.25 * k, 0.22 * k, 12, BLUE); B.post(x, z0, 0.24 * k, y - 0.2, y + 1.5 * k); };
  for (const [x, z0] of [[22.6, 4.9], [22.6, -4.9], [33.6, 3.9], [33.6, -3.9]]) cowl(x, Y, z0, 1, 0); for (const z0 of [3.3, -3.3]) cowl(-28, ROOF + 0.2, z0, 0.9, 0);
  // Capstan, bitts and a bell at the bow.
  D.cyl(44.4, 0, MAIN, MAIN + 0.12, 0.48, 0.48, 14, DEEP); D.tube([[44.4, MAIN + 0.1, 0], [44.4, MAIN + 0.35, 0], [44.4, MAIN + 0.62, 0], [44.4, MAIN + 0.72, 0]], [0.36, 0.2, 0.3, 0.3], 14, 0x2b3338); B.post(44.4, 0, 0.42, MAIN - 0.2, MAIN + 0.75);
  for (const s of [1, -1]) for (const x of [39.0, -44.5]) { const zz = s * (x > 0 ? 6.2 : 8.6); for (const k of [0, 0.42]) { D.cyl(x + k, zz, low(x), low(x) + 0.5, 0.11, 0.11, 9, 0x2b3338); D.cyl(x + k, zz, low(x) + 0.5, low(x) + 0.56, 0.15, 0.15, 9, 0x2b3338); } B.block([[x - 0.12, zz - 0.13], [x + 0.55, zz - 0.13], [x + 0.55, zz + 0.13], [x - 0.12, zz + 0.13]], low(x) - 0.2, low(x) + 0.6); }
  // Life rings on the railings.
  for (const s of [1, -1]) for (const x of [-38, -22, 2, 24]) { const zz = s * (halfAt(x) - 0.05), f = new Face(D, x, 0, zz, s, 0), g = new Face(D, x, 0, zz, -s, 0); for (let k = 0; k < 8; k++) { f.ring(0, low(x) + 0.55, 0.2, 0.34, 0.03, 0.12, k % 2 ? RED : 0xf7f5ee, 0, k / 8, (k + 1) / 8, 2); g.ring(0, low(x) + 0.55, 0.2, 0.34, -0.04, -0.03, k % 2 ? 0xf7f5ee : RED, 0, k / 8, (k + 1) / 8, 2); } }
}

/** Wheelhouse without walls: a camber roof across the ship, a raised floor, instruments. The wheel itself moves, see helm.ts. */
function bridge(B: Builder, art: Prints) {
  const D = B.draw, Y1 = HELM.y, x0 = 27.45, x1 = 30.75, W = 6.0, n = 10, up: P3 = [0, 1, 0];
  B.floor(x0, -2.7, x1, 2.7, Y1, 0xb08a5c, M.BOARDS, 0.34, C.BOARDWALK);
  for (const s of [1, -1]) B.floor(x0 + 0.5, s * 2.7, x1 - 0.5, s * 3.15, Y + 0.17, 0xd8d6cc, 0, 0.17, C.BOARDWALK);
  const h = (z: number) => Y + 2.78 + 0.6 * (1 - (z / W) ** 2);
  for (let i = 0; i < n; i++) {
    const a = -W + (2 * W * i) / n, b = -W + (2 * W * (i + 1)) / n, q = (x: number, z: number, d: number): P3 => [x, h(z) + d, z];
    facing(D, q(x0 - 0.2, a, 0.14), q(x1 + 0.35, a, 0.14), q(x1 + 0.35, b, 0.14), q(x0 - 0.2, b, 0.14), up, WHITE); facing(D, q(x0 - 0.2, a, 0), q(x1 + 0.35, a, 0), q(x1 + 0.35, b, 0), q(x0 - 0.2, b, 0), [0, -1, 0], 0xffffff, M.BOARDS);
    for (const [x, d] of [[x0 - 0.2, -1], [x1 + 0.35, 1]]) facing(D, q(x, a, 0), q(x, b, 0), q(x, b, 0.14), q(x, a, 0.14), [d, 0, 0], BLUE);
    B.floors.quad(B.world(...(q(x0 - 0.2, a, 0.14) as [number, number, number])), B.world(...(q(x1 + 0.35, a, 0.14) as [number, number, number])), B.world(...(q(x1 + 0.35, b, 0.14) as [number, number, number])), B.world(...(q(x0 - 0.2, b, 0.14) as [number, number, number])), 0.14, C.DECK);
  }
  for (const s of [1, -1]) { facing(D, [x0 - 0.2, h(W), s * W], [x1 + 0.35, h(W), s * W], [x1 + 0.35, h(W) + 0.14, s * W], [x0 - 0.2, h(W) + 0.14, s * W], [0, 0, s], BLUE); for (const z of [2.75, 5.75]) for (const x of [x0 + 0.1, x1 - 0.1]) B.column(x, s * z, Y, h(z), 0.055, WHITE, 0, 8); }
  // Front screen: a white dodger with a board on it, and a name plate behind.
  D.box(x1 - 0.02, Y + 0.68, 0, 0.09, 1.36, 5.36, WHITE); D.box(x1 - 0.02, Y + 1.4, 0, 0.2, 0.07, 5.5, BLUE); B.block([[x1 - 0.1, -2.72], [x1 + 0.06, -2.72], [x1 + 0.06, 2.72], [x1 - 0.1, 2.72]], Y - 0.1, Y + 1.45);
  const F = new Face(D, x1 + 0.03, 0, 0, 0, -1); F.bar(-2.45, Y + 0.32, 2.45, Y + 1.12, 0, 0.02, DEEP);
  const plate = art.paint(560, 86, (c, w, k) => { c.fillStyle = '#16365f'; c.fillRect(-4, -4, w + 8, k + 8); words(c, 'BRIDGE. PLEASE SOUND THE HORN.', w / 2, k / 2, w * 0.95, k * 0.6, '#f7f5ee', 700); }); art.on(F, plate, -2.35, Y + 0.36, 2.35, Y + 1.08, 0.03);
  // Compass, engine telegraph, horn cord.
  D.cyl(30.15, 0.95, Y1, Y1 + 0.95, 0.14, 0.12, 10, 0x9a6b3f); D.tube([[30.15, Y1 + 0.95, 0.95], [30.15, Y1 + 1.05, 0.95], [30.15, Y1 + 1.16, 0.95]], [0.2, 0.19, 0.08], 12, 0xd8b24a, M.GLOSS); B.post(30.15, 0.95, 0.18, Y1, Y1 + 1.15);
  D.cyl(30.15, -0.95, Y1, Y1 + 0.95, 0.09, 0.08, 10, 0xd8b24a, M.GLOSS); D.cylZ(30.15, Y1 + 1.1, -0.95, 0.2, 0.14, 16, 0xd8b24a, M.GLOSS); D.beam([30.15, Y1 + 1.1, -0.84], [30.04, Y1 + 1.42, -0.84], 0.035, RED); B.post(30.15, -0.95, 0.18, Y1, Y1 + 1.3);
  const dial = art.paint(120, 120, (c, w) => { c.fillStyle = '#f7f5ee'; c.fillRect(-4, -4, w + 8, w + 8); ['FULL', 'HALF', 'SLOW', 'STOP', 'LUNCH'].forEach((t, i) => { c.save(); c.translate(w / 2, w / 2); c.rotate(-1.75 + i * 0.875); c.fillStyle = i === 4 ? '#c02c22' : '#16365f'; c.font = '700 15px Impact, sans-serif'; c.textAlign = 'center'; c.fillText(t, 0, -w * 0.33); c.restore(); }); c.fillStyle = '#16365f'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.07, 0, 7); c.fill(); });
  art.quad(dial, [30.035, Y1 + 0.98, -1.021], [30.265, Y1 + 0.98, -1.021], [30.265, Y1 + 1.22, -1.021], [30.035, Y1 + 1.22, -1.021]);
  rod(D, [[29.5, h(1.6), -1.6], [29.5, Y1 + 1.62, -1.6]], 0.01, 0xd9d2c0, 0, 5); D.tube([[29.5, Y1 + 1.64, -1.6], [29.5, Y1 + 1.5, -1.6]], [0.03, 0.04], 8, RED);
  // Bell by the mast.
  D.beam([27.55, h(2) - 0.02, 1.9], [27.55, h(2) - 0.3, 1.9], 0.03, 0x4b5358); D.tube([[27.55, h(2) - 0.28, 1.9], [27.55, h(2) - 0.42, 1.9], [27.55, h(2) - 0.56, 1.9]], [0.05, 0.1, 0.16], 12, 0xd8b24a, M.GLOSS);
}
