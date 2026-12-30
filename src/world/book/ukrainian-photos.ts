import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-2276.9, 2253.5, '60p4-115500-02-0-221z0--00--3'], // -: corner block, shifted concrete frames around red brick panels
  [-1474.7, 2206.3, '2003201101220--000-1z0--00--2'], // 1012 N Ashland: small stone balls on the parapet, rows of patterned brick
  [-1480.5, 1995.1, '20422011300-0--110-1j0--00--2'], // 1114 N Ashland: pale stone diamonds in a band of patterned brick
  [-2279.1, 2285.4, '5043-010000218-00221z4--00-74'], // 958 N Damen: corner house, blue awning, blue door, stone caps with keystones
  [-2275.8, 2235.6, '20029012050228-004-1zl--00--1'], // 1008 N Damen: pointed brick gable, stone framed bay, black iron stairs
  [-2282.8, 2119.7, '40o322--500-0-50-0-1z0--00---'], // 1042 N Damen: deep concrete balconies with glass rails
  [-2276.6, 2097.5, '60p--5--5---02-1-2-1n0--00---'], // 1052 N Damen: concrete posts and heavy concrete band over the ground floor
  [-1772.6, 2193.2, '20432010021-182004-1z0--00--4'], // 1018 N Hermitage: curved iron balcony before a french window
  [-1774.7, 2178, '20432010050-18-004-1z0--00--3'], // 1024 N Hermitage: stepped brick gable with two small round windows
  [-1774.2, 2170.7, '20432008021-0--004-1z0--00--2'], // 1026 N Hermitage: iron balconies
  [-1774.7, 2155.2, '20a32412500-0--004-1z0--00--1'], // 1030 N Hermitage: whole front is a glass grid between dark brick walls
  [-1774.6, 2139.9, '20023010050-02000c-1z21a00--3', { gable: [9.4, 12.9, 2] }], // 1036 N Hermitage: ivy on the wall, white double doors, iron fence
  [-1772.4, 2132.6, '201320100122-20004-1z0--00--3'], // 1038 N Hermitage: curved pale hoods over door and windows of the ground floor
  [-1773.2, 2123.6, '200350104---02050c-1z2--00--3'], // 1040 N Hermitage: corner house, stone bands, one ornate cap over two doors
  [-1775.2, 2086.7, '20032001121-080004-1z1--10--2'], // 1054 N Hermitage: stone balcony with two figures over the door, iron fence
  [-1731.3, 2069.7, '20132300050-0--004-1z21-00--3'], // 1059 N Hermitage: tall narrow gable front, white eaves
  [-1771.7, 2062.9, '20022010070----004-1z0--00--2'], // 1060 N Hermitage: raised brick parapet with stone inlays
  [-1773.2, 2055.4, '2012201041200--004-1z2--00--3'], // 1064 N Hermitage: dark bracketed cornice, pale curved window caps
  [-1773.5, 2046.8, '20122000450-0--104-1z21-00--3'], // 1066 N Hermitage: carved white boards under the gable, pale stone bands
  [-1730.5, 2024.2, '10q22411650-02-0-4-1z11-00--2'], // 1075 N Hermitage: small window in the gable, wooden porch rail
  [-1733.5, 1986.1, '20137018021-080004-1z0--10--2'], // 1087 N Hermitage: corner house, stone window frames, iron balconies, stone stairs
  [-1729.7, 1963.5, '20135002021-020004-1z1--10--2'], // 1101 N Hermitage: window two floors high, top floor set back behind balcony
  [-1733.6, 1924.9, '201320080---020004-1z0--10--2'], // 1113 N Hermitage: stone framed windows, iron balconies
  [-1929.4, 2188.5, '20a32008021-0--104-1n0--00--2'], // 1021 N Honore: pale stone bands, iron balconies, iron fence
  [-1928.9, 2158.7, '20422000050-0--004-1n21-00--3'], // 1031 N Honore: carved white boards under the eaves
  [-2481.5, 2290.2, '200320000121180004-1n4--80--4'], // 958 N Hoyne: rounded corner bay, pale green cornice, glass blocks in base
  [-2443.9, 2241.3, '20732002330-080014-1nh--00--2'], // 1005 N Hoyne: corner house, small pale stone diamonds in the brick
  [-2435.3, 2218.8, '20122002050-120004-1n0--10--2'], // 1015 N Hoyne: steep pointed gable over the bay with a brick arch
  [-2484.3, 2189.1, '200220020120363004-1z0--20--2'], // 1024 N Hoyne: small pointed turret roof, hipped porch roof, black cornice
  [-2480.7, 2146.7, '20117005250-082c04-1z01-00--1'], // 1038 N Hoyne: stone base, stained glass in arched window, carved yellow gable ornament
  [-2480.1, 2138.5, '2011c043250-024004-1z01-00--1'], // 1040 N Hoyne: white iron lattice porch posts, carved boards in the gable
  [-2436.2, 2134.3, '30d32610021-0200-4-1ng--10--2'], // 1043 N Hoyne: big green copper cornice, arched ground floor window and entry
  [-2481.4, 2131.7, '207220452600080005-1z00-10--1', { high: 7.101 }], // 1044 N Hoyne: ornate gable, round arched entry, small balcony over the door
  [-2436.6, 2110.4, '201-34110122082004-1n0--20--3'], // 1051 N Hoyne: white columned porch, white cornice with pediment, arched windows
  [-2432.8, 2088.1, '30d22000221-38-0-4-1n0--00--3'], // 1057 N Hoyne: corner turret with pointed metal roof, red brick side
  [-2482.3, 2043.5, '30d-2005030-0-08-4-1n0--10--1'], // 1106 N Hoyne: round stone arches on the ground floor
  [-2483.8, 2021.6, '20022010000-0--004-1n2--00--3'], // 1114 N Hoyne
  [-2440.5, 1997.7, '20122410200-022004-1ng--00--2'], // 1123 N Hoyne: large arched windows, carved brick arches, square porch posts
  [-2438.9, 1988.2, '2012240251220--004-1n0--00--1'], // 1125 N Hoyne: white triangular pediment on a heavy white cornice
  [-2439.4, 1954.9, '20122620250-0-2004-1n20-00--2', { gable: [7, 9.8, 2] }], // 1137 N Hoyne: slate turret, blue gable with cream flowers, horseshoe window, green porch
  [-2440.9, 1788.2, '2012231001220--004-1n2--00--2'], // 1221 N Hoyne
  [-2441, 1752.6, '30e320105---12-1-4-1n0--00--3'], // 1233 N Hoyne: carved stone band between the floors, orange brick side wall
  [-2679.4, 2294.7, '20131001021-120004-1n0--00--3'], // 958 N Leavitt: rounded corner, cream toothed parapet, stone framed door
  [-2645.3, 2203.8, '20432010000-1--104-1n0--00--4'], // 1021-1023 N Leavitt: corner house, stone sills and bands
  [-2685.4, 2103.2, '200220100212124004-1n4--00--3'], // 1054 N Leavitt: white wooden porch with a low triangular gable
  [-2644.2, 2100.4, '207-20000303122004-1n4--20--2'], // 1057 N Leavitt: porch with pediment, dark cornice under the parapet
  [-2643.7, 2091.7, '205310103--21--004-1n4--00--4'], // 1059 N Leavitt: corner house, closed shop front filled with brown panels
  [-2637.6, 2064.2, '204310125---080004-1n0-e10---'], // 1101 N Leavitt: old corner shop closed with white siding, door cut into the corner
  [-1569.4, 2119.4, '20031010450-020004-1z21a00--3'], // 1040 N Marshfield: stone corner blocks, white door, iron fence
  [-1572, 2096.6, '5004-030012205-002-1z2--00c-3'], // 1048 N Marshfield: grey painted old shopfront, iron fire escape on the side
  [-1573.5, 2082.1, '20222000450-0--004-1z24-00--2'], // 1054 N Marshfield: round arched window in the gable, iron fence
  [-1573.2, 2074.6, '203327085---0--004-1z0--00--3'], // 1056 N Marshfield: iron balcony in the middle, iron fence
  [-1572.8, 2050.8, '200320155---0--005-1z0--00--1', { high: 11.8 }], // 1064 N Marshfield: pale stone blocks up the corner, arched top window
  [-1530.7, 2049.9, '20022000050-0--004-1z21-00--3', { gable: [7.8, 11.4, 2] }], // 1065 N Marshfield
  [-1572.8, 2013.5, '20432008050-0--004-1z0--00--1'], // 1076 N Marshfield: low pointed parapet, iron balconies
  [-1572, 2006.4, '60o42208500-0-50-4-1z0--00--1'], // 1078 N Marshfield: wide balconies with glass rails, top floor set back
  [-1521.9, 1958.7, '20132012000-020904-1z1--10--2'], // 1101 N Marshfield: corner house, fan arch over the door, stone band over ground floor
  [-1577, 1948.2, '200320--500-0-5004-1z0--00---'], // 1104 N Marshfield: deep balconies with iron rails
  [-2835.5, 2269.1, '20237010030-12-404-1n0--00--3'], // 1001 N Oakley Boulevard: corner house, row of brick teeth under the parapet
  [-2839.9, 2241.6, '206320300------004-1n0--00--2'], // 1011 N Oakley Boulevard
  [-2890.4, 2171.7, '201270---21-0-4404-1n0--00---'], // 1034 N Oakley Boulevard: green copper cornice, brick porch, iron fence
  [-2887.4, 2134, '20022000021-182004-1n0--00--4'], // 1046 N Oakley Boulevard: white porch roof beside the bay
  [-2842.4, 2125.5, '201220100---122004-1n0--00--3'], // 1049 N Oakley Boulevard: white wooden porch roof beside the bay
  [-2846.3, 2102.4, '40135002050-180404-1n0--00--3'], // 1057-1059 N Oakley Boulevard: corner block, stone arch round the door, stone blocks round windows
  [-2891.7, 2066.3, '200370--030----404-1n0--00---'], // 1100-1102 N Oakley Boulevard: wide corner building with raised parapet pieces
  [-2888.4, 2043.9, '20522010030-183104-1n0--40--3'], // 1108 N Oakley Boulevard: stone porch with a balcony on top, pale stone bands
  [-2887.4, 2026.6, '20032010050--8-004-1ng--00--3'], // 1112 N Oakley Boulevard: small pointed gable on top, iron fence
  [-1671.7, 2180.4, '20032002021-0--004-1z0--00--2'], // 1022 N Paulina: glass doors with iron balcony rails on every floor
  [-1671.8, 2173.1, '20032002021-0--004-1z0--00--2'], // 1024 N Paulina: glass doors with iron balcony rails, twin of its neighbor
  [-1668.7, 2165.1, '20932002021-020005-1z1--00--2', { high: 9.5 }], // 1026 N Paulina: glass doors with iron balcony rails, iron fence
  [-1631, 2134.1, '201320--030----804-1z0--00---'], // 1037 N Paulina: large round stone arches on the ground floor
  [-1672.5, 2120.4, '200310004---080004-1z2--00--3'], // 1040 N Paulina: dark old shopfront with posts on the ground floor
  [-1669.5, 2091.7, '200370420---0--404-1z0--00--1'], // 1050 N Paulina: window two floors high in stone frame, terrace above, iron fence
  [-1674.2, 2076.8, '20336002021-080004-1z1--10--2'], // 1056 N Paulina: top floor set back behind iron rail, very tall window
  [-1674.3, 2068.8, '200320020---020004-1z1--10--2'], // 1058 N Paulina: glass doors with iron balcony rail
  [-1629.8, 2030.4, '30c32205500-0--0-4-1z0--00--1'], // 1073 N Paulina: modern pale front with very large windows
  [-1675, 2007.5, '60j32405500-0--0-4-1z0--00--1'], // 1078 N Paulina: white modern box, large windows over a recessed ground floor
  [-1630.6, 1991.3, '20032010400-120004-1z0--00--3'], // 1085 N Paulina: heavy stone cap over the door, iron fence
  [-1629, 1983.2, '20022010450-0--004-1z21-00--3', { gable: [8.8, 12.3, 1] }], // 1087 N Paulina: corner house, yellow brick side wall, dormer on the roof
  [-1623.6, 1960.2, '20041701100-080004-1z1--00--2'], // 1101 N Paulina: large plain corner block, fire stairs on the side
  [-1629, 1951.9, '200320--021-0--004-1z0--00---'], // 1103 N Paulina: white stone balustrade along the top
  [-1669.9, 1938.5, '201320104---080104-1z2--00--3'], // 1108 N Paulina: ornate stone caps, stone bands between the floors
  [-1676.6, 1931.9, '20232011000-0--004-1z0--00--1'], // 1110 N Paulina: narrow pale orange front, long plain side wall
  [-1674.6, 1916.2, '200320104---120004-1z0-a00--3'], // 1114 N Paulina: white door, iron fence, ornate stone caps
  [-1627.8, 1936.8, '20339018021-0--004-1z0--00--2'], // 1109 N Paulina St 1: very tall window of many panes on top floor, iron balcony
  [-1629.5, 1943.9, '20029710100-020404-1z2--00--3', { high: 9.1 }], // 1107 N Paulina St 2: dark red stairs, white window frames with small panes
  [-2132.6, 2239.7, '20032702500-080004-1z1--10--2'], // 1007 N Winchester: tall narrow windows, pale side wall
  [-2133.2, 2052.7, '20022010000-0--004-1z2--00--2'], // 1101 N Winchester: tall brick chimneys along the side wall
  [-2072.8, 2280.7, '20137002550-0--c04-1z00-00--2'], // 958 N Wolcott: corner house, slanted glass in the gable, pale stone base
  [-2070.3, 2252.4, '30c312305--33800-4-1z4--90--4'], // 1000 N Wolcott: black metal turret at the corner, glass blocks below ground windows
  [-2074.9, 2246.1, '30c312315---0800-4-1n1--80--2'], // 1002 N Wolcott: glass blocks under the ground floor windows
  [-2028.1, 2245, '207-1102550-056004-1z0--00--2'], // 1003 N Wolcott: flared parapet corner, long dark awning over the door
  [-2075.1, 2238.7, '30e32030500-0--0-4-1n2--00--2'], // 1006 N Wolcott: smooth pale stone front, dark brick side wall
  [-2074.1, 2215.9, '206321--500-0-5004-1n0--00---'], // 1012 N Wolcott: modern, stepped terraces, wooden roof deck
  [-2076.4, 2171.7, '20022010450-020004-1n21-00--3', { gable: [8.3, 12.3, 180] }], // 1028 N Wolcott: ornate stone caps
  [-2074.6, 2162.8, '20022010450-02-004-1n21-00--3'], // 1030 N Wolcott: pale curved window hoods
  [-2075.9, 2123.4, '20032012021-0--004-1n0--00--1'], // 1044 N Wolcott: brick fence posts with iron fence, tall spruce before it
  [-2075.6, 2086.4, '20632103500-0--004-1n0--00--1'], // 1056 N Wolcott: top floor set back, roof terrace with railing
  [-1825.4, 2208.8, '20a33513500-050004-1z0--10--1'], // 1015 N Wood: large bare dark wall, deep entry with lamps
  [-1873.2, 2172.8, '200220100122280104-1z0--10--3'], // 1026 N Wood: rough stone bands, stone cornice
  [-1831.8, 2161.4, '201320100------104-1n0--00--2'], // 1029 N Wood: bands of yellow brick
  [-1874.1, 2157.7, '200-27121---020404-1z1-a00--2'], // 1030 N Wood: white round arched door, iron stairs and fence
  [-1870, 2150, '200-27121---026004-1z1--00-02'], // 1032 N Wood: red awning, red wooden stairs, brick tower with round windows beside
  [-1832, 2153.9, '20032010050-0--104-1n21-00--2', { gable: [10.1, 13.7, 2] }], // 1033 N Wood: bands of yellow brick, darker brick at the top
  [-1873.9, 2096.9, '20922000450-0--004-1n21-00--3'], // 1050 N Wood: painted brick, pale ornate window hoods, iron fence
  [-1832, 2095.5, '20022100450-020004-1z21-00--3', { gable: [7, 10.6, 2] }], // 1053 N Wood: worn stone caps over the windows
  [-1830.9, 2078.8, '20a325--500-0-5004-1n0--00---'], // 1057 N Wood: deep black balconies in a tall black frame
  [-1830.1, 2072.2, '10s22400650-0820-4-1n20-00--3'], // 1059 N Wood: small house, weeping tree before it, brown shingled porch roof
  [-1832.9, 2064.5, '10l22210550-0--0-4-1n04-00--4'], // 1063 N Wood: half round window in the gable
  [-1832.7, 2056.9, '20132002021-020004-1n1--10--2'], // 1065 N Wood: glass doors with iron balcony rails
  [-1831.7, 2046.1, '20032001021-020004-1n0--10--3'], // 1101-1105 N Wood: glass doors with iron balcony rails, left part set back
  [-1876.9, 2037.4, '20042010000-12-004-1z0--00--3'], // 1102 N Wood
  [-1832.1, 2034, '20122410450-020004-1z21-00--3'], // 1107 N Wood: white ornate caps, joined over door and windows
  [-1830.6, 2025.2, '201320120---020104-1z1--10--2'], // 1109 N Wood: broad rough stone bands
  [-1831.9, 2018.7, '204370--000-085004-1z0--00---'], // 1111 N Wood: deep balconies behind brick rails, twin fronts
  [-1830.7, 2011.2, '20122410450-021004-1z21-00--3', { gable: [9.5, 13.7, 2] }], // 1113 N Wood: white curved hoods over all windows
  [-1832.4, 2003.7, '20032012000-020004-1z1--10--2'], // 1117 N Wood: round arched windows on the top floor
  [-1879.6, 1990.4, '2013200005021-2004-1z4--20--3'], // 1120 N Wood: pointed gable with two round windows, stone porch columns
  [-1877, 1979.4, '20622000021-182004-1z0--00--3'], // 1122 N Wood: white porch posts, iron fence
  [-1760.6, 2239.2, '20b32402500322-000-1z4--00--2'], // 1734 W Augusta Boulevard: new white building, metal framed box window
  [-1768.9, 2240, '20b324025--322-000-1z4--00--2'], // 1736 W Augusta Boulevard: new white building, metal framed box window
  [-1837.3, 2241.7, '209323055---0--104-1n0--00---'], // 1760 W Augusta Boulevard: modern, very large panes, brown bands between the floors
  [-1994.5, 2244.6, '200380404---226404-1n0--00-03'], // 1844 W Augusta Boulevard: red awning, carved stone caps, iron gate
  [-1990.9, 2279.6, '10k31411512-22-0-0-1z4--00--2'], // 1845 W Augusta Boulevard: red brick at ground floor and left edge, corner house
  [-2090.7, 2254.3, '20021731550-050004-1z0--00--3', { hip: [8.1, 10.6, 91] }], // 1908-1910 W Augusta Boulevard: plain block with wide flat eaves
  [-2340.2, 2248.9, '20532010000-12-004-1z0--00--3'], // 2024 W Augusta Boulevard: top of clean yellow brick over dark lower floors
  [-2355, 2248.3, '206320---00-0-5004-1z0--00---'], // 2032 W Augusta Boulevard: tall brick and stone piers carry the balconies, iron fence
  [-2384.7, 2253.7, '20217410550-182404-1z02-00--3'], // 2038 W Augusta Boulevard: white carved boards in the gable, white porch posts
  [-1613.5, 2121.5, '201314125---280805-1z0--10--1', { high: 10.3 }], // 1653 W Cortez: white boarded top floor juts out, small iron balcony, stone base
  [-1618.9, 2121.7, '201324125---28-005-1z0--00--1', { high: 10.4 }], // 1655 W Cortez: white boarded top floor juts out, small iron balcony
  [-1624.3, 2121.9, '201314125---280805-1z0--10--1', { high: 10.3 }], // 1657 W Cortez: white boarded top floor juts out, small iron balcony, stone base
  [-1629.8, 2122, '201314125---280805-1z0--10--1', { high: 10.3 }], // 1659 W Cortez: white boarded top floor juts out, small iron balcony, stone base
  [-2343.1, 2144.2, '20222012000-026004-1n1--00-42'], // 2024 W Cortez: green awning
  [-2344.2, 2194.8, '20122010040-0--004-1n2--00--2'], // 2025 W Cortez: round raised piece in the parapet
  [-2359.1, 2145.4, '20032740030----004-1n0--00--3'], // 2028 W Cortez: brick teeth under a stepped parapet, large spruce before it
  [-2369.4, 2146.5, '30c22210021-1820-4-1n0--00--3'], // 2032 W Cortez: brown shingled porch roof
  [-2375.3, 2195.2, '200220-0000----004-1z0--00--3'], // 2037 W Cortez: parapet of paler brick
  [-2385.3, 2197.5, '20022000000-026004-1z2--00-42'], // 2039 W Cortez: green awning over the stairs, iron fence
  [-2397.5, 2145.1, '20022000021-0--004-1n0--00--4'], // 2042 W Cortez
  [-2400.6, 2194.5, '204220000122---004-1n0--00--3'], // 2045 W Cortez: ornate rounded piece in the cornice
  [-2509.1, 2151.5, '20022042350-0--004-1n0--00--1'], // 2112 W Cortez: corner of a row, four joined windows on each floor
  [-2522.4, 2151.9, '20022042330-0--004-1n0--00--1'], // 2116 W Cortez: four joined windows on each floor, windows on the side too
  [-2520.9, 2199.9, '205220000122---004-1n0--00--2'], // 2117 W Cortez: small pediment in the cornice, large fir in front
  [-2534.1, 2151.3, '20022010050-122104-1n0--00--3'], // 2120 W Cortez: ground floor striped with pale stone
  [-2544.1, 2151.9, '20022010000-122004-1n0--00--3'], // 2124 W Cortez: hipped porch roof with white posts
  [-2543, 2195.8, '201320100122---004-1n0--00--3'], // 2125 W Cortez: pale stone strips up the front, arched ornament on top
  [-2556.1, 2150.9, '202270000---122004-1n0--00--3'], // 2128 W Cortez: round white porch columns, dark brick base
  [-2566.1, 2151.8, '20422010021-020104-1n2--00--2'], // 2130 W Cortez: birch with ivy before it, stone band between floors
  [-2574.8, 2155.5, '20616340050-084004-1n22-00--2'], // 2134 W Cortez: dark wooden porch with flat roof, wide brown eaves
  [-2589.5, 2154.5, '20012410050-022004-1n04-00--1'], // 2138 W Cortez: new porch of raw wood, arched window in the gable
  [-2604.1, 2157.8, '20216410550-282004-1n02-00--2'], // 2144 W Cortez: lacy iron porch posts, iron fence
  [-2611.9, 2156.1, '20735112500-181404-1nh--20--3'], // 2146 W Cortez: small stone pediment over the door, brick panels between floors
  [-2676.6, 2208.3, '20022702521-0--004-1n0--00--1'], // 2201 W Cortez: corner house, bay on the long side
  [-2727.5, 2156.3, '20027010030-122004-1n0--00--3'], // 2218 W Cortez: round arched window over the door, brick chimney, wide stone stairs
  [-2737.8, 2156.3, '200-2040030-12-004-1n0--00--3'], // 2220 W Cortez
  [-2747.2, 2157.4, '20032012500-0--004-1n0--00--1'], // 2224 W Cortez: flat white eaves, windows along the side wall too
  [-2767.9, 2206.4, '20022010-------104-1n0--00--2'], // 2231 W Cortez: pale stone bands
  [-2913.7, 2213.6, '20132010021-12-004-1n0--00--3'], // 2315 W Cortez: white cornice, wide stone stairs at the left
  [-2935.7, 2161.4, '20132000040-122004-1ng--00--3'], // 2320 W Cortez: rounded piece in the parapet, porch on brick piers
  [-2955.5, 2162.8, '20022010021-0-4004-1n2--00--2'], // 2326 W Cortez: pale iron fence
  [-2965.7, 2164.1, '200-2010050-0-4004-1n2--00--2', { hip: [6.4, 7.7, 90] }], // 2330 W Cortez: red tiled roof edge, porch on brick piers
  [-2975.5, 2160.3, '20022010000----004-1n0--00--2'], // 2332 W Cortez
  [-3005.6, 2164.6, '20222010-------004-1n0--00--3'], // 2342 W Cortez
  [-3015.9, 2212, '201226100121---004-1n0--00--3'], // 2345 W Cortez: cornice of green copper below a brick parapet
  [-2398.7, 1742.6, '10j22410650-1--0-4-1z00-00--3'], // 2040 W Crystal: lattice boards in the gable
  [-2406.8, 1742.7, '20b22400230-08-004-1zg--00--2'], // 2042 W Crystal: painted all pale grey, arched wide window above the door
  [-1682.8, 1883.9, '30d3-000-------0-2-1o0--00--2'], // 1707 W Division
  [-1690.5, 1883.1, '30d--000021318-0-2-1z4--00--4'], // 1709 W Division
  [-1772.5, 1891.3, '4014-1---00228-802-1zc--00---', { sells: 'gym' }], // 1735-1737 W Division: dark metal bay, pale stone ground floor with shops
  [-2292.9, 1894.5, '10j2-505612005-0-210c0--00--2'], // 2005 W Division: black cornice, dark glass front, white pilasters
  [-2307.4, 1900.8, '5072-151500-08-90250c0--00-13'], // 2011-2013 W Division: dark red awning, stone band above the ground floor
  [-2318.4, 1899.5, '5062-131----0--002-0c0--00--1'], // 2015 W Division: glazed roll-up door across the ground floor
  [-2327.9, 1897.8, '5002-0025---02-00280c1--00--2'], // 2017-2019 W Division: upper right opening is a terrace with pale stone scrolls
  [-2419.7, 1844.5, '60n3-252500-0--1-2-0c0--00--1', { roof: 0xdcdad3, sells: 'restaurant' }], // 2048 W Division: window bands across the front in a pale frame, brick side
  [-2427.1, 1845.6, '20032042550-0--004-0c0--00--1', { roof: 0x757371 }], // 2050 W Division: grey panel strip with windows between brick piers
  [-2434.4, 1842.1, '5003-0420---0--00240c0--00-d2'], // 2052 W Division: wide black awning over the whole ground floor
  [-1790.9, 1964, '200520111---0--004-1z0--00--4'], // 1742 W Haddon: old factory, black iron fire escapes, bars on the ground floor
  [-1885.6, 1941.4, '60q31415500-0500-4-1z0--10--2'], // 1806 W Haddon: tall fin wall of white brick with cut-out openings, dark balcony
  [-1913.6, 1986.2, '20022411050-0--004-1z00-00--1', { gable: [6.6, 7.8, 91] }], // 1815 W Haddon: broad white gable boards, three windows below, iron fence
  [-2317.4, 1948.8, '20012010050-020004-1z22-00--2', { gable: [4.9, 9, 92] }], // 2014 W Haddon: white boards under the gable, iron fence
  [-2317, 1991.7, '30d32000021----0-4-1z0--00--3'], // 2015 W Haddon
  [-2405.3, 1952.6, '20732031021-02-004-0c1--00--2'], // 2044 W Haddon: red-brown cornice
  [-2541.8, 1958.1, '20032052070-0-5004-1z0--00--1'], // 2122 W Haddon: brick balconies with iron rails, top floor set back
  [-2604.4, 1950, '60q324105---28-0-4-1z0--00--3', { high: 11.4 }], // 2140-2142 W Haddon: metal boxes jut out, brown frame round the windows
  [-2170.4, 2040.3, '20537000000-0--404-1z0--00--4'], // 1934 W Thomas: iron fence
  [-2169.4, 2087.3, '5012-01221220--002-1z0--00--2'], // 1935 W Thomas: heavy grey bracketed cornice, two slits between arched windows
  [-2185.1, 2090.3, '20122300012208-004-1n2--00--3'], // 1939 W Thomas
  [-2308.7, 2038.4, '20222000021----104-1n0--00--2'], // 2012 W Thomas: corner house, pale stone frames and bands
  [-2337.6, 2047.7, '20012605150-022004-1z04-00--1'], // 2022 W Thomas: half-round window in the gable, green porch posts
  [-2344.7, 2050.3, '20612040650-054004-1z22-00--2', { gable: [4.7, 8.7, 91] }], // 2024 W Thomas: cream porch, brown shingle roof
  [-2359.6, 2049.7, '30e16011550-0261-4-1z02-00--1'], // 2028 W Thomas: small striped awning, iron stair rail
  [-2358.7, 2094.1, '20112001350-081014-1n02-00--1', { gable: [4.8, 8.9, 91] }], // 2029 W Thomas: clipped gable, small stone diamonds in the brick
  [-2366.1, 2091.8, '20112111150-080004-1n02-00--1', { gable: [4.5, 8.6, 92] }], // 2033 W Thomas: deep eaves, skylight in the roof
  [-2533.3, 2052.2, '206220100122---004-1n0--00--3'], // 2120 W Thomas
  [-2539.6, 2097.3, '20012410550-0-9004-1n01-00--1', { gable: [4.6, 8.8, 92] }], // 2123 W Thomas: grey closed porch, broad white gable boards
  [-2598.3, 2099.8, '20412410-50---4004-1n02-00--2', { gable: [4.6, 8.6, 91] }], // 2143 W Thomas: white porch posts
  [-2606.5, 2047.9, '20122500-30----004-1n0--00--3'], // 2144 W Thomas
  [-2888.7, 2100.5, '204215015502120004-1n4--10--2'], // 2303 W Thomas: metal bay with own roof above the garage, small roof gable
  [-2896.1, 2100.6, '204215015502180004-1n4--10--2'], // 2305 W Thomas: metal bay with own roof above the garage, small roof gable
  [-2903.4, 2100.7, '204215015502120004-1n4--10--2'], // 2307 W Thomas: metal bay with own roof above the garage, small roof gable
  [-2935.3, 2061.3, '20432012-70-0-5014-1n0--00--1'], // 2318 W Thomas: two-storey brick porch with thick piers, pale stone diamonds
  [-2971.1, 2114.4, '20122411500-12-004-1n0--00--3'], // 2331 W Thomas: small balcony at the left
  [-2989.7, 2107.5, '20132012500-0-5005-1n0--00--1', { high: 12 }], // 2337 W Thomas: two-storey brick porch, long stone frames in the parapet
  [-2998.4, 2109.2, '20132412540-0-5004-1n0--00--2'], // 2341 W Thomas: two-storey brick porch, stone balls on the parapet
]);
