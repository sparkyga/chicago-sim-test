import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { awning, box, lamplight, write, type Draw, type Kit, type Place } from './kit';
import { bar, flat, stage, walls, type XZ } from './roofs';
import { sash } from './windows';

/** The two wedges at North, Damen and Milwaukee, drawn whole after photographs: the Flat Iron and the tower called The Robey. */
const G = M.GLOSS, B = M.BRICK, CUT = M.CONCRETE;

// ------------------------------------------------------- the Flat Iron ----
/** Milwaukee Avenue, the wall to the east, North Avenue and the narrow end, from the map. */
const IRON: XZ[] = [[-2263.98, 1067.47], [-2212.47, 1111.93], [-2188.29, 1085.29], [-2188.33, 1063.32], [-2264.07, 1065.26]];
/** The Flat Iron from the ground up: where its outline runs, where the ground is measured, and floor and ceiling of the third floor above it. The door is in the second bay on Milwaukee Avenue. */
export const LOFT = { outline: IRON, ground: [-2265.5, 1066] as XZ, floor: 8.2, top: 11.9, bay: 68.05 / 12, door: 1.5 };
/** Which side of the wall from a to b the house is on, for a direction n square to it. */
const inward = (R: XZ[], a: XZ, b: XZ, n: XZ) => { const x = R.reduce((q, p) => q + p[0], 0) / R.length, z = R.reduce((q, p) => q + p[1], 0) / R.length; return (x - (a[0] + b[0]) / 2) * n[0] + (z - (a[1] + b[1]) / 2) * n[1] > 0 ? 1 : -1; };
const CLAY = '#e2ddcd', DOT = '#39433f', WINE = '#6f3136';

/** A pier of white glazed tiles with rows of dark dots, a capital on top and a black foot. */
const pierArt: Draw = (c, W, H) => {
  box(c, 0, 0, W, H, CLAY); const u = W / 9;
  for (const k of [1.2, 2.9, 5.2, 6.9]) for (let y = H * 0.1; y < H * 0.985; y += u * 1.7) box(c, k * u, y, u * 0.9, u * 0.9, DOT);
  box(c, W * 0.47, H * 0.13, W * 0.06, H * 0.82, WINE); box(c, 0, 0, W, H * 0.085, '#d3ccb8'); box(c, 0, H * 0.082, W, H * 0.006, '#a59d88');
  c.fillStyle = '#b3aa93'; for (const [x, y] of [[0.2, 0.03], [0.8, 0.03], [0.5, 0.045]]) { c.beginPath(); c.arc(W * x, H * y, W * 0.15, 0, 7); c.fill(); }
  c.strokeStyle = '#c8c1ae'; c.lineWidth = Math.max(1, u * 0.12); for (let y = H * 0.1; y < H; y += H * 0.045) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
};
/** Panel under a row of windows, framed in dots. */
const panelArt: Draw = (c, W, H) => { box(c, 0, 0, W, H, CLAY); box(c, 0, 0, W, H * 0.13, '#efebdf'); const u = H * 0.085; for (const y of [0.24, 0.8]) for (let x = u; x < W - u; x += u * 1.8) { box(c, x, H * y, u, u, DOT); box(c, x + u * 0.9, H * y + u, u, u, DOT); } c.strokeStyle = '#c9c2b0'; c.lineWidth = Math.max(1, H * 0.02); for (let x = W / 6; x < W; x += W / 6) { c.beginPath(); c.moveTo(x, H * 0.42); c.lineTo(x, H * 0.76); c.stroke(); } };
/** The frieze over the top windows, with a dark roundel. */
const friezeArt: Draw = (c, W, H) => { box(c, 0, 0, W, H, CLAY); box(c, 0, 0, W, H * 0.16, '#efebdf'); box(c, 0, H * 0.16, W, H * 0.04, '#a59d88'); box(c, 0, H * 0.9, W, H * 0.05, '#b3aa93'); c.fillStyle = '#cbc3af'; c.beginPath(); c.arc(W / 2, H * 0.55, H * 0.28, 0, 7); c.fill(); c.fillStyle = WINE; c.beginPath(); c.arc(W / 2, H * 0.55, H * 0.18, 0, 7); c.fill(); for (let x = W * 0.05; x < W * 0.95; x += H * 0.16) if (Math.abs(x - W / 2) > H * 0.4) box(c, x, H * 0.76, H * 0.07, H * 0.07, DOT); };
const SHOPS = [['STUDIOS', '#e9dfc4', '#2c2a28'], ['PRINTS & FRAMES', '#f1e7cf', '#3a2a26'], ['COFFEE', '#f4e9cd', '#4a2f22'], ['RECORDS', '#f6f0df', '#1f3a46'], ['TAILOR', '#e9e2cf', '#37322e'], ['PAINTS', '#f7efdc', '#6f3136'], ['GALLERY', '#2a2a2a', '#dcd5c2'], ['HATS', '#f1e7cf', '#26352c']];
/** Black shop front with a glass door on one side. Something stands in every window. */
const shopArt = (i: number): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, '#191b1c'); const [t, fg, bg] = SHOPS[i % SHOPS.length], d = i % 2 ? 0.74 : 0.04;
  for (let j = 0; j < 4; j++) lamplight(c, W * (0.02 + j * 0.245), H * 0.03, W * 0.225, H * 0.15, '#465055');
  box(c, W * 0.02, H * 0.2, W * 0.96, H * 0.13, bg); write(c, t, W / 2, H * 0.265, W * 0.8, H * 0.09, fg, { lit: true, weight: 700 });
  lamplight(c, W * d, H * 0.37, W * 0.22, H * 0.57, '#3a4448'); box(c, W * (d + 0.18), H * 0.64, W * 0.012, H * 0.12, '#c9b27a');
  const x0 = i % 2 ? 0.03 : 0.3; lamplight(c, W * x0, H * 0.37, W * 0.67, H * 0.49, '#3d474b');
  c.save(); c.globalCompositeOperation = 'source-atop'; let s = i * 7 + 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; r(); r(); r();
  for (let j = 0; j < 7; j++) { c.fillStyle = ['#a24a35', '#3f6a7a', '#c79a45', '#5d6f4a', '#d8cfb8'][Math.floor(r() * 5)]; const w = W * (0.05 + r() * 0.05), h = H * (0.08 + r() * 0.16); c.fillRect(W * (x0 + 0.03 + j * 0.09), H * 0.86 - h, w, h); } c.restore();
  box(c, W * (x0 + 0.33), H * 0.37, W * 0.012, H * 0.49, '#191b1c');
};
/** The way up to the studios: a green arch with the number over it. */
const doorArt: Draw = (c, W, H) => {
  box(c, 0, 0, W, H, '#191b1c'); c.fillStyle = '#3f5a4b'; c.beginPath(); c.moveTo(W * 0.03, H); c.lineTo(W * 0.03, H * 0.3); c.bezierCurveTo(W * 0.08, H * 0.02, W * 0.92, H * 0.02, W * 0.97, H * 0.3); c.lineTo(W * 0.97, H); c.fill();
  c.save(); c.beginPath(); c.moveTo(W * 0.09, H * 0.31); c.bezierCurveTo(W * 0.14, H * 0.11, W * 0.86, H * 0.11, W * 0.91, H * 0.31); c.closePath(); c.clip(); lamplight(c, W * 0.09, H * 0.1, W * 0.82, H * 0.22, '#59666a'); c.restore();
  write(c, '1579', W / 2, H * 0.25, W * 0.2, H * 0.08, '#f4ead0', { weight: 700 }); write(c, 'FLAT IRON ARTS BUILDING', W / 2, H * 0.375, W * 0.8, H * 0.07, '#f0e4c2', { lit: true, weight: 700 });
  for (const x of [0.1, 0.32, 0.52, 0.74]) { lamplight(c, W * x, H * 0.44, W * 0.17, H * 0.5, '#46524f'); } box(c, W * 0.495, H * 0.66, W * 0.01, H * 0.13, '#c9b27a');
};

/** One street side of the Flat Iron, cut into equal bays. */
function ironSide(p: Place, l: number, first: number) {
  const D = p.draw, n = Math.round(l / 5.7), w = l / n, clay = 0xe2ddcd;
  for (let i = 0; i < n; i++) {
    const z = l / 2 - w * (i + 0.5), g = w - 1; // the first bay is the one at the reader's left
    D.box(0.03, 2.15, z, 0.06, 4.3, g, 0x191b1c, 0, 'k'); p.board(g, 3.9, i === first ? doorArt : shopArt(i * 3 + first), 0.075, 2, z, { px: 58, key: i === first ? 'iron:door' : `iron:shop${(i * 3 + first) % 8}` });
    if (i !== first && i % 4 === 2) awning(p, z, g, 2.95, 1.1, [0x6f3136, 0x2f4a41, 0x33404a][i % 3]);
    for (const [y, h] of [[5.35, 2.25], [8.85, 2.25]]) {
      // Three wide panes between narrow ones, in frames of the same clay.
      D.box(0.03, y + h / 2, z, 0.06, h, g, 0x2b343b, (i * 5 + Math.round(y)) % 3 ? M.GLASS : M.WINDOW, 'k'); for (const u of [-0.5, -0.36, -0.12, 0.12, 0.36, 0.5]) D.box(0.1, y + h / 2, z + u * g, 0.2, h, Math.abs(u) === 0.5 ? 0.1 : 0.17, clay, 0, 'ktb');
      for (const u of [-0.43, 0.43]) D.box(0.08, y + h * 0.52, z + u * g, 0.06, 0.08, g * 0.13, clay, 0, 'k');
      if ((i + Math.round(y)) % 4 === 0) D.quad([0.065, y + h * 0.35, z + g * 0.11], [0.065, y + h * 0.35, z - g * 0.11], [0.065, y + h, z - g * 0.11], [0.065, y + h, z + g * 0.11], 0xd8d2c2);
    }
    for (const [y, h] of [[4.8, 1.05], [8.22, 1.2]]) { D.box(0.1, y, z, 0.2, h, g, clay, 0, 'k'); p.board(g, h, panelArt, 0.215, y, z, { px: 52, key: 'iron:panel' }); }
    p.board(w, 1.3, friezeArt, 0.315, 11.8, z, { px: 52, key: 'iron:frieze' });
  }
  for (let i = 0; i <= n; i++) { const z = l / 2 - w * i, e = i === 0 ? -0.5 : i === n ? 0.5 : 0; D.box(0.14, 5.55, z + e, 0.28, 11.2, 1, clay, 0, 'k'); D.box(0.18, 0.45, z + e, 0.36, 1.3, 1.08, 0x141516, G, 'k'); p.board(1, 10, pierArt, 0.295, 6.1, z + e, { px: 60, key: 'iron:pier' }); }
  D.box(0.15, 11.8, 0, 0.3, 1.36, l, clay, 0, 'k'); D.box(0.24, 12.52, 0, 0.5, 0.18, l + 0.3, 0xefebdf); D.box(0.2, 11.12, 0, 0.42, 0.12, l, 0xefebdf, 0, 'k');
}
export function flatIron(k: Kit) {
  const y = k.ground(-2265.5, 1066), c = k.at(-2230, 1080, 0, y), D = c.draw, R = IRON.map(([x, z]): XZ => [x + 2230, z - 1080]), len = (i: number) => { const a = IRON[i], b = IRON[(i + 1) % 5]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }, side = (i: number) => { const a = IRON[i], b = IRON[(i + 1) % 5]; return k.wall(a[0], a[1], b[0], b[1], y); };
  walls(D, R, -0.8, 12.6, 0xe2ddcd); flat(D, R, 12, 0x8b8a82);
  // Solid below and above; the third floor is hollow, somebody plays golf there (lawn/flatiron.ts).
  c.block(R, -0.8, LOFT.floor); c.block(R, LOFT.top, 12.6);
  R.forEach((a, i) => { const b = R[(i + 1) % 5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: XZ = [-(b[1] - a[1]) / l * 0.35, (b[0] - a[0]) / l * 0.35], s = inward(R, a, b, n); c.block([a, b, [b[0] + n[0] * s, b[1] + n[1] * s], [a[0] + n[0] * s, a[1] + n[1] * s]], LOFT.floor, LOFT.top); });
  // The back of the parapet, a stack and two skylights on the roof.
  R.forEach((a, i) => { const b = R[(i + 1) % 5]; D.quad([b[0], 12, b[1]], [a[0], 12, a[1]], [a[0], 12.6, a[1]], [b[0], 12.6, b[1]], 0xb9b4a6); });
  c.box(14, 14, 12, 2.4, 4, 2.4, 0xa9825c, B, 'b'); for (const [x, z] of [[4, 6], [22, -2]]) { D.box(x, 12.4, z, 5, 0.8, 3, 0x9a958a, 0, 'b'); D.box(x, 12.95, z, 4.6, 0.3, 2.6, 0x4a5a62, M.GLASS, 'b'); }
  ironSide(side(0), len(0), 1); ironSide(side(3), len(3), 11);
  // Plain brick towards the alley.
  for (const i of [1, 2]) { const q = side(i), l = len(i), n = Math.floor(l / 4); q.draw.box(0.04, 6, 0, 0.08, 13.2, l, 0xb09a78, B, 'k'); for (let j = 0; j < n; j++) for (const h of [5.6, 9.1]) sash(q.draw, 0.08, h, -l / 2 + (l * (j + 0.5)) / n, 1.2, 1.9, 0xd2c8b4, (i + j) % 3 === 0); }
  // The narrow end: two dotted piers, a window between them on each floor, and a pressed shield.
  const e = side(4), E = e.draw, l = len(4), g = l - 1.24;
  for (const s of [1, -1]) { E.box(0.17, 5.55, s * (l / 2 - 0.22), 0.34, 11.2, 0.84, 0xe2ddcd, 0, 'k'); E.box(0.2, 0.45, s * (l / 2 - 0.22), 0.44, 1.3, 0.92, 0x141516, G, 'k'); e.board(0.84, 10, pierArt, 0.355, 6.1, s * (l / 2 - 0.22), { px: 60, key: 'iron:pier' }); }
  E.box(0.05, 2.1, 0, 0.1, 4.2, g, 0x191b1c, 0, 'k'); e.board(g, 3.6, (q, W, H) => { box(q, 0, 0, W, H, '#191b1c'); lamplight(q, W * 0.08, H * 0.03, W * 0.84, H * 0.16, '#465055'); lamplight(q, W * 0.08, H * 0.23, W * 0.84, H * 0.7, '#3a4448'); }, 0.115, 2, 0, { px: 70 });
  for (const y1 of [5.35, 8.85]) { E.box(0.05, y1 + 1.12, 0, 0.1, 2.25, g, 0x2b343b, M.WINDOW, 'k'); E.box(0.1, y1 + 1.15, 0, 0.1, 0.1, g, 0xe2ddcd, 0, 'k'); }
  for (const [y1, h] of [[4.8, 1.05], [8.22, 1.2]]) { E.box(0.1, y1, 0, 0.2, h, g, 0xd9d2c0, 0, 'k'); E.ball(0.2, y1, 0, 0.1, 0.36, 0.3, 10, 0xb3aa93); }
  E.box(0.15, 11.8, 0, 0.36, 1.36, l + 0.6, 0xe2ddcd); E.box(0.24, 12.52, 0, 0.56, 0.18, l + 0.9, 0xefebdf); e.board(l, 1.2, friezeArt, 0.345, 11.8, 0, { px: 70, key: 'iron:end' });
}

// ----------------------------------------------------------- the Robey ----
/** The narrow end towards the crossing, then Milwaukee Avenue, the back and North Avenue. */
const ROBEY: XZ[] = [[-2322.98, 1046.18], [-2322.48, 1043.89], [-2340.34, 1028.42], [-2351.5, 1041.33], [-2351.28, 1047.07]], RY = 6.1, STONE = 0xb9ab93, STRIP = 0x55605c, HX = -2338, HZ = 1040;
/** The part of the outline within `u` metres of the narrow end along North Avenue and `v` along Milwaukee. */
const wedge = (u: number, v: number): XZ[] => { const go = (a: XZ, b: XZ, d: number): XZ => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * d) / l - HX, a[1] + ((b[1] - a[1]) * d) / l - HZ]; }, [a, b, c, , e] = ROBEY; return [go(a, b, 0), go(b, a, 0), go(b, c, v), go(a, e, u)]; };
/** Wall top at a distance from the narrow end: the parapet climbs towards the crossing. */
const TIERS: [number, number][] = [[0.8, 41.2], [0.64, 42.5], [0.5, 43.8], [0.37, 45.2]], TOWER = 0.27, LU = 28.3, LV = 23.6;
const topAt = (f: number) => (f < TOWER ? 50.6 : TIERS.reduce((h, [t, y]) => (f < t ? y : h), 39.9));

/** What shows of the Robey from far away: the stepped top, the bronze cap and the mast. */
export function crown(S: Shape) {
  S.at(HX, RY, HZ, 0);
  const slab = (ring: XZ[], y0: number, y1: number) => { walls(S, ring, y0, y1, STONE, CUT); flat(S, ring, y1, 0x8f8a7e); };
  for (const [f, y] of TIERS) slab(wedge(LU * f, LV * f), 39, y); const T = wedge(LU * TOWER, LV * TOWER); slab(T, 39, 50);
  const c: XZ = [T.reduce((s, q) => s + q[0], 0) / 4 + 0.4, T.reduce((s, q) => s + q[1], 0) / 4], N = 8, br = 0x4a443c;
  // The cap grows out of the wedge and ends in an octagon.
  const rim = (r: number, y: number) => Array.from({ length: N }, (_, i) => { const a = Math.PI / 8 + (i / N) * Math.PI * 2; return [c[0] + Math.cos(a) * r, y, c[1] + Math.sin(a) * r]; });
  stage(S, c[0], c[1], 50, 50.7, 2.9, 2.9, 8, STONE, CUT, { turn: Math.PI / 8, cap: true }); stage(S, c[0], c[1], 50.7, 54.3, 2.55, 1.35, 8, br, G, { turn: Math.PI / 8, cap: true }); rim(2.6, 50.7).forEach((q, i) => bar(S, q, rim(1.4, 54.3)[i], 0.16, 0x5e574c));
  stage(S, c[0], c[1], 54.2, 54.6, 1.6, 1.5, 8, 0x5f8272, G, { turn: Math.PI / 8, cap: true }); stage(S, c[0], c[1], 54.6, 57.2, 0.95, 0.9, 8, 0xffe2a6, M.LAMP, { turn: Math.PI / 8 }); rim(1.02, 54.6).forEach((q, i) => bar(S, q, rim(0.98, 57.2)[i], 0.24, 0x5f8272)); stage(S, c[0], c[1], 57.1, 57.5, 1.35, 1.3, 8, 0x5f8272, G, { turn: Math.PI / 8, cap: true }); stage(S, c[0], c[1], 57.5, 59.3, 1.1, 0.12, 8, br, G, { turn: Math.PI / 8 });
  S.cyl(c[0], c[1], 59.1, 68, 0.09, 0.04, 6, 0x6d6a62, G); S.ball(c[0], 68.1, c[1], 0.2, 0.2, 0.2, 8, 0x6d6a62, G);
}
/** The tower whole: two tall floors of shops, then twelve rows of windows in dark strips between piers that run up past the parapet. */
export function robey(k: Kit) {
  const p = k.at(HX, HZ, 0, RY), R = ROBEY.map(([x, z]): XZ => [x - HX, z - HZ]), D = p.draw;
  walls(D, R, -0.8, 39.9, STONE, CUT); flat(D, R, 39.7, 0x8f8a7e); p.block(R, -0.8, 39.9);
  for (const [f, y] of [...TIERS, [TOWER, 50] as [number, number]]) p.block(wedge(LU * f, LV * f), 39, y); p.post(R[0][0] - 4, R[0][1] - 2, 1.6, 50, 57);
  const face = (q: Place, l: number, n: number, near: 1 | -1, main: boolean) => {
    const E = q.draw, w = l / n;
    for (let i = 0; i < n; i++) {
      const z = near * (l / 2 - w * (i + 0.5)), f = (w * (i + 0.5)) / l, top = topAt(f), s = w * 0.56, high = f < TOWER;
      // A strip of green metal with the windows in it.
      E.box(0.04, (9 + 39.2) / 2, z, 0.08, 30.2, s, STRIP, 0, 'k'); for (let j = 0; j < 10; j++) { const y = 9.3 + j * 3.02; E.box(0.09, y + 0.92, z, 0.06, 1.8, s - 0.1, 0x2b343b, (i * 7 + j * 5 + (main ? 1 : 0)) % 5 < 2 ? M.WINDOW : M.GLASS, 'k'); E.box(0.125, y + 0.95, z, 0.03, 0.08, s - 0.1, 0x8a8f88, 0, 'k'); if ((i * 3 + j * 11) % 9 === 0) E.box(0.3, y + 0.25, z, 0.44, 0.4, 0.6, 0xb9b6ac, M.LOUVER, 'k'); }
      if (high) { E.box(0.04, 42.6, z, 0.08, 5.6, s, STRIP, 0, 'k'); for (const y of [40, 43.2]) E.box(0.09, y + 0.92, z, 0.06, 1.8, s - 0.1, 0x2b343b, M.WINDOW, 'k'); arch(E, z, 45.4, s); E.box(0.1, 47.8, z, 0.12, 2.4, 0.22, 0x9c8f78, 0, 'k'); E.box(0.1, 47.8, z, 0.18, 1.2, 0.5, 0xcabda5, 0, 'k'); }
      else if (top > 41) E.box(0.06, (39.6 + top - 1.2) / 2, z, 0.1, top - 40.6, s * 0.5, 0x9c8f78, 0, 'k');
      if (!high) arch(E, z, 39.2, s);
      // Shop windows: one storey on the sidewalk, a tall one over it.
      E.box(0.04, 6, z, 0.08, 2.9, w - 0.7, 0x23292c, (i % 3) ? M.WINDOW : M.GLASS, 'k'); for (const u of [-0.25, 0, 0.25]) E.box(0.1, 6, z + u * (w - 0.7), 0.08, 2.9, 0.07, 0x6a7069, 0, 'k'); E.box(0.1, 6.9, z, 0.08, 0.07, w - 0.7, 0x6a7069, 0, 'k');
    }
    for (let i = 0; i <= n; i++) { const f = (w * i) / l, e = i === 0 ? -0.3 : i === n ? 0.3 : 0, z = near * (l / 2 - w * i + e), t = topAt(Math.max(0, f - 0.02)) + 0.55; E.box(0.17, (8.6 + t) / 2, z, 0.34, t - 8.6, 0.6, STONE, CUT, 'k'); E.box(0.12, t + 0.15, z, 0.24, 0.3, 0.36, 0xcabda5, CUT); E.box(0.16, 4.3, z, 0.32, 9, 0.7, 0xc2b59d, CUT, 'k'); }
    E.box(0.2, 8.5, 0, 0.42, 0.5, l, 0xcabda5, CUT, 'k'); E.box(0.18, 4.25, 0, 0.4, 0.5, l, 0xc2b59d, CUT, 'k'); E.box(0.12, 0.3, 0, 0.4, 1, l, 0x6e685d, CUT, 'k');
  };
  const arch = (E: Shape, z: number, y: number, s: number) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI, b = ((i + 1) / 8) * Math.PI, r = s / 2; E.quad([0.08, y, z], [0.08, y, z], [0.08, y + Math.sin(a) * r, z + Math.cos(a) * r], [0.08, y + Math.sin(b) * r, z + Math.cos(b) * r], STRIP); } };
  const n = ROBEY, s = k.wall(n[4][0], n[4][1], n[0][0], n[0][1], RY), m = k.wall(n[1][0], n[1][1], n[2][0], n[2][1], RY), e = k.wall(n[0][0], n[0][1], n[1][0], n[1][1], RY);
  // All places of a group draw into one shape, so each has to be given its turn.
  face(s.frame(), LU, 11, -1, true); face(m.frame(), LV, 9, 1, false); s.frame();
  // Street level: the doors of the hotel on North Avenue, a cafe on the corner.
  const glass = (door: number, t = ''): Draw => (c, W, H) => { box(c, 0, 0, W, H, '#1d2123'); const q = Math.round(W / H / 0.55); for (let i = 0; i < q; i++) { lamplight(c, (W * (i + 0.05)) / q, H * 0.05, (W * 0.9) / q, H * 0.2, '#465055'); lamplight(c, (W * (i + 0.05)) / q, H * 0.28, (W * 0.9) / q, H * (i === door ? 0.7 : 0.6), i === door ? '#59625f' : '#3a4448'); if (i === door) box(c, (W * (i + 0.8)) / q, H * 0.6, W * 0.006, H * 0.14, '#c9b27a'); } if (t) write(c, t, W * 0.3, H * 0.5, W * 0.4, H * 0.12, '#f3e6c4', { lit: true, weight: 600 }); };
  s.board(LU - 1, 3.6, glass(9), 0.085, 2.15, 0, { px: 40 }); m.board(LV - 1, 3.6, glass(3), 0.085, 2.15, 0, { px: 40 });
  s.box(1.05, 3.75, 3.3, 2.1, 0.28, 5.2, 0x1b1c1e); for (const u of [1.6, 5]) s.draw.beam([0.1, 5.4, u], [1.9, 3.9, u], 0.05, 0x1b1c1e, G); for (const u of [1.9, 3.3, 4.7]) s.draw.box(1.1, 3.58, u, 0.3, 0.05, 0.3, 0xfff1cf, M.LAMP);
  s.draw.box(2.08, 4.35, 3.3, 0.05, 0.86, 4.6, 0x1b1c1e); s.board(4.4, 0.78, (c, W, H) => { box(c, 0, 0, W, H, '#1b1c1e'); write(c, 'THE ROBEY', W / 2, H / 2, W * 0.92, H * 0.8, '#fff4d8', { lit: true }); }, 2.12, 4.35, 3.3, { px: 90 });
  // The narrow end: one strip of windows between two broad piers.
  const E = e.frame().draw, l = Math.hypot(n[1][0] - n[0][0], n[1][1] - n[0][1]);
  E.box(0.06, 27.8, 0, 0.12, 36, 1.06, STRIP, 0, 'k'); for (let j = 0; j < 12; j++) { const y = 9.3 + j * 3.02; E.box(0.13, y + 0.92, 0, 0.06, 1.8, 0.96, 0x2b343b, j % 3 ? M.GLASS : M.WINDOW, 'k'); E.box(0.17, y + 0.95, 0, 0.03, 0.08, 0.96, 0x8a8f88, 0, 'k'); } arch(E, 0, 45.8, 1.06);
  for (const q of [1, -1]) { E.box(0.17, 29.8, q * (l / 2 - 0.3), 0.34, 42.4, 0.66, STONE, CUT, 'k'); E.box(0.18, 4.3, q * (l / 2 - 0.2), 0.36, 9, 0.8, 0xc2b59d, CUT, 'k'); } E.box(0.2, 8.5, 0, 0.42, 0.5, l + 0.3, 0xcabda5, CUT, 'k'); E.box(0.18, 4.25, 0, 0.4, 0.5, l + 0.3, 0xc2b59d, CUT, 'k'); E.ball(0.2, 48.2, 0, 0.14, 1, 0.42, 10, 0xcabda5, CUT); E.box(0.18, 48, 0, 0.12, 3, 0.2, 0xcabda5, 0, 'k');
  E.box(0.07, 6, 0, 0.12, 2.9, 1.2, 0x2b343b, M.WINDOW, 'k'); e.board(1.2, 3.5, (c, W, H) => { box(c, 0, 0, W, H, '#1d2123'); lamplight(c, W * 0.1, H * 0.05, W * 0.8, H * 0.2, '#465055'); lamplight(c, W * 0.1, H * 0.29, W * 0.8, H * 0.66, '#59625f'); }, 0.075, 2.1, 0, { px: 60 });
  // The back, over the roofs of the neighbours.
  for (const [a, b] of [[2, 3], [3, 4]]) { const q = k.wall(n[a][0], n[a][1], n[b][0], n[b][1], RY), w = Math.hypot(n[b][0] - n[a][0], n[b][1] - n[a][1]); q.draw.box(0.03, 19.6, 0, 0.06, 40.4, w, 0xa8977c, B, 'k'); for (let j = 0; j < Math.floor(w / 3); j++) for (let h = 0; h < 11; h++) sash(q.draw, 0.06, 6.4 + h * 3.02, -w / 2 + 1.6 + j * 3, 1.1, 1.8, 0xb9ab93, (j + h * 3) % 5 === 0); }
}

// ----------------------------------------------------- Chopin Theatre ----
/** White glazed brick from 1918: three shop bays, a band of windows over them, blue panels, the name in brown letters. */
export function chopin(k: Kit) {
  const p = k.wall(-1388.46, 1863.27, -1402.79, 1863.61), D = p.draw, L = 14.33, w = 0xe9e6dc, css = '#e9e6dc', blue = 0x9fb8cf, H = 7.8, M0 = 0.9, W0 = 12.1; // the shops are W0 wide, a narrow bay with a door follows on the reader's right
  D.box(0.06, H / 2, 0, 0.12, H + 0.6, L, w, M.TILE, 'k'); p.box(0.1, H + 0.45, 0, 0.2, 0.95, L, w, M.TILE, 'k'); D.box(0.2, H - 0.05, 0, 0.5, 0.22, L + 0.2, 0xf4f1e8); D.box(0.2, H + 0.95, 0, 0.5, 0.16, L + 0.1, 0xf4f1e8); D.box(0.16, 4.02, 0, 0.4, 0.16, L, 0xf4f1e8, 0, 'k'); D.box(0.16, 5.02, 0, 0.36, 0.12, L, 0xf4f1e8, 0, 'k');
  for (let i = 0; i < 4; i++) {
    const g = W0 / 4 - 0.45, z = M0 + W0 / 2 - (W0 / 4) * (i + 0.5);
    D.box(0.13, 5.95, z, 0.04, 1.6, g, 0x7f9f9c, M.WINDOW, 'k'); for (const u of [-0.5, -0.27, 0.27, 0.5]) D.box(0.17, 5.95, z + u * g, 0.1, 1.6, 0.08, 0xf4f1e8, 0, 'k'); D.box(0.17, 5.13, z, 0.12, 0.1, g, 0xf4f1e8, 0, 'k');
    D.box(0.14, 7.2, z, 0.06, 0.5, g, blue, 0, 'k'); D.tube([[0.12, 7.2, z], [0.22, 7.2, z]], [0.19, 0.19], 10, 0xf4f1e8); D.box(0.16, 6.86, z, 0.1, 0.12, g + 0.1, 0xf4f1e8, 0, 'k');
  }
  for (let i = 0; i <= 4; i++) { const z = M0 + W0 / 2 - (W0 / 4) * i; D.box(0.2, 6.35, z, 0.22, 2.6, 0.3, 0xf4f1e8, 0, 'k'); D.box(0.26, 7.2, z, 0.2, 0.6, 0.2, 0xd9b45a, 0, 'k'); D.box(0.26, 6.6, z, 0.16, 0.2, 0.36, blue, 0, 'k'); }
  p.board(7.4, 0.72, (c, W, h) => { box(c, 0, 0, W, h, css); write(c, 'CHOPIN', W * 0.23, h * 0.52, W * 0.42, h * 0.78, '#7a4e2c', { font: "Georgia, serif", weight: 700 }); write(c, 'THEATRE', W * 0.745, h * 0.52, W * 0.46, h * 0.78, '#7a4e2c', { font: "Georgia, serif", weight: 700 }); c.strokeStyle = '#7a4e2c'; c.lineWidth = h * 0.05; c.beginPath(); c.arc(W * 0.48, h * 0.45, h * 0.26, 0.4, 5.4); c.stroke(); }, 0.135, 4.52, M0, { px: 110 });
  // Shops: the middle one is the way in, under a cloth with what is on.
  const shop = (i: number): Draw => (c, W, h) => {
    box(c, 0, 0, W, h, '#6e8a94'); box(c, 0, h * 0.96, W, h * 0.04, '#8b8a82'); const mid = i === 1;
    if (mid) { box(c, 0, 0, W, h, '#23262a'); for (const [x, u] of [[0.03, 0.2], [0.26, 0.23], [0.51, 0.23], [0.77, 0.2]]) lamplight(c, W * x, h * 0.3, W * u, h * 0.66, '#4a5254'); for (const x of [0.465, 0.52]) box(c, W * x, h * 0.6, W * 0.012, h * 0.14, '#c9b27a'); }
    else { box(c, W * 0.02, h * 0.02, W * 0.96, h * 0.2, '#7f9ba4'); const d = i ? 0.99 : 0.04; if (!i) { box(c, W * d, h * 0.3, W * 0.2, h * 0.66, '#3d4c52'); lamplight(c, W * (d + 0.03), h * 0.34, W * 0.14, h * 0.4, '#46524f'); } const x0 = i ? 0.06 : 0.32, u = i ? 0.88 : 0.62; box(c, W * x0, h * 0.28, W * u, h * 0.5, '#23262a'); lamplight(c, W * (x0 + 0.02), h * 0.3, W * (u - 0.04), h * 0.46, '#4a5254');
      c.save(); c.globalCompositeOperation = 'source-atop'; ['#8c2f3c', '#e6dcc4', '#2f4f7a', '#c79a35'].forEach((q, j) => { c.fillStyle = q; c.fillRect(W * (x0 + 0.06 + j * (u - 0.1) * 0.25), h * 0.38, W * 0.11, h * 0.28); }); c.restore(); }
  };
  for (let i = 0; i < 3; i++) { const g = W0 / 3 - 0.4, z = M0 + W0 / 2 - (W0 / 3) * (i + 0.5); p.board(g, 3.75, shop(i), 0.135, 1.98, z, { px: 80, key: `cho${i}` }); }
  for (let i = 0; i <= 3; i++) D.box(0.17, 1.95, M0 + W0 / 2 - (W0 / 3) * i, 0.24, 3.95, 0.42, 0xf4f1e8, M.TILE, 'k');
  p.board(3.4, 0.62, (c, W, h) => { box(c, 0, 0, W, h, '#8c2430'); write(c, 'TWO STAGES TONIGHT', W / 2, h / 2, W * 0.92, h * 0.66, '#fdf4e0', { lit: true, weight: 800 }); }, 0.3, 3.45, M0, { px: 110 }); D.box(0.2, 3.45, M0, 0.16, 0.68, 3.5, 0x23262a, 0, 'k');
  const z = -6.2; D.box(0.14, 1.35, z, 0.06, 2.7, 1.1, 0x3b2c24, M.BOARDS, 'k'); D.box(0.18, 1.7, z, 0.04, 1.5, 0.7, 0x2b343b, M.WINDOW, 'k'); D.tube([[0.1, 3.35, z], [0.22, 3.35, z]], [0.46, 0.46], 16, 0xf4f1e8); D.disc(0.235, 3.35, z, 0.32, 14, 0x2b343b, M.GLASS); sash(D, 0.12, 5.4, z, 0.7, 1.2, 0xd9b45a, true);
  // Lamps on both sides of the door, and a board on the sidewalk.
  for (const s of [1, -1]) { D.beam([0.2, 3, M0 + s * 2.0], [0.55, 3.1, M0 + s * 2.0], 0.05, 0x23262a, G); D.ball(0.58, 2.95, M0 + s * 2.0, 0.13, 0.16, 0.13, 8, 0xffe2a6, M.LAMP); }
  p.frame(1.7, p.under(1.7, 2.6), 2.6); for (const s of [1, -1]) D.beam([s * 0.28, 0, 0], [0, 0.95, 0], 0.05, 0x3b2c24); p.frame(); const u = p.under(1.7, 2.6); p.board(0.55, 0.8, (c, W, h) => { box(c, 0, 0, W, h, '#26302c'); write(c, 'ONE UPSTAIRS', W / 2, h * 0.24, W * 0.84, h * 0.14, '#f1ead6'); write(c, 'ONE DOWN', W / 2, h * 0.46, W * 0.84, h * 0.14, '#f1ead6'); write(c, 'SINCE 1918', W / 2, h * 0.76, W * 0.8, h * 0.13, '#e0b23c'); }, 1.86, u + 0.5, 2.6, { lean: 0.28, px: 130 }); p.post(1.7, 2.6, 0.3, u, u + 0.95);
}

