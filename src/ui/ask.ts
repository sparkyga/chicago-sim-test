import { button, el, press, show, text } from './dom';

/** A question with a few answers: number keys on a keyboard, taps on a phone. */
export class Ask {
  readonly root = el('div', 'ask');
  private who = el('b'); private line = el('p'); private list = el('div', 'answers');
  onPick: (i: number | null) => void = () => {};
  /** Answer marked with a controller, or -1. */
  private at = -1;

  constructor() { this.root.append(this.who, this.line, this.list); this.root.hidden = true; this.root.setAttribute('role', 'group'); }

  open(who: string, line: string, options: string[], leave: string, key = 'Backspace') {
    text(this.who, who); text(this.line, line); show(this.line, !!line);
    const make = (i: number | null, cls = '') => { const b = button('', () => {}, cls); b.onclick = null; press(b, () => this.onPick(i)); return b; };
    const out = make(null, 'leave');
    out.append(el('kbd', '', key), el('span', '', leave));
    this.list.replaceChildren(...options.map((o, i) => { const b = make(i); b.append(el('kbd', '', String(i + 1)), el('span', '', o)); return b; }), out);
    this.at = -1;
    show(this.root, true);
  }
  /** For controllers: move the mark, or take the marked answer. */
  step(d: number) { const n = this.list.children.length; this.at = this.at < 0 ? (d > 0 ? 0 : n - 1) : (this.at + d + n) % n; [...this.list.children].forEach((b, i) => b.classList.toggle('at', i === this.at)); }
  take() { const n = this.list.children.length; if (this.at >= 0) this.onPick(this.at === n - 1 ? null : this.at); }
  close() { show(this.root, false); }
}
