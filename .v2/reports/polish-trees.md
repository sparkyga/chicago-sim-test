# Trunks, pits and crowns

Sheet: `polish-trees.jpg`, twelve places before and after.

## Where the rule lives, and why

In the worker, not in the tiles: `src/world/build/trunks.ts`. There is no `pipeline/trunks.py`, and no tile and no `.bin` has to be made again for this job.

- What a trunk must keep clear of is known only there: steps, porches and doors come from the rules for houses, poles and signs from `alleys.bin` and `street.bin`, clearings from the modules. The tiles know none of it.
- When walks, fences or houses change, the trunks follow without another run.
- Everybody asks the same list already: collisions, pits, gardens, ground, shadows and squirrels all read what `buildTrees` returns. What kind of tree it is still follows from its place on the map, so near and far trees agree.

Only what is built by hand and solid is unknown to the worker. That is a list, `src/world/trunks.json`, written by `node tests/tools/trunks.mjs --list`.

## What the rule does

- A trunk that stands well stays. One that stands badly takes the nearest good place: the strip at the curb, or on a paved walk 0.3 to 0.6 m from the curb with 1.5 m left to pass. A front garden comes last. Within 5 m (3.2 m off the walks) there has to be one, else the tree is left out.
- Good means clear of walls, porches, steps, the way out of doors, garage doors at alleys, parked cars, street furniture, fences of the map, and two metres from the next tree that has moved.
- Pits lie along the curb by its exact line, end before a hydrant or a lamp, and have a fence only where 1.5 m stay free behind it.
- A fence ends at a trunk and goes on behind it (`round` in `yards.ts`). Scraps of mapped fence in the middle of a walk go.
- A crown reaches 0.45 m into a house at most, unless that would leave less than a sixth of the height as its radius.
