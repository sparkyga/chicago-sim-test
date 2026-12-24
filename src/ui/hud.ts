import type { Input, Key } from '../core/input';
import { cap, onLayout } from '../core/keys';
import type { Offer } from '../core/prompts';
import { handheld } from '../core/settings';
import { button, el, noClick, press, show, text } from './dom';

const KEY = '<svg viewBox="0 0 26 12" width="26" height="12" aria-hidden="true"><path d="M6 .9a5.1 5.1 0 1 0 4.7 7.1h4.1l1.3-1.4 1.4 1.4 1.4-1.4 1.4 1.4h2.2L25 5.6 22.9 4H10.7A5.1 5.1 0 0 0 6 .9zM5 4.3a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4z"/></svg>';

export interface Task { text: string; keys: string[]; /** Words and buttons for a controller. */ pad?: [string, string[]]; i: number; n: number; p: number }
/** What has just become available: vehicles, things to wear, gestures. */
export type News = 'ride' | 'look' | 'move';
/** One line for all of a kind, however many there are. `key` is the one for a single vehicle. */
export function headline(kind: News, l: string[], how: Hud['how'], key = '') {
  const names = l.length > 4 ? `${l.slice(0, 3).join(', ')} and ${l.length - 3} more` : l.join(', ');
  if (kind === 'ride') return `Unlocked: ${names}. ${l.length > 1 ? how('Press G.', 'They are under Rides.', 'They are in the garage.') : how(`Press ${key}.`, 'It is under Rides.', 'It is in the garage.')}`;
  return kind === 'look' ? `New in Look: ${names}.${how(' Press L.', '')}` : `New gesture: ${names}.${how(' Hold T.', '')}`;
}
export interface Where { street: string; block: string; grid: string; area: string; place: string }
/** Something that was on the screen: when, who said it, and what. */
export interface Told { at: number; who: string; text: string }
/** The panel at the bottom right: a vehicle, or whatever a landmark is doing with the player. */
export interface RideInfo { name: string; speed?: number; altitude?: number | null; capped?: boolean; note?: string; keys: Key[] }

/** What the keys are called on a controller. The mapping itself is in core/input.ts. */
const PADS: Record<string, string> = { Space: 'A', KeyC: 'B', KeyE: 'X', KeyV: 'Y', KeyH: 'LB', KeyF: 'RB', KeyM: 'Back', KeyG: 'Up', KeyJ: 'Down', KeyL: 'Left', KeyT: 'Right', KeyR: 'R3', KeyW: 'Stick', KeyA: 'Stick', KeyS: 'Stick', KeyD: 'Stick', ShiftLeft: 'L3', Escape: 'Start', Backspace: 'B' };
/** Names of keys in the middle of a sentence. A and I are words, and "the L" is a train. */
const NAMED = /\b(Space|Shift|Backspace|Esc|[B-HJ-Z])\b/g, CODES: Record<string, string> = { Shift: 'ShiftLeft', Esc: 'Escape', Space: 'Space', Backspace: 'Backspace' };
const hints = (pad: boolean) => [['KeyM', 'M', 'Map'], ['KeyG', 'G', 'Garage'], ['KeyJ', 'J', 'Journal'], ['KeyL', 'L', 'Look'], ['KeyN', 'N', 'Daylight']].filter(([c]) => !pad || PADS[c]).map(([c, k, t]) => el('span', '', el('kbd', '', pad ? PADS[c] : cap(k)), t));

/** Everything drawn over the world while playing. */
export class Hud {
  readonly root = el('div', 'hud');
  readonly left = el('div', 'corner tl');
  readonly right = el('div', 'corner tr');
  readonly low = el('div', 'corner bl');
  /** Middle column at the bottom: messages, questions, the prompt. */
  mid!: HTMLElement;
  readonly start = el('div', 'start');
  private go: HTMLButtonElement;
  private lead: HTMLParagraphElement;
  private debug = el('pre', 'debug');
  private notes = el('div', 'notes');
  private prompt = el('div', 'prompt');
  private promptKey = el('kbd');
  private promptText = el('span');
  private promptBar = el('i');
  private promptCode = 'KeyE';
  private ride = el('div', 'ride');
  private rideName = el('b'); private rideSpeed = el('span', 'num'); private rideAlt = el('span', 'num alt'); private rideKeys = el('div', 'keysline'); private rideNote = el('div', 'ridenote');
  private arrive = el('div', 'arrive');
  private arriveQ: { big: string; small: string; xp: string; soft: boolean; here: boolean; own?: boolean }[] = [];
  private arriveHere = false; private arriveOwn = false;
  private arriveT = 0;
  private fixed = el('div', 'note');
  private aim = el('div', 'dot');
  private keyLine = '';
  private sign = el('div', 'sign'); private street = el('b'); private block = el('span');
  private coord = el('div', 'coord'); private area = el('div', 'area'); private place = el('div', 'placeline');
  private way = el('div', 'way'); private wayI = el('i', 'dir'); private wayT = el('b'); private wayN = el('span');
  private xp = el('div', 'xp'); private xpN = el('b'); private xpBar = el('i'); private xpNext = el('span', 'next'); private slots = el('span', 'slots'); private gains = el('div', 'gains');
  private task = el('div', 'task'); private taskKeys = el('span', 'tkeys'); private taskText = el('span', 'ttext'); private taskPips = el('span', 'pips'); private taskKey = '';
  private again: HTMLButtonElement;
  readonly hint = el('div', 'hintline', ...hints(false));
  /** A controller is in use, so its buttons are named instead of keys. */
  private pad = false;
  setPad(on: boolean) { if (on === this.pad) return; this.pad = on; this.keyLine = this.taskKey = ''; this.hint.replaceChildren(...hints(on)); }
  name(code: string, name: string) { return this.pad ? PADS[code] ?? cap(name) : cap(name); }
  /** Runs when a start button is pressed. True means the second one: the beach, or where one was last. */
  onStart: (fresh: boolean) => void = () => {};

  constructor(host: HTMLElement) {
    document.getElementById('boot')?.remove(); // the card in index.html, which was there before the program
    this.lead = el('p', '', 'Western Avenue to the lake, Irving Park Road to Oak Street. Built from OpenStreetMap, city footprints and LiDAR.');
    this.go = button('Loading map', () => this.onStart(false), 'go');
    this.go.disabled = true;
    this.again = button('Go to the beach', () => this.onStart(true), 'plain');
    this.again.hidden = true;
    const full = handheld() && document.fullscreenEnabled ? button('Full screen', () => { void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => { full!.hidden = true; }, () => {}); }, 'plain') : null;
    const card = el('div', 'card', el('h1', '', 'Chicago walk sim'), this.lead, el('div', 'row', this.go, this.again, full));
    this.start.append(card);
    this.prompt.append(this.promptKey, this.promptText, this.promptBar);
    this.ride.append(el('div', 'row', this.rideName, this.rideSpeed, this.rideAlt), this.rideNote, this.rideKeys);
    this.sign.append(this.street, this.block);
    this.way.append(this.wayI, el('div', '', this.wayT, el('i', '', ', '), this.wayN));
    this.left.append(this.sign, this.coord, this.area, this.place, this.way);
    for (let i = 0; i < 3; i++) { const k = el('i', 'slot'); k.innerHTML = KEY; this.slots.append(k); }
    this.xp.append(el('div', 'xprow', this.xpN, this.slots), el('div', 'bar', this.xpBar), this.xpNext);
    this.gains.setAttribute('role', 'status');
    this.low.append(this.gains, this.xp);
    this.task.append(this.taskKeys, this.taskText, this.taskPips);
    this.notes.setAttribute('role', 'status');
    this.arrive.setAttribute('role', 'status');
    this.root.append(this.aim, this.left, this.right, this.low, (this.mid = el('div', 'mid', this.fixed, this.notes, this.task, this.prompt)), el('div', 'corner br', this.hint, this.ride), this.arrive);
    for (const e of [this.debug, this.prompt, this.ride, this.arrive, this.fixed, this.root, this.task, this.way]) e.hidden = true;
    host.append(this.root, this.debug, this.start);
    onLayout(() => { this.keyLine = this.taskKey = ''; this.hint.replaceChildren(...hints(this.pad)); });
  }

  hints = true;
  /** Fingers instead of keys: no key names. */
  touch = false;
  /** How to do something, for the way the player is playing. Keys named in `keys` are put as this keyboard prints them, or as the buttons
   *  of a controller, for which there can also be a sentence of its own. */
  how(keys: string, fingers: string, pad?: string) { return this.touch ? fingers : this.pad && pad !== undefined ? pad : keys.replace(NAMED, (n, _, at) => (/\bthe $/i.test(keys.slice(0, at)) ? n : this.name(CODES[n] ?? `Key${n}`, n))); }
  /** In the seaplane messages stand at the top, or in a small window they would lie over the plane. */
  aloft(on: boolean) { if (on !== this.up) { this.up = on; this.root.classList.toggle('aloft', on); } }
  private up = false;
  /** The aiming dot only helps in first person. With a place it is the ring that shows where an aircraft goes. */
  dot(on: boolean, at: [number, number] | null = null) {
    show(this.aim, on);
    this.aim.classList.toggle('path', !!at);
    this.aim.style.left = at ? `${(50 + at[0] * 50).toFixed(2)}%` : ''; this.aim.style.top = at ? `${(50 - at[1] * 50).toFixed(2)}%` : '';
  }
  ready(label = 'Start', again = '') { this.go.disabled = false; text(this.go, label); if (again) text(this.again, again); show(this.again, !!again); this.go.focus(); }
  private failed = false;
  /** How much of the map has arrived, 0 to 1. Null while there is no connection. */
  loading(share: number | null) { if (this.go.disabled && !this.failed) text(this.go, share === null ? 'Waiting for a connection' : share >= 1 ? 'Building the city' : `Loading map, ${Math.floor(share * 100)}%`); }
  fail(t: string) { this.failed = true; this.go.disabled = true; text(this.go, 'Could not load'); text(this.lead, t); text(this.again, 'Try again'); this.again.onclick = () => location.reload(); show(this.again, true); show(this.root, false); show(this.start, true); }
  showStart(on: boolean) { show(this.start, on); show(this.root, !on); }
  toggleDebug() { this.debug.hidden = !this.debug.hidden; }
  get debugOpen() { return !this.debug.hidden; }
  setDebug(t: string) { this.debug.textContent = t; }

  /** A line that stays while it is true. */
  message(t: string | null) { show(this.fixed, !!t); if (t) text(this.fixed, t); }

  /** What was said lately, the newest last. The journal shows it. */
  readonly told: Told[] = [];
  private keep(who: string, t: string) { const l = this.told[this.told.length - 1]; if (l?.text === t && l.who === who) { l.at = Date.now(); return; } this.told.push({ at: Date.now(), who, text: t }); if (this.told.length > 60) this.told.shift(); }

  /** A line that goes away by itself. With `always` it shows even while the interface is hidden. */
  say(t: string, seconds = 3.6, always = false) {
    this.keep('', t);
    const last = this.notes.lastElementChild as HTMLElement | null;
    if (last?.textContent === t) last.remove();
    this.waiting = this.waiting.filter((w) => w.n.textContent !== t);
    this.put(el('div', always ? 'note always' : 'note', t), seconds);
  }

  /** Lines that came while there was no room. Whoever is on the screen has a moment to be read first. */
  private waiting: { n: HTMLElement; s: number; /** News waits for a quiet moment, and more of the same kind joins it. */ news?: { kind: News; names: string[]; at: number } }[] = [];
  /** Something has become available. It is told when nothing else is on the screen, one line at a time. */
  news(kind: News, names: string[], key = '') {
    if (!names.length) return;
    const now = performance.now(), w = this.waiting.find((q) => q.news?.kind === kind);
    if (w) { const l = [...new Set([...w.news!.names, ...names])]; w.news = { kind, names: l, at: now }; w.n.textContent = headline(kind, l, this.how.bind(this), key); } else this.waiting.push({ n: el('div', 'note', headline(kind, names, this.how.bind(this), key)), s: 6, news: { kind, names, at: now } });
  }
  /** No game, no menu, no title, no question, no card, nothing to do and nothing said. */
  busy = () => false;
  private get still() { return !this.busy() && !this.notes.childElementCount && this.task.hidden && this.arrive.hidden && !this.root.classList.contains('under') && ![...this.root.querySelectorAll<HTMLElement>('.job, .result, .ask, .race')].some((e) => e.offsetWidth > 0); }
  private tell() {
    const i = this.waiting.findIndex((w) => w.news); if (i < 0 || performance.now() - this.waiting[i].news!.at < 900 || !this.still) return;
    const { n, s } = this.waiting.splice(i, 1)[0]; this.keep('', n.textContent!); this.show(n, s);
  }
  private put(n: HTMLElement, s: number) { if (this.waiting.length < 9) this.waiting.push({ n, s }); this.next(); }
  private next() {
    for (let i = this.waiting.findIndex((w) => !w.news); i >= 0; i = this.waiting.findIndex((w) => !w.news)) {
      // Held upright a phone has room for one message beside the tutorial.
      const first = this.notes.firstElementChild as HTMLElement | null, room = !this.touch ? 3 : !this.task.hidden && innerHeight > innerWidth ? 1 : 2;
      if (this.notes.children.length >= room) { const left = 1700 - performance.now() + Number(first!.dataset.at); if (left > 0) { setTimeout(() => this.next(), left + 10); return; } first!.remove(); continue; }
      const { n, s } = this.waiting.splice(i, 1)[0];
      this.show(n, s);
    }
  }
  private show(n: HTMLElement, s: number) {
    n.dataset.at = String(performance.now());
    this.notes.append(n);
    setTimeout(() => n.classList.add('out'), s * 1000);
    setTimeout(() => { n.remove(); this.next(); }, s * 1000 + 300);
  }

  /** Someone speaking. */
  line(who: string, t: string, seconds = 4) {
    this.keep(who, t);
    this.put(el('div', 'note speech', el('b', '', who), t), seconds);
  }

  /** Whoever was speaking is not any more: their lines go at once, to make room for what comes now. */
  unsay() { this.waiting = this.waiting.filter((w) => !w.n.classList.contains('speech')); for (const e of [...this.notes.querySelectorAll('.speech')]) e.remove(); }

  /** What Backspace does: skip, stop, never mind. */
  skip = () => {};
  /** On phones the prompt itself is the button. */
  tappable(input: Input) {
    let code = '';
    this.prompt.addEventListener('pointerdown', (e) => { e.preventDefault(); code = this.promptCode; input.set(code, true); try { this.prompt.setPointerCapture(e.pointerId); } catch { /* a finger while the mouse is caught: a laptop with both */ } });
    const off = () => { if (code) input.set(code, false); code = ''; };
    this.prompt.addEventListener('pointerup', off); this.prompt.addEventListener('pointercancel', off);
    this.prompt.addEventListener('contextmenu', (e) => e.preventDefault());
    noClick(this.prompt);
    this.skip = () => { input.set('Backspace', false); input.set('Backspace', true); setTimeout(() => input.set('Backspace', false), 60); };
  }

  setPrompt(o: Offer | null, progress: number) {
    show(this.prompt, !!o);
    if (!o) return;
    this.promptCode = o.key ?? 'KeyE';
    text(this.promptKey, this.name(this.promptCode, o.keyName ?? 'E'));
    text(this.promptText, o.hold ? `Hold to ${o.label[0].toLowerCase()}${o.label.slice(1)}` : o.label);
    this.promptBar.style.transform = `scaleX(${progress})`;
  }

  setRide(r: RideInfo | null) {
    show(this.ride, !!r);
    show(this.hint, !r && this.hints);
    if (!r) return;
    text(this.rideName, r.name);
    show(this.rideSpeed, r.speed !== undefined);
    if (r.speed !== undefined) text(this.rideSpeed, `${Math.round(r.speed)} mph`);
    show(this.rideAlt, r.altitude != null);
    if (r.altitude != null) { text(this.rideAlt, `${Math.round(r.altitude / 10) * 10} ft${r.capped ? ' max' : ''}`); this.rideAlt.classList.toggle('hot', !!r.capped); }
    show(this.rideNote, !!r.note); text(this.rideNote, r.note ?? '');
    const line = r.keys.map((k) => k.name + k.label).join();
    if (line !== this.keyLine) { this.keyLine = line; this.rideKeys.replaceChildren(...r.keys.map((k) => el('span', '', el('kbd', '', this.name(k.code, k.name)), k.label))); }
  }

  /** Street sign, coordinates, neighborhood and place at the top left. */
  setWhere(w: Where) {
    show(this.sign, !!w.street);
    text(this.street, w.street); text(this.block, w.block);
    text(this.coord, w.grid);
    text(this.area, w.area);
    show(this.place, !!w.place); text(this.place, w.place);
  }

  /** Name of the waypoint, what is left to it, such as "0.5 mi, 2 min", and its direction; angle 0 is straight ahead, positive to the right. */
  setWay(label: string | null, left = '', angle = 0) {
    show(this.way, label !== null);
    if (label === null) return;
    text(this.wayT, label); text(this.wayN, left.replace(/ (?=[a-z])/g, '\u00a0')); // a number stays with its unit
    this.wayI.style.transform = `rotate(${angle.toFixed(2)}rad)`;
  }

  setXp(xp: number, from: number, to: number | null, next: string, keys: number) {
    text(this.xpN, `${xp.toLocaleString('en-US')} XP`);
    this.xpBar.style.transform = `scaleX(${to === null ? 1 : Math.min(1, Math.max(0, (xp - from) / (to - from))).toFixed(3)})`;
    text(this.xpNext, next);
    [...this.slots.children].forEach((e, i) => e.classList.toggle('on', i < keys));
    this.slots.title = `${keys} of 3 keys found`;
  }

  /** "+50 XP" above the bar. */
  gain(n: number, why: string) {
    this.keep('', `+${n} XP. ${why}`);
    const e = el('div', '', el('b', '', `+${n} XP`), why);
    this.gains.append(e);
    while (this.gains.children.length > 4) this.gains.firstElementChild!.remove();
    setTimeout(() => e.classList.add('out'), 3200);
    setTimeout(() => e.remove(), 3600);
  }

  /** One step of the tutorial, or null. */
  setTask(t: Task | null) {
    show(this.task, !!t);
    if (!t) { this.taskKey = ''; return; }
    if (this.taskKey !== t.text + this.touch) {
      this.taskKey = t.text + this.touch;
      this.taskKeys.replaceChildren(...(this.touch ? [] : (this.pad && t.pad ? t.pad[1] : t.keys.map(cap)).map((k) => el('kbd', '', k))));
      text(this.taskText, this.pad && t.pad ? t.pad[0] : t.text);
      const skip = el('small', '', this.touch ? 'Skip' : this.pad ? '' : 'Backspace skips');
      press(skip, () => this.skip());
      this.taskPips.replaceChildren(...Array.from({ length: t.n }, () => el('i')), skip);
      this.task.classList.remove('in'); void this.task.offsetWidth; this.task.classList.add('in');
    }
    [...this.taskPips.querySelectorAll('i')].forEach((e, i) => { e.style.setProperty('--p', String(i < t.i ? 1 : i === t.i ? t.p : 0)); });
  }

  /** Title card for a place. Several in a row wait their turn. A soft card is shorter and is dropped when others wait.
   *  `here` marks a card about where the player is right now. */
  announce(big: string, small: string, xp = '', soft = false, here = false) { if (!soft) this.keep('', [big, small, xp].filter(Boolean).join('. ').replace(/([.?!])\. /g, '$1 ')); if (this.arriveQ.length < 4 && !(soft && (this.arriveQ.length || this.arriveT > 0))) this.arriveQ.push({ big, small, xp, soft, here }); }

  /** A title that belongs to the small game that is on, such as the name of a hole: it does not wait, and goes with the game. */
  entitle(big: string, small: string) { this.arriveQ = [{ big, small, xp: '', soft: true, here: true, own: true }, ...this.arriveQ.filter((q) => !q.own)]; if (this.arriveT > 0) this.arriveT = Math.min(this.arriveT, 0.01); }

  /** Title cards wait while a small game is played. One that is on the screen goes. */
  hold(on: boolean) { this.held = on; if (!on) this.arriveQ = this.arriveQ.filter((q) => !q.own); if (this.arriveT > 0 && on !== this.arriveOwn) this.arriveT = Math.min(this.arriveT, 0.35); }
  private held = false;

  /** The player is suddenly elsewhere: cards about the last place are out of date. */
  moved() { this.arriveQ = this.arriveQ.filter((q) => !q.here); if (this.arriveHere) this.arriveT = Math.min(this.arriveT, 0.35); }

  tick(dt: number) {
    this.tell();
    if (this.arriveT > 0) { this.arriveT -= dt; if (this.arriveT < 0.35) this.arrive.classList.add('out'); if (this.arriveT <= 0) show(this.arrive, false); return; }
    if (this.held && !this.arriveQ[0]?.own) return;
    const q = this.arriveQ.shift();
    if (!q) return;
    this.arrive.replaceChildren(el('strong', '', q.big), el('span', '', q.small), q.xp ? el('em', '', q.xp) : '');
    this.arrive.classList.remove('out');
    this.arrive.classList.toggle('soft', q.soft);
    this.arriveHere = q.here; this.arriveOwn = !!q.own;
    show(this.arrive, true);
    this.arriveT = this.arriveQ.length ? 2.6 : q.soft ? 2.4 : 4;
  }
}
