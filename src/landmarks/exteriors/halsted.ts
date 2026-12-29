import { M } from '../../game/art';
import { canopy, cornice, curtain, each, mine, volume, win } from './facade';
import { box, lamplight, SERIF, write, type Kit } from './kit';
import type { XZ } from './roofs';

/** Two buildings on Halsted that are drawn whole: the community center, new glass beside an old showroom of terra cotta, and the old police station. */
const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, RAINBOW = [0xe23b3b, 0xf28a2e, 0xf4d13d, 0x3aa655, 0x3568c4, 0x7d3fa0];
/** Nation, trans pride, city, pride. */
const FLAGS = [[], ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa'], ['#8fcbe8'], ['#e23b3b', '#f28a2e', '#f4d13d', '#3aa655', '#3568c4', '#7d3fa0']];

export function centerOnHalsted(k: Kit) {
  const y = 4.6, p = k.at(26.6, -3173, 0, y), D = p.draw, X = (z: number) => 25.64 + ((z + 3222.4) / 98.2) * 1.97, R = (x0: number, z0: number, z1: number, x1?: number): XZ[] => mine(p, [[x0, z0], [x0, z1], [x1 ?? X(z1), z1], [x1 ?? X(z0), z0]]), stone = 0xd9d2c2, metal = 0xaeb6b8, slab = 0x767c80;
  /** Frame on the street wall: +x out, z to the reader's left, which is south here. */
  const wall = (z: number) => { const [u, , v] = p.local(X(z), 0, z); p.frame(u, 0, v, 0.02); };
  // Corner: four storeys of glass. Behind it on Halsted two storeys of glass over a stone wall, and a set-back top.
  const corner = R(2, -3222.4, -3207), long = R(-13.4, -3207, -3176), west = R(-18.2, -3221.4, -3176, 2), top = R(-10, -3207, -3178, 19), gym = R(-16, -3176, -3152, 9);
  volume(p, corner, 4.2, 18.9, metal, 0); volume(p, R(2.2, -3222.2, -3207, 25.35), -0.6, 4.2, slab, 0, { parapet: 0 });
  D.box(-1.15, 4.24, -41.7, 1.2, 0.18, 15.6, slab); D.box(-12.7, 4.24, -49.25, 24, 0.18, 0.7, slab); // the underside where the glass above stands out
  volume(p, long, -0.6, 11.6, stone, CUT); volume(p, west, -0.6, 11.6, 0xb98f73, B); volume(p, top, 11.2, 14.8, metal, 0); volume(p, gym, -0.6, 15.6, 0xe9ebe8, 0);
  each(p, corner, (S, l, i) => { curtain(S, 0.03, 4.3, 18.7, -l / 2, l / 2, Math.round(l / 1.9), 7, { seed: i + 3, lit: 0.5 }); S.box(0.08, 18.85, 0, 0.3, 0.2, l + 0.3, metal, 0, 'k'); });
  each(p, west, (S, l) => { if (l < 14) return; const n = Math.round(l / 4.4); for (let i = 0; i < n; i++) for (const y of [1.3, 4.9, 8.4]) win(S, 0.01, y, -l / 2 + (l * (i + 0.5)) / n, 1.9, 1.7, { trim: 0xc9bca4, cols: 2, rows: 1, lit: (i * 7 + y * 3) % 5 < 2 }); S.box(0.06, 4.2, 0, 0.12, 0.16, l, 0xc9bca4, CUT, 'k'); });
  each(p, top, (S, l) => { curtain(S, 0.03, 12, 14, -l / 2, l / 2, Math.round(l / 2.2), 1, { seed: 9, lit: 0.25 }); });
  each(p, gym, (S, l, i) => { S.box(0.04, 12.9, 0, 0.08, 4.6, l - 0.2, 0xf2f4ee, M.WINDOW, 'k'); for (let j = 0, n = Math.round(l / 1.2); j <= n; j++) S.box(0.1, 12.9, -l / 2 + (l * j) / n, 0.05, 4.6, 0.05, 0xb9c0c0, 0, 'k'); for (let j = 0; j <= 4; j++) S.box(0.1, 10.6 + j * 1.15, 0, 0.05, 0.05, l, 0xb9c0c0, 0, 'k'); void i; });
  // The long side: ribbon window at the sidewalk, plain stone, glass above.
  wall(-3191.5); { const L = 30.6; curtain(D, 0.05, 0.75, 2.9, -L / 2 + 1, L / 2 - 1, 15, 1, { seed: 4, lit: 0.8, glass: 0x3f4f55 }); curtain(D, 0.05, 5.6, 11.3, -L / 2 + 0.3, L / 2 - 0.2, 17, 3, { seed: 5, lit: 0.45 }); D.box(0.12, 5.5, 0, 0.28, 0.2, L, metal, 0, 'k'); D.box(0.12, 11.5, 0, 0.36, 0.26, L, metal, 0, 'k'); for (let i = 1; i < 12; i++) D.box(0.02, 4.2, -L / 2 + (L * i) / 12, 0.05, 2.4, 0.03, 0xb7b0a0, 0, 'k');
    // Pictures of vegetables along the sidewalk.
    for (let i = 0; i < 4; i++) p.board(6.9, 2.1, (c, w, h) => {
      box(c, 0, 0, w, h, '#17191a'); const r = (n: number) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); }, bed = [['#c8352c', '#e0533a', '#a92a26'], ['#6f9f45', '#8fbb5a', '#4f7f38'], ['#e58a2c', '#f0ab3f', '#cf6f22']];
      for (let j = 0; j < 84; j++) { const u = (j % 28) + r(j) * 0.8, k = Math.floor(u / 9.4) % 3, q = h * (0.17 + 0.07 * r(j + 7)), x = (w * (u + 0.3)) / 28, y = h * (0.22 + Math.floor(j / 28) * 0.29) + r(j + 3) * 7; c.fillStyle = bed[k][j % 3]; c.beginPath(); c.ellipse(x, y, q, q * 0.92, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(x - q * 0.3, y - q * 0.35, q * 0.3, q * 0.2, 0, 0, 7); c.fill(); if (k === 0) box(c, x - 1, y - q * 0.95, 3, q * 0.35, '#4f7f38'); }
      box(c, w * 0.36, h * 0.3, w * 0.28, h * 0.4, '#17191a'); write(c, 'GROCERIES', w / 2, h * 0.43, w * 0.25, h * 0.15, '#ffffff'); write(c, 'NEXT DOOR', w / 2, h * 0.59, w * 0.25, h * 0.12, '#f4d98a', { weight: 600 });
    }, 0.13, 1.82, -10.7 + i * 7.15, { on: true, key: 'greens', px: 46 });
    // The banner by the old front.
    p.board(3.6, 6.2, (c, w, h) => { box(c, 0, 0, w, h, '#16181b'); RAINBOW.forEach((q, i) => box(c, w * 0.06, h * (0.06 + i * 0.095), w * 0.88, h * 0.088, `#${q.toString(16).padStart(6, '0')}`)); ['LIFE', 'HEALING', 'SUNLIGHT', 'NATURE', 'SERENITY', 'SPIRIT'].forEach((t, i) => write(c, t, w / 2, h * (0.104 + i * 0.095), w * 0.74, h * 0.055, '#ffffff', { weight: 700 })); write(c, 'COME ON IN', w / 2, h * 0.76, w * 0.8, h * 0.1, '#ffffff'); write(c, 'THERE IS A ROOF GARDEN', w / 2, h * 0.88, w * 0.8, h * 0.05, '#ffffff', { weight: 600 }); }, 0.22, 7.2, 12.6, { px: 90, on: true }); D.box(0.16, 7.2, 12.6, 0.08, 6.3, 3.7, 0x16181b, 0, 'k'); }
  // The entrance: a grey block on the corner with the name in thin letters, doors on both streets.
  wall(-3214.9); {
    const L = 15; D.box(0.45, 2.15, -4.6, 0.9, 4.5, 6, slab, 0, 'kb'); D.box(0.45, 4.35, -4.6, 1.1, 0.22, 6.2, 0x5d6367, 0); p.block([[0, -7.6], [0.9, -7.6], [0.9, -1.6], [0, -1.6]], -0.4, 4.5);
    p.board(4.4, 2.7, (c, w, h) => { box(c, 0, 0, w, h, '#50565a'); for (let i = 0; i < 4; i++) { lamplight(c, w * (0.02 + i * 0.245), h * 0.03, w * 0.225, h * 0.95, '#4c5a60'); box(c, w * (i % 2 ? 0.035 + i * 0.245 : 0.215 + i * 0.245), h * 0.35, w * 0.012, h * 0.35, '#e6e9ea'); } }, 0.92, 1.4, -4.6, { px: 80, on: true });
    p.board(5.9, 1, (c, w, h) => { box(c, 0, 0, w, h, '#767c80'); for (const [d, q] of [[3, '#4a5054'], [0, '#f6f9f9']] as const) write(c, 'CENTER ON HALSTED', w / 2 + d, h / 2 + d, w * 0.96, h * 0.7, q, { weight: 800, lit: !d }); }, 0.92, 3.5, -4.6, { px: 120, on: true });
    curtain(D, 0.06, 0.4, 3.9, -1.4, L / 2 - 0.2, 5, 1, { seed: 8, lit: 0.9, glass: 0x55666d });
    p.board(1.7, 8.4, (c, w, h) => { box(c, 0, 0, w, h, '#c0508f'); c.fillStyle = '#f2b53c'; c.beginPath(); c.arc(w * 0.5, h * 0.3, w * 0.4, 0, 7); c.fill(); c.fillStyle = '#d8382f'; c.beginPath(); c.arc(w * 0.62, h * 0.52, w * 0.3, 0, 7); c.fill(); c.save(); c.translate(w / 2, h * 0.8); c.rotate(-Math.PI / 2); write(c, 'WELCOME', 0, 0, h * 0.34, w * 0.5, '#ffffff'); c.restore(); }, 0.14, 11.4, -3.7, { px: 60, on: true });
  }
  { const [u, , v] = p.local(14, 0, -3222.4); p.frame(u, 0, v, Math.PI / 2); curtain(D, 0.06, 0.3, 3.9, -11, 6, 9, 1, { seed: 2, lit: 0.85, glass: 0x55666d }); D.box(0.25, 4.3, -2.6, 0.7, 0.3, 17.6, slab, 0, 'k'); p.frame(); }
  // The old front, a car showroom of the twenties, after pictures of a street camera of October 2022: golden terra cotta over nearly fifty metres, green windows in pairs, and in every fourth bay a flat arch under a field of
  // blue and green tiles. Green tiles and dark green awnings round the shops. At the south end the mouth of the garage in grey stone.
  p.frame(); const Z0 = -3176, Z1 = -3127.5, gold = 0xc2a57a, pale = 0xd9caa8, green = 0x3f6b52, tile = 0x86b28c;
  volume(p, R(-16, Z0, -3133), -0.6, 8.6, gold, CUT); volume(p, R(1.2, -3133, Z1), -0.6, 8.6, gold, CUT); volume(p, R(1.2, Z1, -3124.2), -0.6, 8.2, 0xa39d93, CUT);
  wall((Z0 + Z1) / 2); {
    const L = Z1 - Z0, W: Record<string, number> = { n: 2.4, r: 3.2, A: 4.4 }, row = 'nrArrrArrrArn', u = L / [...row].reduce((a, c) => a + W[c], 0); let z = L / 2;
    D.box(0.12, 8.5, 0, 0.4, 0.3, L, pale, CUT, 'k'); D.box(0.1, 6.95, 0, 0.22, 0.16, L, pale, CUT, 'k'); D.box(0.14, 4.3, 0, 0.34, 0.3, L, pale, CUT, 'k'); D.box(0.06, 0.25, 0, 0.16, 0.8, L, 0x8d8069, CUT, 'kb');
    const pier = (q: number) => { D.box(0.12, 4.3, q, 0.28, 8.6, 0.5, gold, CUT, 'kb'); for (let v = 5; v < 6.9; v += 0.45) D.box(0.27, v, q, 0.02, 0.14, 0.5, 0x6f6a5c, 0, 'k'); D.box(0.16, 8.95, q, 0.44, 0.7, 0.75, pale, CUT, 'b'); D.ball(0.16, 9.35, q, 0.3, 0.2, 0.36, 8, pale); }; pier(z - 0.25);
    [...row].forEach((c, i) => {
      const w = W[c] * u, m = z - w / 2; z -= w; pier(i === row.length - 1 ? z + 0.25 : z);
      if (c === 'A') { // the flat arch and the winged wheel over it, no more than its colors
        win(D, 0.02, 4.75, m, w - 1.3, 2, { cols: 4, rows: 2, trim: pale, frame: green, surround: 0.14, lit: i % 4 === 2 }); D.quad([0.07, 7.1, m + w / 2 - 0.35], [0.07, 7.1, m - w / 2 + 0.35], [0.07, 8.3, m - w / 2 + 0.35], [0.07, 8.3, m + w / 2 - 0.35], 0xc9b06a, CUT);
        for (let a = 0; a < 8; a++) for (let b = 0; b < 2; b++) if (a < 2 || a > 5) D.box(0.08, 7.3 + b * 0.36, m + (a - 3.5) * 0.4, 0.03, 0.34, 0.38, (a + b) % 2 ? 0x3f6a96 : 0x6fa58a, G, 'k'); D.ball(0.1, 7.68, m, 0.06, 0.32, 0.32, 10, 0x7d3f36);
      } else { if (c === 'r') win(D, 0.02, 4.75, m, w - 1.05, 1.95, { cols: 2, rows: 2, trim: pale, frame: green, surround: 0.12, lit: i % 5 === 1 }); else win(D, 0.02, 4.75, m, 1.1, 1.95, { cols: 1, rows: 2, trim: pale, frame: green, surround: 0.12 }); for (const e of [-0.7, 0, 0.7]) if (Math.abs(e) < w / 3) D.quad([0.07, 7.75, m + e + 0.16], [0.07, 7.59, m + e], [0.07, 7.75, m + e - 0.16], [0.07, 7.91, m + e], e ? 0x4d7a62 : 0x44689a, G); }
      if (c === 'n') { D.box(0.05, 2.05, m, 0.1, 4.1, w - 0.6, tile, G, 'k'); D.box(0.12, 1.25, m, 0.06, 2.5, 1.1, 0x35513f, 0, 'k'); D.box(0.12, 3.1, m, 0.05, 0.7, 1.1, 0x27302c, G, 'k'); return; }
      if (c === 'A') D.box(0.05, 2.05, m, 0.08, 4.1, w - 0.5, tile, G, 'k'); curtain(D, c === 'A' ? 0.1 : 0.04, 0.6, 3.4, m - w / 2 + (c === 'A' ? 0.6 : 0.35), m + w / 2 - (c === 'A' ? 0.6 : 0.35), 2, 1, { seed: i + 20, lit: 0.9, glass: 0x34413f, bar: 0x2b3a33 });
      canopy(p, 0.1, m, w - 0.55, 3, 0.95, 1.2, 0x1f4a3a, 0.25, 0x1a3e31);
    });
    for (const q of [L / 2 - 17, -L / 2 + 13]) p.board(4.6, 0.42, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'GROCERIES', w / 2, h / 2, w * 0.94, h * 0.8, '#f4efe0', { weight: 700 }); }, 1.33, 3.16, q, { px: 64, cut: true, key: 'groc' });
  }
  wall(-3125.85); { const w = 3; D.box(0.04, 1.75, 0, 0.08, 3.5, w, 0x1b1c1d, 0, 'k'); D.box(0.12, 3.6, 0, 0.3, 0.3, w + 0.2, 0x8c867c, CUT, 'k'); D.box(0.05, 4.6, 0, 0.08, 1.2, w - 0.2, 0xb4b3ae, M.LOUVER, 'k'); win(D, 0.02, 5.8, 0, 2.2, 1.4, { cols: 2, rows: 1, trim: 0x8c867c, sill: false }); }
  p.frame();
  // Four flags on poles that lean out from the roof over the banner.
  wall(-3178.9);
  for (let i = 0; i < 4; i++) {
    const z = 2.7 - i * 1.75, a = [0.1, 11.5, z], b = [1.75, 14.5, z]; D.beam(a, b, 0.075, 0x2c2f31); D.ball(b[0], b[1] + 0.06, z, 0.09, 0.09, 0.09, 6, 0xd9b45a, G);
    p.board(1.5, 0.98, (c, W, H) => {
      const s = FLAGS[i]; if (i === 0) { for (let j = 0; j < 7; j++) box(c, 0, (H * j) / 7, W, H / 7 + 1, j % 2 ? '#f4f1ea' : '#b22234'); box(c, 0, 0, W * 0.42, H * 0.57, '#2e3f73'); for (let j = 0; j < 15; j++) box(c, W * (0.04 + (j % 5) * 0.075), H * (0.09 + Math.floor(j / 5) * 0.16), W * 0.022, H * 0.034, '#ffffff'); return; }
      if (i === 2) { box(c, 0, 0, W, H, '#ffffff'); box(c, 0, H / 6, W, H / 6, s[0]); box(c, 0, (H * 4) / 6, W, H / 6, s[0]); c.fillStyle = '#e4002b'; for (let j = 0; j < 4; j++) { c.beginPath(); for (let e = 0; e < 12; e++) { const t = (e / 12) * Math.PI * 2, r = H * (e % 2 ? 0.06 : 0.13); c.lineTo(W * (0.2 + 0.2 * j) + Math.sin(t) * r, H / 2 - Math.cos(t) * r); } c.fill(); } return; }
      s.forEach((col, j) => box(c, 0, (H * j) / s.length, W, H / s.length + 1, col));
    }, b[0] + 0.5, b[1] - 0.72, z, { on: true, a: -Math.PI / 2, both: true, px: 80 });
  }
  p.frame();
}

/** Town Hall Station, 1907: dark red brick on a stone foot, green awnings, a copper cornice, and over the door an oval window with scrolls. */
export function townHall(k: Kit) {
  const y = k.ground(28.4, -3055.6), p = k.at(26.9, -3055.6, 0, y), D = p.draw, brick = 0x7e5143, dark = 0x6d4538, st = 0xc9c1ae, pale = 0xd8d1bf, copper = 0x5f8f7d, cloth = 0x4d9c90, E = 8.5;
  const ring = mine(p, [[-4.4, -3046.4], [27, -3047.78], [26.81, -3063.35], [-4.22, -3062.72]]);
  volume(p, ring, -0.6, 10.3, brick, B, { roof: 0x9b968c, parapet: 1.3 });
  each(p, ring, (S, l, i) => {
    if (i === 2) { S.box(0.05, 1, 0, 0.1, 3, l, st, ST, 'kb'); return; } // against the new house next door
    const n = i === 1 ? 3 : i === 0 ? 6 : 3, cell = l / n;
    S.box(0.16, 1.05, 0, 0.32, 3.1, l + 0.32, st, ST, 'kb'); S.box(0.22, 2.7, 0, 0.5, 0.26, l + 0.5, pale, CUT, 'k');
    for (let j = 0; j <= n; j++) { const z = -l / 2 + cell * j + (j === 0 ? 0.75 : j === n ? -0.75 : 0), w = j % n ? 1.05 : 1.5; S.box(0.2, 5.4, z, 0.4, 5.3, w, brick, B, 'kb'); S.box(0.26, 1.2, z, 0.52, 3.4, w + 0.3, st, ST, 'kb'); S.box(0.3, 2.95, z, 0.62, 0.32, w + 0.4, pale, CUT, 'k'); S.box(0.27, 7.55, z, 0.54, 0.62, w + 0.16, pale, CUT, 'k'); S.box(0.3, 7.95, z, 0.6, 0.16, w + 0.34, pale, 0, 'k'); }
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + cell * (j + 0.5) + (j === 0 ? 0.35 : j === n - 1 ? -0.35 : 0), door = i === 1 && j === 1, w = door ? 1.35 : Math.min(2.4, cell - 2);
      win(S, 0.02, 5.95, z, w, 1.5, { cols: 2, rows: 1, trim: pale, lit: (j + i) % 3 === 0 }); canopy(p, 0.02, z, w + 0.35, 6.65, 0.95, 0.85, cloth, 0.12, 0x458c81);
      S.box(0.04, 5.35, z, 0.08, 0.5, w * 0.9, dark, B, 'k');
      if (door) continue;
      win(S, 0.02, 3.15, z, w, 1.65, { cols: 2, rows: 1, trim: pale, lit: (j + i) % 3 === 1 }); canopy(p, 0.02, z, w + 0.35, 4, 0.95, 0.85, cloth, 0.12, 0x458c81);
      for (const e of [0.55, -0.55]) S.box(0.34, 0.75, z + e, 0.04, 0.75, 0.95, 0x2b3236, M.GLASS, 'k');
      if (i === 0 && j === 1) { S.box(0.42, 1.35, z, 0.3, 3.5, 3.5, 0x231f1c, 0, 'kb'); for (const e of [1.6, -1.6]) { S.box(0.55, 1.4, z + e, 0.5, 3.6, 0.36, pale, CUT, 'kb'); } S.box(0.6, 3.35, z, 0.7, 0.62, 3.9, pale, CUT, 'k'); p.board(2.6, 0.42, (c, W, H) => { box(c, 0, 0, W, H, '#d8d1bf'); write(c, 'PATROL', W / 2, H / 2, W * 0.8, H * 0.82, '#5b5548', { font: SERIF, weight: 700 }); }, 0.965, 3.35, z, { px: 110, on: true }); for (let q = 0; q < 5; q++) S.box(0.59, 1.3, z - 1.2 + q * 0.6, 0.04, 2.9, 0.5, 0x3a4a44, M.BOARDS, 'k'); }
    }
    // Copper cornice on brackets; the brick goes on above it, with blocks at the corners.
    cornice(S, 0.04, E - 0.15, 0, l, 1.05, 0.95, copper, { step: 0.62 }); S.box(0.06, 10.35, 0, 0.36, 0.2, l + 0.3, st, CUT); for (const e of [1, -1]) { S.box(-0.55, 10.55, e * (l / 2 - 0.85), 1.4, 1, 1.8, brick, B, 'b'); S.box(-0.55, 11.1, e * (l / 2 - 0.85), 1.6, 0.18, 2, st, CUT); }
  });
  // The door on Halsted: steps, a surround, the oval, and the words the city never took down.
  p.frame(0, 0, 0, 0); const P = (a: number, r: number, s: number) => [Math.cos(a) * r * s, Math.sin(a) * r];
  D.box(0.35, 1.5, 0, 0.62, 3.6, 2.1, pale, CUT, 'kb'); D.box(0.67, 1.25, 0, 0.06, 2.5, 1.25, 0x2a2622); D.box(0.71, 1.2, 0, 0.04, 2.1, 1, 0x3a4146, M.GLASS); for (const s of [1, -1]) { D.box(0.72, 1.35, s * 0.82, 0.2, 2.8, 0.26, st, CUT, 'kb'); D.box(0.76, 2.85, s * 0.82, 0.34, 0.36, 0.36, pale); }
  D.box(0.55, 3.15, 0, 0.95, 0.26, 2.5, pale); p.board(1.5, 0.24, (c, W, H) => { box(c, 0, 0, W, H, '#c9c1ae'); write(c, '42ND PRECINCT', W / 2, H / 2, W * 0.94, H * 0.82, '#5b5548', { font: SERIF, weight: 700 }); }, 0.675, 2.87, 0, { px: 160 });
  D.box(0.22, 4.15, 0, 0.36, 1.8, 2, st, CUT, 'k'); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, b = ((i + 1) / 18) * Math.PI * 2, [z0, y0] = P(a, 0.5, 1.5), [z1, y1] = P(b, 0.5, 1.5), [z2, y2] = P(a, 0.64, 1.42), [z3, y3] = P(b, 0.64, 1.42); D.quad([0.43, 4.1, 0], [0.43, 4.1, 0], [0.43, 4.1 + y1, z1], [0.43, 4.1 + y0, z0], 0x59646a, M.GLASS); D.quad([0.5, 4.1 + y0, z0], [0.5, 4.1 + y2, z2], [0.5, 4.1 + y3, z3], [0.5, 4.1 + y1, z1], pale, 0, true); }
  for (const s of [1, -1]) { D.tube([[0.4, 3.35, s * 1.25], [0.48, 3.75, s * 1.32], [0.5, 4.3, s * 1.1], [0.55, 4.72, s * 0.55], [0.6, 4.86, s * 0.24]], [0.2, 0.16, 0.13, 0.12, 0.16], 7, pale); D.tube([[0.3, 4.86, s * 0.24], [0.68, 4.86, s * 0.24]], [0.21, 0.21], 10, pale); D.box(0.4, 5.05, s * 0.95, 0.5, 0.4, 0.26, st); }
  D.box(0.42, 5.5, 0, 0.84, 0.62, 2.7, pale, CUT, 'k'); D.box(0.46, 5.86, 0, 1, 0.14, 3, pale); p.board(2.3, 0.36, (c, W, H) => { box(c, 0, 0, W, H, '#d8d1bf'); write(c, 'POLICE STATION', W / 2, H / 2, W * 0.94, H * 0.86, '#5b5548', { font: SERIF, weight: 700 }); }, 0.85, 5.5, 0, { px: 140 });
  for (let i = 0; i < 3; i++) D.box(0.85 + i * 0.16, 0.36 - i * 0.16 - 0.3, 0, 1.3, 0.66, 2.2 - 0, st, CUT, 'kb'); p.floors.quad(p.world(0.6, 0.2, 1.1), p.world(1.7, 0.02, 1.1), p.world(1.7, 0.02, -1.1), p.world(0.6, 0.2, -1.1), 0.3, 12);
  for (const s of [1, -1]) { D.beam([0.2, 3.95, s * 1.9], [0.62, 4.1, s * 1.9], 0.05, 0x24282a); D.ball(0.66, 4.32, s * 1.9, 0.17, 0.2, 0.17, 10, 0x3f74c9, M.SIGN); D.cyl(1.4, s * 2.2, -0.05, 0.62, 0.3, 0.42, 12, st, CUT); D.ball(1.4, 0.72, s * 2.2, 0.38, 0.3, 0.38, 8, 0x5f8a4a, M.FOLIAGE); p.post(1.4, s * 2.2, 0.42, 0, 0.8); }
  const fz = -6.2; D.cyl(1.3, fz, -0.1, 9.4, 0.07, 0.04, 8, 0xc3c8ca, G); D.ball(1.3, 9.5, fz, 0.1, 0.1, 0.1, 8, 0xd9b45a, G); p.post(1.3, fz, 0.1, 0, 8);
  p.board(1.9, 1.1, (c, W, H) => { box(c, 0, 0, W, H, '#ffffff'); for (const e of [1 / 6, 4 / 6]) box(c, 0, H * e, W, H / 6, '#8fcbe8'); c.fillStyle = '#e4002b'; for (let j = 0; j < 4; j++) { c.beginPath(); for (let e = 0; e < 12; e++) { const a = (e / 12) * Math.PI * 2, r = H * (e % 2 ? 0.06 : 0.13); c.lineTo(W * (0.2 + 0.2 * j) + Math.sin(a) * r, H / 2 - Math.cos(a) * r); } c.fill(); } }, 2.3, 8.75, fz, { a: -Math.PI / 2, both: true, px: 60 });
}
