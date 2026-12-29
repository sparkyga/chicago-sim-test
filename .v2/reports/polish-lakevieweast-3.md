# Lake View from Belmont to Irving Park Road, the polish round

Branch `claude/v2-polish-lakevieweast-3`. Picture: [before and after](polish-lakevieweast-3.jpg), twelve places, each pair one above the other.

| Place | What was wrong | What was done |
|---|---|---|
| All 457 plain buildings north of Belmont on the list of 700 | houses since 1990 drawn as houses of 1890, dark roofs, glaring yellow, red and mint green walls | 438 pages and four more that say only a color (`book/lakevieweast-north.ts`). Left out: stations, a demolished works, places drawn by hand |
| 3640 N Halsted | the grocery had slipped ten metres south; sky behind its windows, a wall on the sidewalk | one front of terra cotta over 48 m, green windows in pairs, tiles over the arched bays, the mouth of the garage at its end; street camera |
| 3256 N Halsted, the old stables | eight great arches | one green gate, two pairs of windows, four small ones under the edge; street camera |
| 3171 N Halsted | a cornice in the air over the low shops | two floors only at the corner, as on the street camera |
| 829 W Belmont | blank panes along three streets | goods behind the glass, doors |
| 3217 N Clark | windows in one plane with the pale brick, so that they came and went; the back on Dayton almost blank | windows before the brick; a back with windows, balconies and garage doors, guessed |
| 913 W School, 835 W Addison, the back of Center on Halsted | bare ground floors, a bare wall on Waveland | doors, windows, sills |
| Waveland and Cornelia at Halsted | two garages and a shed on the street | tents for guests from the survey of 2022, gone in the picture of 2025: cut |

New tool: `.v2/bin/facts.py` takes a list from `plain.py` and writes one line a building: outline, height, tiers, year, walls and flats from the county, permits for new buildings, licences, distance to the next picture of the street camera.

## Sources

Street camera of October 2022: 3640, 3256, 3171 and 3312 N Halsted, 3425 N Halsted (its blank brown walls are right), 821 W Roscoe, 807 W Newport. All other pages have no photo and say so. Known there: outline, height, year, flats, permits, and from the air the roof. **Brick, windows, doors, bays and balconies are guessed**, drawn by a table for each period and by lot, so that neighbors differ. Houses put up together are alike in all but their brick.

## Checks

With the common branch of 07:30 merged in: `papers` 33/33, `free` 12/12 (seed 508232), `data` 17/17, browser `neighbors` 37/37. With that of 07:44: `book` 8/8, `fronts` 9/9, tsc.

**`houses` 3/4, red** with the common branch of 07:30: 33 places with hand-made things are not in `hung.ts`, from -3039,2238 to 881,-2174, none of them in this part. Before that merge a run on this branch ended without a failure. `hung.ts` was left alone.

Seven views, before and after: 1,449 1,449; 970 967; 1,463 1,462; 1,178 1,175; 1,250 1,250; 1,514 1,512 k triangles, draw calls one more or less. The seventh was not measured to the end.

All 457 houses and 946 views along the streets were looked at by helpers on small pictures, the houses twice; the worst were looked at again larger. The walk along the sidewalks (`WALKS=1`) was not done.

## For the owners of rules

- **`build_houses.py`, line 235**: a year of the city before 1945 wins over a newer year of the county unless the county calls the house new; condominiums never are called new. On the whole map 927 homes without a page have a county year since 1990 and an old one of the city. 295 of them are 13.4 m or higher with four floors at most, so they are surely new and stand as houses of 1890. In this part the county was right wherever a permit could decide it. Proposal: take the county's year when it is 1990 or later and the house is 13.4 m or higher.
- **`late.ts`, `SMALL`**: `loggias` and `balconies` leave one window a floor on fronts under 8 m, which looks like a box.
- Tents of 2022 in the survey: two on Wayne (-1020,-962 and -1020,-946) and one on Barry (451,-1994) are gone in the picture of 2025 too.
- `plain.py` lists 13 buildings that stand whole by hand: it does not know the outlines that `vacate` clears.

## Weak

- One sort of guess repeats: a walker who knows the side streets will find the right height, age and roof, and the wrong brick.
- 3320 N Lakewood and 3223 N Kenmore: the gable is crooked, as the survey measured it.
- Hawthorne school shows a wall of bricked up windows on Clifton. Not checked.
- Smaller buildings than those on the list of 700 have no page.
- 3262 N Clark stands as a new house; the camera of 2022 still saw one with a green copper bay, and the picture of 2025 does not settle which of the two is there.
- Names of shops repeat on Belmont ("Noodle Counter" five times); every trade has only two or three.

## Left

- The walk along the sidewalks, and the smaller houses below the first 700.
- What the helpers saw and nobody mended: awnings that reach past their shop on Belmont (-232,-2223; -533,-2225; -665,-2213), porch roofs over windows (-567,-2604; -596,-2705), an upstairs door without a rail at 1325 W School, banners over windows of Greeley school (-48,-3627), a low blank wall at 3524 N Clark on Eddy.

## For LOG.md

- Guessed: the fronts of 430 houses between Belmont and Irving Park Road, the back of 3217 N Clark, the shops in 829 W Belmont.
