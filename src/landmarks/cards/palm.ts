import type { Save } from '../../core/save';
import { PLACES } from '../../game/places';

/** What Leopold reads out of a hand. All of it is true: it is in the save, on the player's head, or on the clock of the device. */
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'], ORD: Record<string, string> = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
/** "four hundred and twelve" */
export function inWords(n: number): string { n = Math.round(n); if (n <= 0) return 'no'; if (n >= 1e6) return 'too many'; if (n >= 1000) { const r = n % 1000; return `${inWords(Math.floor(n / 1000))} thousand${r ? ` ${r < 100 ? 'and ' : ''}${inWords(r)}` : ''}`; } if (n >= 100) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${inWords(n % 100)}` : ''}`; return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''); }
/** "thirty-second" */
export function nth(n: number) { const w = inWords(n), i = Math.max(w.lastIndexOf('-'), w.lastIndexOf(' ')) + 1, l = w.slice(i); return w.slice(0, i) + (ORD[l] ?? (l.endsWith('y') ? `${l.slice(0, -1)}ieth` : `${l}th`)); }
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** What one can see of somebody besides the save. */
export interface Now { /** Hour by the clock of the device. */ hour: number; rain: boolean; night: boolean }
interface Reading { id: string; /** The line, or nothing if it is not true of them. */ line: (s: Save, now: Now) => string | null | false | undefined; /** Comes before the others. */ first?: boolean }
export const READINGS: readonly Reading[] = [
  { id: 'hat', first: true, line: (s) => s.look.hat === 'hotdog' && 'I see a hat. … I am sorry. I see a hat.' },
  { id: 'boot', first: true, line: (s) => s.fish.junk.boot > 0 && 'I see water. I see patience. I see … a boot. The left one.' },
  { id: 'homer', first: true, line: (s) => s.best.homer >= 100 && `${cap(inWords(s.best.homer))} feet. You have told people.` },
  { id: 'goat', first: true, line: (s) => s.door && 'You smell a little of goat. I am not asking.' },
  { id: 'lake', line: (s) => (s.far.water ?? 0) < 50 && s.xp > 0 && 'You have never been out on the lake. It has noticed.' },
  { id: 'places', line: (s) => s.places.length > 2 && s.places.length < PLACES.length && `${cap(inWords(s.places.length))} places. You walked past the ${nth(s.places.length + 1)} twice.` },
  // Six more.
  { id: 'organ', line: (s) => s.quests.movie > 0 && 'I see an organ. It goes down into the floor. You clapped.' },
  { id: 'sausage', line: (s) => s.quests.hotdog > 0 && 'I see a sausage. I do not see ketchup. Good.' },
  { id: 'chair', line: (s) => s.quests.dibs > 0 && 'There was a lawn chair in the street. You left it there. That says a lot.' },
  { id: 'sock', line: (s) => s.quests.dryer > 0 && 'You carry two socks that belong to each other. That is rare.' },
  { id: 'hoops', line: (s) => s.best.hoops >= 3 && `${cap(inWords(s.best.hoops))} baskets in a row. The one after that we do not mention.` },
  { id: 'late', line: (_, n) => n.hour < 5 && `It is after ${n.hour ? inWords(n.hour) : 'midnight'} where you are. This is not in your hand. I have a clock.` },
  { id: 'rain', line: (_, n) => n.rain && 'You came in out of the rain. That one was free.' },
  { id: 'glasses', line: (s, n) => s.look.glasses !== 'none' && n.night && 'It is dark and you wear glasses against the sun. I did not need the hand for this.' },
];
/** For somebody without a past. */
export const NEW = ['You arrived today. That is not magic. You are looking at the ceiling.'];

/** Up to three things, those from the first half of the list before the others, and never the same three as the last time (`last` is a bit for each). */
export function read(s: Save, now: Now, last = 0, random = Math.random): { lines: string[]; mask: number } {
  const all = READINGS.flatMap((r, i) => { const l = r.line(s, now); return l ? [{ l, i, w: (r.first ? 0 : 1) + (last & (1 << i) ? 2 : 0) + random() * 0.9 }] : []; }).sort((a, b) => a.w - b.w), n = all.slice(0, 3);
  if (!n.length || (n.length === 1 && s.places.length < 3)) return { lines: [...NEW], mask: 0 };
  const mask = (l: typeof n) => l.reduce((m, r) => m | (1 << r.i), 0); if (all.length > 3 && mask(n) === last) n[2] = all[3];
  return { lines: n.map((r) => r.l), mask: mask(n) };
}
