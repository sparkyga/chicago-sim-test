import type { Game } from '../../game/game';
import { el, show } from '../../ui/dom';
import './booth.css';
import { PAPER, topOf } from './darkroom';
import { H } from './studio';

/** Everything of the booth that lies over the picture: the edge of the dark glass, the lamps, the flash, and later the strip. The figure behind the glass is the player's own, in the world. */
export class Pane {
  readonly root = el('div', 'pbooth dark');
  private bulbs = [3, 2, 1].map((n) => el('b', '', String(n)));
  private word = el('span'); private pick = el('div', 'pick', el('i'), this.word, el('i'));
  private four = [0, 1, 2, 3].map(() => el('u'));
  private flash = el('div', 'flash'); private cloth = el('div', 'cloth'); private paper = el('div', 'paper');
  /** Height of the pane against the height of the screen. */
  part = 0.6;
  private size = '';
  constructor(private g: Game) {
    this.root.hidden = true; this.paper.hidden = true;
    this.root.append(el('div', 'pane'), el('div', 'bulbs', ...this.bulbs), this.pick, el('div', 'four', ...this.four), this.cloth, this.paper, this.flash);
    this.word.setAttribute('role', 'status'); g.hud.root.prepend(this.root);
  }
  private fit() {
    const w = innerWidth, h = innerHeight, p = Math.round(Math.min(w * 0.9, (h * (h < 520 ? 0.6 : 0.64) * 4) / 3)); this.part = (p * 0.75) / h;
    const s = Math.round(Math.min(w * 0.92, h * 0.86, 720)), key = `${p},${s}`; if (key === this.size) return; this.size = key; this.wide = s;
    this.root.style?.setProperty?.('--pw', `${p}px`); this.root.style?.setProperty?.('--sw', `${s}px`);
  }
  private wide = 400;
  open() { this.fit(); this.root.className = 'pbooth'; this.paper.hidden = true; this.pick.hidden = false; show(this.root, true); this.g.hud.root.classList.add('inbooth'); }
  /** `lamps`: how many seconds are left. */
  now(o: { lamps: number; word: string; choice: boolean; shot: number; cloth: number }) {
    this.fit(); this.bulbs.forEach((b, i) => b.classList.toggle('on', o.lamps === 3 - i)); if (this.word.textContent !== o.word) this.word.textContent = o.word; this.pick.classList.toggle('one', !o.choice);
    this.four.forEach((u, i) => { u.classList.toggle('on', i < o.shot); u.classList.toggle('now', i === o.shot); }); this.shade(o.cloth);
  }
  shade(k: number) { this.cloth.style.opacity = String(Math.round(k * 100) / 100); }
  burn(k: number) { this.flash.style.opacity = String(Math.round(k * 100) / 100); }
  /** Nothing but the cloth and the flash: the machine is working. */
  busy() { this.root.className = 'pbooth dark'; }
  /** The strip, large. `at` is the picture in the middle of the screen, 0 to 3 and between; `in` how far it has come up. */
  strip(e: HTMLCanvasElement, at: number, come: number) {
    this.fit(); if (this.paper.hidden || this.paper.firstChild !== e) { this.paper.replaceChildren(e); this.paper.hidden = false; this.root.className = 'pbooth dark paper-on'; this.shade(0); }
    const k = this.wide / PAPER.w, y = innerHeight * 0.46 - (topOf(0) + H / 2 + at * (topOf(1) - topOf(0))) * k; this.paper.style.transform = `translateY(${(y + (1 - come) * innerHeight * 0.9).toFixed(1)}px) rotate(${(-0.7 + (1 - come) * 5).toFixed(2)}deg)`;
  }
  close() { show(this.root, false); this.g.hud.root.classList.remove('inbooth'); this.paper.replaceChildren(); this.paper.hidden = true; this.root.className = 'pbooth dark'; this.burn(0); this.shade(0); }
  get on() { return !this.root.hidden; }
}
