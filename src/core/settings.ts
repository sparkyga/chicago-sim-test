/** User settings, kept in localStorage on this machine only. */
export interface Settings {
  sensitivity: number;
  invertY: boolean;
  /** The seaplane flies where the mouse looks. Off: the mouse only looks around. */
  flyByMouse: boolean;
  fov: number;
  /** Radius of full-detail chunks in metres. */
  viewRadius: number;
  shadows: boolean;
  /** Multiplier on the device pixel ratio. */
  renderScale: number;
  volume: number;
  /** The soundtrack: on or off, its loudness, how much of the time, and a line with the title. */
  music: boolean;
  musicVolume: number;
  musicOften: 'rare' | 'often' | 'always';
  musicTitle: boolean;
  time: 'live' | 'morning' | 'noon' | 'sunset' | 'night';
  weather: 'live' | 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'fog';
  season: 'live' | 'spring' | 'summer' | 'autumn' | 'winter';
  /** People, cars and animals: 0 none, 1 some, 2 more. */
  life: 0 | 1 | 2;
  /** The way to the waypoint: on the maps, on the ground as well, or not at all. */
  route: 'maps' | 'ground' | 'off';
  minimap: boolean;
  hints: boolean;
  /** Lower the picture quality by itself when frames get slow. */
  auto: boolean;
  /** Draw at most 30 frames a second, which keeps phones and laptops cool. */
  calm: boolean;
  /** The ghost in races: one's own best run, a run at gold pace, or none. */
  raceAgainst: 'best' | 'gold' | 'off';
  /** How much the view goes with the steps, through one's own eyes. */
  sway: 'off' | 'gentle' | 'full';
}

export const DEFAULTS: Settings = {
  sensitivity: 1,
  invertY: false,
  flyByMouse: true,
  fov: 72,
  viewRadius: 560,
  shadows: true,
  renderScale: 1,
  volume: 0.7,
  music: true,
  musicVolume: 0.5,
  musicOften: 'often',
  musicTitle: true,
  time: 'live',
  weather: 'live',
  season: 'live',
  life: 1,
  route: 'maps',
  minimap: true,
  hints: true,
  auto: true,
  calm: false,
  raceAgainst: 'best',
  sway: 'gentle',
};

/** A phone or tablet: fingers, and either no mouse at all or a small screen. */
export const handheld = () => matchMedia('(pointer: coarse)').matches && (!matchMedia('(any-pointer: fine)').matches || Math.min(screen.width, screen.height) < 520);
/** Lighter picture for phones, used until the player changes it. */
const PHONE: Partial<Settings> = { viewRadius: 320, renderScale: 0.8 };

const KEY = 'chicago-sim.settings';
/** All settings of a kind, so that a new one cannot be forgotten below. */
type Of<T> = { [K in keyof Settings]: Settings[K] extends T ? K : never }[keyof Settings];
/** What makes sense. A damaged entry must not leave the player with a view of 3 degrees and no way to see the settings. */
const RANGE: Record<Of<number>, [number, number]> = { sensitivity: [0.2, 3], fov: [55, 100], viewRadius: [160, 760], renderScale: [0.3, 1], volume: [0, 1], musicVolume: [0, 1], life: [0, 2] };
const ONE_OF: Record<Of<string>, readonly unknown[]> = { time: ['live', 'morning', 'noon', 'sunset', 'night'], weather: ['live', 'clear', 'cloudy', 'rain', 'storm', 'snow', 'fog'], season: ['live', 'spring', 'summer', 'autumn', 'winter'], route: ['maps', 'ground', 'off'], sway: ['off', 'gentle', 'full'], raceAgainst: ['best', 'gold', 'off'], musicOften: ['rare', 'often', 'always'] };

export function loadSettings(): Settings {
  try {
    const raw = (JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? {}) as Partial<Settings>;
    const s = { ...DEFAULTS, ...(handheld() ? PHONE : {}) };
    for (const k of Object.keys(DEFAULTS) as (keyof Settings)[]) {
      const v = raw[k], words = ONE_OF[k as Of<string>], range = RANGE[k as Of<number>];
      if (typeof v === typeof DEFAULTS[k] && (!words || words.includes(v))) (s as Record<string, unknown>)[k] = range ? Math.min(range[1], Math.max(range[0], v as number)) : v;
    }
    if (raw.sway === undefined && matchMedia('(prefers-reduced-motion: reduce)').matches) s.sway = 'off';
    return s;
  } catch {
    return { ...DEFAULTS, ...(handheld() ? PHONE : {}) };
  }
}

export function saveSettings(s: Settings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: settings last for this visit */ }
}
