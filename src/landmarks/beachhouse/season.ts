import * as THREE from 'three';
import { drawFlag, M } from '../../game/art';
import type { Builder } from '../../game/builder';
import { cafe, chair, turned, umbrella } from '../shows/furniture';
import { Bunting, facing, Prints, rod, words } from '../shows/kit';
import { BLUE, RED } from './hull';
import { FUNNELS, half, low, MAIN, R1, TOP } from './plan';
import { AFTMAST, BAR, MAST, RAIL } from './topside';

/** A place to sit on the ship: local x, floor, z, the way the sitter looks, seat height, and what it is. */
export interface Spot { x: number; y: number; z: number; dx: number; dz: number; h: number; kind: 'chair' | 'lounger' | 'stool' }

const TABLES: [number, number, boolean][] = [[16.4, 4.7, true], [16.4, -4.7, true], [20.4, 2.5, true], [20.4, -2.5, true], [24.1, 0, true], [33.0, 0, true], [36.6, 1.9, true], [36.6, -1.9, true], [40.6, 0, true], [-35.8, 3.7, true], [-35.8, -3.7, true], [-42.8, 2.6, true], [-42.8, -2.6, true], [-17.4, 2.5, false], [-13.3, 2.7, false], [-9.2, 2.5, false]];

/** Tables, umbrellas, loungers and flags. They come out in June and go back in at the end of September. */
export function summer(B: Builder): Spot[] {
  const D = B.draw, out: Spot[] = [];
  TABLES.forEach(([x, z, sun], i) => {
    cafe(B, x, MAIN, z, 0.46, i % 2 ? 0xf7f5ee : 0x8fcbe8);
    if (sun) umbrella(B, x, MAIN, z, 1.35, 2.42, i % 3 ? BLUE : RED, 0xf7f5ee);
    for (let k = 0; k < 3; k++) { const a = i * 0.7 + (k / 3) * 6.28319, cx = x + Math.cos(a) * 0.86, cz = z + Math.sin(a) * 0.86; chair(D, cx, MAIN, cz, Math.atan2(Math.sin(a), -Math.cos(a)), i % 2 ? BLUE : 0xf4efe2); B.post(cx, cz, 0.2, MAIN - 0.2, MAIN + 0.8); out.push({ x: cx, y: MAIN, z: cz, dx: -Math.cos(a), dz: -Math.sin(a), h: 0.45, kind: 'chair' }); }
    if (i % 3 === 0) { D.cyl(x + 0.12, z + 0.1, MAIN + 0.74, MAIN + 0.9, 0.035, 0.04, 8, 0xf6d63c, M.GLOSS); D.cyl(x - 0.15, z - 0.08, MAIN + 0.74, MAIN + 0.86, 0.032, 0.036, 8, 0xe05a3a, M.GLOSS); }
  });
  // Steamer chairs along both railings. On the port side, amidships, there are three lanes of mini golf (lawn/deckgolf.ts).
  for (const [x, s] of [[-34, 1], [-31.2, 1], [-28.4, 1], [-25.6, 1], [-22.8, 1], [18.4, 1], [21.2, 1], [24, 1], [26.8, 1], [22.4, -1], [25.2, -1]] as const) {
    const z = s * (half(x) - 2.0), y = low(x);
    turned(D, x, y, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, () => {
      const cloth = (x * 10) % 4 ? 0x8fcbe8 : 0xf2b84b;
      for (const k of [0.27, -0.27]) { D.beam([-0.62, 0.86, k], [0.1, 0.3, k], 0.04, 0xa06c3c); D.beam([0.05, 0.34, k], [0.95, 0.34, k], 0.04, 0xa06c3c); D.beam([-0.42, 0, k], [0.02, 0.36, k], 0.04, 0xa06c3c); D.beam([0.8, 0, k], [0.62, 0.36, k], 0.04, 0xa06c3c); D.beam([-0.36, 0.6, k * 1.12], [0.24, 0.56, k * 1.12], 0.045, 0xa06c3c); D.beam([0.2, 0.34, k * 1.12], [0.22, 0.56, k * 1.12], 0.035, 0xa06c3c); }
      for (let i = 0; i < 3; i++) { const p = -0.26 + (i * 0.52) / 3, q = p + 0.52 / 3, c = i % 2 ? 0xf7f5ee : cloth; B.thin.at(x, y, z, s > 0 ? -Math.PI / 2 : Math.PI / 2); facing(B.thin, [-0.6, 0.84, p], [0.08, 0.33, p], [0.08, 0.33, q], [-0.6, 0.84, q], [0, 1, 0], c, M.FABRIC); facing(B.thin, [0.08, 0.33, p], [0.92, 0.37, p], [0.92, 0.37, q], [0.08, 0.33, q], [0, 1, 0], c, M.FABRIC); }
      B.thin.at(0, 0, 0, 0);
    });
    B.block([[x - 0.34, z - 0.62], [x + 0.34, z - 0.62], [x + 0.34, z + 0.95], [x - 0.34, z + 0.95]], y - 0.2, y + 0.62);
    out.push({ x, y, z: z - s * 0.12, dx: 0, dz: s, h: 0.26, kind: 'lounger' });
  }
  // Stools at the rail and at the bar.
  const stool = (x: number, y: number, z: number, dz: number) => { D.cyl(x, z, y + 0.7, y + 0.75, 0.17, 0.17, 12, RED); D.cyl(x, z, y, y + 0.7, 0.025, 0.025, 7, 0x8b9195); D.cyl(x, z, y, y + 0.03, 0.2, 0.17, 12, 0x8b9195); D.tube(Array.from({ length: 13 }, (_, i) => [x + Math.cos(i * 0.5236) * 0.14, y + 0.28, z + Math.sin(i * 0.5236) * 0.14]), Array(13).fill(0.01), 5, 0x8b9195, 0, false); B.post(x, z, 0.17, y - 0.2, y + 0.75); out.push({ x, y, z, dx: 0, dz, h: 0.75, kind: 'stool' }); };
  for (let i = 0; i < 6; i++) stool(RAIL[0] + 1.0 + i * 1.6, low(-10), 12.75, 1);
  for (let i = 0; i < 6; i++) stool(BAR[0] + 1.0 + i * 1.5, MAIN, -1.05, -1);
  // Bottles and a till.
  const L = [0x3f8f5b, 0xd8a13a, 0x8fcbe8, 0xf7f5ee, 0xa23c1f, 0x6d4a86];
  for (let i = 0; i < 40; i++) { const x = BAR[0] + 0.7 + (i % 20) * 0.41, y = MAIN + (i < 20 ? 1.47 : 1.97), c = L[(i * 7) % 6]; D.cyl(x, -4.42, y, y + 0.2, 0.034, 0.034, 7, c, M.GLOSS); D.cyl(x, -4.42, y + 0.2, y + 0.3, 0.026, 0.012, 7, c, M.GLOSS); }
  D.box(BAR[1] - 0.8, MAIN + 1.22, -2.05, 0.4, 0.22, 0.34, 0x2f3437);
  return out;
}

/** Off season: chairs stacked under a tarpaulin. */
export function winter(B: Builder, art: Prints) {
  const D = B.draw, x = 17.6, z = 5.2, y = MAIN, h = 1.25, w = 1.9, d = 1.1, T = 0x2f6f9e;
  const p = [[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d]].map(([a, , c]) => [x + a, y, z + c]), q = [[-w * 0.82, h * 0.86, -d * 0.6], [w * 0.86, h, -d * 0.5], [w * 0.8, h * 0.94, d * 0.62], [-w * 0.78, h * 0.8, d * 0.55]].map(([a, b, c]) => [x + a, y + b, z + c]);
  p.forEach((a, i) => { const b = p[(i + 1) % 4], c = q[(i + 1) % 4], e = q[i], m = [(a[0] + b[0]) / 2 - x, 0.3, (a[2] + b[2]) / 2 - z]; facing(D, a, b, c, e, m, T, M.FABRIC); }); facing(D, q[0], q[1], q[2], q[3], [0, 1, 0], T, M.FABRIC);
  for (const k of [-0.9, 0.6]) rod(D, [[x + k, y, z - d - 0.02], [x + k, y + h * 0.95, z - d * 0.57], [x + k, y + h * 0.95, z + d * 0.6], [x + k, y, z + d + 0.02]], 0.014, 0xe9dcc2, 0, 5);
  B.block([[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]], y, y + h);
  const s = art.paint(240, 90, (c, W, H) => { c.fillStyle = '#f7f5ee'; c.fillRect(-4, -4, W + 8, H + 8); words(c, 'BACK IN JUNE', W / 2, H * 0.5, W * 0.88, H * 0.6, '#16365f'); });
  D.box(x - 0.1, y + 0.62, z - d - 0.03, 0.96, 0.4, 0.03, 0xf7f5ee); art.quad(s, [x + 0.36, y + 0.44, z - d - 0.05], [x - 0.56, y + 0.44, z - d - 0.05], [x - 0.56, y + 0.8, z - d - 0.05], [x + 0.36, y + 0.8, z - d - 0.05]);
}

/** City flag and stars and stripes on the masts; in summer also lines of pennants from end to end. */
export function flags(warm: boolean, turn: number): THREE.Mesh {
  const art = new Prints(512, 256), F = new Bunting();
  const city = art.paint(240, 150, drawFlag), stripes = art.paint(240, 128, (c, w, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f7f5ee' : '#b22234'; c.fillRect(-4, (h * i) / 13, w + 8, h / 13 + 1); } c.fillStyle = '#b22234'; c.fillRect(-4, -4, w + 8, 5); c.fillStyle = '#2b3a6b'; c.fillRect(-4, -4, w * 0.4 + 4, (h * 7) / 13 + 4); c.fillStyle = '#f7f5ee'; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { c.beginPath(); c.arc(w * 0.4 * ((k + (r % 2 ? 1 : 0.5)) / 6), ((h * 7) / 13) * ((r + 0.5) / 9), 2, 0, 7); c.fill(); } });
  const pens = art.paint(200, 24, (c, w, h) => ['#c02c22', '#f7f5ee', '#1e5a9b', '#f2c83a', '#3f8f5b'].forEach((k, i) => { c.fillStyle = k; c.fillRect((w * i) / 5 - (i ? 0 : 4), -4, w / 5 + 4, h + 8); }));
  F.flag(stripes, MAST.x, MAST.top - 0.05, 0, 2.5, 1.32, 0.2); F.flag(city, AFTMAST.x, AFTMAST.top - 0.05, 0, 2.5, 1.55, 0.7);
  F.flag(city, MAST.x, MAST.yard - 0.08, 2.15, 1.05, 0.65, 0.4, 6);
  if (warm) {
    const a = 0.52, g = 0.6;
    F.line(pens, 5, [MAST.x + 0.4, MAST.top - 0.35, 0], [50.4, low(50) + 1.15, 0], g, a, 0); F.line(pens, 5, [FUNNELS[0] + R1, TOP - 0.12, 0], [MAST.x - 0.4, MAST.top - 0.28, 0], g, a, 0); F.line(pens, 5, [FUNNELS[1] + R1, TOP - 0.12, 0], [FUNNELS[0] - R1, TOP - 0.12, 0], g, a, 0.03); F.line(pens, 5, [AFTMAST.x + 0.3, AFTMAST.top - 0.2, 0], [FUNNELS[1] - R1, TOP - 0.12, 0], g, a, 0); F.line(pens, 5, [-50.9, low(-50) + 1.05, 0], [AFTMAST.x - 0.3, AFTMAST.top - 0.35, 0], g, a, 0);
  }
  return F.mesh(art.map, turn);
}
