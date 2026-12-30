import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [556.6, -34.6, '30c3125826000500-4-3e03710--5', { high: 11.401 }], // -: tall pilasters, roof balustrade, blue doors and windows, tall evergreens at both ends
  [632.5, -31, '30g--1-3000-0--0-2-3e0--00--2'], // -: low rough stone block with two narrow windows beside a larger mansion
  [829.7, -476.6, '60p3-1-5500-05-0-2-3e0--00--1'], // -: modern concrete frame, full glass, recessed balconies on the left
  [855.8, -441.1, '5004-7-001221--002-3e4--00--e', { sashes: 'B 1 1 1 B 1 B 1' }], // 2300-2310 N Clark: round-arched top windows, arched doorways, ornate bays, deep corbelled cornice
  [693.3, 34.3, '404-20--540-0--804-2y0--00---', { kind: 'courtyard' }], // 2048 N Cleveland: wide apartment block, stone arches on the ground floor, curved gable
  [699.3, 17.3, '200320-04---125104-2y0--00--3', { sashes: 'B' }], // 2052 N Cleveland: black iron balconies beside the bay, cream bands across the bay
  [700.2, 5.7, '5014-0100--212-10223e4--00--8', { round: true }], // 2056-2058 N Cleveland: cream metal bays with dark bands, arched ornament in the middle
  [704, -48, '20521302500-0--004-2y0--00--2'], // 2104-2110 N Cleveland: plain modern brick box with slanted corner, one tall window strip
  [1005.1, -596.6, '40937002300-0--404-3e0--00--4', { round: true, kind: 'courtyard' }], // 2355 N Commonwealth: big chimney in the middle of the front, small iron balconies, pale stone corners
  [56, 715.7, '20028000000-020004-362-f10--2'], // 1727 N Dayton: double wooden door, stairs with black iron rail
  [12.9, 701.4, '200320-00---050000-362--00--3'], // 1732 N Dayton: grey ground floor under a heavy cornice, corner house, long side wall
  [17.9, 662.5, '201-23---00-0--004-360--00---'], // 1800-1808 N Dayton: almost windowless brick wall behind iron fence and trees
  [49.3, 663.4, '200-1710500-0--004-372--00--2'], // 1801 N Dayton: set-in balconies at the left corner, plain modern brick
  [530.8, -469.7, '5002-001030-0--102-0q0--00d-4', { sashes: '2 2 2 2' }], // 2317 N Geneva Terrace: wide band of black windows, small raised crest in the parapet
  [539.7, -478.4, '200-20015---0--104-0q0--00--4'], // 2321 N Geneva Terrace: loft-like front, black metal posts, frosted ground floor windows, stone bands
  [170.3, 714.1, '50a--5---00-05-00222x0--00---'], // 1727 N Halsted St: set far back behind a patio, black brick walls, ivy, iron gate
  [848.9, -44, '2043251101200--004-3e0--00--2'], // 2105 N Hudson: black cornice below a plain brick parapet
  [537, -24.1, '60n-115051200200-4-3e2-c10--2', { roof: 0x77726a, sashes: '1 1' }], // 2101 N Larrabee: overhanging beige upper floor over red brick, wooden garden fence
  [533.3, -39.8, '200287---00-021004-3e0--00---', { roof: 0x77726a, round: true }], // 2105 N Larrabee: nearly blank brick wall, sloping side edge, outside stair to upper door
  [548.6, -107.7, '200-23--500-0-5004-3e0--00---', { roof: 0x77726a, round: true }], // 2127-2135 N Larrabee: wooden balconies set between plain brick blocks
  [532, -166.6, '60n-125051210800-4-3e2-c10--2', { roof: 0x77726a, sashes: '1 1' }], // 2145 N Larrabee: overhanging upper floor, brick side pier, high wooden fence
  [531.3, -175.8, '60n-125051210800-4-3e2-a10--2', { roof: 0x77726a, sashes: '1 1' }], // 2151 N Larrabee: overhanging upper floor, brick side piers, wooden fence, low stone wall
  [622.9, -77, '200-2703500-051004-2y0--00--1', { roof: 0x77726a, round: true }], // 2122-2134 N Lincoln: nearly blank brick wall, outside iron stair, green metal roof edge
  [633.4, -129.9, '200-37---00-051004-2y0--00---', { roof: 0x77726a, round: true }], // 2139-2149 N Lincoln: nearly blank brick wall with sloping edge, lower wing on the right
  [586.2, -103.6, '200-27--500-055004-2y0--00---', { roof: 0x77726a, round: true }], // 2140-2148 N Lincoln: two blank brick blocks with balconies set in between, ivy
  [542.8, -163.9, '200297---00-020004-2y0--10---', { roof: 0x77726a, round: true }], // 2170 N Lincoln: nearly blank brick wall, outside iron stair, metal roof edge
  [607.4, 444.8, '201470000---080005-36g-d00--2', { high: 15.501 }], // 1846 N Mohawk: small stone gable over the door, balcony on the third floor
  [351.3, -493.1, '20022700100-0--001-0q2--00--2', { high: 7.4 }], // N Orchard: blank ground floor, roof terrace with iron railing, iron fence, coach house
  [301.5, 234.8, '200330-00---052004-362--00--3'], // 1964 N Orchard: pale columns at the door, low brick piers and iron fence
  [298.2, 227.4, '200-10000---080004-36o--00--4'], // 1968 N Orchard: ground floor of pale stone, brick fence posts, iron fence
  [296.9, 219.9, '200-10100---020004-368--00--4'], // 1970 N Orchard: ground floor of pale stone, flower boxes, brick fence posts
  [282.4, -363.2, '30c2621006230204-4-3e22-10--3', { roof: 0x7e8690, sashes: '1 1 1', high: 10.6 }], // 2248 N Orchard: curved stone dormer, iron balcony at middle window, arched french windows below
  [282.8, -354.4, '30c2820006230204-4-3e21-10--3', { roof: 0x8d949a, sashes: '1 1 1', high: 10.6 }], // 2248 N Orchard: curved stone dormer, wide arched ground floor window, small iron window grilles
  [331.2, -466.1, '30e37000050-2204-4-3eg--10--2'], // 2317 N Orchard: small pointed gable over the right half, round ornament over the door
  [333, -477.9, '20522500100-12-004-3e0--00--4'], // 2319 N Orchard: black metal bay, large round window on the left, high black fence, worn paint
  [334.2, -486.5, '20029501550-020104-3e1--10--2'], // 2323 N Orchard: heavy black cornice with parapet above, toothed brick band
  [335.8, -495.9, '20025000150-051404-3e0--00--3'], // 2325 N Orchard: two small gables with white wooden trusses, iron fence
  [996.7, 0.6, '20027010050-38-504-3e02-00--5', { gable: [9.5, 14.9, 91] }], // 2052 N Orleans: pointed corner turret, big chimney, pale stone bands, steep gable
  [1029.5, 4.3, '20141002500222-004-3e4--00--2'], // 2057 N Orleans: large glass and black metal bays, pale lower wall
  [938, 6.1, '20141012330-240004-3e0--10--5'], // 2055-2059 N Sedgwick: two wings with tiled edge around a recessed middle, pale stone door frame
  [895.4, -268.5, '20632000021-020004-3e2--10--3'], // 2212-2214 N Sedgwick: round arched window on the top floor
  [891.9, -289.8, '201330100122081104-3e2--00--3'], // 2218 N Sedgwick: pale stone bands across the front
  [889.2, -297, '207415015120050004-3e0--10--4'], // 2220-2222 N Sedgwick: round arches on the ground floor, black cornice
  [890.2, -308.3, '20032410000-0--004-3e0--00--4'], // 2224 N Sedgwick: long plain brick wall with few windows
  [872.2, 209, '30d2c000500-1804-4-360-d00--3', { sashes: 'B 1' }], // 415 W Armitage: black iron stairs, first floor windows arched
  [849.3, 208.4, '2072c1101---080404-362--10--3'], // 423 W Armitage: wide black stairs, low brick wall in front, black window surrounds
  [841.5, 207.6, '5003-0101---02-0021362--00-d3', { round: true }], // 425 W Armitage: green door and green shop base, black awning, raised brick strips
  [753.7, 171.9, '200390101---080404-1s2--00--3'], // 452 W Armitage: row house, cream arched caps, black iron stairs and fence
  [712.2, 170.4, '200480000123020104-362-c10--3', { sashes: '1 1 1' }], // 500 W Armitage: corner house, pale stone bands, right part stands slightly forward, raised brick planter
  [703.5, 172.8, '200480000123020104-362-c10--3', { sashes: '1 1 1' }], // 502 W Armitage: pale stone bands, right part stands slightly forward, wide window on top
  [696, 168.7, '200480000123080104-362-c10--3', { sashes: '1 1 1' }], // 506 W Armitage: pale stone bands, left part stands slightly forward, wide window on top
  [379.5, 220.2, '30e310125---2800-4-36h--10--2'], // 645 W Armitage: large white grid windows, brick gate piers, iron fence
  [373.2, 220.3, '204320125---0--004-360--00--1'], // 647 W Armitage: large white grid window at top, brick gate posts
  [366.3, 220.5, '206310125---080004-36h--10--1'], // 649 W Armitage: white grid windows, brick gate posts
  [144.6, -428.6, '20b324-0000-380004-2x0--10--4'], // 750 W Belden: pointed turret roof over the bay, arched entrance
  [1080, -35.7, '30f35700050-1220-4-3e0--00--4'], // 310 W Dickens: right half of a double house, rough brownstone, red brick top, balcony on bay
  [987.2, 4.8, '20541012540-222004-3eh--00--2'], // 343 W Dickens: raised brick parapet, narrow recessed stair part on the left
  [979.4, 6.5, '209294001122180404-3e0--10--4'], // 345 W Dickens: grey painted, white bracketed cornice, white keystones, arched light over double door
  [971.4, 4.6, '200310100123020104-3eg-700--3', { sashes: '1 1 1' }], // 347 W Dickens: pale stone bands, left part lower and set back, pale surround of door
  [957.8, -44.7, '20038702070-022c04-3e1--00--2', { sashes: '1 3' }], // 350 W Dickens: round top floor windows, brick pier with pointed cap, rough red stone base
  [956.9, 4.4, '30d45000570-1404-4-3e0-d10--a', { sashes: 'B 1 1 1 1 B' }], // 351-353 W Dickens: bays rise like towers over the roof, arched stone doorway
  [950.6, -36.7, '202416005121120004-3e4--10--4'], // 354 W Dickens: full-height bay of green copper with ornament, heavy dark green cornice
  [939.6, -35.8, '204450000122360c05-3e4--10--8', { high: 15.8, round: true }], // 358 W Dickens: round corner turret, second pointed bay on the right, green copper cornice, stone base
  [680.4, 8.9, '206-1105530-0--004-2y0--00--2'], // 509 W Dickens: round window and small tower piece at the middle
  [642.2, 19.8, '20322711500-0--004-3e0--00---', { roof: 0x77726a, round: true }], // 523 W Dickens: black box balconies over a brick garden wall
  [641, 13.5, '206-2411530-0--004-3e0--00--1', { roof: 0x77726a, round: true }], // 525 W Dickens: row house, dark box balcony, raised chimney block, brick garden wall
  [641.2, 7.6, '206-2411530-0--004-3e0--00--1', { roof: 0x77726a, round: true }], // 527 W Dickens: row house, dark box balcony, raised chimney block, brick garden wall
  [641.4, 2.2, '20422313500-0--004-3e0--00--1', { roof: 0x77726a, round: true }], // 529 W Dickens: nearly blank brick wall with one slit window, notch in the roof edge
  [608.3, -28.5, '10y21305500-0200-4-3e1--10--2', { roof: 0x77726a, round: true }], // 532 W Dickens: dark wood and glass front between brick side walls
  [601.8, -28.4, '2013c010100-020404-3e2-710--3'], // 534 W Dickens: blue door, broad stone stairs, cream arched caps
  [594.5, -39.9, '60j22415550-0--0-4-3e00-00--1', { gable: [6.7, 8.7, 91] }], // 538 W Dickens: gabled grid window in green metal roof, high white garden wall
  [600.2, 6.3, '20437010000-0--404-3e2--00--3'], // 539 W Dickens: long corner apartment house with open porches at the corner
  [587.2, -32.3, '10o21410650-1250-4-3e41000--4'], // 540 W Dickens: carved white porch over red door, bracketed steep gable
  [578.9, -35.4, '30c33208521-0500-4-3e0--10--3'], // 544 W Dickens: iron window rails, lanterns at the door, stone gate piers
  [580.3, 6.7, '200350000120181404-3eg--00--5'], // 545 W Dickens: dark bracketed cornice, corner house
  [569.3, -35.3, '30c3221826000--0-4-3e01-00--3', { high: 11.601 }], // 546 W Dickens: grey slate mansard with one round dormer, iron window rails, stone gate piers
  [558.5, 9.4, '10y-2305500-0--0-4-3e0--00--1', { roof: 0x77726a, round: true }], // 549 W Dickens: glass front between brick walls, balcony rails, wooden garden fence
  [540, 9.8, '60n-115051210800-4-3e2--10--2', { roof: 0x77726a, sashes: '1 1' }], // 555 W Dickens: upper floor juts over red brick ground floor, brick side walls
  [534.5, 12.1, '10y-2305500-0--0-4-3e0--00--2', { roof: 0x77726a, round: true }], // 557 W Dickens: glass front between brick side walls, balcony rails, wooden garden fence
  [507.1, 11.8, '201-20025---0--004-3e0--00--1', { roof: 0x77726a, round: true }], // 601 W Dickens: big glass front between brick side walls, high wooden fence
  [94.6, 14.7, '5002-7005---0--002q2x2--00-13', { roof: 0xc3c0b8 }], // 801-807 W Dickens: dark red awning round the corner, arched side door on the left
  [1031.4, -588.6, '402710020402146004-3e4--00-d6', { round: true, kind: 'courtyard' }], // 325 W Fullerton Parkway: zigzag front, pale stone corners and two lowest floors, black entrance awning
  [388.5, -637, '20432018000-0--004-1u0--00--3'], // 634 W Fullerton Parkway: small black iron balconies in the middle, stone frames
  [380.9, -639.5, '200224125502180004-1u4--10--2', { hip: [7, 10.1, 95] }], // 636 W Fullerton Parkway: slate roof, white round bay, two arched windows, stone arch over door
  [361.8, -643.5, '20022412150-021004-1u10-00--2', { gable: [7, 10.4, 90] }], // 642 W Fullerton Parkway: bright red paint, white wood in the gable
  [348.5, -638.7, '20632002321318-005-1u4--00--3', { high: 12.6 }], // 646 W Fullerton Parkway: small metal bay window on the left, shallow brick arches
  [164.1, 666.4, '20321010200-020005-360--10--4', { high: 7.9 }], // 752 W Willow: tall windows in arched brick fields, ornate metal gate, wide old utility building
  [70.2, 662.8, '200-1713500-0--004-370--00--2'], // 818 W Willow: plain brick wall with chimney block and round vents, balconies at the side
  [57.5, 664.9, '201383100122122404-370--00--4'], // 820 W Willow: broad pale stairs between brick piers, dark flat porch roof
  [-1.7, 671, '200244125002120404-374--00--4'], // 838-844 W Willow: row of four townhouses, each a small white bay window, iron fence
  [-21.3, 665.9, '30e21022021-0510-4-360-420--1'], // 848 W Willow: temple-like front with small columns, round pediment over green door, brick sides
]);
