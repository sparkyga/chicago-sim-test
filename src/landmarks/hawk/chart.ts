import { C, PALETTE } from '../../world/classes';
import type { World } from '../../world/world';
import { facing, spotAt, type Place } from './places';
import type { Mark } from './round';

/** The place from above, as the map would draw it, with a mark for every ball: gold for one caught in the air, white after a hop, small for one picked up, a cross for one that somebody else has. */
const css = (h: number) => `#${h.toString(16).padStart(6, '0')}`;
const STREETS = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);
/** A piece of the world as the card shows it: its middle, the way that is up in the picture, and its size in metres. */
export interface Chart { id: string; x: number; z: number; ux: number; uz: number; w: number; h: number }
const kept = new Map<string, HTMLCanvasElement>();
function ground(w: World, v: Chart, k: number): HTMLCanvasElement {
  let e = kept.get(v.id);
  if (e) return e;
  const W = Math.round(v.w * k), H = Math.round(v.h * k), rx = -v.uz, rz = v.ux;
  e = document.createElement('canvas'); e.width = W; e.height = H;
  const c = e.getContext('2d')!, step = 3;
  for (let j = 0; j < H; j += step) for (let i = 0; i < W; i += step) {
    const a = (i + step / 2 - W / 2) / k, b = (H / 2 - j - step / 2) / k, x = v.x + rx * a + v.ux * b, z = v.z + rz * a + v.uz * b, s = w.surface(x, z), hard = w.collision.blocked(x, z, s.y + 2.6, s.y + 2.8);
    c.fillStyle = hard ? '#8d6f62' : STREETS.has(s.cls) ? '#5a5d66' : css(PALETTE[s.cls]); c.fillRect(i, j, step, step);
  }
  kept.set(v.id, e);
  return e;
}
/** The street with the ballpark at the foot of the picture. */
export function chart(w: World, p: Place, marks: readonly Mark[]) {
  const f = facing(p), [x0, x1, z0, z1] = p.zone, across = Math.abs((x1 - x0) * f.rx) + Math.abs((z1 - z0) * f.rz), deep = Math.abs((x1 - x0) * f.fx) + Math.abs((z1 - z0) * f.fz), [x, z] = spotAt(f, f.end - deep / 2 - 1.5, f.mid);
  return chartOf(w, { id: p.id, x, z, ux: -f.fx, uz: -f.fz, w: across + 12, h: deep + 13 }, marks);
}
/** `more` draws something under the marks: it gets the canvas, a function from the world to the picture, and pixels to the metre. */
export function chartOf(w: World, v: Chart, marks: readonly Mark[], more?: (c: CanvasRenderingContext2D, at: (x: number, z: number) => [number, number], k: number) => void): HTMLCanvasElement {
  const k = 480 / v.w, base = ground(w, v, k), e = document.createElement('canvas'), c = e.getContext('2d')!, at = (x: number, z: number): [number, number] => { const dx = x - v.x, dz = z - v.z; return [base.width / 2 + (-v.uz * dx + v.ux * dz) * k, base.height / 2 - (v.ux * dx + v.uz * dz) * k]; }, in_ = (q: number, most: number) => Math.min(most - 14, Math.max(14, q));
  e.width = base.width; e.height = base.height;
  c.drawImage(base, 0, 0); more?.(c, at, k);
  for (const m of marks) {
    const q = at(m.x, m.z), x = in_(q[0], e.width), z = in_(q[1], e.height), r = m.how === 'fly' ? 11 : m.how === 'hop' ? 9 : 7; // whatever went farther lies at the edge
    c.lineWidth = 5; c.strokeStyle = '#17252f'; c.fillStyle = m.how === 'fly' ? '#f4b52a' : '#f6f3ea';
    if (m.points) { c.beginPath(); c.arc(x, z, r, 0, 7); c.stroke(); c.fill(); if (m.back) { c.beginPath(); c.moveTo(x, z + r + 5); c.lineTo(x, z + r + 24); c.moveTo(x - 7, z + r + 17); c.lineTo(x, z + r + 25); c.lineTo(x + 7, z + r + 17); c.strokeStyle = '#f4b52a'; c.lineWidth = 4; c.stroke(); } } else {
      for (const [w_, s] of [[8, '#17252f'], [4, '#e06a5c']] as const) { c.lineWidth = w_; c.strokeStyle = s; c.beginPath(); c.moveTo(x - 7, z - 7); c.lineTo(x + 7, z + 7); c.moveTo(x + 7, z - 7); c.lineTo(x - 7, z + 7); c.stroke(); }
    }
  }
  return e;
}
