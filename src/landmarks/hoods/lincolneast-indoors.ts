import { SANS, box, write, type Draw, type Place } from '../exteriors/kit';
import { inside, type Inside } from './northcenter-shops';

/** Rooms behind glass that are no shops: desks, machines to train on, mirrors with chairs. The rest comes from `inside`. All are drawn by a unit of a 25th of the height, like there. */
export type Room = Inside | 'office' | 'gym' | 'salon';
const roll = (n: number) => { let s = n * 6421 + 29; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const wall: Record<'office' | 'gym' | 'salon', [string, string, string]> = { office: ['#b9b3a4', '#8f8a7d', '#4c4a45'], gym: ['#6d7276', '#54595d', '#2b2d30'], salon: ['#cfc4b6', '#a89c8e', '#5a5048'] };
const room = (kind: 'office' | 'gym' | 'salon', seed: number): Draw => (c, w, h) => {
  const r = roll(seed + kind.length * 17), u = h / 25, [a, b, d] = wall[kind], g = c.createLinearGradient(0, 0, 0, h), disc = (x: number, y: number, q: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); }; c.clearRect(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(0.7, b); g.addColorStop(0.72, d); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let x = u * 2; x < w - u * 3; x += u * 9) box(c, x, u * 1.2, u * 5, u * 0.7, '#fff0cf'); // lamps in the ceiling
  if (kind === 'office') { box(c, w * 0.62, u * 6, u * 5, u * 11.4, '#7d7365'); for (let x = u * (1 + r() * 2); x < w - u * 5; x += u * 9.5) { box(c, x, u * 17, u * 7.6, u * 0.7, '#c9a878'); for (const e of [0.4, 6.6]) box(c, x + u * e, u * 17.6, u * 0.5, u * 4.4, '#3a3c3e'); box(c, x + u * 1.4, u * 12.9, u * 3.9, u * 2.8, '#22282d'); box(c, x + u * 1.7, u * 13.2, u * 3.3, u * 2.1, ['#6f93a8', '#88a7b0', '#5f7f95'][Math.floor(r() * 3)]); box(c, x + u * 3.1, u * 15.7, u * 0.5, u * 1.3, '#22282d'); box(c, x + u * 5.6, u * 15.4, u * 1.2, u * 1.6, '#e4dfd2'); box(c, x + u * 2.2, u * 18.6, u * 2.8, u * 3.0, '#4a5560'); } box(c, w * 0.06, u * 6.4, Math.min(w * 0.3, u * 6), u * 3.8, '#e8e2d2'); }
  else if (kind === 'gym') { box(c, 0, u * 5, w, u * 0.4, '#d97b3a'); for (let x = u * (1 + r() * 2), i = Math.floor(r() * 3); x < w - u * 6; x += u * 8.5, i++) {
      if (i % 3 === 0) { c.strokeStyle = '#1d1f21'; c.lineWidth = u * 0.7; c.beginPath(); c.moveTo(x, u * 21.6); c.lineTo(x + u * 6, u * 20.4); c.moveTo(x + u * 5.4, u * 20.4); c.lineTo(x + u * 6.2, u * 12.4); c.lineTo(x + u * 4.2, u * 13.2); c.stroke(); box(c, x + u * 5.4, u * 10.8, u * 1.8, u * 1.7, '#9fc0cc'); } // to run on
      else if (i % 3 === 1) { for (const e of [0, 6]) box(c, x + u * e, u * 8, u * 0.6, u * 14, '#1d1f21'); for (const y of [10, 14.4, 18.8]) { box(c, x, u * (y + 1.2), u * 6.6, u * 0.5, '#33373a'); for (const e of [1.2, 3.2, 5.2]) for (const q of [-0.5, 0.5]) disc(x + u * (e + q), u * (y + 0.4), u * 0.62, '#c9ccce'); } } // a rack of weights
      else { disc(x + u * 3, u * 18.8, u * 2.7, ['#4a88a8', '#b8563f', '#7f9a4a'][Math.floor(r() * 3)]); disc(x + u * 2.2, u * 17.8, u * 0.8, 'rgba(255,255,255,.35)'); } } }
  else for (let x = u * (0.8 + r()); x < w - u * 4; x += u * 7.4) { box(c, x, u * 5.4, u * 4.8, u * 9, '#fff3d8'); box(c, x + u * 0.5, u * 5.9, u * 3.8, u * 8, '#9fb3ba'); box(c, x - u * 0.4, u * 15.2, u * 5.6, u * 0.7, '#6a4c38'); for (const e of [0.4, 1.4, 3.6]) box(c, x + u * e, u * 13.9, u * 0.6, u * 1.3, ['#c25b6f', '#e3dcc8', '#5a7f8a'][Math.floor(r() * 3)]); box(c, x + u * 0.8, u * 15.6, u * 3.2, u * 3.4, '#26282b'); box(c, x + u * 0.4, u * 18.6, u * 4, u * 1.1, '#26282b'); box(c, x + u * 2.1, u * 19.6, u * 0.6, u * 2.6, '#b9bcbe'); box(c, x + u * 1.2, u * 22, u * 2.4, u * 0.4, '#b9bcbe'); }
  c.fillStyle = 'rgba(70,92,104,.24)'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(225,238,245,.10)'; c.beginPath(); c.moveTo(w * 0.1, 0); c.lineTo(w * 0.34, 0); c.lineTo(w * 0.12, h); c.lineTo(-w * 0.12, h); c.fill(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.36; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; // the glass, and light let through in the evening
};
/** The same as `inside`, with the rooms of this file. */
export function goods(p: Place, kind: Room, x: number, y0: number, y1: number, z0: number, z1: number, seed = 0) {
  if (kind !== 'office' && kind !== 'gym' && kind !== 'salon') return inside(p, kind, x, y0, y1, z0, z1, seed);
  const w = Math.abs(z1 - z0), h = y1 - y0; p.board(w, h, room(kind, seed), x, (y0 + y1) / 2, (z0 + z1) / 2, { on: true, px: 34, key: `in-${kind}-${seed}-${w.toFixed(1)}-${h.toFixed(1)}` });
}
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
/** What a shop sells, in plain letters on a board of the colour `ground`: painted whole, because letters cut out of nothing fall apart from across the street. At most `w` wide and `h` high. */
export function sign(p: Place, t: string, x: number, y: number, z: number, w: number, h: number, ink: string, ground: number) {
  const H = Math.min(h, (w * 1.45) / t.length), W = Math.min(w, H * (t.length * 0.72 + 0.8)); p.board(W, H, (c, a, b) => { box(c, 0, 0, a, b, hex(ground)); write(c, t, a / 2, b * 0.52, a * 0.96, b * 0.8, ink, { font: SANS, weight: 800, lit: true }); }, x, y, z, { on: true, px: 90 });
}
