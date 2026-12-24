import type { Settings } from '../core/settings';

/** What a section can ask of the menu it stands in. */
export interface Desk {
  /** Build this section again, after one of its buttons has changed something. The place on the page and the keyboard focus stay. */
  again(): void;
  /** Show a spot on the big map with its card. From there one teleports or sets a waypoint. */
  show(x: number, z: number, label: string, place?: string): void;
  /** Close the menu, back to the street. */
  close(): void;
}

type Of<T> = { [K in keyof Settings]: Settings[K] extends T ? K : never }[keyof Settings];
/** What a block of the settings gets on top: rows in the style of all others. Each one reads and writes a field of `Settings`
 *  (give it a default in core/settings.ts), saves it and tells the game, so that `g.onSettings` runs. */
export interface Kit extends Desk {
  /** Buttons side by side, one of them chosen. */
  pick<K extends keyof Settings>(key: K, name: string, options: readonly (readonly [Settings[K], string])[], note?: string): HTMLElement;
  /** On and Off. */
  toggle(key: Of<boolean>, name: string, note?: string): HTMLElement;
  /** A slider. `say` puts its value into words, such as "70%". */
  slide(key: Of<number>, name: string, min: number, max: number, step: number, say: (v: number) => string, note?: string): HTMLElement;
  /** A row with anything at its right end. */
  line(name: string, control: Node | null, note?: string): HTMLElement;
}

/** A section of the journal (`g.pages`) or a block of the settings (`g.options`). */
export interface Section<D extends Desk = Desk> {
  /** Short and unique. Adding one with the same id again replaces it. */
  id: string;
  title: string;
  /** Makes the content, each time it is opened. The heading above it comes by itself, unless the content begins with an h2 or h3. */
  build(d: D): HTMLElement;
  /** Behind the name in the list, such as "3 of 12". Also in the heading and on the overview. */
  count?(): string;
  /** Put it into another section, below what is there, instead of giving it a name of its own in the list. */
  into?: string;
  /** Place in the list. The usual ids have theirs, see below. */
  order?: number;
  /** Left out while this says no. */
  when?(): boolean;
  /** The player is in the middle of this: the menu opens here. */
  now?(): boolean;
  /** Runs when the player turns to another section or closes the menu. */
  leave?(): void;
}

/** Where the usual sections stand. Whatever is not named here comes after them, in the order it was added. */
const JOURNAL: Record<string, number> = { overview: 0, quests: 10, games: 20, races: 30, finds: 40, places: 50, wildlife: 60, locals: 70, fishing: 80, music: 90, messages: 100 };
const SETTINGS: Record<string, number> = { outside: 0, sound: 10, music: 12, controls: 20, picture: 30, screen: 40, maps: 42, races: 50, progress: 100 };

/** Sections that modules have put into the journal or the settings. */
export class Sections<D extends Desk = Desk> {
  private all: Section<D>[] = [];
  /** Both are set by the menu. Without one, as in the headless tests, nothing happens. */
  onOpen: (id: string) => void = () => {};
  onAgain: (id: string) => void = () => {};
  constructor(private usual: Record<string, number>) {}

  /** Call when the module registers. */
  add(...s: Section<D>[]) { for (const q of s) { const i = this.all.findIndex((o) => o.id === q.id); if (i < 0) this.all.push(q); else this.all[i] = q; } }
  get(id: string) { return this.all.find((s) => s.id === id); }

  private rank = (s: Section<D>) => s.order ?? this.usual[s.id] ?? 95;
  /** Ask a section something. One that fails counts as no, so that the others stay. */
  asks(s: Section<D>, what: 'when' | 'now', none: boolean) { try { return s[what]?.() ?? none; } catch (e) { console.error(`section ${s.id}`, e); return false; } }
  private sorted(l: Section<D>[]) { return l.filter((s) => this.asks(s, 'when', true)).sort((a, b) => this.rank(a) - this.rank(b)); }
  /** Those with a name in the list. */
  get list() { return this.sorted(this.all.filter((s) => !s.into || !this.get(s.into))); }
  /** What others have put into a section. */
  parts(id: string) { return this.sorted(this.all.filter((s) => s.into === id)); }

  /** Open the menu at this section, for instance from a board in the world. */
  open(id: string) { this.onOpen(id); }
  /** Something it shows has changed: build it again if it is the one that is open. */
  refresh(id: string) { this.onAgain(id); }
}

export const journalSections = () => new Sections<Desk>(JOURNAL);
export const settingSections = () => new Sections<Kit>(SETTINGS);
