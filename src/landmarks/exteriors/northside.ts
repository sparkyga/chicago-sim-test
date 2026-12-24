import { M } from '../../game/art';
import { box, railing, SERIF, write, type Kit, type Place } from './kit';
import { fascia } from './lakeview';
import { band, bar, type XZ } from './roofs';
import { LIME } from './statues';

const G = M.GLOSS, RAINBOW = [0xe23b3b, 0xf28a2e, 0xf4d13d, 0x3aa655, 0x3568c4, 0x7d3fa0];

/** Rainbow pylons of the Legacy Walk, in pairs along Halsted, each with a bronze plaque towards the sidewalk. */
export const PYLONS: [number, number][] = [[25.6, -3405.6], [28.4, -3271.4], [44.8, -3271.8], [30.7, -3182.2], [50.8, -3152], [49.6, -3100.4], [32.2, -3099.6], [37.3, -2964.2], [52.4, -2964.6], [53.6, -2874.3], [39, -2874], [41.2, -2771.6], [55.6, -2771.5], [43.1, -2688.4], [57.9, -2688.4], [45.9, -2563.1], [60.4, -2563.1], [63.1, -2481.9], [48.4, -2481.8], [50.5, -2365.1], [64.8, -2364.9], [71.1, -2107.3]];
export const pylons = (from: number, to: number) => (k: Kit) => {
  for (const [x, z] of PYLONS) {
    if (z < from || z >= to) continue;
    const p = k.at(x, z, x < 57 + (z + 2365) * 0.0225 ? Math.PI : 0), D = p.draw, tan = 0xe8d2a0, side = 0xd2b888, metal = 0xb09c74;
    /** Tapered bar: at height y0 from u0 to v0 off the axis, at y1 from u1 to v1, `t` thick, on one of the four sides. */
    const fin = (turn: number, y0: number, y1: number, u0: number, v0: number, u1: number, v1: number, t: number, c = tan) => { const s = Math.sin(turn), o = Math.cos(turn), q = (u: number, y: number, w: number) => [u * o - w * s, y, u * s + w * o], h = t / 2; D.quad(q(u0, y0, h), q(v0, y0, h), q(v1, y1, h), q(u1, y1, h), c, G); D.quad(q(v0, y0, -h), q(u0, y0, -h), q(u1, y1, -h), q(v1, y1, -h), c, G); D.quad(q(v0, y0, h), q(v0, y0, -h), q(v1, y1, -h), q(v1, y1, h), side, G); D.quad(q(u0, y0, -h), q(u0, y0, h), q(u1, y1, h), q(u1, y1, -h), side, G); };
    // After photos: eight metres high, one metre wide. Four thin fins crossed at right angles carry a drum with the name, six bands of colour, a ladder of openings, and a lamp.
    D.cyl(0, 0, -0.1, 0.1, 0.62, 0.58, 14, 0xb5aea1, M.CONCRETE);
    const w = (y: number) => 0.5 - y * 0.036, drum = 2.55;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2; fin(a, 0.1, drum, 0, w(0.1), 0, w(drum), 0.09); fin(a, 3.1, 5.6, 0, w(3.1), 0, w(5.6), 0.07);
      fin(a, 5.6, 6.85, 0, 0.09, 0, 0.08, 0.07); fin(a, 5.6, 6.85, w(5.6) - 0.06, w(5.6), w(6.85) - 0.05, w(6.85), 0.07); for (let k = 0; k <= 6; k++) { const y = 5.6 + k * 0.205; fin(a, y, y + 0.05, 0.08, w(y) - 0.04, 0.08, w(y) - 0.04, 0.06, side); }
      [0.21, 0.15, 0.1].forEach((r, k) => fin(a, 6.85 + k * 0.17, 7.02 + k * 0.17, 0, r, 0, r - 0.01, 0.07));
    }
    D.cyl(0, 0, drum - 0.26, drum - 0.12, 0.3, 0.3, 12, metal, G); D.cyl(0, 0, drum - 0.12, drum, 0.36, 0.42, 12, metal, G); D.cyl(0, 0, drum, 3.0, 0.48, 0.48, 8, metal, G); D.cyl(0, 0, 3.0, 3.16, 0.42, 0.38, 12, tan, G);
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * (Math.PI / 4), r = 0.48 * Math.cos(Math.PI / 8) + 0.01; p.board(0.36, 0.22, (c, W, H) => { box(c, 0, 0, W, H, '#9c8a68'); write(c, i % 2 ? 'NORTH' : 'ALSTED', W / 2, H / 2, W * 0.96, H * 0.86, '#2f2820', { weight: 700 }); }, Math.cos(a) * r, drum + 0.23, -Math.sin(a) * r, { a, key: i % 2 ? 'pylonN' : 'pylonH', px: 150 }); }
    D.cyl(0, 0, 3.16, 4.42, 0.2, 0.2, 8, 0x6b5a3c, 0, false); RAINBOW.forEach((c, i) => { const y = 4.22 - i * 0.205; D.cyl(0, 0, y, y + 0.15, 0.31, 0.31, 14, c, M.SIGN); }); // rings round a dark core
    D.cyl(0, 0, 7.3, 7.72, 0.055, 0.035, 8, tan, G, false); D.ball(0, 7.84, 0, 0.09, 0.15, 0.09, 7, 0xfff3d6, M.LAMP);
    // Two bronze plaques of the walk toward the sidewalk, left and right of a fin.
    for (const e of [1, -1]) { D.box(0.07, 1.45, e * 0.25, 0.05, 0.82, 0.34, 0x5b4527, G); D.box(0.1, 1.66, e * 0.25, 0.02, 0.26, 0.2, metal, G); for (let i = 0; i < 4; i++) D.box(0.1, 1.42 - i * 0.075, e * 0.25, 0.015, 0.025, 0.25 - (i % 2) * 0.05, metal, G); }
    p.post(0, 0, 0.48, -0.2, 7);
  }
};

export function centerOnHalsted(k: Kit) {
  // North end of the block, by Waveland Avenue.
  const p = k.wall(27.6, -3124.2, 25.6, -3222.4), D = p.draw, z = -41;
  D.box(0.35, 5.2, z, 0.7, 0.5, 14, 0x8fa3aa); p.block([[0, z - 7], [0.7, z - 7], [0.7, z + 7], [0, z + 7]], 4.9, 5.5);
  fascia(p, 'CENTER ON HALSTED', z, 6.1, 12.4, 1.15, '#ffffff', '#2a3d49', { lit: true, out: 0.4 });
  RAINBOW.forEach((c, i) => D.box(0.24, 8.55 - i * 0.3, z, 0.36, 0.28, 12.5, c, G));
  // Three flags in front.
  const F = [['#e23b3b', '#f28a2e', '#f4d13d', '#3aa655', '#3568c4', '#7d3fa0'], ['#8fcbe8'], ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa']];
  [[26.5, -3182.6], [26.5, -3184.4], [26.5, -3186.2]].forEach(([x, zz], i) => {
    const q = k.at(x + 1.6, zz, 0); q.draw.cyl(0, 0, -0.1, 8.6, 0.06, 0.035, 8, 0xc3c8ca, G); q.draw.ball(0, 8.65, 0, 0.08, 0.08, 0.08, 8, 0xd9b45a, G); q.post(0, 0, 0.1, 0, 8);
    q.board(1.9, 1.15, (c, W, H) => { const s = F[i]; if (i === 1) { box(c, 0, 0, W, H, '#ffffff'); box(c, 0, H / 6, W, H / 6, s[0]); box(c, 0, (H * 4) / 6, W, H / 6, s[0]); c.fillStyle = '#e4002b'; for (let j = 0; j < 4; j++) { c.beginPath(); for (let e = 0; e < 12; e++) { const a = (e / 12) * Math.PI * 2, r = H * (e % 2 ? 0.06 : 0.13); c.lineTo(W * (0.2 + 0.2 * j) + Math.sin(a) * r, H / 2 - Math.cos(a) * r); } c.fill(); } } else s.forEach((col, j) => box(c, 0, (H * j) / s.length, W, H / s.length + 1, col)); }, 0.99, 7.9, 0, { a: -Math.PI / 2, both: true, px: 60 });
  });
}

export function townHall(k: Kit) {
  const p = k.wall(27, -3047.8, 26.8, -3063.4), D = p.draw, st = 0xcfc4ab;
  // Limestone portal with a police lamp on each side.
  D.box(0.3, 2.6, 0, 0.6, 5.4, 6.4, st, M.STONE, 'k'); D.box(0.4, 5.45, 0, 0.95, 0.5, 7, 0xdad0b8, M.CONCRETE, 'k'); p.block([[0, -3.2], [0.6, -3.2], [0.6, 3.2], [0, 3.2]], -0.2, 5.7);
  for (const z of [-2.5, 2.5]) { D.cyl(0.72, z, 0, 4.4, 0.26, 0.22, 14, 0xdad0b8, M.STONE); D.box(0.72, 4.5, z, 0.62, 0.24, 0.62, 0xdad0b8); D.box(0.72, 0.1, z, 0.66, 0.4, 0.66, 0xdad0b8); p.post(0.72, z, 0.3, -0.2, 4.6); }
  D.box(0.62, 1.55, 0, 0.06, 3.1, 2.7, 0x3a2a1e); for (const z of [-0.66, 0.66]) { D.box(0.67, 1.35, z, 0.05, 2.5, 1.1, 0x5a3d28, M.BOARDS); D.box(0.71, 1.75, z, 0.03, 1, 0.7, 0x2d363b, M.GLASS); } D.box(0.68, 2.85, 0, 0.05, 0.4, 2.3, 0x2d363b, M.GLASS);
  p.board(5.8, 0.62, (c, W, H) => { box(c, 0, 0, W, H, '#cfc4ab'); write(c, 'TOWN HALL', W / 2, H / 2, W * 0.9, H * 0.78, '#4a4336', { font: SERIF, weight: 700 }); }, 0.615, 3.9, 0);
  p.board(5.8, 0.42, (c, W, H) => { box(c, 0, 0, W, H, '#cfc4ab'); write(c, 'POLICE STATION', W / 2, H / 2, W * 0.9, H * 0.78, '#4a4336', { font: SERIF, weight: 700 }); }, 0.615, 4.55, 0);
  for (const z of [-4.1, 4.1]) { D.beam([0.05, 3.1, z], [0.5, 3.3, z], 0.05, 0x24282a); D.ball(0.55, 3.55, z, 0.2, 0.26, 0.2, 12, 0x3f74c9, M.SIGN); D.cyl(0.55, z, 3.24, 3.34, 0.1, 0.14, 10, 0x24282a); }
  const s = k.wall(-2.4, -3046.9, 27, -3047.8);
  s.board(9, 0.7, (c, W, H) => { box(c, 0, 0, W, H, '#cfc4ab'); write(c, 'TOWN HALL STATION', W / 2, H / 2, W * 0.9, H * 0.74, '#4a4336', { font: SERIF, weight: 700 }); }, 0.09, 4.4, -6); s.draw.box(0.035, 4.4, -6, 0.07, 0.8, 9.2, st, M.STONE, 'k');
}

/** Alta Vista Terrace: twenty houses on each side, and number one on the left is the twin of number twenty on the right. */
export function altaVista(k: Kit) {
  const Z = [-3469.5, -3477, -3484, -3491.6, -3499.2, -3506.6, -3513.9, -3521.2, -3528.4, -3536, -3543.4, -3550.4, -3557.7, -3565.2, -3572.6, -3579.8, -3587, -3594.7, -3602, -3609.8];
  const TOP_W = [7.8, 7.8, 11.3, 7.8, 7.7, 7.8, 7.6, 7.7, 7.8, 10.9, 10.9, 7.8, 7.8, 7.8, 7.7, 7.7, 7.7, 7.8, 7.8, 8.1], TOP_E = [8.7, 8.7, 8.2, 8.1, 8.1, 7.9, 8, 8, 8.2, 11.4, 11.5, 8.5, 8.4, 8.2, 8.4, 8.8, 10.7, 8.3, 8.1, 8.2];
  /** Where the house front is, going out from the middle of the street: maps are not exact enough to know. */
  const front = (x: number, at: number, dir: number, y: number) => { for (let d = 3.5; d < 11; d += 0.04) if (k.g.world.collision.blocked(x + dir * d, at, y + 3, y + 3.4)) return x + dir * d; return null; };
  const stone = [0xd9d0ba, 0xc7bda6, 0xb98a6c, 0xe5dfd0, 0xa9836a], green = 0x4f6f5f;
  for (const west of [true, false]) for (let i = 0; i < 20; i++) {
    const t = west ? i : 19 - i, z = Z[i] + (west ? 0 : 0.2), mid = -539 - i * 0.32, gy = k.ground(mid, z), wall = front(mid, z, west ? -1 : 1, gy) ?? (west ? -545.75 - i * 0.186 : -531.65 - i * 0.147), p = k.at(wall, z, west ? 0 : Math.PI), D = p.draw, y = (west ? TOP_W : TOP_E)[i] + 0.5, c = stone[t % 5], u = t % 2 ? 1.4 : -1.4;
    // Something over the cornice: gable, round pediment, balustrade, stepped wall or little towers.
    const kind = t % 5;
    if (kind === 0) { D.quad([0.5, y, 1.9], [0.5, y, -1.9], [0.5, y + 1.25, 0], [0.5, y + 1.25, 0], c, M.STONE); D.quad([0.05, y, -1.9], [0.05, y, 1.9], [0.05, y + 1.25, 0], [0.05, y + 1.25, 0], c); for (const s of [1, -1]) bar(D, [0.28, y + 0.03, s * 2.05], [0.28, y + 1.36, 0], 0.2, 0xe5dfd0); }
    else if (kind === 1) for (let j = 0; j < 8; j++) { const a = (Math.PI * j) / 8, b = (Math.PI * (j + 1)) / 8, q = (e: number, x: number) => [x, y + Math.sin(e) * 1.1, -Math.cos(e) * 1.6]; D.quad([0.5, y, 0], [0.5, y, 0], q(a, 0.5), q(b, 0.5), c); D.quad([0.05, y, 0], [0.05, y, 0], q(b, 0.05), q(a, 0.05), c); D.quad(q(a, 0.56), q(a, 0), q(b, 0), q(b, 0.56), 0xe5dfd0, 0, true); }
    else if (kind === 2) { D.box(0.3, y + 0.66, 0, 0.26, 0.1, 6.4, c); D.box(0.3, y - 0.02, 0, 0.3, 0.1, 6.4, c); for (let j = 0; j < 13; j++) D.cyl(0.3, -3 + j * 0.5, y, y + 0.62, 0.075, 0.055, 6, c); }
    else if (kind === 3) { D.box(0.3, y + 0.25, 0, 0.36, 0.5, 5, c, M.STONE); D.box(0.3, y + 0.7, 0, 0.36, 0.4, 3, c, M.STONE); D.box(0.3, y + 1.08, 0, 0.36, 0.36, 1.2, c, M.STONE); }
    else for (const s of [1, -1]) { D.box(0.3, y + 0.35, s * 2.6, 0.7, 0.7, 0.8, c, M.STONE); for (let j = 0; j < 4; j++) { const a = [[0.36, 0.42], [-0.36, 0.42], [-0.36, -0.42], [0.36, -0.42]], [m, n] = [a[j], a[(j + 1) % 4]]; D.quad([0.3 + m[0], y + 0.7, s * 2.6 + m[1]], [0.3 + n[0], y + 0.7, s * 2.6 + n[1]], [0.3, y + 1.5, s * 2.6], [0.3, y + 1.5, s * 2.6], green, M.SHINGLE, true); } }
    if (kind < 2) { const w = kind ? 1.6 : 2.05; D.quad([0.05, y, -w], [0.55, y, -w], [0.55, y, w], [0.05, y, w], c); } // seen from the street
    // A porch of two columns over the door on some, a stained glass light on others.
    const at = front(mid, z + (west ? u : -u), west ? -1 : 1, gy), o = at === null ? 0 : (at - wall) * (west ? 1 : -1); p.frame(o, 0, 0);
    if (t % 3 !== 1) { for (const s of [1, -1]) { D.cyl(0.95, u + s * 0.95, 0.5, 3.1, 0.13, 0.11, 10, 0xe9e4d8, M.CONCRETE); p.post(o + 0.95, u + s * 0.95, 0.13, 0, 3.4); } D.box(0.55, 3.25, u, 1.1, 0.34, 2.4, 0xe9e4d8, M.CONCRETE); D.box(0.55, 3.46, u, 1.2, 0.1, 2.6, c); }
    else D.box(0.08, 3.1, u, 0.1, 0.5, 1.3, [0x3f6fa0, 0xb84a3a, 0xd9a93a][t % 9 / 3 | 0], M.SIGN);
    p.frame();
  }
  // Gas lamps down both sides, on the grass and on the sidewalk, and a plate at each end.
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const p = k.at(-539.9 - i * 0.44 + (s > 0 ? 7.7 : -4.75), -3474 - i * 16.4 - (s > 0 ? 0 : 8)), D = p.draw; D.cyl(0, 0, -0.1, 0.5, 0.13, 0.09, 8, 0x23302b); D.cyl(0, 0, 0.5, 2.9, 0.055, 0.045, 8, 0x23302b); D.box(0, 2.9, 0, 0.5, 0.05, 0.05, 0x23302b); band(D, 0, 0, 2.98, 3.4, 0.11, 0.18, 6, 0xffe2a6, M.LAMP); band(D, 0, 0, 3.4, 3.62, 0.23, 0.04, 6, 0x23302b); p.post(0, 0, 0.12, 0, 3.4); }
  for (const [x, z, a] of [[-533.8, -3463.6, -Math.PI / 2], [-537.6, -3617.6, Math.PI / 2]]) { const p = k.at(x, z, a), D = p.draw; for (const s of [1, -1]) D.beam([0, 0, s * 0.75], [0, 1.9, s * 0.75], 0.09, 0x23302b); D.box(0, 1.5, 0, 0.08, 0.95, 1.9, 0x23302b); for (const f of [0, Math.PI]) p.board(1.75, 0.82, (c, W, H) => { box(c, 0, 0, W, H, '#5a4a2c'); write(c, 'ALTA VISTA TERRACE', W / 2, H * 0.36, W * 0.88, H * 0.3, '#e9d9a8', { font: SERIF, weight: 700 }); write(c, 'CHICAGO LANDMARK', W / 2, H * 0.7, W * 0.7, H * 0.17, '#e9d9a8', { weight: 600 }); }, f ? -0.05 : 0.05, 1.5, 0, { a: f, px: 150, key: 'alta' }); p.block([[-0.06, -0.95], [0.06, -0.95], [0.06, 0.95], [-0.06, 0.95]], 0, 2); }
}

/** Wunder's Cemetery, since 1859: stones of every size over the whole ground, in strips from west to east so that no strip is felt when it is built. */
const YARD: XZ[] = [[-994, -3806], [-986, -3791], [-946, -3727], [-773, -3730], [-771, -3630], [-587, -3633], [-592, -3814]];
export const wunders = (from: number, to: number) => (k: Kit) => {
  const W = k.g.world, st = [0xb9b4a8, 0xa39e93, 0xd3cec2, 0x8f8a80, 0x9b8074, 0x5b5a5c, 0xc4bca8], inside = (x: number, z: number) => { let o = false; for (let i = 0, j = YARD.length - 1; i < YARD.length; j = i++) { const [a, b] = YARD[i], [e, f] = YARD[j]; if (b > z !== f > z && x < ((e - a) * (z - b)) / (f - b) + a) o = !o; } return o; };
  let seed = 5 + Math.round(from + 2000); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let x0 = from; x0 < to; x0 += 5.2) for (let z0 = -3812; z0 < -3630; z0 += 4.4) {
    const x = x0 + (rnd() - 0.5) * 1.5, z = z0 + (rnd() - 0.5) * 1.1, r = rnd(), h = rnd(), kind = rnd(), tint = rnd();
    if (r < 0.42 || !inside(x, z) || Math.hypot(x + 960, z + 3746) < 9) continue;
    k.look(x, z);
    const s = W.surface(x, z);
    if (s.cls < 11 || s.cls > 14) continue;
    const q = W.collision.resolve(x, z, s.y, s.y + 1.2, 0.9, 0.2);
    if (q.hx || q.hz) continue;
    const p = k.at(x, z, (rnd() - 0.5) * 0.1, s.y), D = p.draw, c = st[Math.floor(tint * 7)], pale = st[2];
    if (kind < 0.1) { // obelisk on two steps
      const t = 2.6 + h * 2.2; D.box(0, 0.12, 0, 1.25, 0.4, 1.25, c, M.CONCRETE, 'b'); D.box(0, 0.62, 0, 0.8, 0.6, 0.8, c, M.CONCRETE, 'b'); for (let e = 0; e < 4; e++) { const a = e * (Math.PI / 2) + Math.PI / 4, b = a + Math.PI / 2, v = (g: number, y: number, w: number) => [Math.cos(g) * w, y, Math.sin(g) * w]; D.quad(v(b, 0.92, 0.42), v(a, 0.92, 0.42), v(a, t, 0.27), v(b, t, 0.27), c, M.CONCRETE); D.quad(v(b, t, 0.27), v(a, t, 0.27), [0, t + 0.3, 0], [0, t + 0.3, 0], c, M.CONCRETE); } p.post(0, 0, 0.62, 0, 2.6);
    } else if (kind < 0.19) { // pedestal with an urn or a ball
      const t = 1.1 + h * 0.9; D.box(0, 0.12, 0, 1.05, 0.4, 1.05, c, M.CONCRETE, 'b'); D.box(0, 0.3 + t / 2, 0, 0.62, t, 0.62, c, M.CONCRETE, 'tb'); D.box(0, 0.36 + t, 0, 0.84, 0.14, 0.84, c, M.CONCRETE); if (h > 0.5) { D.cyl(0, 0, 0.42 + t, 0.62 + t, 0.1, 0.1, 6, c); D.ball(0, 0.82 + t, 0, 0.24, 0.26, 0.24, 7, c); } else { D.box(0, 0.42 + t + 0.65, 0, 0.44, 1.3, 0.44, c, M.CONCRETE, 'b'); D.box(0, 0.42 + t + 1.34, 0, 0.6, 0.12, 0.6, c); D.ball(0, 0.42 + t + 1.6, 0, 0.2, 0.26, 0.2, 7, c); } p.post(0, 0, 0.5, 0, t + 0.5);
    } else if (kind < 0.24) { D.box(0, 0.2, 0, 0.5, 0.5, 0.8, c, M.STONE, 'b'); D.box(0, 1.15, 0, 0.17, 1.5, 0.2, c); D.box(0, 1.4, 0, 0.17, 0.2, 0.8, c); p.post(0, 0, 0.35, 0, 1.8); }
    else if (kind < 0.5) { const w = 0.55 + h * 0.3, t = 0.55 + h * 0.45, m = tint > 0.5 ? pale : c, v = (g: number, u: number) => [u, t + Math.sin(g) * w * 0.4, -Math.cos(g) * w / 2]; D.box(0, t / 2 - 0.1, 0, 0.16, t + 0.2, w, m, 0, 'tb'); for (let e = 0; e < 3; e++) { const a = (Math.PI * e) / 3, b = (Math.PI * (e + 1)) / 3; D.quad([0.08, t, 0], [0.08, t, 0], v(a, 0.08), v(b, 0.08), m); D.quad([-0.08, t, 0], [-0.08, t, 0], v(b, -0.08), v(a, -0.08), m); D.quad(v(a, 0.08), v(a, -0.08), v(b, -0.08), v(b, 0.08), m); } p.block([[-0.15, -w / 2], [0.15, -w / 2], [0.15, w / 2], [-0.15, w / 2]], 0, t + 0.2); }
    else if (kind < 0.76) { const w = 0.75 + h * 0.75, t = 0.5 + h * 0.4; D.box(0, 0.06, 0, 0.52, 0.28, w + 0.28, tone(c), 0, 'b'); D.box(0, 0.2 + t / 2, 0, 0.27, t, w, c, tint > 0.6 ? G : M.CONCRETE, 'b'); p.block([[-0.22, -w / 2], [0.22, -w / 2], [0.22, w / 2], [-0.22, w / 2]], 0, t + 0.2); }
    else D.box(0, 0.05, 0, 0.42, 0.14, 0.7, c, M.CONCRETE, 'b'); // flat marker in the grass
    if (h > 0.9 && kind > 0.24) for (let e = 0; e < 3; e++) D.ball(0.3, 0.12 + (e % 2) * 0.06, -0.12 + e * 0.12, 0.05, 0.06, 0.05, 4, [0xc8455a, 0xe9e4da, 0xe0b23b][e]);
  }
};
const tone = (c: number) => ((c >> 1) & 0x7f7f7f) + ((c >> 2) & 0x3f3f3f);

/** The way in from Clark Street: a drive between two plain posts with the iron leaves standing open, a fence, and the white board with the rules. */
export function wundersGate(k: Kit) {
  // Behind the sidewalk, which the map draws only two metres wide here, in the middle of the drive.
  const p = k.at(-957.98, -3746, Math.PI + 0.52), D = p.draw, iron = 0x23282a;
  for (const s of [1, -1]) {
    const y = p.under(0, s * 3.2); D.box(0, y + 1, s * 3.2, 0.62, 2.2, 0.62, LIME, M.STONE, 'b'); D.box(0, y + 2.16, s * 3.2, 0.8, 0.14, 0.8, LIME, M.CONCRETE); D.ball(0, y + 2.42, s * 3.2, 0.24, 0.24, 0.24, 10, LIME); p.bump(-0.31, 0.31, s * 3.2 - 0.31, s * 3.2 + 0.31, y - 0.2, y + 2.2);
    // Leaf of the gate, folded back along the drive.
    const q = (e: number, h: number) => { const x = -0.35 - e * 2.6, z = s * (2.95 + e * 0.25); return [x, p.under(x, z) + h, z]; }; for (const h of [0.18, 1.1, 1.72]) D.beam(q(0, h), q(1, h), 0.05, iron); for (let i = 0; i <= 13; i++) D.beam(q(i / 13, 0.1), q(i / 13, 1.72 + (i % 2 ? 0.16 : 0.04)), i % 13 ? 0.028 : 0.07, iron); const a = q(0, 0), b = q(1, 0); p.fence(a[0], a[2], b[0], b[2], a[1] - 0.2, a[1] + 1.8);
  }
  railing(p, [[0, 3.6], [0, 22]], 1.5); railing(p, [[0, -50], [0, -3.6]], 1.5);
  // Dark polished granite next to the fence.
  for (const [x, z, w, h] of [[-3, 6.6, 1.3, 1.05], [-3.8, 9.3, 1.05, 1.35], [-2.9, 12.1, 1.5, 0.9], [-4.4, 14.8, 1.1, 1.2], [-3.9, -10.4, 1.35, 1], [-3.1, -13.2, 1.05, 1.3]]) { const y = p.under(x, z), c = z > 9 ? 0x3a3a3f : 0x2b2d33; D.box(x, y + 0.08, z, 0.6, 0.34, w + 0.35, 0x77736c, M.CONCRETE, 'b'); D.box(x, y + 0.25 + h / 2, z, 0.26, h, w, c, G, 'b'); D.box(x + 0.135, y + 0.3 + h * 0.62, z, 0.02, 0.09, w * 0.6, 0xa9a59c, 0, 'k'); p.block([[x - 0.3, z - w / 2], [x + 0.3, z - w / 2], [x + 0.3, z + w / 2], [x - 0.3, z + w / 2]], y - 0.2, y + 0.3 + h); }
  // The board, white wood, readable from the sidewalk; asters round its feet.
  const x = -1.7, z = -6.6, y = p.under(x, z), white = 0xf1efe8; for (const s of [1, -1]) { D.box(x, y + 1.25, z + s * 0.78, 0.13, 2.7, 0.13, white, 0, 'b'); D.box(x, y + 2.64, z + s * 0.78, 0.2, 0.08, 0.2, white); p.post(x, z + s * 0.78, 0.12, y, y + 2.6); } for (const h of [0.74, 2.36]) D.box(x, y + h, z, 0.1, 0.14, 1.6, white); D.box(x, y + 1.55, z, 0.07, 1.5, 1.44, white);
  p.board(1.36, 1.44, (c, W, H) => { box(c, 0, 0, W, H, '#fbfaf5'); c.strokeStyle = '#4a4a48'; c.lineWidth = 2; c.strokeRect(6, 6, W - 12, H - 12); write(c, 'WELCOME TO', W / 2, H * 0.12, W * 0.4, H * 0.06, '#2b2b2a', { weight: 600 }); write(c, 'WUNDER’S CEMETERY', W / 2, H * 0.24, W * 0.84, H * 0.1, '#1d1d1c', { weight: 800 }); write(c, 'FOUNDED 1859', W / 2, H * 0.35, W * 0.36, H * 0.05, '#2b2b2a', { weight: 600 }); box(c, W * 0.14, H * 0.43, W * 0.72, H * 0.1, '#e9e6dc'); write(c, 'OPEN DAILY 8 TO 4:30', W / 2, H * 0.48, W * 0.64, H * 0.065, '#1d1d1c', { weight: 700 }); ['WALK SLOWLY. DRIVE SLOWER.', 'THE STONES ARE OLDER THAN THE STREET LAMPS.', 'PLEASE LEAN ON NEITHER.'].forEach((t, i) => write(c, t, W / 2, H * (0.64 + i * 0.1), W * 0.84, H * 0.05, '#4a4a48', { weight: 600 })); }, x + 0.045, y + 1.55, z, { px: 230 });
  for (let i = 0; i < 9; i++) { const u = x + 0.35 + ((i * 0.37) % 0.6), v = z - 1.1 + i * 0.27, g = p.under(u, v); D.ball(u, g + 0.16, v, 0.24, 0.26, 0.24, 6, i % 2 ? 0x5f7f3c : 0x6f8a45, M.FOLIAGE, -0.1); if (i % 2) D.ball(u + 0.1, g + 0.42, v, 0.07, 0.06, 0.07, 4, 0x9a7ac0); }
}

/** Name board of a city park, two posts and a panel. */
export function parkSign(p: Place, t: string, sub = 'CHICAGO PARK DISTRICT') {
  const D = p.draw;
  for (const s of [1, -1]) { D.box(0, 0.75, s * 1.25, 0.16, 1.7, 0.16, 0x4a3a28, M.BOARDS, 'b'); p.post(0, s * 1.25, 0.12, 0, 1.6); }
  D.box(0, 1.05, 0, 0.1, 0.95, 2.4, 0x2f4a35); p.block([[-0.08, -1.2], [0.08, -1.2], [0.08, 1.2], [-0.08, 1.2]], 0.5, 1.55);
  for (const f of [0, Math.PI]) p.board(2.3, 0.85, (c, W, H) => { box(c, 0, 0, W, H, '#2f4a35'); c.strokeStyle = '#e8dfc4'; c.lineWidth = H * 0.025; c.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9); write(c, t, W / 2, H * 0.42, W * 0.88, H * 0.36, '#f2ead2', { weight: 700 }); write(c, sub, W / 2, H * 0.75, W * 0.7, H * 0.14, '#d9cfae', { weight: 600 }); }, f ? -0.065 : 0.065, 1.05, 0, { a: f, px: 130, key: `park:${t}` });
}

export function dogBeach(k: Kit) {
  parkSign(k.at(789.4, -2803.5, 0.35), 'DOG BEACH', 'LEASHES ON AT THE GATE');
  // A tap with a bowl.
  const q = k.at(792.4, -2801.6); q.draw.cyl(0, 0, -0.1, 0.9, 0.06, 0.05, 8, 0x4c5a63, G); q.draw.tube([[0, 0.85, 0], [0.16, 0.86, 0], [0.2, 0.74, 0]], [0.03, 0.03, 0.025], 6, 0x9aa3a6, G); q.draw.cyl(0.26, 0, 0, 0.12, 0.16, 0.22, 12, 0x9aa3a6, G, false); q.draw.cyl(0.26, 0, 0.05, 0.08, 0.19, 0.19, 12, 0x9cc7d2, G); q.post(0, 0, 0.12, 0, 0.9);
}

/** Bird sanctuary: a timber platform at the edge of the woods, with a rail to lean on. */
export function birds(k: Kit) {
  const p = k.at(845, -3222, Math.PI - 0.1), D = p.draw, w = 0x8c7150;
  p.floor(-1.8, -2.4, 2.6, 2.4, 0.62, w, M.BOARDS, 0.12); for (const x of [-1.6, 0.4, 2.4]) for (const z of [-2.2, 2.2]) D.box(x, 0.1, z, 0.18, 1.1, 0.18, 0x6f583c, 0, 'tb');
  p.stairs(-3, -0.1, 0, -1.8, 0.62, 0, 1.8, w, M.BOARDS);
  p.rail(2.55, 0.62, -2.35, 2.55, 0.62, 2.35, 1.07, 0x6f583c); p.rail(-1.75, 0.62, 2.35, 2.55, 0.62, 2.35, 1.07, 0x6f583c); p.rail(-1.75, 0.62, -2.35, 2.55, 0.62, -2.35, 1.07, 0x6f583c); p.rail(-1.75, 0.62, 0.95, -1.75, 0.62, 2.35, 1.07, 0x6f583c); p.rail(-1.75, 0.62, -2.35, -1.75, 0.62, -0.95, 1.07, 0x6f583c);
  D.box(2.35, 1.6, 0, 0.55, 0.05, 1.7, 0x5b4a34); p.board(1.6, 0.5, (c, W, H) => { box(c, 0, 0, W, H, '#e9e1c8'); write(c, 'WHO IS PASSING THROUGH', W / 2, H * 0.2, W * 0.9, H * 0.2, '#33422f', { weight: 700 }); for (let i = 0; i < 6; i++) { const x = W * (0.12 + i * 0.152), y = H * 0.6; c.fillStyle = ['#8a4b2c', '#d8b13a', '#3c6fa8', '#5a5a55', '#b2382e', '#2f2f2f'][i]; c.beginPath(); c.ellipse(x, y, W * 0.045, H * 0.12, -0.4, 0, 7); c.fill(); c.beginPath(); c.arc(x + W * 0.035, y - H * 0.13, W * 0.02, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - W * 0.03, y + H * 0.05); c.lineTo(x - W * 0.075, y + H * 0.2); c.lineTo(x - W * 0.01, y + H * 0.1); c.fill(); } }, 2.33, 1.635, 0, { a: Math.PI, lean: Math.PI / 2, px: 200 });
  p.block([[2.05, -0.85], [2.6, -0.85], [2.6, 0.85], [2.05, 0.85]], 0.5, 1.7);
  const s = k.at(847.4, -3216.5, -0.3); parkSign(s, 'BIRD SANCTUARY', 'BILL JARVIS');
}
export const hamlinSign = (k: Kit) => parkSign(k.at(-2358.5, -1783, -0.8), 'HAMLIN PARK');
export const northPond = (k: Kit) => parkSign(k.at(949.5, -963.5, Math.PI), 'NORTH POND', 'NATURE SANCTUARY');

/** Lathrop Homes: a colonnade across the mouth of each courtyard on Hoyne Avenue, with the name over it. */
export function lathrop(k: Kit) {
  for (const [a, b] of [[-1192.2, -1168.6], [-1159.6, -1135]]) {
    const L = b - a, p = k.at(-2405.6, (a + b) / 2), D = p.draw, n = Math.round(L / 2.9);
    for (let i = 1; i < n; i++) { const z = -L / 2 + (L * i) / n, y = p.under(0, z); p.column(0, z, y - 0.1, 3.1, 0.2, 0xe2dccb, M.CONCRETE); D.box(0, y + 0.1, z, 0.56, 0.36, 0.56, 0xcfc8b4, 0, 'b'); D.box(0, 2.98, z, 0.52, 0.2, 0.52, 0xcfc8b4); }
    for (const s of [1, -1]) p.box(0, 1.6, s * (L / 2 - 0.4), 0.9, 4, 0.8, 0x9b5b48, M.BRICK, 'b');
    p.box(0, 3.3, 0, 0.8, 0.44, L - 0.06, 0xe2dccb, M.CONCRETE); D.box(0, 3.63, 0, 1.1, 0.2, L + 0.2, 0xcfc8b4);
    for (const f of [0, Math.PI]) p.board(6, 0.34, (c, W, H) => { box(c, 0, 0, W, H, '#e2dccb'); write(c, 'LATHROP HOMES', W / 2, H / 2, W * 0.8, H * 0.8, '#5a5040', { font: SERIF, weight: 700 }); }, f ? -0.415 : 0.415, 3.3, 0, { a: f, px: 100, key: 'lathrop' });
  }
}
