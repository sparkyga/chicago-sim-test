import type { Store } from '../core/save';
import type { Hud } from '../ui/hud';
import type { Progress } from './progress';

/** A small game somewhere in the city that keeps a best result. */
export interface Pastime {
  id: string; name: string;
  /** The best result in words, such as "7 baskets in a row". */
  say: (best: number) => string;
  /** Smaller is better, such as strokes on a golf course. */
  low?: boolean;
  /** Where to find one, for the map. */
  x?: number; z?: number;
  /** What to look at on arrival. */
  look?: [number, number];
  /** Every place where it can be played, if there is more than one. The best result counts for the game, wherever it was made. */
  spots?: { name: string; x: number; z: number; look?: [number, number] }[];
  /** Results for bronze, silver and gold. */
  medals?: [number, number, number];
  /** A fourth one for very few, the dark medal with the skyline. Nobody hears of it before reaching it. */
  top?: number;
  /** One more number for the journal, such as a record from before the rules changed: "best turn 12". */
  also?: () => string;
}

const FIRST = 20, RECORD = 10, PER_DAY = 3;
/** XP for a medal, once each: bronze, silver, gold, and the dark one. The same as in the races. */
const MEDAL = [0, 30, 50, 80, 100], METAL = ['', 'Bronze', 'Silver', 'Gold', 'The dark medal'];

/** Best results and the little XP that goes with them. */
export class Games {
  readonly list: Pastime[] = [];
  constructor(private store: Store, private progress: Progress, private hud: Hud) {}

  add(...p: Pastime[]) { this.list.push(...p); }
  best(id: string): number | undefined { return this.store.data.best[id]; }
  rounds(id: string) { return this.store.data.counts[`rounds:${id}`] ?? 0; }
  /** Medal for the best result: 0 none, 1 bronze, 2 silver, 3 gold, 4 the dark one. */
  medal(id: string, value = this.best(id)) { const p = this.list.find((q) => q.id === id); return value === undefined || !p?.medals ? 0 : [...p.medals, ...(p.top === undefined ? [] : [p.top])].filter((m) => (p.low ? value <= m : value >= m)).length; }

  /** A round that somebody walks out of, or that a teleport ends: what was reached so far still counts if it is the best. Nothing for a round that `result` has already seen. */
  keep(id: string, value: number) { if (value > (this.best(id) ?? 0)) this.result(id, value); }

  /** Call once at the end of a round. XP for the very first round, for each medal once, and for a new best, a few times a day at most.
   *  Returns true for a new best. */
  result(id: string, value: number): boolean {
    const p = this.list.find((q) => q.id === id)!, d = this.store.data, was = d.best[id], n = this.rounds(id), record = value > 0 && (was === undefined || (p.low ? value < was : value > was));
    d.counts[`rounds:${id}`] = n + 1;
    if (record) d.best[id] = value;
    this.store.touch();
    if (!n) this.progress.gain(FIRST, `First round: ${p.name.toLowerCase()}`);
    else if (record) {
      const day = Math.floor(Date.now() / 86400000), k = `paid:${id}`, paid = Math.floor((d.counts[k] ?? 0) / 10) === day ? (d.counts[k] ?? 0) % 10 : 0;
      if (paid < PER_DAY) { d.counts[k] = day * 10 + paid + 1; this.progress.gain(RECORD, `New best: ${p.say(value)}`); } else this.hud.say(`New best: ${p.say(value)}`);
    }
    // Every medal is paid once, also those that an older best had earned before there were any.
    const m = this.medal(id), k = `medal:${id}`, had = d.counts[k] ?? 0;
    if (m > had) { d.counts[k] = m; this.progress.gain(MEDAL.slice(had + 1, m + 1).reduce((a, b) => a + b, 0), `${METAL[m]}: ${p.name.toLowerCase()}`); }
    if (record) this.progress.check(); // clothes that a best result unlocks
    return record;
  }
}
