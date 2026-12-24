import type { Game } from '../game/game';
import './card.css';
import { el, show } from './dom';
import { medal, MEDALS } from './kit';

/** What a round of a small game came to. Only `title` and `big` are needed. */
export interface Result {
  /** What was played: "Five crates". */
  title: string;
  /** The result, large: "17", "7 : 5". And what it counts, beside it: "of 30". */
  big: string; unit?: string;
  /** Medal of this round: 1 bronze, 2 silver, 3 gold, 4 the dark one. */
  medal?: number;
  /** How it compares to the best so far, green when that is good news. And what comes next: "Silver at 16 of 30". `judge` fills in all three. */
  note?: string; good?: boolean; next?: string;
  /** Something as wide as the card that already is an element, such as the fish of a derby on their ruler. */
  strip?: HTMLElement;
  /** Rows of dots, such as five crates of five balls: 0 missed, 1 in, 2 in and worth two, -1 not played. */
  dots?: number[][];
  /** A card with boxes, as for nine holes of golf, or ten of them in two rows: what stands over each, the number in it (null: still empty), and whether it is good (1), usual (0) or not (-1). `on` marks the one that was just played. */
  boxes?: { over: string; n: number | null; how?: number; on?: boolean }[];
  /** Names and values: ["Longest point", "14 strokes"]. */
  facts?: [string, string][];
  /** Draws a little picture of the round, for instance the field from above, 336 by 252. It is shown half as large. */
  art?: (c: CanvasRenderingContext2D, w: number, h: number) => void;
  /** Somebody has something to say about it. */
  who?: string; says?: string;
}

/** The card at the end of a round, the same one for every small game:
 *
 *    card(g).show({ title: 'Five crates', big: '17', unit: 'of 30', ...judge(g, 'crates', 17), dots, who: 'Noor', says: 'Again?' });
 *
 *  It goes away by itself after 8 seconds (`show(…, Infinity)` stays), or with `card(g).close()`: call that when the next round begins and in the `cancel` of the act. It takes no keys. Put
 *  Space "Again" and E "Leave" into the `keys` of the act, then phones have buttons for them. */
export class Card {
  readonly root = el('div', 'result');
  /** What it shows, or null. */
  on: Result | null = null;
  private left = 0;

  constructor(g: Game) {
    this.root.hidden = true;
    this.root.setAttribute('role', 'status');
    g.hud.root.append(this.root);
    g.each.push((dt) => { if (this.on && g.input.active && (this.left -= dt) <= 0) this.close(); });
  }

  show(r: Result, seconds = 8) {
    let n = 0;
    this.on = r; this.left = seconds;
    this.root.replaceChildren(
      el('div', 'resulthead', r.medal ? medal(r.medal, 58) : null, el('div', '', el('small', '', r.title), el('strong', r.big.length > 4 ? 'wide' : '', r.big, r.unit ? el('span', '', r.unit) : null))),
      r.strip ?? '',
      r.dots ? el('div', 'dots', ...r.dots.map((row) => el('div', '', ...row.map((v) => { const i = el('i', v < 0 ? 'none' : v > 1 ? 'two' : v ? 'one' : ''); i.style.setProperty('--n', String(n++)); return i; })))) : '',
      r.boxes ? el('div', `boxes${r.boxes.length > 9 ? ' rows' : ''}`, ...r.boxes.map((b) => el('div', `${b.on ? 'on ' : ''}${b.n === null ? 'open' : (b.how ?? 0) > 0 ? 'under' : (b.how ?? 0) < 0 ? 'over' : ''}`, el('small', '', b.over), el('b', '', b.n === null ? '' : String(b.n))))) : '',
      r.art ? this.draw(r.art) : '',
      r.note ? el('p', r.good ? 'good' : '', r.note) : '',
      r.next ? el('p', 'resultnext', r.next) : '',
      r.facts?.length ? el('dl', '', ...r.facts.flatMap(([a, b]) => [el('dt', '', a), el('dd', '', b)])) : '',
      r.says ? el('p', 'resultsays', r.who ? el('b', '', r.who) : null, r.says) : '');
    this.root.setAttribute('aria-label', `${r.title}: ${r.big}${r.unit ? ` ${r.unit}` : ''}${r.medal ? `, ${MEDALS[r.medal]}` : ''}`);
    this.root.classList.remove('in'); void this.root.offsetWidth; this.root.classList.add('in');
    show(this.root, true);
  }
  private draw(art: NonNullable<Result['art']>) { const e = el('canvas'), c = ((e.width = 336), (e.height = 252), e.getContext('2d')); if (c) art(c, 336, 252); return e; }
  close() { if (!this.on) return; this.on = null; show(this.root, false); }
}

const cards = new WeakMap<Game, Card>();
export const card = (g: Game) => { let c = cards.get(g); if (!c) cards.set(g, (c = new Card(g))); return c; };

/** Hand a result to `g.games`, which keeps the best one and gives the XP, and say what it means: the medal, how it compares, and what the next medal asks for. */
export function judge(g: Game, id: string, value: number): Pick<Result, 'medal' | 'note' | 'good' | 'next'> & { record: boolean } {
  const G = g.games, p = G.list.find((q) => q.id === id)!, was = G.best(id), record = G.result(id, value), m = G.medal(id, value), d = was === undefined ? 0 : Math.abs(value - was);
  const next = p.medals && m < 3 && G.medal(id) < 3 ? `${MEDALS[G.medal(id) + 1]} at ${p.say(p.medals[G.medal(id)])}` : '';
  return { medal: m, record, good: record, next, note: was === undefined ? (record ? 'Your first result' : '') : record ? `New best, ${Number(d.toFixed(2))} ${p.low ? 'less' : 'more'} than before` : value === was ? 'As good as your best' : `Your best is ${p.say(was)}` };
}
