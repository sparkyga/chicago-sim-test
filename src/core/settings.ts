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
}

export const DEFAULTS: Settings = {
  sensitivity: 1,
  invertY: false,
  fov: 72,
  viewRadius: 560,
  shadows: true,
  renderScale: 1,
};

const KEY = 'chicago-sim.settings';

export function loadSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    const s = { ...DEFAULTS };
    for (const k of Object.keys(DEFAULTS) as (keyof Settings)[])
      if (typeof raw[k] === typeof DEFAULTS[k]) (s as Record<string, unknown>)[k] = raw[k];
    return s;
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(s: Settings) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: settings last for this visit */ }
}
