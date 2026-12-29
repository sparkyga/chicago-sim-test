# Trunks, pits and crowns

Sheet: `polish-trees.jpg`, twelve places before and after.

## Where the rule lives, and why

In the worker, not in the tiles: `src/world/build/trunks.ts`. There is no `pipeline/trunks.py`, and no tile and no `.bin` has to be made again for this job.

- What a trunk must keep clear of is known only there: steps, porches and doors come from the rules for houses, poles and signs from `alleys.bin` and `street.bin`, clearings from the modules. The tiles know none of it.
- When walks, fences or houses change, the trunks follow without another run.
- Everybody asks the same list already: collisions, pits, gardens, ground, shadows and squirrels all read what `buildTrees` returns. What kind of tree it is still follows from its place on the map, so near and far trees agree.

Only what is built by hand and solid, houses that reach over from the next block, and curbs behind the edge of a block are unknown to the worker. That is a list (1,384 places), `src/world/trunks.json`, written by `node tests/tools/trunks.mjs --list`.

## What the rule does

- A trunk that stands well stays. One that stands badly takes the nearest good place: the strip at the curb, or on a paved walk 0.3 to 0.6 m from the curb with 1.5 m left to pass. A front garden comes last, and before shops not at all: there a tree stands at the curb, within three metres to either side, or it goes. Elsewhere there has to be a place within 3.2 m, else the tree is left out.
- Good means clear of walls, porches, steps, the way out of doors, garage doors at alleys, parked cars, street furniture, fences of the map, and two metres from the next tree that has moved.
- Pits lie along the curb by its exact line, end before a hydrant or a lamp, and have a fence only where 1.5 m stay free behind it.
- A tree in a yard whose crown would reach into a house takes a step or two away from the wall first (up to 1.6 m), if it stands well there.
- What still reaches a house is narrower and up to 34 % lower, each by a different share, so that no crown fills a wall and no row looks copied. `home` keeps the measure of the survey.
- No trunk goes into a gap between two walls that is narrower than 1.6 m, and none stays in one narrower than a metre.
- Firs grow in parks and back yards only: not on paving, not beside ramps, not before the front of a house (`sort` in `species.ts`; near and far trees ask the same).
- Trees of `world.plant` stay where they were put.

Fences end at trunks by the rule of the job "fences", which reads the same list.

## Counted

`node tests/tools/trunks.mjs --check old.json`, whole map, 131,000 trunks, two minutes; `--every 5` in 45 seconds.

| | before | after |
|---|---|---|
| trunks with a fault | 20,705 | 561 |
| in the middle of the walk | 6,938 | 68 |
| walk shut (less than 1.5 m) | 4,965 | 170 |
| on other paving in the way | 2,360 | 36 |
| in a fence | 2,355 | 137 |
| before a door or a garage | 1,092 | 0 |
| in steps, a porch or a car | 1,033 | 2 |
| in an alley, drive or lot | 742 | 3 |
| on a path | 594 | 11 |
| in a house | 576 | 10 |
| on odd ground (court, pool, tracks) | 499 | 2 |
| in something built by hand | 179 | 7 |
| in the street | 177 | 0 |
| in a lamp, hydrant, sign, pole | 101 | 19 |
| nearer to a front than to the curb, on paving | 864 on a fifth of the map | 109 on all of it |
| crown more than 0.5 m into a house | 67,610 | 16,448 |
| more than 1.5 m | 46,401 | 3,891 |
| more than 2.5 m | 24,063 | 969 |

130,825 trees became 119,403. About 8,500 of the 11,400 that are gone are taken out by the rule of the job "backs", because they stood in a back porch (estimated from a fifth of the map); about 2,900 found no place by the rule here.

## Slots

`free` was red once: somebody was caught between two houses at (-1472.5,-1363.7). No trunk is near. The same spot caught 7 of 10 on 1553d380, before the trunks moved, and none of 12 afterwards; the suite picks its gaps by chance. `node tests/tools/trunks.mjs --slots` now drops somebody into every narrow gap beside a trunk on the whole map: 10,197 gaps, four trunks kept somebody in, all four where the survey has them. They are on the list, and a second run finds none.

Three seeds of `free` that were red on the common branch, played on 1d1fc13a: 912855 (the boat at 1592.6,-100.9) and 869792 (the slot at -1472,-1363) are 12/12. 380207 stays red at (1799.8,1650.5) and is not from trees: no trunk, post or fence is there, but a gap between two houses of the map and a box built by hand (x 1792.4 to 1800.8, z 1650.5 to 1655.9, most likely `hoods/goldcoast-places.ts`).

## Cost

Triangles on the ten streets: 1,293 thousand on average after the first hand-in, 1,294 before, the same number of draw calls. After the second hand-in eight of the ten were measured against the common branch: 1,323 thousand on average, there 1,323. A block takes 5 % longer to build in the worker after the first hand-in and 5 % more after the second (119 blocks in 9.48 s, the common branch 9.01 s).

## Suites

Green on the last merged state: `green` 13/13, `free` 12/12, `fronts` 9/9, browser `green` 14/14. On the state just before it: `yards` 7/7, `hawk` 53/53. After the first hand-in: browser `exteriors` 23/23. Green earlier in the round and not played again: `zoo-walls`, `bigpark`, `animals`, `dogs`, `curbs`, `freed`, `stoops`, `aprons`, `alleys`, `street`, `landings`, `bloomingdale`, `passersby`, `walk`, `route`, `finder`, `data`.

- `green` was red once in its choice of 45 front doors: at (1121.6,474.8) a fence built by hand at (1126.2,474) stops who walks straight out, at (297.5,-293.3) a house built by hand stands over the steps. No trunk within 7 m of either. With other doors it is green, on the common branch as here.
- `hawk` was red once with two other suites and a merge beside it (a car or a walker in a closed street) and green when played again.
- `green` compares near and far trees by the place on the map (`chunk.homes`) now, because many have stepped aside. The tolerance is the same.
- `fronts` had found a tree behind whoever arrives at the Legacy Walk. That place is in `trunks.json`.

## Weak, and left

- The last shut walks are mostly at corners and at the mouths of drives, where the measure leaves the pavement at an angle. Eight leave less than one metre by that measure.
- A block sees its own ground only. What stands wrong at its edge has to be found by the tool and put on the list, so after changes to walks or houses run `trunks.mjs --list` twice.
- Far trees (from 560 m, 320 m on a phone) come from another list: they stand where the survey has them and are as wide as before.
- Slim trees (radius under 0.28 of the height): 26 % of those over 6 m, 20 % in the survey. Most stand where houses are close on both sides.
- Hand-built things that are not solid (a mat, a board on the ground) are not found by the tool.

## For LOG.md

- Trunks step aside: into the strip at the curb, or close to the curb with room to pass, and out of walls, steps, doors, drives, fences and lamps; `trunks.mjs` counts what they stand in.
