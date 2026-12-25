# Bucktown, second night

Branch `claude/v2-night-bucktown`. Pictures without trees and parked cars: `night-bucktown-1.jpg` (Damen, Dickens, Milwaukee, Armitage, Webster), `night-bucktown-2.jpg` (Hoyne, Cortland, Leavitt, Shakespeare, McLean, Moffat). Scores are my own, from comparing with the photos.

About 850 pages in `src/world/book/bucktown.ts`, 69 before. Built by hand: `hoods/bucktown-damen.ts`, `-damen2`, `-armitage`, `-milwaukee`, `-hoyne`, `-roofs`; what they share is in `-kit`.

## Sources

- The county assessor's own photo of nearly every lot, **of April 2008**, with its records (year, walls, storeys). These photos are closed to us now: the site refuses Claude by name. The records in the county's data portal stay open.
- Sales pictures of 2025 and 2026 and the building news for the newest houses.
- Permits: those since 2017 (`.v2/permits`), and asked again for March 2008 to April 2017. The second list named 31 of my addresses; 23 pages described a house that is gone. They now follow the permit (year, storeys, material) and say that no picture was found.

Paint, awnings and shop fronts may have changed since 2008 where no permit tells of it. Shop names in the photos were not used.

| Street | Houses | By hand | Before | After |
|---|---|---|---|---|
| Damen, Armitage to Webster | both sides | 2115, 2129, 2123, 2040, 2138 as they stand in 2026, cottage 2104, corner towers of 2048, 2056 and 2118, stairs of 2126 and 2029, parking lot | 3 | 8 |
| Damen, the trail to Armitage | both sides | cottages 1922 and 1952, stoop 1838, balconies 1954, two corner shops | 3 | 8 |
| Milwaukee, the trail to Western | both sides | 1827, white front 1829, blue corner tower 1850 | 3 | 7 |
| Armitage, Winchester to Leavitt | both sides | stairs and porches of 2030 and 2128 | 3 | 7 |
| Webster, Damen to Leavitt | both sides | corner tavern 2134 | 3 | 7 |
| Dickens, Wolcott to Leavitt | both sides | 1950 (2024) and 1951 (2026) | 3 | 7 |
| Hoyne, the trail to Webster | both sides | corner towers of 1860, 2047 and 2131 | 3 | 7 |
| Leavitt, Cortland to the expressway | both sides | corner towers of 2056 and 2074 | 3 | 7 |
| Cortland, Wood to Leavitt | both sides | | 3 | 7 |
| Moffat, Damen to Western | both sides | 2022 | 3 | 7 |
| McLean, Damen to Western; Shakespeare, Damen to Oakley | both sides | | 3 | 7 |
| 67 gabled houses in these streets | | the roof: the survey took them for flat | | |

"Both sides" means every house with a photo or a record. The rules draw the rest: 181 of the 969 houses with an address in these streets, nearly one in five.

## Is it still so?

- 1951 W Dickens, the old tavern: torn down in January 2026. The new house was for sale in December 2026 and stands there now.
- 2123 N Damen has a new white front with a tall arch (picture of 2026). 1880 N Milwaukee is let since summer 2026 and looks as built before.
- 2048 W Armitage opens as a restaurant early in 2027. Lottie's was open in July 2026. For the Corner Bar the last trace is of October 2025.
- 1655 W Cortland, the green cottage: a listing of 2025 offers it for rent. Not checked further; its page is as before.
- Not checked again: Irazú, Le Bouchon since 2023, the candy shop, Delgado's, the stores on Elston, schools, parks and churches.

## Not done

- Schools, parks and churches got nothing new by hand tonight, no fences or gates either.
- Homer, Churchill and Charleston, but for single houses: no open source with pictures.
- Elston, Lister, Western, Fullerton, Oakley, Claremont, Bell, Wilmot, Winchester, Wolcott, Honore, Wood, Hermitage, Paulina, Belden, Lyndale and Medill, but for single houses.
- Of the 130 new buildings in `.v2/new/bucktown.md` about a dozen have a picture. The rest are drawn by rule.
- Stoops: where the front yard is under 3.4 m the rules shorten the steps. Many houses have higher stairs in the photos than here.
- On narrow fronts a wide window became two single ones, because the rules put no wide window beside a door under 6.4 m.

## For LOG.md: what is guessed

- 2115 and 2129 N Damen, 1950 and 1951 W Dickens, 2022 W Moffat, 1827 N Milwaukee: fronts from pictures, sides and backs guessed, heights counted in floors.
- 1864 to 1870 N Damen and 23 houses built from 2009 to 2017 follow their permits only. Their colors are made up.
- The ridge of the 67 added roofs: from the height of the survey and the width of the house.
- Backs, sides and the insides of porches everywhere.

## Checks

- With the common branch merged: `tsc` clean, `book` 4/4, `fronts` 9/9, `houses` 3/4. It names one fence near 349,-3863, not in Bucktown; the common branch had the same hit before.
- Before that merge: `papers` 33/33, `visit` 12/12, `free` 11/12 (one place at -2358,-3564, not in Bucktown) and 12/12 when repeated alone.
- The suites that need a browser were not run.
- Cost, mean of five views in Bucktown: 1,260 k triangles and 138 draw calls; with the old files of this part 1,267 k and 132. As a phone 793 k and 95 calls; with the old files 798 k and 89.
