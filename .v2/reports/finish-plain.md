# Large buildings without a look of their own

Branch `claude/v2-finish-plain`. Picture: `finish-plain.jpg`, twelve places, before above after.

## What came out

- `plain.py` listed 389 large buildings (`mean side x height > 160`). **About 100 of them are drawn by hand already** (the zoo, Parkside and Elm Street, Hobbie Street, the flats on Bosworth, Deming Place, the ball park, the train stations): `plain.py` only knows `group(…)`, `HUNG` and cleared outlines. They got no page, a page would have put bays and porches on them. The test: a corner in `landmarks/hoods`, `exteriors`, `zoo` or `trains/track` lies in the outline. So `plain.py` still counts them. Three roofs on posts have nothing a page could say.
- 291 buildings got a page: `src/world/book/large.ts` (Lincoln Park, DePaul) and `large-rest.ts` (all others). **23 rest on a street photo, 268 on records only.** Those say "records, no photo": year, flats and address are from the county and the city; colour, bays, windows and doors are a choice that is usual for kind and year. `guessed()` lets a photo replace them later.
- Colours of 268 roofs of these pages are read from the county's picture of 2025.
- Long blocks after photos: 2020 to 2040 and 2056 to 2068 N Lincoln (dark brick, garden walls 2 m high, `lincolneast-walls.ts`), 2039 to 2069 N Lincoln (red brick on a foot of pale stone, round gables), 2246 N Lincoln, 2349 N Clark, 550 W Webster (six floors in bands), a garden wall at 2145 N Clark. 2247 N Halsted was drawn by hand before and fits its photo.
- 401 W Dickens: the stairs, columns and pediment of its photo. Three wide houses whose fronts had no door (2155 and 2307 N Cleveland, 1864 N Dayton) got one by hand.
- Houses in doubt: `doubt.txt` has 34 now, not 38. 13 mended after their photo (1012 W Diversey, 2771 N Lincoln, 2615, 2622, 2624, 2630, 2717, 2719 and 2811 N Mildred, 837 W Wrightwood, 817 W Willow, 400 W Dickens, 2120 N Lincoln Park West). 8 are drawn by hand or have a page that is better than the photo. 13 stay as they were: the picture shows another house, leaves or nothing (Lincoln Avenue north of Fullerton, 2019).

## Looked at

Every page once in the game, by two helpers on 25 sheets: 86 complaints. I changed about 60 pages for them and looked at all of the changed ones again.

## Weak

- 268 fronts are guesses. They are plausible, not true.
- Rows of town houses have one or two doors, not one each (2127 N Magnolia, 2251 N Geneva, 2024 N Racine): a page can name only one.
- Parts of one house with different heights shift their window rows against each other (1756 N Mohawk, 639 W Sheridan, 1846 N Bissell).
- 550 W Webster: the dark second floor of the photo is missing, windows are single ones in a row and no unbroken band.
- 2145 N Clark still has too many and too large windows (facts of `depaul-fronts`).
- 3946 N Marshfield has no door in its middle, unlike the photo. 1031 N LaSalle shows no entrance toward LaSalle Drive.
- Not judged, because something stood before the camera: some 20 buildings.

## For others

- `papers` fails with "door 0 by 3.2 m" (near 981,805) on the common branch of 05:00 too, not from here.
- `doubles.py` and `plain.py` write different things into the same `$OUT/pages.json`; delete it between the two.
- `houses.bin` has to be made again once (`build_houses.py`), as after every new page.

## Pages that rest on photos of listings

419 older pages name a photo of a listing as their source. All their places went through the chain, 360-degree pictures first, then ordinary ones: 22 fronts are clearly seen. **14 are drawn again from the street photo and the old page is gone; nothing of it went along but the place. 405 stay exactly as they were, page and source.**
- Drawn again: 2101, 2145 and 2151 N Larrabee, 555 W Dickens, 1846 N Mohawk, two houses at 2244 to 2248 N Orchard, 415, 500, 502 and 506 W Armitage, 347, 350 and 351 W Dickens. Ten were compared with the photo side by side and fit; four are only in ordinary pictures that `same.py` cannot show.
- Seen but left: 1823 and 1825 N Halsted, 2224 and 2230 N Orchard, 2235 and 2301 at Lincoln and Clark, 2340 N Lincoln Park West have something made by hand on them; 2242 N Orchard does not fit the survey.
- `guessed()` and `book.py` know such pages now (`LISTED` in `pick.py`): a picture marked `y` takes their place, `p` does not.
- 24 more pages rest on the text of a listing or a listing record. Five of them have a picture, none shows the front clearly (leaves, a sign, half a wall): 0 drawn again, 24 stay.

## Lines for LOG.md

- 291 large buildings that stood by rule alone have a look of their own; 23 after street photos, the others from records.
- Lincoln Avenue between Armitage and Webster has its long rows after photos of 2022.
