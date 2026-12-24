/** User settings, kept in localStorage on this machine only. */
export interface Settings {
  sensitivity: number;
  invertY: boolean;
  fov: number;
  /** Radius of full-detail chunks in metres. */
  viewRadius: number;
  shadows: boolean;
  /** Multiplier on the device pixel ratio. */
  renderScale: number;
  volume: number;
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
}

export const DEFAULTS: Settings = {
  sensitivity: 1,
  invertY: false,
  fov: 72,
  viewRadius: 560,
  shadows: true,
  renderScale: 1,
  volume: 0.7,
  time: 'live',
  weather: 'live',
  season: 'live',
  life: 1,
  route: 'maps',
  minimap: true,
  hints: true,
  auto: true,
  calm: false,
};

/** A phone or tablet: fingers, and either no mouse at all or a small screen. */
export const handheld = () => matchMedia('(pointer: coarse)').matches && (!matchMedia('(any-pointer: fine)').matches || Math.min(screen.width, screen.height) < 520);
/** Lighter picture for phones, used until the player changes it. */
const PHONE: Partial<Settings> = { viewRadius: 320, renderScale: 0.8 };

const KEY = 'chicago-sim.settings';
/** What makes sense. A damaged entry must not leave the player with a view of 3 degrees and no way to see the settings. */
const RANGE: Partial<Record<keyof Settings, [number, number]>> = { sensitivity: [0.2, 3], fov: [55, 100], viewRadius: [160, 760], renderScale: [0.3, 1], volume: [0, 1], life: [0, 2] };
const ONE_OF: Partial<Record<keyof Settings, readonly unknown[]>> = { time: ['live', 'morning', 'noon', 'sunset', 'night'], weather: ['live', 'clear', 'cloudy', 'rain', 'storm', 'snow', 'fog'], season: ['live', 'spring', 'summer', 'autumn', 'winter'], route: ['maps', 'ground', 'off'] };

export function loadSettings(): Settings {
  try {
    const raw = (JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? {}) as Partial<Settings>;
    const s = { ...DEFAULTS, ...(handheld() ? PHONE : {}) };
    for (const k of Object.keys(DEFAULTS) as (keyof Settings)[])
      if (typeof raw[k] === typeof DEFAULTS[k] && (!ONE_OF[k] || ONE_OF[k].includes(raw[k]!))) (s as Record<string, unknown>)[k] = RANGE[k] ? Math.min(RANGE[k][1], Math.max(RANGE[k][0], raw[k] as number)) : raw[k];
    return s;
  } catch {
    return { ...DEFAULTS, ...(handheld() ? PHONE : {}) };
  }
}

export function saveSettings(s: Settings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: settings last for this visit */ }
}
