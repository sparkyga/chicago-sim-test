# Every home by its record

Branch `claude/v2-morning-records`. Pictures: `morning-records.jpg`, ten streets without pages, in winter so that one sees them, before beside after.

- **Records.** `pipeline/homes.py` asks the county's data portal (open, a second between requests) for homes, condominiums and blocks of flats, and joins them by address, else by the lot under the house. 33,464 of 39,834 homes are on record (17,507 before), 23,231 of the 29,747 without a page. `houses.bin` has two new fields, year and home (flats, cellar, porch, garage): 453 KB instead of 393 KB. The tiles are as they were.
- **Year.** 5,635 homes have one now that had none or that of an older house on the lot. 3,859 more get the middle year of the old houses within 70 m as a guess; no year is cut in stone there.
- **Decades.** Windows, lintels, roof edges, bays, porches, trim, frames and height of the door are drawn by shares for each kind of wall and decade, counted on 7,894 pages that name a year. So are 114 wall colours, by decade and part of the city. Limestone fronts, plain brick with wide panes and boards are among the new houses as often as on the pages. Gabled frame houses have bays (a third of the pages have one, the rules had none).
- **Flats.** As many bells beside the door as flats. Half of the two-flats have two doors side by side. A flat in the cellar: the door is 1.2 to 1.5 m up, windows below. Balconies one over the other before three-flats since 1992.
- **Garages.** 10,524 are of boards or of brick as the record says.
- **Rows.** 3,307 houses in 1,284 rows of one year and one outline look like brothers. Of the others, 1,056 had one among their four nearest neighbors on the same side with the same wall, windows, lintels and porch; now it is 209.
- **Houses with a page** keep what they had: compared field by field, 10,789 of 10,795 are the same as on the common branch, and so are all 134 with something made by hand. The six follow the record or have their point at the edge of the outline. New is only the plate with bells.

Ten streets: 1,257 k triangles before, 1,258 k after, phone 784 k and 784 k, draw calls at most one more or less in a view.

## How far to trust the records

Held against all pages, not sixty: that cost nothing more.

- Walls: 86 of 100 "wood" are frame on their page, 98 of 100 "masonry" are not.
- Year where the map has none: 86 of 100 pages within 15 years.
- Year where the map has a much older house: for classes of new houses 156 of 184 pages agree with the county. For condominiums only 46 of 131 do, their year is often that of the conversion. So those keep the year of the map.
- Cellar: doors on the pages are 1.3 m up over a flat, 0.9 to 1.05 over a cellar, 0.6 over none.
- Closed back porches (6,044) could not be checked: pages hardly ever name them.

## Weak

- The brief asked for shares from street photographs of ten blocks. Only two drives of the street camera are open, both on bigger streets. 171 pictures of recorded houses were looked at, a third of them behind trees, and the position is off by up to a lot, so a picture cannot be tied to one record. The shares come from the pages instead; the pictures only confirmed the mix and raised the share of balconies on new three-flats, by eye.
- **The shares rest on pages, and many pages rest on photographs that are closed to us since**: those of the county assessor, and here and there of sales listings (`morning.md`, "What rests on photos of sales listings"). About 7,000 of the 8,000 counted pages lie in parts whose reports name such photographs; how many pages in them do, nobody has counted. Nothing was fetched from there for this job, and what went into the game are percentages and 114 mixed colours. They have the same standing as the pages: if those go, `SHARES` in `look.ts` and `pipeline/colors.json` have to be counted again. The 1,000 pages of the other parts (Ukrainian Village, Goose Island, Wrigleyville, parks, streets) are too few and too much of one neighborhood to stand in for them: their shares differ by 5 to 40 of a hundred.
- 6,516 homes without a page have no record: no number on the map, or a lot that does not fit.
- Split concrete blocks on the sides of houses since 1985 are a colour, not a pattern.
- Courtyard buildings only got new colours. Shops keep their doors; the door to the flats above is still missing.

## For whoever merges

`houses.bin` has to be made again (`pipeline/build_houses.py`, 20 seconds) after new pages have come in: it leaves the houses with a page as they were and dresses the others beside them.

Six walls at the north edge of the map are new in `hung.ts`. Two beside `edge:61` (-2487, -3812): the fence there goes round steps and porches, and those have moved. Four beside `edge:69` were missing before this branch too: `houses` only sees them when that fence happens to stand while it looks.

## Lines for LOG.md

- Homes: year, wood or brick, flats, cellar, closed back porch and garage of 33,464 homes are from the records of the Cook County Assessor (2025), `pipeline/homes.py`. Replaces the line on 17,507 homes.
- Homes without a page: which windows, bays, porches and colours they have is drawn by lot, with the shares that houses of the same decade have on the pages.
- 3,859 homes have a guessed year, the middle one of the old houses around them.
