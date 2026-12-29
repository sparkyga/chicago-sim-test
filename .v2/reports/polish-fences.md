# Fences

Sheet: `polish-fences.jpg`, twelve places, above before, below after.

## What was wrong
Fences and gates knew houses only from the raster of the map, half a metre to a cell. Gates between two houses knew no wall at all, back porches and sheds were unknown to every fence, and neighbors' fences missed each other by a hand or two.

## The rule now
- `src/world/build/stops.ts` (new) knows houses, steps, porches front and back, trunks, poles, lamps, headstones, sheds, the way from a door to the next walk and the way out of a garage, to the centimetre.
- `fit` in `yards.ts` cuts every fence there, those of `fences.bin` too. It keeps them off the public walk and out of passages under 1.9 m, and lets an end reach a wall, steps or the next fence within 0.7 m.
- A front fence turns to the house at both ends, unless the neighbor's begins there.
- `single` also trims fences that run together at a narrow angle, and ends that go on for a step behind a crossing.
- `hang` finds the angle at which a gate stands open, or leaves it out. A gate that finds no room takes its posts with it. A single panel that holds on to nothing is left out.
- On bent ground a fence has shorter stretches (`Plot.fence`), so it floats and sinks less.
- `houseTrim.ts` got three short additions: `feet`, where back porches stand.

## Count on the whole map (`node tests/tools/fences.mjs`, a minute)
| what | before | after |
|---|---|---|
| cross map | 124 | 99 |
| cross yard | 680 | 245 |
| door map | 23 (27 m) | 10 (6 m) |
| door yard | 40 (24 m) | 4 (4 m) |
| double map | 176 (207 m) | 90 (96 m) |
| double yard | 299 (356 m) | 96 (94 m) |
| floats map | 181 (367 m) | 85 (343 m) |
| floats yard | 130 (500 m) | 94 (527 m) |
| garage map | 364 (613 m) | 0 (0 m) |
| garage yard | 312 (625 m) | 2 (3 m) |
| porch map | 63 (26 m) | 0 |
| porch yard | 17 (3 m) | 0 |
| post map | 94 | 0 |
| post yard | 18 | 0 |
| sinks map | 39 (15 m) | 0 |
| sinks yard | 2 (1 m) | 0 |
| squeeze yard | 8025 (14568 m) | 324 (415 m) |
| steps map | 4 (0 m) | 0 |
| steps yard | 23 (4 m) | 13 (2 m) |
| trim map | 386 | 26 |
| trim yard | 729 | 23 |
| trunk map | 963 | 0 |
| trunk yard | 1639 | 17 |
| walk map | 54 (65 m) | 1 (1 m) |
| walk yard | 327 (315 m) | 7 (5 m) |
| wall map | 107 | 22 |
| wall yard | 3476 | 18 |

`garage` is a fence before a garage door, counted later than the rest: before is the state of the first hand-in.

`map` is what comes from `fences.bin`, `yard` what `yards.ts` makes.

## What is left
- `cross`: nearly all are corners where four lots meet, which is right.
- `squeeze`: mostly gates beside a garage at the alley, not looked at one by one.
- `wall`: some bays are drawn by `facades.ts` only, and fences do not know them.
- `floats`: a few long fences over a passage or a cut in the ground.
- Board fences of the alley rule in `build_fences.py` sometimes begin in front of a house at the end of the alley (-1876,386 and -2956,-1734). Not mended.
- `ways.bin` was made with the old fences.
