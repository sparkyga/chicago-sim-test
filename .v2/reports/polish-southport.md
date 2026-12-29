# Southport, Roscoe Village and Wrigleyville: the polish round

Files: `src/world/book/southport-flats.ts` and `src/landmarks/hoods/southport-sites.ts` (new); changes in `southport.ts`, `southport-blocks.ts`, `wrigleyville.ts` (book), `southport-homes.ts`, `southport-rows.ts`, `southport-churches.ts`, `exteriors/rooftops.ts`, `exteriors/wrigleyville.ts`, `today.ts`. Picture: `polish-southport.jpg`, before and after in turn.

## The wall on Southport Avenue (-1177,-3105)

It was the bowed middle of the grocery at 3630 N Southport: 1.4 m out into the walk and 15 m too far south. In the photo from the air it is an arc that only touches the line of the walls. It stands at its place now and comes out 0.45 m, less than the piers beside it. The front has doors and goods behind the glass.

## What was done

| | how many | rests on |
|---|---|---|
| Large plain buildings, a page each | 269 | records of the county, permits, licences, photos from the air. A photo of the front only for two: 3762 N Clark and 3343 N Halsted (street camera, October 2022) |
| of these with the word `type` (balconies, loggias, piers, boxes, slabs) | 73 | choice, except where a permit speaks of balconies |
| Corner houses with windows on both streets | 110 by page, 18 drawn by hand | rule: here both sides of a corner house are fronts |
| Houses that are gone in the city | 3600 N Southport (bank, now a building site), 3347 N Southport (never built, an empty lot), 1114 W Grace (three houses), 736 W Addison (parking), 3621 N Greenview, 1939 W Patterson | wrecking permits of 2026; for the first three also newspapers of 2026 |
| 3700 N Sheffield at Waveland | plain windows stood in the drawn ones on the side to Sheffield; taken out | |
| 1101 W Waveland, side to Waveland | sills, lintels, piers, a foot of stone | common brickwork, no photo |
| Church at 1901 W Cornelia | the trim of its north gable hung in the house next door | |
| Pool on the roof of the club at 3212 N Broadway | by hand | photo from the air |
| Names | 3355 and 3608 N Southport hung on the wrong houses, 2340 W Belmont had a made-up one | licences |

Wrong before, right now: a warehouse of 1913 at 3832 N Clark stood there as a house; a garage of 1958 and a store of 1925 on Western had no use; for 47 buildings since 1950 the map has the year of a house before 1945 that stood there, for 25 none.

## Open, worst first

| x,z | what |
|---|---|
| -1330,-2783, -1280,-2770 | long walls to Cornelia, look again after the rule for corner houses |
| 441,-2425 and 372,-2745 | corners of Broadway with Aldine and Stratford, bare to the side street |
| -694,-3270 | long brown wall on Clark, high slits only (offices of 1968) |
| -2872,-2760 | small white tower on the roof of a three-flat on Cornelia |
| 512,-2570 | two Gothic doorways of white stone on two plain flats on Roscoe; check their source |
| -455,-3275 | cream house on Kenmore: slabs and rods between the windows |
| -574,-3504 | backs of Alta Vista Terrace on Seminary: one flat brown wall, garages against it |
| -774,-3344 | arched blind windows at the sidewalk on Racine |
| -538,-2993 | 3554 N Clark: permit to wreck of July 2026, not checked |

Left on purpose: 3768 and 3772 N Clark. Their permits to wreck are of November 2026 and nothing says that they are gone. No page finds a house of its own at 3401 N Janssen and 2211 W Roscoe.

## For the owners of rules

| owner | what | where |
|---|---|---|
| backs, types-old | corner houses without a page: four small windows and no foot on the side to the second street | -944,-2623 / -3071,-2551 / -2150,-2563 / 176,-2352 |
| backs | an outline with a notch in front cuts the gable: half gables, a step in the ridge | -1122,-3607 / -1053,-3626 / -2104,-2676 / -1038,-3435 / 437,-2701 / -457,-3376 / -2558,-2050 |
| types-old | a front of two floors without a window upstairs | -2868,-2453 / -2950,-2419 / -2656,-2761 / -973,-3163 / -1256,-3157 / -1377,-3289 |
| types-old | the same house four to six times in a row | -3173,-2824 / -3060,-2855 / -860,-3397 / -1073,-2915 |
| joints | a black canopy hangs crumpled on two posts; a piece of fire stair alone on a wall | -2986,-2507; -1362,-3602 / -1038,-2898 |
| trees | after the merge a trunk still stands on a narrow walk | -1145,-3220 / -826,-3459 / -2770,-2550 / -1176,-2610 / -2972,-2593 / -1553,-3150 |
| fences | a fence through a hedge, on pavement, or with a free end | -1352,-2917 / -2293,-2691 / -2576,-2864 / -2615,-2787 / -815,-3497 |
| walks | torn edge of pavement; a wedge of lawn between two walks; the walk ends at a car park | -1160,-3431 / -770,-3422 / -3139,-2960 |

## Weak

- A page without a photo is a building of that year, size and use, not a portrait. Bricks, bays, cornices, balconies and colors are guesses, and the file says so.
- How far the building site at 3600 N Southport has come is a guess: a ground floor, a deck, half of the next walls.
- Of 1,916 places along the sidewalks 400 were looked at, in summer. Not looked at: dusk, snow, a phone.

## Checks

`book` 8/8 and `fronts` 9/9 on the last merge (07:31). Before it: `papers` 33/33, `walk` 9/9, `walklight` 17/17, `free` 12/12, `stoops` 5/5, `yards` 7/7, `visit` 12/12. `houses` 2/4: places by hand that `hung.ts` does not know yet, which is made once at the end; and six steps or porches, one of them in this part, a porch on pavement at (-1458,-2418), not mended.
Six views on Southport, Waveland, Addison and Roscoe with `cost.mjs --near 320`: 812 k triangles on average before and after, at most two calls more in one view. To be made again: `houses.bin`, `hung.ts`, `fences.bin`, and `ways.bin` near (-1190,-3032), (-1177,-3105), (-610,-3530), (-1130,-2555).

## Lines for LOG.md

- Southport, Roscoe Village and Wrigleyville: 269 large buildings follow the records of the county and the city, all but two without a photo. Their bricks, bays, balconies and roof edges are guesses.
- 3600 N Southport is a building site in the game. How far it is in December 2026 is guessed.
