# Tester: what happens when all parts meet

One section per round, the newest first. Faults that belong to a builder who is still at work stand under their name, with the place and a way to see them again. Fixed ones are listed so that nobody fixes them twice.

## Round 2, common branch at e63b720, then 29bf27a (races, bags, stones, plane, volleyball, border, kit)

### Fixed

- My own zoo fix of round 1 also waited for the barns 440 m away. Until they stood no animal appeared around the player, and teleports there took longer. Only places within 160 m are waited for now.
- Whoever closed the page in the middle of a race on a lent jet ski came back swimming in the lake: the save kept a vehicle that is not unlocked. A lent one is not kept any more, and one comes back in the motorboat.
- `docs/building.md` had the marks of an unfinished merge in it, on the common branch and on nine others. Taken out, and `tests/data.test.mjs` looks for such marks in every file.
- The journal drew a half full bar beside "Down on the star, not played yet", because it read "Bronze at 50 of 100" as progress.
- Volleyball was played through a cab parked on the court. It is put away now, as at bags, golf and the plate.
- While a game, a ride or a flight had the player, the open tutorial kept its box in the picture; on a phone it covered the player's own figure at volleyball. It waits now and goes on afterwards.
- On short phones the thumb stick lay over the "Start" button of a race.
- The list of places (now about 300) asked the clock and made garbage for every one of them in every frame. On a machine where the updates alone take 12 ms no place was ever built; now one is in every frame.

### Suites

- `meet` also breaks off races, the three flights from the jetty, the derby, the nine at-bats and volleyball.
- `both` also closes the page in a lent vehicle.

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
- vehicles: the picture of the jetpack in the garage and the figure in the air have flat yellow flames.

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
