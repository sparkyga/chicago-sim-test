import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [1356.8, 340.9, '40z-1413650-0--0-4-3e0-'], // -: barn with gambrel roof, lower gabled wing, tall silo, white fence
  [1368.2, 375.3, '10z-14--650-0--0-4-3e0-'], // -: low barn behind tall spruces, white crossed fence
  [1075.1, 362.9, '20738100421-050404-2y2-', { round: true }], // -: second arched door at the right, ornate window hoods, iron fence
  [163.8, 1097.7, '508--0--521-0--002-2x0-'], // -: long low corner building, large shop windows
  [271.2, 707.3, '205521--121-0--104-360-'], // -: open arched loggias at the right corner, stone bands, slit windows
  [291.8, 704.5, '20141002030-050104-368-'], // -: stone framed entrance, blind panels in ground floor, stone bands
  [1158.1, 360.6, '30d46100021-0800-4-2y2-'], // -: top floor of dark brick set back, small balconies
  [1158.4, 368.2, '20a36001021-020104-2y0-', { round: true }], // -: pale stone bands on dark brick, roof terrace parapet, chimney
  [1324.4, 149.5, '204-13-3550-0--004-3e0-'], // -: low park house, wide mossy roof, chimney, lawn around
  [216.5, 700.6, '206-770011200--c04-362-'], // 1730 N Burling: red brick arches and frieze, pale stone base, corner block
  [1320.8, 659.9, '209-2112500-0--004-3e0-'], // 1740 N Clark: pale panels between the wide windows, tall tower behind
  [1305.5, 565.6, '201353-00120020004-3e2-', { round: true }], // 1800 N Clark: one wide window on top floor, porches on the right side
  [713.6, 215.6, '5043-001370-05-0021360-', { round: true }], // 1952-1954 N Cleveland: small brick frieze, vertical brick strips, dark ground floor windows
  [891.6, 687.3, '10k271026---0--4-4-0q0-'], // 1731 N Fern Court: red brick ground floor under cream boards
  [894.8, 679.5, '10u22200650-0--0-4-0q20'], // 1735 N Fern Court: tan brick ground floor with one wide window, flower boxes
  [893, 670.8, '10r22200650-0--0-4-0q00'], // 1737 N Fern Court: ground floor of orange brick, iron window box, wide dark window
  [891.9, 663.3, '20541300000-080804-0qa-'], // 1739 N Fern Court: brownstone ground floor, arched wooden door, garage at left
  [890.5, 647.5, '20032700300-020004-0q2-'], // 1745 N Fern Court: grey door frame, side wall of tan common brick
  [88, 968.2, '5013-101500-0--002-2x0-', { roof: 0xdcdad3, round: true }], // 1600 N Halsted: long block with pale grey piers between six bays
  [167.4, 921, '5064-011021-0--002-2x0-'], // 1625 N Halsted: taller than neighbors, red brick side wall, slim brick pilasters
  [165.3, 389.9, '10o12203650-0--0-4-2x01'], // 1915 N Halsted: cottage covered with ivy, wooden fence in front
  [107.8, 358.2, '200310000120080104-2x2-', { roof: 0xdcdad3 }], // 1924 N Halsted: bright red door with transom, pale stone bands
  [102.7, 336.9, '20137002021-080004-2x1-', { roof: 0xc3c0b8 }], // 1930 N Halsted: iron balconies with french doors on the left, zigzag brick frieze
  [102.8, 314.7, '10j26410650-0804-4-3720'], // 1938 N Halsted: tan brick lower floor, red door, arched lower windows
  [103.1, 306.1, '20025010050-080404-2x21'], // 1942 N Halsted: blue door, cream carved boards in the gable
  [105.7, 300.3, '209314000---12000c-374-', { roof: 0xdcdad3 }], // 1944 N Halsted: two blue doors in white surround, white bay
  [101.6, 329.9, '200230-0-50-080004-2x21', { gable: [9, 12.6, 1] }], // 1934 N Halsted St: front thickly covered with ivy, ornate gable boards, double wooden door
  [103.7, 288, '5043-0-001200--002-372-'], // 1948 N Halsted St: unfinished, taller left part, large open brick frames on the right
  [445.7, 177.9, '206371-00---0--404-360-', { round: true }], // 2001-2003 N Howe: corner block, iron fence
  [1390.6, 1824, '30d35000021-0804-4-3g2-'], // 1160 N LaSalle Drive: pale old stone front between brown neighbors, dark tall door
  [1389.4, 1811.1, '4064-010030-05-002-3g0-', { round: true }], // 1162-1168 N LaSalle Drive: long plain block, pale stone ornaments over windows
  [1385, 1769.8, '506--0--500-0--002c3g0-'], // 1200 N LaSalle Drive: blue patterned panels and blue awnings along low front
  [1385.1, 1726.9, '20b51454500-020004-3g0-'], // 1216 N LaSalle Drive: large glass block like grid windows stacked at right, blank left half
  [1378.3, 1709.9, '40941505500-0--004-3g0-'], // 1220 N LaSalle Drive: black steel balconies stacked in recesses, parking below
  [1386.9, 1604.3, '208370000120086404-3g0-', { roof: 0x3d3a3a }], // 1256 N LaSalle Drive: dark canopy over the entrance, iron fence
  [1379.2, 1542.2, '20b334002---120404-3g0-'], // 1310 N LaSalle Drive: white front with slim arched windows, straight stairs
  [1380.8, 1510.5, '204323--500-0--004-3g0-'], // 1320 N LaSalle Drive: tall window strips with bright blue panels, recessed dark balconies
  [1377.9, 1359.2, '2014200001200--104-3g2-', { round: true }], // 1400 N LaSalle Drive: corner house with heavy dark cornice, stone bands
  [1376.2, 1336.2, '201-60002620120405-3g0-', { high: 11.8 }], // 1406 N LaSalle Drive: pale stone lower front, wide arched window, dark dormer
  [1378.8, 1326.1, '20a-25---62-0--004-3g0-'], // 1410 N LaSalle Drive: dark steep roof with pointed dormer on the left
  [1375.4, 1314.6, '30g-5110050-1820-4-3g0-'], // 1414 N LaSalle Drive: steep dark roof with shingled gable, finial, triple window in gable
  [1369, 1285.7, '30c42211000-0--0-4-3g0-'], // 1422 N LaSalle Drive: pale apartment block with small iron balconies
  [1380.6, 1178.6, '40061700012012-804-3gc-', { round: true }], // 1500 N LaSalle Drive: curved bays, rounded corner, pale stone ground floor
  [1371.9, 1114, '20535000050-180404-3g0-'], // 1524-1526 N LaSalle Drive: pointed gable at left, round stone arch over door
  [1370.1, 1105.3, '205360000120180404-3g0-'], // 1528 N LaSalle Drive: round stone arch over the door
  [1324.8, 1052.1, '40035700530-081504-3g0-', { round: true }], // 1542-1550 N LaSalle Drive: long block, striped brick ground floor, stone canopy on brackets
  [1370.4, 1029, '20035700530-051504-3g0-'], // 1552-1554 N LaSalle Drive: striped brick ground floor, stone canopy on brackets
  [1369, 1016.9, '5003-005530-0--002-3g0-'], // 1556 N LaSalle Drive: very wide grid window on second floor, three small windows above
  [1364.2, 910, '201-73---62-0--404-3g0-'], // 1620 N LaSalle Drive: large brick gable with arched window, dark roof, small dormer
  [1370.5, 895.2, '30e-7010062008-4-4-3g2-'], // 1624 N LaSalle Drive: iron balcony before tall door above garage, pale dormers
  [1367.7, 888.9, '30e-7010062002-4-4-3g2-'], // 1626 N LaSalle Drive: iron balcony over the entrance, pale dormer
  [576.7, 1375.4, '2002c0------020404-1u0-'], // 1441 N Larrabee: black iron stairs, pale block base, iron fence
  [576.4, 1369.2, '2002a0---50-021404-1u00'], // 1443 N Larrabee: black iron stairs, pale base, red door
  [576.2, 1361.5, '2002c410021-020c04-1u2-'], // 1445 N Larrabee: pale stone base, black steel stairs, iron fence
  [576.3, 1353.9, '2002c411021-020c04-1u1-'], // 1449 N Larrabee: pale stone base, black steel stairs, iron fence
  [575.8, 1346.4, '2002a410050-021c04-1u20'], // 1451 N Larrabee: pale stone base, black steel stairs, iron fence
  [575.5, 1331.2, '2002b410050-021c04-1u20'], // 1455 N Larrabee: red door, pale stone base, black steel stairs
  [575.1, 1315.9, '200290---50-020404-1u00'], // 1461 N Larrabee: black iron stairs, pale block base, iron fence
  [575.7, 1307, '2002c410021-120c04-1u0-'], // 1463 N Larrabee: pale stone base, straight black steel stairs, iron fence
  [575, 1300.8, '2002a011050-021404-1u00'], // 1465 N Larrabee: black iron stairs, pale block base, iron fence
  [574.9, 1285.2, '2002c4--0---020c04-1u0-'], // 1471 N Larrabee: pale stone base, straight black steel stairs, iron fence
  [574.5, 1270.2, '2002c4--0---021c04-1u0-'], // 1475 N Larrabee: pale stone base, black steel stairs, iron fence
  [574.6, 1253.8, '2002c0------021404-1u0-'], // 1481 N Larrabee: black iron stairs, pale block base, iron fence
  [574.2, 1247.3, '2002c0110---021405-1u0-', { high: 9.9 }], // 1483 N Larrabee: black iron stairs, pale block base, iron fence
  [574.1, 1232, '2002c410021-080c04-1u2-'], // 1487 N Larrabee: pale stone base, straight black steel stairs, side garden
  [557.4, 782.6, '200320100---0--004-1u0-'], // 1703 N Larrabee: round arched windows on the ground floor, iron fence
  [518.4, 711.5, '205-1105000-0--004-360-', { round: true }], // 1720-1728 N Larrabee: projecting block at left with garage door below
  [512.7, 625.1, '20621105500-0--004-360-', { round: true }], // 1740-1802 N Larrabee: long low block, brick garden wall with wooden doors
  [566.8, 573, '60n-1415500-0201-4-360-'], // 1801-1817 N Larrabee: row house, strip windows high under the roof, plain band below
  [555.9, 517.7, '20422315500-0--104-360-'], // 1823 N Larrabee: beige band under high ribbon windows, tall clipped hedge
  [559.7, 448.9, '405611-5500-0--004-360-', { round: true }], // 1845 N Larrabee: long apartment slab, pale balconies in the middle
  [505.4, 452.6, '204213--550-0--004-360-', { round: true }], // 1846 N Larrabee: broad brick chimney with two flues, brick wall, red metal doors
  [561.4, 307.2, '204-2315500-0--104-360-'], // 1931-1937 N Larrabee: beige band under high ribbon windows, clipped conifers
  [547.9, 218.7, '201213---00-020004-360-'], // 1953 N Larrabee: blank modern brick cube behind brick wall with iron gate
  [542.7, 112.5, '20022300500-0--004-1u0-', { roof: 0x77726a, round: true }], // 2035 N Larrabee: nearly blank brick wall, tall glass slot, wooden balconies beside
  [557.3, 497.4, '20149001021-020105-361-', { high: 17.8 }], // 1831 N Larrabee Apt 1: stone bands, top set back, arched window beside the door
  [1200.5, 476.7, '200-37--0620080004-2y0-', { high: 12.4 }], // 1832 N Lincoln: greenish metal dormer in the roof, brick garden wall
  [1071, 344.2, '20737100530-1--d04-2y0-'], // 1916 N Lincoln: striped brick ground floor, grey stone base
  [1097.2, 317, '200-60000620120004-380-'], // 1917 N Lincoln: round arch at entrance, pointed brick gable over bay, grey slate
  [1037.3, 318.5, '208290101120180404-2y0-', { high: 9.8 }], // 1928 N Lincoln: heavy black cornice following the bay, black stairs
  [1033, 314, '30e2900011201204-4-2y0-'], // 1930 N Lincoln: very deep dark cornice, row of like houses, black stairs
  [1028.1, 309.1, '208290001120182404-2y0-', { high: 9.8 }], // 1932 N Lincoln: white columned porch, black cornice, black stairs
  [1063.1, 280, '200360100120180404-2y0-'], // 1933 N Lincoln: white railing round roof terrace, tall chimney
  [1056.5, 275.5, '201-70100620122405-2y0-', { high: 12.5 }], // 1935 N Lincoln: white lacework porch with small roof, grey patterned roof
  [1022.9, 304.2, '30e2900011201824-4-2y0-', { high: 9.8 }], // 1936 N Lincoln: white columns at the door, very deep dark cornice
  [1007, 304.4, '5067-011540-05-002-2y0-', { floors: 6 }], // 1938-1940 N Lincoln: top floor of ornate pale lattice, two curved parapets
  [1046.2, 259.6, '4016-01101200--802-2y8-'], // 1939 N Lincoln: stone ground floor, small windows between pairs, stone corner blocks
  [1003.7, 291.8, '60m-8100500-1804-4-2w0-'], // 1942 N Lincoln: red door, plain terracotta coloured front
  [997.8, 288.3, '60y27300500-1804-4-2y0-'], // 1944 N Lincoln: red door under heavy lintel, brick garden wall
  [1027.5, 252.8, '20t234104120121004-2y0-'], // 1947 N Lincoln: ornate white window caps, white canopy on brackets
  [993.5, 281.6, '30c3420006201804-4-2w0-'], // 1948 N Lincoln: dark shingled top floor beside bay, entrance at garden level
  [1022.4, 247.7, '200273001---020404-2y2-'], // 1949 N Lincoln: ivy trunk on the left edge, high brick garden wall
  [1014.5, 242.4, '2083101041200-5004-2y2-'], // 1951-1953 N Lincoln: open porches of brick and posts at right, worn cream paint
  [982.2, 269.1, '20b2c4005120180404-2y0-'], // 1952 N Lincoln: heavy black cornice, green door, brick garden wall
  [1004.3, 225.1, '20b31505500-0--004-2y0-', { high: 8.9, round: true }], // 1955-1961 N Lincoln: black iron balconies in three columns, dark roof edge
  [1154.7, 338.1, '30c-2202062015-0-4-2y0-', { round: true }], // 1901 N Lincoln Park West: arched open loggias on third floor above both bays
  [659.9, 744.6, '10s27410650-0824-4-3600'], // 1713 N Mohawk: wide white box bay with three windows, white stairs
  [615.4, 738.4, '200220-0150-0--004-3621'], // 1714 N Mohawk: steep tall gable, pale arched window caps
  [659.6, 679.6, '10y29410650-0200-4-3620'], // 1735 N Mohawk: red brown wooden stairs, taller brick neighbor on the right
  [661.1, 672.5, '30c3820001200200-4-362-'], // 1737 N Mohawk: top floor set back, stone stairs, iron fence
  [611.2, 665.7, '204373---00-0--404-360-'], // 1738 N Mohawk: set back behind a driveway
  [610.8, 658, '30c3320001201800-4-364-'], // 1740 N Mohawk: bare pale side wall, black cornice, wide ground floor window
  [659.2, 657.7, '20023010150-020004-3621'], // 1741 N Mohawk: arched pale caps over every window
  [661.5, 615.5, '20932412500-0--004-360-'], // 1755 N Mohawk: grey painted corner block, wooden fence
  [659.3, 607.9, '20932412500-0--004-360-'], // 1757 N Mohawk: grey painted block, wooden fence
  [613.7, 459.8, '200270225---0--c04-360-'], // 1840 N Mohawk: dark green window wall over a pale stone base
  [613.6, 454.2, '201260020---080004-361-'], // 1842 N Mohawk: stone pediment over the door, stone framed wide windows
  [609.2, 409.4, '203-20---00-0--004-360-', { high: 11.8 }], // 1858 N Mohawk: long plain building
  [655.5, 326.8, '30c272005---0--4-4-362-'], // 1919 N Mohawk: tall round arched ground floor windows, iron fence
  [653.9, 310.5, '200-9010070-120004-360-', { high: 11.9 }], // 1923 N Mohawk: small oval window, notched parapet, straight stone stairs
  [655.3, 299.9, '30c-220041200510-4-362-'], // 1927-1929 N Mohawk: curved caps over the windows, low top floor, clipped hedges
  [605.5, 296.4, '20032700312018-004-360-'], // 1928 N Mohawk: grey cornice with brackets, iron fence, white flowering bushes
  [604.4, 290, '30c3533051201204-4-364-'], // 1930 N Mohawk: dark brown metal bay on smooth stone, deep doorway
  [605.4, 281.9, '20939102562-085404-360-'], // 1932 N Mohawk: deep loggias on two floors, pale slate roof, stone stairs
  [610, 273.7, '20339000021-020404-362-'], // 1936 N Mohawk: narrow, stone frames round the windows, iron fence
  [648.7, 260.8, '200380010120020405-360-', { high: 15.7 }], // 1941 N Mohawk: one half of a double house, wide arched window below
  [600, 236.9, '200-7000500-1--404-364-'], // 1948 N Mohawk: black metal bay, high brick garden wall with plants
  [600.3, 217.3, '20021150150-08-004-3621', { round: true }], // 1954-1956 N Mohawk: brick cottage with brackets under the eaves, brick garden wall
  [658.5, 275, '200380000120180404-360-'], // 1935 N Mohawk St: heavy carved stone frame round the door, stone stair walls
  [649.9, 268, '20849001021-080404-361-'], // 1937 N Mohawk St 1: deep covered balconies at the right on upper floors
  [663, 689.1, '30c4500206200504-4-360-'], // 1733 N Mohawk St 1N: dark red brick strips between limestone, curved dormers in grey roof
  [1088.3, 1363.6, '20141000521-250804-1zc-', { round: true }], // 1400 N N Park: limestone ground floor and centre, black metal bay on the side
  [1184.9, 907.5, '404320015---0--004-2y0-', { round: true }], // 1625 N N Park: iron fence
  [360.2, 584.7, '60p324005---0--0-4-362-'], // 1829 N Orchard: unfinished front with grey sheathing and scaffold
  [354.6, 556.4, '200320510---0--004-360-', { high: 12.1 }], // 1837-1839 N Orchard
  [309.4, 531.9, '30c21252550-0800-4-3603'], // 1846 N Orchard: large window wall, arched light at the top of the gable
  [354.3, 528.1, '10o27411650-0200-4-3610'], // 1847 N Orchard: arched front door, wide triangle of the gable, lamps
  [308.1, 517.5, '20931102021-080005-360-', { high: 13 }], // 1850 N Orchard: trellis over the garage, small balcony on the top floor
  [355.1, 520.8, '20631102500-050004-360-'], // 1851 N Orchard: dark set back top floor, brick garden wall and gate
  [353.6, 506.5, '20126301550-080004-3611', { gable: [8.1, 11.5, 2] }], // 1855 N Orchard: large half-round window in the gable
  [353, 496, '20b37105500-021004-360-'], // 1857-1859 N Orchard: modern, grey side part and set back top, flat dark canopy
  [353.4, 483.5, '201320000---18-004-360-'], // 1861 N Orchard
  [302.2, 467.2, '20832042500-0--004-360-'], // 1868 N Orchard: modern, tall window column beside a blank wall
  [356.4, 432.4, '20031705500-0--004-360-'], // 1901 N Orchard: deep recess with angled pale walls, brick planter
  [305.7, 426.6, '2002a001421-080004-360-'], // 1902 N Orchard: red door, stone stairs, large brick chimney
  [302.1, 404.5, '60j324-5530-0--0-0-360-'], // 1910 N Orchard: unfinished shell, lower left half with terrace, taller right half
  [303.5, 352.2, '30c3620251200210-4-361-'], // 1924 N Orchard: tall glass strips between white piers, hedge over the garage
  [302.4, 337.2, '203350100120022804-36a-'], // 1930 N Orchard: limestone ground floor with arched windows
  [352.3, 325.3, '205220---------104-368-'], // 1935 N Orchard: curved stone band over the first floor
  [301, 318.6, '30c3c20011200804-5-362-', { high: 12.2 }], // 1938 N Orchard: set back top floor with chimney, flower boxes, brown garage door
  [351.6, 297.3, '206221------0--004-360-'], // 1943-1945 N Orchard: long brick garden wall
  [351.2, 318.8, '30c3c201521-0200-5-360-', { high: 14.5 }], // 1939 N Orchard St: smooth pale front with flat pilasters, iron fence
  [1051.5, 1768.9, '204320110---0--904-1z0-', { round: true }], // 1201-1209 N Orleans: pale stone bands at the base, iron fence
  [784.6, 945.9, '400327---50-0--004-360-', { round: true }], // 1602-1612 N Saint Michaels Court: long block, terraces cut into grey roofs, small brick gable
  [933.8, 1677.7, '20121005050-020104-2x0-', { high: 7.6 }], // 1240 N Sedgwick: wide flat overhanging roof, pale upper band, tall glazed entrance
  [908, 880.2, '10r-2150650-0--0-4-1z2-', { high: 8.7 }], // 1634 N Sedgwick: round window in the gable, very tall windows
  [909.7, 572.3, '205-2411500-0--004-1z0-'], // 1806 N Sedgwick: white panels between the windows, iron fence
  [1255.7, 1599.8, '200310002120050004-380-', { high: 12.9 }], // 1256-1260 N Wells: rows of arched windows with stone keystones, long front
  [1310.8, 1525.9, '501--302562-08-002-2y1-'], // 1317 N Wells: red garage door, brown metal roof edge
  [1308.1, 1446.5, '30d4-410012012-1-28384-', { high: 14.8 }], // 1343 N Wells: white bay, striped awning
  [1305.8, 1423.8, '30d4-330012012-0-2-384-', { high: 15.9 }], // 1349 N Wells: dark metal bay with a high crown, fire escape at right
  [1302.2, 1327.1, '5004-010012012-0022384-'], // 1411 N Wells: ornate cornice that follows the bay
  [1302.1, 1262, '5064-010012012-002h384-', { high: 15 }], // 1433 N Wells: cream bay under a bracketed cornice
  [1258.8, 1264.7, '202327-1500-0--104-2w0-', { high: 11.8 }], // 1440 N Wells: low iron fence, horizontal bands in the brick
  [1258.5, 1243.3, '202-2051500-0--105-2y0-', { high: 11.8 }], // 1440 N Wells: pale stripes in the brick, driveway passage at left
  [1297.6, 804.3, '5043-312512015-00262y4-', { high: 10.7, round: true }], // 1657 N Wells: rounded corner
  [1241.7, 721.2, '5013-000512012-00222y4-'], // 1715 N Wells: cream metal bays, black fire escape between them, black shop front
  [1243.8, 687, '200-55003620180004-2y0-', { high: 11.4 }], // 1730 N Wells: steep slate gable over the bay, flower boxes
  [1233.3, 597.1, '40032010000-0--004-380-', { high: 11.5, round: true }], // 1754-1760 N Wells: long row of tall windows, small gable at the right end, iron fence
  [1280.5, 587.4, '200370100120080504-2y0-', { high: 12.5 }], // 1763-1765 N Wells: stone bands across the front, dark cornice
  [1227.2, 537.1, '20011705530-020004-2y1-'], // 1810-1812 N Wells: white roller door in the middle
  [1277.1, 539, '2042c4104120120404-2y0-', { high: 9.6 }], // 1811 N Wells: raw wooden stairs, white ornate window caps, brick garden wall
  [1234.2, 519.4, '5083-000012005-002-2y0-', { high: 12.7 }], // 1816 N Wells: black fire escape in the middle, heavy black cornice
  [1223, 506, '5012-000012005-002-2y2-', { sells: 'hair' }], // 1820 N Wells: heavy black cornice, black shop front
  [1245.7, 1171.5, '60q--415500-0--0-222y0-'], // 1506 N Wells St: upper floor is a white framed glass house, terrace plants
  [1040.8, 203.6, '200-87000120180404-360-'], // 327 W Armitage: black cornice that follows the bay, stone stairs
  [746.6, 172, '200370100---05040c-1s0-'], // 454 W Armitage: black iron stairs from both sides to one landing
  [739.3, 170.8, '20037010012005050c-360-'], // 456 W Armitage: two red doors, iron landing, stone bands, black cornice
  [696.7, 212.7, '60k42452500-0--0-4-360-'], // 507 W Armitage: open garage below, small balcony, top floor set back
  [562.5, 174.7, '20027102500-0--404-360-', { roof: 0x77726a, round: true }], // 550 W Armitage: window walls between brick piers, grey wooden fence
  [538.6, 174.3, '20022102500-0--004-360-', { roof: 0x77726a, round: true }], // 558 W Armitage: window wall between brick side walls, grey wooden fence
  [510.2, 174.5, '20022152600-0--004-360-', { roof: 0x77726a, round: true }], // 600 W Armitage: large grey framed window wall, high wooden fence in front
  [468.9, 222.2, '201333105620182004-360-'], // 615 W Armitage: pointed turret roof over the bay, dormer, arched window below
  [459.1, 218.5, '205394105120121004-360-'], // 617-619 W Armitage: white painted ground floor, stairs with white rails
  [451.6, 219.4, '20539112550-020004-360-'], // 621 W Armitage: steel balcony across the front, metal roof with wide dormer
  [407, 218.4, '20035702500-050404-360-'], // 635-637 W Armitage: pale stone portal with pediment and arch
  [552.5, 210.4, '20542504500-0--004-360-'], // 555 W Armitage Ave 2W: columns of gridded windows, brick garden wall
  [1091.5, 898.8, '201270-001200--504-1z2-'], // 301 W Concord Place: corner house, pale stone sill bands, rough stone lintels
  [1085.3, 894, '10p271-0450-0--4-4-1z21'], // 303 W Concord Place: wooden upper floors over a dark ground floor, arched window in gable
  [1372.1, 747.1, '205423--500-0--004-3e0-', { round: true }], // 150 W Eugenie: long low block between two towers
  [1235.3, 777.9, '200310015---050004-2y0-'], // 206 W Eugenie: large arched opening at the ground
  [1318.8, 1568.7, '40022723500-0--004-2y0-'], // 160-170 W Goethe: nearly blank brick wall, small round window at right
  [1211.6, 1601.8, '20027010000-081404-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 215 W Goethe: white wooden bay, white chimneys, one hood over two doors
  [1205.3, 1602, '20027010000-021405-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 217 W Goethe: white wooden bay, white chimneys, one hood over two doors
  [1200.5, 1601.8, '20027010000-082404-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 219 W Goethe: white porch shared with the next house, white chimneys
  [1195.6, 1601.9, '20026010000-022404-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 221 W Goethe: white porch shared with the next house, white chimneys
  [1190.9, 1601.9, '200264--0120082004-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 223 W Goethe: wide white porch shared with the neighbor, iron railings
  [1185.7, 1602.3, '201250113120082404-2x1-', { high: 7.4, base: 1, frame: 'white' }], // 225 W Goethe: one small window beside a pair, white porch shared with twin
  [1180.1, 1602.5, '201290113120022405-2x1-', { high: 7.4, base: 1, frame: 'white' }], // 227 W Goethe: one small window beside a pair, white porch shared with twin
  [1174.6, 1602.6, '200264103120081404-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 229 W Goethe: white wooden bay with dark roof, bracketed hood shared with twin
  [1169, 1602.8, '200264103120021404-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 231 W Goethe: white wooden bay with dark roof, bracketed hood shared with twin
  [1163.8, 1602.9, '200294101120082404-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 233 W Goethe: wide arched window below, white porch shared with twin, climbing plants
  [1158.5, 1603, '200264100120082004-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 235 W Goethe: white porch shared with neighbor, wide arched ground floor window, iron railings
  [1150.3, 1603, '20026410000-082004-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 239 W Goethe: white porch, wide arched ground floor window, iron fence
  [1144.6, 1603.2, '200264101120022404-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 241 W Goethe: wide arched window below, white porch shared with twin
  [1139.4, 1603.3, '200284101120022404-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 243 W Goethe: white porch shared with twin, iron railings
  [1134.1, 1603.4, '200254103120021404-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 245 W Goethe: white wooden bay with dark roof, bracketed hood shared with twin
  [1128.6, 1603.5, '200264103120021404-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 247 W Goethe: white wooden bay, bracketed hood shared with twin, green door
  [1122.9, 1603.6, '200270113120082404-2x1-', { high: 7.4, base: 1, frame: 'white' }], // 249 W Goethe: white porch shared with twin, iron railings
  [1117.2, 1603.7, '200260113120022404-2x1-', { high: 7.4, base: 1, frame: 'white' }], // 251 W Goethe: one small window beside a pair, white porch shared with twin
  [1111.7, 1603.9, '200270100120082404-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 253 W Goethe: white porch shared with the neighbor, pair of windows beside door
  [1106.2, 1604, '200260100120082404-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 255 W Goethe: white porch shared with twin, green doors
  [1100.5, 1604.3, '2002701001200--404-2x2-', { high: 7.4, base: 1, frame: 'white' }], // 257 W Goethe: white chimney box on the roof, small tree in front
  [1095.2, 1604.4, '200294103120021405-2x0-', { high: 7.4, base: 1, frame: 'white' }], // 259 W Goethe: white wooden bay with dark roof, bracketed hood shared with twin
  [1235.2, 559.3, '20032410-50-0--004-2y0-', { round: true }], // 200 W Menomonee: long building, row of white dormers in mansard, brick garden wall
  [1457.6, 1335.4, '205-2413500-0--004-3g0-', { high: 5.9 }], // 118-134 W Schiller: blank wall with one tall white window strip, iron fence on wall
  [1043.9, 1392.4, '201310103---050804-1z0-'], // 321 W Schiller: pale stone base, stair windows between floors, small stone blocks in wall
  [1023.8, 1401.9, '20622010030-0--005-1z2-', { high: 8.8 }], // 327 W Schiller: brick garden wall, tall evergreen before the front, yellow siding on side
  [1122, 406.6, '204350104120080404-2y0-', { high: 11.4 }], // 301 W Wisconsin: long corner house, small dark oriel window in the middle
  [1115.4, 403.2, '200370-01620---404-2y0-', { high: 12.4 }], // 303 W Wisconsin: part of a uniform row, pale arched window caps
  [1109.3, 405.8, '200390-01620120404-2y0-', { high: 12.4 }], // 305 W Wisconsin: part of a uniform row, pale arched window caps, iron fence
  [1103, 406.6, '200320-01620---004-2y0-', { high: 12.2 }], // 307 W Wisconsin: part of a uniform row, pale arched window caps
  [1096.6, 406.1, '200320-01620---004-2y0-', { high: 13 }], // 309 W Wisconsin: part of a uniform row, pale arched window caps
]);
