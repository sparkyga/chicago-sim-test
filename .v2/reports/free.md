# free: nobody ever gets stuck

From every place of the map one can stand or swim at, a way leads back to the streets by ordinary means, found and walked by the real player. Pictures: `free-traps.jpg` (before and now), `free-climb.jpg`, `free-harbor.jpg`.

## Before and after

The same tool for all three (`tests/tools/sweep.mjs`): every level to stand on in half-metre cells, and the real `Player` sent to look for a way out of everything that is not certain. "Now" is the common branch as merged at the very end, with the new houses, with 60 m beyond the line of the map.

| | places without a way out | area | in animal pens |
|---|---|---|---|
| V1 | 1,497 | 46,034 m² | 31 |
| the state I took over | 1,322 | 41,001 m² | 21 |
| now | **0** | 0 | 16, a keeper lets one out after 4 s |

142,716,765 places are in play. All but 455,859 lead home for certain; the rest hangs together in 8,829 pieces, and the real player got out of every one of them: 8,972 times on foot, 1,321 by a ladder, 1,150 pulling up, 494 over a wall, 487 out of the water, 101 by a step, 75 by a vault, 62 by a door.

**The cells miss something, and that is found now too.** A gap between two houses that is hardly wider than a person can lie between two rows of cells. A run with the cells moved by a quarter of a metre found 35 more places. So the sweep has a further part (`gaps`): wherever the middle of a cell has no room for the body, it is pushed out of the walls as the game does it, and the real player starts from there. On the final map that were 78,498 spots and 48,091 searches. 95 gaps had no way out when I first looked, now none. The run with moved cells afterwards found none that this part had not found. The numbers for V1 and for the state I took over are without `gaps`; with it they would be higher.

| | V1 | now |
|---|---|---|
| swimmers who climb out right where they are, some 2,500 points of all banks | 84 % | 92 %, before the river got its high quays 97.7 %; for the others steps or a ladder are near |
| boats that leave Diversey Harbor | none, the channel was 12 cm deep | all |
| from a dock ashore on foot | 0 of 3 | 22 of 22 docks |

- **Walkers**: 6,000 sent home from anywhere, all get there, 10 seconds each on the way. 262 had to look around for the way for a moment.
- **Boats**: 1,595 called along every shore on the merged map, rammed into the nearest wall, left, boarded, driven off: 14 times none came because there was no room to get away, 1,578 trips. One jet ski was still on its way when the time was up, all others got away; six stood still for 4 to 8 seconds on the way.
- **Land vehicles and aircraft**: 1,080 random places in three runs, driven into whatever is there. All can be moved and left. About one trip in fifteen is not finished by the simple driver of the test in a narrow yard; put back at the spot, each of the worst ones drives off.
- **Zoo**: every fence pushed at from outside, 1,517 places, six ways each: nobody gets in. Nobody climbs out of the scoreboard room, and there is no room behind the treasure door.

## What is there now

- **Climbing** (`src/player/climb.ts`, `player.ts`): vault to 1.2 m, up to 2.4 m, over thin walls, out of the water by pushing alone, up and down ladders. Works on everything solid, nothing is marked. "Climb" as a prompt, on phones on the jump button. Whoever is wedged steps back, or climbs out by themselves.
- **Cracks and holes**: nobody falls into a crack between two houses or through a hole in a floor that is narrower than they are, on foot or with a vehicle. The edges carry them, and one walks across. Before, 8 of 771 cracks between roofs held people for good.
- **Trunks**: a tree or post that closes a gap or the corner of a yard is not solid, one squeezes past (`closes` in `collision.ts`). It is found out when somebody touches it for the first time, some 1.5 % of all posts.
- **Poses** (`src/player/pose.ts`) for the new figure: hands close around edges and rungs where they are drawn, feet stand on the wall and on top.
- **Ladders and doors** (`src/world/ladders.ts`, `public/data/ladders.bin`, 18 KB): by rule on banks, 164 where no quay brings its own steps, 1,433 in courts and light wells, 67 doors to the stairs where a wall is higher than 16 m. A player has climbed each of them.
- **Quays** (`exteriors/banks.ts`): one could step off into a strip of 10 cm between the pavement and the wall, or through holes at its back, and end under the pavement. Closed.
- **Docks** (`exteriors/harbors.ts`): level right up to the wall, bridges that meet the path, cleats, swim ladders, moored boats, lamps that light planks and water.
- **Boats** (`glide`, `wedged`, `wayOff` in `vehicles.ts`): slide along docks and free themselves after two seconds, out of a tight slot in the direction one steers, through a wall only if there is nothing else. Called only where they get away from.
- **Land vehicles and aircraft** free themselves, from a roof too small to drive on over its edge, and are only put where they can drive off. Where there is no room to get off, asking once more leaves the vehicle behind.
- **Parked cars** are solid as drawn, body and cabin: one steps onto the hood, then onto the roof.
- `docs/building.md`, "Nobody gets stuck", says what a new place has to keep to and how to check it.

## Decided

- Ladders in courts come from a list made by a tool, not from a rule at run time: finding them takes minutes. A ladder whose wall is gone is left out by itself.
- Climbing into an enclosure is refused, also onto its wall. Whoever gets in from the air is let out.
- A boat is boarded from up to 4.6 m from its hull, because docks and hulls keep a distance.
- R stays as the last resort. No test uses it.

## Tests

- `free` (new, 12 checks, one to two minutes): random blocks, cracks between roofs, banks, docks, boats, vehicles, pens, ladders and doors, others every run; `SIM_SEED` repeats one. It has run with more than 50 seeds, and what that found is fixed. The last eight passed.
- `tests/tools/sweep.mjs`: the full sweep, 17 minutes on four cores. `walk`, `boats` and `drive` are its phases for people and vehicles.
- On the final state (`f485660e` and the merge before it): the full sweep, `free`, `falls`, `seams`, `slips`, `zoo-walls`, `ballpark`, the data test, types, and in the browser `walk`, `walls`, `phone`, `stream`. All passed.
- One merge earlier, before the last small changes to climbing, landing and ladders: all 132 headless suites once, and the walkers, boats and vehicles above. 126 suites passed at once. `falls` had found a mistake of mine (fixed), `net`, `odds` and `street-player` failed under load and passed alone, `guests` has runs without a child now and then, and `visit` (somebody walks 1 to 2 cm into a local) failed on the common branch as well. Browser suites from then: `exteriors`, `ui`, `places`, `zoo`, `races` passed; `street` counts 15 draw calls instead of 12 for cars and people, on the common branch too. **The full headless set has not run again since the last merge.**
- Changed checks, each because it asked for the wrong thing: `exteriors` (browser) counted everything repeated in the harbor as boats, now it asks for boats, 0 in winter, and for cleats and ladders, which stay. `soak` called somebody who climbs out at the drawn edge of a bank "under the ground"; it now compares with the lowest ground within 0.6 m while one climbs.

## Wrong or approximate, for `LOG.md`

- Ladders in courts stand where they work, not where a house would have them. Some run across a window.
- What one bumps into at a bank follows a raster of half a metre, what one sees does not. Hands and ladders are corrected for it; a swimmer may stop up to 35 cm before or behind the wall that is drawn.
- Whoever stops exactly over a crack stands on air for that moment.
- Cars in traffic are still plain boxes.
- A boat that lies in a slot between a dock and a moored boat needs up to 7 seconds of throttle to come out.
- Phones were only emulated.
- The full sweep ran on a summer day only. On a winter day with ice I tried 60 places on the harbor slip and all of North Pond, some merges ago: everybody got off.

## For others

- **After a merge that changes houses, ground or fences run the sweep again** (commands in the guide), with `ladders,keep --add` if it finds something. Every merge so far has brought a few new places.
- If a line stops swimmers in front of a wall or a bank (`fence`), the floor on top has to reach a little beyond that line.
- The lake is deep right beside walls and docks now. What stands on its bed there would be 3 m under water: ask `W.depth`, or stand at the surface as the race boards do now (`race/stand.ts`).
- `W.brink(x, z, dx, dz)` gives the edge of a bank or dock as it is drawn. Use it for anything that stands at the water.
- An invisible barrier needs `shut: true` in its `Seg`, or people climb thin air.
- race: your hull (`boats.ts`) is untouched. `vehicle.led()` tells a vehicle that somebody else moves it, so that it does not think it is wedged; the edge of the map uses it for the bus.
