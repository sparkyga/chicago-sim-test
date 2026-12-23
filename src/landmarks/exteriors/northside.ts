import { M } from '../../game/art';
import { box, label, plinth, railing, SERIF, write, type Kit, type Place } from './kit';
import { fascia } from './lakeview';
import { band, bar } from './roofs';
import { LIME } from './statues';

const G = M.GLOSS, RAINBOW = [0xe23b3b, 0xf28a2e, 0xf4d13d, 0x3aa655, 0x3568c4, 0x7d3fa0];

/** Rainbow pylons of the Legacy Walk, in pairs along Halsted, each with a bronze plaque towards the sidewalk. */
export const PYLONS: [number, number][] = [[25.6, -3405.6], [28.4, -3271.4], [44.8, -3271.8], [30.7, -3182.2], [50.8, -3152], [49.6, -3100.4], [32.2, -3099.6], [37.3, -2964.2], [52.4, -2964.6], [53.6, -2874.3], [39, -2874], [41.2, -2771.6], [55.6, -2771.5], [43.1, -2688.4], [57.9, -2688.4], [45.9, -2563.1], [60.4, -2563.1], [63.1, -2481.9], [48.4, -2481.8], [50.5, -2365.1], [64.8, -2364.9], [71.1, -2107.3]];
export const pylons = (from: number, to: number) => (k: Kit) => {
  for (const [x, z] of PYLONS) {
    if (z < from || z >= to) continue;
    const p = k.at(x, z, x < 57 + (z + 2365) * 0.0225 ? Math.PI : 0), D = p.draw, b = 0x8a6b3e;
    D.cyl(0, 0, -0.2, 0.55, 0.52, 0.46, 12, 0xb5aea1, M.CONCRETE); D.cyl(0, 0, 0.55, 6.9, 0.23, 0.15, 12, b, G); D.cyl(0, 0, 6.9, 7.7, 0.15, 0.02, 10, b, G);
    RAINBOW.forEach((c, i) => { const y = 5.9 - i * 0.42; D.cyl(0, 0, y, y + 0.26, 0.44, 0.44, 16, c, G); D.cyl(0, 0, y - 0.05, y, 0.2, 0.44, 16, c, G, false); });
    D.box(0.3, 1.5, 0, 0.1, 0.9, 0.62, 0x5b4527, G); D.box(0.36, 1.68, 0, 0.03, 0.36, 0.3, b, G); for (let i = 0; i < 4; i++) D.box(0.36, 1.42 - i * 0.08, 0, 0.02, 0.025, 0.42 - (i % 2) * 0.08, b, G);
    p.post(0, 0, 0.5, -0.2, 7);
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

/** Thousands of strips of cloth tied to the school fence. */
export function fabric(k: Kit) {
  const p = k.at(446.5, -2353.5), D = p.draw, pts: [number, number][] = [[0, -24], [0, 0], [-29.5, 0.6]], cols = ['#d8382f', '#f08a2c', '#f2c93a', '#4fa64b', '#2f86c5', '#6a4fa3', '#e0609a', '#f3efe4', '#2aa79b'];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 3), t = Math.atan2(bx - ax, bz - az);
    for (let j = 0; j < n; j++) {
      const f = (e: number): [number, number] => [ax + ((bx - ax) * e) / n, az + ((bz - az) * e) / n], [x0, z0] = f(j), [x1, z1] = f(j + 1), y0 = p.under(x0, z0), y1 = p.under(x1, z1);
      D.beam([x0, y0, z0], [x0, y0 + 1.75, z0], 0.07, 0x8f9698); if (j === n - 1) D.beam([x1, y1, z1], [x1, y1 + 1.75, z1], 0.07, 0x8f9698); D.beam([x0, y0 + 1.72, z0], [x1, y1 + 1.72, z1], 0.05, 0x8f9698);
      p.board(l / n, 1.6, (c, W, H) => { // the mesh, and rags in bands of colour
        c.clearRect(0, 0, W, H); const r = (q: number) => { const v = Math.sin(q * 12.9898 + j * 7.7 + i) * 43758.5453; return v - Math.floor(v); };
        for (let a = 0; a < 30; a++) for (let b = 0; b < 15; b++) { const q = a * 31 + b; if (r(q) < 0.1) continue; const x = (W * a) / 30, y = H * (0.03 + b * 0.062); c.fillStyle = cols[(Math.floor((a + b * 0.8 + j * 30) / 5) + (r(q + 5) < 0.25 ? 3 : 0)) % cols.length]; c.save(); c.translate(x + W / 60, y); c.rotate((r(q + 2) - 0.5) * 0.5); c.fillRect(-W * 0.013, 0, W * 0.026, H * (0.09 + 0.07 * r(q + 3))); c.restore(); }
      }, (x0 + x1) / 2, (y0 + y1) / 2 + 0.9, (z0 + z1) / 2, { a: t, both: true, cut: true, key: `rag${j % 3}`, px: 100 });
      p.fence(x0, z0, x1, z1, Math.min(y0, y1) - 0.2, Math.max(y0, y1) + 1.75);
    }
  }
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

/** Wunder's Cemetery: rows of old stones under the trees, and a gate on Clark Street. In two halves, or building it would be felt. */
export const wunders = (from: number, to: number) => (k: Kit) => {
  const W = k.g.world, st = [0xb9b4a8, 0xa39e93, 0xc9c4b6, 0x8f8a80, 0x9b8074];
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) for (let j = 0; j < 40; j++) {
    const x = -742 + i * 5 + (rnd() - 0.5) * 0.8, z = -3778 + j * 3.4 + (rnd() - 0.5) * 0.7, r = rnd(), h = rnd(), kind = rnd();
    if (r < 0.52 || i < from || i >= to || Math.hypot(x + 690, z + 3700) > 82) continue;
    k.look(x, z);
    const s = W.surface(x, z);
    if (s.cls < 11 || s.cls > 14) continue;
    const q = W.collision.resolve(x, z, s.y, s.y + 1.2, 0.9, 0.2);
    if (q.hx || q.hz) continue;
    const p = k.at(x, z, (rnd() - 0.5) * 0.08, s.y), D = p.draw, c = st[Math.floor(rnd() * 5)];
    if (kind < 0.05) { D.box(0, 0.35, 0, 1.0, 0.8, 1.0, c, M.STONE, 'b'); D.cyl(0, 0, 0.75, 3 + h, 0.36, 0.2, 4, c, M.CONCRETE); D.cyl(0, 0, 3 + h, 3.4 + h, 0.2, 0.01, 4, c); p.post(0, 0, 0.55, 0, 3); }
    else if (kind < 0.13) { D.box(0, 0.2, 0, 0.5, 0.5, 0.8, c, M.STONE, 'b'); D.box(0, 1.15, 0, 0.17, 1.5, 0.2, c); D.box(0, 1.4, 0, 0.17, 0.2, 0.8, c); p.post(0, 0, 0.35, 0, 1.8); }
    else if (kind < 0.55) { const w = 0.6 + h * 0.3, t = 0.55 + h * 0.4; D.box(0, t / 2 - 0.1, 0, 0.18, t + 0.2, w, c, 0, 'tb'); for (let e = 0; e < 4; e++) { const a = (Math.PI * e) / 4, b = (Math.PI * (e + 1)) / 4, v = (g: number, u: number) => [u, t + Math.sin(g) * w * 0.4, -Math.cos(g) * w / 2]; D.quad([0.09, t, 0], [0.09, t, 0], v(a, 0.09), v(b, 0.09), c); D.quad([-0.09, t, 0], [-0.09, t, 0], v(b, -0.09), v(a, -0.09), c); D.quad(v(a, 0.09), v(a, -0.09), v(b, -0.09), v(b, 0.09), c, 0, true); } p.post(0, 0, 0.3, 0, 0.9); }
    else { const w = 0.7 + h * 0.6, t = 0.5 + h * 0.35; D.box(0, 0.08, 0, 0.5, 0.3, w + 0.25, c, 0, 'b'); D.box(0, 0.2 + t / 2, 0, 0.26, t, w, c, M.CONCRETE, 'b'); p.block([[-0.2, -w / 2], [0.2, -w / 2], [0.2, w / 2], [-0.2, w / 2]], 0, t + 0.2); }
  }
};
export function wundersGate(k: Kit) {
  const p = k.at(-964.4, -3757.9, Math.PI + 0.53), D = p.draw;
  for (const s of [1, -1]) { plinth(p, 0, s * 3.4, 1.1, 1.1, 3.4, LIME); D.ball(0, 3.8, s * 3.4, 0.38, 0.38, 0.38, 12, LIME); }
  for (let i = 0; i < 10; i++) { const a = (Math.PI * i) / 10, b = (Math.PI * (i + 1)) / 10; D.beam([0, 3.5 + Math.sin(a) * 1.5, -Math.cos(a) * 3.2], [0, 3.5 + Math.sin(b) * 1.5, -Math.cos(b) * 3.2], 0.09, 0x23282a); }
  p.board(5.2, 0.7, label('WUNDER’S CEMETERY', '#e9e2cc', '#23282a', { font: SERIF, weight: 700 }), 0.06, 3.75, 0, { px: 110 }); D.box(0, 3.75, 0, 0.1, 0.76, 5.3, 0x23282a); p.board(5.2, 0.7, label('WUNDER’S CEMETERY', '#e9e2cc', '#23282a', { font: SERIF, weight: 700 }), -0.06, 3.75, 0, { a: Math.PI, px: 110 });
  railing(p, [[0, 4], [0, 26]], 1.5); railing(p, [[0, -26], [0, -4]], 1.5);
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
