# eyes-parks: everything green and everything at the water

Sheet: `polish-eyes-parks.jpg`, twelve places before and after.

## Looked at
2,453 of the 4,905 views of `PATHS=1 walkall.py all`, every second one, in summer: 1,120 in Lincoln Park and on the lakefront, 1,333 in neighborhood parks, yards, campuses and at the river. Eight helpers, about 320 lines of suspected faults. I looked at 117 of the worst at 800 by 450. Many were none: views from inside a house, where the ground is left out, and views from below the hook at North Avenue, which is built above the ground of the map. Twenty places in snow and twenty at sunset showed no fault of their own.

## Two scripts for the finished tiles
Run them after `build_walks.py`, in this order. Both write tiles and `overview.bin`, leave a mark there and do nothing the second time. After them `ways.bin`. The first version of both was run on the common branch before 09:16. `build_quays.py` sees that and adds only what is new, the lawn at the harbors and the last grey wedges; the ground is then the same as after one run from the start, but for 149 of its points in 16 tiles.

- `pipeline/build_paths.py`, 45 s. The map draws a path as a line of gravel, whatever it crosses. It is now asphalt in a parking lot, concrete between the stone steps of the shore, and what lies around it in yards, squares and beside curbs. Slabs that lie as a patch across a path become path, slivers of lawn between two pavings become paving. Lamps, benches, racks and baskets of the map that are in the way move beside the path, and not to a wall. `paths.json` has six places that no rule finds.
- `pipeline/build_quays.py`, 5 s. The survey has a height every two metres, and beside a quay the next one is the water, so paths hung over the bank like a cloth. Now a path within 5 m of the water keeps the height of its crown as far as its edge. At the lake and the harbors so does a strip of lawn up to 3 m wide behind it, so that the fences there stand level. Left out by hand: the hook and the chess pavilion at North Avenue, and the path below the Drive at Diversey Harbor.

## Numbers, whole map
| | places | m2 |
|---|---|---|
| gravel through concrete and pavers of yards, schools, squares | 420 | 20,271 |
| gravel through the stone steps of the shore | 67 | 10,010 |
| gravel across parking lots and drives | 108 | 2,259 |
| gravel beside curbs and on medians | 80 | 346 |
| slabs across a path | 42 | 241 |
| slivers of lawn | 507 | 482 |
| path and lawn at the water made level, up to 3.4 m | 82 tiles | 19,071 |

- Things in the way on paths: 41 found, 15 moved, 26 found no place within 3 m and stay.
- Teeth at the edges of paths (`edges.mjs`): 170 before, 172 after. These scripts do not mend ragged edges.
- Cost: the ten streets have 0.1 % more triangles at most and the same draw calls, but for Southport, 145 instead of 141. At Belmont Harbor 946 k triangles for 943 k, at Lathrop Homes 1,246 k for 1,245 k.

## By hand
Bars of the AIDS garden end at the edge of the walk. Charitas stands inside its loop and its letters on the stone. A sign at North Pond, two lamps, the benches at South Pond and one at the playground at -977,-1522 no longer stand in a path.

## Suites
On the merged branch with the final tiles: green 14/14, parks 30/30, free 12/12, seams 15/15, walk 9/9, near 8/8, data 17/17, tsc. Before the last merge, with the same rules on my own tiles: shores 14/14, river 12/12, visit 12/12, grounds 13/13, curbs 6/6. Not run: houses, aprons, the sweep for places without a way out, ramps, lanes, memorials.

## Weak
- What `walks.json`, `fences.bin` and `street.bin` were made from has changed a little; I have not made them again.
- Where a path was much too low, bollards and the brown cap of the sheet piling at the river lie below the ground now (Lathrop Homes).
- The lamp at 900,-3329 I have checked on the map after its last step, not in a picture.
- Trees and firs in and over paths are the most frequent fault left. They belong to a rule of eyes-nw and were sent there.
- What is left is at the end of `polish-faults.md`.

## Tools
`PATHS=1 .v2/bin/walklines.py lake|all` gives points along paths for `narrow.mjs`. Its places on the hook at North Avenue are false.
