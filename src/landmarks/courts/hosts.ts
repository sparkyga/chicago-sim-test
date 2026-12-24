import type { Game } from '../../game/game';
import type { Local } from '../../game/locals';
import { WEAR, type Folk } from '../../render/people';

/** The regulars of the tennis courts. Each waits at one court and plays on every court of that place. */
export interface Host {
  /** Id of the local, and how strong they are: see `skill` in rally.ts. */
  id: string; name: string; s: number;
  /** How often they lob and drop, and how much harder than the rest of their game the first serve is. */
  lob: number; drop: number; hard?: number;
  /** Middle of the court where they wait. */
  x: number; z: number;
  /** What the pastimes call the place, and one line for the question at the net. */
  place: string; ask: string;
  /** What they say after a game: you won, you lost. And after just hitting: a long rally, a short one, one they spoiled themselves. */
  won: string[]; lost: string[]; long: string[]; short: string[]; mine: string[];
  /** Missing when somebody else has put them on the map. */
  local?: Omit<Local, 'id' | 'name' | 'x' | 'z' | 'yaw'>;
}
const folk = (skin: number, hair: number, top: number, low: number, accent: number, wear = 0): Folk => ({ skin, hair, top, low, accent, wear });

export const HOSTS: Host[] = [
  {
    id: 'irene', name: 'Irene', s: 0.1, lob: 0.05, drop: 0.01, x: 595.42, z: -3379.68, place: 'Waveland courts',
    ask: 'I have the time and the balls. What will it be?',
    won: ['The court finds for you.', 'Overruled, by a wide margin.', 'No further questions.'], lost: ['Judgment for the older party.', 'You may appeal. Same court, any day.', 'The last two were in. I saw nothing.'],
    long: ['That went on longer than some trials.', 'I had to sit down in my head.'], short: ['Brief. I like brief.', 'We will strike that one from the record.'], mine: ['Mine. I hit the net, you saw it, everybody saw it.'],
    local: { job: 'retired judge', hours: [7, 22], folk: folk(0xe3ad88, 0xa9a7a3, 0x8a93a0, 0x4f5a66, 0xd8d4c8, WEAR.cap | WEAR.longHair), lines: [
      'Thirty years on the bench, and now I call my own lines. I am hard on myself.',
      'If it is close, it was in. If it was mine, it was out. That is how one keeps friends.',
      (g) => (g.stage.conditions.snowCover > 0.25 ? 'Snow slows the ball down. At my age that is only fair.' : 'The wind comes off the lake. Aim at the net post and see what the lake makes of it.'),
      'That chair used to have an umpire in it. He retired before I did.',
    ] },
  },
  {
    id: 'dana', name: 'Dana', s: 0.3, lob: 0.08, drop: 0.04, x: -2506.76, z: -1807.91, place: 'Hamlin Park courts',
    ask: 'Points, or do we just hit a few?',
    won: ['You listened. That never happens.', 'I taught you that. I regret it a little.'], lost: ['Same time next week. Bring the backhand.', 'You know what you did wrong. So do I.'],
    long: ['Now that is what I call a lesson.', 'Nobody tell the others we can do that.'], short: ['Feet first, then the racket.', 'We work on complaining later. Again.'], mine: ['That was me. Coaches are allowed one a day.'],
  },
  {
    id: 'oskar', name: 'Oskar', s: 0.45, lob: 0.22, drop: 0.16, x: 1403.37, z: -1570.66, place: 'Diversey clay courts',
    ask: 'The clay is swept. Shall we count?',
    won: ['A little sharp at the end, but in tune.', 'You had the last word. Pianos never let me either.'], lost: ['You were flat on the low notes.', 'It is all in the touch. And the running, for you.'],
    long: ['Eighty-eight keys, and we used most of them.', 'That had a second movement.'], short: ['A false start. It happens to the best orchestras.', 'Listen to the bounce, not to me.'], mine: ['My string broke. No, it did not. I missed.'],
    local: { job: 'piano tuner', hours: [8, 21], folk: folk(0xf3cfb3, 0x7a5232, 0x6d7f72, 0xb7ae98, 0x5a5148, WEAR.vest), lines: [
      'Green clay. Crushed stone, really. It forgives knees and remembers every ball.',
      'I hit it short because I tune pianos all day. One gets tired of loud.',
      'Slide into it. If you stop dead on clay you will hear a note that is not on any piano.',
      (g) => (g.stage.conditions.rain > 0.1 ? 'Clay drinks the rain. Give it an hour. I give it none.' : 'Every ball leaves a mark here. Nobody argues. It is very un-Chicago.'),
    ] },
  },
  {
    id: 'dev', name: 'Dev', s: 0.6, lob: 0.05, drop: 0.03, hard: 0.4, x: -2351.23, z: -694.4, place: 'Indoor courts on Elston',
    ask: 'Forty minutes before I should be asleep. Play?',
    won: ['I have been awake for nineteen hours. Enjoy it.', 'Your pulse is up. Good sign.'], lost: ['Go home and sleep. That is medical advice.', 'It will hurt tomorrow. That is normal.'],
    long: ['I lost count, and I count for a living.', 'Breathe. In, and out.'], short: ['Next patient, please.', 'Fast floor. It takes everybody a while.'], mine: ['Sorry. Closed my eyes for a second.'],
  },
  {
    id: 'etta', name: 'Etta', s: 0.75, lob: 0.12, drop: 0.08, x: 1558.64, z: 1113.97, place: 'Roof courts at Clark and Germania',
    ask: 'Mind the wind, and the edge. Points?',
    won: ['You read the wind. Most people read their phones.', 'Nice view from up there, is it not?'], lost: ['I hang off that tower by a rope. This is the easy part.', 'The wind did most of it. I just asked nicely.'],
    long: ['Not one over the edge. That is a good day.', 'My arm says forty floors.'], short: ['There goes another one. Somebody on Clark Street has a dog and a lot of balls.', 'Look at the flag first.'], mine: ['A gust. I will stand by that.'],
  },
];
export const host = (id: string) => HOSTS.find((h) => h.id === id);
/** One of several lines, another one each time. */
export const pick = (l: string[], n: number) => l[n % l.length];

/** Put the ones on the map that nobody else has. The hall and the roof bring theirs along when they are built. */
export function settle(g: Game, at: (h: Host) => { x: number; z: number; yaw: number; y?: number } | null) {
  for (const h of HOSTS) { const p = h.local && at(h); if (p) g.locals.add({ id: h.id, name: h.name, ...h.local!, ...p }); }
}
