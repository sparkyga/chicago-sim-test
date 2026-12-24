import { el } from './dom';
import { DISPLAY, PAPER } from './map';

/** Something to look out for: its direction (0 is north, positive to the right), and how it is drawn. */
export interface Bearing { a: number; color: string; kind: 'pin' | 'dot' | 'sun' | 'moon' }

const NAMES: [string, number][] = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]], HIGH = 38;
const turn = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/** A strip that shows which way one looks, with the lake, the sun or the moon, the waypoint and saved pins on it. */
export class Compass {
  readonly el = el('div', 'strip');
  private cv = document.createElement('canvas');
  private c = this.cv.getContext('2d')!;
  private last = '';
  constructor() { this.cv.setAttribute('aria-hidden', 'true'); this.el.append(this.cv); this.el.setAttribute('role', 'img'); }

  /** `yaw` as the player has it: 0 looks north, positive turns left. `lake`: the water lies in the east; on the lake it is the city in the west.
   *  `WIDE`: how wide it is on the screen. A narrow one shows less of the round. */
  update(yaw: number, marks: readonly Bearing[], lake: boolean, scale = 1, WIDE = 300) {
    const SPAN = 90 + WIDE / 5, head = turn((-yaw * 180) / Math.PI), k = Math.min(3, (devicePixelRatio || 1) * scale), key = `${head.toFixed(1)} ${lake} ${k} ${WIDE} ${marks.map((m) => m.kind + m.color + ((m.a * 180) / Math.PI).toFixed(0)).join()}`;
    if (key === this.last) return;
    this.last = key;
    this.el.setAttribute('aria-label', `Looking ${NAMES[Math.round(((head + 360) % 360) / 45) % 8][0]}`);
    const c = this.c, W = Math.round(WIDE * k), H = Math.round(HIGH * k);
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, WIDE, HIGH);
    const X = (deg: number) => WIDE / 2 + (turn(deg - head) / SPAN) * WIDE, fade = (x: number) => Math.max(0, Math.min(1, (WIDE / 2 - 8 - Math.abs(x - WIDE / 2)) / 26));
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineCap = 'round';
    c.shadowColor = '#17252fd0'; c.shadowBlur = 3 * k; // it may stand on snow, with hardly a box behind it
    for (let d = 0; d < 360; d += 15) {
      const x = X(d), a = fade(x), n = NAMES.find(([, e]) => e === d);
      if (a <= 0) continue;
      c.globalAlpha = a;
      if (n) {
        const main = d % 90 === 0;
        c.font = `800 ${main ? 21 : 14}px ${DISPLAY}`; c.fillStyle = d === 90 && lake ? '#8fd3f7' : PAPER; c.fillText(n[0], x, main ? 13 : 14);
        if ((d === 90 && lake) || (d === 270 && !lake)) { c.font = `700 9.5px Overpass, sans-serif`; c.fillText(lake ? 'LAKE' : 'SHORE', x, 28.5); }
      } else { c.globalAlpha = a * 0.55; c.strokeStyle = PAPER; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, 10); c.lineTo(x, 16); c.stroke(); }
    }
    c.shadowBlur = 0;
    for (const m of marks) {
      // What lies behind waits at the edge on the shorter side.
      const off = Math.max(-SPAN / 2 + 4, Math.min(SPAN / 2 - 4, turn((m.a * 180) / Math.PI - head))), x = WIDE / 2 + (off / SPAN) * WIDE, edge = Math.abs(off) >= SPAN / 2 - 4;
      if (edge && m.kind !== 'pin') continue;
      c.globalAlpha = edge ? 0.8 : Math.max(0.35, fade(x));
      if (m.kind === 'sun') { c.fillStyle = '#ffd166'; c.beginPath(); c.arc(x, 29, 4, 0, 7); c.fill(); c.strokeStyle = '#ffd166'; c.lineWidth = 1.4; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * 5.6, 29 + Math.sin(a) * 5.6); c.lineTo(x + Math.cos(a) * 7.4, 29 + Math.sin(a) * 7.4); c.stroke(); } }
      else if (m.kind === 'moon') { c.fillStyle = PAPER; c.beginPath(); c.arc(x, 29, 4.6, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x + 2.6, 27.6, 4, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; }
      else { const r = m.kind === 'pin' ? 5 : 3.6; c.fillStyle = m.color; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); if (m.kind === 'pin') { c.moveTo(x, 36); c.lineTo(x - r, 27.6); c.arc(x, 26.6, r, Math.PI * 0.94, Math.PI * 0.06); c.closePath(); } else c.arc(x, 29, r, 0, 7); c.stroke(); c.fill(); }
    }
    c.globalAlpha = 1;
    // The way one looks.
    c.fillStyle = PAPER; c.beginPath(); c.moveTo(WIDE / 2 - 5, 0); c.lineTo(WIDE / 2 + 5, 0); c.lineTo(WIDE / 2, 5.5); c.closePath(); c.fill();
  }
}
