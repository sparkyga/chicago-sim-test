import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { inRing } from '../../world/collision';
import { bench } from './garden';
import { spread, walk } from './houses';
import { chainFence } from '../hoods/parts';
import { box, SERIF, write, type Kit } from './kit';
import type { XZ } from './roofs';

// Lathrop Homes after photos: orange-brown brick from the ground to a thin stone edge, corners laid in ribs, dark steel windows without any surround, a white
// frame round each door, stone balls on the ends of the wings, and low arcades from block to block. The volumes are the measured ones of the map.
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, GLASS = 0x2b343b, BRICK = 0xc08a69, RIB = 0xab7356, STONE = 0xddd3bc, STEEL = 0x343a3b;

/** Blocks of the estate stand inside this outline; the tower by the river, twice as high, is not one of them. */
const SITE: [number, number, number, number] = [-2532, -2352, -1352, -978];
interface Part { R: XZ[]; ring: Float32Array; y0: number; y1: number; g: number; /** Somebody lives there. Of the blocks of 1938 only the one at Hoyne and Diversey has been renewed; the others have stood empty for years. */ home: boolean }

/** North of Diversey, made new from 2017 on: a point inside each block. Along Clybourn Avenue four storeys at the street and one between the courts, along Leavitt Street three and four. */
const NORTH: Record<'east' | 'west' | 'leavitt', XZ[]> = {
  east: [[-2440.3, -1442.5], [-2503.1, -1460.1], [-2507.7, -1507.2], [-2451.4, -1393.3], [-2482.2, -1391.5]], west: [[-2576.3, -1531.3], [-2581.2, -1578.3], [-2649.9, -1601.9], [-2654.4, -1649.0], [-2703.4, -1697.1]],
  leavitt: [[-2604.9, -1404.4], [-2542.9, -1421.6], [-2687.2, -1471.5], [-2673, -1534.9]],
};
export const lathropNorth = (row: keyof typeof NORTH) => lathrop(-1720, -1370, NORTH[row]);
/** All of the estate whose middle lies between z0 and z1, or the blocks that stand over the points `at`. */
export const lathrop = (z0: number, z1: number, at?: XZ[]) => (k: Kit) => {
  const W = k.g.world, parts: Part[] = [], seen = new Set<unknown>();
  const from = at ? at.flatMap(([x, z]) => [-40, 0, 40].flatMap((e) => [-40, 0, 40].map((f): XZ => [x + e, z + f]))) : []; if (!at) for (let x = SITE[0]; x <= SITE[1]; x += 30) for (let z = z0 - 40; z <= z1 + 40; z += 30) from.push([x, z]);
  for (const [x, z] of from) {
    k.look(x, z); const c = W.chunkAt(x, z); if (!c || seen.has(c)) continue; seen.add(c);
    for (const p of c.solids.prisms) {
      const cx = (p.minX + p.maxX) / 2, cz = (p.minZ + p.maxZ) / 2; if (at ? !at.some(([x, z]) => inRing(p.rings[0], x, z)) : cx < SITE[0] || cx > SITE[1] || cz < z0 || cz >= z1 || cz < SITE[2] || cz > SITE[3]) continue; if (p.style > 13 || p.style < 0 || p.maxX - p.minX < 5 || Math.hypot(cx + 2368.6, cz + 1255.7) < 7 /* the new house of 2019 */) continue;
      const g = k.ground(p.minX - 1.5, cz), r = p.rings[0]; if (p.z1 - g > 20 || p.z1 - g < 4) continue;
      let R: XZ[] = Array.from({ length: r.length / 2 }, (_, i): XZ => [r[i * 2], r[i * 2 + 1]]); if (R.reduce((s, a, i) => { const b = R[(i + 1) % R.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0) R = R.reverse(); // the way `Kit.wall` wants it
      parts.push({ R, ring: r, y0: Math.max(p.z0, g - 0.8), y1: p.z1, g, home: !!at || (cx > -2395 && cz < -1285) });
    }
  }
  for (const [n, q] of parts.entries()) {
    const { R, y0, y1, g } = q, up = y0 > g + 2, H = y1 - g, F = Math.max(1, Math.round((H - 0.9) / 2.8)), S = 2.78, first = H - 0.45 - F * S, N = R.length, turn = (i: number) => { const a = R[(i + N - 1) % N], b = R[i], c = R[(i + 1) % N]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -0.2; }; // convex, seen from outside
    for (let i = 0; i < N; i++) {
      const a = R[i], b = R[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) continue;
      const mx = (a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * 0.5, mz = (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * 0.5; if (parts.some((o) => o !== q && o.y1 > y1 - 0.2 && o.y0 < y0 + 0.2 && inRing(o.ring, mx, mz))) continue; // two parts side by side
      const p = k.wall(a[0], a[1], b[0], b[1], g), D: Shape = p.draw, base = y0 - g, ends = [turn(i), turn((i + 1) % N)];
      p.box(0.03, (base + H) / 2, 0, 0.14, H - base, l + 0.12, BRICK, B, 'kbt'); D.box(0.02, H + 0.04, 0, 0.3, 0.16, l + 0.26, STONE, CUT); if (!up) D.box(0.11, Math.max(0.5, first - 0.12), 0, 0.08, 0.14, l + 0.14, RIB, 0, 'k');
      // Ribs of brick at the corners, z = l / 2 at the reader's left where the wall begins.
      for (const e of [0, 1]) if (ends[e] && l > 2) for (let y = base + (up ? 0.3 : 0.9); y < H - 0.4; y += 0.62) D.box(0.12, y, (e ? -1 : 1) * (l / 2 - 0.36), 0.08, 0.34, 0.84, RIB, 0, 'k');
      const wing = ends[0] && ends[1] && l > 5.5 && l < 11 && H > 9; if (wing) for (const s of [1, -1]) { const z = s * (l / 2 - 0.34); D.box(-0.3, H + 0.22, z, 0.5, 0.24, 0.5, STONE, CUT, 'b'); D.ball(-0.3, H + 0.66, z, 0.3, 0.33, 0.3, 10, STONE, CUT); }
      if (l < 2.4) continue;
      const Z = l < 4 ? [0] : spread(l, 2.75, 0.9), door = !up && l > 9 ? Math.floor(Z.length / 2) : -1;
      for (let f = 0; f < F; f++) { const y = first + f * S + 0.85; if (y < base + 0.1) continue; for (const [j, z] of Z.entries()) { if (j === door && f === 0) continue; const w = (j + i) % 3 === 1 && l > 5 ? 1.75 : 1.1, on = q.home && (n + i * 3 + j * 5 + f * 7) % 6 === 0; D.box(0.11, y + 0.75, z, 0.05, 1.56, w + 0.08, STEEL, 0, 'k'); D.quad([0.145, y + 0.04, z + w / 2], [0.145, y + 0.04, z - w / 2], [0.145, y + 1.46, z - w / 2], [0.145, y + 1.46, z + w / 2], GLASS, on ? M.WINDOW : M.GLASS); for (let m = 1; m < (w > 1.5 ? 4 : 3); m++) { const e = z - w / 2 + (w * m) / (w > 1.5 ? 4 : 3); D.quad([0.155, y, e + 0.025], [0.155, y, e - 0.025], [0.155, y + 1.5, e - 0.025], [0.155, y + 1.5, e + 0.025], STEEL); } D.box(0.14, y - 0.06, z, 0.1, 0.08, w + 0.16, RIB, 0, 'kb'); } }
      if (!up && first > 0.9) for (const [j, z] of Z.entries()) if (j !== door) { D.box(0.11, 0.5, z, 0.04, 0.62, 0.95, 0x24282a, 0, 'k'); D.quad([0.135, 0.26, z + 0.42], [0.135, 0.26, z - 0.42], [0.135, 0.74, z - 0.42], [0.135, 0.74, z + 0.42], GLASS, M.GLASS); }
      if (door >= 0) { const z = Z[door], t = Math.min(0.5, Math.max(0.14, first - 0.4)); D.box(0.13, t + 1.35, z, 0.14, 2.8, 1.75, 0xece7da, 0, 'kb'); D.box(0.2, t + 2.86, z, 0.34, 0.2, 2.1, 0xece7da, 0, 'k'); D.box(0.21, t + 1.12, z, 0.04, 2.25, 1.1, 0x2f5f58, 0, 'kb'); D.quad([0.235, t + 1.2, z + 0.32], [0.235, t + 1.2, z - 0.32], [0.235, t + 2.0, z - 0.32], [0.235, t + 2.0, z + 0.32], GLASS, q.home ? M.WINDOW : M.GLASS); D.box(0.26, t + 2.62, z, 0.2, 0.12, 0.26, 0xfff1cf, q.home ? M.LAMP : 0); p.box(0.6, t / 2 - 0.2, z, 1.2, t + 0.4, 1.9, 0xb9b1a2, CUT, 'kb'); if (t > 0.3) p.box(1.4, t / 4 - 0.2, z, 0.5, t / 2 + 0.4, 1.9, 0xb9b1a2, CUT, 'kb'); }
    }
  }
};

/** Low arcades of brick close both courts towards Hoyne Avenue. */
export function arcades(k: Kit) {
  for (const [a, b] of [[-1192.2, -1168.6], [-1159.6, -1135]]) {
    const L = b - a, p = k.at(-2405.6, (a + b) / 2), D = p.draw, n = 7, u = (L - 1) / n, r = u / 2 - 0.42, y0 = Math.min(p.under(0, L / 2), p.under(0, -L / 2)) - 0.2, sp = 2.15, T = 4.2, X = 0.3;
    for (let i = 0; i <= n; i++) { const z = -L / 2 + 0.5 + u * i, w = i % n ? 0.84 : 1.0; p.box(0, (sp + y0) / 2, z, X * 2, sp - y0, w, BRICK, B, 'b'); for (let y = 0.3; y < sp; y += 0.62) D.box(0, y, z, X * 2 + 0.08, 0.32, w + 0.08, RIB, 0, 'tb'); }
    for (let i = 0; i < n; i++) {
      const z = -L / 2 + 0.5 + u * (i + 0.5), N = 12, q = (e: number, x: number, t: number) => { const c = Math.cos((Math.PI * e) / N) * r; return [x, t ? T : sp + Math.sin((Math.PI * e) / N) * r, z - c]; };
      for (let j = 0; j < N; j++) { D.quad(q(j + 1, X, 0), q(j, X, 0), q(j, X, 1), q(j + 1, X, 1), BRICK, B); D.quad(q(j, -X, 0), q(j + 1, -X, 0), q(j + 1, -X, 1), q(j, -X, 1), BRICK, B); D.quad(q(j, X, 0), q(j + 1, X, 0), q(j + 1, -X, 0), q(j, -X, 0), RIB, B, true); }
      for (const s of [1, -1]) for (let j = 0; j < N; j++) { const e = (Math.PI * (j + 0.06)) / N, v = (Math.PI * (j + 0.94)) / N, x = s * (X + 0.03), P = (t: number, m: number) => [x, sp + Math.sin(t) * m, z - Math.cos(t) * m]; D.quad(P(v, r), P(e, r), P(e, r + 0.3), P(v, r + 0.3), j % 2 ? RIB : 0xb57d5e, 0, true); } // a ring of bricks on edge
      for (const e of [z - u / 2, z + u / 2]) { const m = e < z ? 1 : -1; for (const s of [1, -1]) { const c = [[s * X, sp, e], [s * X, sp, e + m * 0.42], [s * X, T, e + m * 0.42], [s * X, T, e]]; D.quad(c[0], c[1], c[2], c[3], BRICK, B, true); } }
    }
    p.block([[-X, -L / 2], [X, -L / 2], [X, L / 2], [-X, L / 2]], sp + r + 0.1, T); D.box(0, T + 0.06, 0, X * 2 + 0.26, 0.16, L + 0.1, STONE, CUT);
    D.beam([0, T + 0.1, 0], [0, T + 0.7, 0], 0.05, 0x24282a); D.box(0, T + 0.95, 0, 0.3, 0.44, 0.3, 0xffe2a6, M.LAMP); D.cyl(0, 0, T + 1.17, T + 1.36, 0.26, 0.03, 6, 0x24282a, G);
    for (const f of [0, Math.PI]) { const e = u * 0.5; D.box((f ? -1 : 1) * (X + 0.04), 3.62, f ? e : -e, 0.07, 0.56, 0.01, STONE); p.board(3.3, 0.46, (c, w, h) => { box(c, 0, 0, w, h, '#ddd3bc'); write(c, 'JULIA C. LATHROP HOMES', w / 2, h / 2, w * 0.9, h * 0.52, '#4e4638', { font: SERIF, weight: 700 }); }, (f ? -1 : 1) * (X + 0.07), T - 0.34, 0, { a: f, px: 120, key: 'lathrop' }); }
  }
  for (const [pts, w] of [[[[-2400.8, -1180.6], [-2436, -1180.6]], 1.7], [[[-2400.8, -1147.4], [-2434.5, -1147.4]], 1.7], [[[-2403, -1189.8], [-2440, -1189.8]], 1.4], [[[-2403, -1137], [-2434.5, -1137]], 1.4], [[[-2415, -1112], [-2450, -1112]], 1.7], [[[-2417, -1212], [-2450, -1212]], 1.7]] as [XZ[], number][]) walk(k, pts, w);
}

/** The playground in the south court: a tower with a slide, swings, two animals on springs, benches for whoever has to wait. */
export function play(k: Kit) {
  const RED = 0xc8452f, BLUE = 0x2f6fb0, YEL = 0xeab53a, GREY = 0x8f979b;
  const p = k.at(-2455, -1130, 0.12), D = p.draw, H = 1.45, y = 0.02;
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { D.cyl(x, z, -0.2, 3.1, 0.07, 0.07, 8, RED, G); p.post(x, z, 0.09, 0, 3.1); } p.floor(-1.05, -1.05, 1.05, 1.05, H, 0x6f7a80, M.CHECKER, 0.12);
  for (const s of [1, -1]) { D.quad([-1.3, 2.9, s * 1.3], [1.3, 2.9, s * 1.3], [0, 3.9, 0], [0, 3.9, 0], BLUE, 0, true); D.quad([s * 1.3, 2.9, 1.3], [s * 1.3, 2.9, -1.3], [0, 3.9, 0], [0, 3.9, 0], 0x3a7cc0, 0, true); }
  p.rail(-1, H, 1, 1, H, 1, 0.9, YEL); p.rail(-1, H, -1, -1, H, 1, 0.9, YEL); p.stairs(0, y, -3.1, 0, H, -1.05, 1.1, GREY, CUT); for (const s of [1, -1]) D.beam([s * 0.6, y + 0.9, -3.1], [s * 0.6, H + 0.9, -1.05], 0.05, YEL);
  const slide = (t: number): [number, number] => [1.05 + t * 3.3, H * Math.pow(1 - t, 1.25) + 0.16]; for (let i = 0; i < 9; i++) { const [a, b] = [slide(i / 9), slide((i + 1) / 9)]; D.quad([a[0], a[1], 0.36], [b[0], b[1], 0.36], [b[0], b[1], -0.36], [a[0], a[1], -0.36], YEL, G, true); for (const s of [1, -1]) D.beam([a[0], a[1] + 0.1, s * 0.4], [b[0], b[1] + 0.1, s * 0.4], 0.13, 0xd9a22c, G); const q = [[a[0], a[1], 0.36], [b[0], b[1], 0.36], [b[0], b[1], -0.36], [a[0], a[1], -0.36]].map((v) => p.world(v[0], v[1], v[2])); p.floors.quad(q[0], q[1], q[2], q[3], 0.1); }
  // Swings, two of them for the very small.
  const s = k.at(-2455, -1115.5, 0.1), E = s.draw, L = 7.2, T = 2.5; for (const e of [-L / 2, 0, L / 2]) { for (const x of [1.1, -1.1]) { E.beam([x, -0.1, e], [0, T, e], 0.09, BLUE, G); s.post(x, e, 0.1, 0, 1.6); } } E.beam([0, T, -L / 2 - 0.15], [0, T, L / 2 + 0.15], 0.1, RED, G);
  for (const [i, z] of [-2.6, -1.0, 1.0, 2.6].entries()) { const a = 0.05 * (i % 2 ? 1 : -1), low = i > 1 ? 0.62 : 0.5; for (const e of [0.22, -0.22]) E.beam([0, T, z + e], [a * 6, low, z + e], 0.02, GREY); if (i > 1) { E.box(a * 6, low + 0.02, z, 0.3, 0.06, 0.42, YEL); E.box(a * 6 - 0.14, low + 0.17, z, 0.05, 0.3, 0.42, YEL); E.box(a * 6 + 0.14, low + 0.2, z, 0.05, 0.12, 0.42, YEL); } else E.box(a * 6, low, z, 0.2, 0.04, 0.5, 0x26282a); }
  for (const [x, z, c, a] of [[-2449.5, -1124.5, 0x3f9a5a, 0.6], [-2447.6, -1121.4, 0xd8742c, -0.5]]) { const v = k.at(x, z, a), S = v.draw; for (let i = 0; i < 5; i++) S.cyl(0, 0, i * 0.07, i * 0.07 + 0.04, 0.12, 0.12, 9, GREY); S.tube([[-0.42, 0.62, 0], [-0.1, 0.56, 0], [0.24, 0.62, 0], [0.42, 0.86, 0]], [0.1, 0.17, 0.15, 0.09], 8, c, G); S.ball(0.5, 0.95, 0, 0.15, 0.12, 0.11, 8, c, G); S.beam([0.3, 0.86, -0.25], [0.3, 0.86, 0.25], 0.04, YEL); for (const e of [1, -1]) S.beam([0.44, 1.02, e * 0.05], [0.4, 1.14, e * 0.07], 0.04, c); v.post(0, 0, 0.3, 0, 1); }
  bench(k, -2463.5, -1131, 0); bench(k, -2463.5, -1117, 0);
}

/** Work on the seven empty blocks between Diversey, Damen and the river began in December 2026: a yard for the builders on the old paving, a board at Hoyne Avenue. What stands in the yard is guessed. */
export function works(k: Kit) {
  const Y: XZ[] = [[-2487.5, -1296], [-2466, -1296], [-2466, -1268], [-2487.5, -1268]]; chainFence(k, [...Y, Y[0]], { h: 1.85, gap: 5, gates: [[-2466, -1282], [-2478, -1268]] });
  const solid = (x: number, z: number, a: number, w: number, h: number, l: number, c: number, code = 0) => { const p = k.at(x, z, a), y = p.under(0, 0); p.box(0, y + h / 2, 0, w, h, l, c, code, 'b'); return { p, y }; };
  solid(-2484.6, -1289, 0, 2.4, 2.6, 6.1, 0x8a4a34, M.CORRUGATED); solid(-2484.6, -1281.6, 0, 2.4, 2.6, 6.1, 0x3f6a86, M.CORRUGATED);
  { const { p, y } = solid(-2476, -1293.4, Math.PI / 2, 2.5, 2.7, 8, 0xd9d6cc), D = p.draw; for (const z of [-2.6, 2.4]) { D.box(1.27, y + 1.7, z, 0.05, 0.9, 1.3, 0x3c4a52, M.WINDOW); } D.box(1.27, y + 1.25, 0, 0.05, 2, 0.9, 0x6d7a80); D.box(1.6, y + 0.12, 0, 0.7, 0.26, 1.2, 0x9a9488, CUT); }
  for (const z of [-1274, -1272.6]) { const { p, y } = solid(-2486, z, 0, 1.1, 2.2, 1.1, 0x3f7fa8); p.draw.box(0.56, y + 1.05, 0, 0.03, 1.9, 0.8, 0x356d92); p.draw.box(0, y + 2.26, 0, 1.2, 0.14, 1.2, 0xe4e6e2); }
  for (const [x, z, h] of [[-2470, -1290.5, 1.1], [-2470, -1288.6, 0.8]] as const) solid(x, z, 0.1, 1.2, h, 1.4, 0xb3775a, B); solid(-2470.4, -1273.6, 0.2, 1.3, 0.7, 3.6, 0xa9855a, M.PLANKS);
  const p = k.at(-2399.4, -1204, 0), D = p.draw, y = p.under(0, 0); for (const z of [-1.3, 1.3]) { D.box(-0.06, y + 1.1, z, 0.1, 2.4, 0.1, 0x8d7a5c); p.post(-0.06, z, 0.1, y, y + 2.2); } D.box(0, y + 1.6, 0, 0.05, 1.4, 3, 0xe9e6dc);
  p.board(2.9, 1.3, (c, w, h) => { box(c, 0, 0, w, h, '#f2efe6'); box(c, 0, 0, w, h * 0.3, '#7a4a34'); write(c, 'LATHROP HOMES', w / 2, h * 0.155, w * 0.86, h * 0.17, '#ffffff', { font: SERIF, weight: 700 }); write(c, 'SEVEN BUILDINGS OF 1938, MADE NEW', w / 2, h * 0.5, w * 0.88, h * 0.13, '#2d3338'); write(c, '309 homes, a room for everybody, two playgrounds', w / 2, h * 0.76, w * 0.88, h * 0.1, '#2d3338'); }, 0.04, y + 1.6, 0, { px: 90 });
}
