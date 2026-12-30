import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-1072.4, 692.4, '701113---00-0--004-1z0--00--', { high: 4.5 }], // -: one large painted gate, thin iron fence on the roof
  [-1082.8, 712.4, '70122305500-0--000-1z0--00--'], // -: low long brick building with chimney
  [-1263.7, 2072.5, '20542002021222-104-1z4--00--'], // -: bays with pale stone bands, set back top
  [-1407.9, 1012.3, '60j4-402500-02-0-2-360--00--'], // -: white frame, deep balconies with glass rails on every floor
  [-1414.5, 2266.6, '504--011000-0--003-1z0--00-1', { high: 14 }], // 957 N Ashland: narrow tower, pale stone frames, dark red awning
  [-1436.6, 1372.1, '5063-1003---0--012-1z0--00--'], // 1421 N Ashland: small stone diamonds between the windows, closed shutters below
  [-1445.8, 928.1, '10p--150650-05-0-2-362--00a-', { sells: 'nails' }], // 1635 N Ashland: dormer on the roof, white shop front, dark awning
  [-1450.6, 809.1, '20632101300-0--004-1z0--00--'], // 1701-1713 N Ashland: corner house, iron balconies on the redder side
  [-1501.2, 801, '500--400450-0--002-362--00--', { sells: 'gym' }], // 1708 N Ashland: pale ornate caps over the windows, big trees
  [-1446.3, 749.7, '20032000050-0--005-2x2--00--', { high: 11.4 }], // 1725 N Ashland: stands alone, top window under a small pointed gable, pale stone top
  [-1384.8, 1279.8, '200334121---181104-1z0--00--'], // 1450 N Bosworth: white stone bands and keystones, row of brick teeth above ground floor
  [-1384.1, 1019.8, '20022010050-0--004-1z21-00--'], // 1602 N Bosworth: corner house, long side of pale brick, dormers in pale boards
  [-1142.4, 1408.9, '10p351125---2510-4-1z0-a80--'], // 1405 N Cleaver: orange brick bay below grey shingles, white door, glass block strip
  [-1142.5, 1397.7, '10p354126---0810-4-1z1--00--'], // 1409 N Cleaver: left part tan brick, right part grey siding, black stair rail
  [-638.2, 1861.4, '10j-2411600-0--0-4-0x0--00--'], // 1177 N Elston: bridge keeper's cabin on a concrete pier, outside steel stairs
  [-985.7, 1137.8, '200190-0150-02-004-1v21-00--'], // 1526 N Elston: side wall covered with ivy, trees all around
  [-1072.1, 977.7, '60o--4--500-0--0-2-360--00--'], // 1600 N Elston: low box on a base of pale stone
  [-1276.2, 1594.7, '201-2010450-080004-1z2--00--', { gable: [10.9, 13.9, 2] }], // 1314 N Greenview Ave 2: ornate pale window caps, narrow old front
  [-736, 1195.9, '204223---00-0--000-1z0--00--'], // 1501 N Magnolia: bricked up windows, almost blind wall, factory corner
  [-956.4, 2158.3, '20522412550-0--004-1z0--00--', { roof: 0x6a5849, round: true }], // 1019-1025 N Milwaukee: wide roof overhang, plain wall, iron fence
  [-976.9, 2145.4, '20522412550-0--004-1z0--00--', { roof: 0x6a5849, round: true }], // 1027-1033 N Milwaukee: wide roof overhang, plain wall, iron fence
  [-1001.8, 2124.2, '20522412550-0--004-1z0--00--', { roof: 0x6a5849, round: true }], // 1035-1041 N Milwaukee: wide roof overhang, plain wall, iron fence
  [-1078.5, 2058.1, '20522415550-0--004-1z0--00--', { roof: 0x6a5849, round: true }], // 1059-1075 N Milwaukee: wide roof overhang, almost blind wall, iron fence
  [-1136.6, 2003, '20512412550-0--004-1z0--00--', { roof: 0x6a5849, round: true, hip: [5.5, 6.8, 0] }], // 1091-1095 N Milwaukee: one side in white stucco, iron fence, chimney
  [-1194.6, 2024.5, '30e220000---0--0-0-1z2--00--'], // 1110 N Milwaukee: tall half columns between the windows, like an old bank
  [-1186.6, 1964.4, '10j-2415550-0--0-4-1z0--00--', { roof: 0x6a5849, round: true, hip: [5.8, 7.1, 180] }], // 1113-1125 N Milwaukee: terrace with wooden rail on a brick wall
  [-1372.9, 1805.9, '30i2-2505---0--0-281z2--00--'], // 1205 N Milwaukee: glazed tiles, rolling shutter, narrow windows
  [-1008.7, 2001.2, '10k22302550-0--0-4-1z0--00--', { roof: 0x6a5849, round: true }], // 1113-1121 N Noble: pale front with brick sides, wide roof overhang, iron fence
  [-1063.6, 1991.6, '20232010521-0--004-1z0--00--', { high: 11.4 }], // 1118 N Noble: pale panels between the windows of the floors, large block
  [-1031.8, 1453.3, '201413100---020004-1z2--10--'], // 1359-1361 N Noble: corner house, brick chimney with small arch on the front
  [-817.1, 2134.3, '706--1---00-0--002-1n0--00-8'], // 1029 N Throop: dark blue awnings, nearly blind wall
  [-1021.4, 666.5, '701123-5500-0--000-1z0--80--'], // 1700 N Throop: work hall with windows of glass blocks, wooden fence in front
  [-1237.6, 2230.5, '2002c010050-120404-1z02a10--'], // 1460 W Augusta Boulevard: white double door, red wooden stairs, ornate stone bay
  [-1527.1, 1360.1, '20723411550-021004-1z11-00--'], // 1618 W Beach: yellow front, white roof boards, iron fence
  [-1220.7, 1460.2, '10q22411650-0--0-4-1z01-00--'], // 1451 W Blackhawk
  [-1235.1, 1461.7, '10z11410500-0--0-0-1z0--00--'], // 1457 W Blackhawk: dark red boards below brick, recessed corner
  [-981.4, 2079.6, '10j-3412550-0--4-4-1z0--00--', { roof: 0x6a5849, round: true, hip: [5.7, 7, 1] }], // 1345-1347 W Cortez: white upper box over a dark brick base, iron fence
  [-1166.6, 2121.1, '20232012250-050004-1z00-10--', { gable: [9.3, 10.6, 92] }], // 1436 W Cortez: corner blocks of pale stone, round arched stair windows, arched door
  [-1201.5, 2169, '30g264025---0820-5-1z1--00--', { high: 8.6 }], // 1451 W Cortez: metal awnings over the windows, thin layered stone facing
  [-1308.8, 2124.4, '20342008021-250004-1z0--10--'], // 1518-1520 W Cortez: roof terrace with iron rail, set back top floor, iron balconies
  [-973.3, 1750.9, '10o294106---0804-5-1z2--10--', { high: 8 }], // 1363 W Crystal: white fan ornaments over windows and door, white stairs, vines
  [-989.2, 1751.2, '20022000450-08-004-1z21-00--', { gable: [9.7, 14, 90] }], // 1367 W Crystal: pale ornate window caps, wooden stairs at the right
  [-1395.2, 1881.3, '30h2-450021-0--0-2-1z0--00--'], // 1541-1543 W Division: white ornate low front with columns between the windows
  [-1430.9, 1885.6, '60l--7--500-0--1-221z0--00-0'], // 1553-1555 W Division: red metal awning, red band at the top
  [-1032.4, 1517.7, '5002-0104---05-002-1z2--00--'], // 1370 W Evergreen: cream boards over a boarded shop front, darkred double door, iron fence
  [-1040.3, 1515.3, '5003-0104---05-002-1z2--00--'], // 1372 W Evergreen: corner shop with cream boards and small terrace, dark red double door
  [-1342.1, 1984, '40742001021-0--004-1z0--00--'], // 1521 W Haddon: dark iron balconies
  [-1371, 1972.8, '20542105500-0-0004-1z0--10--'], // 1531 W Haddon: grey concrete frame round large panes, open terrace on third floor
  [-883.7, 1058.1, '501--5---00-0--102-1z0--00--'], // 1301-1307 W N: black band across the top, garage gates
  [-969.5, 1055.3, '60j--7--500-0--1-221v0--00--'], // 1333 W N: white with broad red stripes
  [-1076.9, 1652.6, '200-23100---0--000-1z0--00--'], // 1407 W Potomac: ground floor closed with pale panels
  [-1185.9, 2069.8, '60o411525---0201-4-1z1--10--'], // 1443 W Thomas: bands of glass and grey panels, door in a pale brick frame
  [-1212.2, 2069.6, '200270104---080404-1z2-010--', { high: 8.8 }], // 1453 W Thomas: red door, pale stone caps, iron gate
  [-1333.6, 2031, '20032000000-080105-1z2--10--', { high: 13.2 }], // 1526 W Thomas: tall narrow windows, pale stone bands between the floors
  [-1388.8, 2074.2, '20131015550-050204-1z00-10--', { gable: [10, 12.6, 91] }], // 1545 W Thomas St 1: round arch over the door, pale stone quoins, very narrow
  [-1369.3, 2027.2, '20a32505500-0--004-1z0--00--'], // 1538 W Thomas St 3: modern dark box with very large window and balcony
  [-1423.7, 816.1, '10s22412650-0--0-4-1z01-00--'], // 1544 W Wabansia: cream scale shingles in the gable, long blue side wall
]);
