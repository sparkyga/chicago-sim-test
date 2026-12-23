import { el, show, text } from '../../ui/dom';

const NS = 'http://www.w3.org/2000/svg';
/** The end of the scale, as a pull on the line. */
const FULL = 1.3;

/** The small arc near the bottom of the screen: strength of the cast, then the pull on the line. Under it at most
 *  three words, above it the catch for a moment. */
export class Gauge {
  readonly root = el('div', 'fishing');
  private svg = document.createElementNS(NS, 'svg');
  private red = document.createElementNS(NS, 'path'); private bar = document.createElementNS(NS, 'path'); private fish = document.createElementNS(NS, 'path');
  private word = el('p');
  private card = el('div', 'catch');
  private wordT = 0; private cardT = 0;
  private hint = '';

  constructor(host: HTMLElement) {
    this.svg.setAttribute('viewBox', '0 0 220 60'); this.svg.setAttribute('aria-hidden', 'true');
    const back = document.createElementNS(NS, 'path');
    for (const [p, c] of [[back, 'back'], [this.red, 'red'], [this.bar, 'bar']] as const) { p.setAttribute('d', 'M8 54A152 152 0 0 1 212 54'); p.setAttribute('pathLength', '100'); p.setAttribute('class', c); }
    this.fish.setAttribute('d', 'M12 0C8-5.5 0-7-6-2.6L-12-6.5-10.4 0-12 6.5-6 2.6C0 7 8 5.5 12 0z'); this.fish.setAttribute('class', 'fish');
    this.svg.append(back, this.red, this.bar, this.fish);
    this.card.setAttribute('role', 'status');
    this.root.append(this.card, this.svg, this.word);
    this.root.hidden = true;
    show(this.card, false); this.arc(null);
    host.append(this.root);
  }

  open() { show(this.root, true); }
  close() { show(this.root, false); show(this.card, false); this.arc(null); this.wordT = this.cardT = 0; this.hint = ''; text(this.word, ''); }

  private arc(v: number | null) { this.root.classList.toggle('arc', v !== null); if (v !== null) this.bar.setAttribute('stroke-dasharray', `${(Math.min(1, Math.max(0, v)) * 100).toFixed(1)} 300`); }

  /** Strength of a cast, 0 to 1. */
  cast(p: number) { this.arc(p); this.red.style.visibility = this.fish.style.visibility = 'hidden'; this.svg.style.setProperty('--k', '0'); }

  /** Pull on the line, what it stands, and which way the fish is heading (-1..1 across, and its direction). */
  fight(t: number, limit: number, strain: number, across: number, dir: number, still: boolean) {
    this.arc(t / FULL);
    this.red.style.visibility = this.fish.style.visibility = '';
    this.red.setAttribute('stroke-dasharray', `0 ${((limit / FULL) * 100).toFixed(1)} 200`);
    this.svg.style.setProperty('--k', String(Math.min(1, Math.max(0, (t / limit - 0.62) / 0.38)).toFixed(2)));
    this.svg.classList.toggle('hot', strain > 0.25);
    this.fish.setAttribute('transform', `translate(${(110 + across * 58).toFixed(1)} 40) scale(${still ? 0.85 : dir * 0.95} ${still ? 0.85 : 0.95})`);
  }
  idle() { this.arc(null); this.red.style.visibility = this.fish.style.visibility = 'hidden'; this.svg.classList.remove('hot'); }

  /** Up to three words that go away by themselves. */
  say(t: string, seconds = 1.6) { this.wordT = seconds; text(this.word, t); this.word.classList.add('loud'); }
  /** Take back what was said. */
  hush() { if (this.wordT > 0) { this.wordT = 0; text(this.word, this.hint); this.word.classList.remove('loud'); } }
  /** A quiet line of help that stays while it is given. */
  help(t: string) { this.hint = t; if (this.wordT <= 0) text(this.word, t); }

  catch(name: string, size: string, tag: string, xp: string, gold = false) {
    this.card.replaceChildren(el('b', '', name), el('span', '', size), tag ? el('em', '', tag) : '', el('i', '', xp));
    this.card.classList.toggle('gold', gold);
    this.cardT = 99;
    show(this.card, true);
  }

  /** The catch is on its way back: the card follows in a moment. */
  done() { this.cardT = Math.min(this.cardT, 0.7); }

  /** Where the card about the catch begins, in pixels from the top. */
  get cardTop() { return this.card.getBoundingClientRect().top; }

  tick(dt: number) {
    if (this.wordT > 0 && (this.wordT -= dt) <= 0) { text(this.word, this.hint); this.word.classList.remove('loud'); }
    if (this.cardT > 0 && (this.cardT -= dt) <= 0) show(this.card, false);
  }
}
