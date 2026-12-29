# Bucktown, polish round

Branch `claude/v2-polish-bucktown`. State at 06:35 UTC, with the common branch of 06:14 (87e86fc7) merged.

## Done

- 368 new pages in `src/world/book/bucktown.ts`: 131 large buildings, 174 houses built since 2006 (storeys, homes, wood or masonry, cellar from the city's permits, checked against the year of the county and the height of the survey; fronts and colors guessed), 46 houses that repeated side by side or looked like boxes, 17 others.
- By hand, `src/landmarks/hoods/bucktown-stores.ts`: the stores on Elston and Logan, the grocery on Ashland, the electronics store, the health club at Logan and Elston, four storage houses, the glue works, the painted wall on Seeley, the billboards over Besly Court, balconies of the two large houses on Diversey. Sizes of signs from permits where there are any.
- Mended: the ground floor and windows of 1701 W Webster, the entrance of the athletic club, the ground floor of 1880 N Milwaukee, 1815 N Milwaukee (a blank portal four floors high), the band at the back of Saint Mary of the Angels that ended in the air (`exteriors/angels.ts`).

- After the pause: 56 more pages for flats and houses since 1955 (year and homes from the county, storeys from the height, permits where they mention front balconies; fronts guessed), the word `type` on about 70 newer houses of the earlier list and most of these 56, and the color of the roof on about 870 pages, read off the photo from the air by `roofs.py`. The mended `plain.py` counts 1,278 of 3,166 buildings with a look of their own and 56 plain ones that are large: a few that are built by hand or are roofs and platforms, the rest houses until 1945 that the rules draw from the same records.

Sources: permits and licences (data portal of the city), records of the county, the photo from the air of 2025, the survey. No street camera drives through Bucktown and no new photographs of fronts were found, so most fronts are guessed; the pages say so.

## Tests

- After the merge: `tsc` clean, `book` 8/8, `fronts` 9/9. `houses` **3/4**: five places are missing in `hung.ts`, which is made once at the end: -2945.8,-880.2 (bk-target); -2602.5,-1006 (bk-row); -2540,-576.2 (bk-fullerton); -1558.2,-63.3 (bk-grocery); -1391.8,476.6 (bk-lights).
- Before the merge: `papers` 33/33, `free` 12/12, `data` 17/17. `free` wants another run, because the fronts of the stores are solid.
- Cost, mean of five views in this part: 1,201 k triangles with and without this branch, at most four draw calls more near the stores on Elston.
- Not done: dusk, snow, summer, browser suites.

## Next, in this order

1. After 07:15, when the other rules are in: merge, then streets, fences and trees with `WALKS=1`.
2. The long wall of the department store on Jones Street was not looked at on its own.
3. The faults seen from the trail, in the table below. A list of views needs the eye at 11.6 m by hand, because `tour.cjs` puts it inside the bank.
4. One sheet before and after.

## Faults that belong to rules (not sent yet)

| x,z | what | owner |
|---|---|---|
| -1899,630; -1695,644 | parked cars stuck in the wall of the trail on Bloomingdale | joints |
| -1452,322; -2919,-606; -1380,407; -1457,208; -2539,-562 | the invented name of a factory painted two to four times on one front, at the last place against the heads of doors. Kind `industrial` always carries it; my lofts and offices are kind `brick` for that reason | types-old |
| -2873,-605 | firs stand in the concrete wall of the ramp, green comes through its face | trees |
| -3093,482; -3109,406 | pale slab across the crosswalk and into the lanes under the trains | walks |
| -2195,354; -2723,0; -2760,-996 | very large Christmas trees tight against a front | trees |
| -2580,-77 | roof of a porch at the height of the second floor, over its windows | joints |
| any house with `type: 'balconies'`, for example -2283,-360; -3059,479 | from across the street the thin rails are no longer drawn and the slabs still are: they look like shelves without doors. Close up they are right | types-new, flicker |
| -2882,342; -2697,22 | side wall without a window toward an open lot or street | backs |
| -2480,-1050 | wedge of ground over the sidewalk at the end of Leavitt | walks |
| -3149,-1025 to -3159,-1472 | site fences close off open shops on the west side of Western; perhaps the edge of the map, then on purpose | conductor |
| -1476,348 | slab of a ramp cuts into the bridge girder on Ashland | viaducts |

## Faults left in this part

| x,z | what | how bad |
|---|---|---|
| -2000,653; -1898,650; -1763,646 | murals on the trail wall run behind a pilaster | 2 |
| -3096,317 | blank pale base under the tower of 1920 N Milwaukee, seen from Western | 2 |
| -2411,-169 | long white house with a blank tan block behind its roof | 2 |
| -2314,-695 | the same laundry sign on two blocks of one store | 2 |
| -3050,389; -2954,471 | "Frames & Prints" three times on Milwaukee | 2 |
| -2611,249 | 2130 W Armitage: nearly blank red front, no clear entrance | 2 |
| -2308,-56 | white house on Damen, left part blank for three floors | 2 |
| -2938,-541 | 2305 W Fullerton: long side with small even windows, no door | 2 |
| -2893,544 | corner turret of 1850 N Milwaukee looks large and has nothing under it | 2 |
| -2588,-77 | narrow house on Shakespeare that ends in a flat spike | 2 |
| -2962,-1349 | row of equal white houses on Diversey; the photo from the air shows a row of one build | 1 |

Many "no door" remarks on long sides of corner houses are not listed: the door is on the other street.

## Seen from the trail

From one helper's look at five sheets, places by eye and up to 5 m off or more. Not checked by me; the second sheet I saw looked better to me than these words say. The rules for backs may mend most of the walls.

| x,z | what | how bad |
|---|---|---|
| -3117,682; -3073,683 | walls of houses stand in the bed of the trail and swallow its railing | 3 |
| -2642,667 to -2670,668 | very large dark box with one window toward the trail | 3 |
| -3118,673; -3073,673 | wedge of brown soil comes up through the paving | 3 |
| -2381,644 to -2335,647; -2466,646 | long tan back walls, windows at uneven heights, no porches | 3 |
| -1632,619 | three gables and boxes wall to wall, nearly blank, two of them alike | 3 |
| -2411,614 | yellow, cream and tan boxes pushed into each other | 3 |
| -3095,673; -2871,672 | girder of a bridge rises out of the walk, two decks seem to overlap | 2 |
| -2335,615 | back porch of the green house on Damen: its stairs may not reach the doors | 2 |
| -2286,654 | grey plate with an orange ring over the plaza, no support seen | 2 |
| -2356,628; -1600,635 | slabs of path with sharp corners lie over bed and grass | 2 |
| -2214,670 | the same gabled house three times | 2 |
| -2565,631; -2552,632; -2441,623; -2516,658; -2610,632; -2061,668; -2624,698 | large back or side walls with few windows | 2 |
| -1764,655; -3029,654 | balcony rails without a floor or a door | 2 |
| -1859,660 | piece of a tower with stone corners alone on a flat roof | 2 |
| -1629,624 | short piece of iron fence alone in the grass | 2 |
| -1556,631 | the railing stops and starts again lower | 1 |

## Large buildings without a page, looked at and left

- Built by hand already: Triangle Square and 1701 W Webster (`bucktown-cortland.ts`), Diversey River Bowl (`diversey-places.ts`), the field house of Holstein Park, the silo on Mendell (`works.ts`), the Western station. `plain.py` still names them.
- Open roofs of the hardware store: -2822,-809 and -2733,-798.
- What is left on `plain.py bucktown 150` are houses of 100 to 300 m2 that the rules draw from the county's records, first -2867,-275; -2009,358; -1909,375; -3018,-11; -2167,303; -2791,-355; -2379,-206; -2007,265; -2674,105; -2689,-415; -2216,221; -2634,-248; -2165,390; -1958,500; -2983,-273.
