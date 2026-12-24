# Handover "free" (branch `wt/free`)

State: explored and measured V1, wrote the search tools and the first part of the climbing code. **No trap is fixed yet and nothing is wired into the game.** `tsc` passes; no suite was run, no browser picture was seen (the web slot never came).

## Found, checked by playing the untouched V1 headless (`harbor-player.mjs`)
- **No boat can leave Diversey Harbor.** Full throttle from x 1432 ends at x 1466.5 (z -1391), 9 m before the bridge at x 1475..1520; open lake starts at about 1560. Depth under the bridge is 0.12 m, boats need 0.45 (`src/game/vehicles.ts:145`). Cause: `pipeline/write_chunks.py:348` paints decks into the class raster before `aux_raster` (call :363, def :421), so "distance from shore" is 0 under bridges.
- **From a dock one cannot walk ashore**, 3 of 3 tried. The mapped gangway ends far above the dock. Belmont dock 8: gangway end y 2.08, dock y 0.12; stops at (1113.9, -2646.7). Belmont dock 1: (942.6, -2902.5). Diversey dock 3: dock y 1.27, gangway 2.46, stops at (1240.5, -1321.5) under its slab.
- **Swimmers at walls:** Belmont east wall 7 of 9 get out, not at (1129, -2626) and (1132, -2617). Diversey west 8 of 8 and east 4 of 4 do. Cause: `CLIMB_OUT` 2.6 m counts from the feet (`src/player/player.ts:5`, `:101`), so it reaches 2.4 m at a shallow wall foot but only 1.3 m in deep water. Making walls deep (below) breaks these exits unless the new climb-out goes in with it.

## Found by reading and probing, not played
- `World.depth` (`src/world/world.ts:434`) = 0.12 + 0.085 x distance from shore for every lake edge, docks and walls too. Boats are held 3.9 m off every dock; between the docks only thin strips are open. It feels like invisible walls.
- Getting off a boat allows 2.3 m of height (`src/game/garage.ts:179`), harbor walls are 2.4 to 2.5 m, so one lands in the water there.
- `findWater` (`garage.ts:121`) takes the nearest fit and never asks whether open water can be reached from it.
- Raw LiDAR (`lidar.py`): docks are 0.6 m (Belmont) and 0.8 m (Diversey) above the 2017 water, which stood 1.15 m above our y = 0. In our data Belmont docks lie at 0.12, Diversey at 1.27.

## Whole-map sweep of V1, height fields only
137.2 M cells of 0.5 m in play, 433,801 (0.32 %) in 6,903 pieces without a way out: 94 of 100 m2 or more, 417 of 10 to 100, 2,185 of 2 to 10, 4,207 under 2.
List: `.v2/free/v1-traps.json` (x, z, m2, lowest y, kind; pieces from 3 m2). These are **candidates, none verified with the real player**, so do not report 6,903 as "traps before".
- Known false: North Pond, 38,078 m2 at (1065, -895). The tool gave ponds the limit for land. Fixed in the tools afterwards, **scan and flood not re-run**, so all counts above still contain it.
- Probably false: Wrigley Field, five pieces around (-406, -3193), (-478, -3044). The field knows only a lowest and a highest floor per cell.
- Closed on purpose: zoo pens around (1350, -100) (`World.enclose`, players are let out by themselves).
- Not looked at: (402, 742) 4,174 m2, (1446, 1125) 1,683, (992, -317) 1,054, (1187, 1442) 880, (839, -1369) 613, (1200, 1412) 595, (-1831, -2155) 501, (377, 1420) 499.

## Built (commit on `wt/free`)
- `src/player/climb.ts`: `scout()` finds an edge ahead, checks room above and behind, refuses `enclose` rings and the map edge; `follow()` gives the path of the feet. `Climb` is the interface for animators (kind, t, time, from, to, edge, dir, rise, hands, feet, hold, speed, side). **Never executed.** `Ladder` is only a type.
- `src/world/collision.ts`: `tops()`, and `Seg.shut` for barriers that must not be climbed (nothing sets it yet).
- `.v2/tools/free/`: `go.mjs` bundles and runs a script (`ROOT=<other checkout>` for before/after); `scan.mjs OUT` (255 s, 1.2 GB) then `flood.mjs OUT RESULT [land cm] [water cm]` (about 2.5 min); `harbor-player.mjs`; `harbors.mjs` plan pictures; `probe.mjs`; `lidar.py`.

## Decided
- Depth: use the unused 4th channel of `aux` (always 255, `write_chunks.py:446`) for the depth. Shallow only near sand, deep right beside docks and walls, computed before decks are painted. The water shader (`src/render/materials.ts:158`) should use it too, so pale water means shallow. Separate last commit `data: ...`.
- Docks in both harbors float at y 0.55: set the 2 m height nodes under pier and water there to 0.43 in the worker, beside `regrade` in `src/world/worker.ts`. Drop the mapped gangways (`clearing` with `decks`) and build hinged ones from the wall to the dock, about 11 degrees.
- Climbing: Space while pushing. Vault to 1.2 m, fences and ledges to 2.4 m from the feet; ledges also from a jump (about 3.4 m from the ground, garage roofs), fences not. Out of the water by pushing alone, to 2.7 m above the water line; higher walls get ladders. Prompt "Climb" when pushing against something climbable; same button on phones.
- Swimming 2.6 m/s, 4.6 with Shift (guesses).
- Ladders by rule every 40 m from the wall segments the worker already has (`sk` in `src/world/build/ground.ts`).

## Agreed with "race" (they proposed, I accept)
They cut `stepSlide` into `hull.drive`, `glide`, `hull.float`; hull in `src/game/boats.ts` is theirs, **`glide(h, q)` in `vehicles.ts` is ours**: h is always 1/120 s, cheap, no `Math.random`, may change x, z, vx, vz, yaw. A graze costs little speed, a head-on hit much, but the boat is drivable at once. Merge `wt/race` before touching it.
Keep free: Belmont mouth x 1290..1420, z -2520..-2380; basin x 1100..1290, z -2560..-2280; Diversey channel x 1430..1600, z -1440..-1370 and x 1405..1460, z -1400..-700; river and canal.

## Plan, in this order
1. Depth channel, bridge fix, dock height, gangways. Goal: boat reaches x 1560, 3 of 3 docks lead ashore.
2. Wire climbing into `Player` (`climb`, `remember`/`leads` must know it), climb-out by water line, pose, camera, sounds, prompt. Goal: 21 of 21 swimmers out. Then `falls`, `zoo-walls`, `rides`, `slips`.
3. `glide`: slide along walls, push off, free a wedged hull after 2 s; `findWater` only where open water is reachable; exit onto walls up to 2.6 m. Sweep every boat over harbors, river, lagoons; see whether low bridges block and make that visible (not examined).
4. Real-player check of the candidates (search with `Player.update`), then ladders or rules for closed courtyards. Then report before and after from the same tool.
5. Land vehicles that are wedged (not examined). Cleats, ladders, lamps, winter look of the docks.
6. Climb reach against closed places: zoo pens, invisible `Builder.fence` barriers (set `shut`), scoreboard room (`src/landmarks/wrigley/game/loft.ts`), keys (`src/landmarks/hunt/`).
7. `tests/sim/free.sim.mjs` (one minute, random sample, printed seed), full sweep as a script, report.

## Went wrong
- My guess that Diversey's west wall is 1 cm too high for swimmers was wrong when played: check with `Player`, not with arithmetic.
- About 9 minutes lost waiting for a browser slot. Nothing about looks (dock height, pale water, gangways) has been seen by eye.
