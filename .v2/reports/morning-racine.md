# Racine, Ashland, Southport, Sheffield: the morning

190 houses are drawn whole on their lots: walls, roof, bays, balconies set back into the wall, porches, stairs to the side where they are, garden, fence with its gate, shop fronts, and on corner houses windows and doors on the long wall. The parts are in `hoods/racine-kit.ts` (`Lot`, one line a house), the houses in `racine-southport.ts`, `racine-lakewood.ts`, `racine-sheffield.ts`, the pages in `book/racine.ts` (128).

Pictures: `morning-racine-1.jpg` (first hand-in), `morning-racine-2.jpg` (left d314fe30, right now; trees without leaves so that one sees the houses).

| Street | Whole houses | Had a page before |
|---|---|---|
| Southport Avenue, 2135 to 2150 | 5 | none |
| Southport Avenue, 2200 to 2238 | 17 | 15 |
| Southport Avenue, 2300 to 2345 | 29 | 26 |
| Southport Avenue, 2418 to 2559 | 53 | none |
| Lakewood Avenue, 2621 to 2654 | 7 | none |
| Lakewood Avenue, 2707 to 2745 | 20 | none |
| Lakewood Avenue, 2815, 2817, 2920 to 2938 | 8, and a page for 2918 | 5 |
| Sheffield Avenue, 3010 to 3124 | 16 | 14 |
| Sheffield Avenue, 3207 to 3356 | 35 | 33 |
| Racine, Ashland, Magnolia, Wayne | none | |

## Sources

- Street camera of KartaView, one ride of October 2022. It went down Sheffield from Roscoe to Wellington, Lakewood from Wellington to Wrightwood and Southport from Wrightwood to Clybourn. **Its position runs about 7 m ahead of the picture** on these streets. With that taken off, the house numbers in the pictures (2250, 2320, 2654, 2728) stand where the city has them.
- Outline and height: the survey. House numbers: the city's outlines and the county's records. Names of shops: business licenses of the city in force on 25 December 2026.
- Nothing from sales listings.

## No longer so, or wrong before

| Place | Now |
|---|---|
| 2300 block of Southport | the older pages stood one house off, and four on the west side of the 2200 block too. 30 pages are deleted and written again on the right house; one of them, the rectory of Saint Josaphat, stood right but had the color of the church |
| 2414 N Southport | the cottage of the pictures is torn down, the house of 2024 has no photo: left to the rules |
| 2500, 2524, 2548 N Southport | Bird's Nest, The Monkey's Paw and Broken Barrel by their licenses |
| 3054 N Sheffield, 2529 N Southport | a cleaner in 2022, no license for one now: awning without a word |
| 3207, 3216, 3349 N Sheffield, 3101 | Figo Wine Bar, Trader Todd's, Bolivar & Lincoln, Matilda by their licenses |

## Racine, Ashland, Magnolia, Wayne: why there is nothing

No open street pictures exist there. The camera only crossed them, apart from two blocks of Ashland south of Cortland. Six searches, mostly in Flickr and Wikimedia, found no usable picture of a house on these streets in this part. No photo, no page. Closed on the way, please do not use them: chicagoyimby.com (terms of use forbid robots), sgwarch.squarespace.com (robots.txt), static.wixstatic.com (answers 403 to robots.txt).

Two slips of mine. Nine pictures of the Belray Apartments were fetched from that last server before I had read its answer; they were deleted unseen and nothing rests on them. And until about 13:58 UTC I fetched up to five pictures at a time from KartaView, where one at a time is the rule.

## Weak

- Houses behind trees in the pictures are partly guessed: 2519, 2540, 2541, 2326, 2328 N Southport, 2727 N Lakewood, 3321 N Sheffield.
- The long walls of corner houses: where windows and side doors sit is a guess, except at 2524 and 2534 N Southport.
- No photo of the state of today, so without a page of mine: 3034, 3036, 3335 to 3339 and the new house at 3033 N Sheffield; 2634 to 2645 N Lakewood.
- Pictures are of 2022. What was painted since is not known.
- 3104, 3110, 3114 to 3120, 3222 to 3232 and 3225 N Sheffield keep their older pages and are not drawn whole.
- 2150 N Southport was an animal hospital in 2022. No license was found under this address, which proves nothing. The words stay general.

## Tests

On the last state: `book` 5/5, `fronts` 9/9, `stoops` 5/5, `yards` 7/7, `free` 12/12 (seed 5), `visit` 12/12. A test player walks from the sidewalk up to every door with steps. A search for closed places around all rows found one, behind 2546 N Southport; it is closed off now. `houses` 3/4: mapped neighbors need lines in `hung.ts` (`HUNG=1`), which the conductor makes at the end.

Cost in the browser, five views on these streets against d314fe30: 1.6 % more triangles, 2.9 % more draw calls.

## Lines for LOG.md

- Southport from Webster to Wrightwood, Lakewood from Wrightwood to Wellington and Sheffield from Wellington to Roscoe, 190 houses: front, colors, bays, doors, stairs and fences after street pictures of October 2022; outline and height from the survey. Depth of porches, number of steps, plants and most of the long side walls are guessed.
- A few fronts behind trees are guessed in part, see the report.
- Racine, Ashland, Magnolia and Wayne between Irving Park and North have no open street pictures and stay as the rules draw them.
