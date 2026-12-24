# free: nobody ever gets stuck

From every place of the map one can stand or swim at, a way leads back to the streets by ordinary means, found and walked by the real player. Pictures: `free-traps.jpg` (before and now), `free-climb.jpg`, `free-harbor.jpg`.

## Before and after

The same tool for all three (`tests/tools/sweep.mjs`): every level to stand on in half-metre cells, and the real `Player` sent to look for a way out of everything that is not certain. "Now" is the common branch as merged at the end, with 60 m beyond the line of the map.

| | places without a way out | area | in animal pens |
|---|---|---|---|
| V1 | 1,497 | 46,034 m² | 31 |
| the state I took over | 1,322 | 41,001 m² | 21 |
| now | **0** | 0 | @PENS@, a keeper lets one out after 4 s |

@TRIED@

| | V1 | now |
|---|---|---|
| swimmers who climb out right where they are, 3,000 random points of all banks | 84 % | 97.5 %, for the others the next ladder is within 75 m |
| boats that leave Diversey Harbor | none, the channel was 12 cm deep | all |
| from a dock ashore on foot | 0 of 3 | 22 of 22 docks |

- **Walkers**: @WALK@
- **Boats**: 1,439 called along every shore, rammed into the nearest wall, left, boarded, driven off: 10 times none came because there was no room to get away, 1,418 trips, all got away, 6 of them on the second try. V1's boats cannot turn on the spot, so the same helmsman says nothing about them.
- **Land vehicles and aircraft**: 720 random places, driven into whatever is there. All can be moved and left. About one trip in twenty is not finished by the simple driver of the test in a narrow yard; put back at the spot, each of the worst ones drives off.
- **Zoo**: every fence pushed at from outside, 1,534 places, six ways each: nobody gets in. Nobody climbs out of the scoreboard room, and there is no room behind the treasure door.

## What is there now

- **Climbing** (`src/player/climb.ts`, `player.ts`): vault to 1.2 m, up to 2.4 m, over thin walls, out of the water by pushing alone, up and down ladders. Works on everything solid, nothing is marked. "Climb" as a prompt, on phones on the jump button. Whoever is wedged steps back, or climbs out by themselves.
- **Poses** (`src/player/pose.ts`) for the new figure: hands close around edges and rungs where they are drawn, feet stand on the wall and on top.
- **Ladders and doors** (`src/world/ladders.ts`, `public/data/ladders.bin`, 17 KB): some 340 by rule on river, canal and harbors, @LADDERS@ in courts and light wells, @DOORS@ doors to the stairs where a wall is higher than 16 m. A player has climbed each of them.
- **Docks** (`exteriors/harbors.ts`): level right up to the wall, bridges that meet the path, cleats, 81 swim ladders, moored boats, lamps that light planks and water.
- **Boats** (`glide`, `wedged`, `wayOff` in `vehicles.ts`): slide along docks and free themselves after two seconds, through a wall only if there is nothing else. Called only where they get away from.
- **Land vehicles and aircraft** free themselves and are only put where they can drive off. Getting off finds a place lower down or some steps back in a gap, and never beyond a fence if there is one on this side.
- **Parked cars** are solid as drawn, body and cabin: one steps onto the hood, then onto the roof.
- `docs/building.md`, "Nobody gets stuck", says what a new place has to keep to and how to check it.

## Decided

- Ladders in courts come from a list made by a tool, not from a rule at run time: finding them takes minutes. A ladder whose wall is gone is left out by itself.
- Climbing into an enclosure is refused, also onto its wall. Whoever gets in from the air is let out.
- A boat is boarded from up to 4.6 m from its hull, because docks and hulls keep a distance.
- R stays as the last resort. No test uses it.

## Tests

- `free` (new, 11 checks, half a minute alone, over a minute among others): random blocks, banks, docks, boats, vehicles, pens, ladders and doors, others every run; `SIM_SEED` repeats one. It has run with more than 30 seeds. What that found is fixed, among it a harbor bridge that was missing while the map loaded, and a boat that hung on the corner of a dock by three millimetres for good.
- `tests/tools/sweep.mjs`: the full sweep, ten minutes on four cores. `walk`, `boats` and `drive` are its phases for people and vehicles.
- @SUITES@
- Changed check: `exteriors` (browser) counted everything repeated in the harbor as boats. It now asks for boats, 0 in winter, and for cleats and ladders, which stay.

## Wrong or approximate, for `LOG.md`

- Ladders in courts stand where they work, not where a house would have them. Some run across a window.
- What one bumps into at a bank follows a raster of half a metre, what one sees does not. Hands and ladders are corrected for it; a swimmer may stop up to 35 cm before or behind the wall that is drawn.
- Back porches are only drawn. One cannot climb them.
- Cars in traffic are still plain boxes.
- One or two boat trips in a hundred had a pause of 4 to 8 seconds between a dock and a moored boat.
- Phones were only emulated.

## For others

- **After a merge that changes houses, ground or fences run the sweep again** (commands in the guide). The last merges brought five and six new traps, all solved by ladders it found.
- The lake is deep right beside walls and docks now. What stands on its bed there would be 3 m under water: ask `W.depth`, or stand at the surface as the race boards do now (`race/stand.ts`).
- `W.brink(x, z, dx, dz)` gives the edge of a bank or dock as it is drawn. Use it for anything that stands at the water.
- An invisible barrier needs `shut: true` in its `Seg`, or people climb thin air. Today every `Builder.fence` has something drawn on it.
- race: your hull (`boats.ts`) is untouched. `vehicle.led()` tells a vehicle that somebody else moves it, so that it does not think it is wedged; the edge of the map uses it for the bus.
