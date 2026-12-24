# Tester: what happens when all parts meet

One section per round, the newest first. Faults that belong to a builder who is still at work stand under their name, with the place and a way to see them again. Fixed ones are listed so that nobody fixes them twice.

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
- fishing and free: a boat left in the slip that freezes comes back beside the ice with its bow against it, and stands still at full throttle. `findWater` of "free" turns the bow to open water, `clearOff` in `ice.ts` does not. To see it: save with `ride: 'boat'`, `at: { x: 1306, z: -1074 }`, season winter.
- look: in the motorboat the windshield hides half of the figure in the Look tab.
- figure: a passer-by far away has exactly 420 triangles on your branch, `figures` wants fewer than 420.
- riding: the flames of the jetpack are flat yellow cones over the thighs. From behind they look like yellow trousers (as in version 1). Farther out, thinner or see-through would help. To see it: jetpack, third person, hold Space.
