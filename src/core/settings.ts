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
  time: 'live' | 'morning' | 'noon' | 'sunset' | 'night';
  weather: 'live' | 'clear' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'fog';
  season: 'live' | 'spring' | 'summer' | 'autumn' | 'winter';
  /** People, cars and animals: 0 none, 1 some, 2 more. */
  life: 0 | 1 | 2;
  /** The way to the waypoint: on the maps, on the ground as well, or not at all. */
  route: 'maps' | 'ground' | 'off';
  /** Pictures get a white edge with the address and the date. */
  photoFrame: boolean;
  minimap: boolean;
  /** The small map: size and zoom as a share of the usual, turning along with the player, round. */
  mapSize: number; mapZoom: number; mapTurn: boolean; mapRound: boolean;
  /** What both maps leave out: ids of `PARTS` in ui/map.ts and of layers from modules, with commas. */
  mapHide: string;
  hints: boolean;
  /** The other parts of the screen, see ui/screen.ts. */
  showSign: boolean; showGrid: boolean; showArea: boolean; showWay: boolean; showCompass: boolean; showClock: boolean; showXp: boolean; showTitles: boolean;
  showNotes: boolean; showTalk: boolean; showPrompt: boolean; showRide: boolean; showDot: boolean;
  /** Size of all that, how solid its boxes are (0.85 is as drawn), and the color of bars and marks. */
  uiScale: number; uiBack: number; uiColor: string;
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
  time: 'live',
  weather: 'live',
  season: 'live',
  life: 1,
  photoFrame: true,
  route: 'maps',
  minimap: true,
  mapSize: 1, mapZoom: 1, mapTurn: false, mapRound: false,
  mapHide: '',
  hints: true,
  showSign: true, showGrid: true, showArea: true, showWay: true, showCompass: false, showClock: true, showXp: true, showTitles: true,
  showNotes: true, showTalk: true, showPrompt: true, showRide: true, showDot: true,
  uiScale: 1, uiBack: 0.85, uiColor: '#b3ddf2',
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

export function loadSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    const s = { ...DEFAULTS, ...(handheld() ? PHONE : {}) };
    for (const k of Object.keys(DEFAULTS) as (keyof Settings)[])
      if (typeof raw[k] === typeof DEFAULTS[k]) (s as Record<string, unknown>)[k] = raw[k];
    if (raw.sway === undefined && matchMedia('(prefers-reduced-motion: reduce)').matches) s.sway = 'off';
    return s;
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(s: Settings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: settings last for this visit */ }
}
