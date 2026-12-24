import { el, show, text } from '../../ui/dom';
import './board.css';

/** What a flight puts at the top of the screen, like the clock of a race: a big number between two small ones, a line below, what has just counted, and a list of what there is to do. */
export class Board {
  readonly root = el('div', 'race airboard');
  private left = el('span', 'lap'); private big = el('strong'); private right = el('span', 'gates'); private bar = el('div', 'racebar'); private at = el('i', 'me'); private line = el('p'); private pops = el('div', 'airpops'); private items = el('div', 'airlist');
  private live: { e: HTMLElement; t: number }[] = [];

  constructor(host: HTMLElement, list: string[] = []) {
    this.root.classList.toggle('listed', list.length > 0);
    this.bar.append(this.at);
    this.items.append(...list.map((t) => el('span', '', t)));
    this.root.append(el('div', 'racerow', this.left, this.big, this.right), this.bar, ...(list.length ? [this.items] : []), this.line, this.pops);
    show(this.line, false); show(this.bar, false);
    host.append(this.root);
  }
  set(left: string, big: string, right: string, part?: number) {
    text(this.left, left); text(this.big, big); text(this.right, right);
    show(this.bar, part !== undefined); if (part !== undefined) this.at.style.transform = `translateX(${(Math.max(0, Math.min(1, part)) * 100).toFixed(1)}%)`;
  }
  /** A line that stays until another one comes, or none. */
  say(t: string, hot = false) { show(this.line, !!t); text(this.line, t); this.line.classList.toggle('hot', hot); }
  /** Something that counted: at most three at a time, the newest at the bottom. */
  pop(what: string, much = '', good = true) {
    const e = el('div', good ? '' : 'bad', el('span', '', what), much ? el('b', '', much) : null);
    this.pops.append(e); this.live.push({ e, t: 2.3 });
    while (this.live.length > 3) this.live.shift()!.e.remove();
  }
  /** Out of the way while a card says how it went. */
  away(on: boolean) { show(this.root, !on); }
  /** Light up one of the list. */
  mark(i: number, on = true) { (this.items.children[i] as HTMLElement | undefined)?.classList.toggle('on', on); }
  clear() { this.away(false); for (const p of this.live.splice(0)) p.e.remove(); for (const e of [...this.items.children]) (e as HTMLElement).classList.toggle('on', false); this.say(''); }
  update(dt: number) { for (const p of this.live) { p.t -= dt; if (p.t < 0.3) p.e.classList.add('out'); if (p.t <= 0) p.e.remove(); } this.live = this.live.filter((p) => p.t > 0); }
  dispose() { this.root.remove(); }
}
