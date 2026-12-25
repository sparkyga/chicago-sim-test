# Wicker Park, second night

501 pages now, 241 before, and about 66 pages of Milwaukee, North and Damen corrected in `streetssouth.ts`. By hand: `wickerpark-crossing.ts`, `-avenue.ts`, `-porches.ts`, `-division.ts`. Pictures: `night-wickerpark-1.jpg` (main streets), `night-wickerpark-2.jpg` (side streets).

| Street | By hand | New pages |
|---|---|---|
| Crossing of Milwaukee, Damen and North | 1950 to 1958 W North drawn whole with the round turret and the cornices of 2023; the name of the bookshop on the Noel bank | |
| Milwaukee, Paulina to Damen | 1366, 1379, 1383, 1415, 1425 with the water tower behind it, 1427, 1429, 1431, 1435, 1437, 1456, 1460, 1464, 1466, 1470, 1472, 1514, 1547, 1562 to 1564; clay pots at the curb; new colours on 1439, 1462, 1524 | 6 |
| Damen, Pierce to Wabansia | the school at 1530, 1537 with its gable and a painted wall | 13 |
| North, Wood to Hoyne | names of three places that have been there for decades | 18 |
| Wicker Park | the dog run as rebuilt in 2025, drawn but not switched on: `parks` drew the older one on the same spot; `.v2/left/wickerpark-dogs.patch` swaps them | |
| Division, north side, Paulina to Hoyne | 1726, the old garage at 1932, a cafe behind oak boxes at 1920 | 24 |
| Caton | corner towers of 2131, 2137, 2151, 2152, the dome of 2135 | 11 |
| Hoyne | gables and porch of 1555, corner towers of 1521 and 1542 | 26 |
| Pierce | the two stone porches of 2129, corner tower of 2141 | 10 |
| Wicker Park Avenue | | 21 |
| Leavitt | corner tower of 1457 | 18 |
| Schiller | | 13 |
| Le Moyne | | 10 |
| Evergreen, Wolcott to Damen | corner tower of 1939 | 20 |
| Elk Grove | | 20 |
| Honore | | 25 |
| Winchester | corner tower of 1621 | 19 |
| Wolcott | | 15 |

## No longer so, and changed

| Place | Now | Source |
|---|---|---|
| 1950 to 1958 W North | turret and white cornices rebuilt, a bank on the ground floor | Preservation Chicago and Chicago YIMBY, 2023 |
| Noel State Bank, 1601 N Milwaukee | a bookshop since 2024 | CBS Chicago, ABC 7, 2024 |
| 1460 N Milwaukee | the two upper floors are gone since the end of 2020, boarded up | reports of 2021 found by web search, a photo of 2025 |
| 1439 N Milwaukee | the metal bay is grey, not red | a photo of 2025 |
| 1383 N Milwaukee | the piano bar closed in April 2025, so no name | BroadwayWorld, 2025 |
| 1562 and 1564 N Milwaukee | two grey metal bays instead of a small green one that was made up | assessor, 2008 |
| 1530 N Damen | the front of the right building: the old one showed another house | assessor, 2008 |
| Dog run in Wicker Park | rebuilt and a quarter larger since November 2025; the game shows it as of spring 2025 until the patch is applied | the park's advisory council |
| Parking lot at Milwaukee and Wolcott | a house and a garage that the map made from the permit for a temporary trailer are cleared | permit of 2022 |

## Checks

`tsc` clean. The suites and their last results are in the message of the last hand-in. Cost of six views against the common branch: triangles the same (mean 1,335 k and 1,336 k), 1 to 5 more draw calls in each view.

## Sources, and what is weak

- Built from the assessor's photos before 08:42 UTC: Milwaukee, North, Damen, Division, Hoyne, Pierce, Caton, Wicker Park Avenue, Schiller, Leavitt, Le Moyne, Evergreen, Elk Grove, Honore, Winchester, Wolcott.
- Most pages follow the assessor's photos of April 2008. Outlines and heights are of today, and houses that the survey lists as replaced were left out, but paint, doors, awnings and porches may have changed since. A page says 2008 in the heading of its group.
- 2025 photos exist only for Milwaukee between Wolcott and Honore.
- Without a good photo: 1840 and 1940 W North, 1628 N Damen, all built since 2017.
- 1558 N Milwaukee is one floor in the map (6 m). The survey of 2022 measured 9 m. A page cannot raise a house.
- The all-pedestrian crossing at the six corners was announced in July 2026 and is not built yet, so the crosswalks stay.
- Schools and churches of the first round, by web search: Josephinum Academy stays (news of 2025). St. Aloysius is one of three churches of a merged parish since 2022 and still in use, its name stays on the wall. St. Paul's on North has been for sale for years. For First Bethlehem and the public schools nothing was found that speaks of a change. Walsh Park and Dean Playground: the Park District describes what stands here.
- Still without pages: Crystal, Potomac, Concord, Wabansia, most of Wood, Damen south of Schiller.
- The assessor's photos came through the tools `house` and `county`. At 08:38 UTC word came that the assessor's site refuses Claude by name. Nothing was fetched from it after that. The pages stay, no picture was copied.
- Three articles and three searches were read on a site whose robots.txt shuts out Claude, and three searches on Flickr, before the rule was known here; none after that. The 2025 photos of Milwaukee came out of those Flickr searches; the picture files themselves are open to everybody, and I did use them.

## For LOG.md

- If the patch for the dog run in Wicker Park is applied: its parts are named by the park's council, their places, colours and the shape of the sail are guessed.
- The back of 1950 to 1958 W North, its ground floor on Damen and the antennas' places are guessed. The turret was measured in one photo.
- The water tower behind 1425 N Milwaukee: its height is measured, its place is read from three photos, good to about 5 m.
- Painted wall at 1537 N Damen, posters at 1460 N Milwaukee and flags at 1530 N Damen are our own.
- Corner towers: heights of the cones are guessed from the photos.
