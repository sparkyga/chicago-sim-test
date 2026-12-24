import type { Game } from '../../game/game';
import { el, press, show } from '../../ui/dom';
import './letter.css';
import { lines, PAGE } from './paper';
import { type C, dice, lay, write } from './pencil';

/** One side of a letter: a drawing in page units, and the words for whoever cannot see it. All of it takes a tenth of a second, on a phone more, so it comes in steps. */
export interface Side { draw: (c: C) => Iterable<void>; say: string; /** Shape of the page, height by width. */ tall?: number }
/** All steps at once. */
export const draw = (s: Side, c: C) => { for (const _ of s.draw(c)); };

/** The letter in front of the player's eyes: it unrolls, its pages turn, and it rolls up again. It lies in the interface and not in the world, so that it is
 *  sharp on every screen and big enough on a phone. */
export class Reader {
  readonly root = el('div', 'mail');
  private hold = el('div', 'mailhold');
  private slip = el('div', 'mailslip');
  private sides: Side[] = [];
  private made: (HTMLCanvasElement | null)[] = [];
  private w = 0;
  at = 0;
  /** A tap on the paper. */
  onTap: () => void = () => {};

  constructor(private g: Game) {
    this.root.hidden = true;
    this.root.setAttribute('role', 'document');
    this.root.append(this.hold, this.slip);
    this.slip.hidden = true;
    press(this.hold, () => this.onTap());
    g.hud.root.prepend(this.root); // behind questions and messages
    globalThis.addEventListener?.('resize', () => { if (this.on) { this.fit(); this.paint(); } });
  }
  get on() { return !this.root.hidden; }
  get last() { return this.at >= this.sides.length - 1; }

  /** Width of the page in pixels: as large as the screen lets it be, with room for the answers beside or below it. */
  private fit() {
    const W = innerWidth, H = innerHeight, k = this.sides[this.at]?.tall ?? PAGE.h / PAGE.w, up = H > W, small = H < 520;
    // Upright the answers stand below it, else to the right. On a phone held sideways one moves the page.
    const w = up ? Math.min(W - 12, (H * 0.985 - (this.asks ? 236 : 116)) / k) : small ? Math.min(W * 0.57, 470) : Math.min(W * 0.52, (H - 34) / k);
    this.w = Math.round(Math.max(240, w));
    this.root.style.setProperty('--w', `${this.w}px`); this.g.hud.root.style?.setProperty?.('--mail', `${this.w}px`); this.root.style.setProperty('--k', String(k));
    this.root.classList.toggle('up', up); this.root.classList.toggle('small', small && !up);
  }
  /** Leave room for answers. */
  asks = false;

  private get px() { return Math.min(1500, Math.round(this.w * Math.min(3, devicePixelRatio || 1))); }
  /** Pages drawn ahead for letter `id`, one step at a time, or the game would stand still in the moment the paper comes out. */
  private ahead: { id: number; made: HTMLCanvasElement[]; work: Iterator<void> | null; wait: number } | null = null;
  /** Letter `id` may be opened soon: the player stands beside it, or is already pulling the cork. Every frame. */
  prepare(id: number, what: () => [Side[], boolean], dt: number) {
    if (this.on) return;
    if (this.ahead?.id !== id) {
      [this.sides, this.asks] = what(); this.at = 0; this.fit();
      const l = this.sides, made: HTMLCanvasElement[] = [], px = this.px;
      this.ahead = { id, made, wait: 0, work: (function* () { for (const s of l) { const [e, c] = sheet(s, px); yield* s.draw(c); made.push(e); yield; } })() };
    }
    const a = this.ahead;
    if (!a.work || (a.wait -= dt) > 0) return;
    a.wait = 0.1;
    if (a.work.next().done) a.work = null;
  }
  /** Whoever stood there has gone. */
  forget() { this.ahead = null; }

  private paint() {
    const px = this.px;
    for (const i of [this.at, this.at + 1]) {
      const s = this.sides[i], old = this.made[i];
      if (!s || (old && Math.abs(old.width / px - 1) < 0.15)) continue;
      const [e, c] = sheet(s, px, old);
      draw(s, c);
      this.made[i] = e;
    }
  }
  /** The picture of the page that is open, for a page in somebody's hands. */
  get picture() { return this.made[this.at]; }

  open(sides: Side[], o: { dark?: boolean; asks?: boolean; /** Which letter, if it has been prepared. */ id?: number } = {}) {
    clearTimeout(this.timer); // the last one may still be rolling up
    const a = this.ahead; this.ahead = null;
    if (a?.work && a.id === o.id) while (!a.work.next().done);
    this.sides = sides; this.made = a?.id === o.id ? a!.made : []; this.at = 0; this.asks = !!o.asks;
    this.fit(); this.paint();
    this.root.classList.remove('shut'); this.root.classList.toggle('dark', !!o.dark);
    this.root.setAttribute('aria-label', sides.map((s) => s.say).join(' '));
    this.slip.hidden = true;
    this.put('unroll');
    document.body.classList.add('reading');
    show(this.root, true);
    this.root.scrollTop = 0;
  }
  private put(how: string) {
    const e = el('div', `mailsheet ${how}`, this.made[this.at], how === 'unroll' ? el('i', 'mailroll') : null);
    this.hold.replaceChildren(e);
  }
  /** To the next page: the one on top goes over, the other one is already there. */
  turn() {
    if (this.last) return;
    const old = this.hold.firstElementChild;
    this.at++;
    this.fit(); this.paint();
    this.put('under');
    if (old) { old.className = 'mailsheet over'; this.hold.append(old); setTimeout(() => old.remove(), 620); }
    this.root.scrollTop = 0;
  }
  /** The questions need room now, or no longer. */
  room(asks: boolean) { if (asks === this.asks) return; this.asks = asks; this.fit(); }

  /** What the player writes back, in their own hand, on a strip of paper. It takes `NOTE` seconds. */
  note(text: string) {
    const px = Math.min(3, devicePixelRatio || 1), w = Math.min(380, innerWidth - 40), L = text.length > 24 ? lines(text, 22) : [text], h = L.length > 1 ? 122 : 104, e = document.createElement('canvas'), r = dice(text.length * 7 + 3), c = e.getContext('2d')!;
    e.width = w * px; e.height = h * px; e.style.width = `${w}px`;
    c.scale(px, px);
    // Torn off something with squares on it.
    c.beginPath(); c.moveTo(3, 6); for (let x = 3; x < w - 4; x += 9) c.lineTo(x, 4 + r() * 3.2); c.lineTo(w - 4, 5); for (let y = 5; y < h - 6; y += 8) c.lineTo(w - 5 + r() * 2.6, y); for (let x = w - 5; x > 4; x -= 8) c.lineTo(x, h - 7 + r() * 4.5); c.closePath(); c.fillStyle = '#fbfaf5'; c.fill(); c.clip();
    c.strokeStyle = 'rgba(120,150,190,0.28)'; c.lineWidth = 0.8; for (let x = 8; x < w; x += 13) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 9; y < h; y += 13) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const size = Math.min(L.length > 1 ? 31 : 34, ((w - 50) / Math.max(8, ...L.map((l) => l.length))) * 1.78);
    lay(c, 'pencil', (q) => { q.fillStyle = '#23408c'; L.forEach((l, i) => write(q, l, 24, h * 0.5 + size * (0.42 + (i - (L.length - 1) / 2) * 1.42), { size, width: size * 0.075, r, wild: 0.32, slant: 0.10 })); }, { grain: 0.7 });
    this.slip.replaceChildren(e);
    this.slip.hidden = false;
    this.slip.className = 'mailslip in';
    return this.slip;
  }

  /** Rolled up and gone. */
  close(quick = false) {
    if (!this.on) return;
    document.body.classList.remove('reading');
    const done = () => { show(this.root, false); this.hold.replaceChildren(); this.slip.replaceChildren(); this.made = []; };
    clearTimeout(this.timer);
    if (quick) { done(); return; }
    this.root.classList.add('shut');
    this.timer = setTimeout(done, 420) as unknown as number;
  }
  private timer = 0;
}
/** An empty canvas for one side, in page units. */
const sheet = (s: Side, px: number, e: HTMLCanvasElement | null = null): [HTMLCanvasElement, C] => {
  e ??= document.createElement('canvas'); e.width = px; e.height = Math.round(px * (s.tall ?? PAGE.h / PAGE.w));
  const c = e.getContext('2d')!; c.scale(px / PAGE.w, px / PAGE.w);
  return [e, c];
};
/** Seconds the player needs to write a note. */
export const NOTE = 1.7;
