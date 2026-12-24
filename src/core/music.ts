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
/** Seconds to go on waiting when everything that fits is among the latest eight. Then the one from longest ago may come again. */
const PATIENCE = 240;

/** How well a song goes with a moment. 0 is not at all. Whatever a song does not name does not matter; whatever it names and is true makes it
 *  likelier, the more so the fewer things it names. `loose` 1 forgives the wrong place, 2 also lets songs for fair weather be heard in any other. */
export function fit(s: Song, at: Scene, minutes: number, loose: 0 | 1 | 2 = 0): number {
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
    if (best >= 0.12) w *= (1 + (2 * best) / Math.sqrt(Object.keys(t).length)) * (k === 'sky' && !t.clear && !t.cloud ? 3 : 1); // written for this weather, which may be over in an hour
    else if (k === 'where' && (loose || race)) w *= 0.3; // a race is run wherever it is run
    else if (k === 'sky' && (loose > 1 || race) && (t.clear || t.cloud)) w *= 0.3; // but one for the rain never in the sun
    else return 0;
  }
  return w;
}

/** Whether what plays is plainly wrong now. Everything else may play to its end. */
export const wrong = (s: Song, doing: Doing) => (doing === 'race' ? !s.doing?.race : !!s.doing?.race && !s.doing[doing]);

/** What the songs come out of. */
export interface Player {
  play(s: Song): void;
  stop(seconds: number): void;
  /** The song is over, or could not be loaded. */
  readonly over: boolean;
  /** Seconds into the song. */
  readonly at: number;
  /** It was noticed that the song is over: let go of it. */
  rest?(): void;
}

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
  /** The volume is at zero: nothing new begins, and after some seconds what plays is let go. Somebody may only be dragging the slider. */
  mute = false;
  /** Nothing new begins, except in a race: an hour that has a song of its own is near. */
  hold = false;
  /** When a song is asked for, when it is really heard, when it has been heard for a while, and when nothing plays any more. */
  onStart: (s: Song) => void = () => {};
  onSound: (s: Song) => void = () => {};
  onHeard: (s: Song) => void = () => {};
  onEnd: () => void = () => {};
  private sounded = false; private told = false; private muted = 0;
  /** Stopped by hand in the middle of a race: then it stays quiet until that race is over. */
  private leave = false;

  constructor(readonly songs: Song[], private deck: Player, private has: (s: Song) => boolean, private rnd: () => number = Math.random) {}

  private span([a, b]: [number, number], night = 0) { return (a + (b - a) * this.rnd()) * (1 + 0.5 * night); }

  /** Every frame. `mine` while a place plays music of its own. */
  update(dt: number, look: () => Scene, mine = false) {
    this.played += dt;
    if (this.wait < 0) this.wait = this.span(FIRST[this.often]);
    if (this.now && !this.sounded && this.deck.at > 0.05) { this.sounded = true; this.onSound(this.now); }
    if (this.now && !this.told && this.deck.at > Math.min(20, this.now.seconds / 2)) { this.told = true; this.onHeard(this.now); }
    if (this.now && this.deck.over) this.over(this.gap(look()));
    this.muted = this.mute ? this.muted + dt : 0;
    if (!this.on && !this.chosen) { if (this.now) this.cut(1.5, this.wait); return; }
    if (this.mute) { if (this.now && this.muted > 8) this.cut(0.1, 3); if (!this.now) return; }
    if (mine) { if (this.now) this.cut(2.5, 0); this.wait = Math.max(this.wait, 25); return; }
    this.wait -= dt;
    // Looking around costs a little: only when it matters.
    if (this.now ? this.chosen || (this.tick += dt) < 0.5 : this.wait > 0 && (this.tick += dt) < 0.5) return;
    this.tick = 0;
    const at = look();
    if (this.now) { if (wrong(this.now, at.doing)) this.cut(at.doing === 'race' ? 1.8 : 4, at.doing === 'race' ? 1.2 : 60); return; }
    if (at.doing !== 'race') this.leave = false; else if (this.leave) return; else this.wait = Math.min(this.wait, 1.2);
    if (this.wait > 0 || (this.hold && at.doing !== 'race')) return;
    const s = this.pick(at, this.dry >= PATIENCE);
    if (s) this.start(s, false); else { this.wait = 30; this.dry += 30; }
  }
  private tick = 0;
  /** Seconds waited for a song that fits and was not heard lately. */
  private dry = 0;

  private gap(at: Scene) { return this.often === 'always' ? this.span(GAPS.always) : this.span(GAPS[this.often], Math.max(at.hour.night ?? 0, at.hour.late ?? 0)); }

  /** By chance, but the fitting ones more often. `again`: rather one that was heard lately than nothing. */
  pick(at: Scene, again = false): Song | null {
    const all = this.songs.filter((s) => this.has(s) || !s.disc), some = (loose: 0 | 1 | 2, late: string[]) => all.map((s) => [s, late.includes(s.id) ? 0 : fit(s, at, this.played / 60, loose)] as const).filter(([, w]) => w > 0);
    let l = some(0, this.recent);
    for (const loose of [1, 2] as const) if (!l.length) l = some(loose, this.recent);
    // Whoever wants music all the time, or is racing, does not wait for it.
    const now = at.doing === 'race' || this.often === 'always';
    if (!l.length && (again || now)) { l = some(2, []); const o = Math.min(...l.map(([s]) => this.recent.lastIndexOf(s.id))); l = l.filter(([s]) => this.recent.lastIndexOf(s.id) === o); }
    let r = this.rnd() * l.reduce((n, [, w]) => n + w, 0);
    for (const [s, w] of l) if ((r -= w) <= 0) return s;
    return l.at(-1)?.[0] ?? null;
  }

  private start(s: Song, chosen: boolean) {
    this.now = s; this.chosen = chosen; this.told = this.sounded = false; this.tick = this.dry = 0;
    this.recent = [...this.recent.filter((q) => q !== s.id), s.id].slice(-LAST);
    this.deck.play(s);
    this.onStart(s);
  }
  private end(wait: number) { this.now = null; this.chosen = false; this.wait = wait; this.onEnd(); }
  /** It came to its end by itself. If it was never heard, as without a network, it does not count, and the next try takes its time. */
  private over(wait: number) {
    const s = this.now!, heard = this.sounded;
    this.deck.rest?.();
    if (!heard) this.recent = this.recent.filter((q) => q !== s.id);
    this.end(heard ? wait : Math.max(60, wait));
  }
  private cut(seconds: number, wait: number) { this.deck.stop(seconds); this.end(wait); }

  /** Play one on purpose. */
  play(id: string) { const s = this.songs.find((q) => q.id === id); if (s) this.start(s, true); return !!s; }
  /** Whatever plays makes room, unless somebody picked it. */
  clear(seconds: number) { if (this.now && !this.chosen) this.cut(seconds, 0); }
  /** This one now, if nothing else plays. It gives way like any other. */
  cue(id: string) { const s = this.songs.find((q) => q.id === id); if (s && !this.now && this.on && !this.mute) this.start(s, false); }
  /** Something else, now: what fits, or else what was not heard for the longest time. Songs for races only when there is nothing else. */
  next(at: Scene) {
    const ago = (s: Song) => this.recent.lastIndexOf(s.id) + (s.doing?.race && at.doing !== 'race' ? 100 : 0), rest = this.songs.filter((s) => s !== this.now && (this.has(s) || !s.disc)).sort((a, b) => ago(a) - ago(b));
    const p = this.pick(at), s = p && p !== this.now ? p : rest[0];
    if (s) this.start(s, true);
    return s ?? null;
  }
  /** Quiet, and quiet for a while. */
  stop(at: Scene) { if (this.now) this.cut(1.2, 0); this.wait = Math.max(60, this.gap(at)); this.leave = at.doing === 'race'; }
}

/** One of the two players. `off` is the clock of its fade out, `src` the song it was given, `free` that the phone lets it play without a touch. */
interface Slot { el: HTMLAudioElement; g: GainNode; off: number; src: string; free: boolean; busy: boolean }
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQIAAAAAAA==';

/** Two players that can fade over each other. A song is streamed when it begins, and nothing is asked of the network before that.
 *  They have a way of their own to the loudspeaker, beside the other sounds, so they go on while the menu is open.
 *  Phones let a page play only what was first played inside a touch: `unlock` does that with a moment of silence. */
export class Deck implements Player {
  private slots: Slot[] = [];
  private i = 0;
  private wall!: BiquadFilterNode; private low!: GainNode; private out!: GainNode;
  private c: AudioContext | null = null;
  private failed = false;
  private loud = 0; private until = 0; private dull = false;
  /** Where the song was last seen moving on, and when. */
  private seen = -1; private since = 0;
  /** A song that waits a moment for its player to become quiet. */
  private soon = 0;
  /** For tests: what is going on. */
  get state() { const s = this.slots[this.i]; return { ready: !!this.c, src: s?.src ?? '', playing: !!s && !s.el.paused, time: s?.el.currentTime ?? 0, fade: s?.g.gain.value ?? 0, duck: this.low?.gain.value ?? 1, wall: this.wall?.frequency.value ?? 0, out: this.out?.gain.value ?? 0 }; }

  /** `wanted`: is there going to be music? Without it the page touches no player, and whatever else the phone is playing goes on. */
  constructor(private base: string, private wanted: () => boolean, /** What the sound goes through on its way out: the loudspeaker of a shop. */ private through?: (c: AudioContext) => { into: AudioNode; from: AudioNode }) {
    if (typeof AudioContext === 'undefined' || typeof HTMLAudioElement === 'undefined') return;
    audio.onStart.push((c) => this.open(c)); // inside the click on Start, which phones insist on
    document.addEventListener('visibilitychange', () => { if (document.hidden) for (const q of this.slots) q.el.pause(); else { const s = this.slots[this.i]; if (s?.src && !s.off) this.go(s); } });
  }

  private open(c: AudioContext) {
    if (this.c || !('createMediaElementSource' in c)) return; // sound drawn into memory has no players
    this.c = c;
    // On an iPhone: play beside the music of other apps instead of stopping it, and keep to the switch that silences the phone.
    const phone = (navigator as { audioSession?: { type: string } }).audioSession;
    if (phone) phone.type = 'ambient';
    this.wall = c.createBiquadFilter(); this.wall.type = 'lowpass'; this.wall.frequency.value = 20000; this.wall.Q.value = 0.5;
    this.low = c.createGain(); this.out = c.createGain();
    this.out.gain.value = this.loud;
    const box = this.through?.(c); this.wall.connect(this.low).connect(this.out).connect(box?.into ?? c.destination); box?.from.connect(c.destination);
    for (let i = 0; i < 2; i++) {
      const el = new Audio(), g = c.createGain(), s: Slot = { el, g, off: 0, src: '', free: false, busy: false };
      el.preload = 'none';
      c.createMediaElementSource(el).connect(g).connect(this.wall);
      el.onerror = () => { if (s.src && this.slots[this.i] === s) this.failed = true; };
      // Paused by somebody else: a key on the headset, the lock screen, a phone call. Then the song is over, or everybody would wait for it.
      el.onpause = () => { if (s.src && !s.off && !el.ended && !document.hidden && this.slots[this.i] === s) this.failed = true; };
      this.slots.push(s);
    }
    // Not every touch counts for a phone, and music may be switched on later: go on asking with each until both players are free.
    const ask = () => { if (this.wanted()) this.unlock(); };
    for (const n of ['click', 'touchend', 'keydown']) addEventListener(n, ask, { capture: true, passive: true });
    ask();
  }

  /** Call from a click. */
  unlock() {
    for (const q of this.slots) {
      if (q.free || q.busy || q.src) continue;
      q.busy = true;
      q.el.src = SILENCE;
      void q.el.play().then(() => { q.free = true; }, () => {}).then(() => { q.busy = false; });
    }
  }

  play(s: Song) {
    this.failed = false;
    if (!this.c) { this.failed = true; return; }
    this.stop(1.2);
    const c = this.c, q = this.slots[(this.i = 1 - this.i)], src = `${this.base}music/${s.id}.mp3`, begin = () => {
      this.soon = 0;
      q.g.gain.cancelScheduledValues(c.currentTime); q.g.gain.setValueAtTime(1, c.currentTime);
      q.src = src; q.el.src = src;
      this.seen = -1; this.since = c.currentTime;
      if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: document.title });
      if (!document.hidden) this.go(q);
    };
    if (!q.off) { begin(); return; }
    // The song before the last one still fades out of this player. A wave that is cut clicks: down quickly first.
    clearTimeout(q.off); q.off = 0; q.src = '';
    const g = q.g.gain, t = c.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.04);
    this.soon = window.setTimeout(begin, 60);
  }
  private go(q: Slot) { q.el.play().then(() => { q.free = true; }, (e: unknown) => { if ((e as Error)?.name !== 'AbortError' && this.slots[this.i] === q) this.failed = true; }); }

  stop(seconds: number) {
    const q = this.slots[this.i];
    if (!this.c || !q) return;
    if (this.soon) { clearTimeout(this.soon); this.soon = 0; this.drop(q); return; }
    if (!q.src || q.off) return;
    const t = this.c.currentTime, g = q.g.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + Math.max(0.03, seconds));
    q.off = window.setTimeout(() => this.drop(q), seconds * 1000 + 60);
  }
  /** A song that is over must not stay in its player: whoever comes back to the page would hear it begin again. */
  rest() { const q = this.slots[this.i]; if (q?.src && !q.off) this.drop(q); this.failed = false; }
  /** Taking the address away also ends the download. */
  private drop(q: Slot) {
    clearTimeout(q.off); q.off = 0; q.src = '';
    q.el.pause(); q.el.removeAttribute('src'); q.el.load();
    if (this.slots[this.i] === q && 'mediaSession' in navigator) navigator.mediaSession.metadata = null;
  }

  get at() { return this.slots[this.i]?.src ? this.slots[this.i].el.currentTime : 0; }
  get over() { const s = this.slots[this.i]; return this.failed || (!!s?.src && s.el.ended); }

  /** 0 to 1, with the main volume in it. */
  set volume(v: number) { this.loud = v; if (this.c) this.out.gain.setTargetAtTime(v, this.c.currentTime, 0.08); }

  /** Step back for a moment: somebody speaks, or something was won. */
  duck(seconds: number) { if (this.c) this.until = Math.max(this.until, this.c.currentTime + seconds); }

  /** Every frame. `room`: behind a wall, as when one has gone indoors. `noise`: beside an engine, where it comes up by 3 dB. */
  update(room: boolean, noise = false) {
    const c = this.c, s = this.slots[this.i];
    if (!c) return;
    // A connection that is gone without saying so.
    if (s.src && !s.off && s.el.currentTime === this.seen) { if (c.currentTime - this.since > 25) this.failed = true; } else { this.seen = s.el.currentTime; this.since = c.currentTime; }
    const back = c.currentTime < this.until, want = (back ? 0.56 : 1) * (room ? 0.63 : 1) * (noise ? 1.41 : 1);
    if (want !== this.want) { this.low.gain.setTargetAtTime(want, c.currentTime, back && !this.back ? 0.12 : 0.7); this.want = want; }
    this.back = back;
    if (room !== this.dull) { this.dull = room; this.wall.frequency.setTargetAtTime(room ? 900 : 20000, c.currentTime, 0.35); }
  }
  private want = 1; private back = false;
}
