# Green: handover

State: **finished and handed in.** Everything is on `claude/v2-green`, the common branch was merged last at `8027a30`. What is there, the decisions, the numbers and the faults for `LOG.md` are in `green.md`. This file is for whoever goes on.
It replaces the handover from before the work began; that one is in the history of this file.

## Tested

- On the last merge: `tsc`, data 8 of 8, headless `green` 12, `animals` 28, `street` 10, browser `green` 14, `gpu` 3. All passed.
- On the merge before that: all 46 headless suites (`street` failed while browsers ran beside it, `animals` missed its rabbit; both pass now), browser `terrain`, `trains-clear`, `phone`, `zoo` passed, `zoo-budget` 4 of 5 (see `green.md`).
- **Not run on the last merge:** the other headless and browser suites. That is the first thing to do.
- **Never measured:** frames per second on a real graphics card or on a phone. This machine draws in software, so only triangles, calls and milliseconds of the processor are known. The new shaders of leaves, needles, lawn and snow cost more per pixel than V1's.

## Open, most important first

1. Three decisions of the lead: window boxes (here, or by "houses"), pumpkins on the stoops (they are in both branches), and the merge with "houses", "street" and "beyond" (conflicts in `world.ts`).
2. Loading: a block takes 164 to 217 ms here, V1 7 to 34. No single hot spot is left (`prof.sh`: yards 33, cover 22, small plants 25, snow 17 ms in Node). An idea, not tried: send blocks as before and build yards, small plants and snow in a second job, only within about 250 m. `world.isReady` would have to wait for it close to the player, or hedges pop up after a teleport.
3. After "landmarks-park" is merged: a `clearing` for the Lily Pool, or lilies grow there twice.
4. After "houses" is merged: look at front yards again (`yardcam.cjs`). They follow `steps`, and `doorU` where a door has none.
5. Small things to improve: bare crowns against a bright sky are too light from about 60 to 130 m; leaf piles do not move; snow does not drift against walls.

## Traps

- **The raster of a block has no building cells** in any of the 499 blocks. Whoever needs to know where houses are takes `withHouses` (`build/plan.ts`). `C.RIVER` is 28, `C.POND` 29.
- Trees and small plants have no `position` attribute. three counts nothing then: `setDrawRange` is needed, and after a list has grown `renumber()` (`grove.ts`), or the renderer goes on drawing only as many as before. That hid a third of the trees for a while and made the counts look too good.
- `grove.add` keeps the array of matrices and reads it later, because `onChunk` callbacks (such as `landmarks/trains/track.ts`) still change it. Trees with size zero are skipped.
- Near and far trees agree only because `own()` and `speciesAt()` use the measures of the tree and squares whose lines run along whole metres, where few trees stand. The two lists differ by up to 1.4 cm.
- A new small plant needs: a number in `S`, `SHAPES` one higher, a row in `YEARS`, a shape in `shapes()`, perhaps a radius in `HEADS`. A new row in the table of the year needs `HERB` and `HERBS`.
- Corners of the shapes are half floats. The tier of a spruce sits behind the point of its kind (`NEEDLE + tier * 0.02`).
- Transparency counts samples (alpha to coverage), and alpha must not reach the canvas: that is what the custom blending is for.
- `green.bin` also says where the map begins. Without it nothing grows in yards. `build.sh` makes it after `write_chunks`.
- In scripts: season and date reach trees and yards with the next `stage.render`. Spots 47 and 55 of `spots.json` stand inside a house: brown soil there is no fault.
- Two browsers at a time are the most this machine can take; a third was killed for lack of memory.

## Going on

`. .v2/setup`, `game-up`. Then `node .v2/tools/green/look.cjs .v2/tools/green/spots.json $OUT/pics/x --cond summer,fall,snow,spring,night,xmas` (58 spots, about 10 minutes with two browsers and half of the spots each) and `python3 .v2/tools/green/cmp.py $OUT/pics/x`.
V1's counts are in `v1-counts.json`, so nobody has to build V1 again for that. For V1's pictures: `git worktree add` at `91ce124`, `npx vite build --outDir …`, `static.mjs` on a port of its own, and `URL=` before `look.cjs`.
Other tools: `yardcam.cjs`, `plantcam.cjs`, `pop.cjs`, `prof.sh` (build time by step), `bands.cjs` (trees by distance), `calls.cjs` (draw calls by object), `sheet.py`.
