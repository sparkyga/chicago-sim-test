import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-1301.4, -1208.8, '20032711500-0--004-360--00--3'], // -: garden wall of brick and wooden fence before ground floor
  [272.3, -1356.8, '209-1103500-020000-3e0--00--2'], // -: low plain building, wooden pergola on the roof, wooden fence
  [-1429.3, -794, '209220------0--104-290--00---'], // 2502 N Bosworth: corner house, pale stone band between floors
  [710.2, -841.8, '60p--1--500-02-0-2s370--00---'], // 2471-2479 N Clark: colourful mural on the front wall
  [508.5, -1127.7, '60r--5--500-05-0-223g0--00---'], // 2622 N Clark: low hut set back, tall yellow sign pylon
  [505.3, -1240.9, '4043-000070-0--102-3g0--00d-7'], // 2653-2665 N Clark: long corner block, stone band over the shops
  [-1604.7, -599.2, '5044-310300-05-0024290--00-06'], // 2401-2409 N Clybourn: rounded corner bay on a sharp street corner, red awning
  [-1817.6, -813.9, '20711151500-0-1004-1o0--00--2'], // 2511 N Clybourn: long low building, flat overhang over the entrance
  [10.4, -1186.6, '200270001600-82005-2903d00--3', { high: 8.701 }], // 2655 N Dayton: pale arched window surrounds, dormers behind the parapet
  [13.5, -1193.9, '30c2720006230800-5-2923-10--3', { high: 8.701 }], // 2659 N Dayton St: three dormers in the roof, iron fence
  [-1291.9, -756.5, '60k21502550-0-00-4-3603-00--2', { gable: [8.5, 12.3, 1] }], // 2455 N Greenview: old corner shop front, dark cornice over ground floor
  [-1336.2, -807.4, '20027412550-22-c04-3681-00--2', { gable: [9, 12.6, 1] }], // 2506 N Greenview: stone ground floor, copper panels on bay, small balcony in gable
  [-1335.7, -826.6, '20029012250-020414-3610-10--2'], // 2512 N Greenview: small arched window, diamond stones, iron fence
  [-1335.8, -833.4, '20029012250-050614-3600-10--1'], // 2514 N Greenview: arched doorway in the middle, stone quoins, diamond stones
  [-1335.9, -840.3, '20029012250-080414-3610-10--2'], // 2516 N Greenview: small arched window over door, diamond stones, iron fence
  [-1336.2, -847.2, '20029012250-080604-3600-10--1'], // 2518 N Greenview: large arched windows on both floors, stone quoins
  [-1285.9, -852.1, '30d27000521-0200-4-362--00--2'], // 2521 N Greenview: open stone railing on roof, brick gate posts
  [-1286.1, -859.9, '20125001021-0--004-360--00--2'], // 2523 N Greenview: corner house, stone gate piers, iron fence
  [-1295.3, -1021.4, '20032012021-12-104-360--00--2'], // 2603 N Greenview: round bay with stone stripes, striped ground floor
  [-1338.5, -1034.6, '10p27410650-1820-4-360--00--4', { hip: [7.6, 12.2, 2] }], // 2614 N Greenview: white porch with lattice below, wide eaves
  [-1338.1, -1045.9, '10k2a412650-0224-c-3611a00--2', { gable: [7.4, 11.5, 2] }], // 2618 N Greenview: brick basement, double white doors with oval glass
  [-1339.6, -1065.7, '20325042021-250004-360-d10--3'], // 2624-2626 N Greenview: stone entrance bay with balustrade on top, black double door
  [-1300.1, -1058, '20132012021-38-104-360--00--3'], // 2629 N Greenview: striped round turret bay, arched top windows, striped ground floor
  [-1342.6, -1079.9, '203320115---0--004-360--00--3'], // 2630 N Greenview: pale stucco between tall windows, paned ground floor windows
  [-1300, -1066.8, '200-2012021-1--104-360--00--2'], // 2631 N Greenview: round tower bay with stone stripes, arched top windows
  [-1344.2, -1088.3, '60n312115---1800-4-364--10--2'], // 2632 N Greenview: orange brick strips between pale stucco
  [-1341.9, -1096.9, '30c2c2115---0204-4-360--10--1'], // 2636 N Greenview: red brick strips beside pale front, second door at garden level
  [-1344.5, -1105.2, '200320100--21--804-36c--00--3'], // 2638 N Greenview: stone ground floor, large pale stone bay above
  [-1342.1, -1113.7, '60k294115---0804-4-360-200--3'], // 2640 N Greenview: orange wood door, stone stairs, red brick edge
  [-1299.8, -1136.6, '20032711500-0--004-360--00--4'], // 2647 N Greenview: garden wall of brick before ground floor
  [-1300, -1144.4, '20032711500-0--004-360--00--4'], // 2649 N Greenview: wooden fence and brick garden wall before ground floor
  [-1300.2, -1152.4, '20032711500-0--004-360--00--4'], // 2651 N Greenview: wooden fence, brick garden wall, green panel between upper windows
  [-1300.4, -1160.3, '20032711500-0--004-360--00--4'], // 2653 N Greenview: wooden fence and brick garden wall before ground floor
  [-1300.5, -1168.3, '20032711500-0--004-360--00--3'], // 2655 N Greenview: brick garden wall and hedge before ground floor
  [-1300.7, -1176.1, '20032711500-0--004-360--00--4'], // 2657 N Greenview: brick garden wall and hedge before ground floor
  [-1346.4, -1171.1, '30c37200521-0800-4-362--10--3'], // 2658 N Greenview: balustrade panels in parapet, arched ground floor openings, terrace on roof
  [-1300.9, -1184.1, '20032711500-0--004-360--00--4'], // 2659 N Greenview: new pale wooden fence and brick garden wall
  [-1341.4, -1194.2, '200-20100---0--804-362--00--3'], // 2700 N Greenview: stone base, iron fence
  [-1301.6, -1216.8, '20032711500-0--004-360--00--4'], // 2711 N Greenview: wooden fence and brick garden wall before ground floor
  [-1301.8, -1224.9, '20032711500-0--004-360--00--4'], // 2713 N Greenview: high brick garden wall, wooden fence
  [-1302, -1232.9, '20032711500-0--004-360--00--4'], // 2715 N Greenview: high brick garden wall, green panel between upper windows
  [-1302.1, -1240.8, '20032711500-0--004-360--00--3'], // 2717 N Greenview: green vertical panel by upper windows, brick garden wall
  [-1302.3, -1248.7, '20032111500-0--004-360--00--3'], // 2719 N Greenview: green panels at top floor, wooden fence
  [-1347, -1155.5, '2032a001021-080404-361--00--2', { high: 9.301 }], // 2654 N Greenview Ave: tall framed chimney shaft on left side, wide stone stairs
  [-1346.5, -1202.5, '20031010070-080004-360--10--4'], // 2702 N Greenview Ave 1: door in a set back part, brick gate posts, iron fence
  [-1902.1, -1055.3, '20432002021-052004-290--00--3'], // 2632 N Hartland Court: row with long pale porch, rounded corner, dark railing on roof
  [-938.2, -1039.9, '206111---00-08-004-2xg--00---'], // 2616 N Lakewood: bare brick wall, wooden gate at the right
  [-893.1, -1054.1, '20137005521-080404-2x0--10--1'], // 2619 N Lakewood: recessed balcony on second floor, top floor behind terrace
  [328.2, -664.1, '10k2a400650-0824-4-3e21000--2', { gable: [8.3, 12.3, 2] }], // 2413 N Orchard: dark red door, carved gable boards
  [327.3, -672.2, '10p2c405650-022c-4-3e12-00--2'], // 2417 N Orchard: pale stone base, white stairs, carved gable boards
  [270.8, -686.3, '207410020303220804-3ec--10--3'], // 2422 N Orchard: pale stone ground floor, dark small roof under parapet, iron arch
  [277.3, -698.3, '30f2370005031644-4-3e4--01--4'], // 2424 N Orchard: red sandstone, pointed stone dormer, stone balcony over porch
  [276.2, -710, '30e2401005031644-4-3e4--01--4'], // 2430 N Orchard: pointed stone dormer, green copper dormer, stone balcony over porch
  [277, -722.8, '30f2871005031640-4-3e4--01--4', { hip: [7.7, 14.7, 1] }], // 2434 N Orchard: pointed stone dormer, green copper dormer, stone balcony over porch
  [275.3, -733.8, '10p27410450-0890-4-3e21-00--3'], // 2436 N Orchard: white closed porch across ground floor, carved gable boards
  [275.5, -747, '20537000050-182004-3e00-00--4', { gable: [10, 13.5, 4] }], // 2440-2442 N Orchard: dark metal bay, stone balcony over door, steep brick gable
  [274.7, -763.9, '30d28000021-1834-4-3eg--00--4'], // 2446 N Orchard: carved stone balcony over deep porch
  [270.9, -775.1, '202380100621183c04-3e00-00--4', { high: 10.301 }], // 2450 N Orchard: pointed dormer, green cornice below top floor, stone base
  [272.4, -808.8, '20737111030-38-404-3e0--00--4'], // 2462 N Orchard: corner turret bay with battlements, green tile roof strip
  [271, -818, '30c37200021-1830-5-3e0--00--4', { high: 14.7 }], // 2464 N Orchard: small paned dark windows, curved stone porch
  [274, -825, '10p27410650-0810-4-3e21-00--3', { gable: [7.5, 10.9, 4] }], // 2466 N Orchard: carved white gable boards
  [272.2, -846.9, '10n21410650-3200-4-3e02-10--2'], // 2474 N Orchard: pointed corner turret on left, porch with carved white screen
  [267, -854.3, '10j1a41066000844-4-3e22-20--2', { high: 5.601 }], // 2476 N Orchard: white tower dormer with pointed roof, blue shutters, white porch
  [268.2, -870.5, '30d36000021-1230-4-3e0--40--4'], // 2480 N Orchard: curved stone porch with balcony
  [268.1, -900.7, '30d3661042103830-4-3e00-00--4', { high: 11.001 }], // 2506 N Orchard: turret with green copper roof, ornate green dormer, stone balcony
  [319.5, -951.6, '20031412500-140004-3e0--90--7'], // 2525 N Orchard: dark grey bays at both ends, glass block window at base
  [265.9, -1070.2, '10s28410650-0824-4-3e21-00--3'], // 2616 N Orchard: carved white gable boards
  [265.8, -1077.8, '10p28412650-2204-4-3e03-00--2'], // 2618 N Orchard: red brick around the door, white stairs and railing
  [265.1, -1085.3, '20137310070-185004-3e0--00--4'], // 2620 N Orchard: two storey porch on brick columns, balcony on top
  [265.5, -1094, '10m31410650-1800-c-3e01400--4'], // 2622 N Orchard: white painted ground floor, pale green doors
  [265.3, -1102.3, '20022000450-081104-3e21-00--3'], // 2626 N Orchard: pale stone band, yellow brick garden wall
  [266, -1108.6, '20027001021-020005-3e1--00--2', { high: 8.801 }], // 2628 N Orchard: stone balustrade on roof, french doors, brick garden wall
  [261.3, -1119.8, '2042230556000--004-3e00-00--2', { high: 7.301 }], // 2630-2632 N Orchard: brown metal upper floor, small iron balcony, long brick garden wall
  [265.6, -1163.3, '20036710000-185004-3e0--00--3'], // 2646 N Orchard: three storey brick porch with balconies
  [265, -1169.5, '20435041030-120414-3e0--10--4'], // 2648 N Orchard: arched stone doorway, diamond stones, arched basement window
  [315.4, -1172.2, '10m37131650-2204-5-3eh--10--2', { high: 12.1 }], // 2649 N Orchard: brown brick under tan boards, arched doorway
  [264.7, -1177.3, '10k27412650-2814-c-3e01400--2', { gable: [8.4, 11.8, 1] }], // 2650 N Orchard: green doors and green base, green caps over windows
  [314.3, -1178.2, '20037002050-020104-3e04-10--1'], // 2651 N Orchard: narrow tall house, round window in gable, pale stone bands
  [266.2, -1185, '30c22204521-0--0-5-3e0--00--2', { high: 8.001 }], // 2652 N Orchard: large windows of small panes, slots in parapet
  [313.3, -1193.7, '200260310210020004-3e03-10--3', { high: 8.501 }], // 2657 N Orchard: slate mansard with three dormers, brick chimneys both sides
  [313.3, -1201.3, '60k31408550-0500-5-3e0--10--1', { high: 10 }], // 2659 N Orchard: arched top window, iron balcony, dark beams over balcony
  [262.5, -1206.9, '20325011021-280404-3eh--10--2', { high: 8.401 }], // 2660 N Orchard: arched ground floor window, wooden pergola on roof
  [315.6, -1208.9, '10j29400500-1200-c-3e0-c00--3'], // 2661 N Orchard: grey double doors, shingled roof edge
  [314.1, -1217.5, '20237002521-0-5c04-3e0--00--1'], // 2663 N Orchard: deep balconies across full front, stone base, top floor behind terrace
  [314.2, -1223, '10j26410600-1200-4-3e0--00--3'], // 2667 N Orchard: shingled roof edge, white picket fence
  [261.1, -1229.9, '200276111121282404-3e0-700--2'], // 2668 N Orchard: green cornice, blue green door
  [311.7, -1231.5, '20237012050-021404-3e0--00--3'], // 2669 N Orchard: small arched windows at both sides, white small panes
  [311.3, -1239.2, '200360020---020104-3e0--10--3'], // 2671 N Orchard: large dark windows, pale stone bands, iron fence
  [313.3, -1248.4, '10y28310500-1224-4-3e0-020--3'], // 2673 N Orchard: bare weathered wood, pointed porch roof, red door
  [311.5, -1262.1, '10l19410650-0240-4-3e22700--2', { gable: [5.1, 9.3, 2] }], // 2679 N Orchard: dark blue door, white porch and picket fence
  [263.1, -1268.6, '20432002521-025005-3e0--00--1', { high: 11.401 }], // 2680 N Orchard: deep balconies across the front, top floor behind terrace
  [317, -1186.8, '20238002521-020404-3e0--10--1'], // 2653 N Orchard 1: recessed balcony on second floor, top floor behind terrace, iron fence
  [-1094.3, -1041.9, '10s28400650-1220-4-3701a00--4'], // 2615 N Southport: white double door, white stair railing
  [-1095.2, -1080.3, '203360020---020004-370--10--1'], // 2629 N Southport: large black window beside the door, iron fence
  [-1090.1, -1094.9, '20022015021-0--004-370--00--1'], // 2633 N Southport: balcony with pale railing, high pale garden wall before it
  [-1095.5, -1153.8, '50b2-410500-0--0036370--00-84', { high: 8.9 }], // 2653 N Southport: wide dark blue awning across the front
  [-1096, -1221.6, '60k264--5---0200-4-370-d00---'], // 2709 N Southport: round window in a small gable on the roof, iron fence
  [-1099.1, -1267.8, '10o-14-56---0200-4-371--00--2'], // 2723 N Southport: transom windows over door and window, iron fence
  [-1091.2, -1275.5, '20032020021-122004-370--00--4'], // 2727 N Southport: stone porch with columns, green window frames, brick corbels on top
  [-1096.3, -1290.9, '20339008021-085404-37g--00--3', { roof: 0xc3c0b8 }], // 2731 N Southport: deep balconies with brick posts, top floor set back
  [-1102, -1298.4, '20539002021-080c04-370--10--3'], // 2733 N Southport: pale stone base, iron balcony rails before the wide middle windows
  [-1148.7, -1309.7, '60n36212500-0800-4-370--00--1', { roof: 0xdcdad3 }], // 2736 N Southport: glass balconies on two floors, concrete terrace wall
  [-1096.2, -1306.6, '200320000---1--004-370--00--3', { roof: 0xa39885 }], // 2737 N Southport: arched window between two small ones on top floor
  [-1149.1, -1317.2, '20a38112500-080004-370--00--1', { roof: 0xdcdad3 }], // 2738 N Southport: bluish glass balconies on every floor, modern
  [-1145.8, -1323.8, '20427310000-122004-370--00--4', { roof: 0xdcdad3 }], // 2742 N Southport: wooden porch and stair railing
  [-2147.9, -1431.9, '10q-2410650-0--0-4-3g2--00--3'], // 2814 N Wolcott: round vent in the gable, dark shutters, fenced yard beside it
  [326.4, -731, '200387-01122052404-3e2--00--2'], // 659 W Arlington Place: pale cornice, chimney at the end, dark porch roof
  [260.8, -1384.7, '204-2415500-050004-3e0--10--1', { roof: 0xdcdad3 }], // 707 W Diversey Parkway: shingled mansard piece over the entry, low and wide
  [-1045.6, -1409.6, '10m284106---1214-4-3g0--00--3', { roof: 0x757371 }], // 1336 W Diversey Parkway: wide stairs, dark canopy over door, iron rail
  [-1053.2, -1409.4, '10p27412650-0814-4-3g11-20--2', { roof: 0xc3c0b8 }], // 1338 W Diversey Parkway: small gabled hood over the door, wire fence
  [-1062.1, -1412, '2013a0020---080004-3g1--10--2'], // 1340 W Diversey Parkway: iron balcony rails before wide windows, ornate stone lintels
  [-1069.3, -1409.3, '20427310050-185404-3g04700--4', { roof: 0x9c9a95 }], // 1344 W Diversey Parkway: pale sided gable with arched window, carved boards below it, blue door
  [-1077.8, -1408.5, '10j26310650-1210-4-3g03-20--4', { roof: 0xc3c0b8, gable: [7.7, 11.5, 91] }], // 1346 W Diversey Parkway: brown shingled skirt over bay, gabled hood, wooden steps
  [-1085.5, -1412.7, '60j324555---0800-4-3g0--00--1', { roof: 0xdcdad3 }], // 1350 W Diversey Parkway: white panel strip between brown brick sides, brick ground floor
  [184.2, -633.7, '5002-7-5250-0--002-1u00-00--1'], // 734 W Fullerton: red painted front, arched window in small gable, dark roof behind
  [851.9, -855.3, '30d370320---0204-5-370--10--1', { high: 12.401 }], // 417 W Roslyn Place: flower box under second floor window, rough stone blocks
  [845.8, -857, '30d2860006211204-5-3702-00--4', { high: 8.801 }], // 419 W Roslyn Place: green copper bay and cornice, slate mansard
  [820.6, -886.1, '208260100622320004-37g2-00--5', { high: 8.501 }], // 420 W Roslyn Place: round corner tower, green copper dormer with spire
  [812.1, -889.9, '30c2600052101224-4-3741-20--3', { high: 8.501 }], // 422 W Roslyn Place: curved oriel with garlands, railing above, dark dormer, pedimented porch
  [828.3, -849.4, '30d290-0050-0220-4-372--00--2'], // 425 W Roslyn Place: arched stone porch, front covered by ivy
  [807.4, -886.3, '30f277100--31824-4-374--00--4'], // 426 W Roslyn Place: rough red-brown sandstone, wide window under the bay
  [822.7, -847.1, '201273100600020004-3701-10--1', { high: 8.701 }], // 427 W Roslyn Place: arched doorway, slate roof with dormer
  [805.1, -876.8, '30f2770002101800-5-3740-10--4', { high: 8.701 }], // 428 W Roslyn Place: rough reddish stone, big round arches over door and window
  [820.4, -840.2, '201283020622020404-3701-10--1', { high: 8.801 }], // 429 W Roslyn Place: tall dormer in slate roof, windows with stone crosses
  [798.6, -878.3, '30f2770002101800-5-3701-10--4', { high: 8.701 }], // 430 W Roslyn Place: rough reddish stone, pointed stone gable over the bay
  [797.6, -836, '30d3800052131824-5-374--00--3', { high: 12 }], // 437 W Roslyn Place: curved upper front, stone porch on columns
  [793.3, -833.7, '30d260--2---0200-4-370--10---'], // 439 W Roslyn Place: pointed stone arch over the entry, small arched windows above
  [767.4, -821.3, '30f35700021-0804-4-372--10--3'], // 447 W Roslyn Place: rough brownstone blocks, iron fence
  [761.7, -819.2, '20138301500-020004-370--00--1'], // 449 W Roslyn Place: very plain front, iron stair rail
  [752.7, -818.2, '30d270--021016-4-4-3701-00---'], // 453 W Roslyn Place: blue stair rails, slate mansard
  [747.7, -816.3, '30d250-00---3800-4-370--10--4'], // 455 W Roslyn Place: pointed slate turret roof on the right corner
  [812.2, -909.1, '20127305250-020004-3700-10--1', { gable: [7.9, 11.2, 110] }], // 431 W Saint James Place: one big arched window, tall gabled wall rising before slate roof
  [803.5, -905.8, '30d360000---1804-4-370-f10--4'], // 435 W Saint James Place: arched wooden door
  [794, -899, '200274000622026404-3722-00--3', { high: 8.701 }], // 437-439 W Saint James Place: bright red paint, pale bracketed cornice, gable with arched window
  [734.7, -908.5, '202220000622180804-3783400--4', { high: 8.001 }], // 452 W Saint James Place: rough tan stone ground floor, triple dormer with brick gable, green door
  [711.4, -897.7, '20612113521-0--000-370--00--2'], // 458-460 W Saint James Place: long blank wall, few narrow windows, rounded brick arch at the left
  [266.1, -1311, '60k22412560002-0-4-3e01-00--1', { high: 8.001 }], // 702 W Schubert: dark metal roof with large dormer, birches before it
  [259.1, -1315.2, '20432001021-0--005-3e0--00--2', { high: 11.401 }], // 706 W Schubert: brick garden wall in front
  [-897.6, -1161.7, '20132000021-142104-2x0-a00--7'], // 1257 W Schubert: left half only two floors, pale stone bands, white columns at door
  [-962.8, -1169, '10p26411650-0-48-4-2901-00--2', { gable: [7, 10.3, 91] }], // 1311 W Schubert: porch with low gabled roof on a stone base, side wall white
  [67.2, -1137.6, '10j2-412650-08-1-2-3811-00--2'], // 2638 W Superior St: sign band over the shop, small gable window, deep eaves
  [523.9, -1078.4, '30e2900002100260-4-3722-00-d2', { high: 9.001 }], // 616 W Wrightwood: two cream dormers, black awning, iron fence, small trees
  [516.1, -1076.5, '30e2a01006001804-4-3741-10--4', { high: 9.201 }], // 618 W Wrightwood: black wooden oriel, pointed gable with slate tip, round arches
  [411.8, -979.8, '40041002550-020014-37h--00--2'], // 659 W Wrightwood: stone framed windows low, stone door frame, shield in gable
  [277.3, -1027.2, '2043230556000--004-3e00-00--2', { high: 8.801 }], // 700 W Wrightwood: metal roof strip, top balcony with rail, brick garden wall
  [269.8, -1027.1, '204-230556000--004-370--00--2', { high: 8.701 }], // 702 W Wrightwood: metal roof strip, long top balcony, brick garden wall
  [262.8, -1027.1, '204-230556000--004-370--00--2', { high: 8.701 }], // 704 W Wrightwood: metal roof strip, long top balcony, brick garden wall
  [255.7, -1027, '20432305500-0--004-370--00--2'], // 706 W Wrightwood: modern row, glass between dark posts, top terrace, garden wall
  [246.6, -1025.6, '20432305500-0--004-370--00--2'], // 708 W Wrightwood: modern row, top terrace, high brick garden wall
  [254.7, -988.2, '50b2-500500-0--002-370--00d-4', { roof: 0xdcdad3 }], // 711 W Wrightwood: black shop front under white wall
  [244.1, -988.5, '5063-010012212-0022374--00-c4'], // 713 W Wrightwood: cream panelled oriel, rounded grey awning
  [236.5, -989.4, '205370123---0--414-370--00--1'], // 715 W Wrightwood: four joined sashes on each floor, small stone diamond
  [231.8, -1039.5, '200370010122020504-37h--10--2'], // 716 W Wrightwood: pale stone bands, arched stone over door and window, lattice panes
  [223, -1038.6, '200370050----20d04-370--00--2'], // 718 W Wrightwood: pale stone bands, broad stone arch over ground floor window
  [215, -1036.3, '10j18400650-2804-4-3701-10--1'], // 722 W Wrightwood: new wooden steps and rail, grey block base
  [207, -1034.3, '60k--405500-08-1-2-371--00-a2'], // 724 W Wrightwood: red and white striped awnings, cut corner
  [140.3, -1034.9, '10j22410650-0500-4-370--00--5', { hip: [7, 8.6, 92] }], // 744-746 W Wrightwood: five windows wide, brackets in pairs, old farmhouse look, large garden
  [-823, -966.2, '20022710350-0--004-2921-00--3'], // 1233 W Wrightwood
  [-1221.6, -960.3, '10k21501600-0800-4-1l1-000--2'], // 1431 W Wrightwood: ragged wood shingle skirt roof round the top, red door
  [-1333.7, -1001.9, '200270-20---0-4004-360--00--2'], // 1500 W Wrightwood: broad porch, stone stairs at the side
  [-1706.6, -947.1, '20023000050-140c04-290--10--6', { gable: [8.7, 10.5, 91] }], // 1659 W Wrightwood: twin gables, stone base, iron fence
  [471.2, -997.3, '60o42215500-0--1-4-370--00--1', { roof: 0xc3c0b8 }], // 641 Wrightwood 2: pale bands between wide windows on every floor
]);
