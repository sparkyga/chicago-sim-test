import { audio } from '../../core/audio';
import type { Game } from '../../game/game';

/** A small radio beside the field: a murmur nobody can follow, which gets louder and higher when something happens, and now and then a dry line one can read.
 *  All lines are our own. */
const LINES = {
  homer: ['Gone. The left fielder did not turn around.', 'That is a souvenir now.', 'It has left the ballpark. It did not use a gate.', 'Out of here. The pitcher asks for a new one.', 'High, far, and somebody else\'s.', 'The ivy never saw it.', 'Over the wall, with room for a sandwich.', 'That one had a window seat.'],
  far: ['{ft} feet. The rooftops are taking notes.', '{ft} feet. That is most of a city block.', '{ft} feet, and it did not look tired.', '{ft} feet. Somebody call the planning department.'],
  street: ['On the street. Mind the parked cars.', 'It went north on Kenmore.', 'A car alarm has an opinion.', 'Somebody out there is running.'],
  snow: ['Gone. They will find it in April.'],
  wall: ['Caught at the wall. Thirty rows stood up for nothing.', 'The ivy leans over to look. Caught.', 'One more sandwich and it was gone. Caught.', 'At the wall, into a glove. The wind sends its regards.'],
  strikeout: ['Strike three. The air is unhurt.', 'Three strikes. The bench looks at its shoes.', 'Struck out. That is a K for the board.', 'Strike three. It was a good look at it, though.'],
  walk: ['Ball four. A walk, and nobody is in a hurry.', 'Four wide ones. First base is that way.'],
  single: ['A clean single. Nobody got hurt.', 'Through the hole. Somebody left it open.', 'That one finds grass.'],
  double: ['Into the gap, and standing up at second.', 'Off the wall. Two bases, no hurry.'],
  caught: ['Right at somebody.', 'An easy fly. Easy for them.', 'Up, down, caught.'],
  out: ['Grounder, throw, out. As it says in the book.', 'Out at first, by a step and a half.', 'They made that look like work.'],
  foul: ['Foul. It has a new owner in row six.', 'Into the seats. That is how they get people to look up.'],
  pitcher: ['A new arm. Same old mound.', 'Somebody else throws now.'],
  hot: ['{n} of them now. Somebody check the bat.', '{n} home runs. The people on Waveland are tired.'],
  gold: ['Last out. From now on every ball is gold.'],
  start: ['Good seats left. Most of them, in fact.', 'Nobody has asked for the score yet. There is none.'],
} as const;
export type Call = keyof typeof LINES;
/** What is different where there are no seats, no ivy and no rooftops. */
export const PARK: Partial<Record<Call, readonly string[]>> = {
  homer: ['Gone. The left fielder did not turn around.', 'Over the pennants. That one was not found today.', 'Out of here. The coach asks for a new one.', 'High, far, and somebody else\'s.', 'Over the line, past the bench, into the neighborhood.', 'A dog has it now. It is the dog\'s ball.'],
  far: ['{ft} feet. That is most of a city block.', '{ft} feet, and it did not look tired.', '{ft} feet. Somebody call the planning department.'],
  wall: ['Caught at the line. One more sandwich and it was gone.', 'Caught, with one hand on the pennants.'],
  foul: ['Foul. Mind the parked cars.', 'Foul. Somebody will bring it back. Somebody always does.'],
  hot: ['{n} of them now. Somebody check the bat.', '{n} home runs. The neighbors have stopped counting and started ducking.'],
  start: ['Plenty of room today. It is a park.', 'Nobody has asked for the score yet. There is none.'],
};
/** Seconds between two lines. */
export const PAUSE = 8;

export class Radio {
  private quiet = 0; private next = 0; private rest = 0; private high = 0;
  /** Lines of each kind that have not been said yet. */
  private bag: Partial<Record<Call, string[]>> = {};
  constructor(private g: Game, private who = 'Radio', private rnd: () => number = Math.random, private own: Partial<Record<Call, readonly string[]>> = {}) {}

  /** Every frame. `level` from 0 to 1 is how well one hears it, `heat` how much there is to tell right now. */
  update(dt: number, level: number, heat = 0) {
    this.quiet = Math.max(0, this.quiet - dt);
    this.high += (heat - this.high) * (1 - Math.exp(-4 * dt));
    if (level <= 0.01 || (this.next -= dt) > 0) return;
    // A syllable, or a breath after a sentence.
    const h = this.high, r = this.rnd;
    if (--this.rest < 0 && r() < 0.5 * (1 - h)) { this.rest = 6 + Math.floor(r() * 12); this.next = 0.35 + 0.8 * r() * (1 - h); return; }
    const f = (118 + 26 * r() + 90 * h) * (this.rest < 3 ? 0.86 : 1), l = 0.075 + 0.07 * r() * (1 - 0.4 * h), v = level * (0.05 + 0.09 * h) * (0.7 + 0.3 * r());
    const vowel = [620, 880, 1240, 1650, 2100][Math.floor(r() * 5)];
    audio.tone(f, v * 3, l, 'sawtooth', 0, 0.012, f * (0.92 + 0.14 * r()), [vowel, 3.2]);
    audio.tone(f, v * 1.6, l, 'sawtooth', 0, 0.012, f, [vowel * 1.9, 5]);
    if (r() < 0.35) audio.hiss(3400, 2, v * 0.8, 0.03);
    this.next = l + 0.035 + 0.05 * r() * (1 - h);
  }

  /** Say something, unless something was said a moment ago. Words in braces are filled in. */
  say(kind: Call, words: Record<string, string | number> = {}, must = false): boolean {
    if (this.quiet > 0 && !must) return false;
    let b = this.bag[kind];
    if (!b?.length) { b = this.bag[kind] = [...(this.own[kind] ?? LINES[kind])]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } }
    this.quiet = PAUSE;
    this.g.hud.line(this.who, b.pop()!.replace(/\{(\w+)\}/g, (_, k) => String(words[k] ?? '')), 3.6);
    return true;
  }
  /** One of your own. */
  line(t: string, seconds = 3.6) { if (this.quiet > 0) return false; this.quiet = PAUSE; this.g.hud.line(this.who, t, seconds); return true; }
}
