import { C, PALETTE } from '../../world/classes';
import type { World } from '../../world/world';
import type { Place } from './places';
import type { Mark } from './round';

/** The place from above, as the map would draw it, with a mark for every ball: gold for one caught in the air, white after a hop, small for one picked up, a cross for one that somebody else has. */
const css = (h: number) => `#${h.toString(16).padStart(6, '0')}`;
const STREETS = new Set<number>([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);
const kept = new Map<string, HTMLCanvasElement>();
function ground(w: World, id: string, box: Box, k: number): HTMLCanvasElement {
  let e = kept.get(id);
  if (e) return e;
  const [x0, x1, z0, z1] = box, W = Math.round((x1 - x0) * k), H = Math.round((z1 - z0) * k);
  e = document.createElement('canvas'); e.width = W; e.height = H;
  const c = e.getContext('2d')!, step = 3;
  for (let j = 0; j < H; j += step) for (let i = 0; i < W; i += step) {
    const x = x0 + (i + step / 2) / k, z = z0 + (j + step / 2) / k, s = w.surface(x, z), hard = w.collision.blocked(x, z, s.y + 2.6, s.y + 2.8);
    c.fillStyle = hard ? '#8d6f62' : STREETS.has(s.cls) ? '#5a5d66' : css(PALETTE[s.cls]); c.fillRect(i, j, step, step);
  }
  kept.set(id, e);
  return e;
}
/** What the picture shows: the zone and a little around it. */
type Box = readonly [x0: number, x1: number, z0: number, z1: number];
export const chart = (w: World, p: Place, marks: readonly Mark[]) => chartOf(w, [p.zone[0] - 6, p.zone[1] + 6, p.zone[2] - 8, p.zone[3] + 5], p.id, marks);

export function chartOf(w: World, box: Box, id: string, marks: readonly Mark[]): HTMLCanvasElement {
  const k = 480 / (box[1] - box[0]), base = ground(w, id, box, k), e = document.createElement('canvas'), c = e.getContext('2d')!, [x0, , z0] = box;
  e.width = base.width; e.height = base.height;
  c.drawImage(base, 0, 0);
  for (const m of marks) {
    const x = (m.x - x0) * k, z = (m.z - z0) * k, r = m.how === 'fly' ? 11 : m.how === 'hop' ? 9 : 7;
    c.lineWidth = 5; c.strokeStyle = '#17252f'; c.fillStyle = m.how === 'fly' ? '#f4b52a' : '#f6f3ea';
    if (m.points) { c.beginPath(); c.arc(x, z, r, 0, 7); c.stroke(); c.fill(); if (m.back) { c.beginPath(); c.moveTo(x, z + r + 5); c.lineTo(x, z + r + 24); c.moveTo(x - 7, z + r + 17); c.lineTo(x, z + r + 25); c.lineTo(x + 7, z + r + 17); c.strokeStyle = '#f4b52a'; c.lineWidth = 4; c.stroke(); } } else {
      for (const [w_, s] of [[8, '#17252f'], [4, '#e06a5c']] as const) { c.lineWidth = w_; c.strokeStyle = s; c.beginPath(); c.moveTo(x - 7, z - 7); c.lineTo(x + 7, z + 7); c.moveTo(x + 7, z - 7); c.lineTo(x - 7, z + 7); c.stroke(); }
    }
  }
  return e;
}
