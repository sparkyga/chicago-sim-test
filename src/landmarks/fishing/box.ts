import { el, press, show } from '../../ui/dom';
import type { Rod } from './kinds';

/** The tackle box: which rod, and whether a bobber or a lure is on the line. Keys go through `act.keys` of fishing.ts, fingers tap. */
export interface Choice { rod: string; lure: boolean }

/** Short enough to read while a fish is thinking. */
const LINE = { bobber: 'Wait until it goes under.', lure: 'Cast it out, bring it home. Somebody may follow.', cane: 'The cane knows only the bobber.' };

export class Box {
  readonly root = el('div', 'tackle');
  on = false;
  private list = el('ul'); private ends = el('div', 'ends'); private say = el('p');
  private rods: Rod[] = []; private now: Choice = { rod: 'cane', lure: false };

  constructor(host: HTMLElement, private take: (c: Choice) => void) {
    this.root.setAttribute('role', 'group'); this.root.setAttribute('aria-label', 'Tackle box');
    this.root.append(this.list, this.ends, this.say);
    show(this.root, false);
    host.append(this.root);
  }

  open(rods: Rod[], now: Choice) { this.rods = rods; this.now = { ...now }; this.on = true; this.draw(); show(this.root, true); }
  close() { this.on = false; show(this.root, false); }

  /** Up and down through the rods. */
  step(d: number) { const i = this.rods.findIndex((r) => r.id === this.now.rod); this.set({ rod: this.rods[(i + d + this.rods.length) % this.rods.length].id }); }
  /** Bobber or lure. */
  flip() { if (this.now.rod !== 'cane') this.set({ lure: !this.now.lure }); }

  private set(c: Partial<Choice>) { this.now = { ...this.now, ...c }; this.take({ ...this.now, lure: this.now.lure && this.now.rod !== 'cane' }); this.draw(); }

  private draw() {
    const { rod, lure } = this.now, cane = rod === 'cane', on = lure && !cane;
    this.list.replaceChildren(...this.rods.map((r) => { const e = el('li', r.id === rod ? 'now' : '', el('b', '', r.name), el('small', '', `${Math.round(r.cast * 3.28084)} ft, ${Math.round(r.hold)} lb`)); press(e, () => this.set({ rod: r.id })); return e; }));
    this.ends.replaceChildren(...(['Bobber', 'Lure'] as const).map((n, i) => { const e = el('span', `${!!i === on ? 'now' : ''}${i && cane ? ' off' : ''}`.trim(), n); if (!i || !cane) press(e, () => this.set({ lure: !!i })); return e; }));
    this.say.textContent = cane ? LINE.cane : on ? LINE.lure : LINE.bobber;
  }
}
