import { ACCENTS, type Settings } from '../core/settings';
import type { Hud } from './hud';

type Flag = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];
/** A part of the screen that can be left out. `el` finds it, `keys`: only where there is a keyboard or a controller. */
export interface Part { key: Flag; name: string; note?: string; el: string; keys?: boolean }

/** Everything over the picture that is there to inform. What one needs to go on, such as a question, a race clock or the buttons on a phone, always stays. */
export const SHOWN: Part[] = [
  { key: 'showSign', name: 'Street sign', el: '.sign' },
  { key: 'showGrid', name: 'Coordinates', note: 'Where you are on the address grid', el: '.coord' },
  { key: 'showArea', name: 'Neighborhood and place', el: '.area, .placeline' },
  { key: 'showWay', name: 'Waypoint', note: 'Distance, time and direction', el: '.way' },
  { key: 'showCompass', name: 'Compass', note: 'With the lake, the sun, the waypoint and saved pins', el: '.strip' },
  { key: 'showClock', name: 'Clock and weather', el: '.live' },
  { key: 'minimap', name: 'Small map', el: '.mini' },
  { key: 'showXp', name: 'XP', el: '.xp, .gains' },
  { key: 'showTitles', name: 'Big place names', note: 'On arrival', el: '.arrive' },
  { key: 'showNotes', name: 'Messages', el: '.note:not(.speech, .always)' },
  { key: 'showTalk', name: 'What people say', el: '.speech' },
  { key: 'showPrompt', name: 'What E does', note: 'The box in the middle', el: '.prompt', keys: true },
  { key: 'showRide', name: 'Vehicle and game panel', el: '.ride' },
  { key: 'hints', name: 'Key hints', el: '.hintline', keys: true },
  { key: 'showDot', name: 'Aiming dot', note: 'In first person', el: '.dot' },
];

const all = (on: boolean, but: Flag[] = []) => Object.fromEntries(SHOWN.map((p) => [p.key, but.includes(p.key) ? !on : on])) as Partial<Settings>;
/** Ready-made sets. They only move the switches: change one afterwards and it is your own. */
export const PRESETS: { id: string; name: string; note: string; set: Partial<Settings> }[] = [
  { id: 'usual', name: 'Usual', note: 'Everything but the compass strip.', set: all(true, ['showCompass']) },
  { id: 'all', name: 'Everything', note: 'Also the compass strip.', set: all(true) },
  { id: 'calm', name: 'Calm', note: 'Street sign, small map, waypoint, and what is said and offered.', set: all(false, ['showSign', 'minimap', 'showWay', 'showNotes', 'showTalk', 'showPrompt', 'showRide']) },
  { id: 'less', name: 'Almost nothing', note: 'Only what is said and offered, and the way to the waypoint.', set: all(false, ['showWay', 'showNotes', 'showTalk', 'showPrompt']) },
  { id: 'off', name: 'Off', note: 'Just the city. Questions, races and the buttons on a phone still show.', set: all(false) },
];
/** The set the switches stand at, or null if it is one's own. */
export const preset = (s: Settings) => PRESETS.find((p) => SHOWN.every((q) => p.set[q.key] === s[q.key])) ?? null;

export const COLORS = ACCENTS;

/** Who gives way when a window is too small for everything, the most important first: the card of the clock while a tap holds it open, questions and what a game is about, what one has to press, pictures and hints, what is being said, then the rest. */
const FIRST = '.live.open', ORDER = [FIRST, '.ring, .ask, .task, .job, .fishing, .result, .race > *, .racelights, .bases, .rocalls, .gapfeet, .lidsay div', '.prompt', '.pads button, .topkeys button', '.sight, .rushtip, .gaptip, .pinsay.on', '.note', '.live:not(.open), .ride', '.arrive', '.mini', '.sign', '.way', '.area', '.xp', '.placeline', '.song, .gains > *', '.coord', '.hintline', '.strip'];
/** The groups whose height others have to know, and what it is called in the style sheet. */
const GROUPS = { tl: '.tl', tr: '.tr', bl: '.bl', br: '.br', mid: '.mid', title: '.arrive' };

/** Puts the choices of the player on the screen: what shows, how big it is, how solid its boxes are, and that nothing lies on anything else. */
export class Screen {
  /** The compass strip. It stands in the middle at the top, or below the names where that is too narrow. */
  strip: HTMLElement | null = null;
  /** The strip is below the names. */
  side = false;
  private sizes = new ResizeObserver(() => this.room());

  constructor(private hud: Hud, private s: Settings) {
    addEventListener('resize', () => this.apply());
    // A line that rises into its place has only arrived when it is there.
    hud.root.addEventListener('animationend', () => this.clear());
    this.apply();
  }

  /** From here on, follow everything that can grow. Call it again when something new has been put on the screen. */
  watch() { this.sizes.disconnect(); this.hud.root.querySelectorAll('.corner, .corner > *, .mid, .arrive, .strip, .pads, .topkeys, .ring, .result, .race, .sight, .bases, .rocalls, .rushtip, .gapfeet, .gaptip, .pinsay, .lidsay div').forEach((e) => this.sizes.observe(e)); }

  /** How big it can be in this window before things run into each other. */
  scale() {
    const w = innerWidth, h = innerHeight, most = this.hud.touch ? (h > w ? Math.min(w / 325, h / 580) : Math.min(h / 325, w / 660)) : Math.min(w / 860, h / 500);
    return Math.max(0.8, Math.min(this.s.uiScale, Math.max(1, most)));
  }

  /** Size of the small map as a share of the usual. The names beside it, or the messages, need their room. */
  map() {
    const k = this.scale(), w = innerWidth / k, h = innerHeight / k, most = this.hud.touch ? Math.min(1.3, h > w ? (w - 250) / 86 : 1.3) : Math.min(1.6, (w / 2 - 186) / (h > 560 ? 172 : 132), (h - (this.s.showCompass && w <= 900 ? 362 : 320)) / (h > 560 ? 172 : 132));
    return Math.max(0.7, Math.min(this.s.mapSize, Math.max(1, most)));
  }

  apply(root = this.hud.root) {
    const { s } = this, k = this.scale(), w = innerWidth / k, h = innerHeight / k, S = root.style, L = root.classList;
    S.setProperty('--ui', String(k)); S.setProperty('--k', String(this.map()));
    S.setProperty('--back', String(Math.round((s.uiBack / 0.85) * 100) / 100));
    S.setProperty('--accent', COLORS.some(([c]) => c === s.uiColor) ? s.uiColor : COLORS[0][0]);
    // On a phone the box in the middle is a button, so it stays.
    for (const p of SHOWN) L.toggle(`no-${p.key}`, !s[p.key] && !(p.keys && this.hud.touch));
    // How much room there is, measured in the size things have now.
    for (const n of [1360, 820]) L.toggle(`w${n}`, w <= n);
    for (const n of [640, 560, 480]) L.toggle(`h${n}`, h <= n);
    L.toggle('big', k > 1.04);
    if (root === this.hud.root) {
      this.side = this.hud.touch || w <= 900;
      const to = this.side ? this.hud.left : root;
      if (this.strip && this.strip.parentElement !== to) to.append(this.strip);
    }
    L.toggle('side', this.side);
    if (root.isConnected) this.room(root);
  }

  /** Tell the style sheet how far the corners reach, for what stands below or between them. */
  room(root = this.hud.root) {
    for (const [n, q] of Object.entries(GROUPS)) { const t = `${root.querySelector<HTMLElement>(q)?.offsetHeight ?? 0}px`; if (root.style.getPropertyValue(`--${n}`) !== t) root.style.setProperty(`--${n}`, t); }
    this.clear(root);
  }

  /** Look again now and then: a game can move things without changing their size, and then no observer says anything. */
  tick(dt: number) { if ((this.next -= dt) < 0) { this.next = 0.5; this.clear(); } }
  private next = 0;

  /** Whatever still lies on something more important, or reaches out of the window, steps back. It keeps its place while it is away, so nothing jumps and nothing flickers. */
  clear(root = this.hud.root) {
    root.querySelectorAll('.stepped').forEach((e) => e.classList.remove('stepped'));
    const taken: DOMRect[] = [], whole = root === this.hud.root, out = (r: DOMRect) => whole && (r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1);
    for (const q of ORDER) {
      const here: DOMRect[] = [];
      for (const e of root.querySelectorAll<HTMLElement>(q)) {
        if (!e.offsetWidth || getComputedStyle(e).visibility === 'hidden') continue;
        const l = q === '.arrive' ? words(e) : [e.getBoundingClientRect()];
        if ((q !== FIRST && q !== ORDER[1] && l.some(out)) || l.some((a) => taken.some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1))) e.classList.add('stepped'); else here.push(...l);
      }
      taken.push(...here);
    }
  }
}
/** A title is as wide as its words, not as the line they could fill. */
function words(e: HTMLElement) { return [...e.children].flatMap((c) => { const r = document.createRange(); r.selectNodeContents(c); return [...r.getClientRects()]; }); }
