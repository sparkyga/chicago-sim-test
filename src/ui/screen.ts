import type { Settings } from '../core/settings';
import type { Hud } from './hud';

type Flag = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];
/** A part of the screen that can be left out. `el` finds it, `keys`: only where there is a keyboard or a controller. */
export interface Part { key: Flag; name: string; note?: string; el: string; keys?: boolean }

/** Everything over the picture that is there to inform. What one needs to go on, such as a question, a race clock or the buttons on a phone, always stays. */
export const SHOWN: Part[] = [
  { key: 'showSign', name: 'Street sign', el: '.sign' },
  { key: 'showGrid', name: 'Coordinates', note: 'Where one is on the address grid', el: '.coord' },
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

/** Colors for bars, marks and what is chosen. */
export const COLORS: [string, string][] = [['#b3ddf2', 'Sky'], ['#ffd98a', 'Sun'], ['#a9e0b0', 'Prairie'], ['#ffb9c2', 'Rose'], ['#f7f5ee', 'Paper']];

/** Puts the choices of the player on the screen: what shows, how big it is, and how solid its boxes are. */
export class Screen {
  constructor(private hud: Hud, private s: Settings) { addEventListener('resize', () => this.apply()); this.apply(); }

  /** How big it can be in this window before things run into each other. */
  scale() {
    const w = innerWidth, h = innerHeight, most = this.hud.touch ? (h > w ? w / 325 : Math.min(h / 325, w / 660)) : Math.min(w / 860, h / 500);
    return Math.max(0.8, Math.min(this.s.uiScale, Math.max(1, most)));
  }

  /** Size of the small map as a share of the usual. On a phone the names beside it need their room. */
  map() { return Math.max(0.7, Math.min(this.s.mapSize, this.hud.touch ? 1.3 : 1.6)); }

  apply(root = this.hud.root) {
    const { s } = this, k = this.scale(), w = innerWidth / k, h = innerHeight / k, S = root.style, L = root.classList;
    S.setProperty('--ui', String(k)); S.setProperty('--k', String(this.map()));
    S.setProperty('--back', String(Math.round((s.uiBack / 0.85) * 100) / 100));
    S.setProperty('--accent', COLORS.some(([c]) => c === s.uiColor) ? s.uiColor : COLORS[0][0]);
    // On a phone the box in the middle is a button, so it stays.
    for (const p of SHOWN) L.toggle(`no-${p.key}`, !s[p.key] && !(p.keys && this.hud.touch));
    // How much room there is, measured in the size things have now.
    for (const n of [1360, 760]) L.toggle(`w${n}`, w <= n);
    for (const n of [640, 560, 480]) L.toggle(`h${n}`, h <= n);
  }
}
