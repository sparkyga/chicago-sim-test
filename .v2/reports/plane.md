# plane: the seaplane, seven courses in the air, and what one does with it off the jetty

Branch `claude/v2-plane`, with `claude/v2-race` (b0b3a6c) and the common branch (012e0fd) merged. Replaces `plane-handover.md`.

![Ghost ahead on the Gold Coast slalom](plane-towers.jpg)

## Built

| What | Where |
| --- | --- |
| Flight model, fixed step of 1/120 s: turns, climbs, stalls, tricks, landing on water and land. New: a pull costs speed, and low things up to 13 m are hopped over instead of throwing the plane back | `src/game/flight.ts` |
| Hands, camera, effects: mouse, keys, thumb, controller. New: a mark for where it flies to, a camera that stands farther back on tall screens and ducks under bridges, `controls()` with the right names of the keys | `src/game/pilot.ts` |
| Water: sheets of spray from both floats, a ribbon behind each, a burst on touching down, two streaks that the wing tips lift on a low pass | `src/game/floats.ts`, `src/render/spray.ts` |
| Model and cockpit: three dials that work, stick, throttle and pedals that move, the pilot's own arms and knees, lamps and lit paint after dark | `src/game/seaplane.ts` |
| Smoke that is a closed trail (H) | `src/render/smoke.ts` |
| Seven courses with ghosts, medals and names for the gates | `src/landmarks/races/air.ts`, `airghosts.json` |
| Dotted way through a course in the air, tall pylons, big arch, cloth over a finish, chevrons, curtains as high as the pylons | `src/game/race/way.ts`, `marks.ts` |
| Jetty, hut, Lucille the mechanic, lamps at night | `src/landmarks/seaplanes/base.ts`, `seaplanes.ts` |
| First flight in five steps | `lesson.ts` |
| "Down on the star": land in the orange water, stop on the star of the flag, three gulls hold up cards | `landing.ts`, `judges.ts` |
| "Sixty seconds": six tricks in front of a full beach, new ones in a row count more | `stunts.ts`, `crowd.ts` |
| The August show, Friday to Sunday by day | `show.ts` |
| Notes for builders | `docs/building.md`, "Races" and "Flights" |

The courses, the easy ones first: Pylon laps, Shoreline run (inside the breakwater), Gold Coast slalom (between the towers), River run (over the bridges or under them), Knife and butter (level at blue, on edge at orange), String of lamps (a spiral, always at night), Postcard run (10 km of sights, through the ballpark).

## Decisions

- Everybody starts afloat, so everybody has the same takeoff. Low is fast. Weather never decides.
- The dotted line shows a safe way, not the best one. On the river it leads over the bridges. Under them is faster.
- Medals are measured: simulated newcomers get bronze (with mouse or thumb silver on the slalom and the lamps), practised ones silver, good ones gold. The fourth lies 0.7 to 2.2 seconds above the best line known.
- A landing is judged by where it stops (60), where it touches down (25) and the middle of the lane (15). Engine after touching down and bounces cost points. How softly one lands is not judged, because the plane flares by itself.
- After a round only the keys stay on the screen that one still needs.
- The plane always levels out by itself. No torque, no engine trouble, and no wind but the one at the edge of the map.
- At the edge it turns back by itself, about 50 m before the line. `src/game/edge.ts` adds the wind and the words, and afloat the current.

![Under the bridge at Cortland Street](plane-bridge.jpg)

## Tested

- 39 of 40 headless suites (722 of 723 checks) and the data tests pass on the merged state. The last one is `animals`: it draws its animals by chance and now and then fails a check, each time another one, on the common branch as well (2 of 7 runs there, 3 of 8 here). `plane` 47 checks, `airraces` 46, `races` 51, `courses` 24. The check for the camera under a bridge fails without the change (2.0 m from the plane instead of 11.7 m).
- Browser suites: twelve of thirteen pass, the list is at the end.
- Simulated people, eight flights each with mouse, keys and thumb, median seconds:

| Course | New | Some practice | Good | Medals |
| --- | --- | --- | --- | --- |
| Pylon laps | 71 / 79 / 72 | 58 / 59 / 59 | 50 / 52 / 51 | 94, 66, 55, 48.5 |
| Shoreline run | 111 / 120 / 108 | 90 / 91 / 90 | 74 / 75 / 75 | 136, 99, 79, 72.5 |
| Gold Coast slalom | 46 / 63 / 47 | 41 / 46 / 42 | 34 / 39 / 36 | 70, 50, 40.5, 33.2 |
| River run | 74 / 80 / 73 | 60 / 62 / 60 | 50 / 52 / 51 | 92, 68, 54.5, 48.9 |
| Knife and butter | 96 / 134 / 98 | 77 / 85 / 76 | 70 / 73 / 68 | 138, 91, 76.5, 63.5 |
| String of lamps | 65 / 83 / 67 | 58 / 68 / 59 | 48 / 54 / 49 | 96, 74, 56, 47.2 |
| Postcard run | 224 / 250 / 222 | 181 / 191 / 183 | 150 / 156 / 152 | 285, 208, 165, 149 |

- Nothing stands in the way of the dotted line on any course. A bot wins the fourth medal on all seven in the real game: 47.48, 71.08, 32.52, 47.89, 62.02, 46.30, 146.83 s.
- 30 and 144 frames a second give the same time to the first gate within 0.02 s.
- With a controller and nothing else: takeoff, turns, roll, loop, landing, a race with restart and leaving.
- Cost to draw: plane 14,000 triangles in 45 calls (63 before), a course at most 12,000 in 15, the full beach 100,000 in 34, jetty with the plane 22,000 in 65. The game code of the tricks minute takes 0.2 ms a frame.
- Loading at top speed (68 m/s), measured before the last merges: the ground was always there, at least 540 m ahead with desktop settings and 330 m with phone settings.
- Pictures looked at: every course from the chase camera, some from the seat, by day and night, on phones both ways round, jetty in snow.

![Three judges](plane-gulls.jpg)

## Wrong or approximate

- No real person has flown it. "New" and "good" are models of reaction, tapping and care.
- The sound has never been heard, only checked for errors.
- Frame rates on real phones are unknown. The browser here draws in software.
- Knife and butter is hard for newcomers with keys: about five missed gates in 18. That is why it comes fifth.
- The fourth medal of the tricks minute (2,100 points) is an estimate. The best simulated minute reached 1,980 without flying through the gate of pylons.
- The trusses of the bridges are only for the eye. One flies through their lower beams, while decks and piers are solid. Under the five bridges there are 6 to 7.7 m of air, under a footbridge 4.2 m.
- The plane bounces off buildings, and nothing ever breaks.
- Rings, pylons, raft, star and stage are inventions. The names at the rings are true for what lies below or next to them.
- The show is no real event: one red biplane that nobody has to recognise.

## For others

- `Gate.line` and `rule` for the air, `Sortie` for short flights, `controls()`, `Spray(most)` with `soft` sheets, `lamps()` for small lights: all in `docs/building.md` or in the comments.
- After a change to `flight.ts` or to a course every shipped ghost is wrong. `.v2/tools/plane/`: `bot.mjs <course> 38 save`, `ghosts.mjs`, `people.mjs <course>`, then the medals. Run them with `node .v2/tools/plane/run.mjs <script> …`.
- Pictures: `course.cjs` films a course as somebody flies it, `pic.cjs` takes any moment, `show.sh` the August show, `cost.cjs` measures.
- Shared files touched: `race.ts`, `race/marks.ts`, `race/panel.ts`, `render/spray.ts`, `render/materials.ts` (`M.SHOW`), `world/build/shape.ts` (`put` is public), `ui/hud.ts`, `ui/options.ts`, `core/settings.ts` (`flyByMouse`), `game/edge.ts` (the plane keeps its own turn and view). `M.SHOW` is surface 15 now, because `M.FLASH` took 14.

![Takeoff](plane-takeoff.jpg)

## Browser suites

On the final state: ui 25, phone 47, pad 9, ride 21, rides 10, races 26, start 15, sound 8, all pass. Before the last two merges: hands 9, exteriors 18, neighbors 37, places 5, all pass. `figures` fails in one check: a person near by has 2,352 triangles. The common branch fails the same check without this work.
