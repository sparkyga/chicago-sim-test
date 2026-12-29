# Lincoln Park east and the Near North Side, polish round

Files: `src/world/book/lincolneast-plain.ts`, `nearnorth-plain.ts` (new, in front of the older pages), `src/landmarks/hoods/lincolneast-west.ts`, `lincolneast-doors.ts`, `nearnorth-works.ts` (new), `walkIn` in `nearnorth-kit.ts`, 38 names in `today.ts`, tools `.v2/bin/pages.mjs` and `facing.py`. Picture: `polish-lincolneast.jpg`, twelve places before and after.

## The count was wrong

`plain.py` knew only pages written as `at: [x, z]`. Most pages come out of lists and loops. So `lincolneast` did not have 224 of 1,401 buildings with a look of their own, but 562. The tool now loads the book itself. Of the 1,401 now 728 have one, of the 410 on the Near North Side 261. 133 and 40 of what is left count as large, among them the houses of the zoo and buildings drawn whole, which the tool does not know.

## What was done

| | how many | rests on |
|---|---|---|
| Fronts by hand, west side of Halsted Street and the corner of Lincoln, Belden and Orchard | 8: 1624, 1700, 1900, 1960, 2030-2032, 2132 N Halsted, 656 W Belden, 2270 N Lincoln | street camera, October 2022 |
| Pages after the same pictures | 8 | the same |
| Bays under the gables of 2013-2025 N Halsted | 7 | the same |
| Porch of 2340 N Lincoln Park West | 1 | postcard of about 1925 on Commons |
| Storage house at 1129 N Wells: orange cloth, office, windows | 1 | street camera |
| Large plain buildings, a page each | 89 in Lincoln Park, 31 on the Near North Side | records of the county and the city; no photo |
| Clark, Lincoln, Armitage: what each house sells | 61 | licences of December 2026, year and flats from the county |
| Rows of 1999 to 2005 like their neighbors | 31 | the page of the neighbor |
| Old works west of Halsted: 1030 W North, 1535 N Dayton, 940 W Weed, 1160 N Halsted, 360 W Wendell | 5 by hand | sign permits and licences; no photo |
| Park West, 322 W Armitage | by hand | year from the county, "gray, clunky exterior" is all that was found; the canopy is a guess |
| Ground floors with doors, posts and rooms in place of blank dark panels | 13 buildings: the five of Parkside, Terrace 459, Clybourn 1200, Post Chicago, The Seng, Foundry, 1549 N Fremont, 920 N Wells, NewCity and the market on Kingsbury; Lincoln Common and The Orchard | the floors above as before; what is behind the glass is invented |

## Wrong use, now right

520-526 W Belden is a block of 51 flats and had shops. 1969 N Burling is a house and had shops. 1630 N Kingsbury is a body shop and stood there as a blue wooden house. 2350-2368 N Clark was one closed box and is a row of shops. 741-743 W Armitage was an arcade of 1900 and is a house of 2010. The tanning salon, the bakery, the opticians, the bank and others on Clark and Armitage had flats on the ground floor.

## Left alone, and why

- 1800 N Halsted: a front was drawn after the street camera, then taken out again. The house is the card house of the game, built by hand with a room in it (`src/landmarks/cards.ts`). It has a green turret that the street camera does not show. Whoever owns the card house can change it.
- About 670 smaller buildings of `lincolneast` have no page. For most of them the county has year, walls and flats, and the rules read these already. A page made from the same numbers would say nothing new.
- 1000 N Orleans, 1570 N Kingsbury and 1433 N Dayton: nothing found beyond outline and height.
- The four-plus-ones at 401 W Webster, 2201 N Cleveland and 2336 N Commonwealth have only their brick on a page. The rule draws the cars and the lobby better than a page with floors does.

## For others

- A painted works name stands twice on one wall by rule, see [-115, 1464], [96.8, 1539.4] before its page, and shop names that repeat along a round store such as [-323.9, 996.2]. Owner: types-old.
- Trunks close to walls or in the walk: [39.5, 1367.9], [301.6, 206.4], [348.7, 1388.2], [-397.6, 1511.1]. Owner: trees.
- Single pieces of iron fence that begin and end nowhere: [463, 1402], [-65, 1588]. Black balcony rails without a door on three-flats: [202.8, 1381]. Owners: fences, joints.

## Weak

- Everything marked "no photo" is a building of that year, size and use, not a portrait. Bays, cornices and colours are guesses.
- Shops are at their address, but how wide each one is was divided evenly along the front.
- The panes of the storage house on North Avenue and of the club on Dayton Street look flat from across the street.
- 13 ground floors have the same seven kinds of rooms behind the glass.

## Checks

tsc clean, `book` 8/8, `fronts` 9/9, `visit` 12/12, `papers` 33/33, `free` 12/12, `parts` 43/43, `stoops` 5/5, `yards` 7/7, data tests 17/17. `houses` was 3/4 before `hung.ts` was made again: it named the new fronts on Halsted Street and the page at 754 W Belden.
Six views on Larrabee, Blackhawk, Halsted, Belden, Clark and Armitage with `cost.mjs`: 1,261 k triangles on average before and after, at most 4 k and two calls more in one view. It does not show what a single ground floor costs.
Looked at in winter at noon, 14 places at dusk and in falling snow, the sidewalks in summer (every third view). Not looked at as a phone.

## Lines for LOG.md

- Lincoln Park and the Near North Side: about 120 large buildings follow the records of the county and the city without a photo. Their bricks, bays and cornices are guesses.
- Park West on Armitage is drawn from its year, its outline and one sentence about a grey front. Its canopy is a guess.
- What stands behind the glass of the new blocks on Division, Larrabee, Blackhawk, Kingsbury and Fremont is invented.
