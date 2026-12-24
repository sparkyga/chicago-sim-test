import { el, show } from '../../ui/dom';
import './sight.css';
import { ART, PATTERNS } from './bagart';
import { clamp, min, PI, sin } from './kit';
import { BOARD, type Bag, type Shot } from './toss';

/** The part of the lane in the picture: metres in front of the board and behind it, and to each side of its middle. */
const FRONT = 0.27, BEHIND = 0.51, WIDE = 0.535, TALL = FRONT + BOARD.len + BEHIND;
const GROUND = { grass: ['#4d7f3c', '#45743a'], sand: ['#dcc692', '#d2ba84'], stone: ['#a9a297', '#9d968b'] } as const;
const NAMES: Record<Shot, string> = { slide: 'Slide', air: 'Airmail' };

/** The far board from straight above, at the edge of the screen: where the bags lie, where the ring is, and where this shot goes in. The board itself is
 *  eight metres away and forty pixels wide. */
export class Sight {
  readonly root = el('div', 'sight');
  private canvas = el('canvas'); private c = this.canvas.getContext('2d')!;
  private back = el('canvas'); private bags: HTMLCanvasElement[] = [];
  private names = { air: el('span', '', NAMES.air), slide: el('span', '', NAMES.slide) };
  private W = 0; private H = 0; private px = 1; private look = '';
  /** Metres to pixels. */
  private S = 1;

  constructor(host: HTMLElement) {
    this.root.setAttribute('aria-hidden', 'true');
    this.root.append(this.canvas, el('div', 'shots', this.names.air, this.names.slide));
    this.root.hidden = true;
    host.append(this.root);
  }
  open() { show(this.root, true); this.look = ''; }
  close() { show(this.root, false); }

  /** Board and ground, drawn once for a size, a lane and a kind of ground. */
  private prepare(lane: string, ground: keyof typeof GROUND, snow: number) {
    const w = this.canvas.clientWidth || 170, h = this.canvas.clientHeight || 310, px = min(2, devicePixelRatio || 1), look = `${lane}${w}x${h}@${px}${snow > 0.35 ? 's' : ''}`;
    if (look === this.look) return;
    this.look = look; this.px = px; this.W = w; this.H = h; this.S = min(h / TALL, w / (2 * WIDE));
    for (const e of [this.canvas, this.back]) { e.width = Math.round(w * px); e.height = Math.round(h * px); }
    const c = this.back.getContext('2d')!, S = this.S, [a, b] = snow > 0.35 ? ['#dfe6ec', '#d2dbe3'] : GROUND[ground];
    c.setTransform(px, 0, 0, px, 0, 0);
    c.fillStyle = a; c.fillRect(0, 0, w, h);
    c.fillStyle = b; for (let i = 0; i < 6; i++) if (i % 2) c.fillRect(0, (h * i) / 6, w, h / 6);
    const x = this.x(-BOARD.half), y = this.y(BOARD.len), bw = 2 * BOARD.half * S, bh = BOARD.len * S;
    c.fillStyle = '#0005'; c.fillRect(x - 2, y - 3, bw + 6, bh + 8);
    c.save(); c.translate(x, y); ART[lane](c, bw, bh); c.restore();
    // The hole, with its edge in the light.
    const hy = this.y(BOARD.hole), r = BOARD.hr * S;
    c.fillStyle = '#15100c'; c.beginPath(); c.arc(w / 2, hy, r, 0, 7); c.fill();
    c.strokeStyle = '#fff8'; c.lineWidth = 1.4; c.beginPath(); c.arc(w / 2, hy, r + 0.7, 0.35, PI - 0.35); c.stroke();
    this.bags = PATTERNS.map((p) => { const e = el('canvas'), s = Math.round(0.154 * S * px * 1.5); e.width = e.height = s; p.draw(e.getContext('2d')!, s, s); return e; });
  }
  private x(w: number) { return this.W / 2 + w * this.S; }
  private y(u: number) { return this.H - (u + FRONT) * this.S; }

  /** One frame. `ring` is where the bag would come down if the hand let go now; before that it waits at the lower edge. */
  draw(lane: string, ground: keyof typeof GROUND, snow: number, o: { bags: readonly Bag[]; look: (b: Bag) => number; ring: { u: number; w: number; on: boolean; good: boolean } | null; gold: readonly (readonly [number, number, number])[]; shot: Shot; pulse: number }) {
    this.prepare(lane, ground, snow);
    const { c, S, px, W, H } = this;
    c.setTransform(px, 0, 0, px, 0, 0);
    c.drawImage(this.back, 0, 0, W, H);
    for (const s of ['air', 'slide'] as const) this.names[s].classList.toggle('on', s === o.shot);
    // Where this shot goes in on an empty board.
    if (o.ring && o.gold.length) {
      const G = o.gold; c.beginPath();
      for (const [w, a] of G) c.lineTo(this.x(w), this.y(a)); for (let i = G.length - 1; i >= 0; i--) c.lineTo(this.x(G[i][0]), this.y(G[i][2]));
      c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#17252f8c'; c.lineWidth = 4; c.stroke(); c.fillStyle = o.ring.good ? '#ffae1fee' : '#ffb42fb0'; c.fill(); c.strokeStyle = '#ffc64d'; c.lineWidth = 1.6; c.stroke();
    }
    for (const b of o.bags) {
      if (b.at === 'hand') continue;
      const s = 0.154 * S, img = this.bags[o.look(b)];
      if (b.at === 'in') { // out of sight: a small one beside the hole for each
        const q = s * 0.62, x = b.mine ? W - q - 5 : 5, y = this.y(BOARD.len) + 2 + (b.mine ? o.bags.slice(0, o.bags.indexOf(b)).filter((e) => e.at === 'in' && e.mine).length : o.bags.slice(0, o.bags.indexOf(b)).filter((e) => e.at === 'in' && !e.mine).length) * (q + 4);
        c.drawImage(img, x, y, q, q); c.strokeStyle = b.mine ? '#fff' : '#17252f'; c.lineWidth = 1.5; c.strokeRect(x, y, q, q); continue;
      }
      const X = this.x(b.w), Y = this.y(b.u), high = b.at === 'air' ? clamp((b.y - 0.15) / 2.2) : 0, k = 1 + 0.75 * high;
      if (Y > H + s * 2 || Y < -s * 2) continue;
      if (high > 0.02) { c.fillStyle = `rgba(0,0,0,${0.3 * (1 - high)})`; c.beginPath(); c.arc(X + 3 + high * 9, Y + 4 + high * 12, s * 0.55, 0, 7); c.fill(); }
      c.save(); c.translate(X, Y); c.rotate(b.a); if (b.drop > 0.01) c.scale(1 - b.drop * 2, 1 - b.drop * 2);
      const q = s * k; c.shadowColor = '#0008'; c.shadowBlur = 3 * px; c.drawImage(img, -q / 2, -q / 2, q, q); c.shadowBlur = 0;
      c.strokeStyle = b.mine ? '#fff' : '#17252f'; c.lineWidth = 1.6; c.strokeRect(-q / 2, -q / 2, q, q); c.restore();
    }
    if (o.ring) {
      const { on, good } = o.ring, X = this.x(o.ring.w), Y = this.y(on ? o.ring.u : -FRONT + 0.1), r = 0.078 * S * (on ? 1 : 1 + 0.06 * sin(o.pulse * 3.2));
      // A thin line shows the direction before there is a ring to look at.
      c.strokeStyle = on ? '#fff3' : '#fff7'; c.lineWidth = 1.5; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(X, on ? Y - r : Y - r - 2); c.lineTo(X, this.y(BOARD.len)); c.stroke(); c.setLineDash([]);
      for (const [col, lw] of [['#17252fcc', 5.6], [good ? '#ffb93a' : '#fff', 3.1]] as const) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(X, Y, r, 0, 7); c.stroke(); }
      if (on) { c.fillStyle = good ? '#ffb93a' : '#fff'; c.beginPath(); c.arc(X, Y, 1.8, 0, 7); c.fill(); }
    }
  }
}
