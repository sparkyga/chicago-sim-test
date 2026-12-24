import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { body, Clay, face, mix, type V } from './clay';
import { bench, rock } from './garden';
import { edges, mass } from './houses';
import { box, DISP, SERIF, warm, write, type Draw, type Kit, type Place } from './kit';
import { prairie, reeds } from './shore';
import type { XZ } from './roofs';

// The north end of North Pond, after a photo from across the water and two from inside: the restaurant that began in 1912 as a shelter where skaters got warm, its
// terrace on the pond, and the governor on the hill behind it, who has turned his back on all of it. The rear of the house is a guess.
const B = M.BRICK, SH = M.SHINGLE, CUT = M.CONCRETE, G = M.GLOSS;
const BRICK = 0xb87a69, SHAKE = 0xb07c62, POST = 0x855f50, TRIM = 0x9c8375, AMBER = 0xfab145, OCHRE = 0xc67f3b, PANE = 0x2a3032, IRON = 0x202325, STEEL = 0xb3babd, PAVE = 0xd8cbb5;
/** Height of the glass front and the brick house behind it, and of the two wings, from the floor of the front. */
const H1 = 4.45, H0 = 3.7;

/** A pair of glazed doors in amber wood, a light over them. */
function doors(D: Shape, x: number, z: number, w: number) {
  D.box(x, 1.6, z, 0.06, 2.3, w, PANE, M.WINDOW, 'kb');
  for (const s of [1, -1]) { D.box(x + 0.04, 1.44, z + s * (w / 2 - 0.085), 0.1, 2.88, 0.17, AMBER, 0, 'kb'); D.box(x + 0.04, 1.44, z + s * 0.1, 0.1, 2.88, 0.18, AMBER, 0, 'kb'); }
  D.box(x + 0.034, 0.22, z, 0.1, 0.44, w, AMBER, 0, 'kb'); D.box(x + 0.034, 2.79, z, 0.1, 0.18, w, AMBER, 0, 'kb'); D.box(x + 0.095, 1.45, z, 0.012, 2.8, 0.02, 0x8a5522, 0, 'k'); D.box(x + 0.11, 1.22, z + 0.06, 0.04, 0.16, 0.03, IRON, G);
  D.box(x, 3.21, z, 0.06, 0.44, w, PANE, M.WINDOW, 'k'); for (const y of [3.02, 3.41]) D.box(x + 0.03, y, z, 0.09, 0.08, w, OCHRE, 0, 'k'); for (const s of [1, -1]) D.box(x + 0.03, 3.21, z + s * (w / 2 - 0.05), 0.09, 0.46, 0.1, OCHRE, 0, 'k');
}
/** Post of dark boards between two pairs of doors, with a small lamp of copper at its head. */
function pier(D: Shape, x: number, z: number, lamp = true) {
  D.box(x, 1.74, z, 0.2, 3.48, 0.34, POST, 0, 'kb'); for (const s of [-0.09, 0.09]) D.box(x + 0.1, 1.74, z + s, 0.02, 3.4, 0.025, 0x64463b, 0, 'k');
  if (lamp) { D.box(x + 0.15, 3.2, z, 0.1, 0.42, 0.17, 0xe8b288, M.LAMP, 'k'); D.box(x + 0.15, 3.43, z, 0.13, 0.04, 0.2, 0x64463b); }
}
/** Projecting brow at the edge of a flat roof. */
const brow = (D: Shape, y: number, z: number, l: number, out = 0.34) => { D.box(out / 2, y, z, out + 0.12, 0.18, l, TRIM, 0, 'k'); D.box(out / 2 - 0.05, y - 0.13, z, out - 0.06, 0.08, l - 0.1, 0x6f5447, 0, 'k'); };
/** Wall of the old part: brick alone, or brick below and shingles above between dark posts. */
function clad(p: Place, l: number, h: number, o: { brick?: boolean; panes?: number[] } = {}) {
  const D = p.draw, b = h - 2.35;
  if (o.brick) D.box(0.03, (h - 2) / 2, 0, 0.14, h + 2, l + 0.12, BRICK, B, 'kb');
  else {
    D.box(0.05, (b - 2) / 2, 0, 0.18, b + 2, l + 0.14, BRICK, B, 'kb'); D.box(0.02, (b + h) / 2, 0, 0.12, h - b, l + 0.1, SHAKE, SH, 'kb'); D.box(0.07, h - 0.74, 0, 0.1, 0.1, l + 0.1, POST, 0, 'k'); D.box(0.08, b + 0.03, 0, 0.18, 0.1, l + 0.16, POST, 0, 'k');
    const n = Math.max(1, Math.round(l / 2.5)); for (let i = 0; i <= n; i++) D.box(0.08, (b + h) / 2, -l / 2 + (l * i) / n, 0.12, h - b, 0.2, POST, 0, 'kb');
  }
  for (const z of o.panes ?? []) { D.box(0.1, h - 1.45, z, 0.06, 1.2, 1.1, OCHRE, 0, 'k'); for (const s of [1, -1]) D.box(0.13, h - 1.45, z + s * 0.25, 0.04, 1.02, 0.42, PANE, M.WINDOW, 'k'); }
  brow(D, h, 0, l + 0.5, 0.26);
}

/** What the kitchen may use, one square each: a mushroom, a leaf, a pear, a pumpkin. */
const seal = (n: number): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, '#f8efda'); box(c, W * 0.2, H * 0.17, W * 0.6, H * 0.66, '#4b2b1e'); const u = W / 2, v = H / 2, r = W * 0.23; c.fillStyle = '#ee8338'; c.strokeStyle = '#4b2b1e'; c.lineWidth = W * 0.025; const egg = (x: number, y: number, a: number, b: number, t = 0) => { c.beginPath(); c.ellipse(u + x * r, v + y * r, a * r, b * r, t, 0, 7); c.fill(); };
  if (n === 0) { c.beginPath(); c.ellipse(u, v - r * 0.05, r, r * 0.8, 0, Math.PI, 0); c.fill(); c.fillRect(u - r * 0.26, v - r * 0.1, r * 0.52, r * 0.95); }
  else if (n === 1) { for (const [x, y, a, b, t] of [[0, -0.35, 0.34, 0.62, 0], [-0.5, -0.05, 0.3, 0.5, -0.9], [0.5, -0.05, 0.3, 0.5, 0.9], [-0.3, 0.35, 0.26, 0.4, -1.2], [0.3, 0.35, 0.26, 0.4, 1.2]]) egg(x, y, a, b, t); c.beginPath(); c.moveTo(u, v - r * 0.7); c.lineTo(u, v + r); c.stroke(); c.fillRect(u - r * 0.05, v + r * 0.4, r * 0.1, r * 0.6); }
  else if (n === 2) { egg(0, 0.32, 0.62, 0.6); egg(0, -0.3, 0.36, 0.55); c.fillRect(u - r * 0.05, v - r * 1.1, r * 0.1, r * 0.4); }
  else { egg(-0.45, 0.15, 0.5, 0.68); egg(0.45, 0.15, 0.5, 0.68); egg(0, 0.15, 0.4, 0.74); for (const s of [-0.32, 0.32]) { c.beginPath(); c.ellipse(u, v + r * 0.15, r * Math.abs(s), r * 0.72, 0, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); } c.fillRect(u - r * 0.08, v - r * 0.95, r * 0.18, r * 0.42); }
};

/** Iron fence through world points, thin bars between posts, on the ground as it runs. Solid. */
function railing(k: Kit, P: XZ[], h = 1.08) {
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.4)), l = L / n, f = (t: number): XZ => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n];
    for (let j = 0; j < n; j++) {
      const [q, r] = [f(j), f(j + 1)], y0 = k.ground(...q), dy = k.ground(...r) - y0, p = k.at(q[0], q[1], Math.atan2(-(r[0] - q[0]), -(r[1] - q[1])), y0), D = p.draw, m = Math.round(l / 0.125), y = (t: number) => dy * t;
      D.box(0, h / 2 + 0.02, 0, 0.06, h + 0.14, 0.06, IRON, G, 'b'); for (const e of [0.13, h - 0.02]) D.beam([0, e, 0], [0, e + dy, -l], 0.036, IRON, G);
      for (let s = 1; s < m; s++) { const t = s / m; D.box(0, h / 2 + 0.05 + y(t), -l * t, 0.016, h - 0.16, 0.016, IRON, G, 'tb'); }
      p.fence(0, 0, 0, -l, Math.min(0, dy) - 0.2, h + Math.max(0, dy));
    }
  }
}

export function restaurant(k: Kit) {
  const Y = 4.8, p = k.wall(1028.4, -1088.67, 1040.21, -1080.74, Y), D = p.draw;
  // Measured outline: metres out of the front and along it, to the reader's right. The front room, the brick house behind it, a wing on each side.
  const at = (o: number, s: number): XZ => { const [x, , z] = p.world(o, 0, -s); return [x, z]; }, ring = (q: XZ[]) => q.map(([o, s]) => at(o, s));
  const R: XZ[] = [[-7.7, -7.1], [0, -7.11], [0, 7.11], [-7.94, 7.14], [-7.93, 9.13], [-13.67, 9.15], [-13.66, 13.9], [-18.87, 13.92], [-18.87, 7.16], [-24.01, 7.18], [-24, -4.33], [-21.26, -4.33], [-21.26, -9.4], [-18.92, -9.41], [-18.93, -15.62], [-11.38, -15.65], [-11.39, -9.28], [-7.72, -9.31]];
  edges(k, ring(R), Y, (q, l, i) => {
    if (i === 1) return;
    if (i === 2) { clad(q, l, H1); const E = q.draw; doors(E, 0.12, 2, 1.49); for (const z of [2.91, 1.09, -0.73]) pier(E, 0.14, z); /* the slope comes up to here: a window over a wall of brick */ E.box(0.13, 0.2, 0.18, 0.12, 2.0, 1.5, BRICK, B, 'kb'); E.box(0.12, 2.0, 0.18, 0.1, 1.76, 1.49, AMBER, 0, 'kb'); for (const e of [1, -1]) E.box(0.16, 2.02, 0.18 + e * 0.36, 0.04, 1.42, 0.52, PANE, M.WINDOW, 'k'); E.box(0.12, 3.21, 0.18, 0.06, 0.44, 1.49, PANE, M.WINDOW, 'k'); for (const y of [3.02, 3.41]) E.box(0.15, y, 0.18, 0.09, 0.08, 1.49, OCHRE, 0, 'k'); return; }
    clad(q, l, i > 4 && i < 8 || i > 12 && i < 16 ? H0 : H1, { brick: i === 3 || i === 4 || i > 7 && i < 13 || i > 15, panes: i === 0 ? [0.4, 2.2] : i === 15 ? [-1.6, 1.0] : i === 9 ? [-4, -1.4, 1.4, 4] : i === 14 ? [0] : undefined });
    if (i === 5) { const E = q.draw; E.box(0.1, 1.72, -0.45, 0.1, 2.3, 1.14, 0x8c4f3c, 0, 'kb'); for (const s of [1, -1]) E.box(0.13, 1.72, -0.45 + s * 0.68, 0.14, 2.36, 0.2, POST, 0, 'kb'); E.box(0.14, 2.95, -0.45, 0.16, 0.16, 1.56, POST, 0, 'k'); E.box(0.17, 1.6, 0.03, 0.05, 0.05, 0.14, STEEL, G); E.box(0.24, 3.28, -0.45, 0.24, 0.24, 0.36, 0xf4efe2, M.LAMP); E.box(0.6, 0.38, -0.45, 1.2, 0.5, 1.7, 0xc2b8a6, CUT, 'kb'); }
  });
  const roof = 0x908b82; mass(k, ring([R[1], R[2], R[3], R[0]]), Y, -2, H1, roof); mass(k, ring([R[17], R[4], R[5], [-18.87, 9.15], R[8], R[9], R[10], R[11], R[12], R[13], R[16]]), Y, -2, H1, roof); mass(k, ring([R[5], R[6], R[7], [-18.87, 9.15]]), Y, -2, H0, roof); mass(k, ring([R[13], R[14], R[15], R[16]]), Y, -2, H0, roof);

  // The front on the pond: six pairs of doors between dark posts, a brow, a frieze of shingles with the name in it, another brow.
  p.frame(); const s0 = -4.63, step = 1.83; D.box(-0.05, H1 / 2 - 0.5, 0, 0.1, H1 + 1, 14.2, 0x4a3831, 0, 'kb');
  for (let i = 0; i < 6; i++) doors(D, 0.03, -(s0 + (i + 0.5) * step), step - 0.33); for (let i = 0; i <= 6; i++) pier(D, 0.1, -(s0 + i * step)); D.box(0.07, 2.94, -(s0 + 3 * step), 0.16, 0.13, step * 6, POST, 0, 'k');
  D.box(0.06, 3.97, 0, 0.14, 0.72, 14.3, SHAKE, SH, 'kb'); brow(D, 3.58, 0, 14.5, 0.42); brow(D, H1, 0, 14.7, 0.4);
  p.board(3.06, 0.56, (c, W, H) => { box(c, 0, 0, W, H, '#f8efda'); write(c, 'NORTH POND', W / 2, H * 0.52, W * 0.86, H * 0.6, '#5a3425', { font: DISP }); }, 0.15, 3.95, -0.86, { px: 110 }); [-3.61, -1.85, 3.59, 5.37].forEach((s, i) => p.board(0.62, 0.56, seal(i), 0.15, 3.95, -s, { px: 110 }));

  // The way in stands a step before the front: one door, a narrow light on either side, the menu next to it. The hand rails are of the same amber wood.
  const v = 5.9; p.box(0.45, 1.74, v, 1.0, 3.5, 2.6, POST, 0, 'kb'); D.box(0.55, 3.62, v, 1.55, 0.18, 3.0, TRIM); D.box(0.5, 3.49, v, 1.35, 0.1, 2.8, 0x6f5447); p.block([[-0.1, v - 1.3], [1.0, v - 1.3], [1.0, v + 1.3], [-0.1, v + 1.3]], 0, 3.7);
  D.box(0.97, 1.6, v, 0.06, 2.9, 1.04, PANE, M.WINDOW, 'k'); for (const s of [1, -1]) D.box(1.0, 1.55, v + s * 0.43, 0.1, 2.9, 0.18, AMBER, 0, 'kb'); D.box(0.995, 0.36, v, 0.1, 0.5, 1.04, AMBER, 0, 'kb'); D.box(0.995, 2.92, v, 0.1, 0.2, 1.04, AMBER, 0, 'k'); D.box(1.07, 1.35, v - 0.42, 0.05, 0.34, 0.04, IRON, G);
  for (const s of [1, -1]) { const z = v + s * 0.76; D.box(0.96, 2.35, z, 0.04, 0.95, 0.26, PANE, M.WINDOW, 'k'); D.box(0.96, 0.62, z, 0.04, 0.52, 0.26, OCHRE, 0, 'k'); p.board(0.26, 0.92, (c, W, H) => { box(c, 0, 0, W, H, '#fbf8ef'); c.fillStyle = '#6b5f55'; for (let i = 0; i < 17; i++) c.fillRect(W * (i % 6 ? 0.16 : 0.28), H * (0.06 + i * 0.054), W * (i % 6 ? 0.45 + ((i * 5) % 4) * 0.08 : 0.44), H * 0.018); }, 0.985, 1.37, z, { px: 130, key: 'npmenu' }); D.box(1.0, 1.74, v + s * 1.16, 0.12, 3.4, 0.28, 0x6d4d41, 0, 'kb'); D.box(1.07, 3.18, v + s * 1.16, 0.08, 0.34, 0.15, 0xe8b288, M.LAMP, 'k'); }
  for (const [z, w] of [[v, 0.94], [v + 0.76, 0.26], [v - 0.76, 0.26]]) D.box(0.97, 3.24, z, 0.05, 0.3, w, PANE, M.WINDOW, 'k');
  p.floor(0.95, v - 1.9, 2.2, v + 1.9, 0.15, 0xc6baa5, CUT, 0.3); for (const [a, b, c, d] of [[v + 3.6, v + 1.45, 0.92, 1.02], [v - 1.45, v - 1.95, 1.02, 1.02], [v - 1.95, v - 2.9, 1.02, 0.72]]) { D.beam([2.15, c, a], [2.15, d, b], 0.085, AMBER); p.fence(2.15, a, 2.15, b, 0, 1); } for (const z of [v + 3.55, v + 1.5, v - 1.5, v - 2.85]) D.box(2.15, 0.47, z, 0.1, 0.94, 0.1, AMBER, 0, 'b');

  // The chimney of field stone at the corner, set across it.
  const cx = 0.12, cz = -7.1, S = 0.8, CH = 6.15, tones = [0xfff4e4, 0xf4e4d2, 0xe4d3c1, 0xf6d8c4, 0xd8ccc0, 0xe9c4ae, 0xfcecd8]; let e = 71; const r = () => (e = (e * 16807) % 2147483647) / 2147483647;
  for (let f = 0; f < 4; f++) { const a = Math.PI / 4 + (f * Math.PI) / 2; p.frame(cx + Math.cos(a) * S, 0, cz - Math.sin(a) * S, a); if (!f) D.box(-S, CH / 2 - 0.5, 0, S * 2, CH + 1, S * 2, 0xcbbba8, 0, 'b'); for (let y = f === 1 || f === 2 ? H1 - 0.3 : -0.35; y < CH - 0.1;) { const h = 0.11 + r() * 0.15; for (let z = -S; z < S - 0.02;) { const w = Math.min(S - z, 0.22 + r() * 0.46), g = S - z - w < 0.16 ? S - z : w; D.box(0.01 + r() * 0.025, y + h / 2, z + g / 2, 0.06, h - 0.018, g - 0.02, tones[Math.floor(r() * 7)], M.ROCK, 'k'); z += g; } y += h; } }
  p.frame(cx, 0, cz, Math.PI / 4); D.box(0, CH + 0.08, 0, 1.78, 0.14, 1.78, 0xc3b19d, CUT); D.box(0, CH + 0.24, 0, 0.7, 0.2, 0.7, 0x4a4440); p.bump(-S, S, -S, S, 0, CH + 0.2); p.frame();
  // On the roof: the kitchen's chimney of brick, ducts, a cowl.
  p.box(-10.5, 5.2, 3, 1.3, 2.2, 1.75, BRICK, B, 'b'); D.box(-10.5, 6.2, 3, 1.45, 0.22, 1.92, 0xa46858, B); D.cyl(-10.5, 3, 6.3, 7.2, 0.12, 0.12, 8, STEEL, G); for (const [x, z, w, d, h] of [[-4.2, 5.3, 1.2, 2.3, 0.5], [-3.6, -1.4, 1.1, 5.4, 0.42], [-4.4, -5.0, 0.8, 1.0, 0.55]]) { D.box(x, H1 + h / 2, z, w, h, d, STEEL, 0, 'b'); } for (const z of [2.3, -3.6]) { D.cyl(-3.2, z, H1, H1 + 0.5, 0.22, 0.22, 10, STEEL, G); D.cyl(-3.2, z, H1 + 0.5, H1 + 0.72, 0.42, 0.3, 12, 0xc6ccce, G); }

  for (const [x, z, w, d, h] of [[-13.5, -3.2, 1.8, 3.4, 0.7], [-16.5, 1.6, 2.4, 1.6, 1.0], [-12.4, 6.4, 1.2, 1.2, 0.5], [-20.4, -1.8, 1.6, 2.6, 0.8]]) D.box(x, H1 + h / 2, z, w, h, d, STEEL, 0, 'b'); D.box(-15.1, H1 + 0.3, -3.2, 1.6, 0.3, 0.7, STEEL); D.box(-16.4, H0 + 0.12, 12.4, 1.3, 0.24, 1.3, 0x4c5054);

  // The terrace: a level strip and a step before the doors, one paving down to the water, a curb on it, the iron fence, benches that look at the skyline, bins, pots with coleus.
  const T: XZ[] = [[1020, -1077.89], [1021.24, -1074.85], [1022.75, -1072.16], [1025.83, -1069.93], [1029.35, -1068.89], [1033.56, -1069.16], [1035.49, -1070], [1037.43, -1072], [1039.3, -1075.4]], sea = p.under(20, 0);
  p.floor(-0.2, -9.2, 2.3, 9.3, 0, PAVE, CUT, 0.4); p.floor(2.3, -9.2, 2.8, 9.3, -0.2, PAVE, CUT, 0.5);
  { const W: XZ[] = ring([[2.6, 9.3], [2.6, -9.3]]).concat([[1020.31, -1080.44]], T, [[1040.94, -1078.41]]), inside = (x: number, z: number) => { let c = false; for (let i = 0, j = W.length - 1; i < W.length; j = i++) if (W[i][1] > z !== W[j][1] > z && x < ((W[j][0] - W[i][0]) * (z - W[i][1])) / (W[j][1] - W[i][1]) + W[i][0]) c = !c; return c; }, m = 1.24;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 16; j++) { const c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => at(2.7 + (i + a) * m, -9.9 + (j + b) * m)); if (!c.every(([x, z]) => inside(x, z))) continue; const v = c.map(([x, z]) => p.local(x, 0, z)).map(([x, , z]) => [x, p.under(x, z) + 0.05, z]); D.quad(v[0], v[1], v[2], v[3], PAVE, CUT); } }
  for (let i = 0; i + 1 < T.length; i++) { const [a, b] = [T[i], T[i + 1]], q = k.wall(b[0], b[1], a[0], a[1], Y), l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.max(k.ground(...a), k.ground(...b)) - Y; q.draw.box(-0.12, (g + 0.1 + sea - 1) / 2, 0, 0.3, g + 0.1 - sea + 1, l + 0.12, 0xb9b3a6, CUT, 'b'); }
  railing(k, T.map(([x, z]): XZ => [1029.5 + (x - 1029.5) * 0.965, -1077.5 + (z + 1077.5) * 0.965]));
  for (const s of [-2.4, 0.1, 2.6, 5.1]) { const [x, z] = at(8.2, s); bench(k, x, z, p.a, 1.6); } p.frame();
  for (const s of [-4.4, 7.4]) { const [x, z] = at(9.2, s), q = k.at(x, z, p.a), E = q.draw; E.box(0, 0.5, 0, 0.62, 1.0, 0.62, 0x2c3833, 0, 'b'); E.box(0, 1.03, 0, 0.68, 0.08, 0.68, 0x222b27); q.post(0, 0, 0.36, 0, 1); }
  for (const s of [-2.8, 0.86, 4.52]) { const [x, z] = at(0.95, s), q = k.at(x, z, p.a), E = q.draw; E.box(0, 0.3, 0, 0.62, 0.6, 0.62, 0x4b5a52, 0, 'b'); E.box(0, 0.58, 0, 0.7, 0.08, 0.7, 0x3d4a44); if (warm()) for (let i = 0; i < 6; i++) { const a = i * 1.05; E.ball(Math.cos(a) * 0.2, 0.74 + (i % 2) * 0.1, Math.sin(a) * 0.2, 0.17, 0.15, 0.17, 5, [0x7a2f3a, 0xc9683a, 0x9aa84a][i % 3], M.IVY); } q.post(0, 0, 0.36, 0, 0.9); }
  // Bushes where the hill meets the walls.
  p.frame(); for (const [o, s, q] of [[-5.4, 8.3, 0.9], [-7.0, 8.6, 1.15], [-9.4, 10.1, 1.0], [-11.2, 10.4, 1.25], [-12.9, 10.2, 0.9], [-12.6, 13.6, 0.8], [-9.6, -10.6, 0.9], [-10.6, -12.2, 1.1], [-10.4, -14.4, 0.95]]) { const y = p.under(o, -s); for (let i = 0; i < 4; i++) { const a = i * 1.9 + o; D.ball(o + Math.cos(a) * q * 0.45, y + q * (0.35 + (i % 2) * 0.3), -s + Math.sin(a) * q * 0.45, q * 0.62, q * 0.5, q * 0.62, 7, [0x6f9a4c, 0x82a858, 0x5f8a45][(i + Math.round(q * 10)) % 3], M.IVY); } }
  // Beside it nobody mows: tall grass, joe-pye weed in flower, reeds in the water, and a bank of limestone by the wing.
  p.frame(); for (const [o, s, w, i] of [[-11.6, 15.4, 1.7, 1], [-11.2, 17.2, 1.6, 2], [-10.6, 18.9, 1.5, 3], [-13.2, 16.2, 1.6, 4], [-12.8, 18, 1.7, 5]]) rock(p, o, -s, w, 0.7, 0.55, i * 3.7);
  for (const [o, s, r2, n] of [[13.5, -13.2, 4.2, 80], [9.5, -14.5, 3.4, 50], [10.5, 14.8, 4.4, 80], [5.5, 14.2, 3, 40]]) { const [x, z] = at(o, s); prairie(k, x, z, r2, n); if (warm()) for (let i = 0; i < 7; i++) { const a = i * 2.4, u = x + Math.cos(a) * r2 * 0.6 * Math.sqrt((i + 1) / 7), w = z + Math.sin(a) * r2 * 0.42 * Math.sqrt((i + 1) / 7); if (![12, 13].includes(k.g.world.classAt(u, w))) continue; const q = k.at(u, w), E = q.draw; for (let j = 0; j < 3; j++) { const [m, t, h] = [Math.cos(j * 2.1) * 0.22, Math.sin(j * 2.1) * 0.22, 1.05 + ((i + j) % 3) * 0.16]; E.beam([m * 0.4, 0, t * 0.4], [m, h, t], 0.025, 0x6f8a4a); E.ball(m, h + 0.06, t, 0.17, 0.1, 0.17, 6, i % 3 ? 0xd79ab4 : 0xc988a6, M.IVY); } } }
  reeds(k, 1002, 1020, -1086, -1064, 60, 1.3); reeds(k, 1037, 1056, -1076, -1058, 60, 1.3);
}

/** Richard J. Oglesby, three times governor of Illinois, by Leonard Crunelle, 1919: frock coat, soft hat in his right hand, overcoat over the left arm. Green bronze on a tapering block of granite. */
export function oglesby(k: Kit) {
  const p = k.at(1071.5, -1127.3, 0.88), D = p.draw, st = 0xbdb1a9, K = 1.64, Q = (x: number, y: number, z: number): V => [x * K, y * K, z * K], q3 = (v: V): V => [v[0] * K, v[1] * K, v[2] * K];
  const low = Math.min(...[[2.7, 2.7], [2.7, -2.7], [-2.7, 2.7], [-2.7, -2.7]].map(([x, z]) => p.under(x, z)));
  D.box(0, (low + 0.05) / 2, 0, 5.4, 0.35 - low, 5.4, 0x9d9890, CUT, 'b'); p.block([[-2.7, -2.7], [2.7, -2.7], [2.7, 2.7], [-2.7, 2.7]], low - 0.3, 0.22); p.box(0, 0.4, 0, 3.5, 0.4, 3.5, st, CUT, 'b'); p.box(0, 0.73, 0, 2.75, 0.3, 2.75, 0xc6bab2, CUT, 'b');
  const taper = (y0: number, y1: number, a: number, b: number, c: number) => { for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2, f = (r: number, y: number, s: number) => [Math.cos(t) * r - Math.sin(t) * r * s, y, Math.sin(t) * r + Math.cos(t) * r * s]; D.quad(f(a, y0, 1), f(a, y0, -1), f(b, y1, -1), f(b, y1, 1), c, CUT); } };
  taper(0.88, 1.08, 1.3, 1.03, 0xc6bab2); taper(1.08, 2.7, 1.0, 0.88, st); D.box(0, 2.71, 0, 1.76, 0.03, 1.76, 0xc6bab2); p.block([[-1, -1], [1, -1], [1, 1], [-1, 1]], 0.8, 2.72); D.box(0, 2.78, 0, 1.36, 0.12, 1.2, 0x4f8f78);
  p.board(1.44, 0.62, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'RICHARD J. OGLESBY', W / 2, H * 0.32, W * 0.94, H * 0.32, '#5c524d', { font: SERIF, weight: 700 }); write(c, 'THREE TIMES GOVERNOR OF ILLINOIS', W / 2, H * 0.72, W * 0.9, H * 0.16, '#5c524d', { font: SERIF, weight: 700 }); }, 0.965, 1.86, 0, { px: 150, cut: true, lean: 0.074 });
  p.post(0, 0, 0.55, 2.7, 5.8);
  k.slow('oglesby', p, function* (p) {
    const D = p.draw; p.frame(0, 2.84, 0.02); const c = new Clay(0.036, 0.04), j = body(c, K, { bulk: 1.06, hips: [-0.01, 0.95, 0.01], chest: [-0.015, 1.45, 0], look: [-0.3, -0.12], rf: [-0.03, 0, 0.1], lf: [0.12, 0, -0.1], rh: [0.04, 0.8, 0.31], re: [-0.7, 0, 0.7], lh: [0.22, 1.1, -0.17], le: [-0.4, -0.2, -1], out: 0.3 });
    // The coat: trunk, sleeves, a skirt to the knee that is split behind, lapels over the waistcoat.
    c.egg(Q(-0.02, 1.3, 0), [0.26, 0.42, 0.35]); c.egg(Q(-0.01, 1.08, 0), [0.24, 0.36, 0.3]); for (const [a, b, h] of [[j.rs, j.re, j.rh], [j.ls, j.le, j.lh]] as [V, V, V][]) c.limb([q3(a), q3(mix(a, b, 0.5)), q3(b), q3(mix(b, h, 0.84))], [0.13, 0.118, 0.108, 0.095], 0.05);
    const rows: V[][] = []; for (const [y, r, a0] of [[1.14, 0.15, 0.36], [0.98, 0.168, 0.36], [0.82, 0.186, 0.4], [0.66, 0.2, 0.46], [0.51, 0.212, 0.52]]) rows.push(Array.from({ length: 23 }, (_, i) => { const a = a0 + ((Math.PI * 2 - a0 * 2) * i) / 22, back = Math.abs(i - 11) < 1.5 && y < 0.9 ? 0.93 : 1, w = back * (1 + (y < 1.05 ? (1.14 - y) * 0.09 * Math.cos(i * 2.1) : 0)); return Q(Math.cos(a) * r * w - 0.012, y, Math.sin(a) * r * w * 1.02); })); c.cloth(rows, 0.07, 0.012);
    for (const s of [1, -1]) { c.limb([Q(0.03, 1.545, s * 0.07), Q(0.095, 1.4, s * 0.1), Q(0.135, 1.2, s * 0.062), Q(0.146, 1.02, s * 0.075), Q(0.16, 0.8, s * 0.09)], [0.035, 0.042, 0.036, 0.034, 0.032], 0.035); for (const y of [1.24, 1.14, 1.04]) c.egg(Q(0.15, y, s * 0.1), [0.022, 0.022, 0.022], { k: 0.01 }); }
    c.limb([Q(0.02, 1.565, 0.075), Q(-0.055, 1.6, 0.06), Q(-0.075, 1.6, 0), Q(-0.055, 1.6, -0.06), Q(0.02, 1.565, -0.075)], [0.04, 0.05, 0.055, 0.05, 0.04], 0.03); c.egg(Q(0.06, 1.51, 0), [0.05, 0.06, 0.055], { k: 0.02 });
    // Trousers are wider than legs.
    for (const [n, a] of [[j.rk, j.ra], [j.lk, j.la]] as [V, V][]) c.limb([q3(mix(j.hips, n, 0.5)), q3(n), q3(mix(n, a, 0.6)), q3([a[0] + 0.01, a[1] - 0.02, a[2]])], [0.14, 0.12, 0.112, 0.11], 0.05);
    // The hat in his right hand, brim out and crown dented; over the left arm the overcoat, long folds down to the knee.
    c.egg(Q(0.045, 0.655, 0.345), [0.27, 0.23, 0.045], { f: [1, 0.25, 0], k: 0.02 }); c.egg(Q(0.045, 0.65, 0.375), [0.155, 0.12, 0.13], { f: [1, 0.25, 0], k: 0.03 }); c.egg(Q(0.045, 0.65, 0.465), [0.12, 0.03, 0.05], { f: [1, 0.25, 0], k: 0.02, cut: true });
    const drop: V[][] = []; for (const [y, o] of [[1.17, 0.0], [1.08, 0.05], [0.9, 0.055], [0.72, 0.06], [0.56, 0.055]]) drop.push(Array.from({ length: 9 }, (_, i) => { const t = i / 8, f = Math.cos(i * 2.4) * (1.2 - y) * 0.045; return Q(-0.09 + t * 0.29 + f * 0.3, y + t * 0.02 - (y < 0.6 ? Math.sin(t * 3) * 0.03 : 0), -0.235 - o - f + t * 0.035); })); c.cloth(drop, 0.09, 0.02); c.limb([Q(-0.1, 1.17, -0.235), Q(0.03, 1.19, -0.235), Q(0.17, 1.17, -0.2)], [0.085, 0.09, 0.08], 0.03);
    const green = (_x: number, y: number, _z: number, o: number) => { const t = Math.min(1, Math.max(0, o * 0.8 + (y / 3) * 0.2)), m = (a: number, b: number) => Math.round(a + (b - a) * t); return (m(0x33, 0x86) << 16) | (m(0x5a, 0xc4) << 8) | m(0x50, 0xa8); };
    yield* c.skin(D, 0, 0, { deep: 0.5, tint: green });
    yield* face(D, K, j, 0x7cb79d, 0, (f, a, q) => { for (const s of [1, -1]) { f.bar(a(0.02, 0.095, s * 0.045), a(-0.08, 0.06, s * 0.06), 0.022 * q, 0.026 * q, 0.012 * q); f.bar(a(-0.03, 0.02, s * 0.082), a(-0.05, -0.035, s * 0.075), 0.022 * q, 0.02 * q, 0.01 * q); } f.egg(a(-0.045, 0.045, 0), [0.075 * q, 0.075 * q, 0.082 * q], { k: 0.02 * q }); f.egg(a(0.07, -0.105, 0), [0.026 * q, 0.04 * q, 0.032 * q], { k: 0.012 * q }); }, { deep: 0.5 });
  });
}
