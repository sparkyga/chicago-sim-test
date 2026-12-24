import type { FishLog } from '../../core/save';
import type { Catch } from './odds';

/** Casimir's list: ten things to do with a rod, in any order. They count whether or not one knows about them; he strikes them out one by one when somebody comes by. */
export interface Dare { id: string; /** In his handwriting. */ say: string; /** What exactly that means. */ how: string; xp: number; /** What he says when he strikes it out. */ word: string }
export const DARES: Dare[] = [
  { id: 'cane', say: 'Five pounds, on the cane.', how: 'Land something of 5 lb or more with the cane pole', xp: 60, word: 'Five pounds, on the cane. The cane has asked for a day off.' },
  { id: 'calm', say: 'A salmon, and the line never complains.', how: 'Land a coho or chinook without ever getting into the red', xp: 80, word: 'Not a sound from the line, I hear. The salmon was less happy about it.' },
  { id: 'three', say: 'Three casts, three kinds.', how: 'Three casts in a row, a different fish on each', xp: 50, word: 'Three casts, three kinds. I did that once. It was a Tuesday and nobody saw it.' },
  { id: 'feet', say: 'One that makes up its mind at your feet.', how: 'With a lure: a strike once around', xp: 80, word: 'At your feet. The big ones think it over, like people in front of a bakery.' },
  { id: 'hole', say: 'Supper through a hole.', how: 'Land a fish through the ice', xp: 50, word: 'Through the ice, and you came back dry. That is the better half of it.' },
  { id: 'eye', say: 'A walleye, while decent people sleep.', how: 'Land a walleye between midnight and sunrise', xp: 80, word: 'A walleye, at that hour. You do know that other people sleep then.' },
  { id: 'mile', say: 'Something from the canal. They used to say nothing lives there.', how: 'Land any fish at the Wild Mile', xp: 40, word: 'From the canal. With the usual number of eyes? Good.' },
  { id: 'reef', say: 'Go where the bell is.', how: 'Land a lake trout at the buoy on the reef, a mile out', xp: 80, word: 'So you found the bell. It is lonelier out there than it looks from here. I like that about it.' },
  { id: 'hands', say: 'Put ten back by hand. I count.', how: 'Put ten fish back on one knee', xp: 40, word: 'Ten, on one knee. I did count. My own knee sends its regards.' },
  { id: 'board', say: 'A hundred inches in four minutes.', how: 'A derby of 100 inches or more', xp: 100, word: 'A hundred inches. I had to write it down. My head does not go that high before noon.' },
];
export const LAST = 'That was the list. There is no second one. Take this thermos, I have another. It is only coffee, but it is hot coffee.';

/** What has just happened, as far as the list is concerned. */
export interface Deed { fish?: Catch; rod?: string; /** The line was never in the red. */ calm?: boolean; ice?: boolean; /** Hour of the day in Chicago, and whether the sun is still to rise. */ hour?: number; dark?: boolean; mile?: boolean; reef?: boolean; /** Kinds of the last casts, one after the other. */ row?: string[]; feet?: boolean; hands?: number; inches?: number }
const RULE: Record<string, (d: Deed) => boolean> = {
  cane: (d) => !!d.fish?.kind && d.rod === 'cane' && d.fish.lb >= 5,
  calm: (d) => !!d.calm && (d.fish?.kind?.id === 'coho' || d.fish?.kind?.id === 'chinook'),
  three: (d) => { const r = (d.row ?? []).slice(-3); return r.length === 3 && new Set(r).size === 3; },
  feet: (d) => !!d.feet,
  hole: (d) => !!d.fish?.kind && !!d.ice,
  eye: (d) => d.fish?.kind?.id === 'walleye' && (d.hour ?? 12) < 12 && !!d.dark,
  mile: (d) => !!d.fish?.kind && !!d.mile,
  reef: (d) => d.fish?.kind?.id === 'laker' && !!d.reef,
  hands: (d) => (d.hands ?? 0) >= 10,
  board: (d) => (d.inches ?? 0) >= 100,
};
/** What the deed adds to the list. */
export function dare(l: FishLog, d: Deed, now: number): Dare[] { const out = DARES.filter((q) => !l.dares[q.id] && RULE[q.id](d)); for (const q of out) l.dares[q.id] = now; return out; }
/** Done, but he does not know it yet. */
export const news = (l: FishLog) => DARES.filter((q) => l.dares[q.id] && !l.struck.includes(q.id));
/** All ten are struck out: his second thermos stands beside whoever fishes. */
export const finished = (l: FishLog) => DARES.every((q) => l.struck.includes(q.id));
