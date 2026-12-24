import { M } from '../../game/art';
import { clocks, dial } from './clock';
import { arcade, each, globe, mine, volume, win } from './facade';
import { box, label, lamplight, SERIF, type Kit, type Place } from './kit';
import { bar, flat, pitched, roofed, walls, type XZ } from './roofs';
import { LIME } from './statues';

/** Two field houses in the parks: Waveland with its clock tower, and Hamlin Park. */
const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, ROOF = M.SHINGLE, Q = Math.PI / 2;

/** Waveland, 1931: brick and limestone under slate roofs, an arcade toward the park, and the tower with the chimes in the corner. */
export function clockTower(k: Kit) {
  const y = k.ground(724, -3552), p = k.at(730, -3547.4, 0.261, y), D = p.draw, st = LIME, pale = 0xded5c0, brick = 0x855a4b, slate = 0x7c8684, ivy = 0x6d5a3a, wood = 0x9a7452, E = 4.5;
  const ring: XZ[] = [[-7.9, -10.2], [-8.1, -2.6], [-3, -2.6], [-3, 3.4], [-2.2, 3.4], [-2.1, 21.6], [-2.9, 21.6], [-3, 27.6], [4.8, 27.6], [4.7, 35.4], [8.8, 35.5], [8.8, 33.2], [10.5, 33.3], [10.1, 25.7], [16.6, 25.7], [16.6, 19.2], [14.2, 19.2], [14.3, 4.5], [16.4, 4.4], [16.3, -2.6], [11.6, -2.4], [11.8, -16.9], [3.9, -16.8], [3.6, -10]], ARC = 4;
  const n = ring.length, core: XZ[] = [...ring.slice(0, 4), [0.6, 3.4], [0.6, 21.6], ...ring.slice(6)]; // the arcade is a porch, 2.7 m deep
  walls(D, core, -0.6, E, brick, B); p.block(core, -0.6, E + 0.2); flat(D, ring, E - 0.02, 0x6a5a48, M.BOARDS);
  each(p, ring, (S, l, i) => {
    if (i === ARC) return;
    S.box(0.06, 0.25, 0, 0.12, 1.3, l + 0.1, st, ST, 'kb'); S.box(0.1, E - 0.12, 0, 0.24, 0.26, l + 0.2, pale, CUT, 'k');
    if (l < 3 || i === 0 || i === 2) return;
    const m = Math.max(1, Math.round(l / 3.4)); for (let j = 0; j < m; j++) win(S, 0, 1.5, -l / 2 + (l * (j + 0.5)) / m, 1.7, 1.9, { cols: 3, rows: 2, trim: pale, surround: 0.2, lit: (i * 5 + j) % 3 === 0 });
    for (let j = 1; j < m; j++) { S.box(0.24, 1.5, -l / 2 + (l * j) / m, 0.48, 3.4, 0.5, brick, B, 'kb'); S.quad([0.48, 3.2, -l / 2 + (l * j) / m + 0.28], [0.48, 3.2, -l / 2 + (l * j) / m - 0.28], [0, 3.8, -l / 2 + (l * j) / m - 0.28], [0, 3.8, -l / 2 + (l * j) / m + 0.28], pale, CUT); }
  });
  // Arcade: five round arches with stone rims and leaning buttresses between them, benches in the shade.
  p.frame(-2.15, 0, 12.5, Math.PI); { const L = 18.2, r = 1.38, at = [0, 1, 2, 3, 4].map((i): [number, number] => [-L / 2 + (L * (i + 0.5)) / 5, r]);
    arcade(D, 0, -L / 2, L / 2, -0.4, E, 0.5, at, 2.05, brick, B, pale); D.box(0.02, E - 0.12, 0, 0.3, 0.26, L, pale, CUT, 'k');
    for (let i = 0; i <= 5; i++) { const z = -L / 2 + (L * i) / 5; if (i % 5) { D.quad([0.95, -0.3, z + 0.26], [0.95, -0.3, z - 0.26], [0.3, 3.1, z - 0.26], [0.3, 3.1, z + 0.26], pale, ST); for (const s of [1, -1]) { const q = [[0, -0.3, z + s * 0.26], [0.95, -0.3, z + s * 0.26], [0.3, 3.1, z + s * 0.26], [0, 3.1, z + s * 0.26]]; if (s < 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], pale, ST); } D.quad([0.3, 3.1, z + 0.26], [0.3, 3.1, z - 0.26], [0, 3.5, z - 0.26], [0, 3.5, z + 0.26], pale, CUT); }
      p.bump(-0.5, i % 5 ? 0.6 : 0.05, z - 0.44, z + 0.44, -0.4, E); }
    D.box(-1.5, -0.1, 0, 3, 0.24, L, 0xbdb6a6, M.TILE, 'kb'); { const c = [[0.02, L / 2], [0.02, -L / 2], [-2.7, -L / 2], [-2.7, L / 2]].map(([a, b]) => { const [u, v] = [-2.15 - a, 12.5 - b]; return p.world(u, 0.03, v); }); p.floors.quad(c[0], c[1], c[2], c[3], 0.3, 12); }
    for (const [z] of at) { win(D, -2.72, 1.75, z, 1.5, 1.1, { cols: 3, rows: 1, trim: pale, lit: z > 2 }); D.box(-2.3, 0.45, z, 0.42, 0.08, 1.9, wood, M.BOARDS); for (const s of [0.8, -0.8]) D.box(-2.3, 0.22, z + s, 0.36, 0.4, 0.1, 0x3a3330, 0, 'b'); D.ball(-1.2, 4.1, z, 0.14, 0.18, 0.14, 8, 0xffe9c0, M.LAMP); D.beam([-1.2, 4.25, z], [-1.2, E, z], 0.03, 0x24282a); } p.frame(); }
  // Slate roofs, gables where the outline steps forward.
  const R = (a: XZ, b: XZ, half: number, top: number, o: { hipA?: number; hipB?: number; over?: number } = {}) => roofed(p, a, b, half, E, top, slate, ROOF, { wall: brick, wallCode: B, over: 0.35, ...o });
  R([6.1, -2.6], [6.1, 25.7], 8.2, 10.4); R([-8, -6.4], [6, -6.4], 3.8, 8.6, { over: 0 }); R([7.7, -16.85], [7.7, -2.6], 4, 8.7); R([-2.95, 24.6], [6, 24.6], 3, 7.7); R([7.4, 35.4], [7.4, 24], 2.75, 7.4); R([16.5, 1], [8, 1], 3.45, 8); R([16.6, 22.45], [8, 22.45], 3.25, 7.8);
  /** Coping on a gable, with shoulders and a stone at the peak. */
  const gable = (x: number, z: number, a: number, half: number, top: number, leaf = false) => { p.frame(x, 0, z, a); for (const s of [1, -1]) { bar(D, [0.02, E - 0.1, s * (half + 0.15)], [0.02, top + 0.25, 0], 0.34, pale, CUT); D.box(0.02, E - 0.15, s * half, 0.5, 0.5, 0.6, pale, CUT); } D.box(0.02, top + 0.35, 0, 0.42, 0.5, 0.42, pale, CUT); if (!leaf) { win(D, 0.02, E + 0.35, 0, half * 0.42, half * 0.5, { cols: 3, rows: 2, trim: pale, surround: 0.16 }); } p.frame(); };
  gable(-8.02, -6.4, Math.PI, 3.8, 8.6, true); gable(7.7, -16.88, Q, 4, 8.7); gable(-2.98, 24.6, Math.PI, 3, 7.7); gable(7.1, 35.45, -Q, 2.4, 7.2); gable(16.45, 1, 0, 3.45, 8); gable(16.62, 22.45, 0, 3.25, 7.8);
  // Ivy has taken the gable beside the tower.
  p.frame(-8.05, 0, -6.4, Math.PI); { const leaf = (z: number, yy: number, r: number, i: number) => D.ball(0.08, yy, z, 0.22, r, r * 1.15, 6, i % 3 ? ivy : 0x55603a, M.IVY); for (let i = 0; i < 46; i++) { const u = ((i * 0.618) % 1) * 2 - 1, v = ((i * 0.414) % 1), h = 0.2 + v * (E + (1 - Math.abs(u)) * 3.6 - 0.4); leaf(u * 3.6, h, 0.55 + ((i * 7) % 5) * 0.09, i); } p.frame(-5.4, 0, -2.6, -Q); for (let i = 0; i < 16; i++) leaf(((i * 0.618) % 1) * 4.6 - 2.3, 0.2 + ((i * 0.37) % 1) * 3.9, 0.55, i); p.frame(); }
  tower(k, p, brick, st, pale, wood);
  void n; void globe; void volume; void mine; void pitched;
}

/** The tower: four corner buttresses chequered with stone, a pair of louvred lancets, the clocks above them, battlements. */
function tower(k: Kit, p: Place, brick: number, st: number, pale: number, wood: number) {
  const D = p.draw, X = 2.94, x0 = -3.07, Z = 2.6, z0 = -2.47, cx = (X + x0) / 2, cz = (Z + z0) / 2, w = X - x0, d = Z - z0, T = 20.4;
  D.box(cx, T / 2 - 0.3, cz, w - 0.5, T + 0.6, d - 0.5, brick, B, 'b'); p.block([[x0 - 0.3, z0 - 0.3], [X + 0.3, z0 - 0.3], [X + 0.3, Z + 0.3], [x0 - 0.3, Z + 0.3]], -0.6, T + 0.3);
  // Corners in three stages, each a little slimmer, with alternating quoins.
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const x = cx + sx * (w / 2 - 0.42), z = cz + sz * (d / 2 - 0.42);
    for (const [a, b, s] of [[-0.5, 6.6, 1.72], [6.6, 14.2, 1.46], [14.2, T + 1.3, 1.24]]) { D.box(x, (a + b) / 2, z, s, b - a, s, brick, B, 'tb'); D.box(x, b + 0.05, z, s + 0.16, 0.3, s + 0.16, pale, CUT, b > T ? '' : 'b');
      for (let i = 0, y = Math.max(a, 1.9) + 0.35; y < b - 0.4; y += 0.62, i++) { const g = i % 2 ? 0.5 : 0.3, o = s / 2 + 0.015; for (const e of [1, -1]) { D.box(x + sx * o, y, z + e * (s / 2 - g / 2), 0.05, 0.4, g, pale, CUT, 'tb'); D.box(x + e * (s / 2 - g / 2), y, z + sz * o, g, 0.4, 0.05, pale, CUT, 'tb'); } } }
    D.box(x, 0.65, z, 1.96, 2.5, 1.96, st, ST, 'b'); D.box(x, 1.95, z, 2.06, 0.2, 2.06, pale, CUT);
    for (const e of [1, -1]) { D.box(x + e * 0.42, T + 1.65, z + 0.42, 0.4, 0.55, 0.4, pale, CUT, 'b'); D.box(x + e * 0.42, T + 1.65, z - 0.42, 0.4, 0.55, 0.4, pale, CUT, 'b'); }
  }
  const FACES = [[X - 0.25, cz, 0, d], [x0 + 0.25, cz, Math.PI, d], [cx, Z - 0.25, -Q, w], [cx, z0 + 0.25, Q, w]].map(([x, z, a, l]) => {
    p.frame(x, 0, z, a);
    const free = l - 2.4;
    // Stone belts, a rib up the middle, slits, the lancets with green louvres.
    for (const [y, h] of [[6.7, 0.3], [T - 7.9, 0.26], [T - 0.35, 0.3]]) D.box(0.08, y, 0, 0.18, h, free + 0.5, pale, CUT, 'k');
    D.box(0.12, 9.6, 0, 0.24, 5.6, 0.24, pale, CUT, 'k'); for (const s of [1, -1]) { D.box(0.03, 9.3, s * 0.72, 0.06, 1.6, 0.36, 0x26292a, M.GLASS, 'k'); D.box(0.05, 8.42, s * 0.72, 0.12, 0.14, 0.5, pale, 0, 'k'); }
    for (const s of [1, -1]) { const m = s * 0.6, r = 0.46, y = T - 7.5, f = 3.2, N = 5, q = (t: number, e: number): [number, number] => { const g = Math.PI / 3 * t; return [m + e * (1 - 2 * Math.cos(g) + 0) * -r * 1 + 0, y + f + Math.sin(g) * 2 * r]; };
      D.quad([0.03, y, m + r], [0.03, y, m - r], [0.03, y + f, m - r], [0.03, y + f, m + r], 0x35584a, M.LOUVER);
      for (const e of [1, -1]) for (let i = 0; i < N; i++) { const [za, ya] = q(i / N, e), [zb, yb] = q((i + 1) / N, e), a = [0.03, ya, za], b = [0.03, yb, zb], c = [0.03, ya, m], g = [0.03, yb, m]; D.quad(c, a, b, g, 0x35584a, M.LOUVER, true); bar(D, [0.07, ya, za], [0.07, yb, zb], 0.15, pale, CUT); }
      for (const e of [1, -1]) D.box(0.07, y + f / 2, m + e * (r + 0.05), 0.16, f, 0.14, pale, CUT, 'k'); }
    p.board(1.9, 1.9, dial(), 0.12, T - 1.75, 0, { key: 'dial', px: 130, on: true }); D.tube([[0, T - 1.75, 0], [0.1, T - 1.75, 0]], [1.08, 1.06], 24, pale);
    // Battlements between the corners.
    D.box(-0.1, T + 0.15, 0, 0.5, 0.9, free + 0.4, pale, CUT, 'b'); for (let i = 0; i < 3; i++) D.box(-0.1, T + 0.85, -free / 2 + 0.25 + (i * (free - 0.5)) / 2, 0.5, 0.6, 0.55, pale, CUT, 'b');
    const c = Math.cos(a), s = Math.sin(a), [wx, wy, wz] = p.world(x + c * 0.13, T - 1.75, z - s * 0.13);
    return { x: wx, y: wy, z: wz, a: p.a + a, r: 0.92 };
  });
  // The door toward the park, in a round stone frame, and the way up to it.
  p.frame(x0 + 0.25, 0, cz, Math.PI); { const h = 1.75, r = 0.98, N = 10; D.box(0.2, 1.6, 0, 0.4, 4, 3.3, st, ST, 'kb'); D.box(0.24, 3.65, 0, 0.56, 0.24, 3.5, pale, CUT, 'k');
    D.quad([0.42, 0, r], [0.42, 0, -r], [0.42, h, -r], [0.42, h, r], wood, M.BOARDS); for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, v = (t: number, e: number, dx: number) => [dx, h + Math.sin(t) * e, Math.cos(t) * e]; D.quad([0.42, h, 0], [0.42, h, 0], v(b, r, 0.42), v(a, r, 0.42), 0x3a4146, M.WINDOW); D.quad(v(a, r, 0.52), v(a, r + 0.26, 0.52), v(b, r + 0.26, 0.52), v(b, r, 0.52), pale, CUT, true); }
    for (const s of [1, -1]) D.box(0.47, h / 2, s * (r + 0.13), 0.12, h, 0.26, pale, CUT, 'kb'); D.box(0.45, h, 0, 0.08, 0.12, r * 2, 0x5a3420, 0, 'k'); D.box(0.45, h / 2, 0, 0.05, h, 0.06, 0x5a3420, 0, 'k'); for (const y of [0.5, 1.3]) D.box(0.45, y, 0, 0.04, 0.08, r * 1.8, 0x24282a, 0, 'k'); for (const z of [-0.45, 0, 0.45]) D.box(0.46, h + 0.42, z, 0.05, 0.84, 0.05, 0x24282a, 0, 'k'); D.box(0.9, -0.12, 0, 1, 0.34, 2.9, st, CUT, 'kb');
    for (const s of [1, -1]) { D.box(0.5, 2.5, s * 1.45, 0.16, 0.4, 0.2, 0x24282a); D.ball(0.58, 2.5, s * 1.45, 0.1, 0.16, 0.1, 7, 0xffe9c0, M.LAMP); }
    p.board(2.2, 0.36, label('WOLFORD MEMORIAL TOWER 1931', '#5b5548', '#d8d0bb', { font: SERIF, weight: 700, pad: 0.1 }), 0.42, 3.22, 0, { px: 130, on: true }); }
  p.frame();
  flat(D, [[x0 + 0.3, z0 + 0.3], [x0 + 0.3, Z - 0.3], [X - 0.3, Z - 0.3], [X - 0.3, z0 + 0.3]], T + 0.05, 0x8f8a80, CUT); D.beam([cx, T, cz], [cx, T + 5, cz], 0.07, 0x2b2f31);
  clocks(k, FACES);
}

/** Hamlin Park's field house, by Dwight Perkins: long low brick rooms with grouped windows and globe lamps on the parapet, broad brown hipped roofs over the halls behind. */
export function hamlinHouse(k: Kit) {
  const p = k.at(-2487, -1913, Math.PI / 4, k.ground(-2487, -1885)), D = p.draw, brick = 0x966251, trim = 0xd9d0b8, roof = 0x75675a, frame = 0x5a5140, H = 4.9;
  const ring: XZ[] = [[-36.5, -28.1], [-47.2, -16.7], [-30.2, -0.3], [-32.4, 2], [-20.6, 13.5], [-15.6, 9.3], [10.8, 9.2], [11.7, 8.3], [16.4, 12.7], [18.3, 10.9], [23.3, 11], [26, 8.1], [25.9, 2.8], [27.7, 0.9], [25.8, -1.1], [26.5, -2], [38.4, 9.2], [53.9, -7], [30.7, -29.3], [14.3, -12.2], [12.7, -13.7], [-17.9, -13.3], [-19.4, -11.8]];
  volume(p, ring, -0.6, H, brick, B, { roof: 0xa49d90, parapet: 0.6 });
  each(p, ring, (S, l, i) => {
    S.box(0.05, 0.35, 0, 0.1, 1.5, l + 0.05, 0xb7ad99, CUT, 'kb'); S.box(0, H + 0.02, 0, 0.44, 0.2, l + 0.3, trim, CUT); S.box(0.04, 3.95, 0, 0.1, 0.12, l, trim, 0, 'k');
    if (l < 3.2) return;
    // Groups of four windows, each with small panes on top; brick piers with a tile between them.
    const n = Math.max(1, Math.round(l / 4.6)), c = l / n;
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + c * (j + 0.5), w = Math.min(3.6, c - 0.9), door = i === 5 && j === Math.floor(n / 2);
      if (door) { S.box(0.3, 2.1, z, 0.6, 5, 4.2, brick, B, 'kb'); S.box(0.34, 4.66, z, 0.8, 0.24, 4.5, trim, CUT); p.board(2.6, 2.5, (q, W, h) => { box(q, 0, 0, W, h, '#4a3a28'); for (const e of [0, 1]) { lamplight(q, W * (0.05 + e * 0.48), h * 0.08, W * 0.42, h * 0.62); box(q, W * (e ? 0.55 : 0.43), h * 0.55, W * 0.02, h * 0.12, '#c9b27a'); } }, 0.62, 1.3, z, { px: 80, on: true }); p.board(3.6, 0.5, label('HAMLIN PARK FIELD HOUSE', '#5a5040', '#d9d0b8', { font: SERIF, weight: 700 }), 0.62, 3.25, z, { px: 120, on: true }); for (const e of [1, -1]) globe(S, 0.45, 4.78, z + e * 1.9, 0.5, 0.24); p.bump(0, 0.62, z - 2.1, z + 2.1, -0.5, H); S.box(1.1, -0.1, z, 1.1, 0.3, 3.4, 0xb7ad99, CUT, 'kb'); continue; }
      win(S, 0, 1.25, z, w, 2.2, { cols: 4, rows: 1, trim, frame, lit: (i * 3 + j) % 3 === 0 }); S.box(0.06, 2.95, z, 0.07, 0.09, w, trim, 0, 'k'); for (let e = 1; e < 12; e++) if (e % 3) S.box(0.06, 3.2, z - w / 2 + (w * e) / 12, 0.05, 0.46, 0.04, trim, 0, 'ktb');
      if (j) { S.box(0.1, 2, z - c / 2, 0.2, 4.8, 0.62, brick, B, 'kb'); S.box(0.22, 3.55, z - c / 2, 0.06, 0.3, 0.3, trim, CUT, 'k'); if (i === 5 || i === 20) globe(S, -0.05, H + 0.1, z - c / 2, 0.55, 0.23); }
    }
  });
  // The halls rise behind the low rooms: a band of windows under wide eaves, and a hipped roof.
  const hall = (x: number, z: number, a: number, hx: number, hz: number, eave: number, top: number) => {
    const t = a, c = Math.cos(t), s = Math.sin(t), q = (u: number, v: number): XZ => [x + c * u + s * v, z - s * u + c * v], r: XZ[] = [q(-hx, -hz), q(-hx, hz), q(hx, hz), q(hx, -hz)];
    walls(D, r, H - 0.7, eave + 0.1, brick, B); p.block(r, H - 0.7, eave);
    each(p, r, (S, l) => { const n = Math.max(2, Math.round(l / 3)); for (let j = 0; j < n; j++) win(S, 0, H + 0.45, -l / 2 + (l * (j + 0.5)) / n, 1.7, eave - H - 0.75, { cols: 3, rows: 1, trim, frame, sill: true, lit: j % 4 === 1 }); S.box(0.03, eave - 0.1, 0, 0.1, 0.2, l, trim, 0, 'k'); });
    roofed(p, q(-hx, 0), q(hx, 0), hz, eave, top, roof, ROOF, { hipA: hz, hipB: hz, over: 1.15 });
  };
  hall(-2.6, -3.6, 0, 13.6, 8, 6.7, 9.6); hall(-33.8, -11.6, -Math.PI / 4, 9.4, 6.6, 6.4, 8.9); hall(35, -10.4, -Math.PI / 4, 13.2, 9, 6.6, 9.7);
  // A row of benches along the sunny side.
  for (let i = 0; i < 4; i++) { const z = 11.6, x = -11 + i * 3 + (i > 1 ? 7.5 : 0); D.box(x, 0.45, z, 2, 0.06, 0.5, 0x23282a); D.box(x, 0.75, z - 0.27, 2, 0.5, 0.05, 0x23282a); for (const e of [0.85, -0.85]) D.box(x + e, 0.2, z, 0.06, 0.5, 0.46, 0x23282a, 0, 'b'); p.block([[x - 1, z - 0.3], [x + 1, z - 0.3], [x + 1, z + 0.25], [x - 1, z + 0.25]], 0, 0.95); }
}
