import { audio } from '../core/audio';
import type { Game } from '../game/game';
import './card.css';
import { el, press, show } from './dom';
import { medal } from './kit';

/** The card at the end of a round. One for all small games, so that they end alike: a big number, a medal, one line, a few facts, a little picture, and what one can do next. */
export interface CardAct { /** Physical key code, its name, and what it does. */ code: string; name: string; label: string; act: () => void; /** The one that Space or A takes. */ main?: boolean }
export interface Summary {
  title: string;
  /** "14", and what is counted: "home runs". */
  big: string; unit?: string;
  /** 0 to 4 as in `kit.medal`. */
  medal?: number;
  /** A small label at the right: "New best". */
  tag?: string;
  /** One line: how far it is to the next medal, or a dry remark. */
  line?: string;
  facts?: [string, string][];
  xp?: number;
  /** Draws a picture of the round, for instance the field from above. The canvas is twice as large as it is shown. */
  picture?: (c: CanvasRenderingContext2D, w: number, h: number) => void;
  acts: CardAct[];
}

export class Card {
  readonly root = el('div', 'ask result');
  private acts: { a: CardAct; b: HTMLElement }[] = []; private at = 0; private age = 0;
  constructor(private g: Game) {
    this.root.hidden = true; this.root.setAttribute('role', 'group');
    g.hud.mid.insertBefore(this.root, g.hud.mid.lastElementChild);
  }
  get on() { return !this.root.hidden; }

  open(s: Summary) {
    const H = this.g.hud, big = el('strong', '', s.big);
    if (s.unit) big.append(el('i', '', s.unit));
    this.acts = s.acts.map((a) => { const b = el('button', a.main ? 'go2' : a.code === 'KeyE' ? 'leave' : ''); b.type = 'button'; b.append(el('kbd', '', H.name(a.code, a.name)), el('span', '', a.label)); press(b, () => this.take(a)); return { a, b }; });
    this.at = Math.max(0, s.acts.findIndex((a) => a.main)); this.age = 0;
    let art: HTMLCanvasElement | null = null;
    if (s.picture) { art = el('canvas'); art.width = 336; art.height = 252; const c = art.getContext('2d'); if (c) s.picture(c, 336, 252); }
    this.root.replaceChildren(
      el('div', 'top', !s.medal ? null : (medal(s.medal, 62) as unknown as Node), el('div', '', el('small', '', s.title), big), s.tag ? el('em', '', s.tag) : null),
      ...[s.line || s.xp ? el('p', 'say', s.line ?? '', s.xp ? el('span', 'xp2', `${s.line ? ' ' : ''}+${s.xp} XP`) : null) : '', art || s.facts?.length ? el('div', 'body', art, el('dl', '', ...(s.facts ?? []).flatMap(([n, v]) => [el('dt', '', n), el('dd', '', v)]))) : '', el('div', 'answers', ...this.acts.map((q) => q.b))].filter(Boolean) as Node[]);
    show(this.root, true);
  }
  close() { show(this.root, false); this.acts = []; }
  private take(a: CardAct) { if (!this.on) return; audio.play('click'); this.close(); a.act(); }

  /** Every frame while it is open: its keys, or on a controller the cross and A. The first moment counts for nothing, because one is still swinging. */
  update(dt: number) {
    if (!this.on) return;
    const I = this.g.input, hit = (k: string) => I.hit(k) && (I.eat(k), true);
    this.age += dt;
    if (this.age < 0.7) { for (const { a } of this.acts) if (a.code === 'KeyE') { if (hit('KeyE')) { this.take(a); return; } } else I.eat(a.code); I.eat('Space'); I.eat('Enter'); I.eat('Mouse0'); return; }
    if (I.padded) {
      const d = I.pressed.has(13) || I.pressed.has(15) ? 1 : I.pressed.has(12) || I.pressed.has(14) ? -1 : 0;
      if (d) { this.at = (this.at + d + this.acts.length) % this.acts.length; this.acts.forEach((q, i) => q.b.classList.toggle('at', i === this.at)); for (const k of ['KeyG', 'KeyJ', 'KeyL', 'KeyT']) I.eat(k); return; }
      if (hit('Space')) { this.take(this.acts[this.at].a); return; }
    }
    for (const { a } of this.acts) if (hit(a.code) || (a.main && (hit('Space') || hit('Enter')))) { this.take(a); return; }
  }
}
const made = new WeakMap<Game, Card>();
/** The one card of the game. */
export function cardOf(g: Game) { let c = made.get(g); if (!c) made.set(g, (c = new Card(g))); return c; }

let players = 0;
/** A round of a small game begins or ends: sign, minimap, XP, clock and hints make room, title cards and unlock messages wait. Call it in pairs. */
export function playing(g: Game, on: boolean) {
  players = Math.max(0, players + (on ? 1 : -1));
  const now = players > 0;
  document.body.classList.toggle('playing', now);
  g.hud.hold(now);
  if (!now) g.progress.check();
}
export const inPlay = () => players > 0;

/** "Silver is 420 ft." or what is left to say. */
export function goal(g: Game, id: string, say: (n: number) => string): string {
  const p = g.games.list.find((q) => q.id === id), m = g.games.medal(id);
  return !p?.medals ? '' : m >= 3 ? '' : `${['Bronze', 'Silver', 'Gold'][m]} is ${say(p.medals[m])}.`;
}
