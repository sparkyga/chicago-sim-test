# Towers along the lake, Irving Park Road to Fullerton Avenue

95 pages in `src/world/book/towersnorth.ts`. I wrote 111 for this part and five more south of Fullerton; 21 of them were taken out again in fe3d9a3d, where another file had the same house. All 102 buildings of the worklist have a page here, a page in another file, or were made by hand. Made by hand: `src/landmarks/hoods/towersnorth.ts`, `towersnorth-doors.ts` (court of 3550, canopies), `towersnorth-kit.ts` (piers, mansards, dormers, balconies, skins of glass on a mapped tower). Pictures: `hood-towersnorth-skyline.jpg`, `hood-towersnorth-near.jpg`. Scores are my own, from comparing with the photos.

From beyond the detailed blocks one extra mesh stands in for everything made by hand (`Standins`), without small parts. So mansards, crowns and the tower of 2550 are there from the lake too.

| Building | Source | What was done | Before | After |
|---|---|---|---|---|
| Lincoln Park 2550 | four photos | tower and north wing drawn whole over the mapped base, slate mansard, two rows of round dormers | 2 | 8 |
| 2500 N Lakeview | three photos | glass skin, cream piers, balconies, south end the survey had lost | 2 | 8 |
| 2626, 2650 N Lakeview | five photos | page; 2650 with tan piers and crown | 3 | 7 |
| 2400 N Lakeview, Commonwealth Plaza (two) | four photos | grid of mullions and floor lines; the western Plaza drawn whole, the survey had a corner of it | 2 | 7 |
| 2440, 2430 N Lakeview | one photo, National Register text | white piers and battlements on 2440; 2430 page | 3 | 7, 6 |
| 451 W Wrightwood | one photo of 1997 | piers, pyramid roof | 3 | 7 |
| 2800 N Lake Shore Drive | three photos | white fins | 2 | 8 |
| Saint Joseph Hospital | one photo of 1997 | pale panels, folded edge of the roof | 2 | 6 |
| 320 W Oakdale | one photo | slab around every floor, rails, columns | 2 | 8 |
| The Hallmark | two photos, one from far, one a detail | the northern half that the survey tore open drawn whole, bands, grey top | 2 | 7 |
| 3100, 3130, 3150, 3180 N Lake Shore Drive | harbor panorama, a photo each of 3130, 3150 and 3180 | 3150: dark glass, piers, waved roof; 3180: turquoise strips; 3130: brown panels; 3100: page | 2 | 7 to 8 |
| 3150 N Sheridan, 441 W Oakdale, 4100 N Marine | one photo each | balconies, panels, brick ends | 3 | 7 |
| The Belmont | two photos | stone frames on the top floors, bands | 4 | 7 |
| Harbor House | four photos | fins, blank house along the roof | 3 | 8 |
| 3240, 3260, 3270 N Lake Shore Drive | two photos | brick, bands, copper on 3240 | 4 | 6 |
| 3300, 3314 N Lake Shore Drive | three photos | round bays, cornice | 3 | 7 |
| Hawthorne House, 3470 | five photos | piers and open top row; curved balconies and roof slab | 3 | 7, 8 |
| The Cornelia, 3530 | four photos | mansard with chimneys, urns, arches, stone floors | 3 | 7 |
| 3550 N Lake Shore Drive | two photos | page, folded white roofs, hall, pool with jets, flag | 3 | 7 |
| The New York | two photos | a brown stripe at every floor | 3 | 7 |
| 3730, 3740, 3750, 3800, 3900, 3920, 3950 | five photos or more together | piers, mansard, roof slab, gabled house on 3920 | 3 | 6 to 7 |
| 2700 N Hampden | one photo | piers, panels on the garage | 3 | 6 |
| 26 more | mostly one photo each, some only in the background | page only | 2 to 4 | 5 to 6 |

## Second round: pages without a sure photo

24 pages near the end of the file are left of 45. The table is about all 45, also those that now stand in another file with other values. The page says itself what is not known.

| Kind of source | Buildings | Score |
|---|---|---|
| a photo, or surely recognised in one | 2950 N Sheridan, The Park Lincoln, Lake Park Plaza | 6 |
| recognised in a roof panorama by bearing, so perhaps the neighbor | The Barry, 3000, 3101 and 2970 N Sheridan, 2756 and 2738 N Pine Grove, 426 W Belmont | 5 |
| only the survey and the records: storeys, height, free on all sides; **colour guessed** | 18 pages with the word guessed, among them 420, 500 and 510 W Belmont, 3639 N Pine Grove, 533 W Barry, 2450 N Lakeview | 4 |
| the same, brick left to the rules | 18 pages, among them The Eddystone, 2912 and 2920 N Commonwealth, 415 W Aldine | 4 |

South of Fullerton, asked for later: Lincoln Common, the northern tower (two photos, 20 storeys; 76 m like its twin that `lincolneast` made, though the Skyscraper Center says 65 m; 6), 2300 N Commonwealth (one photo, 6), The Pierre (brick by the rules, 4), 300 W North and 550 W Webster (colour guessed, 4). `towerssouth` had the rest of its list.

What these pages surely improve: the number of storeys, and windows on all sides of towers that stand free, where the rules had blank walls.

## For LOG.md

- Guessed: storeys and heights of bands where a photo shows only part of a tower; the colours of 545 W Cornelia, Four50 and 3600 N Lake Shore Drive, known only from far; that 2414 and 2555 N Clark are the two cream grids in the roof pictures of 1997; The Kenwood, said to be much like 3130.
- The Cornelia has a brown mansard here, as in the newest photo. An older one shows it green.
- Colours of all pages that say guessed, see the second round.
- Saint Joseph Hospital is drawn after a photo of 1997, without its name.
- The west side of the harbor was matched to one photo by working out where the camera stood; the fit is good to about two degrees.

## Open

- `houses` ends 3 of 4. Four spots on two buildings of this part stay on its list: 3150 and 3180 N Lake Shore Drive (912,-2153), and The Hallmark (1040,-1784; 1046,-1796; 1058,-1802). Both have a page with `made`, but the check `known` compares the point of a page with the ring of each part, and one point cannot lie in all of them. `HUNG=1` settles it.
- The survey also tore holes in 2912 N Commonwealth, Hampden Tower and a little of 3101 N Sheridan. They stay as they are.
- 3470 N Lake Shore Drive has a thin blank slab behind it that the survey put there. A page can only cut a whole building.
- `free` was not run. A short check of my own sent the player from 11 places in the court of 3550 (pool, posts, hall, corners) to the Drive, and all of them came out.
