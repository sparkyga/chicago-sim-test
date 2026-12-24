# bags, part 1: key poses as moves, medals, a quiet screen, for every builder with a small game

On branch `claude/v2-bags`. Three things that golf, courts, baseball and fishing also need.

## Key poses in the game: `src/anim/keys.ts`

The key poses in the briefs (`poses.ts`) can be used as they are:

```ts
import { Keyed, type Key } from '../../anim/keys';
const SWING = new Keyed(swing, { holds: 'both' });      // `swing: Key[]` as in the brief. holds: these hands close around `tool`, thumb toward its far end. loop: true for loops
avatar.update(dt, 'ride', 0, { motion: { motion: SWING, t: SWING.at(T) } });   // T in the time of the keys: 0 is the moment that counts. Time is yours: stop it, hurry it
person.move = { motion: SWING, t: SWING.at(T) };        // somebody drawn by People; it comes before `pose` and `mode`. null ends it. Fades by itself
SWING.ball; SWING.tool;                                 // after sampling: where the thing in the hand is, in the frame of the figure
```

- Same curve as `w2-courts/solve.ts`, on the new body: collar bones, forearms and toes as in `solve.ts`, hips come down when a leg is too short. No objects are made while it plays.
- A foot (or anything else) that has the same number in two keys stays exactly there. In the brief's version it drifted a few centimetres.
- Without `eR`, `eL` the elbows hang by themselves. Try that first; many of the elbows in the briefs flip over.
- `aR: [angle, outward, length]` in place of `R`: an arm by its angle in degrees from hanging down, for whatever swings. A chain of these keeps the arm long; the wrists in the briefs are often 5 to 10 cm out of reach.
- `gR`, `gL`: how far the hands are closed.
- `node tests/tools/strip.mjs out.png --with src/landmarks/lawn/moves.ts move:SLIDE` draws any `Keyed` that a module exports, times as in the keys, ball and tool included.
- `tests/sim/moves.sim.mjs` checks every move it is given: planted feet, jumps, elbows and knees, things that leave the hand. Add your module to its list.

## Medals: `src/game/games.ts`

`medals: [bronze, silver, gold]` now pay 30, 50 and 80 XP, once each, inside `games.result()`. New: `top`, a fourth, dark medal (120 XP) that no text mentions before it is reached, and `also: () => string` for one more number in the journal.
Old records are paid with the next round. `card.ts` shows all four.

## A round has the screen for itself

Give the act `game: '<id of the pastime>'`. While it runs, unlock messages wait until it is over, and on a phone minimap, XP bar, street sign and the round buttons at the top are gone; the panel with title and note moves up into their place (`body.playing` in `style.css`).
