import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { SANS, box, write, type Draw, type Place } from '../exteriors/kit';
import { repave } from '../ground';

/** What one sees through the glass of a shop drawn by hand: painted flat behind the pane, dim by day, lit at night. */
export type Inside = 'shelves' | 'clothes' | 'cafe' | 'plants' | 'art' | 'rent' | 'blinds';
const roll = (n: number) => { let s = n * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const draw = (kind: Inside, seed: number): Draw => (c, w, h) => {
  const r = roll(seed + kind.length * 31), u = h / 25, lamp = (x: number) => { c.fillStyle = '#ffe9b8'; c.beginPath(); c.ellipse(x, u * 2.2, u * 1.1, u * 0.8, 0, 0, 7); c.fill(); };
  c.clearRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a8967a'); g.addColorStop(0.5, '#75694f'); g.addColorStop(1, '#3f3a30'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (kind === 'shelves') { for (let y = u * 5; y < h - u * 3; y += u * 4.6) { box(c, 0, y + u * 3.4, w, u * 0.5, '#8a7455'); for (let x = u * 0.6; x < w - u; ) { const a = u * (0.7 + r() * 1.3), b = u * (1.6 + r() * 1.6); box(c, x, y + u * 3.4 - b, a, b, ['#b9553c', '#d8b25a', '#5a7f8a', '#7d9a5c', '#e3dcc8', '#a8763f'][Math.floor(r() * 6)]); x += a + u * 0.25; } } }
  else if (kind === 'clothes') { box(c, 0, u * 6, w, u * 0.35, '#c9c2b2'); for (let x = u; x < w - u * 2; x += u * 2.3) box(c, x, u * 6.4, u * 1.9, u * (7 + r() * 4), ['#d9cfc0', '#7f8f9c', '#b98a7a', '#3f4a52', '#c9b48a', '#93a08a'][Math.floor(r() * 6)]); for (const x of [w * 0.25, w * 0.72]) { box(c, x - u * 1.5, u * 13, u * 3, u * 7, '#e6ddcc'); c.fillStyle = '#e6ddcc'; c.beginPath(); c.arc(x, u * 11.6, u * 1.1, 0, 7); c.fill(); box(c, x - u * 0.2, u * 20, u * 0.4, u * 4, '#8a8478'); } }
  else if (kind === 'cafe') { box(c, 0, u * 5, w, u * 4, '#3a332b'); box(c, w * 0.08, u * 5.6, w * 0.4, u * 2.8, '#22262a'); for (let i = 0; i < 4; i++) box(c, w * 0.11, u * (6.1 + i * 0.55), w * (0.15 + r() * 0.18), u * 0.22, '#d9d6cc'); box(c, 0, u * 14, w, u * 5, '#7a5a3f'); box(c, 0, u * 13.4, w, u * 0.7, '#c9b08a'); for (const x of [w * 0.2, w * 0.55, w * 0.86]) { box(c, x - u * 1.8, u * 18.6, u * 3.6, u * 0.45, '#b98f62'); box(c, x - u * 0.2, u * 19, u * 0.4, u * 5, '#2a2724'); } }
  else if (kind === 'plants') { for (let i = 0; i < 9; i++) { const x = w * (0.06 + 0.11 * i), y = u * (i % 3 ? 21 : 16), H = u * (3.5 + r() * 5); box(c, x - u * 0.8, y - u * 0.4, u * 1.6, u * 1.6, ['#b5694a', '#d9d2c0', '#5f6d70'][i % 3]); for (let j = 0; j < 11; j++) { const a = -Math.PI * (0.12 + 0.076 * j), l = H * (0.6 + r() * 0.5); c.strokeStyle = ['#5f8a4b', '#7fa35a', '#3f6b43'][j % 3]; c.lineWidth = u * 0.55; c.beginPath(); c.moveTo(x, y - u * 0.4); c.quadraticCurveTo(x + Math.cos(a) * l * 0.4, y + Math.sin(a) * l, x + Math.cos(a) * l * 0.7, y + Math.sin(a) * l * 0.8); c.stroke(); } if (i % 3 === 1) for (let j = 0; j < 4; j++) { c.fillStyle = i % 2 ? '#d9a0ac' : '#e3c468'; c.beginPath(); c.arc(x + (r() - 0.5) * u * 3, y - H * (0.6 + r() * 0.4), u * 0.5, 0, 7); c.fill(); } } box(c, 0, u * 21.4, w, u * 0.7, '#9a7a55'); }
  else if (kind === 'art') { box(c, 0, 0, w, u * 21, '#cfc8ba'); for (let x = u * 2; x < w - u * 5; x += u * 7) { box(c, x, u * 6, u * 5, u * 6.4, '#2f2b28'); box(c, x + u * 0.5, u * 6.5, u * 4, u * 5.4, ['#c25b3f', '#3f6f8a', '#d9a94a', '#5d7a55'][Math.floor(r() * 4)]); c.fillStyle = '#efe7d2'; c.beginPath(); c.arc(x + u * 2.5, u * 9, u * 1.2, 0, 7); c.fill(); } }
  else if (kind === 'blinds') { box(c, 0, 0, w, h, '#d6d2c6'); for (let y = 0; y < h; y += u * 0.9) box(c, 0, y, w, u * 0.25, '#b3ada0'); }
  else { box(c, 0, 0, w, h, '#b9a684'); for (let x = 0; x < w; x += u * 7) box(c, x, 0, u * 0.2, h, '#a08e6e'); box(c, w * 0.2, h * 0.3, w * 0.6, h * 0.24, '#f0ece0'); write(c, 'FOR RENT', w / 2, h * 0.42, w * 0.52, h * 0.13, '#9c3a30', { font: SANS, weight: 800 }); }
  if (kind !== 'rent' && kind !== 'blinds') for (const x of [w * 0.22, w * 0.5, w * 0.8]) lamp(x);
  // The glass over it, and enough of the paper let through for the light of the evening.
  c.fillStyle = 'rgba(70,92,104,.24)'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(225,238,245,.10)'; c.beginPath(); c.moveTo(w * 0.1, 0); c.lineTo(w * 0.34, 0); c.lineTo(w * 0.12, h); c.lineTo(-w * 0.12, h); c.fill();
  c.fillStyle = '#000'; c.globalCompositeOperation = 'destination-out'; /* opaque, or the panes would not glow at night */ c.globalAlpha = kind === 'rent' ? 0.02 : kind === 'blinds' ? 0.14 : 0.36; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
};
/** A pane with something behind it, in the drawing frame of a wall: from z0 to z1 and y0 to y1. */
export function inside(p: Place, kind: Inside, x: number, y0: number, y1: number, z0: number, z1: number, seed = 0) { const w = Math.abs(z1 - z0), h = y1 - y0; p.board(w, h, draw(kind, seed), x, (y0 + y1) / 2, (z0 + z1) / 2, { on: true, px: 34, key: `in-${kind}-${seed}-${w.toFixed(1)}-${h.toFixed(1)}` }); }

/** What a shop with this sign has behind its glass. Without a sign it draws lots. */
export function goodsOf(sign = '', seed = 0): Inside {
  for (const [w, k] of [[/CAFE|COFFEE|TACO|PIZZA|SUSHI|NOODLE|SANDWICH|SALAD|STEAK|CREAM|DELI|EMPANADA|TRATTORIA|KITCHEN|DESSERT|PASTA|DINER|GRILL|TAP|BAR(?!B)|CLUB|BODEGA|BREWERY|PUB|CABARET|HALAL|LOUNGE/, 'cafe'], [/CLOTH|DRESS|SHIRT|DENIM|TROUSER|SHOES|SWEATER|PARKA|WEAR|BOUTIQUE|LINEN|HATS/, 'clothes'], [/FLOWER|GARDEN|PLANT/, 'plants'], [/HAIR|BARBER|TATTOO|GALLERY|RUGS|JEWEL|NECKLACE|EARRING|SOFA|HOMES|NAILS/, 'art'], [/./, 'shelves']] as [RegExp, Inside][]) if (w.test(sign)) return k;
  return (['shelves', 'art', 'cafe'] as Inside[])[Math.abs(Math.round(seed)) % 3];
}
/** Sidewalk up to the wall from a to b, where the map has a strip of lawn before a shop: `out` metres from it, on the side a wall from a to b looks at. */
export function pavedTo(g: Game, a: [number, number], b: [number, number], out = 2) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, q = ([x, z]: [number, number], d: number): [number, number] => [x + nx * d, z + nz * d]; repave(g, [q(a, -1.2), q(b, -1.2), q(b, out), q(a, out)], { [C.LAWN]: C.SIDEWALK, [C.GRASS]: C.SIDEWALK }); }
