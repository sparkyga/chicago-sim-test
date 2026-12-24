# Bottle post

Branch `claude/v2-bottle`. New: `src/landmarks/bottle.ts` and `src/landmarks/bottle/`, `tests/sim/bottle.sim.mjs`, `tests/browser/bottle.cjs`, scenes `bottle`, `bottlethrow` and `bottleblink`.

Winnie, nine and three quarters, from Bridgman, Michigan, writes in a ketchup bottle that washes up at North Avenue Beach. The live wind is the mail. Six letters, about a week, two minutes at a time. On the last night one blinks three times with the flashlight, and somebody on the other side blinks back.

![All letters](bottle-letters.jpg)
![Moments: the glint from the path, on the ice, the dog with the shoe, cork, letter, hat, throw, the empty bottle, the postcard, two phones, the journal](bottle-moments.jpg)
![The last night: a photo with K, and her light every 0.145 s](bottle-light.jpg)

## What is there

- **The bottle** lies at the edge of the water at (2151.5, 601.3), is found again from the drawn shore after every teleport, and rolls in a swash of its own. Every four seconds a glint, seen from the path 107 m away, and a clink from 30 m, both only while `g.claims.calls('beach', 'bottle')`. In deep winter it lies on a shelf of ice.
- **Picking up, cork, paper, reading, answering, throwing** is one act with both hands, in first and third person. E puts it back at any moment, also the moment before the throw. Any throw counts, 10 to 30 m.
- **The letters** are drawn in the game: a pencil alphabet of our own (strokes that wobble anew each time), lined paper with folds and stains, wax crayon that leaves the grain of the paper. Letters 2 to 5 begin with an answer to what one wrote. The dog that has Pete's left shoe lies on the beach while letter 3 waits; whoever has seen it can say so.
- **The mail** counts in hours of calm: ten each way, `1 + w / 8` an hour with the wind, four at most. The first answer takes 15 minutes of play or the next session. The step in the journal says how far the bottle is and where the wind comes from.
- **The last night.** Hush but for the surf, no interface, the lamps on the buoys go dark, then three blinks, a pause, eleven in 3.8 s (never faster than 2.96 a second), a long one swung from side to side, dark. Nothing for six seconds, then only "Bottle post, 54 miles". From then on she answers every clear night, and once a night she begins.
- **Afterwards:** the Lake hat out of the neck of the sixth bottle, a postcard after 30 real days, a second bottle beside the first one, all letters again in the journal, a small ad and a headline.

## Decisions

- Her light stands where the big dune really is, 1.9 degrees north of east, or at the next free bearing: from much of the beach the jetty light is in the way. `across()` in `light.ts` keeps 2.8 degrees away from that and 1.7 from the water crib.
- The hat comes with letter 6 and not with the end of the quest, because the plan on page 2 already shows somebody wearing it.
- The quest ends without a fanfare. The 300 XP come six seconds after the title.
- The empty bottle stays in the sand as a mark for where to stand.
- The dog is a model of its own and not one of the new labradors. It has to chew, shake its head and hold a shoe, and it is looked at from one metre.
- Where the player has set another weather, the notice says "Out on the lake the wind is …": the mail goes by the real wind. Without the internet it is calm, as planned.
- On later nights the lamps on the buoys stay on.

## How it was tested

- `bottle.sim.mjs`, 64 checks, about 70 s: the reckoning (one steady wind 12.5 to 20 hours, the least there is five), a week with west, east, no wind and no internet, once a month, the clock of the device a year back and three years ahead, broken counts in the save, every text and answer, 24 ways to leave and five more after the answer, 20 throws in calm, storm, fog and January, the whole journey with an old save, the last night with clouds from 0 to 100 percent, the postcard, the cost.
- `bottle.cjs`, 24 checks, about a minute: letters at 360, 412 and 1280 pixels and on a phone held sideways (8.6 to 13 pixels a letter), the answers never over the text, all of it with a finger, the light in a photo.
- The three acts are now in the suite `meet`: teleport, menu, bicycle, storm, keys of other things, E. Nothing stays behind.
- All 96 headless suites on the merged state `f6b1ea5e`: 1,553 of 1,567 checks. None of the 14 that fail is about this quest: airraces (the board of the Gold Coast slalom), dogs (a leash), grounds (railings at Clark Street), hall (Dev), halls (guide and gardener), hawk (two about people standing before an obstacle), over-gates (a bus), river, tinker, and one each in meet, meet-shows and meetfishing, which took buildings that load by distance for leftovers. The tester has mended those three since.
- After the last merge, `23fa492e`: types, data test 14, bottle 64, meet-shows 5, kit 67; browser bottle 24, start 15, lawn 13, phone 47. The full run was not repeated on it.
- Other browser suites, on `f6b1ea5e`: ui 25, pad 14, figures 6, wardrobe 4, sound 8, gpu 3, all pass. `gestures` fails 6 checks and then stops (`m.e.pose is not a function`, line 41): it expects the gestures of the shared parts alone, and new ones that are motions have come in since. On this branch before that merge it passed.
- At most 5,960 triangles at once (winter, letter 3: bottle 2,083, ice 1,152, dog 2,702). Two to five microseconds a frame in Node.
- The two pages of letter 5 took about 175 ms to draw here, in the one frame in which the paper comes out. They are now drawn in steps while one walks up and pulls the cork, and the longest frame is 33 ms.
- The sounds, drawn into memory and measured: cork −27 dB, throw and splash −31, clink and paper −37, pencil −39, the switch of the flashlight −36, beside the game's own step (−39), splash (−28) and surf (−37).
- Played and looked at from the first glint to the last night: noon, sunset, night, storm, snow, ice, both views, phones upright and sideways, as pictures and strips. A letter, its answer, the throw and the last night also went through with a controller alone. Found that way and mended: the shoe was missing from the dog, the bottle seemed to hover, arms covered in snow, the glint shone through trees and did not reach the path, the splash was hidden behind the player in third person, a dozen lamps blinked beside her light, and after a merge the bottle hung 8 cm beside the hand (the suite checks that now).

## What is wrong or approximate (for `LOG.md`)

- No person has played this yet. Whether six letters over a week hold somebody is a guess.
- Nobody has heard the sounds. Their levels fit those of the game, more is not known.
- A flashlight 54 miles away stands far below the horizon and would be too weak by a wide margin. Winds move a bottle much more slowly than this one.
- Water from Lake Erie flows away from Chicago. The postcard comes against the stream.
- The swash is drawn only 13 m around the bottle and the shelf of ice is 24 m long.
- The letter is part of the interface. In third person the figure holds a sheet with the same page.
- The clock of the device decides how long a bottle has been on its way. Setting it ahead brings the next letter, and only that one.

## What others must know

- Small additions to shared files, all in `docs/building.md`: `g.ambience.hush` (nothing but the surf), `U.uStill` (blinking amber lamps go dark, used by `border/glow.ts` too), `g.garage.lamp(on)`, `need: { count }` for clothes, `shade()` against things that seem to hover.
- **The player's figure no longer gets snow on it.** It held as much as a park bench, and in first person one looked at white arms in every game. One number in `propMaterial`.
- The check of the small ads in `kit.sim.mjs` counted all ads there are. It now looks at its own two.
- An act that puts things into the hands in world coordinates has to say `own: 'own'` (`docs/building.md`, "Doing things"). I looked through the others: none has the fault now.
- `fourteen` goes first at the beach as soon as it is in the game. The glint and the clink then wait until it has been answered or has had its turn in an earlier session. The bottle itself is always there.
- If the jetty light ever gets a lamp that blinks, it stands 2.7 degrees beside hers and competes with it.
- The weed that the waves leave on the beach (`turf.ts`, class 16) shows as dark patches with hard edges from eye height, about five metres before the bottle. Not mine, but it lies where this quest begins.
- After a merge restart the game server (`game-down`, `game-up`): with the old worker code the page stays at "Loading" for good.
