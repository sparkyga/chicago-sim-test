/** Progress, kept in localStorage on this machine only. */
export interface Look { skin: string; hair: string; hairColor: string; top: string; bottom: string; hat: string; glasses: string; /** How one walks: a name from STYLES in anim/gait.ts. */ walk: string }

/** Fishing: lifetime numbers, the best of each kind, and what it has unlocked. */
export interface FishLog {
  casts: number; landed: number; lost: number;
  /** Days with at least one cast, and the last of them. */
  days: number; day: string;
  /** How many, longest in inches, heaviest in pounds, and when the first was landed. */
  kinds: Record<string, { n: number; len: number; lb: number; at: number }>;
  /** Boots and the like. */
  junk: Record<string, number>;
  /** Milestones, with the time they were reached. */
  got: Record<string, number>;
  rod: string;
  /** What is on the line of any rod but the cane pole. */
  tackle: 'bobber' | 'lure';
  /** Holes of one's own in the ice: x, z and which way one looks. */
  holes: [number, number, number][];
  /** Casimir's list: when each thing was done, and which of them he has struck out. */
  dares: Record<string, number>; struck: string[];
  /** Smelt: the evening they were last lifted, how many that night, and the best night. */
  smelt: { night: string; n: number; best: number };
  view: 'first' | 'third';
}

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
  /** Where the player was. With `y` it was on something above the street, such as a platform or a roof. */
  at: { x: number; z: number; yaw: number; y?: number } | null;
  /** The waypoint, and the id of the vehicle the player was on. */
  pin: { x: number; z: number; label: string; place?: string } | null;
  /** Saved spots by id, and the last ones reached through the map by the time of it. */
  pins: Record<string, { x: number; z: number; label: string; color: string; place?: string }>;
  last: Record<string, { x: number; z: number; label: string; place?: string }>;
  ride: string;
  camera: { foot: 'first' | 'third'; ride: 'first' | 'third' };
  /** Metres covered, by way of travel. */
  far: Record<string, number>;
  counts: Record<string, number>;
  /** Strips from the photo booth, one line of text each: landmarks/booth/rules.ts. They are drawn from that. */
  strips: string[];
  /** The player's own silent film, as landmarks/extra/takes.ts writes it: clothes and keys, a few hundred letters. Empty until one was shot. */
  film: string;
  fish: FishLog;
}

export const FRESH: Save = {
  v: 1, xp: 0, hoods: [], places: [], quests: {}, best: {},
  look: { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'red', bottom: 'jeans', hat: 'none', glasses: 'none', walk: 'plain' },
  known: [], keys: [], door: false, tutorial: false, at: null, pin: null, pins: {}, last: {}, ride: '', camera: { foot: 'first', ride: 'third' }, far: {}, counts: {}, strips: [], film: '',
  fish: { casts: 0, landed: 0, lost: 0, days: 0, day: '', kinds: {}, junk: {}, got: {}, rod: 'cane', tackle: 'bobber', holes: [], dares: {}, struck: [], smelt: { night: '', n: 0, best: 0 }, view: 'third' },
};

const KEY = 'chicago-sim.save', MARK = 'CHI-';
/** What version 1 does not know, kept a second time. A tab with version 1 that is still open somewhere writes the save without it. */
const SPARE = 'chicago-sim.more';
const more = ({ xp, pins, last, strips, film, look, fish: { tackle, holes, dares, struck, smelt } }: Save) => JSON.stringify({ xp, pins, last, strips, film, walk: look.walk, fish: { tackle, holes, dares, struck, smelt } });
/** Set in `counts` of a save from version 1 until the player has heard that there is more now. */
export const GROWN = 'new:v2';

/** A save as text that can be carried to another device: compressed, in letters that survive any message. */
export async function packSave(s: Save): Promise<string> {
  const z = new Response(new Blob([JSON.stringify(s)]).stream().pipeThrough(new CompressionStream('deflate-raw')));
  return MARK + btoa(String.fromCharCode(...new Uint8Array(await z.arrayBuffer()))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/** Read such a text. Null if it is not one, or is damaged. */
export async function unpackSave(t: string): Promise<Save | null> {
  try {
    const q = t.replace(/\s+/g, '');
    if (!q.startsWith(MARK)) return null;
    const b = Uint8Array.from(atob(q.slice(MARK.length).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    return check(JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()));
  } catch { return null; }
}

function read(): Save {
  try {
    const q = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (q?.fish && q.look && q.pins === undefined) try {
      const { xp, walk, fish, ...rest } = JSON.parse(localStorage.getItem(SPARE) ?? '{}');
      if (fish && q.xp >= xp) { Object.assign(q, rest); q.look.walk = walk; q.fish = { ...fish, ...q.fish }; } // with fewer XP it is another game: somebody has begun anew over there
    } catch { /* damaged: then without */ }
    return check(q) ?? structuredClone(FRESH);
  } catch { return structuredClone(FRESH); }
}

/** Lists by name that hold nothing but numbers. A word in one of them would turn up as NaN much later. */
const NUMBERS = new Set(['quests', 'best', 'far', 'counts']);

/** A clean save made from whatever was stored, or null when there is nothing usable. Only fields and entries of the
 *  right type are taken, so a damaged save cannot break the start. */
function check(q: any): Save | null {
  if (!q || q.v !== 1) return null;
  const fresh = structuredClone(FRESH) as unknown as Record<string, any>;
  for (const [k, b] of Object.entries(FRESH)) {
    const a = q[k];
    if (a === undefined || a === null || typeof a !== (b === null ? 'object' : typeof b) || Array.isArray(a) !== Array.isArray(b)) continue;
    if (Array.isArray(b)) fresh[k] = [...new Set(a.filter((e: unknown) => typeof e === 'string'))];
    else if (typeof b === 'object' && b) {
      for (const [n, v] of Object.entries(a)) {
        const w = (b as unknown as Record<string, unknown>)[n] ?? (NUMBERS.has(k) ? 0 : v);
        if (typeof v === typeof w && (typeof v !== 'number' || Number.isFinite(v)) && (typeof w !== 'object' || (v && Array.isArray(v) === (Array.isArray(w) && n in b)))) fresh[k][n] = v; // a list where names belong would lose them when it is written
      }
    } else fresh[k] = a;
  }
  const d = fresh as unknown as Save;
  if (!Number.isFinite(d.xp) || d.xp < 0) d.xp = 0;
  d.fish.struck = d.fish.struck.filter((e) => typeof e === 'string'); d.fish.holes = d.fish.holes.filter((h) => Array.isArray(h) && h.length === 3 && h.every(Number.isFinite));
  if (q.pins === undefined && q.fish) d.counts[GROWN] = 1; // a whole save of version 1, which had no saved spots: see Progress.welcome
  if (d.at && ![d.at.x, d.at.z, d.at.yaw].every(Number.isFinite)) d.at = null;
  if (d.at && !Number.isFinite(d.at.y)) delete d.at.y;
  if (d.pin && !([d.pin.x, d.pin.z].every(Number.isFinite) && typeof d.pin.label === 'string')) d.pin = null;
  for (const l of [d.pins, d.last] as Record<string, { x: number; z: number; label: string; color?: string }>[]) for (const k of Object.keys(l)) { const p = l[k]; if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z) || typeof p.label !== 'string' || (l === d.pins && !/^#[0-9a-f]{6}$/i.test(p.color ?? ''))) delete l[k]; }
  return d;
}

export class Store {
  data: Save = read();
  private dirty = false;
  private timer = 0;

  constructor() {
    // Another tab saved: go on from there, or the two would overwrite each other.
    addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { this.data = read(); this.dirty = false; } });
    const last = () => { this.onLeave(); this.flush(); };
    addEventListener('pagehide', last);
    // A page that the browser has put to sleep does not hear of other tabs. Back in front, everything of its own has long been written: read what is there now.
    const back = () => { try { if (!this.dirty && !this.over && localStorage.getItem(KEY)) this.data = read(); } catch { /* forbidden: what is in memory stays */ } };
    document.addEventListener('visibilitychange', () => { if (document.hidden) last(); else back(); });
    addEventListener('pageshow', (e) => { if (e.persisted) back(); });
  }

  /** Mark as changed; written at most once a second. */
  touch() { this.dirty = true; }

  tick(dt: number) { this.timer += dt; if (this.dirty && this.timer > 1) this.flush(); }

  /** Runs when the page goes away, for what is not written down all the time. */
  onLeave: () => void = () => {};
  /** Runs once when the browser will not keep anything: storage is full or forbidden. */
  onLost: () => void = () => {};
  private lost = false;
  private spare = '';
  /** Set once everything has been erased: whatever still wants to be written belongs to the old game. */
  private over = false;
  /** Write it down now. False when the browser refused. */
  flush(): boolean {
    if (!this.dirty || this.over) return true;
    this.dirty = false;
    this.timer = 0;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data)); this.lost = false;
      const m = more(this.data); if (m !== this.spare) try { localStorage.setItem(SPARE, m); this.spare = m; } catch { /* no room for a second copy: the save itself is written */ }
      return true;
    } catch {
      this.dirty = true; // room may be made later
      if (!this.lost) { this.lost = true; this.onLost(); }
      return false;
    }
  }

  /** Erase everything. The page has to be loaded again after this. */
  reset() { this.data = structuredClone(FRESH); this.dirty = true; if (!this.flush()) try { localStorage.removeItem(KEY); } catch { /* nothing was kept anyway */ } this.over = true; }
  /** Take over a save from another device. The page has to be loaded again after this. False, and nothing changed, when the browser will not keep it. */
  replace(s: Save): boolean { const was = this.data; this.data = s; this.dirty = true; if (this.flush()) { this.over = true; return true; } this.data = was; return false; }
}
