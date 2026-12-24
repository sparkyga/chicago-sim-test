import { M } from '../../game/art';
import { clocks, dial } from './clock';
import { box, SERIF, write, type Draw, type Kit } from './kit';
import { square } from './roofs';
import { LIME } from './statues';

/** Way into the lily pool: layered stone, and a low wooden roof with wide eaves. */
export function lilyGate(k: Kit) {
  const p = k.at(1385.7, -471.5, 0.1), D = p.draw, st = 0xb7ab93, wood = 0x6b5138, dark = 0x4d3a28;
  for (const s of [1, -1]) {
    for (let i = 0; i < 9; i++) { const o = ((i * 5) % 4) * 0.05; D.box(0.02 * (i % 3) - 0.02, 0.12 + i * 0.27, s * (2.05 + o / 2), 1.5 - o, 0.25, 1.25 - o, i % 3 === 1 ? 0xa89b83 : i % 3 ? 0xc3b8a1 : st, M.ROCK, i === 8 ? '' : 'b'); }
    p.block([[-0.75, s * 2.05 - 0.62], [0.75, s * 2.05 - 0.62], [0.75, s * 2.05 + 0.62], [-0.75, s * 2.05 + 0.62]], -0.3, 2.5);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const z = s * (2.95 + j * 1.35), h = p.under(0, z); D.box((j % 2) * 0.05 + (i % 2) * 0.02, h + 0.05 + i * 0.27, z + s * (i % 2) * 0.2, 0.62, 0.26, 1.42, (i * 3 + j) % 3 ? st : 0xa89b83, M.ROCK, i === 3 ? '' : 'b'); }
    for (let j = 0; j < 5; j++) { const z = s * (2.95 + j * 1.35), h = p.under(0, z); p.block([[-0.32, z - s * 0.8], [0.36, z - s * 0.8], [0.36, z + s * 0.93], [-0.32, z + s * 0.93]], h - 0.5, h + 1.02); }
    for (const x of [-0.55, 0.55]) D.box(x, 2.62, s * 1.95, 0.16, 0.5, 0.16, wood, M.BOARDS);
    // One leaf of the gate, standing open.
    p.frame(-0.1, 0, s * 1.38, s * 1.35); for (let i = 0; i < 7; i++) D.box(0, 0.25 + i * 0.27, s * -0.62, 0.05, 0.12, 1.2, wood, M.BOARDS); for (const z of [0.06, 1.18]) D.box(0, 1.05, s * -z, 0.08, 1.9, 0.09, dark, M.BOARDS); p.bump(-0.05, 0.05, s > 0 ? -1.22 : 0, s > 0 ? 0 : 1.22, 0, 2.1); p.frame();
  }
  for (const x of [-0.55, 0.55]) D.box(x, 2.92, 0, 0.18, 0.2, 6.4, dark, M.BOARDS);
  p.box(0, 3.12, 0, 3.2, 0.12, 7.4, wood, M.BOARDS); D.box(0, 3.24, 0, 3.5, 0.14, 7.8, dark, M.BOARDS); D.box(0, 3.4, 0, 2.2, 0.18, 6.2, wood, M.SHINGLE);
  D.box(0, 2.62, 0, 0.26, 0.4, 0.26, 0xffe2a6, M.LAMP); D.box(0, 2.85, 0, 0.36, 0.06, 0.36, dark);
  p.board(1.0, 0.5, (c, W, H) => { box(c, 0, 0, W, H, '#5a4a2c'); write(c, 'LILY POOL', W / 2, H * 0.42, W * 0.84, H * 0.36, '#e9d9a8', { font: SERIF, weight: 700 }); write(c, 'DESIGNED 1936', W / 2, H * 0.76, W * 0.6, H * 0.18, '#e9d9a8', { font: SERIF }); }, 0.79, 1.6, -2.05, { px: 150 });
}

/** The Wolford tower at the golf course: clock faces, belfry arches, battlements. */
export function clockTower(k: Kit) {
  const y = k.ground(724, -3552), p = k.at(730, -3547.4, 0.261, y), D = p.draw, st = LIME, css = '#d2c8b2', top = 27 - y, X = 2.94, x0 = -3.07, Z = 2.6, z0 = -2.47, cx = (X + x0) / 2, cz = (Z + z0) / 2, w = X - x0, d = Z - z0;
  // String courses, corner stones, and a parapet with teeth and four pinnacles.
  for (const [e, h, o] of [[top - 7.6, 0.3, 0.12], [top - 3.9, 0.22, 0.1], [top - 0.5, 0.5, 0.22]]) D.box(cx, e, cz, w + o * 2, h, d + o * 2, st, M.CONCRETE);
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const x = cx + (sx * w) / 2, z = cz + (sz * d) / 2;
    D.box(x - sx * 0.25, top - 7.2, z - sz * 0.25, 0.86, 13.4, 0.86, 0x985c4a, M.BRICK, 'tb'); D.box(x - sx * 0.25, top + 0.5, z - sz * 0.25, 1, 1.9, 1, st, M.CONCRETE, 'b');
    square(D, x - sx * 0.25, z - sz * 0.25, top + 1.45, top + 3.1, 0.5, 0.02, st, M.CONCRETE); D.ball(x - sx * 0.25, top + 3.15, z - sz * 0.25, 0.13, 0.16, 0.13, 7, st);
  }
  for (const s of [1, -1]) { for (let i = 0; i < 3; i++) { D.box(cx + (s * w) / 2 - s * 0.1, top + 0.45, cz - 1.25 + i * 1.25, 0.3, 1, 0.62, st, M.CONCRETE, 'b'); D.box(cx - 1.5 + i * 1.5, top + 0.45, cz + (s * d) / 2 - s * 0.1, 0.72, 1, 0.3, st, M.CONCRETE, 'b'); } D.box(cx + (s * w) / 2 - s * 0.1, top + 0.15, cz, 0.24, 0.5, d, st, M.CONCRETE, 'b'); D.box(cx, top + 0.15, cz + (s * d) / 2 - s * 0.1, w, 0.5, 0.24, st, M.CONCRETE, 'b'); }
  square(D, cx, cz, top, top + 2.1, 2.1, 0.05, 0x5f6d63, M.SHINGLE); D.beam([cx, top + 1.8, cz], [cx, top + 4.4, cz], 0.07, 0x2b2f31); D.box(cx, top + 3.9, cz, 0.9, 0.05, 0.05, 0x2b2f31); D.box(cx + 0.35, top + 3.98, cz, 0.36, 0.2, 0.03, 0x2b2f31);
  // A pair of pointed openings and a clock on each side.
  const arch: Draw = (c, W, H) => { box(c, 0, 0, W, H, css); for (const e of [0.27, 0.73]) { const u = W * e, r = W * 0.17; c.fillStyle = '#2b2a28'; c.beginPath(); c.moveTo(u - r, H * 0.94); c.lineTo(u - r, H * 0.42); c.quadraticCurveTo(u - r, H * 0.2, u, H * 0.08); c.quadraticCurveTo(u + r, H * 0.2, u + r, H * 0.42); c.lineTo(u + r, H * 0.94); c.fill(); for (let i = 0; i < 9; i++) box(c, u - r, H * (0.34 + i * 0.066), r * 2, H * 0.02, '#8f8573'); } };
  const face = [[X, cz, 0], [x0, cz, Math.PI], [cx, Z, -Math.PI / 2], [cx, z0, Math.PI / 2]].map(([x, z, a]) => { const ox = Math.cos(a), oz = -Math.sin(a); p.board(2.3, 2.7, arch, x + ox * 0.03, top - 2.25, z + oz * 0.03, { a, key: 'belfry', px: 80 }); p.board(2.3, 2.3, dial(), x + ox * 0.04, top - 5.75, z + oz * 0.04, { a, key: 'dial', cut: false, px: 130 }); const [wx, wy, wz] = p.world(x + ox * 0.04, top - 5.75, z + oz * 0.04); return { x: wx, y: wy, z: wz, a: p.a + a, r: 1.15 }; });
  clocks(k, face);
}
