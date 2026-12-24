import { front, label, type Place } from './kit';

/** Painted ground floor over the generic shops, a hand's breadth in front of the wall. */
export function ground(p: Place, z: number, w: number, h: number, bays: string, o: Parameters<typeof front>[1] & { solid?: number; code?: number } = {}) {
  p.draw.box(0.05, h / 2 - 0.2, z, 0.1, h + 0.4, w, o.solid ?? 0xb9ae99, o.code ?? 0, 'kb');
  p.board(w, h, front(bays, o), 0.115, h / 2, z, { px: Math.min(72, 1000 / w) });
}
/** Name board on the wall, standing a little proud of it. With `back` it hangs free, from there to `out`. */
export function fascia(p: Place, t: string, z: number, y: number, w: number, h: number, fg: string, bg: string, o: Parameters<typeof label>[3] & { solid?: number; out?: number; back?: number; a?: number; px?: number } = {}) {
  const x = o.out ?? 0.12, b = o.back ?? 0;
  p.draw.box((x + b) / 2, y, z, x - b, h + 0.08, w + 0.08, o.solid ?? parseInt(bg.slice(1, 7), 16), 0, b ? '' : 'k');
  p.board(w, h, label(t, fg, bg, o), x + 0.015, y, z, { px: o.px ?? Math.min(96, 1000 / w) });
}
