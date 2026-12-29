# Trunks, pits and crowns

Sheet: `polish-trees.jpg`, twelve places before and after.

## Where the rule lives, and why

In the worker, not in the tiles: `src/world/build/trunks.ts`. There is no `pipeline/trunks.py`, and no tile and no `.bin` has to be made again for this job.

- What a trunk must keep clear of is known only there: steps, porches and doors come from the rules for houses, poles and signs from `alleys.bin` and `street.bin`, clearings from the modules. The tiles know none of it.
- When walks, fences or houses change, the trunks follow without another run.
- Everybody asks the same list already: collisions, pits, gardens, ground, shadows and squirrels all read what `buildTrees` returns. What kind of tree it is still follows from its place on the map, so near and far trees agree.

Only what is built by hand and solid, and houses that reach over from the next block, are unknown to the worker. That is a list, `src/world/trunks.json`, written by `node tests/tools/trunks.mjs --list`.

## What the rule does

- A trunk that stands well stays. One that stands badly takes the nearest good place: the strip at the curb, or on a paved walk 0.3 to 0.6 m from the curb with 1.5 m left to pass. A front garden comes last. Within 5 m (3.2 m off the walks) there has to be one, else the tree is left out.
- Good means clear of walls, porches, steps, the way out of doors, garage doors at alleys, parked cars, street furniture, fences of the map, and two metres from the next tree that has moved.
- Pits lie along the curb by its exact line, end before a hydrant or a lamp, and have a fence only where 1.5 m stay free behind it.
- A tree in a yard whose crown would reach into a house takes a step or two away from the wall first (up to 1.6 m), if it stands well there.
- What still reaches a house is narrower and up to 34 % lower, each by a different share, so that no crown fills a wall and no row looks copied. `home` keeps the measure of the survey.
- Trees of `world.plant` stay where they were put.

Fences end at trunks by the rule of the job "fences", which reads the same list.

## Counted

`node tests/tools/trunks.mjs --check old.json`, whole map, 131,000 trunks, two minutes; `--every 5` in 45 seconds.

| | before | after |
|---|---|---|
| trunks with a fault | 20,705 | 782 |
| in the middle of the walk | 6,938 | 84 |
| walk shut (less than 1.5 m) | 4,965 | 276 |
| on other paving in the way | 2,360 | 189 |
| in a fence | 2,355 | 127 |
| before a door or a garage | 1,092 | 0 |
| in steps, a porch or a car | 1,033 | 4 |
| in an alley, drive or lot | 742 | 3 |
| on a path | 594 | 11 |
| in a house | 576 | 53 |
| on odd ground (court, pool, tracks) | 499 | 2 |
| in something built by hand | 179 | 42 |
| in the street | 177 | 0 |
| in a lamp, hydrant, sign, pole | 101 | 10 |
| crown more than 0.5 m into a house | 67,610 | 23,433 |
| more than 1.5 m | 46,401 | 4,661 |
| more than 2.5 m | 24,063 | 1,008 |

2,445 trees (1.9 %) found no place and are gone.

## Cost

Triangles on the ten streets: 1,293 thousand on average, 1,294 before, and the same number of draw calls. A block takes 5 % longer to build in the worker (119 blocks in 7.25 s, before 6.90 s).

## Suites

Green on the merged state: `green` 13/13, `hawk` 53/53, `yards` 7/7, `fronts` 9/9, `data` 17/17. Green before the last merge: `zoo-walls`, `bigpark`, `animals`, `dogs`, `curbs`, `free`, `freed`, `stoops`, `aprons`, `alleys`, `street`, `landings`, `bloomingdale`, `passersby`, `walk`, `route`, `finder`.

- `hawk` was red once with two other suites and a merge beside it (a car or a walker in a closed street) and green when played again.
- `green` compares near and far trees by the place on the map (`chunk.homes`) now, because many have stepped aside. The tolerance is the same.
- `fronts` had found a tree behind whoever arrives at the Legacy Walk. That place is in `trunks.json`.

## Weak, and left

- The last shut walks are mostly at corners and at the mouths of drives, where the measure leaves the pavement at an angle. 43 leave less than one metre by that measure.
- A block sees its own ground only. Within two metres of its edge a trunk may stay where it is, or go, because the curb lies in the next block.
- Far trees (from 560 m, 320 m on a phone) come from another list: they stand where the survey has them and are as wide as before.
- Slim trees (radius under 0.28 of the height): 26 % of those over 6 m, 20 % in the survey. Most stand where houses are close on both sides.
- Hand-built things that are not solid (a mat, a board on the ground) are not found by the tool.

## For LOG.md

- Trunks step aside: into the strip at the curb, or close to the curb with room to pass, and out of walls, steps, doors, drives, fences and lamps; `trunks.mjs` counts what they stand in.
