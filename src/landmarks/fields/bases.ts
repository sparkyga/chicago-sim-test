import type { Game } from '../../game/game';
import { el, show } from '../../ui/dom';
import './bases.css';
import type { Inning } from './inning';

/** The little diamond on the screen: who is on base, and how many are out. */
export class Bases {
  private root = el('div', 'bases'); private on = [3, 2, 1].map((n) => el('i', `b${n}`)); private outs = [0, 1, 2].map(() => el('u')); private runs = el('b');
  constructor(g: Game) { this.root.append(el('div', 'bag', ...this.on), el('div', 'outs', ...this.outs), this.runs); this.root.hidden = true; this.root.setAttribute('role', 'status'); g.hud.root.append(this.root); }
  show(I: Inning) {
    [2, 1, 0].forEach((k, i) => this.on[i].classList.toggle('on', I.on[k])); this.outs.forEach((e, i) => e.classList.toggle('on', i < I.outs)); this.runs.textContent = String(I.runs);
    this.root.setAttribute('aria-label', `${I.runs} runs, ${I.outs} outs`); show(this.root, true);
  }
  hide() { show(this.root, false); }
}
