import { audio } from '../../core/audio';
import { Deck, SONGS, type Player, type Song } from '../../core/music';
import type { Game } from '../../game/game';

/** Metres one hears it, and from how far it goes on to the next song. */
export const HEARD = 30, KEEPS = 46;
const { max, min } = Math;

/** The wooden loudspeaker over the shop door. It plays what has come back, one song after the other, small and quiet as such a box does. The soundtrack waits meanwhile. Before the first record it only crackles. */
export class Speaker {
  readonly deck: Player & Partial<Deck>;
  /** What it plays, or null between two songs. */
  now: Song | null = null;
  /** How far the walls have moved apart: 0 is the box over the door, 1 the hall in which it was recorded. */
  open = 0;
  private low: BiquadFilterNode | null = null; private high: BiquadFilterNode | null = null; private c: AudioContext | null = null;
  private last = -1; private wait = 2; private tick = 0; private was = -1;
  private near = 0;

  /** `songs` are the ids it has, `can` says whether there may be music at all. */
  constructor(private g: Game, private songs: () => string[], deck?: Player) {
    this.deck = deck ?? new Deck(import.meta.env.BASE_URL, () => this.near > 0 && this.songs().length > 0 && this.may, (c) => {
      const h = c.createBiquadFilter(), l = c.createBiquadFilter(), box = c.createBiquadFilter();
      h.type = 'highpass'; l.type = 'lowpass'; box.type = 'peaking'; box.frequency.value = 1150; box.Q.value = 0.8; box.gain.value = 4;
      h.connect(box).connect(l); this.c = c; this.high = h; this.low = l; this.was = -1; return { into: h, from: l };
    });
  }
  private get may() { return this.g.settings.music && this.g.settings.musicVolume > 0 && this.g.settings.volume > 0 && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData; }

  /** Play this one now. */
  play(id: string) { const s = SONGS.find((q) => q.id === id), M = this.g.music; if (!s) return; if (M.box.now) M.box.stop(M.scene()); this.now = s; this.last = this.songs().indexOf(id); this.open = 0; if (this.may) this.deck.play(s); }
  stop(seconds = 0.8) { if (!this.now) return; this.now = null; this.deck.stop(seconds); this.wait = 3; }

  /** Every frame. `d` is how far away the player is, `quiet` that something else wants to be heard. */
  update(dt: number, d: number, quiet = false) {
    const { g } = this, k = d < HEARD ? (1 - d / HEARD) ** 1.4 : 0, list = this.songs();
    const B = g.music.box, theirs = !!B.now && B.chosen; // a song that somebody picked in the journal goes first
    this.near = d < KEEPS ? 1 : 0;
    if (this.now && (d > KEEPS || quiet || theirs || !this.may)) this.stop();
    if (!this.near || quiet || !(dt > 0)) return;
    this.deck.volume = min(1, k * (0.95 + 0.25 * this.open)) * g.settings.musicVolume ** 2 * g.settings.volume * (g.inside ? 0.3 : 1);
    this.deck.update?.(false);
    if (this.now) {
      if (k > 0.02) audio.own();
      if (this.deck.over) { this.deck.rest?.(); this.now = null; this.wait = 4; }
    } else if (list.length && this.may && !theirs && d < HEARD && (this.wait -= dt) < 0) { this.last = (this.last + 1) % list.length; this.play(list[this.last]); }
    // Dust in the groove, or only a loudspeaker that is switched on and has nothing to say.
    if ((this.tick -= dt) < 0) { this.tick = 0.05 + Math.random() * (this.now ? 0.5 : 0.32); const l = k * (this.now ? 0.05 : 0.12) * (1 - 0.6 * this.open); if (l > 0.003) audio.hiss(1800 + Math.random() * 2400, 2.2, l * (0.3 + Math.random()), 0.012 + Math.random() * 0.02, 0, 0.001); if (!this.now && Math.random() < 0.05) audio.hiss(300, 0.6, k * 0.02, 0.5, 0, 0.2); }
    if (this.c && this.open !== this.was) { this.was = this.open; const e = this.open, t = this.c.currentTime; this.high!.frequency.setTargetAtTime(330 * (24 / 330) ** e, t, 0.1); this.low!.frequency.setTargetAtTime(3300 * (19000 / 3300) ** e, t, 0.1); }
  }
  get level() { return max(0, this.near); }
}
