# free: nobody ever gets stuck

From every place of the map one can stand or swim at, a way leads back to the streets by ordinary means, found and walked by the real player. Pictures: `free-traps.jpg` (before and now), `free-climb.jpg`, `free-harbor.jpg`.

## Before and after

Same tool for all three (`tests/tools/sweep.mjs`): every level to stand on in half-metre cells, and the real `Player` sent to look for a way out of everything that is not certain. Checked against the merged common branch, 60 m beyond the line of the map included.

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
| boats called along every shore, rammed, left, boarded, driven away | not comparable | @BOATS@ |

- 6,000 random walkers sent home from anywhere: @WALK@.
- Every fence of the zoo pushed at from outside, 1,534 places, six ways each: nobody gets in. Nobody climbs out of the scoreboard room, and there is no room behind the treasure door.

## What is there now

- **Climbing** (`src/player/climb.ts`, `player.ts`): vault to 1.2 m, up to 2.4 m, over thin walls, out of the water by pushing alone, up and down ladders. Works on everything solid, nothing is marked. "Climb" as a prompt, on phones on the jump button. Whoever is wedged steps back, or climbs out by themselves.
- **Poses** (`src/player/pose.ts`) for the new figure: hands close around edges and rungs where they are drawn, feet stand on the wall and on top.
- **Ladders and doors** (`src/world/ladders.ts`, `public/data/ladders.bin`, 17 KB): 340 by rule on river, canal and harbors, @LADDERS@ in courts and light wells and @DOORS@ doors to the stairs where a wall is higher than 16 m. A player has climbed each of them.
- **Docks** (`exteriors/harbors.ts`): level right up to the wall, bridges that meet the path, cleats, 80 swim ladders, moored boats, lamps that light planks and water.
- **Boats** (`glide`, `wedged`, `wayOff` in `vehicles.ts`): slide along docks, free themselves after two seconds, never through a wall if there is another way. Called only where they get away from.
- **Land vehicles and aircraft**: free themselves, are only put where they can drive off; getting off finds a place lower down, some steps back in a gap, never beyond a fence if there is one on this side.
- **Parked cars** are solid as drawn, body and cabin: one steps onto the hood, then onto the roof.
- `docs/building.md`, "Nobody gets stuck", says what a new place has to keep to and how to check it.

## Decided

- Ladders in courts come from a list made by a tool, not from a rule at run time: finding them takes minutes. **After a merge that changes houses, ground or fences run the sweep again** (commands in the guide). A ladder whose wall is gone is left out by itself.
- Climbing into an enclosure is refused, also onto its wall. Whoever gets in from the air is let out.
- A boat boards from 4.6 m from its hull, because docks and hulls keep a distance.
- R stays as the last resort. The tests never use it.

## Tests

- `free` (new, 11 checks, half a minute alone): random blocks, banks, docks, boats, vehicles, pens, ladders and doors, others every run, `SIM_SEED` repeats one. More than 30 different seeds were run; what they found is fixed, among it a harbor bridge that was missing while the map loaded, and a boat that hung on the corner of a dock by three millimetres for good.
- `tests/tools/sweep.mjs`: the full sweep, about nine minutes; `walk`, `boats` and `drive` for walkers and vehicles.
- @SUITES@
- `falls`, `ice` and the others are unchanged and pass.

## Wrong or approximate, for `LOG.md`

- Ladders in courts are placed by where they work, not by how a house looks; some run across a window.
- What one bumps into at a bank follows a raster of half a metre, what one sees does not. Hands and ladders are corrected for it, a swimmer may stop up to 35 cm before or behind the wall that is drawn.
- Back porches of the houses are only drawn. One cannot climb them.
- Cars in traffic are still plain boxes.
- A swan boat that is rammed into a berth beside a moored boat may need a few tries, 1 to 2 % of the trips had a pause of 4 to 7 seconds.
- V1's boats could not turn on the spot, so numbers of trips by boat cannot be compared fairly; they are left out above.
- Phones were only emulated.

## For others

- `race`: your hull (`boats.ts`) is untouched. `glide` keeps the push off a dock now; courses in open water never see it. A helmsman for tests is in `tests/sim/afloat.mjs`.
- `W.brink(x, z, dx, dz)` gives the edge of a bank or dock as it is drawn. Use it for anything that stands at the water.
- An invisible barrier needs `shut: true` in its `Seg`, or people climb thin air. `Builder.fence` does not set it.
