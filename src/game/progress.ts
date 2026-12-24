import { audio } from '../core/audio';
import { cap } from '../core/keys';
import type { Store } from '../core/save';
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

  /** Announce whatever has just been unlocked. */
  check() {
    if (this.quiet()) return;
    const d = this.store.data, before = d.known.length;
    VEHICLES.forEach((v, i) => {
      if (v.hunt || !v.xp || v.xp > d.xp || d.known.includes(v.id)) return;
      d.known.push(v.id);
      this.hud.say(`Unlocked: ${v.name}. ${this.hud.how(`Press ${cap(KEYS[i][1])}.`, 'It is under Rides.', 'It is in the garage.')}`, 7);
    });
    for (const [slot, , items] of SLOTS) for (const it of items) {
      const k = `${slot}:${it.id}`;
      if (!(it.need?.xp || it.need?.best) || !earned(it.need, d) || d.known.includes(k)) continue; // quests and fish bring their own news
      d.known.push(k);
      this.hud.say(`New in Look: ${it.name}.${this.hud.how(' Press L.', '')}`, 6);
    }
    for (const e of EMOTES) {
      const k = `gesture:${e.id}`;
      if (!e.need?.xp || e.need.xp > d.xp || d.known.includes(k)) continue;
      d.known.push(k);
      this.hud.say(`New gesture: ${e.name}.${this.hud.how(' Hold T.', '')}`, 6);
    }
    if (d.known.length > before) { audio.play('level'); this.store.touch(); }
  }
}
