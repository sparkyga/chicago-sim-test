import type { Game } from '../../game/game';
import { title } from './disc';
import { JOBS } from './spots';

/** XP for each. */
export const EACH = 25;
/** Who has found what. All of it is in `counts` of the save: `record:3` is 1 once that one has been taken, `record:3:job` once somebody else does its work. */
export class Book {
  /** Called when a record comes back. */
  readonly onBack: ((n: number) => void)[] = [];
  constructor(readonly g: Game) {}
  private get c() { return this.g.store.data.counts; }
  has(n: number) { return !!this.c[`record:${n}`]; }
  /** Everything else that has to be remembered, by name. */
  get(k: string) { return this.c[`record:${k}`] ?? 0; }
  set(k: string, v = 1) { if (this.c[`record:${k}`] === v) return; this.c[`record:${k}`] = v; this.g.store.touch(); }
  get list() { return JOBS.filter((j) => this.has(j.n)); }
  get left() { return JOBS.filter((j) => !this.has(j.n)); }
  get many() { return this.list.length; }

  /** In the hands of the player: it counts from here on, whatever happens next. */
  take(n: number) {
    if (this.has(n)) return;
    const { g } = this, first = !this.many; this.set(`${n}`);
    g.quests.step('records', this.many);
    g.progress.gain(EACH, `Record ${this.many} of 8: ${title(n)}`);
    if (first && !this.get('met')) g.hud.say('The label says: property of Maxine, 614 W Belmont. Please return.', 7);
    for (const f of this.onBack) f(n);
    g.pages.refresh('records');
  }
  /** Its song belongs to the player now. It plays at once, unless music is off. */
  play(n: number) {
    const { g } = this, M = g.music, id = JOBS[n - 1].song, fresh = M.unlock(id);
    if (!fresh && g.settings.music) M.box.play(id);
    if (!g.settings.music) g.hud.say(`${title(n)} is in the journal, under Music.`, 5);
  }
}
