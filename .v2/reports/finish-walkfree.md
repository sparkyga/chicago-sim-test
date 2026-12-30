# walkfree: sidewalks, crossings, ground

`finish-walkfree.jpg`: eleven places, before above, after below.

## Numbers, whole map

| | ef04fc82 | now |
|---|---|---|
| places under 1.05 m within 1.5 m of the map's line | 238 | 179 |
| of them without a way round on the paving | 66 | 3 real ones or false alarms, see below, and 2 at 0.75 and 0.9 m that were changed after the count |
| paving under 1.05 m between curb and lawn or house (points two metres apart) | 883 | about 295, mostly single points at corners and below bridges |
| paving under 0.7 m where only the lawn leaves room (points one metre apart) | not counted | 482, before seven stretches were mended by hand |
| loose triangles of grey concrete in lawns, walks and lanes | 2,027 | 0 |

The first two rows after the first hand-in with all tiles; later only round what was changed. The 179 are mostly no fault: the line of the map runs through a house, and beside it are 1.05 m of paving or more.

Left of those without a way round: the pier of The 606 at Wood Street (-1889,642), about 0.9 m between pier and wall as surveyed. The subway portal (-207,684) and the bridge on Halsted (177,2025) are false alarms, the walk lies beside the line. 746,-309 has its lamp on the lawn now; 86,-882 keeps 0.9 m beside a lamp.

## Rules

- `pipeline/build_wider.py`, list `wider.json`, after `build_rounds.py`: lawn beside a sidewalk under 1.25 m becomes sidewalk up to 1.55 m from the curb (71 stretches, 2 km). Where a house stands too close, its corners step back to 1.4 m from the curb, 1.3 m at most (64 stretches). `by hand`: eleven strips of lawn, three fronts, three places where the curb steps out into the parking lane. About 1,460 m2 in 80 tiles, 3,078 triangles more, 178 corners of houses, two parked cars gone. `--find` makes the rule's part anew; it needs the tiles as `build_rounds.py` leaves them.
- `pipeline/build_shards.py`, list `shards.json`, after it: a piece of concrete under 14 m2 with one other kind of ground round 80 % of its rim becomes that ground. By hand: the bank in the lanes of Ashland (-1486,313 to 417) and at -556,2306 is level; two slabs across a roadway (-77,-1916; -224,-1810) are roadway with two lines; doubled stripes at -2458,2284 and -1343,1857, the slanted stop line at -946,-1795; one kind of paving before the Salt Shed.
- Both change nothing when run again. `build.sh` calls them; it was not run as a whole.
- `walks.json`: 13 lamps to the curb, 16 other things out of the way or gone. `trunks.json`: 23 trunks that shut a walk step aside.

## By hand

The Cobden's round corner, columns and front of Reebie, the entrance of 1150 W Fullerton, the round tower of The Point at Clark, the porch of 2619 N Halsted, the beds before the Roscoe works, the glass case of a cow at 146,1629. The turret at 2850 N Clark had a solid three metres larger than what is drawn. Signs with fixed coordinates followed the fronts that stepped back.

## Looked at, no fault any more or never one

- Crosswalk on Cherry "in triangles": the white teeth are the marks of a speed table. Path at -531,1907: loose concrete, gone.
- Slabs in the crosswalks of Augusta (eight pairs) and of Western (-3093,482): islands of the map, for the bike lane and in the middle of the street.
- The slab before the court at -2366,680 holds a bank of three metres.
- Green patches at alleys (1607,2149; 1819,1673; 1764,1070), wedges at -3163,-955; -1523,220; -1968,-2273; -1995,-3387; hole at -3414,683; -394,-2848; -2420,1003; 883,650; torn edges at -1160,-3431; -3139,-2960; -770,-3422; black slabs at -1599,1961 and -1556,2205; paths "at a blank wall" (six): nothing found.
- 170 "teeth" at paths and about 1,100 at sidewalks (`edges.mjs`): of 32 seen from above nearly all are ordinary corners. A step that fills them was tried and thrown away.

## Weak, not mended

- A flake of paving stands a hand high before the tunnel at LaSalle Drive (1719,840): the ground there jumps between the cut and the survey.
- The canal wall and sheet pile faults (-117,2229; -1429,-120; -1390,-66), the harbor mouth (1462,-1400) and 26 things in park paths were not worked on; half of the park paths were never looked at.
- 1343,1857: the crossing whose stripes lay over the other now ends in it.
- That a front steps back rests on the curb being right. The survey may be, and the curb wrong; there is no photo behind it.

## Tools

`narrow.mjs` runs over the whole map in five minutes on four cores; `--lawn file` says where only the lawn leaves room. `across.mjs` (new) prints the ground across a walk as letters, so that one sees without a picture what stands there.
