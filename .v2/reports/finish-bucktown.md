# Bucktown, Goose Island, Lincoln Park West: the finishing round

Branch `claude/v2-finish-bucktown`. State at 04:45 UTC, December 30.

## Done

- **Read off street photos, 1,058 houses.** 846 from pictures of a car camera (Armitage, Damen, Clybourn, Webster, Fullerton, Elston, Western, Southport, Cortland and the side streets, 2018 to 2020; 360-degree pictures of 2022 and 2023 where there are any), read by helpers with the photo beside the game, identity settled by row, corner, height and house numbers; 212 through the chain of `photo-factory`. New pages: `src/world/book/bucktown-streets.ts` (437) and the three `…-photos.ts`; the rest changed where it stood. `what` ends in "front after a street picture of <year>". Brick was too orange throughout: the colours read are a quarter less strong.
- **Drawn by hand after photos, 93 fronts**, all with one small kit, `src/landmarks/hoods/photo-kit.ts` (a wall in metres from the reader's left: fields, windows, glass, signs, awnings, oriels, gables, cornices, fire escapes, added masses):
  - `clybourn-fronts.ts`: 1777, 1801, 1813 to 1825, 1834 (the store with two towers), 1845, 1863, 1901, 1930, 1980, 2187, 2200 (the green tower), 2203, 2205, corner of Webster.
  - `clybourn-north.ts`: 2216 (blue oriel), 2228, 2252, 2261, 2273, 2350, 2354, 2445 to 2451, 2464; Fullerton 1400 (tower of the bank), 1520, 1535, 1552; the row 1307 to 1325 W Webster.
  - `damen-fronts.ts`: 1866, 1870, 1921, the high board at 1955, 2000, 2010, 2031, 2047, 2320, 2336 to 2342, 2344, 2348.
  - `fullerton-fronts.ts`: Fullerton 1423, 1450, 1711, 1737, 1949, 2100, 2111; Elston 1925, 2001; Armitage 1937, 1954, 2010, 2139, 2141, 2200; 2001 N Western; 1964 N Sheffield.
  - `western-fronts.ts`: 2039, 2103 to 2115, Charleston corner, 2161, 2219, 2235, 2247, 2335, 2401, 2701; Armitage 1021, 1147. The turrets at Racine and Kenmore got their real colours.
  - `webster-fronts.ts`: 1001, 1339, 1358, 1400, 1450, 1480, 1740, 1807, 1825.
  - `side-fronts.ts`: the corner of Winchester at the trail, 1824 N Wolcott, 1806 and 1832 N Wood, 1736 N Hermitage, 2434 and 2319 N Greenview, 1832 and 1838 N Elston, the stone bays of 1725 to 1733 N Bissell, 2312 N Ashland.
- **Webster Place** redrawn after pictures of 2023: brown and tan bands, the cinema over an open parking level, stair tower, glass tower, the high board at the crossing. **Clybourn Commons**: its backs, the painted wall of 40 m on Armitage. **Clybourn Center**: larger names.
- Boards of `today.ts` that hung before a front now drawn are part of that front.

## Crossed out of open.md

Mended: Webster Place (bare wall, no way in, plain back); Clybourn Center and Commons; blank ground floors around Clybourn and Southport; bank at Southport; 2130 W Armitage; the white house on Damen (-2308,-56); the same laundry sign twice; "Frames & Prints" three times; the white cube at 2111 N Clybourn (it is white in the photo of 2022: right as it is); the tan block on Webster (now after its photo).
2305 W Fullerton now shows a door on its Oakley side.
No fault: the scattered windows of the Theatre School are real; the tan wall behind (-2411,-169) is the side of a higher neighbour; 2309 to 2319 N Greenview now after photos.

Still open, not mended: the pier of The 606 at (-1889,642); the store wall on Jones Street, not looked at; the pale base of 1920 N Milwaukee; the turret of 1850 N Milwaukee; 1515 W Webster; the ground against the grill and on Belden; 1155 W Armitage (seen from the street on December 30, still without an entrance); the World Market at night; the spike on Shakespeare; the gabled house three times beside The 606; the blank floor at (-2697,22); the laundry at (-3080,460).

## Signs

The round badges and the slogan at 2701 N Western, the circle on the board of the bank on Damen and the stripes on the bank tower at 1400 W Fullerton repeated marks of companies. They are plain letters now.

## Chain files

The three `...-photos.ts` hold only what `book.py` writes; `KEPT=1` writes the same file again from `.v2/photos/lines/`. Houses that needed more (1858 N Sheffield, 1725 to 1733 N Bissell, 2312 N Ashland, the garage at (-981.8,-224.3), 1838 to 1842 N Elston, 1809 N Leavitt) have pages in `bucktown-streets.ts`. The 846 houses the helpers read did not go through the chain, so they have no line there: their pages are in the ordinary files, and `book.py` must leave them.

## What loads before the start

`late` was red: 4.36 MB of program in 128 files on the common branch, the limit is 4.2. Two causes, both mended, the limit is as it was. Now 4.06 MB in 114 files.

- Artificial turf that is green from afar kept four parts (northcenter, lincolneast, parks, cityPlaygrounds) in the list `first`. `lay` and `repave` now tell the distance themselves (`world.greenFar`), and `near.json` keeps outline and classes of the 19 fields, as it does for `lowerFar` and `lamps`. The far map has the same 11,921 cells of turf as before, cell by cell. `near` compares them before any part has come and again at the end.
- `tools/near.mjs` took every pair of numbers in the book for a place, so the heights in `gable: [6.5, 9.2, 90]` and numbers in `photo.ts` and `index.ts` put most parts with photos around (0, 0), and far quarters came with the first blocks. These no longer count. `near` finds the squares of all 21,844 pages.
- Seen in the finished game in winter from 600 m, the fields at (-1580,2320) and (-2125,-2128): as before, and green also when the files of the parts are taken away.
- `beyond` fails now and then on a busy machine ("1 not at all, of 475"), on the common branch as well: one of six runs each, alone always green. Its `settle` gives up after 4,000 rounds.

## How to go on

- Pictures: `N Winchester`, `Wolcott`, `Honore`, `Wood`, `Hermitage`, `Paulina`, `Marshfield` were driven in December 2019 (no leaves), Damen, Fullerton, Medill, Greenview, Janssen, Magnolia in October 2020. No car went through Homer, Charleston, Lyndale, Leavitt, Hoyne, Oakley, Wilmot, Maud, Fremont, Dayton: about 1,900 houses there have no picture at all and stay as the records and rules draw them.
- Houses the readers named as worth a drawing of their own: N Hermitage 1740, 1736, 1730, 1819, 1835; W Cortland 1734, 1655, 1758, 1936; N Honore 1726, 1722, 1753; N Winchester 2122, 2117, 2033; N Wolcott 1824, 1810, 2026; N Wood 1832, 1734 and [-1902.1, 617.6]; N Greenview 2434, 2260, 2319; 2317 N Janssen; 2017 N Magnolia; N Elston 1826 to 1842, 2180, 2222, 2775.

## Checks

- Forty houses of the photo chain held against their pictures (`pairs.py`): storeys, material and roof agree in most. Clear faults, all mended: a stone garage drawn as a house (-981.8,-224.3), 1858 N Sheffield without its gable, 1725 to 1733 N Bissell without their stone bays, 2312 N Ashland and 1838 N Elston without what makes them known. Left: 2439 N Greenview has three floors where the photo shows two high ones; brick still a little redder than in the photos.
- About two thirds of the lines for the side streets are "likely": the house was settled by the order of the row and its height, not by a number.
- Looked at from the trail in twelve places between Western and Paulina: nothing foreign.
- Not looked at: dusk, snow, summer, flicker, cost in triangles, browser suites. `hung.ts` and `houses.bin` were not made again.
