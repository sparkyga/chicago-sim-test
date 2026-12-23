/** Progress, kept in localStorage on this machine only. */
export interface Look { skin: string; hair: string; hairColor: string; top: string; bottom: string; hat: string; glasses: string }

export interface Save {
  v: 1;
  xp: number;
  /** Names of neighborhoods and ids of places already visited. */
  hoods: string[];
  places: string[];
  quests: Record<string, number>;
  /** Best results, such as a lap time. */
  best: Record<string, number>;
  look: Look;
  /** Vehicle ids whose unlock was already announced. */
  known: string[];
  /** Treasure hunt: keys found, in any order, and whether the door is open. */
  keys: string[];
  door: boolean;
  tutorial: boolean;
  at: { x: number; z: number; yaw: number } | null;
  camera: { foot: 'first' | 'third'; ride: 'first' | 'third' };
  /** Metres covered, by way of travel. */
  far: Record<string, number>;
  counts: Record<string, number>;
}

export const FRESH: Save = {
  v: 1, xp: 0, hoods: [], places: [], quests: {}, best: {},
  look: { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'red', bottom: 'jeans', hat: 'none', glasses: 'none' },
  known: [], keys: [], door: false, tutorial: false, at: null, camera: { foot: 'first', ride: 'third' }, far: {}, counts: {},
};

const KEY = 'chicago-sim.save';

function read(): Save {
  const fresh = structuredClone(FRESH);
  try {
    const q = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!q || q.v !== 1) return fresh;
    // Take only fields of the right type, so a damaged save cannot break the start.
    for (const k of Object.keys(fresh) as (keyof Save)[]) {
      const a = q[k], b = fresh[k];
      if (a === undefined || a === null || typeof a !== (b === null ? 'object' : typeof b) || Array.isArray(a) !== Array.isArray(b)) continue;
      (fresh as unknown as Record<string, unknown>)[k] = typeof b === 'object' && b && !Array.isArray(b) ? { ...b, ...a } : a;
    }
    if (!Number.isFinite(fresh.xp) || fresh.xp < 0) fresh.xp = 0;
    if (fresh.at && ![fresh.at.x, fresh.at.z, fresh.at.yaw].every(Number.isFinite)) fresh.at = null;
    return fresh;
  } catch { return structuredClone(FRESH); }
}

export class Store {
  data: Save = read();
  private dirty = false;
  private timer = 0;

  constructor() {
    addEventListener('pagehide', () => this.flush());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.flush(); });
  }

  /** Mark as changed; written at most once a second. */
  touch() { this.dirty = true; }

  tick(dt: number) { this.timer += dt; if (this.dirty && this.timer > 1) this.flush(); }

  flush() {
    if (!this.dirty) return;
    this.dirty = false;
    this.timer = 0;
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* private mode: progress lasts for this visit */ }
  }

  reset() { this.data = structuredClone(FRESH); this.dirty = true; this.flush(); }
}
