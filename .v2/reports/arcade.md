# arcade: "Act like a building" and "How far north can you jump?"

Branch `claude/v2-arcade`. Both games of `.v2/briefs/w3-arcade.md` are in, with the tee.
Pictures: `arcade-tower.jpg`, `arcade-rope.jpg`, `arcade-phones.jpg`.

## A. Act like a building (secret, night)

The tower is 1550 North Lake Shore Drive, seen from North Avenue Beach. One window blinks five times and waits for the other two knocks.

1. **Answer** with two flashes (F), two honks (H), the gesture Clap, or look at the window for two seconds: "Blink back" (E, button on phones). The figure holds the flashlight over the head and blinks twice.
2. The lens goes to the window: somebody in pyjamas jumps for joy. Then the tower goes dark floor by floor, and words stand on it.
3. **The Loop**: trains on 12 by 28 windows. White front, amber cars, red tail, blue passengers. The train waits for the first direction. Three rounds, or until their best is beaten.
4. MOM IS UP. ACT LIKE A BUILDING. Everything is ordinary within a fifth of a second. The lens looks at the hall next to 14, where somebody with a mug looks out. Whoever presses anything now is seen, and waved at.
5. At the end 14 blinks the two knocks that were missing. Then the card.

Later evenings know what happened: SHE WAVED or NICE ACTING, THEY SAID SURE, NOW I GOT 28. It blinks again 150 seconds of play after a visit.

- Record `loop`, medals 10, 19, 30 cars. Quest `fourteen`, 300 XP, done with a win or after the third evening. By day a paper hangs in the window: AWAKE LATER.
- The words and the train are on the **real windows**: `switchboardMaterial` runs the shader of the houses again over a copy of the wall, with a small texture that says which half window is lit. One draw call, and nothing while nobody calls.

## B. How far north can you jump? (Stanton Park, any hour)

Two girls turn two ropes on a paved spot between the courts and the playground, from 8 in the evening until 7 two women. The rhyme has 14 lines, the street sign counts, and a map of Halsted Street is chalked on the paving.

- "Jump in" on the slap of the pink rope, then one press for each slap: Space, click, or a tap anywhere. 97 slaps a minute at first, 179 at the end. One more slap at Clybourn, Lincoln, Clark and Broadway; the sign turns yellow and a voice calls one beat before.
- **The rope never goes through a leg.** The drawn rope waits up to 11 hundredths beside the feet for a hop that may still come. If none comes, it is already at the ankle, and all three look at it. The hop is a real fall: its height follows from the time in the air.
- The judge uses the time stamp of the press (`Button` of the ball games), 110 ms to both sides. The first eight presses measure what the device is late by.
- After a round a chalk arrow with YOU and the number lies on the sidewalk of Halsted Street at that address. Finding it once gives 25 XP.
- Record `rope`, medals 1600, 2800, 4000. Quest `rope`, 100 XP, past North Avenue. Gold unlocks the tee with one's own best address.

## Decisions that differ from the brief

- 12 by 28 windows, not 14 by 22: that is what the wall has. A full wall is 336.
- "14" is the sixteenth row of windows above the ground floor, third from the left corner. Counted strictly, 14 is behind the trees from the start of a new game. The note in the journal and the words say 14.
- The camera goes to one fixed place 20 m above the path, because trees hide the lower half of the wall from most places on the ground.
- Words stand on the wall in pages and do not run across it: a line of 24 half windows holds six letters.
- The mom scene and the two last blinks are new.
- The reflection in wet sand is left out: with the long lens no sand is in the picture.
- On Halsted Street the chalk goes up to 3750 N. There Broadway takes over.

## Found on the way

- `claims.calls`: by day the bottle post waited behind the 14th floor, which cannot call by day. Whoever only plays by day would never have seen the bottle. New: `g.claims.passes(id, yes)`. The suite `kit` tested the queue with two made-up quests; now that both are in the game it tests the real ones at night, and one check more by day.
- The fence shader did not compile (told at once, others found it too).
- New: `g.hud.unsay()` takes speech off the screen when a game needs the room.

## Tests

RESULTS

## Weak spots, for LOG.md

- Nobody has heard it. Levels are measured beside one's own steps (-43 LUFS): ropes -41, with the rhyme -40, train -44, passenger -38. Whether the rhyme sounds like a rhyme has to be judged by ear.
- The rhythm was played by bots only. Half of the rounds get to 7600, 7600, 3450, 1550 and 1300 with 0, 30, 45, 60 and 90 ms of scatter. If it feels too strict, `WIDE` in `rope/rules.ts` is the one number.
- Letters are narrow, because half windows are. M, W and N need a second look; the panel at the bottom right repeats every line in plain letters.
- On an upright phone the stick and the button lie over the lowest rows of the wall. No passenger waits there, but a train may go through.
- The thumb stick is shown during the jump rope, where it does nothing.
- The two at the ropes are figures that only turn; one cannot talk to them.
- Somebody who stands under a tree and claps does not get an answer, because leaves hide the window (`leafy`, crowns as flat balls, not exact).
- The table `WALLS` holds the walls of the tower as numbers. If the city data is built anew and the tower changes, the suite `fourteen` says so.

## Where things are

`src/landmarks/arcade.ts`; `arcade/loop.ts` and `arcade/rope/rules.ts` are the rules without a city; `wall.ts`, `letters.ts`, `panes.ts`, `fourteen.ts` the tower; `rope/cords.ts`, `bodies.ts`, `scene.ts`, `chalk.ts`, `rope.ts` the park. Film strips: `scene:rope`, `ropein`, `ropelate`, `ropefast`, `ropetrip`, `ropewait`, `fourteen`.
