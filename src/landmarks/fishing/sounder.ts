import { el, show } from '../../ui/dom';
import type { Hole } from './hole';

/** The round window of the sounder: ice on top, the bottom a thick red band, the jig a thin green line, fish orange bands. A big one is wide, a keen one goes red. */
const SIZE = 200;
export class Sounder {
  readonly root = el('div', 'sounder');
  private c = el('canvas'); private x: CanvasRenderingContext2D | null;
  private t = 0; private wait = 0;

  constructor(host: HTMLElement) {
    this.c.width = this.c.height = SIZE * 2;
    this.x = this.c.getContext('2d');
    this.root.setAttribute('aria-hidden', 'true');
    this.root.append(this.c);
    show(this.root, false);
    host.append(this.root);
  }
  open() { show(this.root, true); this.wait = 0; }
  close() { show(this.root, false); }

  /** `line` is the depth of what hangs on the line, `fish` how long it is when there is one. */
  draw(dt: number, h: Hole, line: number, fish: number) {
    this.t += dt;
    if ((this.wait -= dt) > 0 || !this.x) return;
    this.wait = 0.04;
    const c = this.x, R = SIZE, t = this.t, top = R * 0.36, low = R * 1.74, at = (d: number) => top + (low - top) * Math.min(1, d / h.deep);
    c.save(); c.clearRect(0, 0, 2 * R, 2 * R);
    c.beginPath(); c.arc(R, R, R - 7, 0, 7); c.clip();
    c.fillStyle = '#0b1418'; c.fillRect(0, 0, 2 * R, 2 * R);
    c.strokeStyle = '#ffffff16'; c.lineWidth = 2; for (let d = 1; d < h.deep; d++) { c.beginPath(); c.moveTo(0, at(d)); c.lineTo(2 * R, at(d)); c.stroke(); }
    // Ice, and the bottom: hard and red, then softer.
    c.fillStyle = '#cfe3ea'; c.fillRect(0, 0, 2 * R, top - 16); c.fillStyle = '#8fb3c4'; c.fillRect(0, top - 16, 2 * R, 9);
    const g = c.createLinearGradient(0, at(h.deep) - 4, 0, 2 * R); g.addColorStop(0, '#ff3b30'); g.addColorStop(0.35, '#e0301f'); g.addColorStop(0.6, '#d98a1f'); g.addColorStop(1, '#3d6b2d');
    c.fillStyle = g; c.fillRect(0, at(h.deep) - 4 + 1.5 * Math.sin(t * 9), 2 * R, R);
    // Fish: as wide as they are long, and they tremble a little.
    const band = (d: number, len: number, m: number, a: number) => {
      const y = at(d) + 1.6 * Math.sin(t * 7 + d * 9), H = 8 + Math.min(30, len * 1.05), w = R * (0.62 + 0.38 * Math.min(1, len / 22)), q = c.createLinearGradient(0, y - H / 2, 0, y + H / 2), mix = `${255},${Math.round(176 - 132 * m)},${Math.round(64 - 24 * m)}`;
      q.addColorStop(0, `rgba(${mix},0)`); q.addColorStop(0.28, `rgba(${mix},${a})`); q.addColorStop(0.72, `rgba(${mix},${a})`); q.addColorStop(1, `rgba(${mix},0)`);
      c.fillStyle = q; c.fillRect(R - w, y - H / 2, 2 * w, H);
    };
    for (const k of h.marks) band(k.d, k.what.len, Math.min(1, k.m), Math.min(1, k.t / 1.5) * (0.62 + 0.38 * k.m));
    if (fish) band(line, fish, 1, 1);
    // The jig, last, so that it is always seen.
    const y = at(line); c.fillStyle = '#6dff7a55'; c.fillRect(0, y - 6, 2 * R, 12); c.fillStyle = '#8dff96'; c.fillRect(0, y - 2.2, 2 * R, 4.4);
    // Glass.
    const s = c.createRadialGradient(R * 0.7, R * 0.5, 10, R, R, R); s.addColorStop(0, '#ffffff1c'); s.addColorStop(0.5, '#ffffff05'); s.addColorStop(1, '#00000066'); c.fillStyle = s; c.fillRect(0, 0, 2 * R, 2 * R);
    c.restore();
    c.strokeStyle = '#2f3b43'; c.lineWidth = 13; c.beginPath(); c.arc(R, R, R - 7, 0, 7); c.stroke(); c.strokeStyle = '#5b6a74'; c.lineWidth = 2.5; c.beginPath(); c.arc(R, R, R - 13, 0, 7); c.stroke();
  }
}
