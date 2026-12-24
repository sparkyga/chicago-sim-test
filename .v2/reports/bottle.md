# Bottle post

Branch `claude/v2-bottle`. New: `src/landmarks/bottle.ts` and `src/landmarks/bottle/`, `tests/sim/bottle.sim.mjs`, `tests/browser/bottle.cjs`, scenes `bottle`, `bottlethrow` and `bottleblink`.

Winnie, nine and three quarters, from Bridgman, Michigan, writes in a ketchup bottle that washes up at North Avenue Beach. The live wind is the mail. Six letters, about a week, two minutes at a time. On the last night one blinks three times with the flashlight, and somebody on the other side blinks back.

![All letters](bottle-letters.jpg)
![Moments: the glint from the path, on the ice, the dog with the shoe, cork, letter, hat, throw, the empty bottle, the postcard, two phones, the journal](bottle-moments.jpg)
![The last night: a photo with K, and her light every 0.145 s](bottle-light.jpg)

## What is there

- **The bottle** lies at the edge of the water at (2151.5, 601.3), is found again from the drawn shore after every teleport, and rolls in a swash of its own. Every four seconds a glint, seen from the path 107 m away, and a clink from 30 m, both only while `g.claims.calls('beach', 'bottle')`. In deep winter it lies on a shelf of ice.
- **Picking up, cork, paper, reading, answering, throwing** is one act with both hands, in first and third person. E puts it back at any moment, also the moment before the throw. Any throw counts, 10 to 29 m.
- **The letters** are drawn in the game: a pencil alphabet of our own (strokes that wobble anew each time), lined paper with folds and stains, wax crayon that leaves the grain of the paper. Every letter begins with an answer to what one wrote. The dog that has Pete's left shoe lies on the beach while letter 3 waits; whoever has seen it can say so.
- **The mail** counts in hours of calm: ten each way, `1 + w / 8` an hour with the wind, four at most. The first answer takes 15 minutes of play or the next session. The step in the journal says how far the bottle is and where the wind comes from.
- **The last night.** Hush but for the surf, no interface, the lamps on the buoys go dark, then three blinks, a pause, eleven in 3.8 s (never faster than 2.96 a second), a long one swung from side to side, dark. Nothing for six seconds, then only "Bottle post, 54 miles". From then on she answers every clear night, and once a night she begins.
- **Afterwards:** the Lake hat out of the neck of the sixth bottle, a postcard after 30 real days, a second bottle beside the first one, all letters again in the journal, a small ad and a headline.

## Decisions

- Her light stands 1.9 degrees north of due east, or at the next free bearing: the real jetty light stands exactly due east of the spot and hid it. `across()` in `light.ts` keeps 2.7 degrees away from it and from the water crib.
- The hat comes with letter 6 and not with the end of the quest, because the plan on page 2 already shows somebody wearing it.
- The quest ends without a fanfare. The 300 XP come six seconds after the title.
- The empty bottle stays in the sand as a mark for where to stand.
- The dog is a model of its own and not one of the new labradors. It has to chew, shake its head and hold a shoe, and it is looked at from one metre.
- Where the player has set another weather, the notice says "Out on the lake the wind is …": the mail goes by the real wind. Without the internet it is calm, as planned.
- On later nights the lamps on the buoys stay on.

## How it was tested

- `bottle.sim.mjs`, 63 checks, about 70 s: the reckoning (one steady wind 12.5 to 20 hours, the least there is five), a week with west, east, no wind and no internet, once a month, the clock of the device a year back and three years ahead, broken counts in the save, every text and answer, 24 ways to leave and five more after the answer, 20 throws in calm, storm, fog and January, the whole journey with an old save, the last night with clouds from 0 to 100 percent, the postcard, the cost.
- `bottle.cjs`, 24 checks, about a minute: letters at 360, 412 and 1280 pixels and on a phone held sideways (8.6 to 13 pixels a letter), the answers never over the text, all of it with a finger, the light in a photo.
- The three acts are now in the suite `meet`: teleport, menu, bicycle, storm, keys of other things, E. Nothing stays behind.
- @@FULL@@
- Browser: @@BROWSER@@
- At most 5,960 triangles at once (winter, letter 3: bottle 2,083, ice 1,152, dog 2,702). About 5 microseconds a frame in Node.
- Drawing a page takes 90 to 190 ms here. It is done in steps while one walks up and pulls the cork: the longest frame went from 190 to 33 ms.
- Played and looked at from the first glint to the last night: noon, sunset, night, storm, snow, ice, both views, phones upright and sideways, as pictures and strips. Found that way and mended: the shoe was missing from the dog, the bottle seemed to hover, arms covered in snow, the glint shone through trees and did not reach the path, the splash was hidden behind the player in third person, a dozen lamps blinked beside her light.

## What is wrong or approximate (for `LOG.md`)

- No person has played this yet. Whether six letters over a week hold somebody is a guess.
- The sounds (clink, cork, paper, pencil, surf alone) were never heard, only their levels compared.
- A flashlight 54 miles away stands far below the horizon and would be too weak by a wide margin. Winds move a bottle much more slowly than this one.
- Water from Lake Erie flows away from Chicago. The postcard comes against the stream.
- The swash is drawn only 13 m around the bottle and the shelf of ice is 24 m long.
- The letter is part of the interface. In third person the figure holds a sheet with the same page.
- The clock of the device decides how long a bottle has been on its way. Setting it ahead brings the next letter, and only that one.

## What others must know

- Small additions to shared files, all in `docs/building.md`: `g.ambience.hush` (nothing but the surf), `U.uStill` (blinking amber lamps go dark, used by `border/glow.ts` too), `g.garage.lamp(on)`, `need: { count }` for clothes, `shade()` against things that seem to hover.
- **The player's figure no longer gets snow on it.** It held as much as a park bench, and in first person one looked at white arms in every game. One number in `propMaterial`.
- The check of the small ads in `kit.sim.mjs` counted all ads there are. It now looks at its own two.
- `g.act.music` is `none` during the letter and the last night.
- If the jetty light ever gets a lamp that blinks, it stands 2.7 degrees beside hers and competes with it.
- The weed that the waves leave on the beach (`turf.ts`, class 16) shows as dark patches with hard edges from eye height, about five metres before the bottle. Not mine, but it lies where this quest begins.
- After a merge restart the game server (`game-down`, `game-up`): with the old worker code the page stays at "Loading" for good.
