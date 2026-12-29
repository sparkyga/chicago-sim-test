# walks

## What was wrong and what the rule does now

- **Front walks.** Two rules made them. `houseTrim.ts` laid concrete by the raster of the map (steps of half a metre), `yards.ts` a narrower strip of brick into it, a little more or less high. Now `src/world/build/leads.ts` lays one sheet, concrete or brick, from the last step to where the paving begins by the outlines of the map, each side by itself, on the ground as it is drawn (`Laid`, which now also knows the kind of ground). It keeps clear of a drive beside it, turns along the house where nothing is straight ahead, and goes on into the next block of the map (`leadends.ts`, made by `walks.mjs --edges`). Gardens, small plants and snow get the same outlines.
- **Park paths.** The path of the map is a line with a width; it lay on the surveyed paving, whose rim stuck out on both sides. `pipeline/build_walks.py` decides for each walk as a whole: narrow is path, wide is square, and no path reaches into a sidewalk.
- **Things in the way.** `passage.mjs` finds what leaves less than 1.5 m on a sidewalk or stands on a front walk or before a door, and looks for the nearest good place. The list is `pipeline/walks.json`, `build_walks.py` applies it.

- **Curbs.** A curb of full height ran across every alley mouth (2633), drive and lot (1677), path and ribbed plate of a crossing. `src/world/build/mouths.ts` lets it down there: 1.5 cm are left, a slope of 1.1 to 1.3 m, a flare on both sides. `World.surface` goes by the same rule, so feet and wheels stay on the ground. No new tiles. `knit` closes the slits that cutting leaves in the ground, for the paving before shops as well.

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

Triangles on the ten streets: 1.0 % more on average, nearly all of it for the curbs. Draw calls the same. A block takes about 4 ms longer in the worker, of about 70.

## To run

`pipeline/build_walks.py` after `viaducts` and before `trees`, about 70 s. It writes tiles, `overview.bin` and `street.bin`. It gives the same when it is run again: a mark in `overview.bin` says that the paths are done, `--again` does them once more. After places made by hand have changed: `walks.mjs --fresh --lanes L`, then `passage.mjs --lanes L --write pipeline/walks.json`.

## Suites

With the curbs, on the common branch of 06:40 and the old tiles: curbs 6/6 (two new checks for the openings), free 12/12, stoops 5/5, walk 9/9, crossing 5/5, `trunks.mjs --every 5` 179 against 178. Before that with the new tiles: data 17/17, people, seams, aprons, parks, grounds.

`street` fails now and then in one check, "nobody walks through walls": 2 of 5 runs here, by 0.14 m at the store wall at -1177,-3102 and by 0.12 m at a post at -101.7,-2209.1. Both obstacles stand in the same place on the common branch, which passed its one run.

## Finders

`tests/tools/walks.mjs` (75 s, two minutes more the first time), `passage.mjs` (4 s), `edges.mjs` (13 s).

## Weak, or somebody else's

- Trunks on front walks: 6 left of 235, since the trees and the walks know of each other.
- viaducts: the ground has a hole at -3414,683, outside the border.
- 45 columns of the L narrow the sidewalk; they stand where the L stands.
- Mapped lines that lie as a raised slab on the roadway: -79,-1914, -3105,406, -224,-1810. There is no rule for them: what looks the same on the rest of the map (about 150) are medians and islands of crossings. -79,-1914 may be a real raised crossing at the hospital.
- A curb is not let down where a place is made by hand, and at the edge of a block the opening has no flare.
- Where a path meets a square the seam is an arc, not a straight line.
