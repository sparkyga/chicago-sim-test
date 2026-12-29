# walks

## What was wrong and what the rule does now

- **Front walks.** Two rules made them. `houseTrim.ts` laid concrete by the raster of the map (steps of half a metre), `yards.ts` a narrower strip of brick into it, a little more or less high. Now `src/world/build/leads.ts` lays one sheet, concrete or brick, from the last step to where the paving begins by the outlines of the map, each side by itself, on the ground as it is drawn (`Laid`, which now also knows the kind of ground). It keeps clear of a drive beside it, turns along the house where nothing is straight ahead, and goes on into the next block of the map (`leadends.ts`, made by `walks.mjs --edges`). Gardens, small plants and snow get the same outlines.
- **Park paths.** The path of the map is a line with a width; it lay on the surveyed paving, whose rim stuck out on both sides. `pipeline/build_walks.py` decides for each walk as a whole: narrow is path, wide is square, and no path reaches into a sidewalk.
- **Things in the way.** `passage.mjs` finds what leaves less than 1.5 m on a sidewalk or stands on a front walk or before a door, and looks for the nearest good place. The list is `pipeline/walks.json`, `build_walks.py` applies it.

## Numbers, whole map inside the border

| | before | now |
|---|---|---|
| walk reaches over the sidewalk | 6431 | 28 |
| slab over other paving | 6269 | 6 |
| a corner stops short | 1443 | 53 |
| strip of lawn between steps and sidewalk | 983 | 3 |
| gap in the walk | 958 | 26 |
| walk under the lawn, by more than nothing | 871 | 77 |
| no walk, inside a block and at its edge | 460 | 99 |
| things that narrow a sidewalk below 1.5 m, or stand on a walk or before a door (without the columns of the L) | about 400 | about 55 |
| paths with a rim or a tongue | 1180 places | 45,769 m2 changed in 216 tiles |

Triangles on the ten streets: 0.3 % more at most, in most of them the same or fewer. Draw calls the same.

## To run

`pipeline/build_walks.py` after `viaducts` and before `trees`, about 70 s. It writes tiles, `overview.bin` and `street.bin`. It gives the same when it is run again: a mark in `overview.bin` says that the paths are done, `--again` does them once more. After places made by hand have changed: `walks.mjs --fresh --lanes L`, then `passage.mjs --lanes L --write pipeline/walks.json`.

## Suites

On the merged branch with the new tiles: data 17/17, people 5/5, stoops 5/5. Before the merge, with the new tiles: curbs, seams, walk, aprons, parks, grounds all passed; houses 4/4 with the old tiles. `street` failed once in three runs on this branch (one walker 0.14 m in the wall of the store at -1177,-3102) and passed 10/10 in the other two, with the same code and tiles; the common branch passed in its one run. It looks like chance, it is not proven.

## Finders

`tests/tools/walks.mjs` (75 s, two minutes more the first time), `passage.mjs` (4 s), `edges.mjs` (13 s).

## Weak, or somebody else's

- trees: 228 trunks stand on front walks and 337 right before doors (`walks.mjs --list "trunk on a front walk"`). `paths` in the worker holds the four corners of every walk.
- viaducts: the ground has a hole at -3414,683, outside the border.
- 45 columns of the L narrow the sidewalk; they stand where the L stands.
- Where a path meets a square the seam is an arc, not a straight line.
