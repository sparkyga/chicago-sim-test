# Open points in Bucktown, Goose Island, Lincoln Park West, West Town, Ukrainian Village and Wicker Park

Branch `claude/v2-finish-fix-south`. Picture: `finish-fix-south.jpg`, twelve places before and after. All 204 places were looked at first, in winter at noon, from the street and from above; eyes of older reports from the same spot in the same direction.

## To be made again by the conductor

1. Tiles, in this order: the scripts as before, then `build_shards.py` (its list has nine new rows), then **`build_stripes.py`** (new, after `build_shards.py`; also changes `street.bin`). Both give the same when run twice. In my tiles: 20 tiles by the stripes, 3 by the banks. No tile is committed.
2. `hung.ts` and `houses.bin`: new `made` pages at (-711,1455) and (91.3,74.8), things by hand on 1155 W Armitage, 1927 N Oakley and 1728 W Potomac, other storeys at 2030, 2032 and 2038 N Halsted and 2075 N Leavitt.
3. `boards.ts` and `near.json` are made and committed.

## Rules mended

| what | before | after |
|---|---|---|
| White and green bars of a bicycle crossing over a crosswalk (`pipeline/build_stripes.py`): the crosswalk keeps its bars, in its own rhythm | 84 crosswalks in the whole map with a second set over them | 26: their rhythm cannot be read, 20 of them short halves of crosswalks on Augusta |
| Shop windows drawn by hand were blank dark panes by day (`goods` in `exteriors/facade.ts`, used by `win` and by `glass` of `photo-kit.ts`): shelves and wares now, dark against the light at night | every lit pane from 2.5 m wide at the sidewalk | cost on twelve views: 0.2 % more triangles at most, one call more |
| Tree pits on the asphalt of alleys and drives (`pits` in `yards.ts`): away from a street all corners count, the pit gets smaller | -1715,-477; -2234,704 | none at these two; not counted on the whole map |

## Line by line

Numbers are those of `open.md` at 05:00.

| line begins | places | |
|---|---|---|
| 16 Invented shop names repeat | all | was gone: `names.mjs` finds no name twice within 600 m |
| 19 Ground beside the Salt Shed | -799,1461; -742,1554; -801,1443 | was gone: one paving. The white field is the floor of a building seen from inside |
| | -680,748 | no fault: terraces, planters and lawn of the new building on the river, drawn by hand |
| 24 Less than a metre between trunk and wall | nine places | was gone or as real street trees stand; the tree tool finds 9 trunks in houses on the whole map |
| 25 Trunks in steps or railings | four places | was gone |
| 26, 91 Tree before 1648 W Division | -1614,1780 | mended: it stands 5 m farther out |
| 27 Single tree faults | two places | was gone |
| 28 Tree pits on alleys | two places | mended by rule |
| 29 Plants on the wall of the trail | -3040,681; -2583,656 | left: fine in summer, brown tufts in winter as real ones |
| 33 Wedge of ground over the walk | -2480,-1050 | was gone |
| 35 Flakes at Fullerton | -2590,-544 | the walk was clean; mended: scraps of ballast and grass in the bank behind it |
| 36 Triangles in banks | -3150,-994 | mended: one green slope |
| | -1469,430 | left: seen from the roof of the bridge only |
| 37 Short column under the station stair | -3115,388 | mended |
| 42 Columns in the alley lane | -227,323; -221,395 | not touched: fix-west mends it as a rule for the whole map. In my pictures the columns stand over the alley with a lane free between the rows |
| 45 Balcony rails and distance | both | was gone at up to 40 m; not tried farther away |
| 46 Fences across windows | three places | was gone |
| 49 Gravel over ballast | -676,2218 | left: seen only from the track bed, where nobody gets |
| 52 Columns and posts in a path | both | no fault: posts of canopies at the edge of the walk |
| 88 Firs in the ramp wall | -2873,-605 | was gone, summer too |
| 90 Site fences on Western | both | left on purpose: they are the edge of the map |
| 91 Trees before signs and in alley mouths | the five others | was gone: they stand beside the mouths |
| 93 Triangle in the canal wall | -117,2229 | was gone |
| 94 Tree and slab at the sheet pile wall | -1429,-120 | was gone |
| | -1390,-66 | left: a corner of a paving slab shows over the wall, from the water only |
| 95 Black slab at the curb | -1367,1011 | mended: the sign of the car showroom stood in the parking lane, now narrower and on the sidewalk |
| | -1599,1961; -1556,2205 | was gone |
| 96 Fences before gates | all | was gone |
| 97 Two sets of stripes | -1343,1857; -2464,2286 | mended by rule |
| 98 Ground rises toward the deck on Division | -652,1821 | no fault: the ramp of the bridge |
| 99 Courts without a walk | -497,-35; -2147,1283 | mended here by hand. The rule stays: a court across the edge of a block of the map is seen by neither half (eleven more in other parts) |
| 179, 378 Pier of The 606 on the walk | -1889,642 | mended: it stands at the curb, 1.8 m free |
| 187 Department store on Jones Street | -3026,-975 | looked at from both ends: two rows of windows along the hall, windows and a red band on the store; no fault |
| 190 The Home Depot | -697,941 | mended: the wall on North Avenue after a picture of 2023; the other sides had panels and doors by now |
| 191 Bank hall on Milwaukee | -1384,1796 | mended after a picture of 2019 |
| 192 Pub of the Salt Shed | -711,1449 | mended: one pub in place of three made-up shops; its openings are a guess |
| 234 Boxes with hardly an opening | -1408,1940 | mended after a picture of 2019 (the firehouse) |
| | -1350,1831; -1351,1799 | no fault: the side of the Polish National Alliance, nearly closed in a picture of 2016 too |
| | -916,65; -1109,-189 | right after photos of 2022 and 2023, as the last round says |
| 235 Shops are empty | -1313,1883; -1295,1898; -1015,2139; -1174,2003 | mended by rule (wares) |
| | -1240,1830; -1422,2160; -1421,2262 | was gone |
| 238 Plain buildings | fifteen in Bucktown | was gone: all have a look |
| 257 Base of 1920 N Milwaukee | -3096,317 | mended: dark grey plates after a picture of 2018; the base had shops already |
| 262 Turret of 1850 N Milwaukee | -2893,544 | mended: a quarter smaller, pointed, on a corbel over the corner door. No picture |
| 263 1515 W Webster | -1361,-137 | mended after pictures of 2023: straight white bands, glass with bars |
| 264 The same house in a row | fourteen places | was gone; -1334,1732 and -1212,2156 are real rows |
| 265 Ground over the lowest windows | -1982,-575; -1117,-371 | was gone |
| 266 Blank ground floors | all | was gone; -1145,-145 is Webster Place, brown brick in the pictures of 2023 |
| 267 1101 N Western | -3051,2095 | was gone |
| 268 Odd single fronts | -1147,1464 | mended: the panes lay behind the red wall |
| | -1139,1795 | mended: the door lay behind the stone of the arch |
| | -983,2167; -1058,1799; -1304,1936 | was gone or right after a photo |
| 270 House on Potomac without a door | both | was gone: a new house stands on that lot |
| 271 1155 W Armitage | -665,208; -636,275 | mended: a portal on each street; where they are is a guess |
| 38 Railroad wall at the end of the bridge | -1476,348 | not seen from the street, left |
| 40 Teeth of the bank at the alley | -1873,1495 | mended on both sides of the tracks: a smooth wall, a level alley |
| 101, 168 Trunks in a fence line | both | was gone |
| 104 Banks higher than the fence | -2621,-418; -2367,-230 | no fault: the expressway lies on a bank |
| 114 Odd fences | five places | was gone |
| 117 Paths end at a wall | -218,221 | no fault: the way under the L |
| 118 Play surfaces, crossings | -3109,351; -821,1434; -903,2238 | mended by rule |
| 121 Two pavings meet | both | left: a drive meets a square; no picture says how it is |
| 124 Steps on Greenview | -1269,1328 | was gone: they end on the lawn |
| 126 Hump under the L | -2420,1003 | left: hardly to be seen |
| 145 Porch roof touches the neighbour | -1684,2268 | was gone |
| 152 Front that steps back | -2137,39 | left: a rule of the roofs, nothing striking from the street |
| 155 Low store with a blank upper half | -2897,-1233 | was gone |
| 162 Large Christmas trees | three places | was gone |
| 163 Porch roof at the second floor | -2580,-77 | was gone |
| 164 Side walls without a window | -2882,342 | mended: two rows of windows, a guess |
| 164, 374 Upper floor blank | -2697,22 | mended: the page gave no storeys; two and a gable now, as its text says |
| 165 Backs seen from The 606 | twelve places | was gone by the rules for backs |
| 167, 169, 195 | five places | was gone, or passable as surveyed |
| 218 Halsted 2030 to 2038 | 94.2,97.4; 91.3,74.8 | mended after pictures of 2023: the floors stand back behind terraces |
| | 2343 N Clark | left: not in these parts, no picture asked for |
| 274 Car park at night | -2972,1420 | left: open decks with lamps are brighter than flats |
| 275 World Market at night | -224,945 | goods in the glass at its doors; the two street sides are dark |
| 284 Spike on Shakespeare | -2588,-77 | was gone |
| 285 The same gabled house three times | -2214,670 | no fault: 1937 to 1941 W Bloomingdale are one row in a picture of 2016, one of them black |
| 286 Narrow houses with one column of windows | three houses | left: they look like such houses, the index has no picture of them |
| 287 1728 W Potomac without a door on Hermitage | -1761,1657 | mended: a door in the middle, a guess |
| 288 Nine houses behind trunks | 2306, 2310, 2318 W Bloomingdale, 1738 N Winchester, 1628 W Julian, 1352 N Paulina | looked at: whole fronts, nothing wrong. 1766 N Wilmot, 1300 N Wood and 1314 N Wicker Park were not found by their number |
| 348 New blocks on Western | 1509 | brown brick after a picture of 2018 |
| | 1667, 1741 | drawn again after pictures of 2023 |
| | 2351 W North | charcoal after a picture of 2023 |
| | 1325, 1335, 1355, 1523, 1628 N Damen | no picture since they were built, stay a guess |
| 349 De Diego, St. Aloysius, 1360 N Ashland | | no picture in the index of the walls in question, stay a guess |
| 350 Club Lucky | -1962,824.8 | mended after a picture of 2019: the sign hangs out at the corner. JCYS nursery: its 360-degree pictures have no exact turn, stays a guess |
| 351, 368, 370 | | no picture, stay a guess |
| 376 Laundry at Western station | -3080,460 | no fault: its shop front looks at the sidewalk of Milwaukee Avenue, the chain link stands beside it |

## Weak

- Guesses are named as such in the pages and in the comments.
- Where two crosswalks and a bicycle crossing meet in one point (Milwaukee and Division) a few short bars remain.
- Looked at in summer (trees, trail) and at sunset in snow (eight of the new fronts). Not looked at: a phone, the browser suites.

## Checks

On the merge with the common branch of 06:07: `tsc` clean, `fronts` 9/9, `book` 10/10, `near` 8/8; twelve of the changed places looked at again with both tile scripts run on its tiles. Before it, on the merge of 05:38: `papers` 33/33, `parts` 43/43, `free` 12/12. `houses` 3/4 (14 minutes alone, on the state of 06:00): `hung.ts` does not know 1155 W Armitage and 1927 N Oakley yet, and seventeen places of other parts; `HUNG=1` writes them. Steps and porches are clean.
Cost on twelve views against the common branch: between 1 % less and 0.24 % more triangles.

