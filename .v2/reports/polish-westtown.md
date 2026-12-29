# West Town, Ukrainian Village and Goose Island in the polish round

Picture: `polish-westtown.jpg`, twelve places before and after.

## Done

| | how many | rests on |
|---|---|---|
| Halls, stores, storehouses, showrooms drawn whole, bay by bay (`src/landmarks/hoods/halls.ts` the parts, `halls-elston.ts`, `halls-island.ts`, `halls-stores.ts`, outlines in `halls.data.ts`) | 81 | outline, height, roof: survey and the county's photos from the air, 2025; year: records; names: licences of December 2026; no photo of a front |
| Rows of town houses on Wayne, Lakewood, Montana, Greenview with doors on steps, bays, garages, front walks (`halls-rows.ts`) | 9 | the same |
| Pages of large flats and corner stores ("Large houses after the records" in the three books) | 384 | year and walls of the county, floors by the measured height, shops by the licences; style by decade |
| Town houses of the Noble Square cooperative | 23 | roofs from the air, 2025; the brown brick is a guess |
| Single pages: two car parks, garages on Maud, homes at Thomas and Leavitt, 1011 W Division | 5 | the same |
| Showrooms on North Avenue: glass on Bosworth; The Ace: its windows on Cortez too | 3 | fronts as before, sides invented |

- The wall at (-840,1379) that carried one name five times is six lots now with one name, Elston Materials.
- 1237 W Division was missing: the map had 6 m, a warehouse of two floors stands there since 2024. Reports speak of 36 feet clear on each floor, the shadow in the photo from the air is shorter than that would give. Its 22 m are reckoned, its walls invented.
- 1350 and 1421 N Elston follow what an earlier page said after photographs.
- 1950 N Maud is a row of garages under trees; the survey took the trees for 12 m of house.

## Checks

`tsc` clean, `book` 8/8, `fronts` 9/9, `free` 12/12 before the merge of 07:02 and 11/12 after it (one spot in another part, [447, -326]), `parts` 43/43, `stoops` 5/5, `visit` 12/12. `houses` before the merge: two lines fail. Six stoops and porches in other parts, and 13 neighbors of the new halls that `hung.ts` has to learn (`HUNG=1`, once at the end). Eight views on Elston, Goose Island, Wayne, Division, Milwaukee and Clybourn with `cost.mjs`: 1,205 k triangles before and after. The tool counts up to 20 calls more in one view, because without a browser every group is counted by itself; in the game `bulk.ts` draws them in one.
All new places were looked at in winter at noon, from the street, most of them by helpers. Not looked at: dusk, snow, summer, a phone, the sidewalks.

1360 N Ashland and 1930 N Clybourn were drawn by two other parts at the same time; theirs stay, mine went out.

## Weak

- Bays, bricks and doors of everything marked "no photo" are those of a building of that year and use, not portraits.
- House and garage sides of the rows were told apart by which way a wall faces.
- Year "about 2005, a guess by its neighbors" stands on pages for which the county has none.
- 1160 N Halsted, seen on the way, is another part's: blank bays.

## Lines for LOG.md

- Elston Avenue, Goose Island and Clybourn: about 90 halls, stores and rows of town houses have fronts made up for their year and use. Names, outlines and heights are real.
- 1237 W Division: height and walls are guessed.
- About 390 large houses in West Town, Ukrainian Village and near Clybourn follow the county's records without a photo.

## Large buildings still plain

| x,z | what |
|---|---|
| -1190,-115 | Webster Place: bare upper wall, no way in under the marquee, long back on Shakespeare |
| -841,108 and -810,280 | Clybourn Center and Clybourn Commons: 100 m of one bay, no names |
| -697,941 | The Home Depot, only its entrance is made |
| -1384,1796 | tall bank hall on Milwaukee, bare over empty shop panels |
| -711,1449 | pub of the Salt Shed, a box without an opening |
| -1361,-137 | 1515 W Webster: blue bands without frames, slabs that end in long points |
| -1219,1807 | hall of the Montessori school, blank to Division Street; the one photo shows it like that |

## Faults still open

From the helpers' tables, 3 is worst. x,z is the eye, not the house. M: one building. What the halls, rows and pages above replaced is left out, so some of the M lines may be gone since the pages came.

| x,z | what | |
|---|---|---|
| M -1233,1849 Division N | academy's corner: large bare tan wall, tiny sign (Montessori hall) | 3 |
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
