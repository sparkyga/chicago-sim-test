# Shops: main streets by rule

Picture: `after-shops.jpg`, ten streets, two of them with pages (marked). From the left: before and now at 12:30, before and now at 21:00, on December 28.

## What was looked at

63 shop fronts of all decades on pictures of the street camera (October 2022: Halsted, Clark, Broadway, Sheffield, Clybourn, Southport), taken by lot from 278 that stand within 20 m of it. About 40 could be read. Roughly, among the 25 or so on houses from before 1945:

| | |
|---|---|
| a door of its own to the flats, where there are floors above | two of three |
| an awning over the whole front | half, and three of four of these carry the name |
| foot of tile, brick or stone | more than half |
| door set back | one of three |
| small panes over the big ones still to be seen | one of four |
| old opening bricked up around a smaller window; whole ground floor in one dark paint | one of four each |

New houses have a grid of dark metal down to the ground, piers of brick, letters without a board. The counts are by eye and small, so the shares in the code are rounded guesses around them. The camera saw no picture of Western, Chicago, Irving Park, Ashland or Milwaukee: that those streets have more bricked-up fronts, panels and boxes of light is an assumption.

## Now

- **Seven kinds of front** instead of one, by the year of the house and by street: painted wood, glazed tile with prism glass, enamel panels with aluminum, bricked up, dark paint, new metal grid, a glass door that rolls up (`src/world/build/shops.ts`). Of 12,800 stretches wider than 4 m, about 9,100 have one of the seven; the others stand in houses that carry something made by hand and keep the front they had.
- **1,287 doors to the flats** with number, bells, a pane above and at night a lamp.
- **Awnings that carry the name**, thin slabs on new houses, lamps on arms, poles of barbers, signs with the trade in several sizes, tubes of light with BAR, GRILL and so on.
- **Twelve letterings**, a third name for nearly every trade, 86 names in all. The two of one trade never look alike, and the same name does not come twice within 60 m if it can be helped.
- **Empty shops** (1,053, 6 of 100): brown paper, wiped paint or a bare room, a sheet FOR LEASE, no light. Never under a name of today, seldom where the city has a license.
- **Windows fit the names of today**: `pipeline/boards.py` reads the 1,246 rows of `today.ts` and knows the trade of 1,077 of them from the name. Jujin had flowers in its window and has tables now. `today.ts` itself is as it was.
- **Hours by trade.** At a quarter past five in December nearly everything is lit; at nine restaurants, bars, gyms and groceries; at one in the night a few bars, some signs and windows. Some shops let down a grille.
- Around Christmas small lamps along the panes of every third shop. On phones all of it but sheets, frost and these lamps.

## Numbers

- Ten streets of `streets10.txt`: at most 1,000 triangles more (0.1 %) and one draw call more on one street. The ten shop streets of the picture, against the common branch at b9a2f82a: at most 1,000 triangles more, no draw call.
- The program for shops takes 4.6 instead of 3.9 seconds to compile in the software renderer here, the one for phones no longer than before (three runs each, while suites ran).
- The picture of names has 32 rows instead of 25: 4 MB instead of 3.2 on the graphics chip, phones too.

## Suites

- On the merge with the common branch at b9a2f82a: `fronts` 9/9, `free` 12/12, `near` 8/8, `houses` 4/4, `visit` 12/12, `book` 8/8 (three new checks), data 17/17, `gpu` 3/3 (browser).
- On the merge after it, with civic, cars and winter in it: tsc, `book` 8/8, `fronts` 9/9, all shaders compile. `houses`, `free` and `visit` were not repeated there. No other browser suite was run.

## Weak

- Which front stands where is a lot, not a photo. Pages do not say anything about the shop front, so houses with a page got one by lot as well.
- 169 names say nothing about their trade (Truce, Lwn): there the window shows the trade of the license or a guess.
- The hours are made up by trade; there is no Sunday.
- The names of today still have three letterings, as `today.ts` was to stay. The twelve could be used there.
- The door to the flats is painted, not modelled, and nobody comes out of it: the list of doors is in `look.ts`, which belongs to `courtyards` in this round.

## For LOG.md

- Fronts, awnings, trades and hours of the shops by rule are made up, in shares counted on street pictures of October 2022.
- What the windows under the names of today show follows from the name.
