# Tester: what happens when all parts meet

One section per round, the newest first. Faults that belong to a builder who is still at work stand under their name, with the place and a way to see them again. Fixed ones are listed so that nobody fixes them twice.

## Round 3, common branch from 0da3ac7 to d0e0b037 (about thirty branches, a new map with new streets among them)

### Fixed in the game

- **Bridges over the river.** The new street data made most decks narrower. The tables in `exteriors/river.ts` had the old widths, so there was no floor under the walks of seven bridges and people fell into the river. Roadway, walks and approaches of eight bridges are measured again; Cortland keeps the width of its own leaves. Holes in a slab are closed by a strip. After the next rebuild of the streets: copy `.v2/tools/tester/crossings.sim.mjs` into `tests/sim/`, run it, and put its numbers into `WAY`.
- The board of the race "Gold Coast slalom" stood on the lake bed, the stones on the North Avenue pier lay in the water, the chair of the dibs quest had no gap between parked cars, the viaduct over Leavitt Street stood beside its street. All four are moved to where the new map has them.
- Tennis was played through a cab parked on the court.
- With Space one swung over the railing of the two roofs with tennis courts. It holds now (`shut`).
- A download that had gone on while the page was asleep was thrown away when it woke up (`core/get.ts`).

### Suites

- New: `shaders` (browser, half a minute alone): does every shader compile, is the city drawn. To be run after every merge that touches `src/render`. `meet-late`: the ninth, the upper deck, the night shift, the dryer. `both` also begins a race with something in the hands and parks a cab on twelve grounds.
- `meet` does not count places that come and go with the ground around the street.
- `.v2/tools/tester/twins.cjs`: the same places in version 1 and now, side by side.

## Round 2, common branch at e63b720, then 29bf27a (races, bags, stones, plane, volleyball, border, kit)

### Fixed

- My own zoo fix of round 1 also waited for the barns 440 m away. Until they stood no animal appeared around the player, and teleports there took longer. Only places within 160 m are waited for now.
- Whoever closed the page in the middle of a race on a lent jet ski came back swimming in the lake: the save kept a vehicle that is not unlocked. A lent one is not kept any more, and one comes back in the motorboat.
- `docs/building.md` had the marks of an unfinished merge in it, on the common branch and on nine others. Taken out, and `tests/data.test.mjs` looks for such marks in every file.
- The journal drew a half full bar beside "Down on the star, not played yet", because it read "Bronze at 50 of 100" as progress.
- Volleyball was played through a cab parked on the court. It is put away now, as at bags, golf and the plate.
- While a game, a ride or a flight had the player, the open tutorial kept its box in the picture; on a phone it covered the player's own figure at volleyball. It waits now and goes on afterwards.
- On short phones the thumb stick lay over the "Start" button of a race.
- Skipping stones went on when the season was changed in the settings in the middle: over ice as if it were water, and the other way round. The round ends now, with a line that says why.
- The list of places (now about 300) asked the clock and made garbage for every one of them in every frame. On a machine where the updates alone take 12 ms no place was ever built; now one is in every frame.

### Suites

- `meet` also breaks off races, the three flights from the jetty, the derby, the nine at-bats and volleyball.
- `both` also closes the page in a lent vehicle.

### Results

On 29bf27a with my changes: types clean, data tests 8 of 8, headless 46 of 47. `kit` failed on its stopwatch check ("8.0 µs a time, 102.4 µs over 125 m") because the machine was busy; the newer version of that check, merged since, takes the quickest of several runs.
The site is 56 MB. The browser run was stopped after 23 of 62 suites for the handover: 19 pass, 4 fail.

| Suite that failed | What it says | What is known |
| --- | --- | --- |
| `courts-phone` 17 of 19 | "Put down gives the hands back", upright and sideways | own body in first person, repaired on branch `hoops` |
| `figures` 5 of 6 | 2,352 triangles near, 428 far | the new figure is in the common branch since; not counted again |
| `courts` 25 of 29 | the ghost of the body, as in round 1, and three new ones: arms only in first person, ten in a row, coming back to the page in the middle of a run | **not cleared up.** The machine had a load of 15 then. Nobody has run it alone since |
| `fishing` 32 of 33 | "V changes the view for fishing, leaves the walking view alone, and the head comes back" | **not cleared up.** The check on branch `fishing` prints the distance of the camera, which says which part fails |

### An hour of play

Sixty minutes in the browser with everything at random (seed 3: 35 rides, 23 menus, 21 changes of weather, 12 races, 8 times fishing and the rest): no error in the console. Memory went from 51 to 73 MB and levelled off after 44 minutes, elements of the page
stay at about 1,470 after 28 minutes. It was measured wherever the player happened to be, so the 73 MB hold different places than the 51. `.v2/tools/bugs/hour.cjs` can tell a leak from a cache; that has not been done with the parts of this round.

### What a frame costs, against version 1

Sixteen busy places, noon in summer, desktop settings, drawn in software. Version 1 in brackets.

| Place | Draw calls | Thousand triangles |
| --- | --- | --- |
| Start at the beach | 179 (207) | 1,153 (1,199) |
| Clark and Addison | 301 (329) | 3,020 (3,026) |
| Belmont and Clark | 185 (217) | 2,666 (2,694) |
| Zoo, sea pool | 195 (218) | 1,794 (1,766) |
| Oak Street Beach | 135 (148) | 1,063 (1,027) |
| Mini golf | 209 (235) | 2,032 (2,008) |

A step of the game takes 0.5 to 1.6 ms (0.5 to 2.5), makes 6 to 118 KB of garbage (5 to 127), and memory after all sixteen is 193 MB (180). Most of the garbage of a quiet street comes from cars (`traffic.ts` `drive`, `pose`), animals (`band.ts` `potter`, `moves.ts` `ground`) and `collision.near`, a third of it from `Math.hypot`, which makes an object with every call.

### Played

- Start as it is right now in Chicago: midnight in December, volleyball under bulbs. Good.
- The night race begun at noon: dark for the race, and after leaving, a teleport or another hour chosen in the settings the right light comes back.
- A home run derby on a phone, turned sideways and back in the middle, the journal opened, then a teleport: nothing stays.
- All 298 hand-made places built one after another: nothing solid of one stands in another where it should not.

### Open

- hoops, tennis: a cab or a bus parked on the court stays there and one plays through it. Call `g.garage.makeRoom((x, z) => metres to the court)` where the game begins (new in `src/game/garage.ts`, taken over from the lawn games, volleyball uses it), then add the scene to the list in `tests/sim/both.sim.mjs` ("a cab parked on the ground of a game"). To see it: cab onto a court, E, begin the game.
- animals: about once in fifty arrivals a squirrel sits at the edge of a road (-2246, 1258) or a pigeon stands in a wall of a station (-316, -2204). That is why `animals` fails now and then. I look again once your branch is merged.
- riding: the flames of the jetpack are flat yellow cones over the thighs, in the garage and in the air (`tester-jetpack.jpg`, details under round 1).

## Round 1, common branch at 3baba82, then 012e0fd

Type check, data tests (7) and all 32 headless suites pass (3 min 46 s); on 012e0fd with my changes 39 of 40, all but `animals` (see below). Browser, on 3baba82: 53 of 60 suites pass. The built site is 55 MB, its script 2.9 MB (1.08 MB packed).

| Suite that failed | Why | What happened to it |
| --- | --- | --- |
| `wrigley` | A real fault: whoever leaves a building by the map counted as indoors for a moment, and no bike came | fixed |
| `fishing` | Asked for a head that the new figure keeps elsewhere | check repaired, same line as on branch `fishing` |
| `walk` | Expected the old edge of the map | repaired by "border", merged |
| `courts`, `courts-phone` | Expected no body in first person | repaired on branch `hoops`, will pass once that is merged |
| `figures` | 2,352 triangles for a passer-by (limit 2,300), 428 far away (limit 420) | branch `figure` has 2,284 and exactly 420, see below |
| `sidewalk` | Once somebody stood a few centimetres in something at Belmont and Clark. Not seen again in 60,000 frames without a browser | the suite now says exactly where and how, still open |

### Fixed

- A teleport to the zoo landed before the pens, the farm and the terrace were built: the stand-in that waits for more ground counted as built. The cow could not be milked right after a landing. Now a landing waits for them, for as long as their ground is on its way (`waits` in `src/game/sites.ts`, `World.awaits`).
- A figure whose very first frame was a step backwards broke the movement engine (found by "volleyball"). Whatever draws such a figure is switched off by the game after five errors.
- Indoors or outdoors is known at once after a jump (see `wrigley` above).

### New suites

- `meet` and `seats` (`tests/sim/meet.mjs`): every game, seat and ride is cut short by a teleport, a menu, the bike, a storm at night, keys of other things, and E. Afterwards the player is on foot, on the ground, free to walk, with the same view and nothing left in the scene. New acts go into the lists there; the moment itself comes from `tests/sim/scenes.mjs`.
- `both`: something in the hands or on the clock (lawn chair, hot dog, putter, ring run, buoys, the search for the chair), and then a bike, the jetpack, a swim, a gesture, a menu, a train.

### Old saves

Three saves made with the code of version 1 (`early`, `mid`, `late`) and one afloat load without loss: XP, places, quests, results, clothes, fish, the vehicle and the waypoint.

### Open

- animals: `animals` fails by chance about once in a few runs ("squirrel in the road", "a rabbit runs 0 m away" when no rabbit is near). Your branch changes this suite; I will measure it again once it is merged.
- hud: on the common branch nine pins have no route at all, because they lie behind walls (home plate, "Catch the L", both harbors, South Pond, Pequod's). Your branch finds one to all 109. Nothing to do but to merge it.
- fishing and free: a boat left in the slip that freezes comes back beside the ice with its bow against it, and stands still at full throttle. `findWater` of "free" turns the bow to open water, `clearOff` in `ice.ts` does not. To see it: `node .v2/tools/tester/slip.cjs`, or a save with `ride: 'boat'`, `at: { x: 1306, z: -1074 }`, season winter (`tester-slip.jpg`: "driving off" at 0 mph).
- look: in the motorboat the windshield hides half of the figure in the Look tab.
- figure: a passer-by far away has exactly 420 triangles on your branch, `figures` wants fewer than 420.
- riding: the flames of the jetpack are flat yellow cones over the thighs. From behind they look like yellow trousers (as in version 1). Farther out, thinner or see-through would help. To see it: jetpack, third person, hold Space.

## Complete rounds of 24 December

### Tests without a browser

Of 146 suites 137 passed at once on 706e4281. `net`, `parade`, `traffic`, `animals`, `stations` and `cardsout` passed on a repeat; why `parade` and `traffic` failed the first time was not looked into. `flatcar-months`, `hoops` and `memorials` were mended and pass. They did not run again on the latest state.

### Browser suites a to l

A browser without a window floods itself with mouse moves while a page holds the mouse, on an empty page too. It cost about three processors, one renderer grew to 9.7 GB, and the system ended it. `tests/browser/lib.cjs` now has a stand-in for the capture of the mouse (`lock: true` keeps the real one). Failures in time and crashes from before that are not reliable. No suite tests the real capture, and a browser with a window was not measured.

With the stand-in 24 of the 44 ran and 20 pass, `after` once the game was mended. The other 20 last ran without it: `golf`, `hunt` and `live` passed on ab2dd0ca, 16 more on 36ffd2ff, and `green` did not pass on ab2dd0ca.

| Suite | What | State |
| --- | --- | --- |
| `after` | In windows 560 points high or less the lines "The picture is gone" and "Loading this block" never showed: the rule that hides older notes hid them too | game fixed, 11 of 11 |
| `continue` | Up on a platform of the L, one came back 4.5 m away on the ground; earlier 1.6 m away and still up. Passed once in between | open, probably the game, cause not known |
| `farm` | 2 and 5 geometries more after five rebuilds, at most 1 allowed. It may be the city that still loads around it | open, not decided |
| `green` | Hedge lights in December only 12 points over February on the phone setting, more than 12 wanted | open, no pictures looked at |
| `echo` | A page takes 19.6 ms | open, measured beside two other browsers |
| `dryer` | A step of 38 ms while the drum slows down | open, measured beside two other browsers |

### Compared with version 1 (state 91b7bcb1)

| | Version 1 | Then |
| --- | --- | --- |
| Download to the start | 7.9 MB | 13.2 MB |
| Program | 0.97 MB | 2.90 MB |
| Start | 10 s | 27 s |
| Jump to Clark and Addison | 2.4 s | 11.8 s |

The branch for speed came later. These numbers were not measured again.

### Not done

Pictures of the dog walkers on Broadway and in the park, the docks at Belmont and Diversey, the triangles in `figures`, and the words in softball beside the panel.
