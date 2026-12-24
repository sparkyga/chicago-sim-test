import { packSave, unpackSave, type Look } from '../core/save';
import { typing } from '../core/input';
import { saveSettings, type Settings } from '../core/settings';
import { earned, SLOTS, type Item } from '../game/looks';
import { PLACES } from '../game/places';
import { KEYS } from '../game/progress';
import { QUESTS } from '../game/quests';
import { VEHICLES } from '../game/vehicles';
import type { Game } from '../game/game';
import { clue } from '../landmarks/hunt/keys';
import { spotted, WILDLIFE } from '../landmarks/animals/kinds';
import { fishingPage } from '../landmarks/fishing/page';
import { button, el, show, text } from './dom';
import { MapView, type MapBase, type MapModel } from './map';

export type Tab = 'map' | 'garage' | 'journal' | 'look' | 'settings' | 'help';
const TABS: [Tab, string, string][] = [['map', 'Map', 'M'], ['garage', 'Garage', 'G'], ['journal', 'Journal', 'J'], ['look', 'Look', 'L'], ['settings', 'Settings', 'O'], ['help', 'Controls', 'Esc']];
const CONTROLS: [string, [string[], string][]][] = [
  ['On foot', [[['W', 'A', 'S', 'D'], 'Walk'], [['Mouse'], 'Look around'], [['Shift'], 'Run'], [['Space'], 'Jump'], [['E'], 'Use what is in front of you'], [['T'], 'Gestures'], [['X'], 'Walk by itself'], [['Z'], 'Zoom in']]],
  ['Riding', [[['1'], 'Bike'], [['2'], 'Jetpack'], [['3'], 'Boat, near water'], [['G'], 'All vehicles'], [['E'], 'Get on or off'], [['Space'], 'Hop, brake or climb'], [['C'], 'Descend'], [['H'], 'Horn or bell'], [['F'], 'Light']]],
  ['Finding your way', [[['M'], 'Map, search and teleport'], [['J'], 'Journal and quests'], [['L'], 'Change your look'], [['V'], 'First or third person'], [['R'], 'Get unstuck'], [['N'], 'Daylight on or off'], [['K'], 'Take a picture'], [['P'], 'Hide the interface']]],
];
const FINGERS: [string, string[]][] = [
  ['Moving', ['Left thumb: walk, ride, steer. Put it down anywhere on the left.', 'Right side: drag to look around.', 'Run and Faster stay on until you tap them again.']],
  ['Buttons', ['The round buttons are what you can do right now.', 'Tap the box in the middle of the screen to use what is in front of you.', 'Rides has every vehicle. The boat needs water close by.', 'View switches between first and third person.']],
  ['Finding your way', ['Map: tap a spot, then teleport or set a waypoint. Two fingers zoom.', 'Journal: quests, places and neighborhoods.', 'Tap the clock for weather, air and lake.']],
];
const STICKS: [string, [string[], string][]] = ['Controller', [[['Left stick'], 'Walk, ride. Press it to run'], [['Right stick'], 'Look around'], [['A'], 'Jump, hop or climb'], [['X'], 'Use what is in front of you'], [['Y'], 'First or third person'], [['B'], 'Descend, stop, close'], [['LB', 'RB'], 'Horn, light'], [['Up'], 'Garage'], [['Down'], 'Journal'], [['Left'], 'Look'], [['Right'], 'Gestures'], [['Back'], 'Map'], [['Start'], 'This page']]];
/** Fill the screen, where the browser allows it. */
export const fullscreen = (on: boolean) => (on ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : document.exitFullscreen()).catch(() => {});
const MILES = 1609.34, FT = 3.28084;

/** Full-screen menu with one tab per hotkey. */
export class Menu {
  readonly root = el('div', 'menu');
  readonly map: MapView;
  isOpen = false;
  tab: Tab = 'help';
  /** Runs after the menu has closed, to hand the controls back. */
  onClose: () => void = () => {};
  onOpen: () => void = () => {};
  private panes = new Map<Tab, HTMLElement>();
  private tabs = new Map<Tab, HTMLButtonElement>();
  /** Erasing takes two presses, and a double-click is only one. */
  private wipe = 0; private wipeAt = 0;

  constructor(host: HTMLElement, private game: Game, base: MapBase, model: MapModel) {
    this.map = new MapView(base, game.atlas, model);
    const bar = el('nav', 'tabs'), row = el('div', 'tabrow');
    for (const [id, name, k] of TABS) { const b = button('', () => this.open(id)); b.append(name, el('kbd', '', k)); this.tabs.set(id, b); row.append(b); }
    const back = button('', () => this.close(), 'go small back');
    back.append(el('span', 'long', 'Back to the street'), el('span', 'short', 'Close'));
    bar.append(row, back);
    this.root.append(bar);
    this.panes.set('map', this.map.el);
    for (const id of ['garage', 'journal', 'look', 'settings', 'help'] as Tab[]) this.panes.set(id, el('div', `pane ${id}`));
    this.root.append(...this.panes.values());
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Menu');
    host.append(this.root);
    addEventListener('keydown', (e) => {
      if (!this.isOpen || e.repeat) return;
      if (e.key === 'Escape') { this.close(); e.preventDefault(); return; }
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = TABS.find(([, , k]) => `Key${k}` === e.code);
      if (t) { e.preventDefault(); if (t[0] === this.tab) this.close(); else this.open(t[0]); }
    });
  }

  open(tab: Tab) {
    const was = this.isOpen;
    this.isOpen = true;
    this.tab = tab;
    show(this.root, true);
    this.root.classList.toggle('studio', tab === 'look');
    for (const [id, p] of this.panes) show(p, id === tab);
    for (const [id, b] of this.tabs) { b.classList.toggle('on', id === tab); if (id === tab) { b.setAttribute('aria-current', 'page'); b.scrollIntoView({ inline: 'center', block: 'nearest' }); } else b.removeAttribute('aria-current'); }
    if (!was) this.onOpen();
    if (tab === 'map') this.map.opened();
    if (tab === 'garage') this.garage();
    if (tab === 'journal') this.journal();
    if (tab === 'look') this.look();
    if (tab === 'settings') this.settings();
    if (tab === 'help') this.help();
    if (tab !== 'map') this.panes.get(tab)!.scrollTop = 0;
  }

  close() { if (!this.isOpen) return; this.isOpen = false; show(this.root, false); this.onClose(); }

  // ---------------------------------------------------------------- garage --
  private garage() {
    const g = this.game, xp = g.store.data.xp, now = g.garage.def?.id, parked = g.garage.current?.def.id;
    this.panes.get('garage')!.replaceChildren(el('div', 'grid', ...VEHICLES.map((v, i) => {
      const open = g.unlocked(v), hide = !!v.hunt && !open, b = button('', () => { this.close(); g.garage.summon(v.id); }, 'veh');
      const im = el('img'); im.src = `${import.meta.env.BASE_URL}thumbs/${v.id}.png`; im.alt = ''; im.width = 320; im.height = 190; im.decoding = 'async';
      b.disabled = !open;
      if (hide) b.classList.add('secret');
      b.append(el('div', 'pic', im), el('div', 'vrow', el('b', '', hide ? 'Something with horns' : v.name), el('kbd', '', KEYS[i][1])), el('span', 'vsub', open ? (now === v.id ? 'Out now. Press to put it away.' : parked === v.id ? 'Parked. Press to bring it here.' : `${Math.round(v.fast * 2.237)} mph${v.kind === 'water' ? ', water only' : v.kind === 'air' || v.kind === 'pack' ? ', flies' : v.kind === 'hover' ? ', land and water' : v.kind === 'plane' ? ', from water into the air' : ''}`) : hide ? 'Behind a small locked door' : `Unlocks at ${v.xp.toLocaleString('en-US')} XP`));
      if (!open && !hide) { const f = el('i', 'meter'); f.style.setProperty('--p', String(Math.min(1, xp / v.xp))); b.append(f); }
      return b;
    })));
  }

  // --------------------------------------------------------------- journal --
  private journal() {
    const g = this.game, d = g.store.data, P = this.panes.get('journal')!, next = g.progress.next, at = g.player;
    const seen = PLACES.filter((p) => d.places.includes(p.id)).length, jump = (x: number, z: number, label: string, place?: string) => { this.open('map'); this.map.select({ x, z, label, place }, 0.8); };
    const far = (m: number) => (m < 160 ? `${Math.round((m * FT) / 10) * 10} ft` : `${(m / MILES).toFixed(1)} mi`);
    const dist = d.far, total = (k: string) => far(dist[k] ?? 0);
    const quests = QUESTS.map((q) => {
      const done = g.quests.has(q.id), c = g.quests.count(q.id), e = el('li', done ? 'done' : '', el('div', '', el('b', '', q.secret && !done ? '???' : q.name), el('span', '', g.quests.text(q)), c && !done && !q.secret ? el('small', '', c) : null), el('em', '', done ? 'Done' : `${q.xp.toLocaleString('en-US')} XP`));
      if (q.x !== undefined && !done && !q.secret) e.append(button('Show', () => jump(q.x!, q.z!, q.name), 'plain'));
      return e;
    });
    const by = new Map<string, HTMLElement[]>();
    for (const p of PLACES) {
      const h = g.atlas.hoodAt(p.x, p.z)?.name ?? 'The lakefront', v = d.places.includes(p.id), b = button('', () => jump(p.x, p.z, p.n, p.id), v ? 'seen' : '');
      b.append(el('i', 'sw star' + (v ? ' on' : '')), el('span', '', p.n), el('small', '', far(Math.hypot(p.x - at.x, p.z - at.z))));
      by.set(h, [...(by.get(h) ?? []), b]);
    }
    const hoods = [...g.atlas.hoods].sort((a, b) => a.name.localeCompare(b.name)).map((h) => { const v = d.hoods.includes(h.name), b = button(h.name, () => jump(h.x, h.z, h.name), v ? 'chip on' : 'chip'); b.title = v ? 'Visited' : 'Not visited yet'; return b; });
    const L = g.locals, folks = L.list.map((l) => { const met = !!L.heard(l), h = g.atlas.hoodAt(l.x, l.z)?.name, b = button(met ? `${l.name}, ${l.job}` : h ? `Someone in ${h}` : 'Someone on the lakefront', () => jump(l.x, l.z, l.name), met ? 'chip on' : 'chip'); b.disabled = !met; return b; });
    const wild = WILDLIFE.map((k) => { const v = !!d.counts[`seen:${k.id}`], b = button(v ? k.name[0].toUpperCase() + k.name.slice(1) : k.hint, () => {}, v ? 'chip on' : 'chip'); b.disabled = true; b.title = v ? 'Spotted' : 'Not spotted yet'; return b; });
    const keys = d.door ? 'The small door at Wrigley Field is open.' : d.keys.length ? `${d.keys.length} of 3 old keys found. ${clue(d.keys)}` : '';
    P.replaceChildren(
      el('div', 'cols',
        el('div', '',
          el('section', 'score', el('h2', '', `${d.xp.toLocaleString('en-US')} XP`), el('p', '', next ? `${next.def.name} unlocks at ${next.def.xp.toLocaleString('en-US')}.` : 'Every vehicle that takes XP is unlocked.'), keys ? el('p', 'hunt', keys) : null),
          el('section', '', el('h3', '', `Quests, ${QUESTS.filter((q) => g.quests.has(q.id)).length} of ${QUESTS.length}`), el('ul', 'quests', ...quests)),
          g.games.list.length ? el('section', '', el('h3', '', 'Games'), el('ul', 'quests', ...g.games.list.map((q) => { const n = g.games.rounds(q.id), b = g.games.best(q.id), e = el('li', '', el('div', '', el('b', '', q.name), el('span', '', b !== undefined ? `Best: ${q.say(b)}` : n ? 'No best yet' : 'Not played yet'))); if (q.x !== undefined) e.append(button('Show', () => jump(q.x!, q.z!, q.name), 'plain')); return e; }))) : null,
          el('section', '', el('h3', '', 'Distance'), el('dl', 'stats', ...[['On foot', 'foot'], ['On wheels', 'wheels'], ['On water', 'water'], ['In the air', 'air'], ['On the L', 'rail']].flatMap(([n, k]) => [el('dt', '', n), el('dd', '', total(k))])))),
        el('div', '',
          el('section', '', el('h3', '', `Neighborhoods, ${g.atlas.hoods.filter((h) => d.hoods.includes(h.name)).length} of ${g.atlas.hoods.length}`), el('div', 'chips', ...hoods)),
          el('section', '', el('h3', '', `Wildlife, ${spotted(d.counts)} of ${WILDLIFE.length}`), el('div', 'chips', ...wild)),
          folks.length ? el('section', '', el('h3', '', `Locals, ${L.met} of ${folks.length} met`), el('div', 'chips', ...folks)) : null,
          el('section', '', el('h3', '', `Places, ${seen} of ${PLACES.length}`), el('div', 'places', ...[...by.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([h, l]) => el('div', '', el('h4', '', h), ...l)))))), fishingPage(g, () => { const y = P.scrollTop; this.journal(); P.scrollTop = y; }));
    if (g.act?.title === 'Fishing') setTimeout(() => P.querySelector('.fishlog')?.scrollIntoView());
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
    const set = (slot: keyof Look, id: string) => { L[slot] = id; g.store.touch(); g.avatar.dress(L); this.again('look', () => this.look()); };
    const top = P.querySelector('.scroll')?.scrollTop ?? 0;
    const row = ([slot, name, items]: (typeof SLOTS)[number]) => {
      const cur = items.find((i) => i.id === L[slot]) ?? items[0], swatches = slot === 'skin' || slot === 'hairColor';
      return el('section', '', el('h3', '', name, el('small', '', cur.name)), el('div', swatches ? 'swatches' : 'opts', ...items.map((i) => {
        const ok = open(i), b = button(swatches ? '' : i.name, () => set(slot, i.id), i.id === cur.id ? 'on' : '');
        if (i.color && slot !== 'hair') { const c = el('i', 'dye'); c.style.background = `#${i.color.toString(16).padStart(6, '0')}`; b.prepend(c); }
        b.setAttribute('aria-pressed', String(i.id === cur.id));
        if (swatches) b.setAttribute('aria-label', i.name);
        if (!ok) { b.disabled = true; b.append(el('small', '', i.need!.text)); }
        return b;
      })));
    };
    const mix = button('Surprise me', () => { for (const [slot, , items] of SLOTS) { const l = items.filter(open); L[slot] = l[Math.floor(Math.random() * l.length)].id; } g.store.touch(); g.avatar.dress(L); this.again('look', () => this.look()); }, 'plain');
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

  // -------------------------------------------------------------- settings --
  private settings() {
    const g = this.game, s = g.settings, P = this.panes.get('settings')!;
    const save = () => { saveSettings(s); g.applySettings(); };
    const pick = <K extends keyof Settings>(k: K, name: string, opts: [Settings[K], string][], note = '') => el('div', 'set', el('div', '', el('b', '', name), note ? el('span', '', note) : null), el('div', 'seg', ...opts.map(([v, t]) => { const b = button(t, () => { s[k] = v; save(); this.again('settings', () => this.settings()); }, s[k] === v ? 'on' : ''); b.setAttribute('aria-pressed', String(s[k] === v)); return b; })));
    const slide = (k: 'sensitivity' | 'fov' | 'volume', name: string, min: number, max: number, step: number, fmt: (v: number) => string) => {
      const i = el('input'), o = el('output', '', fmt(s[k]));
      i.type = 'range'; i.min = String(min); i.max = String(max); i.step = String(step); i.value = String(s[k]); i.setAttribute('aria-label', name);
      i.oninput = () => { s[k] = Number(i.value); text(o, fmt(s[k])); save(); };
      return el('div', 'set', el('div', '', el('b', '', name)), el('div', 'slide', i, o));
    };
    const onoff: [boolean, string][] = [[true, 'On'], [false, 'Off']], w = g.live.data.weather;
    const wipe = button(this.wipe ? 'Really erase everything' : 'Erase progress', () => { if (!this.wipe) { this.wipe = 1; this.wipeAt = performance.now(); this.settings(); setTimeout(() => { if (this.wipe) { this.wipe = 0; if (this.isOpen && this.tab === 'settings') this.again('settings', () => this.settings()); } }, 5000); } else if (performance.now() - this.wipeAt > 700) { this.wipe = 0; g.restart(); } }, this.wipe ? 'go small' : 'plain');
    P.replaceChildren(el('div', 'cols',
      el('div', '',
        el('h3', '', 'Outside'),
        pick('time', 'Time', [['live', 'Live'], ['morning', 'Morning'], ['noon', 'Midday'], ['sunset', 'Sunset'], ['night', 'Night']], 'Live follows the clock in Chicago'),
        pick('weather', 'Weather', [['live', 'Live'], ['clear', 'Clear'], ['cloudy', 'Cloudy'], ['rain', 'Rain'], ['storm', 'Storm'], ['snow', 'Snow'], ['fog', 'Fog']], w ? `From ${w.source}` : 'No live weather yet'),
        pick('season', 'Season', [['live', 'Live'], ['spring', 'Spring'], ['summer', 'Summer'], ['autumn', 'Fall'], ['winter', 'Winter']], 'Leaves and grass'),
        pick('life', 'Street life', [[0, 'Off'], [1, 'Some'], [2, 'More']], 'People, cars and animals'),
        el('h3', '', 'Sound and controls'),
        slide('volume', 'Volume', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`),
        slide('sensitivity', 'Look speed', 0.2, 3, 0.05, (v) => `${v.toFixed(2)}×`),
        pick('invertY', 'Flip up and down', onoff),
        g.hud.touch ? null : pick('flyByMouse', 'Mouse steers the seaplane', onoff, 'Off: keys fly, the mouse looks around')),
      el('div', '',
        el('h3', '', 'Picture'),
        slide('fov', 'Field of view', 55, 100, 1, (v) => `${v}°`),
        pick('viewRadius', 'Detail distance', [[320, 'Near'], [440, 'Medium'], [560, 'Far'], [760, 'Very far']]),
        pick('renderScale', 'Sharpness', [[0.6, 'Low'], [0.8, 'Medium'], [1, 'Full']]),
        pick('shadows', 'Shadows', onoff),
        pick('auto', 'Adjust by itself', onoff, 'Lowers the picture settings when it runs slowly'),
        pick('calm', 'Save battery', onoff, 'At most 30 frames a second'),
        el('h3', '', 'On screen'),
        document.fullscreenEnabled ? el('div', 'set', el('div', '', el('b', '', 'Full screen')), button(document.fullscreenElement ? 'Leave' : 'Turn on', () => { void fullscreen(!document.fullscreenElement).then(() => this.settings()); }, 'plain')) : null,
        pick('minimap', 'Small map', onoff),
        g.hud.touch ? null : pick('hints', 'Key hints', onoff),
        el('h3', '', 'Progress'),
        el('div', 'row', button('Run the tutorial', () => { this.close(); g.tutorial.begin(); }, 'plain'), button('Move to another device', () => { this.moving = !this.moving; this.again('settings', () => this.settings()); }, 'plain'), wipe),
        this.moving ? this.move() : null,
        el('p', 'fine', `Saved in this browser only.${/iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? ' Safari can forget a page after a week without a visit. An icon on the Home Screen keeps its progress.' : ''} Map data © OpenStreetMap contributors (ODbL). Buildings and neighborhoods from the City of Chicago data portal, heights from USGS LiDAR. Weather and waves by Open-Meteo.com (CC BY 4.0) or the National Weather Service. Motion capture data from mocap.cs.cmu.edu, created with funding from NSF EIA-0196217.`))));
  }

  private moving = false;
  /** Progress as a text code: the phone and the computer each keep their own. */
  private move() {
    const g = this.game, out = el('textarea', 'code'), inp = el('textarea', 'code'), note = el('p', 'fine');
    out.readOnly = true; out.rows = 3; out.setAttribute('aria-label', 'Code with your progress'); out.onfocus = () => out.select();
    inp.rows = 3; inp.placeholder = 'Paste a code from the other device'; inp.setAttribute('aria-label', 'Code from the other device'); inp.spellcheck = false;
    void packSave(g.store.data).then((t) => { out.value = t; });
    const copy = button('Copy', () => { out.select(); const ok = () => text(copy, 'Copied'); if (navigator.clipboard) void navigator.clipboard.writeText(out.value).then(ok, () => { if (document.execCommand('copy')) ok(); }); else if (document.execCommand('copy')) ok(); }, 'plain');
    let warned = 0;
    const load = button('Use this code', () => { if (performance.now() - warned < 700) return; void unpackSave(inp.value).then((s) => { if (!s) { text(note, 'That is not a complete code. Copy all of it, from CHI- to the end.'); return; } if (s.xp < g.store.data.xp && load.textContent === 'Use this code') { text(note, `This code has ${s.xp.toLocaleString('en-US')} XP. You have ${g.store.data.xp.toLocaleString('en-US')} here, and it would be replaced.`); text(load, 'Replace it'); warned = performance.now(); return; } g.store.replace(s); location.reload(); }); }, 'plain');
    return el('div', 'move', el('p', '', 'Copy this on one device, send it to yourself, and paste it on the other.'), out, copy, inp, load, note);
  }

  private help() {
    this.panes.get('help')!.replaceChildren(el('div', 'cols three', ...(this.game.hud.touch ? FINGERS.map(([h, rows]) => el('section', '', el('h3', '', h), ...rows.map((t) => el('p', 'tip', t)))) : [...CONTROLS, ...(this.game.input.padded || this.game.input.sees ? [STICKS] : [])].map(([h, rows]) => el('section', '', el('h3', '', h), el('dl', 'keysdl', ...rows.flatMap(([k, t]) => [el('dt', '', ...k.map((q) => el('kbd', '', q))), el('dd', '', t)])))))), el('div', 'row', button('Back to the street', () => this.close(), 'go'), button('Run the tutorial', () => { this.close(); this.game.tutorial.begin(); }, 'plain'), button('Take a picture', () => { this.close(); setTimeout(() => this.game.photo(), 60); }, 'plain'), button('Get unstuck', () => { this.close(); this.game.unstick(); }, 'plain')));
  }
}
