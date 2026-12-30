import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-604.4, -1422.9, '5014-0--070-0--002-3e0--00---', { sells: 'hair' }], // -: four tall brick piers with open balconies between, high blank top
  [-771.6, -214.4, '10y--3--540-08-0-3-370--00---', { high: 4.2 }], // -: round barn-like front of raw wooden planks
  [6.5, -1034.6, '20741101370-151004-2y0--20--4', { roof: 0xdcdad3 }], // 2609-2611 N Dayton: corner block, bay with battlement top, stone pediment over door
  [9.8, -1261.5, '10j274126---0214-4-291--00--2'], // 2713 N Dayton
  [0.3, -1389.7, '40635010021-150404-3e0--10--8', { roof: 0xdcdad3 }], // 2751-2759 N Dayton: dark cornice follows two wide bays, arched entrance
  [12.5, -1253.6, '10y22410650-1220-4-2941-00--3', { gable: [9, 12.6, 1] }], // 2711 N Dayton St: narrow wood house with flat-topped bay under the gable
  [11.5, -1268.8, '10j224--650-0--0-4-2901-00---', { gable: [8.9, 12.6, 1] }], // 2717 N Dayton St
  [128.9, -456, '30c2c000521-02-4-5-2x2--00--3', { high: 10.801 }], // 2315 N Halsted: steep mansard with arched double dormer, heavy dark bracket cornice
  [-442.7, -1371, '406310000120150004-3e0--10--8', { roof: 0xdcdad3 }], // 2780 N Kenmore: black painted ground floor base, heavy black cornice
  [-30.2, -759.9, '5004-0--5--212-102-1u4--00---'], // 2457 N Lincoln: green metal bay, balconies set into the front, pale stone band
  [-36.1, -770.6, '5004-011500215-002-1u4--00--3', { roof: 0xc3c0b8 }], // 2461 N Lincoln: green metal bay, stone door frame, balconies at the right
  [-203.8, -933.4, '500--704300-02-002-1u0--00--1', { round: true, kind: 'industrial' }], // 2547-2555 N Lincoln: low building with large gridded window
  [-524.9, -1231.7, '200-202053022--004-1u4--00--3'], // 2707 N Lincoln: small raised top floor in the middle, green bay window
  [-536.2, -1245.9, '200-202003021--004-1u4--00--3'], // 2711 N Lincoln: green metal bay, narrow raised centre with two small windows
  [-561.1, -1280, '5002-702521-05-002-1u0--00--3', { roof: 0xdcdad3, sells: 'gym' }], // 2727 N Lincoln: upper windows filled with coloured panes, wide glass shopfront
  [-575.9, -1285.9, '5033-001050-05-012-1u0--00--4', { roof: 0xc3c0b8 }], // 2731-2733 N Lincoln: small brick gables with diamond ornaments, dark awnings
  [-648.3, -1356.7, '40d--100050315-0-2-3e4--00--4', { roof: 0xc3c0b8 }], // 2757-2769 N Lincoln: steep slate roof, grey metal bay, arched middle window in gable
  [-770.2, -155.1, '20028000021-020005-372--10--2', { high: 8.901 }], // 2153 N Magnolia: low stone balustrade on roof, raised stairs with pale rails
  [-769.1, -162.2, '200360410122120004-37h--10--4'], // 2157 N Magnolia: bay of pale green panels with cream window frames
  [-806.4, -209.5, '200327---21-0--004-370--00---'], // 2204-2210 N Magnolia: high ivy hedge along the street
  [-848.3, -1374.8, '20a31500530-050004-3g2--10--3', { roof: 0xdcdad3 }], // 2754 N Magnolia: all black front, two-storey window slots, raised middle and corner posts
  [-806.3, -1363.6, '407--012370-0--002-3e0--00--5', { roof: 0xdcdad3 }], // 2759 N Magnolia: long corner block with red roof tile on the parapet
  [-129.2, -1049, '60m33155550-0800-5-2y0--10--1', { high: 11.601 }], // 2610 N Mildred: slanting grey roof slab, one tall strip of windows, concrete garden wall
  [-135.3, -1060.7, '10n26412650-0800-4-2y01-10--1', { gable: [7.5, 10.9, 2] }], // 2614 N Mildred: pointed gable, wide triple window, iron fence
  [-89.1, -1069.4, '10p28411650-2224-4-2yh2-00--2'], // 2617 N Mildred: blue-grey siding, dormer beside the gable
  [-132.8, -1076.9, '200220---50-0--004-2y01-00---', { gable: [7.7, 12.3, 5] }], // 2620 N Mildred: tall arched window with small balcony in the gable
  [-85.9, -1078.7, '20927001021-081105-2y1--00--2', { high: 8.801 }], // 2621 N Mildred: pale stone bands, slate roof edge above the front
  [-89.7, -1092.8, '10s29410650-1224-4-2y01-00--4'], // 2625 N Mildred: blue wooden porch and stairs, scalloped shingles between bay floors
  [-133.6, -1098.5, '201-20000---020804-2y2--10--3'], // 2626 N Mildred: stone base, small iron balcony at middle window
  [-92.4, -1100.2, '209270410622220405-2yh--10--2', { high: 10.201 }], // 2627 N Mildred: slate mansard with rounded dormers
  [-84.5, -1116.6, '20039000200-080404-2y2--10--3'], // 2633 N Mildred: all windows and door under pale round arches
  [-88.5, -1124.7, '10y22330650-0260-4-2y21-00--3', { gable: [9.4, 13, 1] }], // 2635 N Mildred: siding looks like rough brown brick
  [-132.4, -1130.1, '10j26412650-2800-4-2y41-00--2'], // 2636 N Mildred: arched window under a round hood in the gable, brick fence posts
  [-90.5, -1131.9, '30c2a200221-0204-5-2y2--10--3', { high: 10.8 }], // 2637 N Mildred: slate mansard, ground floor of three round arches with lanterns
  [-132.9, -1137.8, '200370100---182405-2y0--20--4', { high: 11.1 }], // 2640 N Mildred: green ornament in porch pediment, orange wooden posts
  [-86.7, -1139.5, '10j28410650-0254-4-2y21-00--2', { gable: [8.8, 12.6, 1] }], // 2641 N Mildred: red-brown wooden stairs and balcony at left
  [-132.5, -1146.5, '200294100122182504-2y0--20--4', { high: 9.101 }], // 2642 N Mildred: white stairs, ornament in porch pediment, white bands
  [-88.6, -1147.2, '20037008000-020c05-2y8--10--3', { high: 11.6 }], // 2643 N Mildred: pale stone ground floor, window boxes
  [-88.3, -1155.1, '20b39410500-055405-2y0--00--2', { high: 14.5 }], // 2645 N Mildred: modern, glass-railed balconies on both sides, flat overhanging roof
  [-134.1, -1154.5, '10j26505550-0814-4-2y00-00--3', { gable: [6.7, 8.2, 179] }], // 2646 N Mildred: angled front, big black windows, red-brown wooden fence
  [-85.2, -1166, '30c38200500-0554-4-2y0--00--2', { roof: 0x9c9a95 }], // 2649 N Mildred: wide pale front with glass balconies, white stairs in the middle
  [-136.4, -1171.7, '206320--021-0-5004-2y0--00---'], // 2650 N Mildred: open brick balconies two wide on two floors
  [-92.3, -1178.1, '20036000021-023005-2y2--00--2', { high: 14.4 }], // 2653 N Mildred: arched porch with clustered columns, balcony above, arched top window
  [-135.2, -1191.9, '20437002021-020004-2y1--10--2'], // 2654 N Mildred: glass top room set back behind terrace, brick and stone fence posts
  [-91.7, -1186, '20036000021-023004-2y2--00--2'], // 2657 N Mildred: arched porch with clustered columns, balcony above, arched top window
  [-136.5, -1183, '20022000021-0--005-2y2--00--3', { high: 8.001 }], // 2658 N Mildred: stone balustrade on the roof, stone pilasters, tall chimney at left
  [-94.1, -1193.6, '10j28411650-1824-4-2y01-00--2'], // 2659 N Mildred: blue shingled box over a white wooden porch
  [-138.3, -1220.8, '5003-010030-08-102-2y2--00--2'], // 2700 N Mildred: white painted ground floor, pale band under the parapet
  [-139.6, -1228.7, '20741000050-120004-2yg--00--4'], // 2704 N Mildred: pointed stone peak over the bay
  [-138.1, -1237.8, '20033000021-080105-2y2--10--3', { high: 12.6 }], // 2706 N Mildred: low top floor windows, pale stone bands and brackets
  [-138, -1245.5, '30d28000050-1834-4-2yg--00--4'], // 2710 N Mildred: pointed stone peak with finial, dark porch roof
  [-139.1, -1255.1, '20638010070-185404-2y0--00--4'], // 2712 N Mildred: balcony with stone balusters, battlement top
  [-142.2, -1271.2, '20421413562-0--004-2y0--00--4'], // 2714-2720 N Mildred: low row houses, dark mansard with white dormers, long brick garden wall
  [-89.9, -1263.5, '20038002500-080004-2y8--10--1'], // 2715 N Mildred: ground floor of smooth pale stone, very large windows
  [-92.4, -1286.1, '10p27410600-1240-4-2y4--00--4', { high: 8.301 }], // 2723 N Mildred: white porch with carved posts and railing
  [-141.9, -1292.1, '20436002021-080004-2y1--10--2'], // 2724 N Mildred: balconies set in at left, wide arched window on the ground floor
  [-92.7, -1292.3, '20426000050-080405-2y2--10--3', { high: 8.601 }], // 2725 N Mildred: small roof gable over the cornice, arched gate, iron window balcony
  [-140.6, -1301.1, '20033000021-080004-2y0--10--4'], // 2726 N Mildred: open brick parapet over roof terrace, stone-framed second floor
  [-90.9, -1300.8, '10o28412550-2204-4-2y40000--2', { sashes: '1 B', gable: [8.3, 11.6, 1] }], // 2727 N Mildred: turquoise frame round the upper bay, pale stairs, green iron fence
  [-91.2, -1307.2, '20029011000-020404-2y0--00--3', { high: 9.101 }], // 2729 N Mildred: two arched windows beside the door, keystones, many small panes
  [-141.3, -1320.1, '20135000021-020604-2y2--00--3'], // 2734 N Mildred: pale stone quoins at the corners, white trellis on roof
  [-141.5, -1332.9, '20432010021-0--004-2y0--00--2'], // 2736 N Mildred: two broad window groups on every floor
  [-99, -1332, '20735012300-050404-2y0--10--5'], // 2737-2739 N Mildred: arched stone entrance, pale siding across the parapet
  [-140, -1340.6, '20133012030-086004-2yh--00--2'], // 2740 N Mildred: high stepped parapet
  [-140.9, -1350.7, '200320---21-0-5104-2y0--00---'], // 2744 N Mildred: balconies between brick piers, stone bands
  [-135.5, -1379.5, '40135001021-050404-3e0--10--4'], // 2748-2754 N Mildred: arched stone entrance, arched stair window above
  [-102.6, -1375.2, '40141012321-250004-3e0--10--3', { roof: 0xc3c0b8 }], // 2751-2755 N Mildred: two tall projecting brick towers with entrance between
  [-86.3, -1110.6, '20a37000021-020505-2y2--10--3', { high: 12.2 }], // 2631 N Mildred Ave: dark painted brick with pale stone lintels and bands
  [-714.3, -161.6, '200320--02121--004-294--00---'], // 2156 N Racine: roof terrace with small trees, row of windows in the bay
  [-675.4, -682.4, '10j21402650-0200-4-2900-10--1', { gable: [6.4, 8.3, 1] }], // 2427 N Racine: row of dark windows upstairs
  [-489.6, -1083.9, '20427000521-0--404-290--00--2'], // 2625 N Seminary: very tall black windows on the first floor
  [-490.6, -1091.2, '10j25400650-0800-4-2920e00--2', { gable: [7, 10.1, 2] }], // 2627 N Seminary: red-brown door, white picket fence
  [-539.9, -1153.5, '10m22412650-2820-4-2901-00--1', { gable: [9.1, 13, 5] }], // 2648 N Seminary: oval window in the gable, rich white woodwork
  [-539.4, -1160.2, '10m22412650-2820-4-29h1-20--1', { gable: [9.6, 12.9, 1] }], // 2650 N Seminary: small round window in gable, white carved wood on bay and porch
  [-541.6, -1413.1, '200285---00-0--404-3g0--00---'], // 2800 N Seminary: row house, garden walls of brick in two colours
  [-541.8, -1418.8, '20127505500-0--404-3e0--00--1'], // 2802 N Seminary: row house, dark windows
  [-542.1, -1425.1, '20028502500-180504-3g0--00--2'], // 2804 N Seminary: row house, black metal bay, striped brick garden walls
  [-542.4, -1431.6, '200285---------504-3g0--00---'], // 2806 N Seminary: row house, striped brick garden walls
  [-542.6, -1438.1, '20028000521-180505-3g0--00--3', { high: 8.901 }], // 2808 N Seminary: row house, dark metal bay, striped brick garden walls
  [-542.8, -1443.9, '20028000521-180405-3g0--00--3', { high: 8.901 }], // 2810 N Seminary: end of row, dark metal bay, square stone ornament over door
  [-327.4, -754.5, '206220100---020004-372-000--2'], // 2448 N Sheffield: red door
  [-288.8, -824.1, '201424020---0--004-370--00--2', { roof: 0xdcdad3 }], // 2501-2511 N Sheffield: broad white stone frames round all windows
  [-283.7, -902.7, '403-10--000-050805-378--10---', { high: 19.9, roof: 0xc3c0b8 }], // 2527-2531 N Sheffield: deep open balconies across the front, pale stone ground floor
  [-290.3, -1059.3, '5063-015012205-002-370--00--2', { roof: 0xdcdad3 }], // 2615 N Sheffield: arched stone doorway between two dark awnings
  [-285.6, -1077.1, '20432012021-050004-370--10--2', { roof: 0xdcdad3 }], // 2623 N Sheffield: stacked iron balconies between brick piers
  [-291.5, -1296.5, '200320085---081104-370--00--2', { roof: 0xdcdad3 }], // 2727-2729 N Sheffield: black iron balconies between brick piers with stone bands
  [-235.5, -1302.6, '10p26410650-2540-4-2941-00--3'], // 2728 N Wilton: white porch, black wooden stairs and railing
  [-0.1, -426.2, '20027701350-080004-2912-10--2', { gable: [7.3, 12.5, 92] }], // 832 W Belden: row of small brick gables, arched door
  [-8.1, -422.2, '20022000050-050004-1i23-10--2', { gable: [8.6, 11.6, 92] }], // 834 W Belden: arched door, metal-roofed bay at left, stone ornament on wall
  [-164.6, -1430.7, '204-1511500-080004-3e1--10--2', { roof: 0xdcdad3 }], // 910 W Diversey Parkway: dark plain front with slanted brick side walls
  [-12, -633.5, '20441012070-050004-0q0--10--3'], // 832-834 W Fullerton: battlement parapet with stone finials, pointed stone entrance arches
  [-4.7, -582.7, '20036031----080004-0q1-410--2', { sashes: '2 1' }], // 833 W Fullerton: round arches on ground floor, stone gate post, iron fence
  [-11.5, -584.6, '20026031150-080404-0q11410--2', { gable: [8.7, 12.2, 90] }], // 835 W Fullerton: steep slate roof, green door under round arch, iron fence
  [-31.5, -582.1, '20025030150-080004-0q21710--2', { gable: [8.4, 11.9, 90] }], // 841 W Fullerton: slate roof with dormer, blue door under round arch
  [-44, -581.7, '200320011---080004-0qh-d10--2', { sashes: '2 1' }], // 845 W Fullerton: pointed brick arches on third floor, round arches on ground floor
  [-50.9, -583.5, '200320011---280004-0qh--10--2'], // 849 W Fullerton: pointed brick arches over top windows, round arches on ground floor
  [-64.1, -581.2, '200380011---220004-0q0--10--2'], // 853 W Fullerton: pointed brick arches over top windows, round arch over door
  [-70.9, -582.9, '200390511---280004-0q0--10--2'], // 855 W Fullerton: bare ivy over the front, pointed arches on top floor
  [-84.2, -580.9, '200380011---280404-0q0--10--2'], // 859 W Fullerton: pointed brick arches on top floor, round arch over door
  [-121.9, -580.7, '20022000350-080004-0q22d10--2', { sashes: '1 1', gable: [9.3, 12.5, 92] }], // 905 W Fullerton: stepped brick gable with two round windows, round arches below
  [-128.5, -580.5, '200-2010021-0--004-0q2--00--2'], // 907 W Fullerton: large wooden cross window on ground floor, dormer in slate roof
  [-154.7, -580.5, '20026030021-020004-0q2-f10--2', { high: 8.901 }], // 917 W Fullerton: wide gabled dormer with two windows, wooden door under round arch
  [-168.5, -580.3, '201373100---020404-0q2--10--2'], // 921 W Fullerton: large round-arched window on ground floor, bare ivy, iron fence
  [-175.5, -580.5, '20128300021-080004-0q2-d10--2', { high: 9.201 }], // 923 W Fullerton: slate roof with dormers, black door under round arch, bare ivy
  [-182.1, -580.1, '20127330050-020004-0q22410--2', { gable: [8.8, 12.3, 91] }], // 925 W Fullerton: stepped gable with two round-arched windows, green door under arch
  [-189.5, -579.3, '20127330050-080004-0q22f10--2', { gable: [9.6, 13.1, 91] }], // 927 W Fullerton: stepped gable with two round-arched windows, wooden door under arch
  [-137.5, -631.3, '20632115562-0--004-0q0--00--3', { high: 12.001 }], // 908 W Fullerton Ave: brown metal mansard with slanted window openings
  [-582.3, -1175, '10j264--6---0220-4-290--00---'], // 1119 W Schubert: white porch on square posts beside a broad row of windows
  [-814.3, -205.9, '20032010050-280004-3702-00--2'], // 1236 W Webster: balconies on the left, small stone gable over door, arched top window
  [-828.3, -207.2, '200225--0---0--004-370--00---'], // 1240 W Webster: ground floor all black with glass, vertical modern look
  [-821.6, -209.3, '60o3a505500-2800-4-374--10--1'], // 1238 W Webster Ave: black metal box round big window, glass-railed roof terrace
  [36.2, -1034.7, '20022711500-0--004-2y0--00--4'], // 812-814 W Wrightwood: low plain block behind brick wall, white balcony rails
  [40, -987.3, '10j25415650-2820-4-2y01-40--2'], // 815 W Wrightwood: curved balcony over the porch, white posts
  [24.7, -1030.9, '20a375------022004-2y0--00---'], // 818 W Wrightwood: dark front with pale stone stairs
  [25.9, -981.4, '10j22400650-2820-4-2yg1-00--2'], // 819 W Wrightwood: round window in the gable, carved porch brackets
  [17.6, -1031, '200264100122080404-2y2-a10--2'], // 820 W Wrightwood: large round-arched window on ground floor, white door
  [18.2, -985.3, '204320150---0--004-2y0--00--1'], // 821 W Wrightwood: small iron balconies before the tall windows
  [10.3, -984.1, '204320---21-0-5004-2y0--00---', { roof: 0x9c9a95 }], // 823 W Wrightwood: deep brick balconies, top floor set back behind terrace with shrubs
  [2.7, -983.4, '10u2a415650-2824-4-2yh1700--2'], // 827 W Wrightwood: half-round window in gable, bright blue door, carved porch brackets
  [-4.9, -984.3, '20337012050-281804-2y00-00--2', { gable: [10, 13.3, 93] }], // 829 W Wrightwood: steep central gable, arched top window, stone base, iron stair rail
  [-12.6, -982.3, '10p2c500650-3824-4-2y02-20--4'], // 831 W Wrightwood: pointed turret roof over bay, red brick base, dark wooden porch
  [-20.2, -980.3, '10u29410650-1820-4-2yg1-20--4'], // 833 W Wrightwood: half-round window in gable, white bay, small gabled porch
  [-37.3, -1027.1, '40132500121238-804-2yc--00--4', { roof: 0xdcdad3 }], // 836-842 W Wrightwood: black metal corner turret, pale stone ground floor with arches
  [-35, -983.3, '20626100021-122404-2y0-200--4'], // 839 W Wrightwood: dark wooden porch roof, orange wooden door
  [-42.8, -982, '10t29412650-0820-4-2y11020--2'], // 841 W Wrightwood: small white gabled porch, red door, blue wooden stairs
  [-50.5, -979.1, '20429502521-220404-2y0--10--2'], // 843 W Wrightwood: modern, tall glass bay under a dark flat overhanging roof
  [-64.4, -1036.4, '20722010450-021004-2y21000--3'], // 846 W Wrightwood: carved pale window caps, dark red door, iron fence
  [-69.9, -981.6, '200420--040-0--204-2y0--00---'], // 849-853 W Wrightwood: stone quoins and stone window frames, curved gable
  [-73.3, -1028.9, '20036011021-220504-2y0--10--2'], // 850 W Wrightwood: dark cornice with brackets, pale stone bands
  [-84, -1033.8, '200370120122281c04-2y0--00--2'], // 854 W Wrightwood: dark wooden hood, stone base, iron fence
  [-81.1, -979.5, '20039012050-181c04-2y00-20--2'], // 857 W Wrightwood: curved brick balcony over bay, stone pediment at door, stone base
  [-95.4, -1028.6, '200370120---281c04-2yh--00--2'], // 858 W Wrightwood: corner house, green metal bay on the side wall, stone base
  [-88.6, -980.9, '20039012050-280104-2yh1-00--2', { gable: [12, 15.6, 92] }], // 859 W Wrightwood: pale stone stripes on brick, broad arched window in gable
  [-96.3, -982.2, '20037000050-120c04-2y01-00--4', { roof: 0xc3c0b8, gable: [11.6, 15.2, 91] }], // 861 W Wrightwood: pale stone corner blocks and base, iron fence
  [-104, -980.8, '20q391---00-0-5c04-2y0--00---'], // 863 W Wrightwood: deep brick balconies, top floor set back, pale stone base
  [-127.2, -980.3, '206-11025703120105-2y4--00--3', { high: 8.5 }], // 905 W Wrightwood: green copper roof piece at top left, stone bands
  [-239.1, -976.8, '20422302000-0--004-290--00--1'], // 937 W Wrightwood: low modern block behind a brick garden wall
  [-266.5, -1031.4, '500--4---00-0--0022290--00---'], // 946 W Wrightwood: wide black steel windows, slanted glass strip above
  [-275.6, -1031.2, '501--000000-0--102-1u2--00--3'], // 950 W Wrightwood: pale stone bands tie the stepped lintels together
  [-293.2, -1021.5, '5003-000000-0--102-370--00-d6'], // 954 W Wrightwood: white ground floor, black awnings, stepped lintels joined by bands
  [-111.4, -979.2, '201370100122183004-2y0--00--4', { roof: 0x9c9a95 }], // 863 W Wrightwood Ave 3: white dentil cornice, pale porch roof
]);
