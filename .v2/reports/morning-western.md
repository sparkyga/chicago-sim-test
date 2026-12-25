# Western Avenue, Irving Park Road, Elston (morning)

New files: `src/world/book/western.ts` (pages), `src/landmarks/hoods/western.ts`, `western-irving.ts`, `western-avenue.ts`. Pages mended where they lay: four in `northcenter.ts`, `southport.ts`, two in `bucktown.ts`; two signs in `today.ts` moved to the right house. Picture: `morning-western.jpg`, left as it was, right as it is.

| Street | Houses at the street | With a page before | Now | By hand |
|---|---|---|---|---|
| Irving Park Road, lake to a block past Western, both sides | 251 | 30 | 158 | printing house with its slate pyramid (1745), burgundy wall of the lofts (1733), storage house (1650), factory tower at the railroad, stone corner with a cone at Lincoln, bays and arches of 1410, 1420 and 1432, half-timbered gables of 2343, Rizal Center, skylights at Oakley |
| Western Avenue, the trail to the Blue Line, both sides | 13 | 10 | 12, two of them by hand only | the stepped house beside the trail, 1836, 1842, the gable of 1848, the corner of 1845 |
| Western Avenue, west side of the 1700 block | 5 | 1 | 4 | the bays and balconies of 1744 |
| Western Avenue, rest | | | 1 (shops at Addison) | |
| Elston Avenue | 149 | 18 | 20 | |
| Addison and Belmont west of Ashland | | | 0 | |

## Sources

- Irving Park Road: 205 pictures taken from a car in September 2017 (KartaView, sequence 563569, flat pictures that `street` does not read), one every 26 m; the front of a house was found by laying the outline of the map over the picture. Paint, awnings and shops are of 2017 unless the license list names the shop.
- Wikimedia Commons: Western Avenue from the trail (April 2023) and from the station (December 2026), Elston at Blackhawk (April 2023) and Damen (July 2023), the printing house, the lamp factory, Rizal Center, the shops at Western and Addison (2013).
- Permits: 1836 N Western torn down in 2017, 1838 to 1842 in 2020, new house permitted in 2021. The map still had both old ones.

**Taken back.** Listing photos of coldwellbankerhomes.com were used for half an hour, about 100 pages. Its terms forbid robots; the source is closed, everything fetched is deleted, tool and list are out of the history of the branch. 12 pages that rested on them are gone and the houses are left to the rules (917, 923, 929, 1456, 1655, 1907, 1923, 1925, 1927, 1929, 1933, 1935 W Irving Park), 18 were written again from the pictures of 2017 alone. Two articles of chicagoyimby.com were read before its terms, which forbid robots too; nothing was drawn from them.

## Not done

- Western Avenue outside the 1800 block, Belmont, Addison and nearly all of Elston: no open photograph was found. KartaView has only the expressway there, the search of Flickr is closed, Openverse and the library of UIC refuse Claude by name, chicago.gov answers 403. These houses belong to `records`.
- 93 houses on Irving Park Road without a page: behind trees in September 2017, or only a listing photo showed them.

## Weak

- The drive of 2017 looks ahead, not sideways: windows and doors of narrow houses are read at a slant. Doors may be on the wrong side.
- 2053 and 2139 W Irving Park have permits to be torn down (October and December 2026). They stand here.
- The painted wall at 1848 N Western has a pattern of ours. The door of the lofts at 1733 is where the rules put it.

## Suites

`book` 5/5, `fronts` 9/9, `free` 12/12, `visit` 12/12, tsc. `houses` 3/4: nine spots are not in `hung.ts`, eight of them from the scenery at the edge of the map (edge:69 and edge:72, 1600 to 1612, 1558 and 1428 W Irving Park, whose walls have another height now) and one beside the arch of 1410 (`wt-bays`). `HUNG=1 node tests/sim/run.mjs houses` adds them. Without these pages the suite is 4/4.
Cost with the near radius of a phone, four views on Irving Park Road and Western Avenue: 658,000 triangles before and after, 1 to 7 draw calls more.

## For LOG.md

- Irving Park Road shows its houses as they were in September 2017, with the shops of today where a license names them.
- Two buildings of 2021 and later on the 1800 block of Western stand on the old outlines of the lots.
- The upper floors of the house beside the trail step up and down as on the photo of 2023; the number of bays is ours.
