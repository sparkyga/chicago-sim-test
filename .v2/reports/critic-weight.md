# critic: weight

All numbers come from the development server on a machine without a graphics card. For memory and hitches nothing is painted, but everything is sent to WebGL and counted there. The development server adds about 65 MB of source text to the heap, which the built game does not have. No real phone was at hand.

## Memory

Pixel 7, 320 m, shadows on. Heap and canvases in MB; "before" is the common branch of 13:49 UTC, "now" is this branch.

| | version 1 | before | now |
|---|---|---|---|
| heap: at the start | 139 | 335 | 316 |
| after a ten minute walk | 161 | 379 | 362 |
| back at the start | 149 | 360 | 336 |
| after 30 teleports | 173 | 438 | 397 |
| back at the start | 171 | 416 | 379 |
| after a round of indoor places | 175 | 418 | 386 |
| back at the start | 179 | 411 | 374 |
| canvases: 30 teleports, back at the start | 65 | 113 | 58 |
| canvases: indoor places, back at the start | 87 | 127 | 70 |

- "Walk" is a straight line through the city in steps, not the controls held down. Version 1 went through 8 indoor places, version 2 through 14 at most: it has no others by these names. Quests were not measured for memory.
- On a computer (1280 x 720, 560 m): heap 417 to 351 at the start, 498 to 419 after 20 teleports and back; canvases 118 to 80.
- Graphics memory did not change: 101 MB of geometry and 114 MB of textures after 30 teleports and back, version 1 has 58 and 63.
- **It is still about twice version 1, and it does not come all the way down** after a tour. Most of what stays is made once: houses and trees of the whole map seen from afar (43 MB, version 1 has nearly as much), the overview of the map (28), its city around it (20) with its classes (13), ground cover (10).

What was held and is let go now:

- The two coloured pictures of the ground around the map, once they are on the graphics chip: 13 MB on phones, 53 on computers. They are painted again if the browser takes the chip away.
- Models of the exteriors were there three times: in the builder, in the group, in the mesh that draws them together. Now once. That mesh also gives room back after a busy place.
- Stations that were made ahead and never visited, with a sheet of signs each (4 to 6 MB).
- The drawings of the Elks memorial, 31 MB, beyond 1,300 m.
- Tiles of the map: 40 are kept, they were never freed before.

## What stays after leaving in the middle

`.v2/tools/weight/leave.cjs` went twice through 27 games and left each by teleport. 21 answered, and in 12 of them a round was running at that moment; the other 6 (drive, stunts, gap, cards, pins, landing) it did not get to start. Between the first and the second round nothing was added: listeners 77 and 77, timers 2, endless sounds 12, bodies in the collision 4,019. Shapes on the graphics chip rose by 5 and by 13; I did not find out which.

Quests and vehicles were to follow the same way, but that run did not end in time: **not tested**.

## Hitches

A minute by bicycle and one in the air, with little else running on the machine (a frame is 12 and 11 ms in the middle, 41 and 40 at 99 percent):

- A block of the map: 12 to 18 ms on average while the code is cold, 3.7 ms each in a profile of 40 blocks. A quarter of it is finding the species of trees, a quarter the ground under stations.
- Hand-built places, each built in one go: a house at Hamlin Park 50 ms, Music Box front 19 to 35 and lobby 31 to 33, bags at Gallagher 22, dibs 19, July spaces 18. These are the longest single pieces. **Not mended**: to split them `build()` would have to be able to pause, as stations do, and that is no change for the last evening.
- Single peaks of 25 to 45 ms in functions that usually take a tenth of a millisecond are garbage collection or the machine, I cannot tell which.
- On foot I only have a run on a busy machine, which says nothing. The train was not measured: the run did not end in time.

## Batting

All three limits are met and none was raised: 217,222 at bat (limit 220,000), 267,520 in a derby (270,400), 218,730 in the scoreboard (220,000). The margin is thin.

- `Shape.ball` and pointed `cyl` made triangles without area at their tips, everywhere in the game. About 3,300 of them stood in the ballpark.
- Flags had three rows, but bend only along the wind: one row lies in the same planes.
- Undersides of bars on the roof and upper sides of bars close under it.
- Compared with `same.cjs`: stands and roof are the same pixel for pixel, at the edges of the pennants about 100 of 230,400 pixels differ. The tool can now compare any place (`AT=`).

## Poster of Extra wanted

The critic of the quests saw the tab die after every full showing, when this poster was painted. That message reached me five minutes before the last push, so **I have neither repeated the crash nor looked for what holds the memory during the film** (1.1 to 1.7 GB there). What the code says: one stage and one set of targets (640 x 480) for the whole show, let go when the player is more than 120 m from the door, not when they get up.

The poster no longer has a still out of the film: rays, a red half circle and the letters, painted on a canvas. No stage, no shader, no reading back, so that step cannot fail in this way any more. It is a commit of its own, if the still is wanted back. Looked at in a picture of the canvas, not in the lobby.

The lamps and rows of the ride "flag": not checked whether all of it is gone afterwards.

## Tests

Browser:

- With the common branch merged in twice (last at 15:16 UTC): shaders 3 of 3, gpu 3 of 3 (the browser takes the graphics chip away and gives it back), phone 59 of 59, batting 15 of 15, exteriors 23 of 23.
- Only before the first merge: skyline 8, places 5, stream 4, trains-clear 3, trains-cost 3. extra 11 of 11 ran right after it, on a server that may still have served some old files.
- map 19 of 21: "legend on osm", the legend lies over the map credit in small windows. Not looked into whether it is older than my change to the tiles, which touches no layout.

Headless, **not the full set**: 31 of 153 suites ran, on states between 14:35 and 15:35. The rest was stopped, because the machine ran out of memory beside the browsers. Green: extraday (one check looked for "laboratory", the line says "lab" since the words were gone over; the check now asks for the new line), forgets, stations (red at first with 27.9 ms on a busy machine, 6 of 6 on a quiet one), extra, freed, ballpark, hall, halls, batting, derby, beyond, zoogrounds, zero, barber, grounds, angling, made, kit, art, parks, lakeview, bottle, zoo, fronts, zoo-walls, courts, saves, seats, oldsaves. The full set should run once more before the release.

- `riders` wobbles: "nobody jumps" (somebody lands on a bench 3.4 to 3.8 m away) and "hands stay at the pole" fail now and then, on the common branch without my work as well. It depends on how busy the machine is, not on this branch. Not mended.
- `soak`: 3 of 3 on a quiet machine; red once on a busy one, because it counts how many places it gets to in 45 seconds.

`tsc` clean, data tests 15 of 15. No test was loosened, skipped or taken out.

## Tools

In `.v2/tools/weight/`: `mem.cjs` (memory by what holds it), `holds.mjs` (reads a heap snapshot), `leave.cjs`, `hitch.cjs`, `block.cjs`, `bat.cjs` and `buried.cjs` (triangles of the ballpark), `poster.cjs`. The new headless suite `forgets` stays.

A trap: after a `git merge` the game server can go on serving an old copy of a file. `shaders` then reported two broken shaders that were fine. `game-down; game-up` after every merge.
