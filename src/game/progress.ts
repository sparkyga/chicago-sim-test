import { audio } from '../core/audio';
import { cap } from '../core/keys';
import { GROWN, type Store } from '../core/save';
import type { Hud } from '../ui/hud';
import { EMOTES } from './emotes';
import { earned, SLOTS } from './looks';
import { VEHICLES } from './vehicles';

/** What the door at the ballpark gives. */
export const TOP_XP = 10000;
/** Keys that summon each vehicle, in the order of VEHICLES. */
export const KEYS: [string, string][] = [['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4'], ['Digit5', '5'], ['Digit6', '6'], ['Digit7', '7'], ['Digit8', '8'], ['Digit9', '9'], ['Digit0', '0'], ['Minus', '-'], ['Equal', '='], ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\']];

/** XP, and what it unlocks. */
export class Progress {
  constructor(private store: Store, private hud: Hud) {}

  /** While this is true, what gets unlocked is told later. */
  quiet = () => false;

  get xp() { return this.store.data.xp; }

  /** The next vehicle that XP will unlock, with the threshold before it. */
  get next() {
    const l = VEHICLES.filter((v) => !v.hunt), i = l.findIndex((v) => v.xp > this.xp);
    return i < 0 ? null : { def: l[i], from: i ? l[i - 1].xp : 0 };
  }

  /** Add XP. With no reason given it is counted without a message. */
  gain(n: number, why = '') {
    this.store.data.xp += n;
    this.store.touch();
    if (why) this.hud.gain(n, why);
    this.check();
  }

  /** Everything at once, for the treasure hunt. */
  max() {
    const d = this.store.data;
    d.xp = Math.max(d.xp, TOP_XP);
    d.known = VEHICLES.map((v) => v.id);
    this.store.touch();
  }

  /** Somebody comes back with progress from version 1: say once that there is more now. Gives a second line for a moment later, about what their XP already pays for: a phone has room for one. */
  welcome(): string {
    const d = this.store.data;
    if (!d.counts[GROWN] || this.quiet()) return '';
    delete d.counts[GROWN]; this.store.touch();
    const got: Record<'ride' | 'look' | 'move', string[]> = { ride: [], look: [], move: [] }, { hud } = this;
    this.check(got);
    // Ways of walking are new, and so is every gesture that a quest gives.
    got.look.push(...SLOTS.filter(([slot]) => slot === 'walk').flatMap(([, , items]) => items).filter((i) => i.need?.quest && d.quests[i.need.quest]).map((i) => i.name));
    got.move.push(...EMOTES.filter((e) => e.need?.quest && d.quests[e.need.quest]).map((e) => e.name));
    hud.say(`The city has grown. New quests, games and races are in the journal.${hud.how(' Press J.', '')}`, 8);
    const n = (l: string[], one: string) => (l.length ? [`${l.length} ${one}${l.length > 1 ? 's' : ''}`] : []), l = [...got.ride, ...n(got.look, 'new look'), ...n(got.move, 'new gesture')];
    return l.length ? `Already yours: ${l.join(', ')}.` : '';
  }

  /** Announce whatever has just been unlocked, or only put the names into `got`. */
  check(got?: Record<'ride' | 'look' | 'move', string[]>) {
    if (this.quiet()) return;
    const d = this.store.data, before = d.known.length;
    VEHICLES.forEach((v, i) => {
      if (v.hunt || !v.xp || v.xp > d.xp || d.known.includes(v.id)) return;
      d.known.push(v.id);
      if (got) got.ride.push(v.name); else this.hud.say(`Unlocked: ${v.name}. ${this.hud.how(`Press ${cap(KEYS[i][1])}.`, 'It is under Rides.', 'It is in the garage.')}`, 7);
    });
    for (const [slot, , items] of SLOTS) for (const it of items) {
      const k = `${slot}:${it.id}`;
      if (!(it.need?.xp || it.need?.best) || !earned(it.need, d) || d.known.includes(k)) continue; // quests and fish bring their own news
      d.known.push(k);
      if (got) got.look.push(it.name); else this.hud.say(`New in Look: ${it.name}.${this.hud.how(' Press L.', '')}`, 6);
    }
    for (const e of EMOTES) {
      const k = `gesture:${e.id}`;
      if (!e.need?.xp || e.need.xp > d.xp || d.known.includes(k)) continue;
      d.known.push(k);
      if (got) got.move.push(e.name); else this.hud.say(`New gesture: ${e.name}.${this.hud.how(' Hold T.', '')}`, 6);
    }
    if (d.known.length > before && !got) { audio.play('level'); this.store.touch(); }
  }
}
