import type { Act, Game } from './game';
import { QUESTS } from './quests';

/** Places that more than one show, quest or game wants to use: the middle of each. */
export const PLACE = {
  /** Field, scoreboard and floodlights of Wrigley Field. */
  wrigley: [-462, -3128],
  /** Waveland Avenue behind the bleachers, with the firehouse. */
  waveland: [-500, -3232],
  /** The bridge at Cortland Street and the river under it. */
  cortland: [-1185, 337],
  /** Farm-in-the-Zoo. */
  farm: [1356, 306],
  /** Newport Avenue around the parking space with the lawn chair. */
  newport: [-1041, -2706],
  musicbox: [-1135, -3309],
} as const satisfies Record<string, readonly [number, number]>;
/** One of those. Another name works too: then it is the place where the player stands when it is taken. */
export type Place = keyof typeof PLACE | (string & {});

/** Metres from the place at which it is given back, because nobody is there any more. */
const LOST = 300;

/** Who may draw attention to themselves near a spot, and in which order. */
const CALLS: Record<string, { x: number; z: number; r: number; order: string[] }> = {
  // Around the start. A new game must not begin with a fair.
  beach: { x: 2067, z: 655, r: 150, order: ['fourteen', 'bottle'] },
};
/** Seconds of play, in every session and after the tutorial, before anything calls. */
const FIRST = 90;

interface Claim { who: string; x: number; z: number; /** The act it belongs to. */ act: Act | null; /** Taken in this frame: an act that begins now belongs to it. */ fresh: boolean; /** That act has just ended. */ over: boolean }

/** One thing at a time. Whoever starts something takes the place; everybody else folds chairs, hides props and offers nothing there. */
export class Claims {
  private all = new Map<string, Claim>();
  /** Seconds played in this session, without the tutorial. */
  private played = 0;
  /** Who has called before this session began, and who has asked in this one. */
  private before: Set<string>; private asked = new Set<string>();

  constructor(private g: Game) {
    this.before = new Set(Object.keys(g.store.data.counts).filter((k) => k.startsWith('call:')));
    g.each.push((dt) => this.update(dt));
  }

  /** True if the place is now theirs, also if it was already. Take it in the moment the act begins, and it is given back when that ends, however it ends.
   *  Without an act it stays theirs until `give`, or until the player is 300 m away. */
  take(place: Place, who: string): boolean {
    const c = this.all.get(place), { player: P, act } = this.g, at = (PLACE as Record<string, readonly [number, number]>)[place] ?? [P.x, P.z];
    if (c && c.who !== who) return false;
    if (!c) this.all.set(place, { who, x: at[0], z: at[1], act, fresh: true, over: false }); else c.fresh = true;
    return true;
  }

  /** Whoever cannot call at the moment, such as a lamp by day, says so, and those behind them do not wait. */
  passes(who: string, yes: boolean) { if (yes) this.off.add(who); else this.off.delete(who); }
  private off = new Set<string>();

  /** Told by the game when an act begins or ends. What was taken in this frame goes over to the act that begins now, also when that ends another one:
   *  a show may start while its player still sits on a bench. */
  acts(a: Act | null) {
    for (const [k, c] of this.all) {
      if (c.act && c.act !== a) { if (!c.fresh) { this.all.delete(k); continue; } c.act = null; c.over = true; }
      if (a && c.fresh) { c.act = a; c.fresh = c.over = false; }
    }
  }

  /** Give it back. Nothing happens if it was not theirs. */
  give(place: Place, who: string) { if (this.all.get(place)?.who === who) this.all.delete(place); }

  /** Who has it, or null. */
  by(place: Place): string | null { return this.all.get(place)?.who ?? null; }

  /** Is it free for them: nobody has it, or they do? Ask this before offering something there. */
  free(place: Place, who: string): boolean { const c = this.all.get(place); return !c || c.who === who; }

  /** May this one draw attention to itself: blink, glint, ring? `who` is the id of its quest. It may again and again once that has begun; before that
   *  not in the first 90 seconds, and not before everybody ahead of it was answered or has had their turn in an earlier session. */
  calls(where: string, who: string): boolean {
    const l = CALLS[where], { g } = this;
    if (!l) return true;
    this.asked.add(who);
    if (this.answered(who)) return true;
    if (this.played < FIRST) return false;
    for (const q of l.order) {
      if (q === who) break;
      // One that is not in the game keeps nobody waiting, nor one that cannot call now.
      if (this.off.has(q)) continue;
      if (!this.answered(q) && !this.before.has(`call:${q}`) && (this.asked.has(q) || QUESTS.some((e) => e.id === q))) return false;
    }
    const c = g.store.data.counts, k = `call:${who}`;
    if (!c[k] && Math.hypot(g.player.x - l.x, g.player.z - l.z) < l.r) { c[k] = 1; g.store.touch(); }
    return true;
  }

  /** The player has found out what was calling. Quests need not say so: one that has reached a stage or is done counts by itself. */
  answer(who: string) { const c = this.g.store.data.counts, k = `call:${who}`; if (c[k] !== 2) { c[k] = 2; this.g.store.touch(); } }
  private answered(who: string) { const q = this.g.quests; return this.g.store.data.counts[`call:${who}`] === 2 || q.has(who) || q.at(who) > 0; }

  private update(dt: number) {
    const { g } = this, P = g.player;
    if (g.input.active && g.settled && g.store.data.tutorial && !g.tutorial.running) this.played += dt;
    for (const [k, c] of this.all) { c.fresh = false; if (c.over || Math.hypot(P.x - c.x, P.z - c.z) > LOST) this.all.delete(k); }
  }
}
