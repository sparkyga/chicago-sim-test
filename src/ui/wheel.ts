import type { Emote } from '../game/emotes';
import { el, show, text } from './dom';

const NS = 'http://www.w3.org/2000/svg';

/** Ring of gestures. Push the mouse, stick or a finger toward one. */
export class Wheel {
  readonly root = el('div', 'wheel');
  private ring = el('div', 'ring');
  private mid = el('div', 'hub');
  private items: HTMLButtonElement[] = [];
  private px = 0; private py = 0;
  on = false;
  picked = -1;
  /** Runs when one is chosen by click or tap. */
  onPick: (i: number) => void = () => {};

  constructor(private list: Emote[]) {
    list.forEach((e, i) => {
      const b = el('button'), s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'), a = (i / list.length) * Math.PI * 2;
      b.type = 'button';
      s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', e.icon); s.append(p);
      b.append(s);
      b.setAttribute('aria-label', e.name);
      b.style.setProperty('--x', Math.sin(a).toFixed(4)); b.style.setProperty('--y', (-Math.cos(a)).toFixed(4));
      b.addEventListener('pointerenter', () => { if (this.on) this.pick(i); });
      b.addEventListener('click', () => this.onPick(i));
      this.items.push(b);
    });
    this.ring.append(...this.items, this.mid);
    this.root.append(this.ring);
    this.root.hidden = true;
  }

  private names: string[] = [];
  open(locked: (i: number) => string | null) {
    this.on = true; this.px = this.py = 0;
    this.names = this.list.map((e, i) => { const l = locked(i); this.items[i].classList.toggle('locked', !!l); return l ? `Locked: ${l}` : e.name; });
    this.pick(-1);
    show(this.root, true);
  }
  close() { this.on = false; show(this.root, false); }

  /** Feed mouse movement or stick tilt. */
  steer(dx: number, dy: number) {
    this.px += dx; this.py += dy;
    const l = Math.hypot(this.px, this.py);
    if (l > 90) { this.px *= 90 / l; this.py *= 90 / l; }
    if (l < 26) return;
    const n = this.list.length;
    this.pick(Math.round((Math.atan2(this.px, -this.py) / (Math.PI * 2)) * n + n) % n);
  }

  private pick(i: number) {
    this.picked = i;
    this.items.forEach((b, k) => b.classList.toggle('on', k === i));
    text(this.mid, i < 0 ? 'Gestures' : this.names[i]);
  }
}
