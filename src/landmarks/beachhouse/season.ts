import * as THREE from 'three';
import { drawFlag, M } from '../../game/art';
import type { Builder } from '../../game/builder';
import { basket, blooms, crate, palm } from '../exteriors/outdoors';
import { cafe, chair, turned, umbrella } from '../shows/furniture';
import { Bunting, facing, Prints, rod, tone, words } from '../shows/kit';
import { BLUE, RED } from './hull';
import { inner, MAIN } from './plan';
import { AWNING, BAR, MAST, RAIL } from './topside';

/** A place to sit on the ship: local x, floor, z, the way the sitter looks, seat height, and what it is. */
export interface Spot { x: number; y: number; z: number; dx: number; dz: number; h: number; kind: 'chair' | 'lounger' | 'stool' }

/** Tables on the raised deck: along, across, and whether they need an umbrella. */
const TABLES: [number, number, boolean][] = [[11.4, 5.2, true], [15.9, 2.9, true], [16.2, -4.4, true], [20.6, 3.4, true], [20.6, -2.6, true], [24.1, 0.4, true], [12.4, -6.2, true], [34.4, -1.0, true], [38.0, 1.1, true], [41.6, -0.4, true], [-35.4, 3.4, true], [-35.4, -3.6, true], [-17.4, 2.5, false], [-13.3, 2.7, false], [-9.2, 2.5, false], [-18.3, -5.9, false], [-14.6, -5.9, false], [-10.9, -5.9, false], [-7.2, -5.9, false]];

/** Tables, umbrellas, loungers and flags. They come out in June and go back in at the end of September. */
export function summer(B: Builder): Spot[] {
  const D = B.draw, out: Spot[] = [];
  TABLES.forEach(([x, z, sun], i) => {
    cafe(B, x, MAIN, z, 0.46, i % 2 ? 0xf7f5ee : 0x8fcbe8);
    if (sun) { const c = i % 3 === 1 ? 0x2f74c0 : 0xd2332f; umbrella(B, x, MAIN, z, 1.45, 2.42, c, tone(c, 1.12)); }
    for (let k = 0; k < 3; k++) { const a = i * 0.7 + (k / 3) * 6.28319, cx = x + Math.cos(a) * 0.86, cz = z + Math.sin(a) * 0.86; chair(D, cx, MAIN, cz, Math.atan2(Math.sin(a), -Math.cos(a)), i % 2 ? BLUE : 0xf4efe2); B.post(cx, cz, 0.2, MAIN - 0.2, MAIN + 0.8); out.push({ x: cx, y: MAIN, z: cz, dx: -Math.cos(a), dz: -Math.sin(a), h: 0.45, kind: 'chair' }); }
    if (i % 3 === 0) { D.cyl(x + 0.12, z + 0.1, MAIN + 0.74, MAIN + 0.9, 0.035, 0.04, 8, 0xf6d63c, M.GLOSS); D.cyl(x - 0.15, z - 0.08, MAIN + 0.74, MAIN + 0.86, 0.032, 0.036, 8, 0xe05a3a, M.GLOSS); }
  });
  // Steamer chairs along both railings.
  for (const [x, s] of [[-31.4, 1], [-28.8, 1], [-26.2, 1], [-23.6, 1], [0.4, 1], [6.6, 1], [-31.4, -1], [-28.8, -1], [-0.6, -1], [6.2, -1]] as const) {
    const z = s * (inner(x) - 1.2), y = MAIN;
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
  for (let i = 0; i < 6; i++) stool(RAIL[0] + 1.0 + i * 1.6, MAIN, inner(-10) - 0.85, 1);
  for (let i = 0; i < 6; i++) stool(BAR[0] + 1.0 + i * 1.5, MAIN, -1.05, -1);
  // Bottles and a till.
  const L = [0x3f8f5b, 0xd8a13a, 0x8fcbe8, 0xf7f5ee, 0xa23c1f, 0x6d4a86];
  for (let i = 0; i < 40; i++) { const x = BAR[0] + 0.7 + (i % 20) * 0.41, y = MAIN + (i < 20 ? 1.47 : 1.97), c = L[(i * 7) % 6]; D.cyl(x, -4.42, y, y + 0.2, 0.034, 0.034, 7, c, M.GLOSS); D.cyl(x, -4.42, y + 0.2, y + 0.3, 0.026, 0.012, 7, c, M.GLOSS); }
  D.box(BAR[1] - 0.8, MAIN + 1.22, -2.05, 0.4, 0.22, 0.34, 0x2f3437);
  // Palms in boxes, brought in for the season, and flowers at the bar.
  for (const [x, z, h] of [[-36.6, 6.0, 3.3], [-36.6, -6.0, 3.0], [-19.2, 6.9, 3.4], [-3.4, -6.9, 3.2], [12.9, 7.1, 3.5], [22.6, 5.6, 3.2], [22.4, -5.5, 3.4], [43.6, 1.5, 2.8]]) { crate(B, x, MAIN, z, 0.9, 0.62, 0xb08a5c); palm(B, x, MAIN + 0.6, z, h, Math.round(x * 3 + 200), { fronds: 11, len: 1.6 }); blooms(B, x, MAIN + 0.6, z + 0.28, 0.2, 0.16, [0xe0527d, 0xf2c83a, 0xf7f5ee], Math.round(x + 60), 7); }
  for (const [i, x] of [-19, -15.4, -11.8, -8.2].entries()) for (const s of [1, -1]) basket(B, x, MAIN + 1.75, s * (AWNING - 0.06), [0xe0527d, 0xd2332f, 0xf2c83a, 0xf7f5ee], i * 2 + (s > 0 ? 1 : 2));
  // Half baskets of flowers on the railing.
  for (const [i, x] of [-35.6, -27.5, -20.6, -4.2, 1.8, 8.6, 11.2, 17.0, 23.4, 26.4].entries()) for (const s of [1, -1]) { if (s > 0 && x > RAIL[0] - 0.5 && x < RAIL[1] + 0.5) continue; const z = s * (inner(x) - 0.12); D.ball(x, MAIN + 0.72, z, 0.34, 0.26, 0.2, 7, 0x8a6a3e, M.BOARDS, -1, 0.1); blooms(B, x, MAIN + 0.7, z, 0.34, 0.2, [0xd2332f, 0xf2c83a, 0xe0527d], i * 3 + s + 7, 10); }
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

/** Stars and stripes on the flagpole, the city's flag under it. */
export function flags(turn: number): THREE.Mesh {
  const art = new Prints(512, 256), F = new Bunting();
  const city = art.paint(240, 150, drawFlag), stripes = art.paint(240, 128, (c, w, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f7f5ee' : '#b22234'; c.fillRect(-4, (h * i) / 13, w + 8, h / 13 + 1); } c.fillStyle = '#b22234'; c.fillRect(-4, -4, w + 8, 5); c.fillStyle = '#2b3a6b'; c.fillRect(-4, -4, w * 0.4 + 4, (h * 7) / 13 + 4); c.fillStyle = '#f7f5ee'; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { c.beginPath(); c.arc(w * 0.4 * ((k + (r % 2 ? 1 : 0.5)) / 6), ((h * 7) / 13) * ((r + 0.5) / 9), 2, 0, 7); c.fill(); } });
  F.flag(stripes, MAST.x, MAST.top - 0.05, MAST.z, 2.5, 1.32, 0.2); F.flag(city, MAST.x, MAST.top - 1.65, MAST.z, 2.2, 1.36, 0.7);
  return F.mesh(art.map, turn);
}
