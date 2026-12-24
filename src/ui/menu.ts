import type { Look } from '../core/save';
import { typing } from '../core/input';
import { cap, codeOf, onLayout } from '../core/keys';
import { earned, SLOTS, type Item } from '../game/looks';
import { KEYS } from '../game/progress';
import { VEHICLES } from '../game/vehicles';
import type { Game } from '../game/game';
import { Binder } from './binder';
import { button, el, show, text } from './dom';
import { journal } from './journal';
import type { MapBase, MapModel } from './map';
import { MapView } from './mapview';
import { kit, options } from './options';
import type { Desk, Kit } from './pages';

export type Tab = 'map' | 'garage' | 'journal' | 'look' | 'settings' | 'help';
const TABS: [Tab, string, string][] = [['map', 'Map', 'M'], ['garage', 'Garage', 'G'], ['journal', 'Journal', 'J'], ['look', 'Look', 'L'], ['settings', 'Settings', 'O'], ['help', 'Controls', 'Esc']];
const CONTROLS: [string, [string[], string][]][] = [
  ['On foot', [[['W', 'A', 'S', 'D'], 'Walk'], [['Mouse'], 'Look around'], [['Shift'], 'Run'], [['Space'], 'Jump, or climb what is in the way'], [['E'], 'Use what is in front of you'], [['T'], 'Gestures'], [['X'], 'Walk by itself'], [['Z'], 'Zoom in']]],
  ['Riding', [[['1'], 'Bike'], [['2'], 'Jetpack'], [['3'], 'Boat, near water'], [['G'], 'All vehicles'], [['E'], 'Get on or off'], [['Space'], 'Hop, brake or climb'], [['C'], 'Descend'], [['H'], 'Horn or bell'], [['F'], 'Light']]],
  ['Finding your way', [[['M'], 'Map, search and teleport'], [['J'], 'Journal and quests'], [['L'], 'Change your look'], [['V'], 'First or third person'], [['R'], 'Get unstuck'], [['N'], 'Daylight on or off'], [['K'], 'Photo mode'], [['P'], 'Hide the interface']]],
];
const FINGERS: [string, string[]][] = [
  ['Moving', ['Left thumb: walk, ride, steer. Put it down anywhere on the left.', 'Right side: drag to look around.', 'Run and Faster stay on until you tap them again.']],
  ['Buttons', ['The round buttons are what you can do right now.', 'Tap the box in the middle of the screen to use what is in front of you.', 'Rides has every vehicle. The boat needs water close by.', 'View switches between first and third person.']],
  ['Finding your way', ['Map: tap a spot, then teleport or set a waypoint. Two fingers zoom.', 'Journal: quests, places and neighborhoods.', 'Tap the clock for weather and lake, and for daylight.']],
];
const STICKS: [string, [string[], string][]] = ['Controller', [[['Left stick'], 'Walk, ride. Press it to run'], [['Right stick'], 'Look around'], [['A'], 'Jump, hop or climb'], [['X'], 'Use what is in front of you'], [['Y'], 'First or third person'], [['B'], 'Descend, stop, close'], [['LB', 'RB'], 'Horn, light'], [['Up'], 'Garage'], [['Down'], 'Journal'], [['Left'], 'Look'], [['Right'], 'Gestures'], [['Back'], 'Map'], [['Start'], 'This page']]];

/** For whoever does not know the city: how it is laid out. Below "Finding your way". */
const LAID = 'The lake is always east. The numbers under the street sign count from State and Madison, 800 to a mile, so 2400 N is three miles north.';

/** Full-screen menu with one tab per hotkey. */
export class Menu {
  readonly root = el('div', 'menu');
  readonly map: MapView;
  isOpen = false;
  tab: Tab = 'help';
  /** Runs after the menu has closed, to hand the controls back. */
  onClose: () => void = () => {};
  onOpen: () => void = () => {};
  /** The two pages with many sections. Modules add theirs through `g.pages` and `g.options`. */
  readonly journal: Binder<Desk>;
  readonly settings: Binder<Kit>;
  private panes = new Map<Tab, HTMLElement>();
  private tabs = new Map<Tab, HTMLButtonElement>();

  constructor(host: HTMLElement, private game: Game, base: MapBase, model: MapModel) {
    this.map = new MapView(base, game.atlas, model);
    const bar = el('nav', 'tabs'), row = el('div', 'tabrow');
    for (const [id, name, k] of TABS) { const b = button('', () => this.open(id)); const kbd = el('kbd', '', cap(k)); onLayout(() => text(kbd, cap(k))); b.append(name, kbd); this.tabs.set(id, b); row.append(b); }
    const back = button('', () => this.close(), 'go small back');
    back.append(el('span', 'long', 'Back to the street'), el('span', 'short', 'Close'));
    bar.append(row, back);
    this.root.append(bar);
    this.panes.set('map', this.map.el);
    for (const id of ['garage', 'journal', 'look', 'settings', 'help'] as Tab[]) this.panes.set(id, el('div', `pane ${id}`));
    this.root.append(...this.panes.values());
    const desk = (again: () => void): Desk => ({ again, close: () => this.close(), show: (x, z, label, place) => { this.open('map'); this.map.select({ x, z, label, place }, 0.8); } });
    this.journal = new Binder(this.panes.get('journal')!, 'Sections of the journal', game.pages, desk);
    this.settings = new Binder(this.panes.get('settings')!, 'Groups of settings', game.options, (again) => kit(game, desk(again)));
    journal(game); options(game);
    for (const [tab, src, b] of [['journal', game.pages, this.journal], ['settings', game.options, this.settings]] as const) { src.onOpen = (id) => this.open(tab, id); src.onAgain = (id) => { if (this.isOpen && this.tab === tab) b.again(id); }; }
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Menu');
    host.append(this.root);
    addEventListener('keydown', (e) => {
      if (!this.isOpen || e.repeat) return;
      if (e.key === 'Escape') { this.close(); e.preventDefault(); return; }
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = TABS.find(([, , k]) => `Key${k}` === codeOf(e));
      if (t) { e.preventDefault(); if (t[0] === this.tab) this.close(); else this.open(t[0]); }
    });
  }

  open(tab: Tab, section?: string) {
    const was = this.isOpen;
    if (was && tab !== this.tab) this.leave();
    this.isOpen = true;
    this.tab = tab;
    show(this.root, true);
    this.root.classList.toggle('studio', tab === 'look');
    for (const [id, p] of this.panes) show(p, id === tab);
    for (const [id, b] of this.tabs) { b.classList.toggle('on', id === tab); if (id === tab) { b.setAttribute('aria-current', 'page'); b.scrollIntoView({ inline: 'center', block: 'nearest' }); } else b.removeAttribute('aria-current'); }
    if (!was) this.onOpen();
    if (tab === 'map') this.map.opened();
    if (tab === 'garage') this.garage();
    if (tab === 'journal') this.journal.open(section);
    if (tab === 'look') this.look();
    if (tab === 'settings') this.settings.open(section);
    if (tab === 'help') this.help();
    if (tab !== 'map') this.panes.get(tab)!.scrollTop = 0;
  }
  /** Every frame, also while the world stands still. */
  tick(dt: number) { if (this.isOpen && this.tab === 'map') this.map.tick(dt); }
  /** The binder of the page that is open, if it is one. */
  get binder() { return !this.isOpen ? null : this.tab === 'journal' ? this.journal : this.tab === 'settings' ? this.settings : null; }
  private leave() { this.binder?.shut(); }

  close() { if (!this.isOpen) return; this.leave(); this.isOpen = false; show(this.root, false); this.onClose(); }

  // ---------------------------------------------------------------- garage --
  private garage() {
    const g = this.game, xp = g.store.data.xp, now = g.garage.def?.id, parked = g.garage.current?.def.id;
    this.panes.get('garage')!.replaceChildren(el('div', 'grid', ...VEHICLES.map((v, i) => {
      const open = g.unlocked(v), hide = !!v.hunt && !open, b = button('', () => { this.close(); g.garage.summon(v.id); }, 'veh');
      const im = el('img'); im.src = `${import.meta.env.BASE_URL}thumbs/${v.id}.png`; im.alt = ''; im.width = 320; im.height = 190; im.decoding = 'async';
      b.disabled = !open;
      if (hide) b.classList.add('secret');
      b.append(el('div', 'pic', im), el('div', 'vrow', el('b', '', hide ? 'Something with horns' : v.name), el('kbd', '', cap(KEYS[i][1]))), el('span', 'vsub', open ? (now === v.id ? 'Out now. Press to put it away.' : parked === v.id ? 'Parked. Press to bring it here.' : `${Math.round(v.fast * 2.237)} mph${v.kind === 'water' ? ', water only' : v.kind === 'air' || v.kind === 'pack' ? ', flies' : v.kind === 'hover' ? ', land and water' : v.kind === 'plane' ? ', from water into the air' : ''}`) : hide ? 'Behind a small locked door' : `Unlocks at ${v.xp.toLocaleString('en-US')} XP`));
      if (!open && !hide) { const f = el('i', 'meter'); f.style.setProperty('--p', String(Math.min(1, xp / v.xp))); b.append(f); }
      return b;
    })));
  }

  /** Build a page again after a choice. The keyboard keeps its place in it. */
  private again(tab: Tab, build: () => void) {
    const P = this.panes.get(tab)!, all = () => [...P.querySelectorAll<HTMLElement>('button, input, textarea')], i = all().indexOf(document.activeElement as HTMLElement);
    build();
    if (i >= 0) all()[i]?.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ look --
  private look() {
    const g = this.game, P = this.panes.get('look')!, L = g.store.data.look;
    const open = (i: Item) => earned(i.need, g.store.data);
    const set = (slot: keyof Look, id: string) => { L[slot] = id; g.store.touch(); if (slot === 'walk') g.parade(); else g.avatar.dress(L); this.again('look', () => this.look()); };
    const top = P.querySelector('.scroll')?.scrollTop ?? 0;
    const row = ([slot, name, items]: (typeof SLOTS)[number]) => {
      const cur = items.find((i) => i.id === L[slot]) ?? items[0], swatches = slot === 'skin' || slot === 'hairColor';
      return el('section', '', el('h3', '', name, el('small', '', cur.name)), el('div', swatches ? 'swatches' : 'opts', ...items.map((i) => {
        const ok = open(i), secret = !ok && (i.need!.text ?? '???') === '???', b = button(swatches ? '' : secret ? '???' : i.name, () => set(slot, i.id), i.id === cur.id ? 'on' : '');
        if (i.color && slot !== 'hair' && !secret) { const c = el('i', 'dye'); c.style.background = `#${i.color.toString(16).padStart(6, '0')}`; b.prepend(c); }
        b.setAttribute('aria-pressed', String(i.id === cur.id));
        if (swatches) b.setAttribute('aria-label', i.name);
        if (!ok) { b.disabled = true; if (!secret) b.append(el('small', '', i.need!.text!)); } else if (i.pace) b.append(el('small', '', `${Math.round(i.pace * 2.237)} mph`));
        return b;
      })), ...(slot === 'walk' ? [el('p', 'tip under', 'Running is as fast as ever.')] : []));
    };
    const mix = button('Surprise me', () => { for (const [slot, , items] of SLOTS) { if (slot === 'walk') continue; const l = items.filter(open); L[slot] = l[Math.floor(Math.random() * l.length)].id; } g.store.touch(); g.avatar.dress(L); this.again('look', () => this.look()); }, 'plain');
    // The scroller sits inside the panel: a scroller with its own background makes Chromium skip the picture behind it.
    const box = el('div', 'scroll', ...SLOTS.map(row), mix);
    P.replaceChildren(el('div', 'panel', box), el('p', 'drag', 'Drag to turn'));
    box.scrollTop = top;
  }

  /** Part of the screen that the Look tab leaves to the avatar. */
  free(): [number, number, number, number] {
    const p = this.panes.get('look')!.firstElementChild?.getBoundingClientRect(), y = this.root.firstElementChild!.getBoundingClientRect().bottom;
    if (!p || !p.width) return [0, 0, innerWidth, innerHeight];
    return p.left < 20 ? [0, y, innerWidth, Math.max(60, p.top - y)] : [0, y, p.left, innerHeight - y];
  }

  private help() {
    const g = this.game, tip = (h: string, cls: string) => (h === 'Finding your way' ? el('p', cls, LAID) : null);
    const fingers = () => FINGERS.map(([h, rows]) => el('section', '', el('h3', '', h), ...rows.map((t) => el('p', 'tip', t)), tip(h, 'tip')));
    const keys = () => [...CONTROLS, ...(g.input.padded || g.input.sees ? [STICKS] : [])].map(([h, rows]) => el('section', '', el('h3', '', h), el('dl', 'keysdl', ...rows.flatMap(([k, t]) => [el('dt', '', ...k.map((q) => el('kbd', '', cap(q)))), el('dd', '', t)])), tip(h, 'tip laid')));
    this.panes.get('help')!.replaceChildren(el('div', 'cols three', ...(g.hud.touch ? fingers() : keys())), el('div', 'row',
      button('Back to the street', () => this.close(), 'go'), button('Run the tutorial', () => { this.close(); g.tutorial.begin(); }, 'plain'),
      button('Take a picture', () => { this.close(); setTimeout(() => g.photo(), 60); }, 'plain'), button('Get unstuck', () => { this.close(); g.unstick(); }, 'plain')));
  }
}
