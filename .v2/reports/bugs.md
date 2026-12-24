# Bugs: report

Branch `claude/v2-bugs`. Replaces `bugs-handover.md`; what it lists as fixed was checked again and is included here.
Pictures: `bugs-bridges.jpg` (before and after), `bugs-start.jpg`.

## The three suites that failed

- `wrigley`: a real bug. Right after a jump out of a hall the game thought the player was still indoors ("Not in here. Step outside for the bike."). Fixed.
- `walk`: the check was out of date, the lake reaches further than it did. The builder of the edge has rewritten it since; theirs is the one that stays.
- `lawnphone`: chance. One all-out throw in ten sank by design (20,000 throws). The stones have been rebuilt since, with a check of their own.

## Found and fixed

Each with the steps that showed it on the old code, and the check that fails there.

Getting in:

- Slow line (1,600 kbit/s): a blank page for 5 s, then "Loading map" without a sign of life for 35 s. Now a card after 0.2 s and a counter. `load`
- A line that goes silent, a file that breaks off, one that fails: "Could not load", or nothing for ever. Now asked for again, with "Waiting for a connection", "Try again", and a word when a block does not arrive. `net`, `load`
- A browser that is too old, no JavaScript, a script or style sheet that does not come: a blank page. Now a line each. `load`
- Tutorial: press 1 or 2 a second time, or E, or jump away. The line went on with "Hold Space to rise" without a jetpack, and no word on how to get it back. Whoever had found the bike early got nowhere with "Walk down the path". `bugs`

Keys, controller, sound, screen:

- AZERTY, QWERTZ, Dvorak, Colemak: letters did not match the names on the screen (M opened nothing on a French keyboard). `keys`
- Mac: hold W, press Cmd, let go of both: walked on for ever. F3 and the side buttons of a mouse left the game. `keys`
- Typing 3 to a question with two answers called a vehicle. `keys`
- Controller: running needed the stick held down while steering with it; A jumped instead of choosing a gesture; an idle second controller took over; sentences named keys. `pad`
- After a phone call the sound stayed away. Sounds went on behind the veil of a teleport. The screen of a phone went dark in the middle of a train ride. `after`
- The browser takes the graphics memory away (phones, another app in front): an empty world without a word. It came back before, too; now the game says what is wrong while it lasts. `after`
- The cow could not be milked with the arrow keys. `bugs`

Out in the city:

- **The Lakefront Trail was walled off at both ends of its bridge at Diversey Harbor** (1513, -1411 and -1370), for bikes and on foot. The surveyed ground sags before the water, so the deck ended in a step with a parapet across the trail. The ground now rises to the deck. `landings`
- A dark bar lay across the road wherever a bridge begins, 2.5 km in all. `landings`
- Curbs with a hole: where two blocks of the map meet, the lines missed each other at 264 of 3,381 places, by up to 1.2 m. Closed. `curbs`
- Third person beside a wall: the camera was inside the wall in 27 % of the views, now 1 %, all of them at one spot nobody reaches. `bugs`

Saves and long sessions:

- A save that names a vehicle this version does not have: "Loading map" for ever. An empty fishing log: the journal did not open. Damaged entries turned up as NaN. A damaged setting could leave a view of 3 degrees. `saves`, `bugs`
- Full or forbidden storage is said once, and written as soon as there is room. A code from another device is not taken over when it cannot be kept. `saves`
- "Continue" in a hall, on a platform or a roof came back on the street or under the floor. `continue`
- Two tabs, one of them put to sleep by the browser (back/forward cache, frozen tab): when it woke it wrote its old state over what the other had played. It reads again now. `saves`
- Every visit to a ball court, the Music Box, the Elks hall or the seaplanes left something behind that three.js never lets go. `freed`

## Looked at and fine

- An hour of mixed play in the browser and two without drawing: no errors; objects, solids, sounds, timers and listeners come back to the same numbers. Memory settles near 75 MB (browser) and 90 MB (Node).
- 25,000 damaged saves, two tabs (a second of progress is lost at most), eleven reloads in the middle of things.
- Every key and every controller button in every state; 31 disturbances at each step of the tutorial; every control in every section of the menu, with junk in the text fields.
- Resizing, page zoom 0.5 to 3, both directions of a phone, two thumbs, calls, lost pointer.
- Pictures inside all 56 closed rooms; the city at four hours of today's winter day; 14 odd dates from 1970 to 2100.
- Stairs: 570 of 592 lead where they should, the others are stairs the stations draw themselves, doors, and one parked car. Every place and quest pin lies on the map.

## Passed on

Street builder:

- Sidewalks of road bridges end in a step or at a railing, because the ground sags there. `grade_streets.py` should cure this; check with the sweep below after the new data. Rail across the walk: (-2664.8, -1369.7), (-2656.3, -1351.6), (-2341.3, -840.1), (-1983.7, -575.3), (-1971.3, -554.7), (-1533.3, -331.2), (-1449.9, -185.5), (154.5, 1969.2), (177.1, 2031.8). Step: (-3164.8, -1855.4) 1.1 m, (-2344.2, -949.5) 0.9 m, (-3136, -1724.7) 0.8 m, (-562.4, 1823), (-2766.1, -1367.8), (157.1, 2038.4), (-2075, -574), (-636.5, 1014.7) 0.5 to 0.6 m.
- The path along Diversey Harbor ends below the Drive on the north side (1474, -1400): the ground there is as high as the road. On the south side one gets through.
- A parked car stands in the Wood Street ramp of The 606 (-1847.8 to -1843.1, 638.2 to 640.1), another one across steps at (-2709, 680). Ragged median near (-3097, 417), light seams near (-3086, 428).

Climbing and getting stuck:

- At (-2817.1, 680.3) run north-east and jump over the hedge at the house wall: one lands inside the wall at (-2816.7, 681.3), and walking gets out in none of 16 directions. R does.
- Low gap under the same ramp of The 606 at (-1843, 637.8), 1.36 m high.
- Docks: a railing closes the gangway at (836.4, -2925.4), (932.5, -2919.2), (1113.7, -2647.2), (1134.5, -2586.2), (1244.9, -1358.3), (1310.7, -988.9). The one to the Wild Mile (-139.9, 1490.5) ends above the water.

Interface:

- 568x320: the question box runs off the right edge, answers 2 and 4 are out of sight; the street sign lies 15x26 px under Map. The buttons of the gesture wheel overlap at 568x320 and 653x280 and leave the screen at 280x653.
- 653x280: the batting panel lies on View (66x24 px; seen before batting was rebuilt), "Never mind" is 32 px high. 280x653: the area name lies on the clock.
- After M the arrow keys do not move the map until it has been clicked.
- Only nine messages wait in line, the tenth is dropped, even a warning.

On the common branch itself (at `8027a30`, the same without my work):

- Basketball in first person shows two right arms, the game's and the body's. `v2-hoops` has the cure (`own: 'legs'`); until it is merged `courts` fails one check.
- Fishing in first person: the figure's own head is not hidden; `fishing` fails one check. `figures`: 2,352 triangles near by, its limit is 2,300.
- Looking straight down in first person one sees into the open collar, down to the shoes.

## Tests

On the state merged with `8027a30`:

- `tsc` clean, data test 7 of 7, all 54 headless suites, 847 checks. In that run `freed` failed: the seaplanes, merged an hour before, left points and a material behind. Put right in `Sites`, the suite passes.
- Browser: `start`, `load`, `keys`, `pad`, `phone`, `continue`, `after`, `walk`, `halls`, `ui`, `courts-phone`, `hunt`: 200 checks, all passed. `wrigley`, `orders`, `sound`, `terrain`, `ride` passed on earlier merges of the day.
- All 64 browser suites on `3baba82`: 58 passed at once. `hunt` and `orders` failed because their helper writes a save behind the back of a running game; put right in `tests/tools/bot.cjs`, both pass. `courts-phone` had a check from before one could see one's own body. The other three are listed above.

New suites: headless `bugs`, `net`, `curbs`, `landings`, `freed`; in the browser `load`, `keys`, `after`. `pad`, `saves`, `continue` and `tinker` have new checks.
To see that the new checks catch the old faults I ran them against the common branch without my work, or with the repair taken out. They fail there: `bugs` 6, `saves` 7, `landings` 4, `freed` 1, `after` 10, `keys` 7, `pad` 5, `load` 3. `net` and `curbs` cannot run there, since they call functions that did not exist; `continue` stops at once for the same reason, its check for halls failed on the state before that fix.
Changed: `lawnphone` (since replaced by the builder of the stones), `tinker` (waits for the carousel to run out, finds the stones where the game has them), `courts-phone` (hands after the ball).

## Decisions

- WASD goes by place, every other key by the letter printed on it. On Dvorak and Colemak every key keeps its place, or half the letters would lie under the walking hand.
- The trail bridge is put right while the map loads (`src/world/landings.ts`), not in the data: it only ever raises ground, so better data simply wins.
- Materials: one with each shader is kept, so that the next one does not have to be compiled.
- The screen stays lit until six minutes after the last touch, key or button.

## Weak spots

- No real phone, controller, graphics card, Mac or foreign keyboard was at hand. All of it is emulated. The page that shifts after typing on an iPhone, and sound after a call, need a look on a real one.
- Controllers that the browser does not know (no standard mapping) are ignored without a word.
- The gesture wheel opens during games and then says "Not right now".
- The camera check covers three places beside walls.
- Not tried again after the last merge: the hour of play and the explorer runs.

## For other builders

- `g.hud.how(keys, fingers, pad?)` for every sentence that names a key; `audio.loop` in every frame; own shader materials need `userData.own`; a new setting needs its limits in `settings.ts`, or it does not compile (that caught `raceAgainst`). All in `docs/building.md` but the last.
- `src/world/landings.ts`: one line puts the end of a trail bridge right.
- `.v2/tools/bugs/`: `hour.cjs` (an hour of play in 20 minutes, counts what piles up), `clickall.cjs` (every control of the menu), `ends.py` and `ends.mjs` (every end of every bridge), `run.mjs` (any script against the game without a browser). The top of each says how.
- `tests/sim/freed.sim.mjs` builds every place three times and names what is never freed.
