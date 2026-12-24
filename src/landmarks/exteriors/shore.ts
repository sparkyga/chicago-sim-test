import { M } from '../../game/art';
import { C } from '../../world/classes';
import { bird } from './figures';
import { edges, mass, spread } from './houses';
import { box, SERIF, warm, write, type Kit, type Place } from './kit';
import { fascia } from './lakeview';
import { parkSign } from './northside';
import { inset, pitched, skirt, type XZ } from './roofs';
import { sash } from './windows';

// The small things along the harbors and ponds of the park: fences, reeds, club houses, a shelter.
const G = M.GLOSS, W = M.BOARDS, WOOD = 0x8c7150, DARK = 0x5d4a35;

/** Chain-link fence through world points, `h` high. Solid. */
function link(k: Kit, pts: XZ[], h = 1.3) {
  const p = k.at(pts[0][0], pts[0][1]), D = p.draw, T = p.thin;
  for (let i = 0; i + 1 < pts.length; i++) {
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(1, Math.round(l / 2.6)), at = (j: number) => { const x = pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * j) / n - p.x, z = pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * j) / n - p.z; return [x, p.under(x, z), z]; };
    for (let j = 0; j < n; j++) { const a = at(j), b = at(j + 1); D.cyl(a[0], a[2], a[1] - 0.1, a[1] + h + 0.05, 0.03, 0.03, 6, 0x8f9698); if (j === n - 1) D.cyl(b[0], b[2], b[1] - 0.1, b[1] + h + 0.05, 0.03, 0.03, 6, 0x8f9698); D.beam([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.04, 0x8f9698); T.quad([a[0], a[1] + 0.03, a[2]], [b[0], b[1] + 0.03, b[2]], [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]], 0x7d8587, M.CHAINLINK); p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h); }
  }
}

/** Reeds where the water of a pond or harbor meets the land, inside a box of world coordinates. */
function reeds(k: Kit, x0: number, x1: number, z0: number, z1: number, most: number, step = 1.6) {
  const w = k.g.world, p = k.at((x0 + x1) / 2, (z0 + z1) / 2, 0), D = p.draw, green = warm();
  let n = 0;
  for (let x = x0; x < x1 && n < most; x += step) for (let z = z0; z < z1 && n < most; z += step) {
    k.look(x, z); if (w.classAt(x, z) !== C.POND && w.classAt(x, z) !== C.LAKE) continue;
    if (![[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([a, b]) => { const c = w.classAt(x + a, z + b); return c === C.LAWN || c === C.GRASS || c === C.MEADOW || c === C.WOODS; })) continue;
    n++; const y = p.under(x, z) - 0.1;
    for (let i = 0; i < 5; i++) { const a = i * 2.4 + x, r = 0.12 + i * 0.09, u = x - p.x + Math.cos(a) * r, v = z - p.z + Math.sin(a) * r, h = 1.0 + ((i * 7 + Math.round(x * 3 + z)) % 5 + 5) % 5 * 0.17, lx = Math.cos(a) * 0.18, lz = Math.sin(a) * 0.18, c = green ? (i % 2 ? 0x7f9a52 : 0x92a85f) : 0xb59f6b; D.quad([u - 0.025, y, v], [u + 0.025, y, v], [u + lx + 0.008, y + h, v + lz], [u + lx - 0.008, y + h, v + lz], c, 0, true); if (i % 2 === 0) D.box(u + lx, y + h + 0.07, v + lz, 0.05, 0.2, 0.05, 0x5e4028); }
  }
}
/** Tall grass and flowers on a patch of land, clear of paths. */
function prairie(k: Kit, x: number, z: number, r: number, n: number) {
  const w = k.g.world, p = k.at(x, z, 0), D = p.draw, green = warm();
  for (let i = 0; i < n; i++) { const a = i * 2.39996, q = r * Math.sqrt((i + 0.5) / n), u = Math.cos(a) * q, v = Math.sin(a) * q * 0.7, c = w.classAt(x + u, z + v); if (c !== C.LAWN && c !== C.GRASS && c !== C.MEADOW && c !== C.WOODS) continue; const y = p.under(u, v), h = 0.45 + ((i * 7) % 5) * 0.12; for (let e = 0; e < 5; e++) { const t = a + e * 1.26, X = Math.cos(t), Z = Math.sin(t), q2 = h * (0.7 + ((i + e) % 3) * 0.17); D.quad([u - Z * 0.028, y, v + X * 0.028], [u + Z * 0.028, y, v - X * 0.028], [u + X * 0.2 + Z * 0.004, y + q2, v + Z * 0.2 - X * 0.004], [u + X * 0.2 - Z * 0.004, y + q2, v + Z * 0.2 + X * 0.004], green ? (i % 3 ? 0x8aa257 : 0xa3ad62) : 0xb8a271, 0, true); } if (green && i % 2) D.beam([u, y, v], [u, y + h + 0.1, v], 0.02, 0x7d9150); if (green && i % 2) D.ball(u, y + h + 0.1, v, 0.09, 0.08, 0.09, 5, [0xe3bd3c, 0x9f7fb4, 0xf1ece0, 0xd9803c][i % 4]); }
}

/** Dog beach: a fence with two gates one behind the other, a bench, a board with the rules and balls that nobody took home. */
export function dogBeach(k: Kit) {
  parkSign(k.at(789.4, -2803.5, 0.35), 'DOG BEACH', 'LEASHES ON AT THE GATE');
  const q = k.at(792.4, -2801.6); q.draw.cyl(0, 0, -0.1, 0.9, 0.06, 0.05, 8, 0x4c5a63, G); q.draw.tube([[0, 0.85, 0], [0.16, 0.86, 0], [0.2, 0.74, 0]], [0.03, 0.03, 0.025], 6, 0x9aa3a6, G); q.draw.cyl(0.26, 0, 0, 0.12, 0.16, 0.22, 12, 0x9aa3a6, G, false); q.draw.cyl(0.26, 0, 0.05, 0.08, 0.19, 0.19, 12, 0x9cc7d2, G); q.post(0, 0, 0.12, 0, 0.9);
  const a: XZ = [794.72, -2805.14], b: XZ = [797.86, -2812.04], on = (p: XZ, r: XZ, t: number): XZ => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t], c: XZ = [797.82, -2803.98], d: XZ = [801.16, -2810.26];
  link(k, [[790.29, -2793.82], a, on(a, b, 0.5)]); link(k, [on(a, b, 0.78), b, [808.31, -2829.05]]); link(k, [b, d, c, on(c, a, 0.18)]); link(k, [on(c, a, 0.74), a]);
  // Both gates stand open.
  for (const [x, z, t] of [[...on(a, b, 0.5), 0.6], [...on(c, a, 0.18), 2.6]] as [number, number, number][]) { const p = k.at(x, z, t), D = p.draw; for (const h of [0.12, 1.25]) D.beam([0, h, 0], [1.25, h, 0], 0.04, 0x8f9698); D.beam([1.25, 0.05, 0], [1.25, 1.3, 0], 0.04, 0x8f9698); p.thin.quad([0, 0.1, 0], [1.25, 0.1, 0], [1.25, 1.25, 0], [0, 1.25, 0], 0x7d8587, M.CHAINLINK); }
  const s = k.at(803.6, -2816.5, 0.55), D = s.draw; for (const e of [-0.7, 0.7]) D.box(0, 0.2, e, 0.4, 0.5, 0.1, 0x55606a, 0, 'b'); s.box(0, 0.47, 0, 0.46, 0.07, 1.8, 0xb08a5f, W); D.box(-0.24, 0.82, 0, 0.06, 0.4, 1.8, 0xb08a5f, W);
  const r = k.at(799.8, -2805.4, -0.4), E = r.draw; for (const e of [-0.42, 0.42]) E.cyl(0, e, -0.1, 1.6, 0.04, 0.04, 6, 0x4c5a63); E.box(0, 1.25, 0, 0.05, 0.75, 1.0, 0x2f4a35);
  for (const f of [0, Math.PI]) r.board(0.96, 0.7, (g, w, h) => { box(g, 0, 0, w, h, '#f1ead6'); box(g, 0, 0, w, h * 0.24, '#2f4a35'); write(g, 'GOOD DOGS ONLY', w / 2, h * 0.12, w * 0.86, h * 0.14, '#f2ead2', { weight: 800 }); ['Close both gates.', 'Pick up after yours.', 'That stick is taken.'].forEach((t, i) => write(g, t, w / 2, h * (0.4 + i * 0.2), w * 0.8, h * 0.12, '#33422f', { weight: 600 })); }, f ? -0.035 : 0.035, 1.25, 0, { a: f, px: 200, key: 'gooddogs' });
  for (const [x, z, h] of [[801.5, -2815.2, 0xc9de3c], [806.8, -2819.6, 0xc9de3c], [804.1, -2811.8, 0xd8593c]]) { const v = k.at(x, z); v.draw.ball(0, 0.05, 0, 0.055, 0.055, 0.055, 8, h); }
  const o = k.at(809.4, -2817.4, 2.2); o.draw.tube([[-0.5, 0.05, 0.1], [0, 0.08, 0], [0.55, 0.05, 0.12]], [0.03, 0.04, 0.025], 6, 0x6f573c, W);
}

/** Bird sanctuary: a timber platform at the edge of the fenced woods, reeds on the water behind it, boxes on poles and a log for whoever comes by. */
export function birds(k: Kit) {
  const p = k.at(845, -3222, Math.PI - 0.1), D = p.draw, w = WOOD;
  p.floor(-1.8, -2.4, 2.6, 2.4, 0.62, w, W, 0.12); for (const x of [-1.6, 0.4, 2.4]) for (const z of [-2.2, 2.2]) D.box(x, 0.1, z, 0.18, 1.1, 0.18, 0x6f583c, 0, 'tb');
  p.stairs(-3, -0.1, 0, -1.8, 0.62, 0, 1.8, w, W);
  p.rail(2.55, 0.62, -2.35, 2.55, 0.62, 2.35, 1.07, 0x6f583c); p.rail(-1.75, 0.62, 2.35, 2.55, 0.62, 2.35, 1.07, 0x6f583c); p.rail(-1.75, 0.62, -2.35, 2.55, 0.62, -2.35, 1.07, 0x6f583c); p.rail(-1.75, 0.62, 0.95, -1.75, 0.62, 2.35, 1.07, 0x6f583c); p.rail(-1.75, 0.62, -2.35, -1.75, 0.62, -0.95, 1.07, 0x6f583c);
  D.box(2.35, 1.6, 0, 0.55, 0.05, 1.7, 0x5b4a34); p.board(1.6, 0.5, (c, X, H) => { box(c, 0, 0, X, H, '#e9e1c8'); write(c, 'WHO IS PASSING THROUGH', X / 2, H * 0.2, X * 0.9, H * 0.2, '#33422f', { weight: 700 }); for (let i = 0; i < 6; i++) { const x = X * (0.12 + i * 0.152), y = H * 0.6; c.fillStyle = ['#8a4b2c', '#d8b13a', '#3c6fa8', '#5a5a55', '#b2382e', '#2f2f2f'][i]; c.beginPath(); c.ellipse(x, y, X * 0.045, H * 0.12, -0.4, 0, 7); c.fill(); c.beginPath(); c.arc(x + X * 0.035, y - H * 0.13, X * 0.02, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - X * 0.03, y + H * 0.05); c.lineTo(x - X * 0.075, y + H * 0.2); c.lineTo(x - X * 0.01, y + H * 0.1); c.fill(); } }, 2.33, 1.635, 0, { a: Math.PI, lean: Math.PI / 2, px: 200 });
  p.block([[2.05, -0.85], [2.6, -0.85], [2.6, 0.85], [2.05, 0.85]], 0.5, 1.7);
  parkSign(k.at(847.4, -3216.5, -0.3), 'BIRD SANCTUARY', 'BILL JARVIS');
  // The fence stops short of the platform on both sides.
  link(k, [[843.22, -3266.9], [845.3, -3253.78], [840.15, -3250.11], [842.5, -3232], [842.6, -3226]], 1.5); link(k, [[843.6, -3218], [848.4, -3213], [851.33, -3204], [843.53, -3192.72], [842.35, -3171.91]], 1.5);
  reeds(k, 800, 842, -3252, -3190, 90); prairie(k, 838.5, -3214, 5, 60); prairie(k, 838, -3230, 5, 60);
  for (const [x, z, h, t] of [[835.5, -3216.5, 3.1, 0.4], [837.5, -3236, 2.8, 2.2]]) { const q = k.at(x, z, t), E = q.draw; E.cyl(0, 0, -0.1, h, 0.05, 0.045, 6, 0x6f583c, W); E.box(0, h + 0.18, 0, 0.26, 0.42, 0.26, 0xa58258, W); pitched(E, [-0.2, 0], [0.22, 0], 0.19, h + 0.39, h + 0.5, DARK, W, { over: 0.05 }); E.disc(0.135, h + 0.22, 0, 0.045, 8, 0x1f1a16); q.post(0, 0, 0.08, 0, h); }
  const l = k.at(836.2, -3222.6, 1.1), E = l.draw; E.tube([[-1.7, 0.16, 0.1], [0, 0.24, 0], [1.6, 0.18, -0.15]], [0.2, 0.22, 0.15], 9, 0x6b5640, W); E.beam([0.5, 0.35, 0], [0.8, 0.95, 0.2], 0.08, 0x6b5640); l.block([[-1.7, -0.2], [1.6, -0.2], [1.6, 0.2], [-1.7, 0.2]], 0, 0.4);
  if (warm()) { l.frame(-0.6, 0.42, 0, 1.2); bird(E, l.thin, 0.42, 0x8a4b2c, 0, { leg: 0.14, neck: [[0.12, 0.2, 0]], bill: 0.07, fat: 1.5, beak: 0x3a3026 }); l.frame(0.79, 0.98, 0.2, -0.5); bird(E, l.thin, 0.34, 0xd8b13a, 0, { leg: 0.12, neck: [[0.12, 0.2, 0]], bill: 0.07, fat: 1.5, beak: 0x3a3026 }); l.frame(); }
}

/** North Pond: reeds and prairie round the shore, a plank landing to look at the skyline from, and turtles on a log. */
export function northPond(k: Kit) {
  parkSign(k.at(949.5, -963.5, Math.PI), 'NORTH POND', 'NATURE SANCTUARY');
  reeds(k, 940, 1010, -1015, -915, 150); prairie(k, 951, -972, 6, 70); prairie(k, 953, -952, 6, 70); prairie(k, 948, -985, 5, 50);
  // Find the shore east of the sign, and lay the landing across it.
  const w = k.g.world, z = -958.5; let x = 948; k.look(975, z); while (x < 985 && w.classAt(x, z) !== C.POND) x += 0.4;
  if (x < 985) {
    const y0 = w.surface(x - 1.6, z).y, p = k.at(x, z, 0, y0), D = p.draw, low = p.under(x + 3 - x, 0);
    p.floor(-1.8, -1.5, 5.6, 1.5, 0.1, 0xa08560, W, 0.14); for (const a of [0.6, 3, 5.4]) for (const s of [1.35, -1.35]) { D.cyl(a, s, low - 1.6, a > 5 ? 0.9 : 0.05, 0.1, 0.1, 7, DARK, W); }
    p.rail(5.5, 0.1, -1.4, 5.5, 0.1, 1.4, 0.95, DARK); p.rail(1, 0.1, 1.42, 5.5, 0.1, 1.42, 0.95, DARK); p.rail(1, 0.1, -1.42, 5.5, 0.1, -1.42, 0.95, DARK);
    D.box(4.7, 0.52, 0, 0.42, 0.07, 1.9, 0xa08560, W); for (const s of [0.75, -0.75]) D.box(4.7, 0.3, s, 0.36, 0.42, 0.08, DARK, W); p.block([[4.5, -0.95], [4.9, -0.95], [4.9, 0.95], [4.5, 0.95]], 0.1, 0.56);
    // Turtles, in the warm months.
    p.frame(8.6, low + 0.02, 3.6, 0.7); D.tube([[-1.6, 0.02, 0], [0, 0.12, 0], [1.7, 0.0, 0.2]], [0.16, 0.17, 0.1], 8, 0x6b5640, W);
    if (warm()) for (const [a, s] of [[-0.9, 1], [-0.35, 0.8], [0.3, 1.1], [0.95, 0.7]]) { D.ball(a, 0.26, 0.02, 0.17 * s, 0.1 * s, 0.13 * s, 9, 0x4d5a3a, G); D.ball(a + 0.19 * s, 0.31, 0.02, 0.05 * s, 0.045 * s, 0.04 * s, 6, 0x8a8a4a); }
    p.frame();
  }
}

/** The rustic shelter by North Pond: eight tree trunks, a bench all round and a roof of wooden shakes. */
export function shelter(k: Kit) {
  const p = k.at(950.8, -1006.3, 0.2), D = p.draw, N = 8, at = (i: number, r: number, y: number) => { const a = ((i + 0.5) / N) * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  D.cyl(0, 0, -0.3, 0.12, 5.1, 5.1, 16, 0xb7ab93, M.STONE); p.floors.poly(Array.from({ length: N }, (_, i) => { const q = at(i, 5, 0), v = p.world(q[0], 0, q[2]); return [v[0], v[2]] as [number, number]; }), p.y + 0.12);
  for (let i = 0; i < N; i++) {
    const a = at(i, 4.3, 0), b = at(i + 1, 4.3, 0); D.cyl(a[0], a[2], 0, 2.75, 0.15, 0.12, 8, 0x6f583c, W, false); p.post(a[0], a[2], 0.17, 0, 2.8); D.beam([a[0], 2.7, a[2]], [b[0], 2.7, b[2]], 0.16, 0x6f583c, W); for (const s of [0, 1]) { const q = s ? b : a, r = s ? a : b; D.beam([q[0], 2.0, q[2]], [q[0] + (r[0] - q[0]) * 0.24, 2.66, q[2] + (r[2] - q[2]) * 0.24], 0.08, 0x7d6546, W); }
    const e0 = at(i, 5.3, 2.55), e1 = at(i + 1, 5.3, 2.55), m0 = at(i, 2.4, 3.95), m1 = at(i + 1, 2.4, 3.95), t0 = at(i, 0.25, 5.2), t1 = at(i + 1, 0.25, 5.2); D.quad(e1, e0, m0, m1, 0x7a6750, M.SHINGLE, true); D.quad(m1, m0, t0, t1, 0x86725a, M.SHINGLE, true);
    if (i % 4) { const c = at(i, 3.9, 0.5), d = at(i + 1, 3.9, 0.5), f = at(i, 3.45, 0.5), g = at(i + 1, 3.45, 0.5); D.quad(c, d, g, f, 0xa08560, W, true); D.beam([(c[0] + f[0]) / 2, 0.1, (c[2] + f[2]) / 2], [(c[0] + f[0]) / 2, 0.5, (c[2] + f[2]) / 2], 0.1, 0x6f583c); p.block([[c[0], c[2]], [d[0], d[2]], [g[0], g[2]], [f[0], f[2]]], 0, 0.52); const h = 0.95; D.beam([a[0], h, a[2]], [b[0], h, b[2]], 0.08, 0x7d6546, W); }
  }
  D.ball(0, 5.3, 0, 0.2, 0.28, 0.2, 8, 0x6f583c); D.box(0, 2.5, 0, 0.2, 0.3, 0.2, 0xffe2a6, M.LAMP); D.beam([0, 2.65, 0], [0, 4.6, 0], 0.03, 0x2b2f31);
}

const siding = (p: Place, l: number, h: number, wall: number, trim: number) => { const D = p.draw; D.box(0.04, h / 2 - 0.3, 0, 0.14, h + 0.6, l + 0.12, wall, M.LOUVER, 'kb'); for (const s of [1, -1]) D.box(0.1, h / 2, s * (l / 2 - 0.02), 0.1, h, 0.18, trim, 0, 'k'); D.box(0.1, h - 0.14, 0, 0.16, 0.28, l + 0.2, trim, 0, 'k'); };
/** The yacht club's house on the water in Belmont Harbor, white under a blue roof, with its signal mast. */
export function belmontClub(k: Kit) {
  const R: XZ[] = [[1073.76, -2786.91], [1081.87, -2789.95], [1086.33, -2778.59], [1078.29, -2775.34]], y = 0.35, H = 5.5;
  const area = R.reduce((s, a, i) => { const b = R[(i + 1) % 4]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), O = area < 0 ? R : [...R].reverse(); // outlines run the way `Kit.wall` wants them
  edges(k, O, y, (p, l) => { siding(p, l, H, 0xeeeae0, 0x2f5f86); const D = p.draw; for (const z of spread(l, 2.3, 0.6)) { sash(D, 0.1, 0.9, z, 1.3, 1.5, 0xffffff, true); sash(D, 0.1, 3.5, z, 1.3, 1.3, 0xffffff, Math.round(z) % 2 === 0); } D.box(0.55, 2.85, 0, 1.0, 0.14, l + 0.6, 0xb08a5f, W); for (const h of [3.35, 3.8]) D.box(1.02, h, 0, 0.05, 0.05, l + 0.6, 0xf3efe5); for (const z of spread(l + 0.6, 1.4)) D.box(1.02, 3.35, z, 0.05, 0.95, 0.05, 0xf3efe5); });
  const x = 1080, z = -2782.6, p = k.at(x, z, 0, y), L = O.map(([a, b]): XZ => [a - x, b - z]); skirt(p.draw, L, H + 0.02, H + 1.8, 2.6, 0x3f6d92, M.SHINGLE, 0x55606a); const D = p.draw; D.cyl(0, 0, H + 1.7, H + 7.2, 0.07, 0.04, 7, 0xf3efe5, 0); D.beam([0, H + 5.2, -1.1], [0, H + 5.2, 1.1], 0.05, 0xf3efe5);
  const f = k.wall(O[0][0], O[0][1], O[1][0], O[1][1], y), l = Math.hypot(O[1][0] - O[0][0], O[1][1] - O[0][1]); fascia(f, 'BELMONT STATION', 0, 2.62, Math.min(6, l - 1), 0.42, '#ffffff', '#2f5f86', { font: SERIF, weight: 700, out: 0.2 });
  p.frame(); if (warm()) for (const [i, c] of ([0xd8432f, 0xf4d13d, 0x3568c4, 0xf3efe5] as const).entries()) p.thin.quad([0, H + 5.0 - i * 0.42, 1.0], [0.5, H + 4.95 - i * 0.42, 1.1], [0.5, H + 4.7 - i * 0.42, 1.1], [0, H + 4.68 - i * 0.42, 1.0], c, M.FABRIC);
}
/** Yacht club at Diversey Harbor: a long low boathouse with a porch towards the boats. */
export function diverseyClub(k: Kit) {
  const R: XZ[] = [[1297.07, -933.24], [1304.43, -898.57], [1319.88, -901.65], [1319.48, -903.29], [1323.55, -904.03], [1320.65, -917.29], [1316.74, -916.5], [1312.39, -936.67]], y = k.ground(1296, -916), H = 3.7;
  edges(k, R, y, (p, l, i) => { siding(p, l, H, 0xe6dcc0, 0x3f6b4f); if (l < 3) return; for (const [j, z] of spread(l, 2.7, 0.6).entries()) { if (i === 0 && j === 6) { p.draw.box(0.14, 1.2, z, 0.12, 2.5, 1.5, 0x3f6b4f, 0, 'kb'); p.draw.box(0.22, 1.5, z, 0.04, 1.3, 1.0, 0x2b343b, M.WINDOW, 'k'); } else sash(p.draw, 0.1, 1.0, z, 1.5, 1.5, 0xf6f1e2, (i + j) % 3 === 0); } });
  const x = 1309, z = -917.5, p = k.at(x, z, 0, y), L = R.map(([a, b]): XZ => [a - x, b - z]); skirt(p.draw, inset(L, -0.6), H - 0.1, H + 2.4, 4.6, 0x5b6f63, M.SHINGLE, 0x5b6f63);
  fascia(k.wall(1297.07, -933.24, 1304.43, -898.57, y), 'DIVERSEY YACHT CLUB', 0, 3.05, 9, 0.62, '#fbf6e4', '#24406e', { font: SERIF, weight: 700, out: 0.24, border: '#d8b65a' });
}
/** Comfort station on the lakefront trail: brick with a tiled roof. */
export function comfort(k: Kit) {
  const R: XZ[] = [[870.84, -2599.56], [874.3, -2593.63], [882.11, -2598.16], [878.64, -2604.09]], y = k.ground(873, -2603), H = 3.6;
  edges(k, R, y, (p, l, i) => { const D = p.draw; D.box(0.04, H / 2 - 0.3, 0, 0.14, H + 0.6, l + 0.12, 0xb08672, M.BRICK, 'kb'); D.box(0.08, 0.3, 0, 0.18, 0.9, l + 0.2, 0xb7ab93, M.STONE, 'kb'); if (i % 2) for (const z of [-l / 4, l / 4]) { D.box(0.14, 1.15, z, 0.1, 2.3, 1.1, 0x3f5f54, 0, 'kb'); D.box(0.16, 2.45, z, 0.16, 0.2, 1.4, 0xd6cbb2, 0, 'k'); } else for (const z of spread(l, 1.8)) D.box(0.14, 2.7, z, 0.06, 0.5, 1.0, 0x2b343b, M.GLASS, 'k'); });
  const x = 876.5, z = -2598.9, p = k.at(x, z, 0, y), L = R.map(([a, b]): XZ => [a - x, b - z]); skirt(p.draw, inset(L, -0.7), H - 0.1, H + 2.0, 3.4, 0x8a5f4e, M.TILE, 0x8a5f4e);
}
/** North Pond's restaurant was a warming shelter for skaters: low, of brick and wood, with a band of windows on the water. */
export function warmingHouse(k: Kit) {
  const R: XZ[] = [[1030.88, -1096.3], [1032.95, -1099.34], [1027.66, -1102.88], [1031.89, -1109.13], [1037.04, -1105.66], [1038.35, -1107.6], [1042.56, -1104.77], [1044.09, -1107.04], [1053.65, -1100.63], [1050.77, -1096.38], [1056.38, -1092.61], [1053.46, -1088.3], [1049.52, -1090.95], [1046.31, -1086.2], [1044.66, -1087.31], [1040.21, -1080.74], [1028.4, -1088.67], [1032.72, -1095.05]].reverse() as XZ[], y = k.ground(1042, -1079), H = 3.2;
  edges(k, R, y, (p, l, i) => { const D = p.draw; D.box(0.03, H / 2 - 0.3, 0, 0.14, H + 0.6, l + 0.12, 0xa67d68, M.BRICK, 'kb'); D.box(0.1, H - 0.1, 0, 0.3, 0.24, l + 0.3, 0x5d4a35, W, 'k'); if (l < 2.6) return; for (const z of spread(l, 1.7, 0.5)) { D.box(0.12, 1.75, z, 0.08, 1.8, 1.45, 0x5d4a35, W, 'k'); D.box(0.18, 1.75, z, 0.04, 1.55, 1.2, 0x2b343b, M.WINDOW, 'k'); D.box(0.21, 2.2, z, 0.04, 0.07, 1.2, 0x5d4a35, 0, 'k'); } if (i % 3 === 0) D.box(0.24, 2.75, 0, 0.2, 0.3, 0.2, 0xffe2a6, M.LAMP); });
  mass(k, R, y, -1, H, 0x7a7468); const x = 1042, z = -1095, p = k.at(x, z, 0, y), D = p.draw; pitched(D, [-8.2, 5.5], [6.6, -4.6], 6.2, H + 0.02, H + 2.4, 0x6a5b48, M.SHINGLE, { hipA: 4, hipB: 4, over: 0.5 }); D.box(1.5, H + 2.4, -2.2, 0.9, 2.2, 0.9, 0xa67d68, M.BRICK, 'b');
}
