# The morning: hand-ins

| Job | Commit | What | Open |
| --- | --- | --- | --- |
| racine 1 | 7f799a02 | 104 houses whole on Southport (2133 to 2208, 2400 to 2500 blocks), Lakewood 2600 to 2817 and Sheffield, 91 pages, after street pictures of October 2022 | up to 16 draw calls more in a view, sent back; Racine, Ashland, Magnolia, Wayne have no street pictures |
| moves 1 | 4349a41d | weight on one leg when standing, no whirl when getting off a vehicle or climbing a wall from the side, softer stops and landings, a sprint that turns in the shoulders; a new check in `riding` | people beyond 18 m walk plain recordings (the line is with gestures); knees at a jog down stairs; on and off boats is abrupt |
| western 1 | 42468edc | Irving Park Road from the lake to Western: 158 of 251 houses with a page, 30 before; the printing house, the storage house, Rizal Center and more by hand; the 1700 and 1800 blocks of Western as they are now | paint and shops of 2017; no open pictures of Belmont, Addison, Elston and most of Western; 2053 and 2139 W Irving Park may be torn down soon |
| records, done | 4a4f4367 | 23,231 of 29,747 homes without a page dressed by the record of the county: year, walls, flats, cellar, closed porch, garage; shares by decade counted on 7,894 pages; rows of brothers | 6,516 homes have no record; about 7,000 of the counted pages lie in parts whose reports name the photos of the assessor or of listings |
| racine 2 | 67cbcb49 | 190 houses whole, 128 pages: Sheffield 3010 to 3356, Southport 2200 and 2300, Lakewood 2920 to 2938; 30 older pages that stood one house off written again | the ride 6174217 of the street camera is 7 m ahead of its pictures, other pages after it are being checked |
| faults 1 | 24320fca | trains push nobody off the elevated tracks; Cortland Street bridge closed to cars; 13 houses that were too low; 1165 and 1201 N Clark, pool and four tennis courts, Dad's Park, goods behind the panes of the Mark Twain; no car appears before one that swings out; the check of the hedges put right | six new houses without a page; 2246 N Western (2020) gets arches and ivy from the rules |
| western 2, done | 9e62b884 | Irving Park Road held against the permits (1844 is an empty lot, 1843 of 2017), balconies, stone rows and corners by hand; 21 pages at Elston, Damen and Fullerton | 1002, 2053 and 2139 W Irving Park have permits to be torn down and still stand; Belmont, Addison and most of Western have no open photos |
| racine 3, done | 4285a9b4 | doors behind stone doorways, basement windows, 2707 and 2725 N Lakewood | Racine, Ashland, Magnolia, Wayne have no open street pictures |
| stoops, done | dae8dd0e | front stairs with the height of the photos on 4,413 of 4,458 pages, along the wall or inside where there is no yard; 15,846 back porches, closed ones solid; 530 doors of the flat below | 4,042 houses have their steps inside, about a thousand only at the edge of a tile; how many houses have porches is a guess |
| gestures, done | 9603532c | 18 gestures in 48 ways, also sitting and lying; 22 new things to do for whoever stands, by place; dogs that stop, couples hand in hand, nobody inside another at a red light | people beyond 18 m still walk plain recordings |
| moves 2, done | 57d45f4f | no jerk in jumps, hops with Space held, arms that change without a pop, swimming | a knee moves unevenly at a jog up steep steps; on and off boats |
| faults 2, done | f516abcb | dice of their own for the rounds of Ballhawk, shops at 2246 and 1636 N Western | roof gap at -1033,-3631 (older) is open; 2246 N Western still has arches and ivy |
| diversey, not merged | e0dffa6a | 41 buildings by hand and 17 pages from open sources, ready for another day | 35 by hand and 239 pages after listing photos were taken out; about 500 pictures of four listing sites had been looked at between 13:51 and 14:43 |
| weight, not merged | 0ad05587 | main script 2.78 MB compressed instead of 4.86 | not seen in Safari; a page left open cannot load new neighborhoods after an update; one round of tests on the last state missing |

## Baseline, commit d314fe30

- Ten dense streets (`.v2/streets10.txt`), `cost.mjs`: 1,257 k triangles on average, 124 to 159 draw calls. As a phone (`--near 320`): 784 k, 71 to 118.

## Usage

| UTC | seven days |
| --- | --- |
| start | 0.17 |
| 13:36 | 0.19 |
| 14:06 | 0.20 |
| 14:50 | 0.21 |

## What rests on photos of sales listings

Listing sites are closed since this morning (terms of use forbid robots). Nothing new is made from them. What is older stays for now, like the pages after the assessor's photos (`night.md`), until it is decided. Taken from the reports of the parts, only lincolnwest counted; the others are not complete.

- lincolnwest: 112 pages (Bissell, Fremont, Dayton, Clifton, Seminary, Kenmore, single houses beside them); 20 more take material and year from the record of a listing, 73 at the start
- northwest: fronts on Roscoe Street and in North Center, not counted
- lincolneast: about 30 single houses, rows on Sedgwick, Webster and Lincoln, 609 W Belden, 2348 to 2354 N Cleveland, the 1900 block of Burling, Belden Centre, 2034 N Mohawk
- westtown: part of 104 houses on Bosworth, 13 on Milwaukee
- gooseisland: 2431 to 2443 N Clybourn (3 pages); some of about 50 pages of the first round take facts from listings, no photo
- depaul: 2236 N Kenmore, by the text of a listing
- western, this morning: none. 12 pages were deleted, 18 drawn again after street pictures of 2017

## Tests on the way

- 279ec218 (racine 1, moves 1, western 1, records): tsc, data, `visit book fronts free yards stoops river` and twelve suites of movement green; `houses` 3/4, six walls beside new houses not yet in `hung.ts`. Ten streets 1,258 k triangles, phone 784 k, draw calls as before. Browser `exteriors neighbors places phone figures ride` green.
- c16a925d (racine 2): `visit free fronts book stoops` green.
- 831db32c (faults 1): tsc, data, `visit traffic free gap comeback fronts tennis book grounds stoops stations river riders` green; `houses` 3/4 as before; `hawk` 51/53 once (a stroller or a car in the street of the game; the ring in the picture 83 % of the time, 85 asked), then twice 53/53 on the same commit.

## The end, commit 9bbdf647

The full set ran on f734bf04, beda857d and 9bbdf647. They differ in ladders.bin, ways.bin and one low wall in fences.bin; what depends on them was repeated.

- All 101 browser suites green (`rides` after a low wall of the map across the Lakefront Trail was taken out; it was there before the morning).
- Headless, red:
  - `city` 5/6, ours: 5 of 309 front stairs cannot be climbed (3706 N Kenmore, 164 and 166 W Eugenie, 1620 and 1624 N LaSalle), one of them before the morning too. A player sees it; nobody is stuck.
  - `green` 11/12: something stands before two front doors, 690,179 and 1378,894. The second is one of the stairs above. A player sees it; not looked at whether it is older.
  - `street` 9/10, another line each time: two people half a metre to a metre over the ground at 1400,-760 beside a seam of the map, not there in the repeat; cars off the ground at 1166,-2054 (older, in the report of the night) and 1969,795.
  - `passersby`: now and then "they stop for 3 different things" where 4 are asked. Older.
- `houses` 4/4 with the new list. Whole map searched on foot: nobody is locked in.
- Ten streets: 1,263 k triangles (1,257 k before the morning), phone 785 k (784 k), draw calls as before.
- Pages: 11,048 (10,795). Homes on record: 33,475 (17,507). Fences 187 km.
