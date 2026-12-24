# Builder "speed": the game runs on a middling phone as version 1 did

Version 2 has more of everything: houses, trees, people, landmarks. Your job is to make it as quick as version 1 again without making anything uglier. No limit in a suite is raised.

Read `.v2/README.md`, `docs/building.md`, `.v2/reports/{green,houses,street,landmarks-park,acting}.md` for what costs time and why.

## Measure first

One table, version 1 (`origin/main`, in a second worktree) against the common branch: 30 typical views and 5 on a phone (`devices` of Playwright, `lite`), summer noon, summer night, snow. For each: triangles, draw calls, milliseconds a frame, memory (geometries, textures), and once for the whole game: download until one can walk, download after ten minutes of walking, seconds until one can walk, time to build a block (middle and worst), seconds until a new place stands after a jump. Keep the tool in `tests/tools/`, so that one can run it again.

## Then mend, the worst first

1. Building a block: 164 to 217 ms since the new trees and yards, 7 to 34 ms before; a new place 1.5 to 2.7 s against 0.6 to 1.0 s. Look at `src/world/build/` (`grow`, `plot`, `yards`, `grove`, `houseTrim`, `facades`, `look`) and `src/world/worker.ts` with a profile. Pictures before and after must be the same, except where you say so.
2. `skyline`: 300,665 triangles at the reeds of South Pond (limit 150,000), 78 draw calls at the zoo (limit 40).
3. `zoo-budget`, `figures` (422 triangles, limit 420), `trains-cost` (Belmont 98,000, limit 90,000; the builder of `landmarks-north` is slimming it, ask there first).
4. Everything in the table that is more than 15 % worse than version 1: draw together what always stands together, less detail far away, shared materials, nothing built before somebody comes near, work spread over frames.
5. Hitches: walk, ride and fly for a minute each; no frame may take more than three times the middle one because something is being built or a shader is being compiled.

Others work at the same time: `light` in the shaders, `switches` in `patch.ts` and the clock, `join` at bridges and stations, `landmarks-west` in `river.ts`, `crossings.ts`, `banks.ts`. Stay out of `src/landmarks/**` except for what is drawn needlessly.

Push to `claude/v2-speed` after every step that is an improvement by itself, with the common branch merged, and tell the conductor in three lines. The last push by 13:00 UTC. Report: `.v2/reports/speed.md` with the table before and after.

## From the builder of the streets and the surroundings

In the widest view (about 255 calls) the far side of the map and the surroundings take about 63 calls for trees, 50 for rows of houses, 32 for single houses, 18 for land, 14 for tall buildings and 8 for bridges. Only trees and rows are worth merging: one buffer sorted by tile, with the visible tiles copied together whenever the eye has moved some metres.
Estimate, not tried: about 100 calls less, for a few megabytes copied each time. At "Far" it is 163 calls on average now (version 1: 79), on phone settings 109 (63).
