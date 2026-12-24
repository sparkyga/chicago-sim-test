import { since, stamp } from '../../core/days';
import type { Store } from '../../core/save';
import type { Game } from '../../game/game';

/** One way across the lake, in hours of calm. With a wind of eight miles an hour behind it a bottle is twice as fast, and four times is the most. */
export const LEG = 10, WAY = 2 * LEG;
/** The very first answer finds a current: so many seconds of play, or until the next session. */
export const CURRENT = 15 * 60;
/** Real days between the last night and the postcard. */
export const LATER = 30;
/** Letters, and after them the postcard. */
export const LAST = 6, CARD = 7;

export interface Wind { /** Miles an hour. */ speed: number; /** Compass bearing it blows from. */ from: number }
/** The part of it that pushes east, in miles an hour. */
export const east = (w: Wind) => -Math.sin((w.from * Math.PI) / 180) * w.speed;
const pace = (behind: number) => Math.min(4, 1 + Math.max(0, behind) / 8);
/** Where the bottle is after some hours of one wind. It counts in hours of calm: the first ten are the answer on its way east, the next ten are hers coming west. */
export function sail(way: number, hours: number, w: Wind): number {
  const e = east(w);
  if (way < LEG) { const t = (LEG - way) / pace(e); if (hours <= t) return way + hours * pace(e); hours -= t; way = LEG; }
  return Math.min(WAY, way + hours * pace(-e));
}

const POINTS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export const point = (w: Wind) => POINTS[Math.round((((w.from % 360) + 360) % 360) / 45) % 8];
const CALM: Wind = { speed: 0, from: 0 }, STILL = 2.5;
/** What the wind says to somebody who has just thrown a bottle into it. `out` when the player has set another weather than there is: the mail goes by the real one, which is then out on the lake. */
export function weigh(w: Wind, out = false): string {
  if (w.speed < STILL) return `${out ? 'Out on the lake there is no wind' : 'No wind'} at all. Winnie will have to wait.`;
  const e = east(w), p = point(w), head = `${out ? 'Out on the lake the wind is' : 'Wind'} from the ${p}, ${Math.round(w.speed)} mph.`;
  if (e >= 9) return `${head} This will be quick.`;
  if (e >= 2.5) return `${head} That helps a little.`;
  if (e > -2.5) return `${head} That is good for ${p.startsWith('north') ? 'Indiana' : 'Milwaukee'}.`;
  return `${out ? `Out on the lake there is ${/^[aeiou]/.test(p) ? 'an' : 'a'} ${p}` : `${p[0].toUpperCase()}${p.slice(1)}`} wind. It may be back before it is gone.`;
}

/** Where the bottle is. Everything is kept in `counts` of the save, so it goes on after a month, on another device, and without the internet. */
export class Mail {
  /** Runs when a letter has come: which one, and whether that was while somebody was playing. */
  onCome: (n: number, now: boolean) => void = () => {};
  private store: Store;
  private wait = 0;
  private fresh = true;

  constructor(private g: Pick<Game, 'store' | 'live' | 'quests'>) { this.store = g.store; }

  private get(k: string) { return this.store.data.counts[`bottle:${k}`] ?? 0; }
  private set(k: string, v: number) { this.store.data.counts[`bottle:${k}`] = v; this.store.touch(); }

  /** Which letter it is about: the one on the beach, or the one that was answered last. */
  get n() { return Math.max(1, this.get('n')); }
  /** An answer is out there. */
  get out() { return this.get('out') === 1; }
  /** The letter in the bottle on the beach, 1 to 6, 7 is the postcard. 0: nothing there to read. */
  get here(): number {
    if (this.out) return 0;
    if (this.g.quests.has('bottle')) return !this.get('card') && since(this.store, 'bottle:end') > LATER * 24 && this.get('end') ? CARD : 0;
    return this.n === LAST && this.read >= LAST ? 0 : this.n;
  }
  /** The last letter that was opened. */
  get read() { return this.get('read'); }
  /** She has told the plan, so somebody could stand at the water and blink. */
  get planned() { return this.read >= LAST; }
  /** Which answer was given to a letter, counted from 0. */
  answer(n: number) { return Math.max(0, this.get(`a${n}`) - 1); }

  open(n: number) {
    if (n === CARD) { this.set('card', 1); return; }
    this.g.quests.step('bottle', 1); // now it has begun
    if (n > this.read) this.set('read', n);
  }
  /** Thrown: the answer to this letter is on its way. */
  send(n: number, answer: number) {
    this.set(`a${n}`, answer + 1); this.set('n', n); this.set('out', 1); this.set('way', 0); this.set('play', 0);
    this.look(); this.fresh = false;
  }
  /** The last night is over. */
  end() { stamp(this.store, 'bottle:end'); }

  /** The wind over the lake now, or the last one anybody knew. Nothing known is calm. */
  get wind(): Wind {
    const w = this.g.live.data.weather;
    if (w && this.g.live.age < 180) return { speed: w.wind, from: w.from };
    return this.get('look') ? { speed: this.get('wind'), from: this.get('from') } : CALM;
  }
  private look() { const w = this.wind; stamp(this.store, 'bottle:look'); this.set('wind', w.speed); this.set('from', w.from); }

  /** Share of the way that lies behind it: 0 to 1 out, 1 to 2 back. */
  get far() { return this.get('way') / LEG; }

  /** Call every frame while the game runs. */
  update(dt: number) {
    if (!this.out) { this.fresh = false; return; }
    const first = this.fresh;
    this.fresh = false;
    if (this.n === 1) {
      const p = this.get('play') + dt;
      this.store.data.counts['bottle:play'] = p; // saved with whatever else is
      if (first || p >= CURRENT) this.come(!first);
      return;
    }
    if (!first && (this.wait -= dt) > 0) return;
    this.wait = 20;
    // The time since the last look had the wind of the last look.
    const h = since(this.store, 'bottle:look'), way = sail(this.get('way'), Number.isFinite(h) ? h : 0, { speed: this.get('wind'), from: this.get('from') });
    this.set('way', way); this.look();
    if (way >= WAY - 1e-6) this.come(!first);
  }
  private come(now: boolean) { this.set('out', 0); this.set('n', this.n + 1); this.onCome(this.n, now); }

  /** Told once per letter that there is one. */
  get told() { return this.get('told') >= this.here; }
  tell() { this.set('told', Math.max(this.get('told'), this.here)); }

  /** Where it is, in words, for the journal. */
  get words(): string {
    const f = this.far, home = f >= 1, k = f % 1, w = this.wind, where = k < 0.12 ? (home ? 'It has just left.' : 'It is not far out yet.') : k < 0.4 ? 'About a third of the way.' : k < 0.62 ? 'About halfway.' : k < 0.88 ? 'More than half the way.' : 'Nearly there.';
    if (this.n === 1) return 'The answer is on its way across the lake. It found a current.';
    return `${home ? 'The next letter is on its way from Michigan.' : 'The answer is on its way across the lake.'} ${where} ${w.speed < STILL ? 'There is no wind.' : `The wind is from the ${point(w)}.`}`;
  }
}
