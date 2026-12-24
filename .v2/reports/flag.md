# It was never a flag

Four red stars on four roofs, a ride of 46 s over them at night, and a fifth. Pictures: `flag-top.jpg` (over snow), `flag-phone.jpg` (upright with four, sideways with five), `flag-strip.jpg` (the ride), `flag-roofs.jpg`.

## Where

- `src/landmarks/flag.ts`: lever, running light, hint, journal, news, tee, pins, the fifth.
- `src/landmarks/flag/map.ts`: places, the painted map. `roofs.ts`: frame, tubes, light on the roof, glow in the air. `ride.ts`: the flight of the lens, the lamps, the line.
- `src/render/patch.ts`, `src/game/lamps.ts`: `show`, `clock`, `gust`, soft edges for `paint`. All off as always.
- `src/render/beyond.ts`: lamps that only shine while they are painted, a wide glow for painted ones.
- `src/world/{world,beyond}.ts`, `src/render/stage.ts`: above 2,400 m rows for all houses, no street furniture, no shadow pass. Trees thin out by the height of the eye too.
- `g.world.clearing(ring, { roofs: true })` keeps a roof free. Photo mode may look straight down.

## Decided differently from the brief

- **More lamps.** 200 street lamps did not make a star, however bright. 904 more stand in the four stars (behind houses, on alleys and paths, 34 m apart) and 1,394 along the river. Another 12,762 fill the field between the streets: without them it was a dark net with four stars on it. All of them shine only during the ride, so nobody sees them from the street.
- **Higher.** The height follows from the screen: 5.6 km wide, 7.6 km upright, also on weak phones. Seen straight from above the cost depends on what is in the picture and not on the height; from 2.6 km the stripes were cut off.
- The turning beam by the Drake is not drawn for an eye above 900 to 2,400 m: it cut across the lake.
- **All other lamps get 60 % darker** and the haze closes in from the corners.
- The breakwaters do not count as shore, and bays are rounded off, or the stripe in the lake had holes.
- Star I lies 1 m east of the brief's spot: the roof has a lower part, and one point hung over its edge.
- **The stars are painted sheet**, not only tubes. Tubes alone could not be seen by day from 150 m. One can walk on them; a walkway leads to the middle. The empty frame is fenced off at knee height.
- The ride takes 46 s and not 40: the brief's own times add up to that.
- The ride clears the sky by a spell and leaves snow on the ground alone. Clouds are not drawn on the way up.
- The quest counts once the line has been there, also for whoever comes down before the end.

## Numbers

- Picture at the top, 960 by 540: 1.83 million triangles, 329 calls (before the savings above 2,400 m: 2.8 million, 393). Phone, upright: 1.09 million, 217 calls. An ordinary flight at 300 m on a phone costs 1.3 million.
- Drawn in software at 1920 by 1080, the top took 1.9 s a picture, a flight at 150 m 2.2 s, the street 1.3 s. That was before the 12,762 lamps of the white field, which are one more set of points in the same draw call.
- Game code during the ride, once the map is there: 0.9 ms a frame, 4.3 ms at worst. The map takes 0.3 to 0.5 s of work in 1,700 steps, at most 4 ms a frame plus the step under way; the longest single step was 13 ms on a machine busy with other suites.
- `tests/sim/flag.sim.mjs` 31/31, with 30 ways and moments to break off the ride. `tests/browser/flag.cjs` 7/7 looks for red, blue and white in the picture. `meet-shows` with the two ride scenes alone 5/5. `shaders` 3/3, `gpu` 3/3, data 15/15.
- Twelve pictures without a switch: as before, but for the noise the tool also finds between two runs of the common branch (up to 220 pixels here, up to 133 there).
- Somebody shown one frame without a word about it said "Chicago" while the field was dark, and "Chicago flag" once it was white. One look each, by a language model and not by a person.
- The full headless set was cut off by a time limit twice, so every suite ran once, but in three goes and on slightly different states of the branch. Red because of this branch, mended and run again: `hoops`, `houses` (its part). `net` was red once on a busy machine and green when run again. After the last merge (common branch at f93f13a6): `flag`, `switches`, `window`, `zoo-walls`, the two ride scenes of `meet-shows`, data and types, and in the browser `shaders` and `flag`: all green. The others were not run again on the merged state.

## Red in the common branch too

Checked on c72c06b3 without this branch, not on the newer state: `light` (2: the shop window and the deck), `falls` (1: the roof at -426, -3481), `memorials` (1: the lily pool is too heavy), `flatcar-months` (1: the pool), `hawk` (1), `parade` (7), `river` (1: Halsted and Diversey). `houses` (1) wants `cards-room` in `src/world/hung.ts`. None of them was touched here.
