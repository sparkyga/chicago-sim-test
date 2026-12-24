import type * as THREE from 'three';
import type { Game } from '../../game/game';
import { el } from '../../ui/dom';
import { dice, write } from '../bottle/pencil';
import { FIELD, type Card } from './cards';
import './card.css';

const { min, max, exp, abs, PI, tan, sin, cos, round } = Math;
export const PICTURE = { w: 768, h: 512 };
export const pictureOf = (id: string) => `${import.meta.env.BASE_URL}cards/${id}.jpg`;

/** The back: a stamp, a postmark, a line in ink, and an address that somebody at the post office has crossed out. */
export function back(c: CanvasRenderingContext2D, w: number, h: number, card: Card) {
  const k = w / 808; c.save(); c.scale(k, k); const W = 808, H = h / k, r = dice(card.id.length * 31 + card.id.charCodeAt(0)), ink = '#2c2a3c';
  c.fillStyle = '#e9dcbd'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '120,88,48' : '255,250,232'},${0.03 + r() * 0.05})`; c.beginPath(); c.ellipse(r() * W, r() * H, 1 + r() * 9, 1 + r() * 6, r() * 3, 0, 7); c.fill(); }
  { const q = c.createLinearGradient(0, 0, W, H); q.addColorStop(0, 'rgba(110,70,30,.20)'); q.addColorStop(0.22, 'rgba(110,70,30,0)'); q.addColorStop(0.8, 'rgba(110,70,30,0)'); q.addColorStop(1, 'rgba(110,70,30,.26)'); c.fillStyle = q; c.fillRect(0, 0, W, H); }
  c.fillStyle = '#7b5a3a'; c.textAlign = 'center'; c.font = `600 30px Georgia, serif`; c.fillText('POST CARD', W / 2 - 40, 52); c.font = 'italic 13px Georgia, serif'; c.fillText('Correspondence', W * 0.25, 84); c.fillText('Address only', W * 0.68, 84); c.fillRect(W * 0.485, 74, 1.5, H - 120);
  // The stamp and its postmark.
  c.save(); c.translate(W - 92, 84); c.rotate(0.04); c.fillStyle = '#f0e7d0'; c.fillRect(-38, -46, 76, 92); c.fillStyle = '#3f6b4d'; c.fillRect(-33, -41, 66, 82); c.fillStyle = '#e9e2c6'; c.beginPath(); c.ellipse(0, -5, 22, 27, 0, 0, 7); c.fill(); c.fillStyle = '#3f6b4d'; c.beginPath(); c.ellipse(1, -10, 9, 12, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 18, 17, 11, 0, PI, 0); c.fill(); c.fillStyle = '#e9e2c6'; c.font = '700 11px Georgia, serif'; c.fillText('ONE CENT', 0, 37); c.restore();
  c.strokeStyle = 'rgba(38,34,40,.72)'; c.lineWidth = 2; c.save(); c.translate(W - 170, 92); c.rotate(-0.16); for (const q of [38, 26]) { c.beginPath(); c.arc(0, 0, q, 0, 7); c.stroke(); } c.fillStyle = 'rgba(38,34,40,.78)'; c.font = '700 11px Georgia, serif'; c.fillText('AUG 31', 0, -3); c.fillText('1909', 0, 11); for (let i = 0; i < 5; i++) { c.beginPath(); for (let x = 40; x <= 150; x += 6) c.lineTo(x, -24 + i * 12 + 3 * sin(x * 0.09)); c.stroke(); } c.restore();
  // What was written.
  c.fillStyle = ink; const hand = { size: 27, width: 2.1, r, wild: 0.22, slant: 0.24 }; let y = 150;
  for (const l of card.text) { for (const q of wrap(l, 21)) { write(c, q, 30, y, hand, 0.92); y += 46; } y += 6; }
  c.fillStyle = 'rgba(90,60,40,.35)'; for (let i = 0; i < 3; i++) c.fillRect(W * 0.515, 226 + i * 56, W * 0.44, 1.2);
  c.fillStyle = ink; card.to.forEach((l, i) => { write(c, l, W * 0.53, 220 + i * 56, { ...hand, size: 26 }, min(1, 0.92 * 17 / max(17, l.length))); });
  // Then came the first of September.
  c.save(); c.strokeStyle = 'rgba(120,28,30,.86)'; c.lineCap = 'round'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(W * 0.52, 268); c.bezierCurveTo(W * 0.63, 252, W * 0.76, 282, W * 0.93, 258); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(W * 0.53, 279); c.bezierCurveTo(W * 0.7, 262, W * 0.8, 285, W * 0.9, 270); c.stroke(); c.restore();
  for (let i = 0; i < 5; i++) { const x = [150, 330, 585, 700, 250][i] + r() * 20, q = [430, 470, 408, 470, 505][i], a = [-0.12, 0.09, -0.07, 0.16, 0.02][i]; c.save(); c.translate(x, q); c.rotate(a); c.globalAlpha = [0.85, 0.6, 0.9, 0.5, 0.75][i]; c.strokeStyle = c.fillStyle = i % 2 ? '#8a2a2e' : '#4a3a7a'; c.lineWidth = 2.4; c.strokeRect(-104, -19, 208, 34); c.font = '700 17px Georgia, serif'; c.fillText('RETURN TO SENDER', 0, 5); c.restore(); }
  c.restore();
}
const wrap = (s: string, n: number) => { const out: string[] = []; let l = ''; for (const w of s.split(' ')) { if (l && (l + ' ' + w).length > n) { out.push(l); l = w; } else l = l ? `${l} ${w}` : w; } if (l) out.push(l); return out; };

/** Where the picture of the card has to be on the screen, so that it shows the world where it is: middle, and pixels for each of its own. */
export function register(cam: THREE.PerspectiveCamera, W: number, H: number) { const f = H / 2 / tan((cam.fov * PI) / 360); return { x: W / 2, y: H / 2 + FIELD.low * f, k: (2 * FIELD.w * f) / PICTURE.w }; }

export type Held = 'look' | 'up' | 'low' | 'gone';
/** A card in front of the player's eyes. */
export class CardView {
  readonly root = el('div', 'pcard'); private leaf = el('div', 'pleaf'); private front = el('div', 'side front'); private img = el('img'); private rim = el('div', 'rim'); private glow = el('div', 'glow'); private snap = el('div', 'snap'); private note = el('canvas', 'pencil');
  held: Held = 'look'; turned = false;
  private was = { x: 0, y: 0, k: 0.3, r: 0.06 }; private now = { x: 0, y: 0, k: 0.3, r: 0.06 }; private b = 0; private flip = 0; private t = 0; private flash = 0; private said = '';
  /** How opaque it is, and how much of the rim one sees: fading as it comes to fit, so that the houses run on from the card into the street. */
  solid = 1; edge = 1; warmth = 0;
  constructor(private g: Game, readonly card: Card) {
    this.img.src = pictureOf(card.id); this.img.alt = card.title; this.img.decoding = 'async'; const b = el('b'); b.textContent = card.print; this.rim.append(b);
    this.note.width = 1616; this.note.height = 68;
    this.front.append(this.img, this.rim, this.note, this.glow, this.snap);
    const B = el('div', 'side back'), c = el('canvas'); c.width = 1212; c.height = 867; const q = c.getContext('2d'); if (q) back(q, 1212, 867, card); B.append(c);
    this.leaf.append(this.front, B); this.root.append(this.leaf);
    const { innerWidth: W, innerHeight: H } = window; Object.assign(this.now, { x: W / 2, y: H * 1.5, k: 0.4, r: 0.12 }); this.was = { ...this.now };
    (document.querySelector('#app') ?? document.body).append(this.root);
  }
  hold(h: Held) { if (h === this.held) return; this.held = h; this.was = { ...this.now }; this.b = 0; }
  /** In its place, to the pixel. */
  get settled() { return this.held === 'up' && this.b >= 1; }
  /** A line in pencil on the rim, for whoever has been looking for the spot for a while. */
  write(s: string) {
    if (s === this.said) return; this.said = s; const c = this.note.getContext('2d'); this.note.style.opacity = s ? '0.8' : '0'; if (!c || !s) return;
    c.clearRect(0, 0, 1616, 68); c.fillStyle = '#4d4a48'; const h = { size: 36, width: 3.2, r: dice(s.length), wild: 0.3, slant: 0.16 }; write(c, s, 46, 48, h, 0.95);
    (this.rim.firstChild as HTMLElement).style.opacity = '0';
  }
  shutter() { this.flash = 1; }
  update(dt: number) {
    const cam = this.g.stage.camera, W = innerWidth, H = innerHeight, S = register(cam, W, H); this.t += dt;
    const to = this.held === 'up' ? { ...S, r: 0 } : this.held === 'look' ? { x: W / 2, y: H * 0.46 + 3 * sin(this.t * 0.9), k: min((W * 0.86) / 808, (H * 0.74) / 578), r: -0.018 + 0.006 * sin(this.t * 0.7) } : { x: W / 2, y: H * (this.held === 'gone' ? 1.7 : 1.02), k: min(0.34 * W, 0.5 * H, 330) / 768, r: 0.05 };
    this.b = min(1, this.b + dt / (this.held === 'up' ? 0.5 : 0.42)); const e = this.b * this.b * (3 - 2 * this.b), n = this.now, w = this.was;
    n.x = w.x + (to.x - w.x) * e; n.y = w.y + (to.y - w.y) * e; n.k = w.k + (to.k - w.k) * e; n.r = w.r + (to.r - w.r) * e;
    const f = this.turned && this.held !== 'up' ? 1 : 0; this.flip += (f - this.flip) * (1 - exp(-11 * dt)); if (abs(f - this.flip) < 0.002) this.flip = f;
    this.flash = max(0, this.flash - dt * 2.4);
    const s = this.root.style; s.transform = `translate(${n.x.toFixed(2)}px, ${n.y.toFixed(2)}px) rotate(${n.r.toFixed(4)}rad) scale(${n.k.toFixed(5)})`; s.opacity = this.solid.toFixed(3); s.visibility = this.held === 'gone' && this.b >= 1 || this.solid < 0.004 ? 'hidden' : '';
    this.leaf.style.transform = `rotateY(${(this.flip * 180).toFixed(1)}deg) scale(${(1 - 0.05 * sin(this.flip * PI)).toFixed(3)})`;
    this.rim.style.opacity = this.edge.toFixed(3); this.front.style.background = this.edge < 0.98 ? 'none' : ''; this.front.style.boxShadow = this.edge < 0.6 ? 'none' : ''; this.glow.style.inset = '20px 20px 46px'; this.glow.style.opacity = this.warmth.toFixed(3); this.snap.style.inset = '20px 20px 46px'; this.snap.style.opacity = this.flash.toFixed(3);
  }
  dispose() { this.root.remove(); }
}

/** The picture on the screen as it is at this moment, laid over the game: so that the world can change behind it. */
export class Still {
  readonly e: HTMLCanvasElement; private c: CanvasRenderingContext2D | null;
  /** How the edge of the hole wanders: waves round it, how high and where each begins. */
  private waves: [n: number, high: number, at: number][] = [];
  constructor(g: Game) {
    const R = g.stage.renderer, o = R?.domElement; this.e = el('canvas', 'pstill');
    const k = o?.width ? min(1, 1600 / max(o.width, o.height)) : 1; this.e.width = max(2, round((o?.width || innerWidth) * k)); this.e.height = max(2, round((o?.height || innerHeight) * k)); this.c = this.e.getContext('2d');
    try { g.stage.render(0, 2); this.c?.drawImage(o, 0, 0, this.e.width, this.e.height); } catch { /* no picture: then the change is a cut */ }
    const r = dice(77); this.waves = [[2, 0.050], [3, 0.055], [5, 0.040], [8, 0.030], [13, 0.020], [21, 0.012], [34, 0.007], [55, 0.004]].map(([n, h]) => [n, h * (0.7 + 0.6 * r()), r() * 2 * PI]);
    (document.querySelector('#app') ?? document.body).append(this.e);
  }
  /** A hole with an edge like spilled tea, around a point of the screen in shares of its size. `r` in shares of its height. */
  hole(x: number, y: number, r: number) {
    const { c, e } = this; if (!c || r <= 0) return; const X = x * e.width, Y = y * e.height, R = r * e.height;
    // It runs on unevenly, a little faster here and there, and always outward.
    const edge = (k: number) => { c.beginPath(); for (let i = 0; i <= 240; i++) { const a = (i / 240) * 2 * PI; let q = 1; for (const [n, h, at] of this.waves) q += h * sin(n * a + at + 0.5 * r * (n % 3 - 1)); c.lineTo(X + cos(a) * R * q * k, Y + sin(a) * R * q * k); } c.closePath(); };
    // Tea is darkest where it stopped.
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(112,72,38,.10)'; for (const k of [1.05, 1.028, 1.012]) { edge(k); c.fill(); }
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.45)'; for (const k of [1, 0.988, 0.976, 0.964]) { edge(k); c.fill(); } c.fillStyle = '#000'; edge(0.95); c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  /** It shrinks to a card and sinks out of sight. `k` 0 to 1. */
  shrink(k: number) {
    const e = k * k * (3 - 2 * k), W = innerWidth, H = innerHeight, s = 1 - e * (1 - min(0.42, 300 / W + 0.12)), fall = max(0, (k - 0.72) / 0.28) ** 2;
    this.e.classList.toggle('small', k > 0.02); this.e.style.transform = `translate(0, ${(H * (0.10 * e + 0.95 * fall)).toFixed(1)}px) rotate(${(-0.06 * e - 0.1 * fall).toFixed(4)}rad) scale(${s.toFixed(4)})`;
    // The sides of a wide screen fold in, so that what is left has the shape of a card.
    const want = min(W, H * 1.5), wide = 1 - (1 - want / W) * e, high = 1 - (1 - min(1, W / 1.5 / H)) * e; this.e.style.clipPath = e > 0.02 ? `inset(${((1 - high) * 50 - 3).toFixed(2)}% ${((1 - wide) * 50 - 2).toFixed(2)}%)` : '';
  }
  dispose() { this.e.remove(); }
}
