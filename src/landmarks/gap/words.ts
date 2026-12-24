import type { Voice } from '../../core/murmur';
import type { Outcome } from './drive';

/** Stosh, bridge tender since before the bridge stopped opening. Dry, slow, never surprised. */
export const STOSH: Voice = { hz: 104, quick: 0.86, rough: 0.35 };
export const NAME = 'Stosh';

/** The first time, and what is said when it is over. */
export const FIRST = ['Who rang. That bell means open.', 'It has meant open since 1902.'];
export const DONE = 'Forty years I have waited for that. Ring any time.', CAB_THERE = 'There is a cab on the west side. It was towed in 1987. Nobody came.';
export const AFTER = ['One more duck than last time. I write that down.', 'The ducks tell each other. That is my theory.', 'Every time one more. The city pays me per opening, not per duck.', 'A family now. Next year they will want a ferry.', 'I have run out of lines in the duck column.'];
export const OFF = ['Get off the bridge first.', 'You are standing on it.', 'It opens in the middle. You are in the middle.'], YOURS = 'Move that thing off the bridge first.', WAIT = 'There is somebody on it. We wait.';
export const RACE = 'There is a race on the river. Boats first.', BUSY = 'Not now. The bridge is in use.';

const say = (l: string[], n: number) => l[Math.floor(n) % l.length], ft = (m: number) => Math.max(1, Math.round(m * 3.28084));
/** What he makes of a jump. `n` counts rounds, so that he does not repeat himself. */
export function verdict(o: Outcome, n: number, medal: number, id: string): string {
  if (id !== 'cab' && (o.end === 'clean' || o.end === 'rough')) return OWN[id] ?? 'I saw that.';
  switch (o.end) {
    case 'clean': return medal > 3 ? 'I have nothing to add. I always have something to add.' : medal === 3 ? 'I am putting my glasses on. Do it again.' : medal ? say(['That was a landing. I have seen worse from pilots.', 'Clean. The duck is impressed. It does not show it.', 'You could do that for a living. A short one.'], n) : say(['A cat could do that. A calm cat.', 'You crossed a crack. Wait longer.', 'My mother stepped over more than that. In heels.'], n);
    case 'rough': return say(['You lost a hubcap. It is making good time.', 'That noise was the muffler. It lives here now.', 'You landed on some of the wheels.', 'I felt that in the house.'], n);
    case 'short': return o.past > -4.5 ? `That was ${o.air} feet of river and ${Math.max(1, o.air - ft(-o.past - 0.4))} feet of cab.` : say(['You were closer to the water than to the street.', 'The other side was that way.', 'It climbs like a cab. It flies like a cab.'], n);
    case 'nose': return say(['Too much nose. The street is the flat part.', 'Headlights first. That is one way to look for it.'], n);
    case 'tail': return say(['The nose has to come down. Yours was admiring the skyline.', 'You were still going up. The street was not.'], n);
    case 'back': return say(['It thought about it. Then it thought better.', 'Too late. That is a wall now.', 'The horn does that. Kick the dashboard.'], n);
  }
}
const OWN: Record<string, string> = { bus: 'That was a bus.', goat: 'That was a goat.', hotdog: 'I am going inside.', moped: 'The basket stayed on. Good basket.', bike: 'With a bell. Very proper.', scooter: 'Did you pay for that by the minute?' };
/** What he says when one comes to talk. */
export const TALK = ['The bridge was the first of its kind in the world. Now it is the last one that opens for ducks.', 'The longer you wait, the more air. The more air, the less street.', 'Match the nose to the slope on the other side. The street does not come to you.', 'Let the engine run while you wait. It is from Kalamazoo. It needs to talk itself into it.', 'There are 140 tons on each side. One hand on the lever. The other one is for the coffee.'];
