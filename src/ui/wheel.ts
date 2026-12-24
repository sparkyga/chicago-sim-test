import type { Emote } from '../game/emotes';
import { el, glyph, press, show, text } from './dom';

/** A gesture on the wheel: its place in the whole list, and what keeps it from being used, or null. */
export interface Choice { i: number; e: Emote; locked: string | null }

/** As many as there are digits. */
const PAGE = 10;
const SECRET = 'M9 9.2a3 3 0 1 1 4.4 2.7c-1 .5-1.4 1.1-1.4 2.2M12 17.8v.01', LEFT = 'M14.5 5.5 8 12l6.5 6.5', RIGHT = 'M9.5 5.5 16 12l-6.5 6.5';

/** Ring of gestures, ten to a page. Push the mouse, stick or a finger toward one. */
export class Wheel {
  readonly root = el('div', 'wheel');
  private ring = el('div', 'ring');
  private mid = el('div', 'hub');
  /** One dot for every page, and the key that turns it. */
  private leaves = el('div', 'leaves');
  private slots: HTMLButtonElement[] = [];
  private turns: HTMLButtonElement[] = [];
  private list: Choice[] = [];
  private key = '';
  private px = 0; private py = 0;
  private rolled = 0; private rolledAt = 0;
  on = false;
  /** The page one sees. It is still that one when the wheel is opened again. */
  page = 0;
  /** Place in the whole list of gestures, or -1. */
  picked = -1;
  /** Runs when one is chosen by click or tap. */
  onPick: (i: number) => void = () => {};

  constructor() {
    for (let k = 0; k < PAGE; k++) {
      const b = el('button'), a = (k / PAGE) * Math.PI * 2;
      b.type = 'button';
      b.style.setProperty('--x', Math.sin(a).toFixed(4)); b.style.setProperty('--y', (-Math.cos(a)).toFixed(4));
      b.addEventListener('pointerenter', () => { if (this.on) this.pick(k); });
      press(b, () => { const i = this.at(k); if (i >= 0) this.onPick(i); });
      this.slots.push(b);
    }
    for (const [d, icon, name] of [[-1, LEFT, 'Page back'], [1, RIGHT, 'Next page']] as const) { const b = el('button', `turn ${d < 0 ? 'back' : 'on'}ward`, glyph(icon)); b.type = 'button'; b.setAttribute('aria-label', name); press(b, () => this.turn(d)); this.turns.push(b); }
    this.ring.append(...this.slots, this.mid, this.leaves, ...this.turns);
    this.root.append(this.ring);
    // A press beside the ring closes it, but not the one that opened it.
    this.root.addEventListener('pointerdown', (e) => { if (e.target === this.root) this.close(); });
    this.root.addEventListener('wheel', (e) => this.roll(e.deltaY), { passive: true }); // while the mouse is not captured
    this.root.hidden = true;
  }

  get pages() { return Math.max(1, Math.ceil(this.list.length / PAGE)); }

  /** `key` is what turns the page, or nothing on a phone, which has arrows. */
  open(list: Choice[], key = 'Tab') {
    this.on = true; this.px = this.py = this.rolled = 0;
    this.list = list; this.key = key;
    this.page = Math.min(this.page, this.pages - 1);
    this.fill();
    show(this.root, true);
  }
  close() { this.on = false; this.picked = -1; show(this.root, false); }

  /** Place in the whole list of what is on the k-th spot of the page, or -1. */
  at(k: number) { return this.list[this.page * PAGE + k]?.i ?? -1; }

  /** On or back by a page, round and round. */
  turn(d: number) {
    if (this.pages < 2) return;
    this.page = (this.page + d + this.pages) % this.pages;
    this.fill();
  }
  /** The mouse wheel: a page for every notch, or for every push on a trackpad. */
  roll(dy: number) {
    const now = performance.now();
    if (now - this.rolledAt > 300) this.rolled = 0;
    this.rolledAt = now;
    if (this.rolled === Infinity) return; // what is left of the push that has turned it
    this.rolled += dy;
    if (Math.abs(this.rolled) < 30) return;
    this.turn(Math.sign(this.rolled));
    this.rolled = Math.abs(dy) < 60 ? Infinity : 0;
  }

  private fill() {
    const many = this.pages > 1;
    this.slots.forEach((b, k) => {
      const c = this.list[this.page * PAGE + k], secret = c?.locked === '???';
      show(b, !!c);
      if (!c) return;
      b.replaceChildren(glyph(secret ? SECRET : c.e.icon));
      b.setAttribute('aria-label', secret ? 'Locked' : c.e.name);
      b.classList.toggle('locked', c.locked !== null);
    });
    show(this.leaves, many);
    for (const b of this.turns) show(b, many);
    if (many) this.leaves.replaceChildren(...Array.from({ length: this.pages }, (_, i) => el('i', i === this.page ? 'here' : '')), this.key ? el('kbd', '', this.key) : '');
    this.point();
  }

  /** Feed mouse movement or stick tilt. */
  steer(dx: number, dy: number) {
    if (!dx && !dy) return;
    this.px += dx; this.py += dy;
    const l = Math.hypot(this.px, this.py);
    if (l > 90) { this.px *= 90 / l; this.py *= 90 / l; }
    this.point();
  }
  /** Mark what lies in the direction that has been pushed. */
  private point() { this.pick(Math.hypot(this.px, this.py) < 26 ? -1 : Math.round((Math.atan2(this.px, -this.py) / (Math.PI * 2)) * PAGE + PAGE) % PAGE); }

  private pick(k: number) {
    const c = k < 0 ? undefined : this.list[this.page * PAGE + k];
    this.picked = c?.i ?? -1;
    this.slots.forEach((b, n) => b.classList.toggle('on', n === k && !!c));
    text(this.mid, !c ? 'Gestures' : c.locked === null ? c.e.name : `Locked: ${c.locked}`);
  }
}
