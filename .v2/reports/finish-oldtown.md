# Old Town, Gold Coast, Near North: the finishing round

Files: new in `src/landmarks/hoods/`: `oldtown-corner.ts` (Wells Street at North Avenue), `oldtown-avenue.ts`, `oldtown-moody.ts`, `oldtown-lasalle2.ts`, `oldtown-armitage.ts`, `goldcoast-corners.ts`, `nearnorth-corners.ts`; pages in `oldtown.ts`, `oldtown-houses.ts`, `goldcoast.ts`, `nearnorth.ts` and the three `-photos.ts` of the chain.

## How it was done

- **`.v2/bin/twin.py`** puts a street photo beside the game from the very same standpoint, upright, and works for 360-degree and flat pictures. `X,Z@CX,CZ` gives a free view at a point from the nearest picture, which is how whole fronts and corners were found that no list has.
- **`.v2/bin/measure.py`** turns pixels of such a photo into metres on a wall. Heights came out close to the survey (22.7 m against 21.9 at 1551 N Wells), so windows, bands and bays stand where the photo has them. The heading of single pictures is wrong now and then (Piper's Alley): check with a known corner.
- **`.v2/bin/amend.py`** changes pages where they stand from lines of JSON.
- 1,190 fronts with a picture on the main streets, 140 sheets; helpers named the differences, 66 buildings (the Crilly row counted once) were then drawn by hand and 236 pages changed or written. The chain gave 225 more houses.

## Drawn by hand after photos of 2018 to 2024

- **Wells Street**: the closed supermarket at 1639, the drugstore at 1601 on both streets, 1563 with its red awning, 1551 with six storeys, 1560 and 1562, Burton Place at 1447, the rib house at 1448, blue 1400 at Schiller, the wing at 1640, the letters on 1550, the whole Crilly row from 1700 to 1718 with bays of cream metal over one black iron front.
- **North Avenue**: Piper's Alley and its garage with two rows of round openings, the loft at Wieland Street, the round tower of the Ale House, 145 and 121 to 129, both gas stations at Moody Church (one with the sweeping roof of 1971), Halsted Street, 1001, 1049.
- **LaSalle Drive**: the whole side of Moody Church and its school, 1258, 1250, 1235, 1214, 1212, 1211, the gable of the Church of the Ascension.
- **Clark, State, Dearborn, Schiller**: the four houses at Clark and Lincoln with the domed tower, 1118 and 1050 N State, the garage under 1000 N State, the foot of 1516 N State, 1201 N Dearborn, 40 W Schiller.
- **Clybourn, Halsted, Larrabee, Orleans, Armitage, Lincoln, Division**: 23 shops, lofts and corners.

## Open points of `open.md`

- LaSalle side of Moody Church: done, photos of May 2024. The bare wall was wrong, there are sixteen bays.
- Bank at 100 W North: photos of 2023 show dark green glass through both floors; colour mended, the rest was right.
- 1552 N North Park: red-brown brick with a round corner of balconies; done.
- Supermarket at 424 W Division: brick, foot and roof edge from a photo of 2022. Its entrance is still seen only from 60 m.
- 343 W Schiller: no picture in Mapillary from either street. Still a guess.

## Checks at the first hand-in (merge with dfa6ac57)

`tsc` clean, `book` 10/10, `fronts` 9/9, `papers` 33/33, `near` 8/8, `free` 12/12; `visit` 12/12 before the last merge. `houses` was still running. Twelve streets were looked at in snow and at dusk, nothing looked foreign.
Not made again: `hung.ts` (many new things by hand, so `HUNG=1` is needed) and `houses.bin`.
A helper compared 36 houses of the chain with their photos: 10 right, 19 with small differences, 7 wrong. One of the seven (1831 N Larrabee, doubtful lot) is taken out; the row on Goethe Street got one height. What repeats was sent to `photo-factory`: garages missing, bays on the ground floor only, storeys with an attic.
