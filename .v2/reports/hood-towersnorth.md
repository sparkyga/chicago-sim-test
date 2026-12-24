# Towers along the lake, Irving Park Road to Fullerton Avenue

66 pages in `src/world/book/towersnorth.ts`: 65 of the 102 buildings on the worklist, and 3318 N Lake Shore Drive. Made by hand: `src/landmarks/hoods/towersnorth.ts`, `towersnorth-doors.ts` (court of 3550, canopies), `towersnorth-kit.ts` (piers, mansards, dormers, balconies, skins of glass on a mapped tower). Pictures: `hood-towersnorth-skyline.jpg`, `hood-towersnorth-near.jpg`. Scores are my own, from comparing with the photos.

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

## Not done

37 of the 102 have no page. For 35 of them no photo or description surely showed the building: 3639 N Pine Grove, 534 W Stratford, 434 and 429 W Roscoe, 415 W Aldine, 422 W Melrose, The Eddystone, 420, 426 and 510 W Belmont, 516 and 433 W Briar, 3101, 3100, 3033 and 3000 N Sheridan, 533 W Barry, 442, 352 and 445 W Wellington, 2970, 2950 and 2921 N Sheridan, 431 W Oakdale, 2920 and 2912 N Commonwealth, Britton Budd, Hampden Tower, 2738 N Pine Grove, Hampden Green, 443 W Wrightwood, 444 W Saint James, the outpatient center on Clark, The Park Lincoln, 2450 N Lakeview. The rules draw them, some in a brown that is probably too dark. The other two, the Brewster and the Century, were already made by others.

## For LOG.md

- Guessed: storeys and heights of bands where a photo shows only part of a tower; the colours of 545 W Cornelia, Four50 and 3600 N Lake Shore Drive, known only from far; that 2414 and 2555 N Clark are the two cream grids in the roof pictures of 1997; The Kenwood, said to be much like 3130.
- The Cornelia has a brown mansard here, as in the newest photo. An older one shows it green.
- Saint Joseph Hospital is drawn after a photo of 1997, without its name.
- The west side of the harbor was matched to one photo by working out where the camera stood; the fit is good to about two degrees.

## Open

- `houses` ends 3 of 4. Four spots on two buildings of this part stay on its list: 3150 and 3180 N Lake Shore Drive (912,-2153), and The Hallmark (1040,-1784; 1046,-1796; 1058,-1802). Both have a page with `made`, but the check `known` compares the point of a page with the ring of each part, and one point cannot lie in all of them. `HUNG=1` settles it.
- The survey also tore holes in 2912 N Commonwealth, Hampden Tower and a little of 3101 N Sheridan. Without a photo I left them.
- `fronts` fails at mercury, musicbox and terracotta, on the common branch (7ff4da64) in the same way.
- 3470 N Lake Shore Drive has a thin blank slab behind it that the survey put there. A page can only cut a whole building.
- `free` was not run. A short check of my own sent the player from 11 places in the court of 3550 (pool, posts, hall, corners) to the Drive, and all of them came out.
