import type { Offer } from '../core/prompts';
import { button, el, show, text } from './dom';

export interface RideInfo { name: string; speed: number; altitude: number | null; capped: boolean; keys: [string, string][] }

/** Everything drawn over the world while playing. */
export class Hud {
  readonly root = el('div', 'hud');
  readonly left = el('div', 'corner tl');
  readonly right = el('div', 'corner tr');
  readonly low = el('div', 'corner bl');
  private start = el('div', 'start');
  private go: HTMLButtonElement;
  private lead: HTMLParagraphElement;
  private debug = el('pre', 'debug');
  private notes = el('div', 'notes');
  private prompt = el('div', 'prompt');
  private promptKey = el('kbd');
  private promptText = el('span');
  private promptBar = el('i');
  private ride = el('div', 'ride');
  private rideName = el('b'); private rideSpeed = el('span', 'num'); private rideAlt = el('span', 'num alt'); private rideKeys = el('div', 'keysline');
  private arrive = el('div', 'arrive');
  private arriveQ: { big: string; small: string; xp: string }[] = [];
  private arriveT = 0;
  private fixed = el('div', 'note');
  private aim = el('div', 'dot');
  private keyLine = '';
  onStart: () => void = () => {};

  constructor(host: HTMLElement) {
    this.lead = el('p', '', 'Western Avenue to the lake, Irving Park Road to Oak Street. Built from OpenStreetMap, city footprints and LiDAR.');
    this.go = button('Loading map', () => this.onStart(), 'go');
    this.go.disabled = true;
    const card = el('div', 'card', el('h1', '', 'Chicago walk sim'), this.lead, this.go);
    this.start.append(card);
    this.prompt.append(this.promptKey, this.promptText, this.promptBar);
    this.ride.append(el('div', 'row', this.rideName, this.rideSpeed, this.rideAlt), this.rideKeys);
    this.notes.setAttribute('role', 'status');
    this.arrive.setAttribute('role', 'status');
    this.root.append(this.aim, this.left, this.right, this.low, el('div', 'mid', this.fixed, this.notes, this.prompt), this.ride, this.arrive);
    for (const e of [this.debug, this.prompt, this.ride, this.arrive, this.fixed, this.root]) e.hidden = true;
    host.append(this.root, this.debug, this.start);
  }

  /** The aiming dot only helps in first person. */
  dot(on: boolean) { show(this.aim, on); }
  ready(label = 'Start') { this.go.disabled = false; text(this.go, label); this.go.focus(); }
  fail(t: string) { this.go.disabled = true; text(this.go, 'Could not load'); text(this.lead, t); }
  showStart(on: boolean) { show(this.start, on); show(this.root, !on); }
  toggleDebug() { this.debug.hidden = !this.debug.hidden; }
  get debugOpen() { return !this.debug.hidden; }
  setDebug(t: string) { this.debug.textContent = t; }

  /** A line that stays while it is true. */
  message(t: string | null) { show(this.fixed, !!t); if (t) text(this.fixed, t); }

  /** A line that goes away by itself. */
  say(t: string, seconds = 3.6) {
    const last = this.notes.lastElementChild as HTMLElement | null;
    if (last?.textContent === t) last.remove();
    const n = el('div', 'note', t);
    this.notes.append(n);
    while (this.notes.children.length > 3) this.notes.firstElementChild!.remove();
    setTimeout(() => n.classList.add('out'), seconds * 1000);
    setTimeout(() => n.remove(), seconds * 1000 + 300);
  }

  setPrompt(o: Offer | null, progress: number) {
    show(this.prompt, !!o);
    if (!o) return;
    text(this.promptKey, o.keyName ?? 'E');
    text(this.promptText, o.hold ? `Hold to ${o.label[0].toLowerCase()}${o.label.slice(1)}` : o.label);
    this.promptBar.style.transform = `scaleX(${progress})`;
  }

  setRide(r: RideInfo | null) {
    show(this.ride, !!r);
    if (!r) return;
    text(this.rideName, r.name);
    text(this.rideSpeed, `${Math.round(r.speed)} mph`);
    show(this.rideAlt, r.altitude !== null);
    if (r.altitude !== null) { text(this.rideAlt, `${Math.round(r.altitude / 10) * 10} ft${r.capped ? ' max' : ''}`); this.rideAlt.classList.toggle('hot', r.capped); }
    const line = r.keys.map((k) => k.join(' ')).join();
    if (line !== this.keyLine) { this.keyLine = line; this.rideKeys.replaceChildren(...r.keys.map(([k, t]) => el('span', '', el('kbd', '', k), t))); }
  }

  /** Title card for a place. Several in a row wait their turn. */
  announce(big: string, small: string, xp = '') { if (this.arriveQ.length < 4) this.arriveQ.push({ big, small, xp }); }

  tick(dt: number) {
    if (this.arriveT > 0) { this.arriveT -= dt; if (this.arriveT < 0.35) this.arrive.classList.add('out'); if (this.arriveT <= 0) show(this.arrive, false); return; }
    const q = this.arriveQ.shift();
    if (!q) return;
    this.arrive.replaceChildren(el('strong', '', q.big), el('span', '', q.small), q.xp ? el('em', '', q.xp) : '');
    this.arrive.classList.remove('out');
    show(this.arrive, true);
    this.arriveT = this.arriveQ.length ? 2.6 : 4;
  }
}
