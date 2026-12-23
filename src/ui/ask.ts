import { button, el, show, text } from './dom';

/** A question with a few answers: number keys on a keyboard, taps on a phone. */
export class Ask {
  readonly root = el('div', 'ask');
  private who = el('b'); private line = el('p'); private list = el('div', 'answers');
  onPick: (i: number | null) => void = () => {};

  constructor() { this.root.append(this.who, this.line, this.list); this.root.hidden = true; this.root.setAttribute('role', 'group'); }

  open(who: string, line: string, options: string[], leave: string) {
    text(this.who, who); text(this.line, line); show(this.line, !!line);
    this.list.replaceChildren(...options.map((o, i) => { const b = button('', () => this.onPick(i)); b.append(el('kbd', '', String(i + 1)), el('span', '', o)); return b; }), button(leave, () => this.onPick(null), 'leave'));
    show(this.root, true);
  }
  close() { show(this.root, false); }
}
