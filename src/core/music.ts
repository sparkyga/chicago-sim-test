import { audio } from './audio';

/** The soundtrack: which song comes when (`fit`, `Jukebox`, pure and testable) and the two players it comes out of (`Deck`).
 *  The songs are made in music/, see music/README.md. What the game knows about where one is comes from game/soundtrack.ts. */

/** How much something is the case, 0 to 1. In a song: how much it belongs there. */
export type Tags = Record<string, number>;
export type Doing = 'walk' | 'ride' | 'fish' | 'game' | 'race';
export interface Song {
  id: string; title: string; seconds: number;
  /** A few dry words for the page in the journal. */
  line?: string;
  where?: Tags; hour?: Tags; sky?: Tags; days?: Tags; doing?: Tags;
  /** Minutes one has to have played before it can come. */
  after?: number;
  /** One of the friendly ones that come in the first half hour. */
  early?: boolean;
  /** 1 is normal, 0.2 a surprise. */
  rare?: number;
  /** A record that has to be found first. */
  disc?: boolean;
}
export interface Scene { where: Tags; hour: Tags; sky: Tags; days: Tags; doing: Doing }
export type Often = 'rare' | 'often' | 'always';

/** Every song there is. One file each, written by music/render.py. */
export const SONGS: Song[] = Object.entries(import.meta.glob('./songs/*.json', { eager: true, import: 'default' }) as Record<string, Omit<Song, 'id'>>)
  .map(([f, s]) => ({ ...s, id: f.replace(/^.*\/|\.json$/g, '') })).sort((a, b) => a.title.localeCompare(b.title));

/** Seconds of only the world's sounds between two songs. */
const GAPS: Record<Often, [number, number]> = { rare: [240, 600], often: [60, 300], always: [4, 12] };
/** Nothing in the first minute or two. */
const FIRST: Record<Often, [number, number]> = { rare: [120, 240], often: [70, 130], always: [3, 6] };
const LAST = 8;
/** Seconds to go on waiting when everything that fits is among the latest eight. Then the one from longest ago may come again, though never one of the last two. */
const PATIENCE = 240;

/** How well a song goes with a moment. 0 is not at all. Whatever a song does not name does not matter; whatever it names and is true makes it
 *  likelier, the more so the fewer things it names. `loose` forgives the wrong place. */
export function fit(s: Song, at: Scene, minutes: number, loose = false): number {
  const race = at.doing === 'race', d = s.doing;
  if (race ? !d?.race : d && !d[at.doing]) return 0;
  if ((s.after ?? 0) > minutes) return 0;
  let w = (s.rare ?? 1) * (d && at.doing !== 'walk' ? 1 + (2 * d[at.doing]) / Object.keys(d).length : 1);
  if (s.after && minutes > 60) w *= 1.5;
  if (s.early && minutes < 30) w *= 2;
  for (const k of ['where', 'hour', 'sky', 'days'] as const) {
    const t = s[k];
    if (!t) continue;
    let best = 0;
    for (const n in t) best = Math.max(best, t[n] * (at[k][n] ?? 0));
    if (best >= 0.12) w *= 1 + (2 * best) / Math.sqrt(Object.keys(t).length);
    else if (k === 'where' && (loose || race)) w *= 0.3; // a race is run wherever it is run
    else return 0;
  }
  return w;
}

/** Whether what plays is plainly wrong now. Everything else may play to its end. */
export const wrong = (s: Song, doing: Doing) => (doing === 'race' ? !s.doing?.race : !!s.doing?.race && !s.doing[doing]);

/** What the songs come out of. */
export interface Player { play(s: Song): void; stop(seconds: number): void; /** The song is over, or could not be loaded. */ readonly over: boolean; /** Seconds into the song. */ readonly at: number }

export class Jukebox {
  now: Song | null = null;
  /** The player chose this one, so it stays whatever happens. */
  chosen = false;
  /** Seconds until the next one. */
  wait = -1;
  /** Seconds played since the game was started. */
  played = 0;
  /** The latest songs, newest last. Never one of these again. */
  recent: string[] = [];
  on = true;
  often: Often = 'often';
  /** Once for each song that begins, and once when it has been heard for a while. */
  onStart: (s: Song) => void = () => {};
  onHeard: (s: Song) => void = () => {};
  private told = false;

  constructor(readonly songs: Song[], private deck: Player, private has: (s: Song) => boolean, private rnd: () => number = Math.random) {}

  private span([a, b]: [number, number], night = 0) { return (a + (b - a) * this.rnd()) * (1 + 0.5 * night); }

  /** Every frame. `mine` while a place plays music of its own. */
  update(dt: number, look: () => Scene, mine = false) {
    this.played += dt;
    if (this.wait < 0) this.wait = this.span(FIRST[this.often]);
    if (this.now && !this.told && this.deck.at > Math.min(20, this.now.seconds / 2)) { this.told = true; this.onHeard(this.now); }
    if (this.now && this.deck.over) this.end(this.gap(look()));
    if (!this.on && !this.chosen) { if (this.now) this.cut(1.5, this.wait); return; }
    if (mine) { if (this.now) this.cut(2.5, 0); this.wait = Math.max(this.wait, 25); return; }
    this.wait -= dt;
    // Looking around costs a little: only when it matters.
    if (this.now ? this.chosen || (this.tick += dt) < 0.5 : this.wait > 0 && (this.tick += dt) < 0.5) return;
    this.tick = 0;
    const at = look();
    if (this.now) { if (wrong(this.now, at.doing)) this.cut(at.doing === 'race' ? 1.8 : 4, at.doing === 'race' ? 1.2 : 60); return; }
    if (at.doing === 'race') this.wait = Math.min(this.wait, 1.2);
    if (this.wait > 0) return;
    const s = this.pick(at, this.dry >= PATIENCE);
    if (s) this.start(s, false); else { this.wait = 30; this.dry += 30; }
  }
  private tick = 0;
  /** Seconds waited for a song that fits and was not heard lately. */
  private dry = 0;

  private gap(at: Scene) { return this.often === 'always' ? this.span(GAPS.always) : this.span(GAPS[this.often], Math.max(at.hour.night ?? 0, at.hour.late ?? 0)); }

  /** By chance, but the fitting ones more often. `again`: rather one that was heard lately than nothing. */
  pick(at: Scene, again = false): Song | null {
    const all = this.songs.filter((s) => this.has(s) || !s.disc), some = (loose: boolean, late: string[]) => all.map((s) => [s, late.includes(s.id) ? 0 : fit(s, at, this.played / 60, loose)] as const).filter(([, w]) => w > 0);
    let l = some(false, this.recent);
    if (!l.length) l = some(true, this.recent);
    // Whoever wants music all the time, or is racing, does not wait for it.
    const now = at.doing === 'race' || this.often === 'always';
    if (!l.length && (again || now)) { l = some(true, now ? [] : this.recent.slice(-2)); const o = Math.min(...l.map(([s]) => this.recent.lastIndexOf(s.id))); l = l.filter(([s]) => this.recent.lastIndexOf(s.id) === o); }
    let r = this.rnd() * l.reduce((n, [, w]) => n + w, 0);
    for (const [s, w] of l) if ((r -= w) <= 0) return s;
    return l.at(-1)?.[0] ?? null;
  }

  private start(s: Song, chosen: boolean) {
    this.now = s; this.chosen = chosen; this.told = false; this.tick = this.dry = 0;
    this.recent = [...this.recent.filter((q) => q !== s.id), s.id].slice(-LAST);
    this.deck.play(s);
    this.onStart(s);
  }
  private end(wait: number) { this.now = null; this.chosen = false; this.wait = wait; }
  private cut(seconds: number, wait: number) { this.deck.stop(seconds); this.end(wait); }

  /** Play one on purpose. */
  play(id: string) { const s = this.songs.find((q) => q.id === id); if (s) this.start(s, true); return !!s; }
  /** Something else, now: what fits, or else what was not heard for the longest time. Songs for races only when there is nothing else. */
  next(at: Scene) {
    const ago = (s: Song) => this.recent.lastIndexOf(s.id) + (s.doing?.race && at.doing !== 'race' ? 100 : 0), rest = this.songs.filter((s) => s !== this.now && (this.has(s) || !s.disc)).sort((a, b) => ago(a) - ago(b));
    const p = this.pick(at), s = p && p !== this.now ? p : rest[0];
    if (s) this.start(s, true);
    return s ?? null;
  }
  /** Quiet, and quiet for a while. */
  stop(at: Scene) { if (this.now) this.cut(1.2, 0); this.wait = Math.max(60, this.gap(at)); }
}

const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQIAAAAAAA==';

/** Two players that can fade over each other. A song is streamed when it begins, and nothing is asked of the network before that.
 *  They have a way of their own to the loudspeaker, beside the other sounds, so they go on while the menu is open.
 *  Phones let a page play only what was first played inside a touch: `unlock` does that with a moment of silence. */
export class Deck implements Player {
  private slots: { el: HTMLAudioElement; g: GainNode; off: number; src: string; free: boolean }[] = [];
  private i = 0;
  private wall!: BiquadFilterNode; private low!: GainNode; private out!: GainNode;
  private c: AudioContext | null = null;
  private failed = false;
  private loud = 0; private until = 0; private dull = false;
  /** Where the song was last seen moving on, and when. */
  private seen = -1; private since = 0;
  /** For tests: what is going on. */
  get state() { const s = this.slots[this.i]; return { ready: !!this.c, src: s?.src ?? '', playing: !!s && !s.el.paused, time: s?.el.currentTime ?? 0, fade: s?.g.gain.value ?? 0, duck: this.low?.gain.value ?? 1, wall: this.wall?.frequency.value ?? 0, out: this.out?.gain.value ?? 0 }; }

  /** `wanted`: is there going to be music? Without it the page touches no player, and whatever else the phone is playing goes on. */
  constructor(private base: string, private wanted: () => boolean) {
    if (typeof AudioContext === 'undefined' || typeof HTMLAudioElement === 'undefined') return;
    audio.onStart.push((c) => this.open(c)); // inside the click on Start, which phones insist on
    document.addEventListener('visibilitychange', () => { const s = this.slots[this.i]; if (!s?.src) return; if (document.hidden) for (const q of this.slots) q.el.pause(); else if (!s.off) void s.el.play().catch(() => {}); });
  }

  private open(c: AudioContext) {
    this.c = c;
    // On an iPhone: play beside the music of other apps instead of stopping it, and keep to the switch that silences the phone.
    const phone = (navigator as { audioSession?: { type: string } }).audioSession;
    if (phone) phone.type = 'ambient';
    this.wall = c.createBiquadFilter(); this.wall.type = 'lowpass'; this.wall.frequency.value = 20000; this.wall.Q.value = 0.5;
    this.low = c.createGain(); this.out = c.createGain();
    this.out.gain.value = this.loud;
    this.wall.connect(this.low).connect(this.out).connect(c.destination);
    for (let i = 0; i < 2; i++) {
      const el = new Audio(), g = c.createGain(), s = { el, g, off: 0, src: '', free: false };
      el.preload = 'none';
      c.createMediaElementSource(el).connect(g).connect(this.wall);
      el.onerror = () => { if (s.src && this.slots[this.i] === s) this.failed = true; };
      // Paused by somebody else: a key on the headset, the lock screen, a phone call. Then the song is over, or everybody would wait for it.
      el.onpause = () => { if (s.src && !s.off && !el.ended && !document.hidden && this.slots[this.i] === s) this.failed = true; };
      this.slots.push(s);
    }
    if (this.wanted()) this.unlock();
  }

  /** Call from a click. */
  unlock() { for (const q of this.slots) if (!q.free) { q.free = true; if (!q.src) { q.el.src = SILENCE; void q.el.play().catch(() => {}); } } }

  play(s: Song) {
    this.failed = false;
    if (!this.c) { this.failed = true; return; }
    this.stop(this.slots[this.i].src ? 1.2 : 0);
    const q = this.slots[(this.i = 1 - this.i)], t = this.c.currentTime;
    clearTimeout(q.off); q.off = 0;
    q.g.gain.cancelScheduledValues(t); q.g.gain.setValueAtTime(1, t);
    q.src = `${this.base}music/${s.id}.mp3`;
    q.el.src = q.src;
    this.seen = -1; this.since = t;
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: document.title });
    q.el.play().catch((e: unknown) => { if ((e as Error)?.name !== 'AbortError' && this.slots[this.i] === q) this.failed = true; });
  }

  stop(seconds: number) {
    const q = this.slots[this.i];
    if (!this.c || !q?.src || q.off) return;
    const t = this.c.currentTime, g = q.g.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + Math.max(0.03, seconds));
    // Taking the address away also ends the download.
    q.off = window.setTimeout(() => { q.el.pause(); q.src = ''; q.off = 0; q.el.removeAttribute('src'); q.el.load(); }, seconds * 1000 + 60);
  }

  get at() { return this.slots[this.i]?.src ? this.slots[this.i].el.currentTime : 0; }
  get over() { const s = this.slots[this.i]; return this.failed || (!!s?.src && s.el.ended); }

  /** 0 to 1, with the main volume in it. */
  set volume(v: number) { this.loud = v; if (this.c) this.out.gain.setTargetAtTime(v, this.c.currentTime, 0.08); }

  /** Step back for a moment: somebody speaks, or something was won. */
  duck(seconds: number) { if (this.c) this.until = Math.max(this.until, this.c.currentTime + seconds); }

  /** Every frame. `room`: behind a wall, as when one has gone indoors. */
  update(room: boolean) {
    const c = this.c, s = this.slots[this.i];
    if (!c) return;
    // A connection that is gone without saying so.
    if (s.src && !s.off && s.el.currentTime === this.seen) { if (c.currentTime - this.since > 25) this.failed = true; } else { this.seen = s.el.currentTime; this.since = c.currentTime; }
    const want = (c.currentTime < this.until ? 0.56 : 1) * (room ? 0.63 : 1);
    if (want !== this.want) { this.low.gain.setTargetAtTime(want, c.currentTime, want < this.want ? 0.12 : 0.7); this.want = want; }
    if (room !== this.dull) { this.dull = room; this.wall.frequency.setTargetAtTime(room ? 900 : 20000, c.currentTime, 0.35); }
  }
  private want = 1;
}
