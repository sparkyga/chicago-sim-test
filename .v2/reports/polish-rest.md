# What was left of the large plain buildings

Lake View West, Wrigleyville, Bucktown, Lincoln Park north, Southport, Near North Side, Broadway; then Barry, Nelson, Wellington, Hoyne and Clybourn. Picture: `polish-rest.jpg`, twelve places, each before above after.

All 372 large plain buildings on the lists of `plain.py` were photographed from across the street and looked at by two helpers beside what the county and the city have on record. What looked wrong for its year, kind or size was drawn anew. What looked right was left to the rules.

| What | How many | Where |
|---|---|---|
| Drawn whole with the kit of Lake View West | 90: 54 in Lake View West, 10 east of Broadway, 9 on Southport and in Roscoe Village, 7 in Wrigleyville, 6 in Bucktown, 4 on the Near North Side | `hoods/<part>-rest.ts` |
| Pages for these, so that the distance has their height and color | 90 | `book/rest.ts` |
| Pages for other large ones, drawn by the rules | 44 | `book/rest.ts` |
| Houses on Barry, Nelson and Wellington west of Southport | 65 of 308 looked at | `book/rest.ts` |
| Houses round Hamlin Park: Hoyne, Barry, Nelson, Wellington, Clybourn | 36 of 344. Only the 140 with a year since 1992, condominiums or a shop on record were photographed, the others not | `book/rest.ts` |

## Struck off

`plain.py` did not know buildings that are drawn whole by hand where the mapped one is taken away. It asks the program itself now (`tests/tools/cleared.mjs`, eleven seconds). In Lincoln Park north 48 large ones became 20.
It still lists buildings whose front was made by hand on the mapped walls. These were seen in the pictures and left as they are: the houses of Parkside on Elm, Hudson, Cambridge and Cleveland, 1322 N Clybourn, 3469, 3555, 3630, 3658 and 3660 N Clark, 3700 N Sheffield, the rooftops on Waveland and Sheffield, the station at Paulina, the church at 1000 N Orleans, Nettelhorst School, and most of Deming, Arlington and Orchard.

## Up to date

- 853 W Blackhawk: ten floors with 126 flats since 2023. The survey had measured what stood there before.
- New houses of 2025 and 2026 at 3511, 3523 and 3527 N Bosworth and 1509 W School, a wide house of 2024 at 1652 W Wolfram, two of 2024 at Roscoe and Greenview.
- 3839 N Clark: nine flats of 2022 with balconies over a garage.
- Shops the licences of December 2026 name: Unicoi Art Studio, Lakeview Preschool, Lakeview Funeral Home, Four Shadows, Diplomat Cafe, Gofix, Walgreens, Backcountry, Blick, the school and the pet care at 1433 N Dayton.
- 1523 W Barry had a broken outline and stood there as folded walls. It is a straight house now.

## Tools

- `.v2/bin/outline.py X,Z`: the first half of a kit entry from the survey, with a letter for each wall.
- `settle` in `lakeviewwest-flats.ts`: puts blocks on their outlines. It was in `lakeviewwest-blocks.ts` and is the same for every part now. Names begin with `lw-block`, which the suite `houses` knows.

## Weak

- Nobody has seen nearly any of these fronts. Outline, height, year, walls, flats and use are on record. How a front is divided, its bays and the color of its brick are guesses. The street camera showed 3839 N Clark only at the edge of a picture.
- Rows of one build on Wellington and Nelson (1704 to 1708, 1721 to 1727, 1739 to 1743) still look alike. The records give them the same years, so they were left.
- A shop whose trade is not on record gets one by rule, such as the bakery at 1817 W Wellington.
- The kit draws one height. Low wings at the back of 3536 N Lincoln, 1516 W Diversey and some others are as high as the front.
- Walgreens and the stores at 1570 N Kingsbury have large bare walls beside their doors.

## Left

- Houses round Hamlin Park built before 1992: about 200, not looked at.
- Large buildings that still follow a rule and looked right: `plain.py` lists them.
- 1234 N Halsted, a gas station: only its canopy stands there, the store with its two kitchens is missing.
- 2901 N Clybourn, see `polish-lakeviewwest.md`.

## Checks

`fronts` 9/9, `papers` 33/33, `free` 12/12, `visit` 12/12. `book` 8/8. `houses` 3/4: 27 walls of neighbors beside the new blocks are not in `hung.ts` yet; it has to be made again. `aprons` was not run.

Cost, ten views in the parts, against the common branch of 08:37: 1,219 k triangles on average, 1,221 k before; one to eleven draw calls more (count without a browser, which does not join the solid parts as the game does). Twenty blocks looked at in winter at noon, at dusk, at night and in snow. Nine places in summer. Not looked at as a phone.

## Lines for LOG.md

- 90 more large buildings between Irving Park Road and Division Street have fronts drawn after their year, size and use, without a photograph. Their colors are guessed.
- 145 more houses have a page from the records of the county, without a photograph.
