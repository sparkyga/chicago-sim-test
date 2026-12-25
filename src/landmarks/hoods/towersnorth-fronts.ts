import { M } from '../../game/art';
import { arched, together } from './goldcoast-drive';
import { High, type Edge } from './towersnorth-kit';

const PALE = 0xe4dcc8, BROWN = 0x7d5140, INK = 0x2c363b, GREEN = 0x3f7d6b;

/** A pair of sashes in a frame, somebody home now and then. */
function pair(H: High, e: Edge, s: number, w: number, y0: number, y1: number, d: number, frame: number, leaves = 2) {
  if (H.far) return; const on = High.lot(s, y0, e.l) < 0.4;
  H.panel(e, s - w / 2, s + w / 2, y0, y1, d, frame);
  for (let i = 0, k = w / leaves; i < leaves; i++) { const a = s - w / 2 + i * k + 0.07, b = a + k - 0.14, m = (y0 + y1) / 2; H.panel(e, a, b, y0 + 0.07, m - 0.03, d + 0.03, INK, on ? M.WINDOW : M.GLASS); H.panel(e, a, b, m + 0.03, y1 - 0.07, d + 0.03, INK, on ? M.WINDOW : M.GLASS); }
}

/** An arch down to the ground in a wide surround of brown terra cotta, a pale medallion in its head. */
function gate(H: High, e: Edge, s: number, r: number, y0: number, y1: number, d: number, door: boolean) {
  if (H.far) return; const rim = 0.34, y = y1 - r;
  arched(H, e, s, r, y0, y1, d, INK, BROWN, rim); for (const q of [-1, 1]) H.bar(e, s + q * (r + rim / 2) - rim / 2, s + q * (r + rim / 2) + rim / 2, y0 - 0.3, y, d + 0.05, BROWN, M.STONE, 0, 'tb');
  if (door) { H.panel(e, s - r, s + r, y0, y0 + 2.3, d + 0.03, 0x33211a); for (const q of [-1, 1]) H.panel(e, s + q * r * 0.5 - 0.3, s + q * r * 0.5 + 0.3, y0 + 0.5, y0 + 2.05, d + 0.05, 0x5a4a38, M.WINDOW); }
  else { H.panel(e, s - r + 0.08, s + r - 0.08, y0 + 0.5, y - 0.05, d + 0.03, 0x4a4438, M.WINDOW); H.bar(e, s - r, s + r, y0 - 0.3, y0 + 0.75, d + 0.12, BROWN, M.STONE, 0, 'b'); for (const q of [-0.34, 0.34]) H.panel(e, s + q * r - 0.03, s + q * r + 0.03, y0 + 0.75, y, d + 0.05, 0x2a2320); for (let h = y0 + 1.7; h < y; h += 0.95) H.panel(e, s - r, s + r, h - 0.03, h + 0.03, d + 0.05, 0x2a2320); }
  const N = 10, k = r * 0.46, P = (i: number, w: number) => { const a = (-Math.PI * 2 * i) / N; return H.on(e, s + Math.cos(a) * w, d + 0.08, y + r * 0.12 + Math.sin(a) * w); };
  for (let i = 0; i < N; i++) H.S.quad(P(i + 1, k * 0.62), P(i, k * 0.62), P(i, k), P(i + 1, k), 0xe9e2cf, M.STONE); H.panel(e, s - k * 0.3, s + k * 0.3, y + r * 0.12 - k * 0.36, y + r * 0.12 + k * 0.36, d + 0.08, 0xe9e2cf, M.STONE);
}

/** 443 W Wrightwood, 1931: two storeys of pale stone with three tall arches between two small ones, all framed in brown terra cotta; brick over it with patterned panels in the middle. */
export function front443(H: High) {
  const e = H.edge([762.3, -1197.7], [744.1, -1189.6]), g = 4.9, top = 12.5, l = e.l, BRICK = 0x8c6352;
  H.bar(e, 0, l, g - 0.8, top, 0.16, PALE, M.STONE, 0, 'b'); H.bar(e, 0, l, g - 0.8, g + 0.45, 0.22, 0x9a7a68, M.STONE, 0, 'b');
  H.bar(e, 0, l, top - 0.2, top + 0.15, 0.36, PALE, M.STONE);
  for (const t of [0.32, 0.5, 0.68]) gate(H, e, l * t, 0.98, g + 0.1, g + 6.1, 0.24, false);
  gate(H, e, l * 0.13, 0.72, g + 0.1, g + 3.7, 0.24, false); gate(H, e, l * 0.87, 0.78, g + 0.1, g + 3.8, 0.24, true);
  for (const t of [0.13, 0.87]) pair(H, e, l * t, 1.8, g + 5, g + 6.6, 0.18, 0x3a3a38);
  for (const q of [-1.35, 1.35]) H.bar(e, l * 0.87 + q - 0.1, l * 0.87 + q + 0.1, g + 2.4, g + 2.85, 0.42, 0xf6efdd, M.LAMP, 0.2);
  // The brick over it, floor by floor: pairs of windows, panels of pale and brown squares under the three in the middle.
  const n = 11, y1 = 44.4, h = (y1 - top) / n; H.bar(e, 0, l, top + 0.15, y1 + 1.4, 0.1, BRICK, M.BRICK, 0, 'tb');
  together(H, 1.5, () => {
    for (const s of [0.225, 0.41, 0.59, 0.775]) H.bar(e, l * s - 0.35, l * s + 0.35, top + h, y1, 0.24, BRICK, M.BRICK, 0.1, 'tb');
    for (let f = 1; f < n; f++) for (const t of [0.32, 0.5, 0.68]) H.panel(e, l * t - 1.35, l * t + 1.35, top + f * h - 0.62, top + f * h + 0.62, 0.13, f === 1 ? PALE : 0xd3c3ae, M.STONE);
  });
  for (let f = 0; f < n; f++) { const y = top + f * h + 0.75; for (const t of [0.13, 0.32, 0.5, 0.68, 0.87]) pair(H, e, l * t, 2, y, y + 1.6, 0.13, 0xb9b2a4); }
  if (!H.far) for (let i = 0, k = Math.round((l * 0.55) / 0.42); i < k; i++) for (const q of [0, 1]) if ((i + q) % 2) H.panel(e, l * 0.225 + i * 0.42, l * 0.225 + (i + 1) * 0.42, top + h - 0.42 + q * 0.42, top + h + q * 0.42, 0.26, BROWN, M.BRICK);
}

/** 629 W Deming: ten floors, four rows of green windows with white panels between them, narrow ends with gothic frames, arches over the top windows, tiles and a small gable. */
export function front629(H: High) {
  const e = H.edge([398.6, -855.8], [384, -854.4]), g = 6.9, l = e.l, top = g + 4.2, n = 9, h = 2.84, end = top + n * h, BRICK = 0x7a5a4d, at = [0.267, 0.422, 0.578, 0.733], side = [0.09, 0.91];
  H.bar(e, 0, l, g - 0.8, top, 0.16, PALE, M.STONE, 0, 'b'); H.bar(e, 0, l, top - 0.25, top + 0.1, 0.32, PALE, M.STONE); H.bar(e, 0, l, top + 0.1, end + 1.3, 0.1, BRICK, M.BRICK, 0, 'tb');
  for (const t of side) H.bar(e, Math.max(0, l * t - 1.3), Math.min(l, l * t + 1.3), top + 0.1, end + 1.3, 0.3, BRICK, M.BRICK, 0, 'tb');
  // Ground floor: a row of blind arches, the two doors in the middle.
  at.concat(side).forEach((t) => { const door = t === at[1] || t === at[2]; arched(H, e, l * t, 0.8, g + 0.05, g + 3.4, 0.18, 0xd6cdb8, 0xcfc4ad, 0.16); if (door) { H.panel(e, l * t - 0.55, l * t + 0.55, g, g + 2.35, 0.24, 0x1f1d1c); H.panel(e, l * t - 0.32, l * t + 0.32, g + 0.4, g + 2.1, 0.26, 0x4a4438, M.WINDOW); } else pair(H, e, l * t, 1.05, g + 0.75, g + 2.35, 0.21, 0x33413c, 1); });
  together(H, 1.5, () => { for (const t of at) for (let f = 0; f < n; f++) H.panel(e, l * t - 0.8, l * t + 0.8, top + f * h - 0.42 + (f ? 0 : 0.5), top + f * h + 0.78, 0.14, PALE, M.STONE); });
  for (let f = 0; f < n; f++) {
    const y = top + f * h + 0.78; for (const t of at) pair(H, e, l * t, 1.6, y, y + 1.64, 0.14, GREEN);
    for (const t of side) { pair(H, e, l * t, 0.8, y + 0.25, y + 1.35, 0.33, GREEN, 1); H.bar(e, l * t - 0.5, l * t + 0.5, y + 0.05, y + 0.22, 0.42, PALE, M.STONE, 0.3); }
  }
  // Pale courses across the ends, a pointed frame around the seventh window, green shells over the top row.
  for (const t of side) {
    const a = Math.max(0, l * t - 1.3), b = Math.min(l, l * t + 1.3), s = l * t, y = top + 5 * h + 0.6;
    for (const f of [1, 3, 4, 8]) H.bar(e, a, b, top + f * h + 0.1, top + f * h + 0.26, 0.36, PALE, M.STONE, 0.3); H.bar(e, a, b, y + 1.9, y + 2.1, 0.36, PALE, M.STONE, 0.3);
    if (!H.far) { for (const q of [-1, 1]) H.bar(e, s + q * 0.6 - 0.14, s + q * 0.6 + 0.14, y, y + 2, 0.4, PALE, M.STONE, 0.3); H.S.tri(H.on(e, s - 0.8, 0.4, y + 2), H.on(e, s + 0.8, 0.4, y + 2), H.on(e, s, 0.4, y + 3), PALE, M.STONE); }
  }
  for (const t of at) { arched(H, e, l * t, 0.8, end - 0.2, end + 0.72, 0.14, 0x7fa595, PALE, 0.1); } for (const t of [0.1895, 0.3445, 0.5, 0.6555, 0.8105]) H.bar(e, l * t - 0.2, l * t + 0.2, end - 2, end + 0.35, 0.28, PALE, M.STONE, 0.1);
  const y = end + 1.3, o = (s: number, d: number, v: number) => H.on(e, s, d, v);
  H.S.quad(o(-0.6, 0.95, y - 0.05), o(l + 0.6, 0.95, y - 0.05), o(l + 0.6, -0.5, y + 1.35), o(-0.6, -0.5, y + 1.35), 0x6f9788, M.SHINGLE); H.bar(e, -0.6, l + 0.6, y - 0.25, y - 0.05, 0.95, PALE, M.STONE);
  H.bar(e, l * 0.34, l * 0.66, y - 0.3, y + 1.5, 1, BRICK, M.BRICK, -0.6); H.bar(e, l * 0.43, l * 0.57, y + 1.5, y + 2, 1, BRICK, M.BRICK, -0.6); H.bar(e, l * 0.34, l * 0.66, y + 1.45, y + 1.58, 1.06, PALE, M.STONE, -0.6); H.bar(e, l * 0.5 - 0.14, l * 0.5 + 0.14, y + 2, y + 2.8, 0.9, PALE, M.STONE, 0.6);
}
