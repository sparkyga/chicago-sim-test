import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-1755, 1001.5, '201124120---0--900-1z0--00--1'], // -: huge window grid, white stone base and band
  [-1769.9, 1236.1, '205-2102500-0--004-1z0--00--1'], // -: deep corner balcony, tall pale stone strip beside brick piers
  [-1838.1, 1025.4, '5094-112500-0--002-1z0--00--1', { roof: 0xdcdad3, sells: 'noodles' }], // -: open loggia across the third floor, narrow and tall
  [-1919.8, 1587.8, '209-2115500-021004-1z0--00--1'], // -: strips of natural wood boards, thin flat canopies, top floor set back
  [-2005.2, 1027.9, '200290010---020404-361--80--2'], // -: wooden stairs along the front, glass block basement window, iron fence
  [-2022.1, 1073.8, '5044-305530-05-002-360--00--5', { roof: 0xdcdad3 }], // -: purple brown brick with orange brick strips, deep open balconies
  [-2023, 1322, '60p3-1555---2--0-2-1z0--00--2', { roof: 0xc3c0b8, sells: 'gym' }], // -: front of grey steel beams and large glass
  [-2253.2, 1003, '504--3---00-0--00221z0--00-7-', { roof: 0xdcdad3 }], // -: low row of shops, big round sign, blue awning
  [-2395.5, 943.4, '5055-502500-0--002-0u0--00--2', { roof: 0x9c9a95, sells: 'bike' }], // -: black steel frames, balconies at the white corner, unfinished ground floor
  [-1491.1, 1265.1, '5112-412500-0--00221z0--00-d2'], // 1454 N Ashland: whole front painted dark violet, long black awning
  [-1490.9, 1257.9, '20422012550-0--005-1z0--00--2', { high: 9.3 }], // 1456 N Ashland: curved gable with cream stone cap and one window
  [-1489.1, 1182.6, '5043-101000-08-002-1z1--00--2', { sells: 'hair' }], // 1518 N Ashland
  [-2285.2, 1798.9, '30d22000021-0--0-4-1z2--00--3'], // 1216 N Damen: stone balustrade on the roof, iron fence
  [-2240.3, 1790.6, '204290000---120404-1ng-510--4'], // 1219 N Damen: iron fence, iron stair rails, arched light over the door
  [-2244.4, 1783.2, '10o224-0650-0200-4-1n00-00--1'], // 1221 N Damen: bay with its own small gable and three part window
  [-2244.4, 1776.1, '10o22203550-0--0-4-1z00-00--1'], // 1223 N Damen: bay with its own small gable, dormer behind
  [-2246.8, 1741.7, '2012241006220--005-1n22-00--3', { high: 8.001 }], // 1235 N Damen: two white gabled dormers in black mansard, bracketed white cornice
  [-2288.1, 1728.2, '205223-0030-0--004-1z2--00--2'], // 1240 N Damen: round arched ground floor window
  [-2286, 1719.6, '2082241041220--004-1z2--00--3'], // 1242 N Damen: heavy white cornice with brackets
  [-2243.8, 1694.8, '200224100----8-004-1z0-a00--2'], // 1249 N Damen: white door, iron fence
  [-2243.6, 1643.5, '10u264106---0200-5-1n2--10--2', { high: 9.2 }], // 1303 N Damen: large arched window beside the door, white pilasters at the door
  [-2243.7, 1636.2, '10u224156----500-4-1n0--10--1'], // 1305 N Damen: white arch over the door
  [-2308.8, 819.3, '500--0053---0--002-1z0--00--3'], // 1708 N Damen: yellow brick frames round wide windows, small stone blocks
  [-1679.6, 1443, '201123---00-0--000-1z0--00---'], // 1347 N Dean: long low blank red wall, wooden roof deck
  [-1681.3, 1435.7, '200310100---0-0114-1z2-d00--3'], // 1349 N Dean: cream stone bands and diamonds, brick pilasters between the windows
  [-1693.2, 1434.9, '5003-010000-02-012-1z2--00--3', { roof: 0xc3c0b8 }], // 1351 N Dean: pale stone diamonds and brick panels between the windows
  [-1770, 1417.1, '20732100050-0--004-1z21-00--2', { gable: [10.2, 14, 50] }], // 1372 N Dean: narrow tall front, steep gable with corner knobs, red roof
  [-1779.8, 1405.3, '205210106002180000-1z4-000--4'], // 1378 N Dean: upper bay clad in cream siding, red door at the right
  [-1994.6, 1214.1, '204224000---0--004-1z2--00--2'], // 1440 N Elk Grove: corner house, wooden fence
  [-2088.8, 1110, '2022261355022--004-1z4--00--2'], // 1530 N Elk Grove: round window in the gable, green metal bay, dark brick base
  [-1799.4, 968.3, '20022000021-0--005-1z2--00--3', { high: 8 }], // 1622 N Hermitage: dark cornice with ornate cream pediment in the middle
  [-1798.1, 961, '30c22200500-0200-4-1z2--00--3'], // 1624 N Hermitage: smooth pale front, wall lamps at the door
  [-1799.1, 924.1, '203-2000050-0--004-1z2--00--2', { gable: [5.8, 9.6, 1] }], // 1636 N Hermitage: side dormer with octagonal window, wide cream eaves, skylight
  [-1795.6, 901.9, '20722102500-0--004-1z0--00--2'], // 1644 N Hermitage: wooden fence hides the ground floor
  [-1796.6, 774.2, '20322000050-0--004-1z20-00--3'], // 1718 N Hermitage: steep roof, wide black window group below
  [-1796, 767.2, '10n21210150-0850-4-1z21-00--2'], // 1720 N Hermitage: white posted side porch on upper floor, long outside stairs right
  [-1800.2, 760.5, '30c22200521-0--1-4-1z2--00--3', { high: 8 }], // 1724 N Hermitage Ave Hse: smooth pale front, windows with fine black grids, projecting top band
  [-1918.1, 1624.4, '60k12401550--800-4-1l0--00--2', { hip: [5.7, 8.9, 1] }], // 1269 N Honore: red brick ground floor under cream stucco
  [-1956.9, 805.2, '20422300300-020000-1z0--00--5'], // 1711 N Honore: round windows on the ground floor, roof terrace railing
  [-2004.2, 782.5, '30e22410250-0--0-4-1z21-00--3', { gable: [8, 11.3, 3] }], // 1718 N Honore: yellow stone blocks, white arched window caps
  [-2491.8, 1803.2, '60k32405500-0--0-4-1z0--00--1', { roof: 0xdcdad3 }], // 1212 N Hoyne: bare modern blocks, ribbon windows, slanted wall top at the left
  [-2491.8, 1790.1, '30c-2200570-22-0-4-1z0--00--3'], // 1220 N Hoyne: dark metal spikes rising above the piers
  [-2499.8, 1080.5, '5043-300012102-002-360--00--6', { roof: 0xdcdad3, sells: 'restaurant' }], // 1568-1572 N Hoyne: green cornice, orange brown front, glazed entrance at the corner
  [-2670.4, 643.8, '60z35415500-0200-4-0q1--10--2'], // 1801 N Leavitt: orange stucco top, red ribbed strip, curved roof set back
  [-1990.9, 1798.7, '20132010521-0--104-1z2--00--3'], // 1214 N Marion Court: pale stone bands, pale grey floor set back on top
  [-1960.5, 1781.8, '10j22411650-0-10-4-1z00-20--1', { gable: [7, 10.4, 1] }], // 1221 N Marion Court: small gabled roof over the entrance
  [-1991.4, 1779.5, '20132010000-0--104-1z2--00--3'], // 1222 N Marion Court: pale stone bands, small square window on top floor
  [-1961, 1759, '10y22410600-0--0-4-1z2--00--3'], // 1229 N Marion Court
  [-1997.2, 1723.7, '20622010012218-004-1z0--00--3'], // 1240 N Marion Court: painted cornice with ornaments
  [-1996.1, 1714.9, '20322000012218-004-1z0--00--3'], // 1242 N Marion Court: brick panels under the windows, bracketed cornice
  [-1960.8, 1706.2, '20522310550-0--004-1z04-00--1'], // 1245 N Marion Court: half round window in the gable, pale siding on the side
  [-1960.5, 1698.7, '20123410550-020004-1z00-00--3'], // 1249 N Marion Court: white three part bay window with small roof, pale siding on side
  [-1961.1, 1691.2, '10u23410650-0220-4-1z00-20--1'], // 1251 N Marion Court: octagonal window, tall window over two floors, small gabled white porch
  [-1961, 1683.7, '201234105---080005-1z0--00--1', { high: 8.9 }], // 1253 N Marion Court: white bay window beside an arched door
  [-2000.3, 1698.8, '10k22301650-0-20-4-1z04-00--2', { gable: [7, 9.5, 1] }], // 1246 N Marion Ct: round window in the gable, dark brown eaves, small porch roof
  [-1552.1, 775.1, '205-2110021-022005-1z2--20--3', { high: 8.9 }], // 1717 N Marshfield: heavy low porch with pediment
  [-1671.8, 1621.1, '30i--202500-08-1-2k1z0--00--3'], // 1314-1316 N Milwaukee: green tile strip along the top, carved frieze, long red sign band
  [-1715.2, 1516.2, '60v--102512-0--0-2-1z0--00--4', { sells: 'furniture' }], // 1339-1341 N Milwaukee: ornate pale green upper floor, small pediments on cornice, columns between windows
  [-1753.6, 1551.1, '506--102000-0--002-1z0--00--2', { sells: 'clothes' }], // 1342-1344 N Milwaukee: wide windows with narrow side sashes
  [-1765.5, 1541.2, '4013-002070-0--002-1z0--00--2', { sells: 'gym' }], // 1348 N Milwaukee: wide windows with transoms and narrow side sashes
  [-1776.3, 1531.8, '507--102021-0--002-1z0--00--2', { sells: 'hair' }], // 1352 N Milwaukee: corner house, wide windows with transoms
  [-1803.6, 1505.6, '506--1---30-0--002-1z0--00---'], // 1362 N Milwaukee: art deco parapet, zigzag brick patterns, stone fin in the middle
  [-1790, 1452.2, '5004-0000--218-102-1z4--00--4', { sells: 'clothes' }], // 1371 N Milwaukee: round arched top window, stone bands, carved brick panels
  [-1797.5, 1449.4, '500--702030-0--002-1z0--00--1'], // 1373 N Milwaukee: brick corbels under the parapet
  [-1908.3, 1355.1, '4042-3-5500-0--002k1z0--00--2'], // 1417 N Milwaukee: upper windows covered by large panels
  [-1994.9, 1351, '50b--5---00-0--10261z0--00---'], // 1438 N Milwaukee: white glazed brick over black sign bands, folding iron gates
  [-1960.7, 1304.6, '5042-302570-08-002-1z0--00-31', { sells: 'jeweler' }], // 1441 N Milwaukee: strip of clay tiles between brick piers, yellow awning, white door
  [-2003.6, 1337.5, '60j--4--500-08-1-2-1z0--00---', { sells: 'taqueria' }], // 1442 N Milwaukee: two bands of glass, white wall panel on the left
  [-2079.3, 1212.3, '5002-0000---02-002-0d2--00--2', { sells: 'hardware' }], // 1511 N Milwaukee
  [-2150.9, 1209.1, '5014-3110---0--002-1z0--00--2', { sells: 'clothes' }], // 1526 N Milwaukee: iron fire escape on the front, round windows on top floor
  [-2163.8, 1206.2, '5072-102021-0--002-1z0--00--4', { sells: 'clothes' }], // 1528-1532 N Milwaukee: small stone ornaments in the parapet and shell on top
  [-2171.7, 1198, '5003-7020---08-00221z1--00--2'], // 1534 N Milwaukee: blue framed side door
  [-2174.6, 1188.8, '5084-0001---0--002-1z2--00--3', { sells: 'clothes' }], // 1538 N Milwaukee: black iron fire escape across the front
  [-2174.5, 1124.5, '5052-5105---0--00280d2--00d-2'], // 1553 N Milwaukee: two lone windows over a broad black shop front
  [-2220.5, 1148.4, '501--4---00-08-002-1z0--00---', { sells: 'restaurant' }], // 1558 N Milwaukee: broad glass front under a worn white beam
  [-2196.2, 1112.3, '5003-7125---0--002-0d0--00--1', { sells: 'clothes' }], // 1561 N Milwaukee: white metal sun shade over the second floor windows
  [-2214.1, 1098.6, '30i3-2-2500-0--0-2-360--00--a', { roof: 0xa39885, sells: 'bakery' }], // 1565-1589 N Milwaukee: very long pale front with even rows of wide windows
  [-2246.3, 1131.7, '504--311500-0--002-1z0--00-82', { sells: 'tavern' }], // 1566 N Milwaukee: dark blue awnings over both upper windows
  [-2253, 1121.8, '5014-010130-02-102-1z0--00--4', { sells: 'hardware' }], // 1570-1572 N Milwaukee: pale stone caps and bands, plain raised parapet
  [-2558.6, 792.1, '20822032540-0--000-0e0--00--1'], // 1721-1723 N Milwaukee: curved parapet with ornament on top
  [-2568.9, 783.5, '508--032540-0--002-0e0--00--3'], // 1725 N Milwaukee: ornament in the middle of the parapet
  [-2587.1, 771.2, '5013-002021-08-402-0d1--00--2', { roof: 0xdcdad3, sells: 'hair' }], // 1733 N Milwaukee: long rows of windows, pale brick entrance part on the right
  [-2737.3, 699.1, '809--100500-0--002-0q0--00--8', { roof: 0xdcdad3, kind: 'bigbox' }], // 1776 N Milwaukee: low pale blue grey box with narrow slit windows
  [-1668.5, 1734.1, '20132002050-0--004-1z00-00--2', { gable: [10, 13.2, 139] }], // 1239 N Paulina: large window group in a pale frame on each floor
  [-1677.5, 1511.8, '20422410150-0--004-1z21-00--2'], // 1348 N Paulina: arched brick window heads, wide white eave board
  [-1675.5, 1455.9, '10z12711500-0--0-0-1z0--00--3'], // 1400 N Paulina: long low red building
  [-1643.8, 1403.3, '10k26411650-0824-4-1z10-00--2', { gable: [6.7, 8, 2] }], // 1415 N Paulina: small shingled porch roof, iron fence
  [-1642.5, 1398.1, '10n21400650-0200-4-1z20-00--3'], // 1417 N Paulina: grey stone cladding at the left corner, long low window
  [-1643.7, 1391.9, '10n21410650-0200-4-1z20-00--3'], // 1419 N Paulina: grey ledge stone on the corner, long low windows below
  [-1645.5, 1315.6, '200-3040040-022004-1z2--20--2'], // 1443 N Paulina: ornate dark curved pediment over an arched top window
  [-1683.8, 1308.9, '200214103122050004-1z2--00--3'], // 1444 N Paulina: corner house, plain wall, bare vines on the right
  [-1643.9, 1308.6, '20129041221-020504-1z1--10--2', { roof: 0x9c9a95 }], // 1445 N Paulina: wide arched windows with pale keystones, stone bands, iron stairs
  [-1646.2, 1283.3, '20122412530-080014-1z1--00--2'], // 1455 N Paulina: white diamond stones in the brick, iron fence
  [-1645.9, 1261.2, '20525000021-080605-1z2-', { high: 8.4 }], // 1461 N Paulina: round arches on ground floor, pale stone quoins, iron fence
  [-1697.7, 943.4, '20425010050-020004-1z20-00--3', { gable: [7, 9.6, 179] }], // 1628 N Paulina: outer stairs with iron railing to the door
  [-1649.2, 915.1, '2003200001220--014-1z2--00--3', { high: 11.4, roof: 0xdcdad3 }], // 1639 N Paulina: raised brick corners, diamond stones between the floors
  [-1697, 792.5, '10p22411650-0--0-4-1z00-00--1', { gable: [6.2, 8.9, 1] }], // 1712 N Paulina: dark wooden fence, bushy tree in front
  [-3061.2, 920.7, '10r--5--500-05-0-2a1n0--00-2-', { roof: 0xdcdad3 }], // 1651 N Western: black corner block, orange awnings
  [-1894.5, 1558.7, '200420100---12-804-1z8--00--3', { roof: 0xdcdad3 }], // 1314 N Wicker Park: pale stone ground floor under brick
  [-1899.7, 1554.3, '200424000------804-1z8--00--4', { roof: 0xc3c0b8 }], // 1316 N Wicker Park: white stone ground floor under brick, iron fence
  [-1905.2, 1548.9, '201373000---0--404-1z2--00--2', { roof: 0xdcdad3 }], // 1320 N Wicker Park: iron fence
  [-1910.6, 1543.6, '200290500122080404-1z2-700--2'], // 1322 N Wicker Park: blue door and blue window frames, narrow front
  [-2184.4, 1268.5, '20732132530-0--004-1z0--00--4'], // 1509 N Wicker Park: brick piers between the windows
  [-2194.4, 1260.5, '10q-2412550-0--0-4-1z0--01--3', { hip: [7, 10.3, 49] }], // 1511 N Wicker Park: low bungalow with a dormer, long row of windows
  [-2206.9, 1249.6, '10k-241061231--0-4-1z4--00--3'], // 1519 N Wicker Park: dark overhanging roof edge
  [-2203, 989.5, '20137310070-12-405-1z0--00--3', { high: 11.4 }], // 1618 N Winchester
  [-2199.6, 983, '20427000230-18-504-1z0--00--2', { high: 8.8 }], // 1620 N Winchester: big arched window upstairs, pale stone band
  [-2199.7, 923.3, '2003200001220--004-1z2--00--3'], // 1638 N Winchester
  [-2203.3, 810.7, '20022010021-0--104-0q2--00--3'], // 1710 N Winchester: pale stone bands
  [-2160.2, 787.6, '20129010050-020004-1z2--00--3', { high: 9.1 }], // 1717 N Winchester: small gabled dormer in the parapet, raised ends
  [-2207.3, 780.9, '20422300500-051004-0q2--00--3'], // 1720 N Winchester: long flat dark canopy across the front
  [-2207.4, 766.2, '20422302500-0-1004-1z0--00--2'], // 1724 N Winchester: long thin dark canopy over the ground floor
  [-2155.1, 765.7, '20122400050-02-104-1z21-00--3', { gable: [9, 12.3, 4] }], // 1725 N Winchester: white stone bands join the lintels, wide white roof boards
  [-2207.1, 759.6, '30c27505500-2--4-4-1z0--00--1', { high: 8.8 }], // 1726 N Winchester: black two-floor window wall framed by pale stone
  [-2155.9, 751.4, '30c222005---1--1-5-0q0--00--4', { high: 8 }], // 1729 N Winchester: smooth pale blocks, carved band, lanterns, heavy dark fence
  [-2206.9, 744.3, '30c32765530-0--0-4-0q0--00--1'], // 1732 N Winchester: tall red window frames, set back top floor, iron fence
  [-2207.2, 737.1, '60o32205500-22-0-4-0q4--00--2'], // 1734 N Winchester: dark box bay on a pale front, iron fence
  [-2152.5, 736.3, '20425010000-02000c-1z2--00--3'], // 1735 N Winchester: iron rails at the steps
  [-2162.5, 721.6, '30c-2200521----0-4-1z0--00--3'], // 1739 N Winchester: small windows on the top floor, lanterns
  [-2155.9, 774.2, '201-2100050-020104-1z2--00--3', { roof: 0xdcdad3 }], // 1721 N Winchester Ave: stone bands link the window heads, carved eaves
  [-2084.7, 1805.6, '20032041500-0--804-1z8--00--2', { roof: 0xdcdad3 }], // 1214 N Wolcott: black steel balconies, pale stone ground floor
  [-2041.8, 1747.1, '20131411100-120004-1z0-a00--3'], // 1231 N Wolcott: painted deep red, white door with top light, iron fence
  [-2040.9, 1733.8, '30c375005---1224-4-1z0--00--4'], // 1237 N Wolcott: rough pale stone, black wooden porch
  [-2085, 1714.1, '20025010150-050004-1z02-00--4'], // 1244 N Wolcott: green bracketed gable, flat brick wing with roof terrace right
  [-2085.4, 1699.2, '201290-00122020405-1z2--00--3', { high: 9.1 }], // 1248 N Wolcott: wide grey wooden stairs
  [-2040.7, 1637.4, '209355055003280004-1z4--10--3', { roof: 0x757371 }], // 1269 N Wolcott: dark modern corner house, roof terrace with railing
  [-2084.1, 1624.9, '204310020---020004-1z1--10--2'], // 1272 N Wolcott: old shop front with green iron columns, cream infill, cut corner
  [-2062.7, 1584, '200410135---020004-1z0-700--1', { roof: 0xdcdad3 }], // 1320 N Wolcott: round windows, blue double door, curved white balconies at the side
  [-1997.1, 1572.4, '2053100801220--004-1z0--00--1'], // 1337 N Wolcott: pale stone frame round the windows, small iron balconies
  [-2019, 1540.6, '200-3040450-080004-1z2--00--3', { gable: [10.9, 14.6, 140] }], // 1340 N Wolcott: bracketed gable, iron fence
  [-1978.8, 1559.5, '10j26408550-0--4-4-1z0--00--3'], // 1345 N Wolcott: dark brick base, small iron balconies
  [-1975.5, 1552.3, '201224106--222-004-1z4--00--3'], // 1347 N Wolcott: white wooden bays over brick
  [-2005.3, 1523.1, '20231031040-050005-1z0--00--4', { high: 10 }], // 1348 N Wolcott: ornate stone portal round the door
  [-1972.1, 1544.7, '20123012050-080004-1z04a00--1'], // 1349 N Wolcott: half-round window in the gable, white door
  [-1957.4, 1530, '20022010250-080304-1z2--10--3', { gable: [6.6, 8.8, 138] }], // 1357 N Wolcott: striped quoins of two brick colours, arched entry
  [-1971.3, 1483.2, '20825700150-080404-1z20010--3'], // 1364 N Wolcott: red brick arches with pale keystones, dark red door
  [-1966.9, 1475.1, '30c25210021-1824-5-1z0--00--4', { high: 8.4 }], // 1368 N Wolcott: black porch roof shared with the red house right
  [-1961.6, 1469.2, '200250100120122404-1z0--00--3'], // 1370 N Wolcott: black cornice, black porch roof shared with house left
  [-1959.4, 1461.5, '200250000120080404-1z2--10--3'], // 1372 N Wolcott: heavy black bracketed cornice
  [-1951.9, 1456.2, '200214102---080000-1l2--00--2'], // 1374 N Wolcott: wide glass entrance under white lintel
  [-2099.1, 957.2, '200-9010050-082004-1z2--00--2', { gable: [7.7, 11.8, 1] }], // 1626 N Wolcott: small old cottage, wooden porch with railing
  [-2093.2, 828, '206-1012030-050004-1z0--00--3'], // 1702 N Wolcott: long flat building, stone door frame
  [-2103.2, 779.7, '204330400---181404-1z0--00--3'], // 1720 N Wolcott: thin dark canopy over the door, iron fence
  [-2102.3, 757.1, '202-5011050-052004-1z0--40--1', { gable: [8.2, 12.6, 2] }], // 1726 N Wolcott: railing on top of the porch roof
  [-1834.5, 1987.9, '20023010250-050004-1z20-00--2'], // 1121 N Wood: white balcony at the corner, broad pale stone stairs
  [-1879, 1787.4, '203376005---1--c05-1z0--00--3', { high: 13.7 }], // 1218 N Wood: green panels between windows, pale stone base
  [-1879.1, 1780.1, '203376005---1--c05-1z0--00--3', { high: 13.5 }], // 1220 N Wood: green panels between windows, pale stone base
  [-1878.4, 1772.5, '30c221555---0--0-5-1z0--00--1', { high: 8.9 }], // 1222 N Wood: glass wall over two floors in a grey grid
  [-1879.9, 1762, '30c21205500-0--0-4-1z0--00--1'], // 1224-1226 N Wood: pale frame round one two storey glass wall
  [-1881.1, 1729.3, '200370100---080004-1z2--00--3'], // 1236 N Wood: black steel stairs along the front
  [-1881.3, 1721.4, '60q316025---2212-4-1z0--00--2'], // 1240 N Wood: olive grey, heavy quoins at the corners
  [-1880.9, 1714.1, '610322125---28-0-5-1z0--00--2', { high: 11.7 }], // 1242 N Wood: cream corner blocks, narrow windows on the right
  [-1880.9, 1706.9, '610312125---2802-4-1z0--00--2'], // 1244 N Wood: cream quoins and window frames
  [-1880.9, 1699.9, '200351120---08000c-1z1-a00--2'], // 1246 N Wood: rough stone lintels, white double doors, brick ornament under windows
  [-1881.1, 1692.1, '200350120---080104-1z1-a10--2'], // 1248 N Wood: bands of rough stone, ornamental brick squares under the windows, double door
  [-1881, 1677.8, '209371125---0--c05-1z0--00--1', { high: 13.8 }], // 1252 N Wood: rough grey stone base, iron fence
  [-1881.4, 1670.5, '2012e0105---081405-1z2--00--2', { high: 10.7 }], // 1256 N Wood: long black stairs rising along the front to the door
  [-1880.9, 1655.7, '20833715500-056205-1z0--80--3', { high: 10.7 }], // 1260 N Wood: glass block windows, red brick quoins, chimney
  [-1882.2, 1649.7, '208-2715500-086204-1zh--80-d2'], // 1264 N Wood: glass block windows, red brick quoins, curved black awning
  [-1875.7, 1583.8, '20437000021-020404-1z2--10--3', { high: 12.1, roof: 0xdcdad3, round: true }], // 1300 N Wood: wooden pergola on the roof, cream window frames, black iron fence
  [-1890.6, 1589.7, '20132115500-0--004-1z0--00--1', { roof: 0xdcdad3 }], // 1300 N Wood: large panes at one end, top terrace with glass rail, black iron fence
  [-1866.4, 1572.4, '20037002021-050404-1z0--10--2', { high: 12.1, roof: 0xdcdad3 }], // 1302 N Wood: two projecting halves, small iron balconies, pergola on the roof
  [-1839.4, 1551.4, '20b22110100-0--004-1z0--00--4'], // 1316-1318 N Wood: raised brown wooden deck with railing before the front
  [-1841.1, 1369.7, '500--0--5---08-00211z0--00---'], // 1415 N Wood: dark wooden shop front, pale stone tiles in the brick
  [-1886.3, 1353.3, '500--0-0000-02-003-1z2--00--2', { high: 8.6 }], // 1420 N Wood: low one-storey front beside a tall brick wall
  [-1891.4, 1300.2, '200360000---020004-1l2--00--2', { high: 12.9, roof: 0x9c9a95 }], // 1438 N Wood: iron rails, pale neighbour of the same shape
  [-1894.6, 1293.7, '20032012021-020104-1z0--10--1', { roof: 0xdcdad3 }], // 1440 N Wood: broad pale stone bands, tall ground floor window, white railing
  [-1842.6, 1283.7, '209-2110500-0--0-4-1z2--00--3', { roof: 0xdcdad3, kind: 'industrial', upper: 0x8f9190 }], // 1441 N Wood: two floors of grey siding on a red brick ground floor
  [-1849.6, 1150.9, '20025010450-020004-1z21-10--3', { gable: [7, 10, 1] }], // 1527 N Wood: ornate cream lintels, iron stair railing
  [-1851.6, 1144.6, '206214100503121004-1z41-00--4', { gable: [7.5, 11.7, 1] }], // 1531 N Wood: white bay, white ground front under a long cornice, iron fence
  [-1853.6, 1090, '60o371555---0--0-4-1z0--00--1'], // 1547 N Wood: tall glass front over all floors, dark strip beside it
  [-1886, 1079.8, '5063-300521332-012p364--00--4', { roof: 0xdcdad3 }], // 1548 N Wood: brown corner turret, diamond pattern of bricks under the roof
  [-1892.6, 983.2, '20022010050-020004-1z21410--3', { gable: [9.2, 12.5, 1] }], // 1616 N Wood: green door, green boards along the gable
  [-1854.8, 976.4, '20122010000-021004-1z0--00--4'], // 1619 N Wood: black hood, slate roof behind the front
  [-1892.9, 968.8, '20032000000-0--104-1z2--00--3'], // 1622 N Wood: pale stone bands between the floors
  [-1850.9, 961.6, '20522410550-022004-1z01-00--4', { roof: 0xdcdad3, gable: [9.3, 13.5, 1] }], // 1625 N Wood: white porch on columns, broad white eaves
  [-1895.6, 953.7, '20012010050-020004-1z2--10--2'], // 1626 N Wood: steep gable with one tall window
  [-1896.1, 939.1, '20032000021-18-004-1z0--00--3'], // 1632 N Wood: pale bracketed cornice with small raised gable
  [-1895.3, 931.9, '20022710500-086105-1z2--00--2', { high: 8 }], // 1634 N Wood: striped metal awning over the door, paler brick on top
  [-1898.2, 917.4, '30c22208521-0--0-4-1z0--00--3'], // 1638 N Wood: stone balustrade on the roof, small iron balconies
  [-1899.7, 789.2, '200-2415350-082004-1z0--00--1', { gable: [7.3, 10.8, 1] }], // 1714 N Wood: low cottage, grey roof, green fence, brick gate post
  [-1854.4, 783, '60q22615500-2200-5-1z4--10--2', { high: 8 }], // 1717 N Wood: ribbed metal upper floor hangs over the entrance, corner window
  [-1858.1, 776.3, '20022012521-0--105-1z0--00--2', { high: 8 }], // 1719 N Wood: pale stone bands, set back top
  [-1899.8, 925.3, '200220000502182004-1z4--20--3', { gable: [7.9, 9.5, 2] }], // 1636 N Wood St Hse: small white gabled porch on brick posts
  [-1564, 1357.9, '20021500550-080104-1z20-10--3'], // 1630 W Beach: big round arch before the door, stone band, white eaves
  [-1578.7, 1357.6, '30c322-5500-0--0-4-1z0--00--1'], // 1634 W Beach: tall strips of glass over all floors
  [-1586.2, 1361.4, '20027012062202010d-1z11-00--2', { high: 8.701 }], // 1636 W Beach: small gable in the roof, pale stone bands, iron stair railing
  [-1608, 1361, '10s22411650-0--0-4-1z00-00--1'], // 1642 W Beach: scalloped blue shingles in the gable, iron fence
  [-1615.5, 1361.4, '10o26411650-0520-4-1z0--00--2', { hip: [6.9, 9.4, 92] }], // 1644 W Beach: dark skirt roof between floors, white porch railing
  [-1638.7, 1366.4, '209-2508500-0-5004-1z0--00--1'], // 1656 W Beach: wide black balconies, roof terrace, iron fence
  [-1722.2, 1359.4, '20321700150-080004-1z21-10--3'], // 1714 W Beach: ivy over the right side, white eaves, iron fence
  [-1719.3, 1398.8, '201320102122186005-1z0--00--4', { high: 11.4, roof: 0xc3c0b8 }], // 1715 W Beach: curved ornate cornice crest with finial on the bay
  [-1726.1, 1396.6, '201320100120020104-1z2--10--3'], // 1717 W Beach: double pale stone bands, heavy dark cornice, iron fence
  [-1730.3, 1360.4, '20621010150-086004-1z21-00-43', { gable: [7, 10.3, 91] }], // 1718 W Beach: green cloth awning, pale keystones, white eaves, iron fence
  [-1737.4, 1363, '20222502350-020004-1z11-10--2'], // 1720 W Beach: dark eaves, smooth orange front brick
  [-1752.4, 1362.8, '20611010150-020004-1z21300--2', { gable: [5.2, 8.8, 91] }], // 1724 W Beach: bright yellow door, white eaves, taller white boarded house behind
  [-1759.3, 1359.1, '202390050---180004-1z0--10--3'], // 1728 W Beach: dark brick entrance part with orange arch, black iron stairs and fence
  [-1766.9, 1361.7, '10p-2501650-0800-4-1z0--00--1', { gable: [6.3, 9.8, 91] }], // 1730 W Beach: steep gable, large side dormers, dark door with fan light
  [-1774.2, 1360.8, '20u16410450-020004-1z21a00--2', { gable: [4.7, 8.2, 91] }], // 1732 W Beach: painted dark blue with white window caps, wooden stairs
  [-1789, 1362.2, '203-1152350-080004-1z0--10--1', { gable: [9.2, 13, 91] }], // 1736 W Beach: low front cottage, taller boarded gable house behind
  [-1751.1, 1786.9, '2041f502350-020414-1z00-00--1', { gable: [6, 8.1, 92] }], // 1727 W Crystal: black iron balcony and long stairs, brick diamond in gable
  [-1758.8, 1786.3, '60o-22185---0--0-4-1z0--00--1'], // 1729 W Crystal: cream stucco upper part, grey block below, iron fence
  [-1768.1, 1788.7, '200-2710521-0--004-1z2--00--2'], // 1731-1733 W Crystal: black shutters, window box, iron fence
  [-1779.4, 1782.9, '200220100---0--004-1z2--00--3'], // 1735 W Crystal: iron arch over the garden gate, iron fence
  [-1793.5, 1784.1, '20432012012208-104-1z1--00--2'], // 1741 W Crystal: pale stone bands across the front
  [-1800.8, 1783.9, '20122410250-082004-1z01f00--2', { gable: [6.6, 8.4, 92] }], // 1743 W Crystal: white arched porch roof, small white bay window
  [-1808.1, 1786.6, '10j22411650-0820-4-1z01-20--1'], // 1745 W Crystal: black gabled porch roof on grey posts, scalloped gable boards, iron fence
  [-1836.6, 1784.6, '20032002550-0--804-1z0--00--1'], // 1755 W Crystal: recessed middle with green panels, pale stone base, raised brick piers
  [-2193.8, 1741.9, '202-2010500-0--004-1z2--00--3'], // 1938 W Crystal: orange front beside a yellow brick neighbor
  [-2202.3, 1738.9, '20032011000-086105-1z1--00-12', { high: 11.4 }], // 1942 W Crystal: pale stone bands, dark red awning, iron fence
  [-2298.8, 1744.4, '20022011021-0--104-1z0--00--2'], // 2004 W Crystal: long plain row of brick town houses, thin stone band
  [-2304.2, 1744.5, '20022011021-020004-1n1--10--2'], // 2006 W Crystal: great round arched window on the ground floor
  [-2315.7, 1746.5, '20022011021-020005-1z0--10--1', { high: 9 }], // 2012 W Crystal: great round arched window on the ground floor, iron fence
  [-2322.4, 1745.3, '20023001021-020004-1z0--10--1'], // 2014 W Crystal: great round arched window, iron stair railing, end of the row
  [-2352.9, 1744.5, '20q33505500-080005-1z1--10--2', { high: 9.3 }], // 2024 W Crystal: modern dark front, large black framed panes in one column
  [-2358.9, 1784.4, '20b-2502500-020004-1n1--10--2'], // 2027 W Crystal: huge window group, dark set back part at upper right
  [-2375.9, 1745.7, '2002201041220--104-1z2--00--3'], // 2032 W Crystal: heavy bracketed cornice, cream hoods joined by a band
  [-2383.7, 1745.3, '200120-0050-0--004-1z20-00--2', { gable: [4.5, 8.4, 91] }], // 2034 W Crystal: low cottage between taller houses
  [-2088.9, 1890.7, '500--7101---05-002-1z2--00d-3'], // 1905 W Division: brick pilasters, patterned brick between floors, black shop front
  [-2096.7, 1890.5, '5003-01001220--002-1z2--00--3'], // 1909 W Division: corner house, grey bracketed cornice, dark shop front
  [-2104.2, 1890.7, '5003-01001220--00281z2--00d-3'], // 1911 W Division: cut corner, heavy grey cornice, black shop front
  [-2130.9, 1889.4, '500--0125---08-002-1z1--00--2'], // 1919 W Division: pale stone shop front
  [-2137.7, 1888.6, '5053-1-0030-08-003-1na--00--2', { high: 14 }], // 1923 W Division: ground floor of pale stone tiles under dark brick
  [-2492, 1900.9, '5043-0--0---0--002h480--00---'], // 2105 W Division: deep recessed balconies over the shop
  [-2502, 1842.6, '5003-002070-02-002-481--00-72', { roof: 0xdcdad3, sells: 'liquor' }], // 2108 W Division: brick piers with round caps, small blue awning
  [-2576.3, 1853.5, '5083-0100--315-002-484--00--3'], // 2132 W Division: pale front, grey wooden boards on the ground floor
  [-2591.5, 1844.6, '5064-0---70-0--0022480--00---', { roof: 0xc3c0b8 }], // 2136 W Division: arched windows on the top floor, small posts on the parapet
  [-2598.9, 1844.8, '5064-0---70-0--0022480--00---', { roof: 0xc3c0b8 }], // 2140 W Division: arched windows on the top floor, small posts on the parapet
  [-2636.9, 1851.3, '20332702500-050000-480--10--2'], // 2152 W Division: pale smooth brick, balcony with flower boxes
  [-2099.5, 1625.3, '200117--500-0--005-1l0-a00---', { high: 4.5 }], // 1907-1909 W Ellen: white panelled garage door in a low brick wall
  [-2031.4, 1457.4, '200390400---020404-1z2--10--3'], // 1841 W Evergreen: large round arched window beside the door
  [-2126.5, 1494.7, '20032015021-12-104-1z0--00--2'], // 1928 W Evergreen: pale stone bands across brick and bay
  [-1816.6, 1966.1, '20722110100-0--104-1z2--00--3'], // 1750 W Haddon: red brick bands and red arches over windows, chimney
  [-1550.2, 1314.2, '20022010150-080004-1z24-00--3'], // 1625 W Julian: carved brackets under the gable, round arched attic window
  [-1557.5, 1314.3, '20617010150-0--404-1z21-00--2'], // 1629 W Julian: carved brackets under the gable, arched openings at the ground
  [-1564.6, 1315, '20012410050-0--004-1z20-00--3', { gable: [4.5, 7.3, 91] }], // 1631 W Julian: white bars on the lower sashes, vent in the gable
  [-1579.2, 1314.4, '20432008040-0--004-1z0--00--1'], // 1635 W Julian: iron balconies, round arched opening at the top
  [-1587, 1315.5, '20427310062212-404-1z01-00--4', { high: 8.701 }], // 1637 W Julian: dark slate mansard with dormer, iron fence
  [-1775.1, 1317.2, '20112412450-0--004-1z01-00--1', { gable: [4.5, 8, 91] }], // 1733 W Julian: white boards along the gable, ornate cap over attic window
  [-1804.7, 1318.2, '200220100123080104-1z2-a00--3'], // 1743 W Julian: bands of pale stone, dark brackets in the cornice
  [-1618.9, 1193, '206320120122126104-1zh--00--3'], // 1646 W Le Moyne: arched windows on top floor, bands of stone, iron fence
  [-1717.2, 1236.8, '20931412300-0--005-1z0--00--2', { high: 9.3 }], // 1713 W Le Moyne: two floors over a white garage, dark brick blocks at corner
  [-1741, 1194, '20032012550-0--004-1z0--00--3'], // 1720 W Le Moyne: round arched windows under small gables on the top floor
  [-1748.4, 1193.6, '202320085---0--004-1z0--00--2'], // 1722 W Le Moyne: tall narrow glazed strip, metal balcony
  [-1777.6, 1196.5, '10k-94--650-0504-4-1z0--00---', { gable: [6.9, 11.4, 91] }], // 1732 W Le Moyne: tiny cottage, dark stairs and balcony to a round arched door
  [-1777, 1235.9, '20022000050-0--004-1z20-00--3'], // 1733 W Le Moyne
  [-1783.8, 1234.5, '30c32205500-0-50-4-1z0--00--2'], // 1735 W Le Moyne: rough pale stone pier, dark steel balconies, brown brick inside
  [-1799.7, 1196.4, '20012410450-0--104-1z2--00--3'], // 1738 W Le Moyne: white bands of stone across the front
  [-1799.1, 1235.4, '205-9310050-081004-1z2--00--2', { gable: [8.4, 11.7, 89] }], // 1739 W Le Moyne: small house with shaped stepped gable between tall neighbors
  [-1821.1, 1236.7, '2042200011220-2004-1z2--00--3'], // 1747 W Le Moyne: pale cornice with brackets, white columns at the porch
  [-1732.8, 1234.2, '20922410450-0--004-1z21-00--3', { gable: [7, 9.5, 91] }], // 1717 W Le Moyne St: grey painted front with bright white hoods, wide eaves
  [-1621, 1064.9, '500--0120---02-002-361--00--2'], // 1647 W N: pale stone strip around wide windows, white rain pipes
  [-1743.5, 1065.6, '5054-502500-02-002-360--00--1', { roof: 0xc3c0b8, sells: 'gallery' }], // 1721 W N: black metal panels around windows of middle floors
  [-1816.6, 1066.1, '5043-500012012-002-364--00--4', { roof: 0xdcdad3, sells: 'tavern' }], // 1745 W N: black wooden bay at the corner over a recessed shop
  [-1853.2, 1025.7, '509--042000-0--002-1z0--00--2', { roof: 0xdcdad3, sells: 'tailor' }], // 1754 W N: dark grey brick, pale stone frames around windows
  [-1995.1, 1067.7, '5004-042500-02-002-361--00--2', { roof: 0xdcdad3, sells: 'gym' }], // 1837 W N: pale stone strip at left with small round balconies
  [-2126.9, 1089.4, '10y--3-5500-0--0-22360--00--1'], // 1913 W N: open pavilion with a roof of glass and white steel
  [-2315.8, 1079.1, '5003-010112205-002c360--00--4'], // 2009 W N: corbelled brick at top, red painted ground floor
  [-2432.9, 1077.1, '5062-111500-0--0022360--00d-4', { roof: 0xdcdad3 }], // 2045 W N: brown brick panels over windows, black shop front
  [-2614.7, 1086.2, '60q2-601500-0--8-2-360--00--4', { roof: 0xdcdad3, sells: 'gallery' }], // 2139-2141 W N: modern, grey slate panels over pale stone base
  [-2654.5, 1085.1, '10m--103500-08-0-2-360--00--3', { sells: 'realty' }], // 2153 W N: modern, wood block beside grey slate panels, scattered small windows
  [-2662.6, 1084.3, '50b--302570-05-002-360--80--3'], // 2155 W N: large wall of glass blocks at the ground floor, round clock
  [-2724, 1043.2, '204-10100--2120004-364--10--5'], // 2208-2210 W N: ground floor of tan brick, brick pilasters, middle bay window boarded brown
  [-2720.3, 1088.4, '50b3-411521-02-0022360--00--4'], // 2209 W N: painted front, red brick base under shop windows
  [-2806.3, 1046.5, '5004-502500-0--002-360--00--2', { sells: 'bank', round: true }], // 2234-2238 W N: glazed corner tower with metal panels, deep balconies on the left
  [-2864.2, 1094.5, '501--0025---0--802-360--00--3', { roof: 0xdcdad3, sells: 'noodles' }], // 2255 W N: wide modern block with brick piers and pale stone base
  [-2872, 1046.4, '5004-502500-0--002-360--00--1', { roof: 0xdcdad3, sells: 'clothes' }], // 2256 W N: glazed strip with black metal panels up to a glass top
  [-2871.6, 1090.4, '501--0025---0--802-360--00--3', { roof: 0xdcdad3, sells: 'restaurant' }], // 2257 W N: wide modern block with brick piers and pale stone base
  [-1750.6, 1066.8, '5053-312500-05-002-360--00-d1', { roof: 0xdcdad3 }], // 1723 W N Ave: top floor set back, black awning, side door at left
  [-2860.8, 1048.2, '5004-502500-0--002-360--00--1', { roof: 0xdcdad3, sells: 'hair' }], // 2254 W N Ave 2W: open balconies on three floors, tower with black metal at right
  [-1583.2, 1144.1, '20622100150-0--004-1z21-00--3'], // 1635 W Pierce: deep dark eaves
  [-1598.2, 1147.7, '20622410150-0--004-1z21-00--3', { gable: [6.6, 8.4, 91] }], // 1639 W Pierce: narrow window in the gable
  [-1606.2, 1108.8, '10n22210550-3800-4-1z0--10--3', { hip: [7, 8.8, 91] }], // 1642 W Pierce: turret, small balcony, arched entrance, iron fence
  [-1717.6, 1146, '20535012021-080004-1z1-a00--2'], // 1713 W Pierce: white door, heavy rough stone lintels
  [-1727.4, 1146.9, '201323100122181004-1z0--00--3'], // 1717 W Pierce
  [-1771.4, 1151.1, '20522610-50-080004-1z21-00--3', { gable: [8.9, 12.5, 91] }], // 1731 W Pierce: old wooden shop front at the ground floor
  [-1778.7, 1152.6, '20124010000-080004-1z2--00--2'], // 1733 W Pierce
  [-1800.7, 1150.9, '20139115030-020004-1z1--00--2'], // 1739 W Pierce: narrow tower at left, white boards on side, roof terrace
  [-1816.1, 1106, '20025711500-020404-1z0--00--1'], // 1744 W Pierce: brick with dark specks, small iron balcony, roof terrace
  [-2113.6, 1684.5, '204320000---18-004-1z0--00--3'], // 1913 W Potomac
  [-2180.7, 1684.4, '201323100---12-104-1z0--00--3'], // 1937 W Potomac: stone bands round the bay
  [-2286.4, 1646.7, '20028010000-080c04-1z0--10--4'], // 2002 W Potomac: two large round stone arches at ground floor, corner house
  [-2255.8, 1454.8, '2002201106220--004-1z03-00--3', { roof: 0x4f5357, high: 8.001 }], // 1961 W Schiller: slate mansard, pointed turret, steep gable dormer, white wooden bays
  [-1560.2, 817, '60p22118500-0210-4-1z0--00--1'], // 1624 W Wabansia: small balcony with iron rail, grey garden wall
  [-1594.9, 820.2, '20422412250-020004-1z00-00--1'], // 1636 W Wabansia: round vent in the gable, tall arched window
  [-1602.1, 820.3, '10o23412650-0200-4-1z01-00--1'], // 1638 W Wabansia: white stairs, bay with small dark roof
  [-1609.4, 820.5, '10n224156---0200-4-1z0--00--1'], // 1640 W Wabansia
  [-1624, 820.6, '10k-24416---2200-4-1z0--00--1'], // 1644 W Wabansia: round arched door
  [-1633.7, 820.7, '10m23415250-0--0-4-1z00-00--1'], // 1648 W Wabansia: large half round window in a steep curved gable
  [-1688.2, 821.7, '20b26500550-080004-1z2-d10--3'], // 1700 W Wabansia: black timbered gable, black shutters, flower boxes, round-headed middle window
  [-1710.9, 823.5, '10j22512250-0220-4-1z00-00--1'], // 1708 W Wabansia: dark timber strips, sloping porch roof, iron fence
  [-1746.8, 822.2, '204-2002000-0--004-1z0--00--1'], // 1720 W Wabansia: pale stone frame around tall windows of both floors
  [-1796.3, 865.1, '30c21202030-0500-5-1z0--10--1', { high: 7.9 }], // 1737 W Wabansia: rough stone blocks like a castle, arched entrance
  [-1804, 826.8, '30c22201140-0500-5-1z0--10--3', { high: 8.7 }], // 1738 W Wabansia: wide front, red brick panels at the top, iron fence
  [-1811.5, 826.6, '20223001550-080004-1z00-00--1', { gable: [7, 10.5, 91] }], // 1742 W Wabansia: modern plain gable with stone coping
  [-1819.7, 823.3, '20927000040-080405-1z2--00--3', { high: 8.8 }], // 1744 W Wabansia: round window in the middle of the upper floor
  [-1832.9, 825.1, '20521503500-050005-1z0--00--2', { high: 8.5 }], // 1748 W Wabansia: modern, glass balcony under a flat overhanging roof
  [-1833.5, 864.5, '204223001---020005-1z2--00--2', { high: 9.1 }], // 1749 W Wabansia: round arched openings at the ground floor, iron fence
  [-1840.1, 825.4, '10j1c410650-0204-4-1z20-00--2', { gable: [5.9, 10.1, 92] }], // 1750 W Wabansia: dark wooden stairs and landing to the upper floor
  [-1863.8, 823.3, '60k2-405500-0--0-2-1z0--00--2'], // 1758 W Wabansia: long bare wall, dark metal storey set back
  [-1891.5, 821.9, '10y22310650-0--0-4-1z00-00--1', { gable: [7, 9.3, 91] }], // 1800 W Wabansia
  [-1912.7, 864.7, '10o12212650-0200-4-1z0--00--1', { gable: [4, 6.9, 91] }], // 1809 W Wabansia
  [-1934.5, 869.1, '60q21411500-0--0-4-1z0--00--2'], // 1815 W Wabansia: upper floor set back behind terrace with black rail
  [-1943.4, 830.1, '60j22418550-0800-4-1z00-10--2', { gable: [6.6, 8.3, 91] }], // 1816 W Wabansia: black iron balcony, arched entrance, white fence
  [-1942.2, 866.6, '206221003---020005-1z2--10--3', { high: 8 }], // 1819 W Wabansia: mottled brick, iron window rail with plants
  [-2007.7, 829.9, '206-2000100-0--004-1z2--00--3'], // 1838 W Wabansia: pale keystones, grey metal rooftop storey set back
  [-2015.3, 828.3, '200223000120-21004-1zg--00--3'], // 1840 W Wabansia: dark heavy cornice with brackets
  [-2013.9, 869.2, '10o22111650-0210-4-1z00-20--1'], // 1841 W Wabansia: steep gabled roof over the entry
  [-2022.7, 828.1, '20022412200-12-104-1z0--00--2'], // 1842 W Wabansia: large round arched windows, white stone band
  [-2035.8, 865.2, '50a2-4100---0--002-1z2--00--2'], // 1849 W Wabansia: large old shop window with white base
  [-2060.3, 830.3, '20032010030-020004-1z2--00--3'], // 1856 W Wabansia: stepped parapet with small attic window, corbelled brick
  [-2108.2, 870.6, '20022010330-082005-1z2--00--2', { high: 7.2 }], // 1905 W Wabansia: sloping porch roof of green metal, iron fence
  [-2116.5, 827.9, '10j24401550-0200-4-1z00-00--3'], // 1908 W Wabansia: curved balcony in the middle, stairs that turn
  [-2123.1, 869.9, '20222705500-080004-1z1--10--2'], // 1911 W Wabansia: modern front, dark flat canopy over the entry
  [-2137.6, 872.9, '20421505500-080005-1z1--10--2', { high: 7.9 }], // 1915 W Wabansia: modern plain cube, thin flat roof above, scattered windows
  [-2195.6, 824.3, '200270130---022c04-1z0--00--4', { high: 8.8 }], // 1934 W Wabansia: arched corner porch on stone columns, pale stone base, corner house
  [-2398.4, 876.3, '201220000---020804-1za--00--3'], // 2035 W Wabansia: pale stone ground floor under brick
  [-2404.7, 875.9, '20621102500-050004-1z0-d10--1'], // 2037 W Wabansia: large factory-like window over a wide double door
  [-2115, 870.4, '10r32505500-0--0-4-1z0--00--1'], // 1909 W Wabansia Ave: plain black box, light concrete wall at the ground floor
]);
