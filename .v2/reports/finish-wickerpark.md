# Wicker Park, Ukrainian Village and West Town after street pictures

Picture: `finish-wickerpark.jpg`, eleven places before and after.

Files: `src/world/book/wickerpark-main.ts` (pages of the main streets), `wickerpark-photos.ts`, `ukrainian-photos.ts`, `westtown-photos.ts` (written by the chain), `src/landmarks/hoods/wickerpark-fronts.ts` (fronts by hand, one line of data each) with `streets-kit.ts` (pieces taken out of `streetssouth.ts`), corrections in `westtown-triangle.ts`, `westtown-more.ts`, `halls-elston.ts`, `halls-stores.ts`, `gooseisland-concord.ts`, `streetssouth.ts`.

## Main streets, corner to corner

Milwaukee, North, Division, Damen, Ashland, Western and Elston: about 1,020 buildings beside their pictures. Read by helpers (sonnet), their proposals went through a list that I changed where I knew better. About 380 pages changed or new. Augusta was left to the chain.

By hand after pictures (`wickerpark-fronts.ts`, about 45 fronts): the hotel at North and Ashland (salmon brick, a shaft of blue glass at the corner; it was grey, after a drawing), the grill with EAT between its windows, the ivy house at 1315 W North, the workshops at 1613, the clinic at 1641, the gable at 1713, the white steel frame at 1747, 1755, the painted wall at 1809, the mural and the slate roof corner of 1821 to 1835, the glass front of 1849, the gables of The Cloisters, the curved wall at 2052; on Milwaukee 1217, 1221, 1227, 1361, the white false front at Honore (1501), 1505, 1629; on Division the round corner of 1657 and the liquor store at 1649; the tile front at 1431 W Thomas; Western and Augusta; the old bank at 1402 N Western; on Ashland the hall between dark wings (1056), the taqueria, 1142, 1629.

Older drawings that the pictures contradict and that are changed: Wieboldt's (grey tan brick, it was red with white panels), the iron corner at Division and Milwaukee (grey green, was white), the chicken shop at Ashland and Division (mustard, was white), the sheet metal at 1213 N Noble (grey green, was blue), 1401 W North (tan), the car wash at 1317, the flats at 1545, ten halls on Elston.

## The chain (`.v2/briefs/photos.md`)

| part | sheets | houses read | pages | set aside (`doubt.txt`) |
|---|---|---|---|---|
| wickerpark | 63 + 26 | 1,068 | 303 | 83 |
| ukrainian | 45 + 15 | 718 | 202 | 30 |
| westtown | 18 + 10 | 321 | 56 | 29 |

- Hardly any 360-degree ride went here. The cameras of 2019 look ahead, and `base.py` threw away what they see at more than 48 degrees: 193 houses in Wicker Park. **`SLANT=66`** gives 756.
- Four in ten cells show the neighbour or a side wall: the ride's place is several metres off, mostly where the car turned. I tried to lay the line of roofs over flat pictures as `register.py` does for the others: it moves houses that were right by up to 7 m, so I left it out.
- **Pictures that stood on their heads** (December 2018) are read now: Mapillary keeps them turned upright, their rotation is that of the camera. Mended in `base.py`.
- A page whose `what` says "after a street picture of 20.." counts as looked at (`pick.py`).
- Thirty-six pairs looked at after the first round: 31 show the right house and are like it, 3 have a floor too few (two floors under a gable that the survey measured low), 1 was the neighbour (taken out), 1 cannot be told. Of the second round another thirty-six: houses in Ukrainian Village fit nearly all, in the two other parts several lines had been read off a neighbour; most of those had been set aside by the survey's heights, one was still in (a bridge keeper's cabin on 1177 N Elston) and is taken out. Expect some more of these among the 561.

## From the open list

Mended: the fronts of 1431 W Thomas and of 1000 to 1008 N Western; 1229 W Concord has ways in (where they are is a guess).
No fault: the curtained shop windows at 1835 and 1839 W Thomas, 1301 N Greenview, 1459 N Bosworth and 1400 N Noble. They are homes behind old shop fronts, drawn on purpose (`HOMES` in `today.ts`). My first hand-in called them mended; nothing had changed there.
Not mended: the red box on Haddon is the long side of 1121 N Ashland and still has hardly a window; 1400 N Noble is a long yellow brick house of two floors in a picture of 2019, here it is red.
Still open: the tan box at 1514 W Division (its entrance is Art Deco stone, only half of it to be seen in a picture), the pub of the Salt Shed, The Home Depot, the long side of 1100 N Damen. Not looked at: dusk, snow, summer, a phone.

The side streets were walked once, 988 views from the opposite sidewalk, 840 of them read by helpers: sixty remarks, most of them the metal showroom on Bosworth, long sides of corner houses and houses whose loud colour is that of a picture (1227 to 1231 N Bosworth). Mended: the corner at 1003 N Ashland, the blue lines of 1504 W Haddon, five houses on Wolcott, Winchester and Augusta.

## Tools

- `beside.py outdir "West North Avenue" S`: a street in walking order, photo above, the game below, same place and same frame, ten on a sheet with the record of each house. It takes the picture that holds the whole front (`frames.py`), not the nearest.
- `repage.py file changes.txt`: `x,z | set | key=value …` changes pages where they stand.
- `corners.py x,z`: corners of the walls that look at a street, ready for `k.wall`.

## Weak

- Colours of the main streets are a helper's reading of a dark winter picture, made a quarter duller because the game shows brick brighter than a photo does.
- Oblique pictures: which of two equal neighbours is meant is sometimes a matter of counting.
- Trees on Milwaukee are three times as thick as the real ones there and hide the fronts (owner: green).

## Checks

On the merge with the common branch of 04:24: `tsc` clean, `book` 10/10, `near` 8/8, `fronts` 9/9, `papers` 33/33. `free` was run on the merge before (04:03): 11/12 while other things ran (somebody on foot got in with the polar bears at 1374,-434, 3 km from here), alone 12/12. `houses` was not run.
Cost of five views on North, Milwaukee, Division and Ashland, on the merge of 04:03: 1,323 k triangles, 1,330 k on the common branch, at most four calls more.
`KEPT=1 book.py` makes the same pages from `.v2/photos/lines/` alone.
To be made again: `hung.ts` and `houses.bin` (about forty-five new pages with `made`, new colours and storeys).
