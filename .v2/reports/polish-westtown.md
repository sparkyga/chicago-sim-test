# West Town, Ukrainian Village and Goose Island in the polish round

Unfinished: paused at 05:35 UTC. All streets of the three parts were looked at once (1,716 views, bare trees, state of 04:58), by helpers. The table below is what is left of it.

## Done

- **71 halls, stores, storehouses and showrooms drawn whole**, bay by bay: `src/landmarks/hoods/halls.ts` (the parts), `halls-elston.ts` (27), `halls-island.ts` (17), `halls-stores.ts` (27: 8 around Division and Ashland, 19 on Goose Island, Clybourn and Fullerton), outlines in `halls.data.ts`. Each has a page. The wall at (-840,1379) that said the same name five times is six lots now, with one name.
- **9 rows of town houses** on Wayne, Lakewood, Montana and Greenview with doors on steps, bays, garages, front walks: `halls-rows.ts`.
- **239 pages for large flats and corner stores** ("Large houses after the records" in `book/westtown.ts`, `ukrainian.ts`, `gooseisland.ts`): year and walls of the county, floors reckoned from the measured height, shops after the licences. Style by decade. **Not yet looked at in the game.** Where the county has no year, the page says "a guess by its neighbors".

What they rest on: outline, height and roof from the survey and the county's photos from the air of 2025, year from the records, names from the licences of December 2026. No photo of a front was found that may be used; the street camera did not pass them. So bays, colours and doors are ours, like works of that year and use. Two follow what an earlier page said after a photo: 1350 and 1421 N Elston. 1237 W Division (2024) had 6 m on the map; reports speak of two floors with 36 feet clear, the shadow in the photo from the air is shorter than that would give, so its 22 m are reckoned and its walls are invented.

## Checks

- `tsc` clean. `fronts` 9/9 after the first 44 halls only. `book` 7/8 at the last run: two pages had floors too low (2427 N Clybourn, 2024 N Racine). Both were changed after that run and `book` has not run since.
- `houses`: started, gave no result, so not known. `free`, `visit`, triangles and draw calls: not run. Snow, dusk and summer not looked at.

## Next

0. After the merge run the mended `plain.py` (7b411639): it counted houses as plain whose page is written in a list or loop. Some of the 239 pages may be second pages for such a house, then the first counts and ours goes out. Give the pages of large buildings since about 1950 a `type` (end of `hoods.md`).
1. Merge, `book fronts houses`, then `free` (steps of the town houses, new solid walls), `tests/tools/cost.mjs`.
2. Look at the 239 pages: `$OUT/q2.json` was 80 views on Division, Ashland, Milwaukee, Augusta, Paulina, Bosworth (every fourth view of `walkall.py` with `STREETS`).
3. Sheets of the halls were seen from one side each. Not seen: 1545 W North from Bosworth, 1625 W Medill, 1030 W Division from Cherry, 1111 N Hooker, 1060 W Division from the south, the store signs after they were made larger.
4. The table.

## Large buildings still plain

Everything here is without a page or a front made for it, or its page gives a box.

| x,z | what |
|---|---|
| -1327,1065 and -1355,954 | the two showrooms on North Avenue: sides on Bosworth are flat grey, a window stands askew, a board overlaps a window (3) |
| -1251,310 | loft of four floors, 1903 N Mendell, 1922 |
| -268,1869 | 1011 W Division, 1956: name of a grocer twice on a factory; the shrimp house at its corner is made by hand |
| -1190,-115 | Webster Place: bare upper wall, no way in under the marquee, long back on Shakespeare |
| -841,108 and -810,280 | Clybourn Center and Clybourn Commons: 100 m of one bay, no names; Commons is a striped box on Magnolia |
| -697,941 | The Home Depot, only its entrance is made |
| -587,2112 | car park, 1104 N Elston |
| -1384,1796 | tall bank hall on Milwaukee, bare over empty shop panels |
| -1194,560 | 1761 N Elston, 1889: good by rule, wants one name |
| -711,1449 | pub of the Salt Shed, a box without an opening |
| -807,-619; -1029,-607; 100,2177; -2692,2049 | 1222 and 1340 W Fullerton, a block at Halsted, a home at Thomas and Leavitt |
| -1361,-137 | 1515 W Webster: blue bands without frames, slabs that end in long points |

## Faults still open

From the helpers' tables, 3 is worst. x,z is the eye, not the house. M: one building. What the halls, rows and pages above replaced is left out, so some of the M lines may be gone since the pages came.

| x,z | what | |
|---|---|---|
| M -1233,1849 Division N | academy's corner: large bare tan wall, tiny sign (Montessori hall) | 3 |
| M -1423,2143 Cortez S; -1449,2198 Ashland E | The Ace: few windows on the side, ground floor of blank panels | 3 |
| M -1408,1940 Haddon S | long dull red box, hardly a window | 3 |
| M -1350,1831 and -1351,1799 Bosworth E | tan box, no door | 3 |
| M -916,65 Lakewood W | white cube at the corner of Clybourn, no opening (2111 N Clybourn) | 3 |
| M -1316,-454 Greenview E | the same green gable house four times | 3 |
| M -1982,-575 | side wall of the grill: ground covers the windows | 3 |
| M -1109,-189 Webster S | long tan block, one window | 3 |
| M -1971,2054 and -1945,2079 | 1835 W Thomas: blank white shop panels | 3 |
| M -3051,2095 Thomas N | 1101 N Western: small white squares under the windows, a patch on the wall | 3 |
| M -1334,1732 Bosworth W | three equal houses with balconies in a row | 2 |
| M -1264,1528 Greenview E; -1146,1530 Cleaver W; -1350,1385 Bosworth W; -1367,914 Bosworth W; -1212,2156 Cortez N | the same house twice or three times | 2 |
| M -2545,2066 Thomas S; -2146,2185 and -2168,2017 Winchester; -1640,2174 and -1662,1938 Paulina; -1860,2170 Wood; -2935,2296 Augusta | the same | 2 |
| M -1313,1883; -1295,1898; -1015,2139; -1174,2003 Milwaukee S; -1240,1830 Greenview W; -1236,1651 and -1348,1232; -1073,1446; -1157,2035; -1422,2160; -1421,2262 | empty shops: blank panels, no names | 2 |
| M -1058,1799 Noble E | front mixed of blue and red brick with a stepped edge | 2 |
| M -1147,1464 Cleaver W | lintels without windows | 2 |
| M -1139,1795 Cleaver W | stone arch without a door | 2 |
| M -983,2167 Milwaukee S | black box, red door | 2 |
| M -1304,1936 Haddon W | blue outlines around the upper floors | 2 |
| M -767,742 Concord S | Ally: blank blue bands down to the walk, no door | 2 |
| M -1169,1649 and -1169,1640 Potomac | no door, a hole in the foot of the wall | 2 |
| M -1086,-63 Clybourn N; -1145,-145 Clybourn S; -1163,-200 Janssen E; -1110,-90; -1101,-62; -1085,-131 | blank ground floors around Clybourn and Southport | 2 |
| M -665,208 Armitage S; -636,275 Maud N | 1155 W Armitage, no way in (page is in `lincolnwest.ts`) | 2 |
| M -1117,-371 Belden N | lowest windows sit on the ground, door half sunk | 2 |
| M -1097,-596 | bank at Southport: blank panels | 2 |
| M -692,-538 Racine W | Theatre School: windows scattered, blank panels | 2 |
| M -3075,2170; -3056,2269; -2249,2052; -2038,2056; -2140,2058; -2134,2260; -2133,2278 | corners in Ukrainian Village with bare ground floors | 2 |
| M -1318,1027 to -1352,1028 North S | Audi: no door, no cars in the window | 2 |

For the owners of the rules, not sent yet:

| x,z | what | owner | |
|---|---|---|---|
| -531,1907 | path comes through the bank in loose triangles | walks | 3 |
| -441,1500 and -439,1631 Cherry W | crosswalk cut into triangles | walks | 3 |
| -2467,2284; -2064,2276; -1961,2274 Augusta | pale slab on the crosswalk | walks | 3 |
| -117,2229 | brown triangle in the canal wall | viaducts | 3 |
| -1429,-120; -1390,-66 | tree through the sheet pile wall, slab out of the bank | trees, viaducts | 3 |
| -799,1461 and -742,1554 | glaring white ground beside the Salt Shed, cut at a corner | walks | 3 |
| -1367,1011 | black slab at the curb on Bosworth | walks | 3 |
| -1599,1961 Haddon S; -1556,2205 Marshfield E | loose sheet at the curb, strip across the road | walks | 3 |
| -385,1922 to -232,2021; -50,1852 to -166,1669; -153,1814 to -85,1813 | closed fences before gates, docks and doors | fences | 2 |
| -1343,1857; -2464,2286 | two sets of crosswalk stripes over each other | walks | 2 |
| -903,-197; -1443,-205; -2918,1977; -1102,1653; -728,1519 | trunks against signs, a bench, a kiosk, in the mouths of alleys | trees | 2 |
| -652,1821 Division | ground rises toward the deck | viaducts | 2 |
| -801,1443; -680,748 | ground patched of sand, paving and grass with hard edges | walks | 2 |
| -1561,1494 and others | names made by rule come back too often: Corner Barber Shop, Split Ends Hair, The Warm Mug, Murdock's Tap | types-old | 2 |
| any long hall with several corners | the name of the works on every edge of the outline (`named` in `walls.ts`) | types-old | 2 |
