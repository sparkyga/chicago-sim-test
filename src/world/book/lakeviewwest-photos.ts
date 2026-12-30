import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-1271.3, -1957.5, '60r--205500-02-1-2-3d0--00--1'], // -: pale frame round a wide shop window, black band above
  [-1352.9, -1727.8, '204-20---21-0--004-360--00---'], // -: low brick box, two blocked windows, wooden enclosure on the roof
  [-1486.8, -3786.4, '200-20---40-0--000-380--00---'], // -: low blank wall, high round arch in the middle of the parapet
  [-1526.8, -3375.4, '200-24---50-0--004-3g0--00---'], // -: blank brick gable wall of a garage, no openings
  [-1545.8, -3352.2, '209430015---080104-380--10--3'], // -: red brick strip over the entrance, bands of pale stone
  [-1604.3, -2811.2, '205-23---00-0--004-3f0--00---'], // -: long blank brick wall without windows
  [-1713.9, -2466, '50a2-511500-05-102-3d0--00--2'], // -: band of weathered grey boards above the shop
  [-1882.8, -2946.1, '200-13---50-0--004-3f0-e00---'], // -: low brick garage with one wide brown door
  [-1885.9, -2004.7, '30e29000050-0224-4-3800-00--3'], // -: rough stone front, arched porch roof, panelled box bay
  [-1892.7, -3427, '10q29412650-0214-4-3f11-00--2'], // -: arched white hood over the door, flower boxes, iron fence
  [-1565.9, -1508.3, '60q--105530-0--0-2-1u0--00-c4'], // 2834 N Ashland: raised blocks in the parapet, grey metal awnings, drive-through beside it
  [-1503.2, -1495.7, '20622010050---2004-1u00-00--1'], // 2835 N Ashland: deep cornice, porch on heavy columns
  [-1506, -1515.7, '10y22412650-0210-4-1u11-00--2'], // 2841 N Ashland: clipped gable, hood on wooden brackets, oval door light
  [-1501.7, -1522.9, '30c39205500-08-4-4-1u0--00--1'], // 2843 N Ashland: modern, glass over three floors at the left, iron fence
  [-1505.2, -1530.3, '10j2c410650-0204-4-1u21-00--2'], // 2845 N Ashland: big white wooden landing with stairs to the street
  [-1502.8, -1538, '60m39108512-0500-4-1u0--10--3'], // 2849 N Ashland: iron balconies, stone stairs with heavy balusters, roof balustrade
  [-1503.9, -1544.9, '60m391085---0--0-4-1u0--00---'], // 2851 N Ashland: stone stairs with heavy balusters
  [-1503.9, -1553.4, '10j1c411650-0224-4-1u01-20--1'], // 2853 N Ashland: long white stairs sideways to a gabled porch, lattice
  [-1504.7, -1596.3, '500--5---50-0--10221u0--00d--'], // 2901 N Ashland: small gable in the parapet, black sign band
  [-1505.3, -1607.7, '10o28310650-0224-4-1u01-00--2'], // 2905 N Ashland: ornate dark gable with patches, brown wooden stairs
  [-1505, -1615.1, '10n29412650-0820-4-1u11-20--2'], // 2907 N Ashland: small gabled porch, brown wooden stairs
  [-1503.9, -1622.7, '202317003120220005-1u4-a00--3', { high: 12.301 }], // 2909 N Ashland: bay of dark brown metal with terrace on top, iron fence
  [-1509.2, -1703.3, '10o284106---12-4-4-1u0-000--3'], // 2937 N Ashland: white wooden stairs
  [-1509.1, -1711.2, '10j29410650-1250-4-1u01-00--3'], // 2939 N Ashland: brown wooden stairs and balcony
  [-1511.1, -1719, '204-1412650-0200-4-1u11b00--2', { upper: 0xdfd8c2 }], // 2941 N Ashland: ground floor of pale brick, clipped gable
  [-1511, -1726.4, '200-1412650-0860-4-1u11-00-a2', { upper: 0xab9b82 }], // 2945 N Ashland: ground floor of dark red brick, clipped gable, white awning
  [-1508, -1734.4, '10m29410650--254-4-1u01a00--2'], // 2947 N Ashland: wooden porch and balcony at the left, shingles in the gable
  [-1504.9, -1758, '10j2-312650-08-1-2-3801-000-1'], // 2953 N Ashland: brown shingled roof band over a dark red shop front
  [-1504.8, -1767.2, '60o--455500-0--0-26380--00--4'], // 2955 N Ashland: low wide corner shop with plain high front
  [-1560.9, -1800.8, '60m--305500-05-0-2a380--00---'], // 3000 N Ashland: low corner store, glass all along the front
  [-1505.6, -1797.2, '60k--511512014-0-22384--00-d2'], // 3001 N Ashland: corner house, black timbers and heavy black cornice, corner bay, black awning
  [-1508.6, -1958.6, '506--105500-0--0022380--00--1'], // 3051-3057 N Ashland: low corner shop, dark glass along the front
  [-1521.7, -2321, '5004-001000228-80273d4--00--5'], // 3245 N Ashland: grey metal and glass corner bay, rough pale stone base
  [-1521.9, -2365.1, '4004-011021-0--102-380--00---', { sells: 'nails' }], // 3249-3259 N Ashland: large corner block with pale stone bands
  [-1579.6, -2467.5, '20132310021-181004-3d0--20--4'], // 3322 N Ashland: dark front with gabled hood at the door
  [-1581.9, -2518, '500--105500-02-102c360--00--1'], // 3336 N Ashland: pale stone frame, wide grey sign band
  [-1582, -2525.7, '502--005500-05-002-360--00-12'], // 3338 N Ashland: broad dark red awning, low brick base
  [-1582.1, -2532.4, '30e--005500-02-0-2-360--00--1'], // 3340 N Ashland: rough pale stone blocks, papered shop windows
  [-1581.5, -2572.5, '501--01001220--002-362--00--3'], // 3356 N Ashland: white cornice, ground floor faced with pinkish stone slabs
  [-1580.3, -2578.9, '5003-000012205-002-362--004-3', { sells: 'tavern' }], // 3358 N Ashland: white cornice, green shopfront, corner house
  [-1588.3, -2828.8, '20125310330-125404-380--00--4'], // 3506 N Ashland: white wooden balcony over the porch, small pale stones above
  [-1589, -2874.9, '20139010021--2-414-380--00---'], // 3522 N Ashland: curving parapet with small pale stone diamonds
  [-1590.8, -2890.1, '504--3------02-002-380--00-4-'], // 3528 N Ashland: green cloth awning over a wide shop window, banded brick pier
  [-1587.3, -2905.8, '10y1c3-0650-0844-4-3821-00--2'], // 3532 N Ashland: dark old cottage, porch across the front, straight wooden stairs
  [-1590, -2913.4, '10m-8410650-1840-4-380--20--3'], // 3534 N Ashland: pointed roof on dormer bay, white porch posts
  [-1536.1, -2975.9, '60o--412500-05-0-3c3f0--00-72', { high: 10.601 }], // 3555 N Ashland: blue awning, one window high in tall front
  [-1589.1, -2976.7, '501--105550-05-002b3f0--00--1'], // 3556 N Ashland: glass pavilion with metal roof between low brick wings
  [-1540.2, -3016.5, '5013-010500-05-002-360--00-44', { sells: 'taqueria' }], // 3601-3603 N Ashland: rounded corner, green awnings
  [-1540.7, -3028.3, '500--702500-08-0022380--00-d1'], // 3605 N Ashland: low shop, wide black awning, old steel sign frame on the roof
  [-1540.9, -3034, '20621312550-220004-3801-00--2'], // 3609 N Ashland: flat-roofed brick box in front of the gable, iron gate
  [-1594, -3057.5, '10s--412630-0--0-2-380--00--2'], // 3614 N Ashland: wide plain front, yellow board above the shop window
  [-1534.6, -3064.8, '501--3---70-02-002q380--00-4-'], // 3619 N Ashland: large green awning over shop, small green awnings above
  [-1591.6, -3073.6, '20127010000-182404-380--00--4'], // 3620 N Ashland: flat white porch roof, stone sills
  [-1539.2, -3073.1, '20227700030-122404-380--00--4'], // 3621 N Ashland: dark porch with small tiled roof, iron fence
  [-1590.3, -3081.8, '200-1711500-050104-380-e00--1'], // 3622 N Ashland: yellow brick below, broad red brick band above, brown garage door
  [-1597.1, -3087.9, '20021412350-05000c-380--10--2'], // 3624 N Ashland: dark tile roof between end walls, yellow brick ground floor
  [-1590.3, -3096.5, '10o21410650-0200-4-3800-00---', { gable: [6.1, 7.9, 1] }], // 3626 N Ashland: old wooden shop front with blue posts and white panels
  [-1539.7, -3096.2, '200284100122122404-380--20--4'], // 3629 N Ashland: white gabled porch on brick piers, iron fence
  [-1597.5, -3104.5, '10j--411650-0--0-2-380--00--1'], // 3630 N Ashland: shopfront with blue-green frames, high single window in gable
  [-1541.3, -3102.3, '10j27410650-1220-4-3841-00--4'], // 3631 N Ashland: shingled roof on the bay, big shrub, iron fence
  [-1594.4, -3119.4, '10j21701650-0200-4-3810a00--2', { gable: [6, 7.8, 1] }], // 3634 N Ashland: dark red window frames, arched light in white door
  [-1598.1, -3127.2, '30d--011550-0--0-2-380--007-2'], // 3636 N Ashland: bright blue side door, pale blue shopfront
  [-1598.1, -3133.8, '20027010021----504-380--00---'], // 3640 N Ashland: high brick parapet over a pale stone band
  [-1598.2, -3141.8, '60t--105500-08-1-22380--00--1'], // 3642 N Ashland: blue sign band, pictures over the whole window
  [-1594, -3153.6, '507--005500-02-002-381--00--2'], // 3650 N Ashland: long low front, brown patches of paint, hedge below windows
  [-1541.7, -3276.1, '201290100----52404-380--00---'], // 3721 N Ashland: wide concrete stairs, iron balcony on top of the dark porch
  [-1541.9, -3283.8, '204253-00---123404-380--40---'], // 3723 N Ashland: wooden balcony on the porch, brick piers with iron fence
  [-1545.6, -3298.7, '10m--412650-0--0-2-380--00--2'], // 3729 N Ashland: red metal skirt roof over shop, red side door, brown timber
  [-1538, -3309.9, '500--005540-02-003-381--00--2', { high: 6.801 }], // 3731-3735 N Ashland: arched middle over glass garage door, brick piers
  [-1596, -3313.5, '10s214125---0810-4-380-000---'], // 3732 N Ashland: red door under a small dark hood, white shutters
  [-1596.2, -3320.7, '20621410550-0800-4-3801710---', { upper: 0xe0dfd9 }], // 3736 N Ashland: ground floor of tan brick, blue double doors, large white window grid
  [-1538.3, -3325.1, '500--005540-08-003-381--00--2', { high: 6.701 }], // 3737-3739 N Ashland: arched middle over glass garage door, brick piers
  [-1596.4, -3329.7, '20417411550-080404-3801-00---', { gable: [4.6, 7.2, 1] }], // 3738 N Ashland: steep gable, white window frames, wire fence
  [-1595.9, -3374.9, '5063-151330-08-002-381--00--2'], // 3752 N Ashland: patterned brick, coloured tiles under shop window, set-back top
  [-1602.6, -3388.1, '500--700300-0--002-3f0--00--4'], // 3754-3756 N Ashland: long low corner house, glass shopfront
  [-1597.5, -3447, '60j37508500-0-54-4-360--00--1'], // 3810 N Ashland: white frame round deep balconies, black pergola on the roof terrace
  [-1599.2, -3454.6, '30d320---12----0-4-380--00---'], // 3812 N Ashland: pale cornice with small brackets following the bay
  [-1598, -3492.5, '5073-131030-02-002-381--00--2'], // 3824 N Ashland: small arched door left and arched window right of the shop
  [-1597.4, -3500.8, '5073-011330-02-802-388--00--3'], // 3826 N Ashland: grey stone ground floor with small wide window
  [-1597.6, -3508.4, '5073-010330-02-00a-382--00--3'], // 3830 N Ashland: dark glass shopfront at the right, two doors side by side
  [-1602.9, -3532.6, '5002-0120---05-002-380--00d-2'], // 3838 N Ashland: black shop front, second door on the right in carved stone frame
  [-1603.1, -3539.6, '5002-010350-05-012-382--00d-3'], // 3840 N Ashland: small pale diamonds in the parapet, black shopfront
  [-1599.5, -3635.3, '5073-112330-02-002-381--00--2'], // 3906 N Ashland: high blank parapet, second white door at the right
  [-1550.5, -3637.4, '10p21411650-0220-4-3811-00--2'], // 3907 N Ashland: small hipped porch at the left, white fence
  [-1603.3, -3657.4, '5003-002350-0--022-380--00--2'], // 3912 N Ashland: row of brick zigzags under the parapet, sunk brick panels
  [-1603.6, -3665.4, '10u--410650-18-0-21384--00--4'], // 3916 N Ashland: yellow brick ground floor, wide red door
  [-1549.6, -3671.1, '500--000512212-002-384--00d-6'], // 3917 N Ashland: black shallow bays, stone brackets at the corners, black shop front
  [-1602.2, -3688.5, '20033010050-120804-3800-00--4', { gable: [9.4, 10.5, 1] }], // 3922 N Ashland: low gable, pale stone base, big shrub
  [-1601.7, -3696.1, '502--012550-0--002-380--00--2'], // 3926 N Ashland: green tile roof edge, large glass shopfront with round lamps
  [-1552.6, -3711.7, '507--105570-02-002n380--00-91'], // 3931 N Ashland: dark shingled skirt roof, purple awning, black base
  [-1609.8, -3734.1, '5003-015560002-102l3810-00--2'], // 3938 N Ashland: short dark roof band between brick piers, pale stone corner blocks
  [-1550.5, -3757.2, '501--011530-05-002-360--00--5'], // 3947 N Ashland: part of long block, toothed stone round windows, stone portal between shops
  [-1552.6, -3765.1, '5013-011530-02-002-360--00---'], // 3949 N Ashland: corner end of long block, toothed stone round windows
  [-1630.8, -3425.9, '20527001050-022004-3f10-20--2'], // 1614 N Damen: gabled porch on pale posts, brick fence piers
  [-1640.5, -3426.1, '20527008030-080404-3fg--10--3'], // 1618 N Damen: three round stone arches on the first floor, small balconies
  [-1346.4, -1209, '200320100------804-360--00---'], // 2704 N Greenview: pale stone lintels and stone base, iron fence
  [-1344.9, -1221.6, '200370002---080404-362--00--2'], // 2708 N Greenview: narrow high house, arched windows and door
  [-1345.4, -1240.5, '200210--021-0--104-360--00---'], // 2716 N Greenview: broad pale stone bands on red brick
  [-1346.7, -1297.5, '30c232---210--00-4-3601-00---', { high: 6.501 }], // 2734 N Greenview: rounded dormers in the mansard, stone stairs with iron gate
  [-1348.9, -1305.4, '10j-c412650-0204-4-360-710--1', { gable: [8.7, 11.9, 1] }], // 2738 N Greenview: grey shingles in the gable, round-topped recess, blue double door
  [-1347.4, -1312.6, '10j19410650--224-4-3601-00--3', { gable: [6.2, 9.7, 1] }], // 2740 N Greenview: small cottage, porch under a side sweep of the roof
  [-1347, -1320.3, '11023015250-0806-4-3600e10--1', { gable: [6.2, 7.9, 1] }], // 2742 N Greenview: huge round window with small curved balcony, quoins, iron fence
  [-1340.8, -1345.4, '2012701201200--404-360--00--2'], // 2748-2750 N Greenview: dark bracketed cornice, plain wide front
  [-1351.5, -1438.1, '20326000021-080004-362-210--3'], // 2814 N Greenview: three stone-framed openings below, orange wooden door
  [-1345.3, -1615.1, '200350020122050404-360--00--4', { round: true }], // 2906 N Greenview: wide block of flats, wooden balconies at the right end
  [-1366.3, -1929.8, '200-70110---0--c05-360--00---', { high: 11.601 }], // 3044 N Greenview: pale stone base under red brick
  [-1321.7, -2047.2, '201-23---00-0--004-360--00---'], // 3115 N Greenview: low blank brick garage by the alley
  [-1331.4, -2118.8, '204270-----238-404-364--00---'], // 3141 N Greenview: corner turret with pointed roof, huge arched window of rough stone
  [-1335.6, -2319.3, '10j22412650-0810-4-3d11-00--2'], // 3241 N Greenview: iron fence, flared eaves
  [-1363.5, -2331.9, '204353023122080404-381--10--2'], // 3244 N Greenview: dark porches at the left side
  [-1367.8, -2539.9, '10q11411650-0800-4-3801000--1'], // 3344 N Greenview: lantern at the corner, small square window beside the door
  [-1386.2, -2861.1, '20137012521-020404-38h--00--2'], // 3516 N Greenview: entrance in set back left part with stone frame
  [-1385.8, -2870.6, '200297002122082c04-382--00--2'], // 3518 N Greenview: great round arched window, rough stone base, dark porch
  [-1383.8, -2882.7, '10j26501650-02-0-4-3801-00--1', { gable: [7, 9.8, 2] }], // 3522 N Greenview: tall red brick chimney at the left, dark gable boards
  [-1386, -2894.9, '10j224--650-0--0-4-3801-00---', { gable: [7, 9.3, 1] }], // 3526 N Greenview
  [-1387, -2914.7, '200290100---182404-380--00--4'], // 3534 N Greenview: white porch with hipped roof, wide wooden stairs
  [-1389.5, -2927.9, '206251------020004-38g--10---'], // 3538 N Greenview: arched entrance, wide row of dark windows
  [-1386.3, -2939.6, '10o25410650-0840-4-380--00---'], // 3542 N Greenview: white wooden porch with balusters, black iron fence
  [-1468.9, -3556.5, '10n2c412650-0824-4-3f03-00--1'], // 3844 N Greenview: stone-faced ground floor, white porch at the side, row of attic windows
  [-1469.5, -3594, '10u2c412650-081c-4-3f94a00--2', { gable: [7.6, 11, 180] }], // 3858 N Greenview: stone ground floor with white garage door, arched gable window
  [-1424.5, -3683.5, '20332002070-08-004-3f0--00--1'], // 3921 N Greenview: narrow front, iron balconies, entrance on right side set back
  [-1474.9, -3690.8, '20029000050-080404-3f01-10--4', { gable: [9.4, 12.8, 1] }], // 3922 N Greenview: steep stone-capped gable, dormer, stone bay with dark roof
  [-1477, -3698.5, '201220001622080004-3f21-00--3', { high: 8.001 }], // 3926 N Greenview: stone balustrade over bracketed cornice, dark mansard behind
  [-1479.1, -3705.7, '20131018050-0--804-3f8--00--3'], // 3928 N Greenview: narrow, pale stone ground floor, iron balconies at the middle windows
  [-1476.9, -3713.1, '20q39002000-085c04-3f0--00--1'], // 3930 N Greenview: deep brick balconies, top floor set back, stone base
  [-1428.4, -3714.2, '10k28410650-0224-4-3f21-00--3'], // 3931 N Greenview: white iron fence, arched porch
  [-1477.2, -3721, '20435018021-050d04-3f8--00--1'], // 3932 N Greenview: pale stone bands, shallow iron balconies, stone ground floor
  [-1420.9, -3721.7, '20035002000-080104-3f0--00--1'], // 3933 N Greenview: narrow side lights, iron balconies, stone bands
  [-1473.2, -3728.5, '30c37200521-0800-4-3f2--00--3'], // 3934 N Greenview: top floor set back behind stone balustrade, lanterns at door
  [-1415, -3728.6, '20237012050-0--604-3f0--00--1'], // 3935-3937 N Greenview: pale stone quoins at the corners, slim side windows
  [-1474.2, -3745.8, '30d29000050-1824-4-3f0--40--4'], // 3940 N Greenview: balcony with iron rail on the porch, small peak over bay
  [-1472.1, -3758.8, '30d270000---1224-4-3f0--00--4'], // 3944 N Greenview: flat-roofed porch on slim posts, hedge in front
  [-1433.5, -3763.4, '207355100120140c04-3fc--00--6'], // 3945-3947 N Greenview: dark metal corner bays, stone ground floor
  [-1472.6, -3768.7, '30d28010521-0514-4-3f2--00--3'], // 3948 N Greenview: green copper gable hood over the entrance
  [-1476.5, -3738.1, '30c3720006000801-5-3f00-10--4', { high: 12.201 }], // 3938 N Greenview Ave: slate mansard with wide dormer, stone bands between floors
  [-1843.2, -2836.6, '10k22410650-0840-4-3d00-00---'], // 3511 N Hermitage: dark roof with a broad gabled front, white porch with trim
  [-1841.6, -2841.7, '20027011021-022104-3f1-f20--2'], // 3513 N Hermitage: pale bands, white gable on porch, wooden double doors
  [-1842, -2864.6, '200250110---022c04-3f1--20--2'], // 3521 N Hermitage: white gable on porch, pale stone base
  [-1845.1, -2873.5, '10j2a410650-0824-4-3f21-00--2'], // 3523 N Hermitage: arched upper window, white stairs that turn
  [-1886, -2878.4, '10n--210630-18-0-2-3d4--00e-4'], // 3526 N Hermitage: false front of siding, dark brown shopfront
  [-1842.2, -2888.9, '200260102122021404-3f2--00--3'], // 3529 N Hermitage: round arched upper windows, wooden picket fence
  [-1844.4, -2903.9, '10y25710650-0240-4-3f20-00--2', { gable: [7.8, 11.6, 1] }], // 3533 N Hermitage: yellow gable, dark red roof and door
  [-1880.4, -2899.4, '60m113--570-0--1-4-3f0--00---'], // 3534 N Hermitage: rough block wall with garage doors, brown brick band, terrace above
  [-1884.1, -2912.1, '10s26410650-1620-4-3f00-20--4', { gable: [7, 9.7, 1] }], // 3536 N Hermitage: pointed gable over bay, white porch rails
  [-1884.8, -2919.5, '10u-2410650-3820-4-3f0--00--4'], // 3538 N Hermitage: pointed turret roof over the bay, small dormer
  [-1844.5, -2920.8, '10j26411650-0220-4-3f10-00--2', { gable: [7.8, 11.6, 180] }], // 3539 N Hermitage: brick posts at the stairs, chimney right
  [-1845.5, -2934.8, '10o26410650-1840-4-3f41400--3', { gable: [7, 10.2, 1] }], // 3543 N Hermitage: pale green door, white porch rail
  [-1884.8, -2973.3, '20135012500-050404-3f0--10--4'], // 3554-3556 N Hermitage: round stone arch at the door, round arches top middle
  [-1878.6, -3013, '20037412521-0--404-3f0--00--2'], // 3600-3602 N Hermitage: corner block of flats, wide white cornice, cut corner with windows
  [-1885.1, -3051.4, '10m27410650-1820-4-3f01-00--4'], // 3614 N Hermitage: corner house at the alley
  [-1841.8, -3052.7, '20033708500-020004-3f0--00--2'], // 3615 N Hermitage: taller stair tower on the left, steel balconies on the right
  [-1886.8, -3059.4, '20735010370-180c04-3f0--00--4'], // 3618 N Hermitage: raised parapet over bay, stone base, door in the base
  [-1839.2, -3060.9, '209290010500020405-3f00-10--3', { high: 9.001 }], // 3619 N Hermitage: pale slate roof, wide stone stairs
  [-1885.5, -3066.3, '201390001120121004-3f0--00--4'], // 3620 N Hermitage: dark heavy cornice, pale keystones over windows
  [-1884.8, -3074.5, '30d29010040-1204-4-3f0--00--4'], // 3622 N Hermitage: small round crown over the bay
  [-1886, -3082, '20529010030-122404-3f0--c0--4'], // 3624 N Hermitage: brick porch with balcony on top, stone urn, glass block basement
  [-1842.2, -3090.4, '10p27412650-0224-4-3f00-00--1'], // 3629 N Hermitage: half-round fan window in the gable, white stairs
  [-1884.1, -3097.5, '10k2c410650-1854-4-3f01-00--4'], // 3630 N Hermitage: brown wooden stairs, porch with balcony above
  [-1841.7, -3098.2, '10k21410650-1240-4-3f41-00--4'], // 3631 N Hermitage: white porch rail, dark porch roof
  [-1884.9, -3105.9, '2052a012330-220414-3fh--10--2'], // 3632 N Hermitage: battlement parapet with small stone diamonds
  [-1843.5, -3106.2, '20022012021-080005-3f0--00--1', { high: 8.301 }], // 3633 N Hermitage: two round arched windows on ground floor
  [-1843.1, -3121.1, '10k16411650-1200-4-3f01-10--1', { gable: [4.7, 9, 1] }], // 3639 N Hermitage: black shutters, broad low gable, iron gate
  [-1887.8, -3128, '10o2a410650-3824-c-3f01-20--4'], // 3640 N Hermitage: small pointed roof on bay, grey stairs, iron fence
  [-1886.4, -3135.5, '204270100122186404-3f0--00-14'], // 3642 N Hermitage: dark red awning over the door
  [-1842.4, -3135.6, '20635012500-080404-3f1--00--2'], // 3643 N Hermitage: iron balconies, round bushes at the door
  [-1842.9, -3144.1, '10j28400650-1204-c-3f01-10--4'], // 3645 N Hermitage: recessed balcony over the doors, wooden stairs
  [-1843.5, -3152.2, '20228010000-122404-3f0--00--4'], // 3647 N Hermitage: white porch columns and white stairs
  [-1842.5, -3167.8, '10j16413650-1824-4-3f01f00--1'], // 3653 N Hermitage: barrel arched porch roof, wooden door
  [-1845.6, -3231.7, '10v27411650-0224-4-3f01-20--2'], // 3709 N Hermitage: small gabled porch
  [-1838.7, -3272, '10o1a411650-1224-4-3f01-00--1', { gable: [5.9, 9.6, 2] }], // 3721 N Hermitage: carved ornament at the gable peak, bay also in basement
  [-1844.8, -3278.1, '207-3412550-08-404-3f0--00--1', { hip: [3.6, 4.9, 2] }], // 3723 N Hermitage: low bungalow, bow window, white iron fence
  [-1842.7, -3293.7, '10n17415250-1224-4-3f01f00--1'], // 3729 N Hermitage: oval topped gable window, carved wooden door
  [-1845.7, -3310.2, '10k17411550-0524-4-3f01-00--1'], // 3733 N Hermitage: flat square porch, ivy on the right
  [-1846.6, -3317.7, '10o174--650-0290-4-3f01-10---', { gable: [4.8, 8.9, 1] }], // 3737 N Hermitage: closed glazed front porch, lattice below
  [-1845.6, -3324.3, '10m28411650-0224-c-3f11a00--2'], // 3739 N Hermitage: white doors with red panels, white stairs
  [-1890.9, -3330.2, '20435300000-182404-3f0--00--4'], // 3740 N Hermitage: small porch roof with tiles
  [-1846.1, -3332.1, '20b16410250-020004-3f01-10--1', { gable: [4.5, 8.1, 1] }], // 3741 N Hermitage: low broad gabled front porch, row of windows, side dormers
  [-1889.2, -3354.8, '10n16411650-1814-4-3f01-00--1', { gable: [4.9, 9, 2] }], // 3748 N Hermitage: white half-round fan over the upper window
  [-1847.2, -3354.7, '10k29410650-12-0-4-3f01-00--3'], // 3749 N Hermitage: long straight white stairs to upper door, copper bay roof
  [-1890.7, -3368.2, '30d28010050-1824-4-3f0--00--4'], // 3752 N Hermitage: pointed peak over the bay, stone porch
  [-1848, -3370, '10m18411650-0204-4-3f01-10--1'], // 3753 N Hermitage: weathered boards, wooden stairs
  [-1890.5, -3377.8, '10q28412650-0224-4-3f10-00--2'], // 3756 N Hermitage: white posts and rails, gabled dormer, huge tree in front
  [-1893.6, -3385.5, '20027010521-0--504-3f2--00--2'], // 3758 N Hermitage: corner house, broad pale band at the top, no door
  [-1848.4, -3385.3, '30c27211070-0804-4-3f0--10--3'], // 3759 N Hermitage: round arches on ground floor, stone balustrade on the roof
  [-1900.3, -3410.9, '20127010050-0--404-3f0--00--1'], // 3800 N Hermitage: corner house, nearly blank wall with one column of windows
  [-1892.8, -3419.3, '10o28411650-0824-4-3f11-00--2'], // 3802 N Hermitage: dark red stairs
  [-1848.2, -3429.2, '10y16611650-1224-4-3f01-20--1', { gable: [5.1, 8.6, 1] }], // 3807 N Hermitage: carved wood in the gable, green trim, gabled porch
  [-1892.8, -3442.2, '10u2a415650-2814-c-3f04-00--2'], // 3810 N Hermitage: round-topped gable window, brick basement, dark red stairs
  [-1849.4, -3443.2, '10j18411650-0224-4-3f01-00--1', { gable: [4.4, 7.8, 1] }], // 3811 N Hermitage: steep gable porch, side dormer, white chimney
  [-1893.4, -3449.6, '10j26410650-1820-c-3f01-20--4'], // 3812 N Hermitage: small gable over porch, white stairs
  [-1850.9, -3458.3, '10k15411650-0200-4-3f01-10--1', { gable: [4.5, 8.9, 2] }], // 3817 N Hermitage: broad low gabled front porch, wide row of windows
  [-1893.5, -3472.7, '10o17412650-0824-4-3f01-00--1', { gable: [4.9, 8.5, 1] }], // 3820 N Hermitage: white stairs, side dormer
  [-1852.4, -3496.3, '10j26500550-2224-4-3f00-00--2'], // 3829 N Hermitage: modern black frames, flat black porch roof
  [-1894.2, -3504.1, '20412012050-080414-3f0--11--1', { hip: [3.8, 6.3, 2] }], // 3830 N Hermitage: bungalow, tan boards in the clipped gable, small stone diamonds
  [-1892.5, -3510.8, '10j16410650-0800-4-3f01010--1', { gable: [4.6, 8.7, 1] }], // 3832 N Hermitage: flower boxes, red door, chimney on left
  [-1851.7, -3519.2, '10j16411650-0200-4-3f01-10--1'], // 3837 N Hermitage: narrow evergreen before the front, glazed front room
  [-1892.3, -3525.9, '20527002421-08-405-3f1--00--2', { high: 8.801 }], // 3838 N Hermitage: arched windows with pale stone caps, brick gate posts
  [-1851.1, -3532.8, '10k27412650-0220-4-3f10-00--2'], // 3841 N Hermitage: white gable, grey stairs, chimney on right
  [-1894, -3548.7, '10m22410650-0-20-4-3f21-00--3', { gable: [7, 9.2, 1] }], // 3846 N Hermitage: small attic window in the gable, corner boards
  [-1851.5, -3549.9, '10k29410650-2210-4-3f01-00--3'], // 3847 N Hermitage: brown wooden stairs, closed white front part
  [-1896.2, -3556.6, '10j3650051201820-4-3f0--00--4'], // 3848 N Hermitage: dark cornice on white front
  [-1892.7, -3564.2, '10o18411650-0240-4-3f01-00--1', { gable: [4.9, 9.2, 2] }], // 3850 N Hermitage: white porch rail and lattice
  [-1894.6, -3571.9, '10k22500650-1240-4-3f41-00--4'], // 3852 N Hermitage: tall steep gable, dark trim, wide porch roof
  [-1898, -3578.9, '10m27412650-0224-4-3f00-00--1'], // 3854 N Hermitage: half-round fan window over upper window
  [-1854.3, -3579, '10j27410650-02-0-4-3f00-00--1'], // 3857 N Hermitage: low front addition on the right with dark roof
  [-1856.2, -3646.9, '10v17411650-0244-4-3f01200--1', { gable: [4.4, 8.2, 1] }], // 3911 N Hermitage: orange wooden door, white porch and wide white stairs
  [-1853.1, -3666.1, '10j154--650-0260-4-3f00-00---'], // 3917 N Hermitage: plain front, metal awnings
  [-1895.6, -3671.7, '20025001000-280404-3fh--00--2'], // 3918 N Hermitage: door at ground level in set back wing
  [-1853.4, -3673.6, '10k18410550-0210-4-3f01-00--1'], // 3921 N Hermitage: pale blue stairs, round bushes
  [-1898.1, -3680, '10o28410650-0804-4-3f20910--3'], // 3922 N Hermitage: purple door, tall ground floor windows
  [-1854.4, -3681, '10n18411650-1224-4-3f01200--1'], // 3923 N Hermitage: bright orange door, dark red stairs
  [-1897.4, -3696.5, '10y17411650-0800-4-3f01010--1', { gable: [5.4, 8.6, 2] }], // 3926 N Hermitage: red wooden door, white picket skirt
  [-1901.2, -3702.7, '20425012550-052004-3f00-00--1'], // 3928 N Hermitage: half-round fan window above, white lattice below porch
  [-1853.3, -3704.2, '10j26410550-0220-4-3f00e00--3'], // 3931 N Hermitage: shingled roof over porch and bay, white picket fence
  [-1897.3, -3710.8, '10n27410650-1824-4-3f01-20--4'], // 3932 N Hermitage: small gable on the porch, round vent in gable
  [-1855.2, -3711.5, '10k27410650-3824-4-3f04-60--3'], // 3933 N Hermitage: pointed roof on the bay, balcony over porch, arched gable window
  [-1896.1, -3718.2, '10q29410650-1854-4-3f01-00--4'], // 3934 N Hermitage: shingled gable, recessed balcony over small gabled porch
  [-1898.8, -3726.9, '10n25411650-0840-4-3f11-20--2', { gable: [7, 10.2, 2] }], // 3936 N Hermitage: white porch rails, small gable over the steps
  [-1854.9, -3727.9, '10j28410650-0504-4-3f20210--2'], // 3937 N Hermitage: recessed porch, orange wooden door, grey stairs
  [-1900.6, -3732.4, '10o25410650-1820-c-3f01900--2', { gable: [7.7, 11.2, 1] }], // 3938 N Hermitage: purple red doors, low wooden fence
  [-1854.3, -3734.6, '10t28410650-1224-4-3f01-00--4'], // 3941 N Hermitage: red carved wood arch in the gable
  [-1897.4, -3741.5, '10m22411650-0241-4-3f11-00--2', { gable: [7, 9.8, 1] }], // 3942 N Hermitage: porch with lattice band, dark screened fence
  [-1854.4, -3742.5, '10k184-3650-1224-4-3f01000--1'], // 3943 N Hermitage: dark red door, iron fence
  [-1842.9, -3218.6, '206270-1000-0--404-3f0--00--2'], // 3703 N Hermitage Ave: plain high parapet, iron fence
  [-1849.6, -3479.9, '20629502350-082404-3f10-00--2'], // 3825 N Hermitage Ave 1: two gables, tall arched window, dark timber porch, wide stairs
  [-1896.2, -3487.6, '10n-6412650-1800-4-3f0--00--1', { gable: [5.9, 9.5, 1] }], // 3826 N Hermitage Ave 1: small shingled roof across the front, wooden arch beside
  [-2017.7, -1804.1, '201313---122020004-380-410---'], // 3000 N Honore: corner house, brick patterned cornice, green door
  [-1982.6, -1789, '20427001021-020404-381--10--2', { high: 8.801 }], // 3003 N Honore: roof terrace behind parapet, stone on the side wall
  [-1983.1, -1796.5, '202220000---0--004-382--00--2'], // 3005 N Honore
  [-1983.2, -1804.5, '20429001021-080005-381--10--2', { high: 9.101 }], // 3007 N Honore: dark metal stairs
  [-2020.8, -1947.5, '20727601500-080404-381--00--2'], // 3056-3058 N Honore: dark wooden landing and stairs, dark green window frames
  [-1989.9, -1993.2, '204-2415550-080004-380--10--1'], // 3101 N Honore: low bungalow with grey roof, wire fence
  [-1223.1, -1907.8, '5003-010030216-002l3d4--00-d4'], // 3039 N Lincoln: raised brick crown over the bay, black awning
  [-1278.1, -1886.1, '505--0---30-05-002-3d0--00---'], // 3044-3046 N Lincoln: long low shopfront of glass
  [-1285.1, -1895.2, '5002-004050-02-002-3d0--00--3'], // 3050 N Lincoln: huge slanted studio window, green glass strip, raised ends
  [-1303.4, -1920.5, '60k3-400512-12-0-2-3d4--00--5'], // 3060 N Lincoln: pale blue metal bay, round arched top windows, dark shopfront
  [-1284.8, -1963.9, '50n2-505521-0--002-3d0--00d-3'], // 3067 N Lincoln: black shopfront below pale upper floor
  [-1295.8, -1963.9, '5092-101500-05-002-380--00--7', { sells: 'furniture' }], // 3069-3071 N Lincoln: black-painted ground floor, stone framed door, arched window at the corner
  [-1410.4, -2013.4, '5002-005030-05-00213d0--00--2'], // 3114 N Lincoln: silver duct up the middle of the front
  [-1384.7, -2058, '60r--5--500-05-0-2-3d0--00---'], // 3119 N Lincoln: wide glass on both sides of the door
  [-1435.7, -2041.8, '60p--1--500-08-0-2l3d0--00-d-'], // 3126 N Lincoln: black round awning over the door
  [-1439.2, -2049.3, '10k3-410650-18-1-223d40-00--4'], // 3128 N Lincoln: low wide gable, black shop sign band, doors at both ends
  [-1448.2, -2050.8, '50a--5---00-05-002-3d0--00---'], // 3130 N Lincoln: peeling black paint, wide glass front
  [-1458.7, -2060.6, '5062-410521-05-012i3d0--00-44'], // 3136 N Lincoln: diamond pattern in the brick, green awning, white base
  [-1465.9, -2065.5, '30c2-212500-08-0-2c3d0--00--1'], // 3138 N Lincoln: smooth pale front, one wide window
  [-1484.9, -2078.4, '5003-300000216-00273d4--00d-4'], // 3146 N Lincoln: black shopfront
  [-1596.1, -2228.2, '5062-102500-08-003c3d0--00--3', { high: 9.601 }], // 3212 N Lincoln: plain front with a wide group of windows
  [-1596.5, -2245, '60o--2--500-02-0-2q3d0--00---'], // 3216-3218 N Lincoln: low plain front, three large panes
  [-1686, -2421.5, '5042-010021-02-002-3d0--00--6'], // 3306 N Lincoln: stone pilasters, carved stone door frame, patterned panel
  [-1702, -2433.9, '60y--3--500-0--0-2k3d0--00-e-'], // 3312-3316 N Lincoln: dark brown awning along the whole front
  [-1670.8, -2457.7, '40c4-203521-02-0-2-3f0--00--b'], // 3321-3325 N Lincoln: six tall round arches, top floor above a cornice
  [-1724.6, -2489, '50b--5---00-0--10263d0--00---'], // 3332-3334 N Lincoln: white tiles with a black checkered band
  [-1693.7, -2511.5, '10s--2--600-05-0-2-3d0--00---', { sells: 'noodles' }], // 3335 N Lincoln: slanted awning frame, low front between tall houses
  [-1730.2, -2507.4, '5003-012550-05-002-3d0--00--5', { sells: 'noodles' }], // 3336-3342 N Lincoln: wide front, small pale stone door frame
  [-1696.8, -2518.4, '5003-000012212-002l3d4--00-84'], // 3339 N Lincoln: raised crown over the bay, dark blue awning
  [-1695.2, -2527.2, '5003-012521-08-80223d9--00--2'], // 3341 N Lincoln: toothed brick cornice, rough stone ground floor
  [-1774.4, -2651.7, '5002-010000-0--002-3f0--00--6'], // 3413-3419 N Lincoln: long low front beside the elevated tracks
  [-1817.1, -2659.2, '500--012030-02-003-3d1--00--2', { high: 10.301 }], // 3422 N Lincoln: high stepped parapet with small window, glazed shopfront
  [-1839.1, -2654.9, '10j27410500-0804-4-3f0-e10--2'], // 3424 N Lincoln: brown wooden door under a small roof ledge
  [-1779.7, -2671.1, '60j--4--500-05-1-2g3d0--00---'], // 3425 N Lincoln: black and white striped entrance
  [-1782.3, -2680.1, '10z--4--650-05-0-2-3d0--00---'], // 3427 N Lincoln: green tile roof strip between dark brick piers
  [-1817.2, -2675.1, '5013-302500216-002-3d4--00--3'], // 3430 N Lincoln: corner house, iron balconies, wooden pergola on roof
  [-1863.5, -2705.2, '60t--1--500-05-0-2c3d0--00---'], // 3436 N Lincoln: low glass front behind parking
  [-1835.4, -2769, '5043-000021-02-202-3f2--00--3'], // 3457-3461 N Lincoln: stone quoins, rounded corner, small arched window
  [-1867.7, -2759, '504--610530228-002-3f4--00--3'], // 3460 N Lincoln: dark green wooden bay, small dark awning at the door
  [-1893.4, -2808.6, '5044-010021-05-102-3f0--00--5', { sells: 'hair' }], // 3500 N Lincoln: recessed balconies in the middle, stone bands
  [-1835.2, -2819.1, '502--7---00-0--002-3d0--00-d-'], // 3501 N Lincoln: long blank front, black awning
  [-1904.7, -2824.7, '5062-011040-02-01213d0--00-d3'], // 3510 N Lincoln: curved parapet with stone shield, black awning
  [-1880.7, -2857.2, '5082-002521-0--002-3f0--004-7', { sells: 'nails' }], // 3511-3523 N Lincoln: long low block, large window grids, dark green shop fronts
  [-1906.7, -2832.4, '10o23410650-1850-5-3d0-000--4', { high: 7.801 }], // 3512 N Lincoln: dark red balcony, brick base, dark red door
  [-1912.6, -2841.7, '50b--1---30-05-002c3f0--00---'], // 3514 N Lincoln: grey stepped brick pattern above the door
  [-1916.6, -2852.6, '10o2741061231814-c-3d0-000--4'], // 3520 N Lincoln: two bright red doors, dark stairs with white rails
  [-1919.2, -2860.1, '60u--6--500-02-0-2l3d0--00---'], // 3522 N Lincoln: one wide window in a plain dark blue front
  [-1907.7, -2917, '504--0---30-02-002-3f0--00---'], // 3537-3541 N Lincoln: orange red and yellow painted panels
  [-1673.1, -2492.5, '504--013500-0--402-3f0--80--5'], // 3330 N Marshfield: long strips of glass blocks with small windows
  [-1675, -2499.6, '5002-003500-08-402a3f0--80--2'], // 3332-3334 N Marshfield: strips of glass blocks with small windows, high blank wall
  [-1675.9, -2527, '20035010030-140c04-3f0--10--7'], // 3340-3342 N Marshfield: stone base, two bays with raised parapets
  [-1675.4, -2576.6, '20044002000-020404-3f0--00--1'], // 3358 N Marshfield: recessed balconies with iron rails, top floor set back
  [-1679, -2696.3, '204250105502120004-3f40-10--4', { gable: [7, 10.4, 1] }], // 3430 N Marshfield: big gabled dormer with bay on the roof
  [-1680.5, -2719.3, '10p26410650-1240-4-3f40-00--3', { gable: [7, 10.4, 1] }], // 3438 N Marshfield: big shingled gable over the upper floor, white porch posts
  [-1638.9, -2724, '20722000050-122004-3f01-00--4'], // 3439 N Marshfield: red metal porch roof on the left
  [-1682.6, -2772.4, '20328000221-080404-3f2--10--3'], // 3454 N Marshfield: three tall round arches on both floors
  [-1642.4, -2821, '10s26412650-0240-4-3f0--01--1', { hip: [6.7, 9.6, 1] }], // 3505 N Marshfield: roof dormer, lattice under white porch
  [-1642.5, -2828.4, '10j27411650-0240-4-3f0--02--1', { hip: [6.9, 8.2, 1] }], // 3507 N Marshfield: red roof with hipped dormer, white porch
  [-1637.8, -2836.6, '20525011530-121414-3fh-380--4'], // 3509 N Marshfield: glass block basement, small stone diamonds, yellow door
  [-1641.5, -2860.2, '10j27410650-3220-4-3f0--00--3'], // 3517 N Marshfield: corner turret, tan roof with eyebrow dormer
  [-1642.5, -2875.7, '10j-6410650-1240-4-3f0--00--3', { gable: [6.2, 10, 2] }], // 3523 N Marshfield: steep gable, brown porch posts and lattice
  [-1641.8, -2882.1, '10j28410650-3840-4-3f4--00--4'], // 3525 N Marshfield: pointed turret, wide white porch with columns
  [-1684.9, -2891.5, '30e21411550-0800-4-3f00-00--1', { gable: [7, 9.6, 1] }], // 3528 N Marshfield: patchwork stone, half-timbered gable, round arched door
  [-1640.7, -2897.3, '20716010240-022005-3f2--00--2', { high: 5.201 }], // 3529 N Marshfield: raised curved gable parapet with two arched windows
  [-1682.1, -2906.8, '10m17410650-0540-4-3f01400--1'], // 3532 N Marshfield: brown wooden stairs, dark green door
  [-1644.3, -2906.3, '10j27410650-3220-4-3f0--00--3'], // 3533 N Marshfield: red roof, corner turret, half round dormer
  [-1685.1, -2929.4, '10m17412650-0240-4-3f01-00--1', { gable: [5.4, 8.9, 1] }], // 3540 N Marshfield: white porch rails and lattice, small bay in gable
  [-1679.1, -2967.9, '20027411021-0--404-3f0--00--2'], // 3548-3554 N Marshfield: small window high in the middle, iron fence
  [-1636.8, -2980.2, '200210305002150004-3f4--00---'], // 3557 N Marshfield: corner house, wooden oriel over the corner door
  [-1680.1, -3044, '10s22410650-0--0-4-3f21-00--2'], // 3610 N Marshfield: corner at the alley, no door seen
  [-1643.2, -3055.7, '10v22412650-0220-4-3f11-00--2'], // 3615 N Marshfield: cream gable over pale green walls
  [-1644, -3071.2, '10n27410650-1824-4-3f01-80--4', { gable: [7.4, 11.1, 1] }], // 3619 N Marshfield: brown stairs, glass block basement
  [-1686.4, -3077.3, '2002741201220--604-3f0--00--2'], // 3622 N Marshfield: white cornice below brick parapet, brick quoins, no door seen
  [-1645.2, -3078.5, '10v29410650-1264-4-3f00-00--4', { gable: [7.2, 9, 1] }], // 3623 N Marshfield: pale green front, small awning over door
  [-1689.7, -3086.4, '10q184--650-0824-4-3f01-00---', { gable: [5.4, 8.7, 180] }], // 3624 N Marshfield: white stairs, triple window
  [-1688.7, -3093.4, '10y28410650-1804-c-3f01a00--4'], // 3626 N Marshfield: white double doors on dark front
  [-1644.4, -3101.7, '10k26410650-1820-4-3f00-20--4'], // 3629 N Marshfield: gabled corner porch with white stairs
  [-1690.2, -3101.4, '30d25511521-0810-4-3f1--00--2'], // 3630 N Marshfield: lattice railing on the roof edge, black hood
  [-1692.3, -3108.2, '20427012050-222804-3f00-00--2'], // 3632 N Marshfield: shallow arched window frames of stone, tall chimney, stone base
  [-1646.8, -3109.8, '20025012530-021414-3fh--00--2'], // 3633 N Marshfield: recessed left entry wing, small stone diamonds
  [-1690.2, -3124.3, '60m28100500-1804-4-3f0-d00--4'], // 3636 N Marshfield: smooth modern front, black door
  [-1646.4, -3123.1, '20b28400550-082404-3f20-00--2', { gable: [7.5, 10, 180] }], // 3637 N Marshfield: open truss gable on tall porch
  [-1646.4, -3132, '20q27510550-021004-3f00-00--4'], // 3641 N Marshfield: painted brick, flat hood, double gable
  [-1643.7, -3141.9, '20224412550-082404-3f1--80--2'], // 3643 N Marshfield: glass block stair window, thin flat canopy on iron posts
  [-1691.9, -3146.4, '20131010030-140804-3f0-a00--4'], // 3644 N Marshfield: pale stone entrance base, second white door at the left
  [-1645.9, -3154.6, '20027012030-0--404-3f0--00--1'], // 3647 N Marshfield: tall stepped parapet, stone blocks in brick
  [-1690.8, -3162, '10t25410650-1820-4-3f04-00--4'], // 3650 N Marshfield: arched gable window group, white porch gable
  [-1687, -3176.8, '20025011521-080504-3f1-a10--2'], // 3654 N Marshfield: white stone door frame, pale bands
  [-1648.4, -3182.4, '20235012530-050404-3f0--00--4'], // 3655-3657 N Marshfield: dark brick base, tall arched stone frame at left
  [-1684.7, -3185.2, '10o21510450-0-00-4-3f21a00--3'], // 3656 N Marshfield: white stucco ground floor, two white doors at the ends
  [-1689.2, -3215.2, '207371125122080404-3d0--90--3'], // 3700 N Marshfield: corner block, brick pattern under the cornice, glass block basement windows
  [-1646.6, -3225.3, '30d29000021-1224-4-3f0--00--4'], // 3705 N Marshfield: white porch posts, wide stairs with iron rails
  [-1691.9, -3255.6, '10j23411650-3840-4-3f40020--2', { gable: [6.3, 9, 2] }], // 3714 N Marshfield: corner turret with pointed roof, red door
  [-1645, -3252.4, '10m28410650-0240-4-3f00300--4'], // 3715 N Marshfield: wide house, double gable, yellow door, white porch
  [-1693.5, -3269.7, '20326002150-080204-3f00-10--1'], // 3720 N Marshfield: large arched upper window, brick quoins, arched entry
  [-1693.6, -3276.3, '10j23412650-0820-4-3f11-00--2'], // 3722 N Marshfield: dark shingles in gable, half round lights over windows
  [-1647.5, -3286, '10k25310650-1200-c-3f01000--4'], // 3725 N Marshfield: two red doors, brown gable edge
  [-1692.2, -3299.8, '20125012030-020404-3fh--00--3'], // 3728 N Marshfield: battlement parapet, entry in recessed left wing
  [-1647.7, -3301.2, '20428010021-020405-3f2--10--3', { high: 8.901 }], // 3729 N Marshfield: pale stone frames, white upper parapet
  [-1691.3, -3346.2, '10q25412650-0220-c-3f11-20--2'], // 3744 N Marshfield: tan gable over dark walls, arched gabled porch
  [-1689.2, -3358, '200-2001050-052804-3f0-000--2', { hip: [2.5, 9.6, 1] }], // 3748 N Marshfield: wide symmetric house, center gable, pale stone base, red door
  [-1687.7, -3372.9, '20022001050-022004-3f10-20--2'], // 3750 N Marshfield: wide low gable, gabled porch on the left
  [-1696.9, -3456.3, '10k28710650-1854-c-3f01-00--4'], // 3814 N Marshfield: recessed balcony with iron rail, dark red trim
  [-1696.9, -3464.9, '10n17411650-1824-4-3f01-00--1', { gable: [4.8, 9.2, 1] }], // 3816 N Marshfield: dark roof on the bay, white stairs
  [-1653.4, -3465.5, '10q28412650-0244-4-3f14-00--2', { gable: [7.7, 11.2, 2] }], // 3817 N Marshfield: arched gable window, white porch
  [-1695.9, -3487.7, '10j194--650-2804-4-3f00-00---'], // 3824 N Marshfield: brick basement, long white stairs, no gable window
  [-1652, -3496, '10v29410650-0224-4-3f21-20--2'], // 3827 N Marshfield: gabled white porch and wide white stairs
  [-1697.3, -3517.9, '20125000050-280004-3f00-10--4', { gable: [7, 9.3, 1] }], // 3834 N Marshfield: steep half gable beside flat parapet, stone panels under windows
  [-1654.7, -3518.7, '10k29610650-1425-4-3f00-00--4', { gable: [7.2, 10, 1] }], // 3835 N Marshfield: pink edges and oval ornament in the gable, green band
  [-1696.4, -3526, '10o26410650-0820-4-3f00-00---'], // 3836 N Marshfield: white stair rails, lattice under the porch, tall fir in front
  [-1653.6, -3533.8, '20329010021-180404-3f0-300--4'], // 3839 N Marshfield: yellow wooden door, tan panels round bay windows
  [-1697.7, -3548.7, '10v27412650-0220-4-3f11-00--2', { gable: [7, 10.3, 1] }], // 3844 N Marshfield: small gabled dormer, brick gate posts with iron fence
  [-1653.6, -3549.9, '200294100122182404-3f8-f20--4'], // 3845 N Marshfield: stone lower floor, white pedimented porch, wooden door
  [-1694.5, -3580, '200227---00-0--004-3f0--00---'], // 3858 N Marshfield: dark chimney block above the roof, higher part at the right
  [-1655.6, -3648.2, '10k18411650-0804-4-3f01-90--1'], // 3911 N Marshfield: corner porch cut into the front, glass block basement
  [-1701.4, -3657.2, '30e2750051201820-4-3f0--00--4'], // 3914 N Marshfield: dark cornice, dark porch roof, smooth stone front
  [-1655.3, -3662.9, '10p25410650-0220-4-3f21-20--3'], // 3915 N Marshfield: white gabled porch on the left
  [-1698.6, -3676.3, '10n19411650-0204-4-3f01-00--1'], // 3920 N Marshfield: gabled entry vestibule, flower boxes, round window by the door
  [-1655.7, -3677.6, '20b29402550-220404-3f00-10--1', { gable: [7.6, 9.5, 1] }], // 3921 N Marshfield: dark framed two storey window bay, no other windows
  [-1704.8, -3684.6, '10p29412650-0244-4-3f10-00--2'], // 3922 N Marshfield: white porch and stairs, dark panels by windows
  [-1700.9, -3691.6, '10p29412650-0244-4-3f10-20--2'], // 3924 N Marshfield: small gable over porch entry, double front gable
  [-1658.6, -3692.2, '10j24411650--520-4-3f00-00---'], // 3925 N Marshfield: white wooden stairs and flat-roofed porch
  [-1703.7, -3699, '20327000221-021405-3f2--00--3', { high: 9.401 }], // 3926 N Marshfield: arched black windows on both floors
  [-1659, -3700, '10k16411650-1220-4-3f01-00--1'], // 3927 N Marshfield: low cottage, white corner porch
  [-1703, -3706.8, '20427010050-080404-3fa0-10--3', { gable: [7.3, 9.5, 180] }], // 3928 N Marshfield: gable parapet, pale stone lower floor
  [-1657.1, -3707.5, '10m27210650-0290-4-3f21-00--2'], // 3931 N Marshfield: overhanging gable, enclosed corner porch, wide stairs
  [-1701.9, -3715.2, '10u26412650-0820-4-3f11-20--2', { gable: [7.4, 10.7, 1] }], // 3932 N Marshfield: open truss gable over porch, shed dormers at the sides
  [-1702.2, -3720.9, '20028000000-183404-3f0--00--4'], // 3934 N Marshfield: pale stone porch piers, dark porch roof
  [-1700, -3728.8, '20135012000-080404-3fh--00--2'], // 3936 N Marshfield: tall left block, lower stair wing on right
  [-1656.8, -3730.4, '10j29410650-0214-4-3f20-00--3'], // 3937 N Marshfield: pale stone terrace, side stairs, iron fence
  [-1703.1, -3737.2, '20528010500-180404-3f0-f00--4'], // 3940 N Marshfield: round arched wooden door, wide concrete stairs
  [-1659.6, -3738.9, '30c27202570-0--4-4-3f0--00--2'], // 3941 N Marshfield: raised end piers, iron balcony rails before windows
  [-1698.9, -3745.8, '10m27410650-0240-4-3f20-00--2'], // 3942 N Marshfield: full front porch with white railing, brick base
  [-1661.7, -3745.7, '10k26410650-1800-4-3f01-00--4'], // 3943 N Marshfield: brick base, stands beside a lot
  [-1684.7, -2680.3, '10p29402650-0814-4-3f01-20--2', { gable: [7.2, 9.3, 6] }], // 3426 N Marshfield Ave: white panelled lower box with black roof, gabled hood
  [-1685.2, -2688.4, '10o29402650-0814-4-3f01-20--2', { gable: [7.4, 9.2, 4] }], // 3428 N Marshfield Ave: white panelled lower box with black roof, gabled hood
  [-1650.1, -3480.9, '20629001021-020404-3f0--10--3'], // 3823 N Marshfield Ave: pale mottled brick, iron fence and stair rails
  [-1739.3, -2619.1, '506--002540-08-002-3f0--00--1'], // 3407 N Paulina: terracotta arch in parapet, beside elevated tracks
  [-1735.8, -2625.4, '506--032540-08-012-3d0--00--1'], // 3409 N Paulina: round parapet with diamond ornament, thin brick piers at the edges
  [-1739.3, -2642.6, '50b--505500-08-102-3f0--00--1'], // 3413 N Paulina: black sign band, grey painted base, beside elevated tracks
  [-1740, -2649, '10j2-3--550-02-1-2l3f01-00---'], // 3417 N Paulina: black sign band round the ground floor, blue door
  [-1739.4, -2670.3, '10l28410650-0264-4-3f21-00--2'], // 3423 N Paulina: brown stairs, scalloped awning
  [-1740.5, -2678.3, '10j28501650-2260-4-3f01000--2'], // 3427 N Paulina: red door, wide flat projection on right
  [-1739.4, -2703.8, '10j21410650-0220-4-3f21-00--2'], // 3433 N Paulina: plain front, clipped shingled gable, door near ground level
  [-1778.5, -2705, '10l25410650-1820-4-3f00720--4', { gable: [7, 9.9, 1] }], // 3434 N Paulina: pointed gable over bay, pedimented porch, blue door
  [-1737.8, -2710.5, '202380100122122404-3f0-000--4'], // 3437 N Paulina: grey stairs, red door to the garden flat
  [-1778.6, -2718.7, '10l25410650-1840-4-3f40-20--4', { gable: [7, 9.8, 2] }], // 3438 N Paulina: pointed gable over the bay, green porch roof, concrete terrace
  [-1739.8, -2725.6, '10j15330650-0840-4-3f01-00--2', { gable: [4.7, 9, 1] }], // 3441 N Paulina: metal awnings on gable windows, brown porch
  [-1741.3, -2734.4, '10j-3410650-1840-4-3f0--00--3', { gable: [5.5, 9.8, 1] }], // 3443 N Paulina: shingled porch roof, bay in the gable
  [-1739.2, -2757.6, '10n16411650-0820-4-3f01-00--1', { gable: [4.6, 8.4, 2] }], // 3451 N Paulina: gabled white entry porch, brackets under eave
  [-1741.4, -2763.8, '10j17410650-0840-4-3f21-00--2', { gable: [5.2, 9.3, 1] }], // 3453 N Paulina: white porch with lattice base
  [-1743.7, -2771.9, '60k3541151230804-4-3fh--90--2'], // 3457 N Paulina: curved ground floor front, grey base, glass blocks
  [-1741.7, -2779.3, '201350125---080404-3f1--00--2'], // 3459 N Paulina: plain corner block, recessed entry part
  [-1786.3, -2844.1, '20626005000-082404-3f1--00--2'], // 3514 N Paulina: stone portico with paired columns, large gridded windows
  [-1786.4, -2851.7, '10n19411650-1814-4-3f01-00--1'], // 3516 N Paulina: fan ornament in gable peak, white stairs
  [-1785.9, -2859.3, '20128012000-080404-3f1--10--2'], // 3518 N Paulina: plain modern front with large gridded windows
  [-1786.6, -2875.9, '10j25400650-0890-4-3f2--02--2', { hip: [7.7, 11.1, 1] }], // 3522 N Paulina: enclosed front porch, hipped roof dormer
  [-1784.7, -2883.8, '10o26410650-0840-4-3f21-00--2', { gable: [7.2, 10.7, 1] }], // 3526 N Paulina: added upper storey behind gable, white picket fence
  [-1742.2, -2898.1, '10p24410650-1240-4-3f40020--4'], // 3531 N Paulina: small gable over upper bay, red door, white porch
  [-1785.6, -2901.5, '10s17451650-0840-4-3f01-00--1', { gable: [6, 9.7, 1] }], // 3532 N Paulina: yellow gable and yellow porch, lattice base
  [-1737.9, -2912.7, '202-2505550-050404-3f0--10--2'], // 3535 N Paulina: wide modern house, low flat wing on left, dark canopy
  [-1785.7, -2920, '10q29411650-0844-4-3f10-00--2'], // 3538 N Paulina: white porch rail and stairs, dark porch roof
  [-1740.2, -2921.1, '10j26405550-0814-4-3f10-00--2', { gable: [7.4, 10, 1] }], // 3539 N Paulina: modern white front, set back entry wing
  [-1741.8, -2929, '20227010021-326104-3f0--00--4'], // 3541 N Paulina: pointed turret roof over bay, striped awning, stone lower front
  [-1740.7, -2937.9, '10j23410650-08-0-4-3f21-00--2'], // 3543 N Paulina: gable on left, hipped part behind, pink magnolia
  [-1788.3, -2935.6, '2002141101220-1104-3f0--00--2'], // 3544 N Paulina: two gabled white hoods, stone bands
  [-1788.6, -3056.9, '20535001500-241404-3f0--20--7'], // 3614-3616 N Paulina: two gabled projecting ends, pedimented stone entry
  [-1736.1, -3054.4, '20735111540-020404-3f1--00--2'], // 3615 N Paulina: green tiled strip at the roof line
  [-1745.2, -3061.9, '202380100120122404-3f0--00--4'], // 3617 N Paulina: dark bracketed cornice, dark porch roof
  [-1743.1, -3069.4, '207-21---50-053004-3f0--20---'], // 3619 N Paulina: low house, gabled porch on brick piers, brick and iron fence
  [-1788.4, -3070.2, '10j28510550-0868-c-3f21a00--2'], // 3620 N Paulina: black shutters, rubble stone base, two white doors
  [-1743.4, -3077, '20212415550-050004-3f0--10--1'], // 3621 N Paulina: white garden wall with round scoops edged in red
  [-1792.1, -3075.9, '20027002021-08-c04-3f0--00---'], // 3622 N Paulina: large black window grids, pale stone base, iron fence
  [-1792.8, -3083.5, '20028002150-020c04-3f80-10--1'], // 3624 N Paulina: stone balustrade balcony across the front, stone ground floor
  [-1790.9, -3091.8, '205354100---180404-3f0--00--4'], // 3626 N Paulina: blooming tree in front
  [-1745.8, -3091.6, '20228010021-12240c-3f0-400--4'], // 3627 N Paulina: two green doors, wooden stairs
  [-1743.6, -3108, '10j19411650-0204-4-3f01-10--1', { gable: [5.7, 9.8, 180] }], // 3633 N Paulina: yellow wooden stairs, corner entry
  [-1790.9, -3121, '20027410000-189404-3fg--00--4'], // 3636 N Paulina: enclosed white porch front with glazed doors
  [-1748.9, -3126.6, '202360100122140c04-3f0--10--a'], // 3637-3639 N Paulina: arched stone entry in the center, pale stone base
  [-1792.6, -3128.9, '20028700000-182104-3f0--00--4'], // 3640 N Paulina: dark porch roof, stone bands
  [-1790.2, -3138.9, '10j17001650-0840-4-3f01-00--1'], // 3642 N Paulina: tan window frames, wide green stairs
  [-1747.4, -3138.3, '10k28412650-0244-4-3f01f00--1'], // 3643 N Paulina: green metal porch roof, wooden door
  [-1791.8, -3144.9, '20416413550-182004-3f0--20--1'], // 3644 N Paulina: round bay, roof dormer, white pedimented porch
  [-1746.2, -3146.8, '20021012530-081004-3fh--00--2'], // 3645 N Paulina: battlement parapet with stone caps, lower right wing
  [-1746.7, -3168.7, '20226010000-122504-3f0--00--4'], // 3651 N Paulina: dark porch roof, stone bands
  [-1792.6, -3174.4, '20127012530-02-404-3fh--00--2'], // 3654 N Paulina: set back left part, small stone crosses in the parapet
  [-1792.2, -3226.3, '10z25411650-0810-4-3f11-00--2'], // 3706 N Paulina: metal roof ledge across the front on white brackets
  [-1793.4, -3233.6, '11029240650-3814-4-3f01-20--4', { gable: [7.4, 10.3, 2] }], // 3708 N Paulina: three storey turret with pointed roof, dark stairs
  [-1747.9, -3253.8, '10k28405550-0224-4-3f00f00--1'], // 3715 N Paulina: brown shingled roof across the porch, wooden double door
  [-1792.1, -3255.7, '20439000000-182604-3f0--20--4'], // 3716 N Paulina: cream pedimented porch, stone quoins, brown stairs
  [-1747.1, -3261.2, '10j25412650-0224-4-3f11-00--2'], // 3717 N Paulina: white columned porch, small gable window
  [-1793.1, -3271.1, '20122010000-182004-3f0--00--4'], // 3720 N Paulina: purple brown painted brick, cream keystone lintels
  [-1748.3, -3268.6, '10s27411650-0528-4-3f00-00--1'], // 3721 N Paulina: center porch with tall columns, stone base
  [-1749.3, -3276.8, '10m18411650-1820-4-3f01-20--1', { gable: [5, 9.3, 1] }], // 3723 N Paulina: pedimented porch, lattice base, white stairs
  [-1793.7, -3294.6, '20127310000-183404-3f0--00--4'], // 3728 N Paulina: brick porch piers rise above porch roof, porch swing
  [-1793.9, -3302, '10k26502550-0201-4-3f01-00--3'], // 3730 N Paulina: dark window frames, dark band under gable
  [-1750.9, -3299, '20127015000-081405-3f0--00--1', { high: 8.801 }], // 3731 N Paulina: tall pale stone panel round the left windows
  [-1796.7, -3309.5, '10j274-0650-0224-4-3f00-20---', { gable: [6.9, 8.8, 1] }], // 3732 N Paulina: small gabled porch with white stairs
  [-1792.5, -3317.3, '10j17311650-0844-4-3f01-00--1'], // 3736 N Paulina: brown roof skirt over the ground floor
  [-1749.2, -3323, '10j27412650-0820-4-3f01-00--1', { gable: [7, 10.3, 1] }], // 3737 N Paulina: steep gable, white porch with its own gable, wide white stairs
  [-1793.9, -3339.5, '20027000500-183504-3f0--00--4'], // 3742 N Paulina: yellow brick bands under parapet, red stairs
  [-1749.5, -3345.1, '10k12411650-1820-4-3f01-00--1', { gable: [4.3, 8.9, 1] }], // 3745 N Paulina: cottage beside an alley, shutters in the bay
  [-1795.6, -3357, '20938000000-180504-3f0--00--4'], // 3748 N Paulina: dark grey brick with red brick top band, pale base
  [-1758.9, -3369.5, '200210050120020004-3f1--80--2'], // 3749-3755 N Paulina: old corner store, rounded glass block corner, heavy dark cornice
  [-1794.8, -3369.8, '10x28410650-0824-4-3f21-00--2'], // 3752 N Paulina: new pale wooden stairs, corner porch
  [-1795.6, -3377.9, '20038010000-122504-3f0--00--4'], // 3756 N Paulina: white wooden stairs and porch posts, stone bands
  [-1793.3, -3386.3, '10v--410650-12-0-2-3f4--00--4'], // 3758 N Paulina: old corner store front, bracketed overhanging gable
  [-1794.4, -3420.4, '20127010521-180c04-3f0--00--4'], // 3802 N Paulina: brick dentils under cornice, stone base and door frame
  [-1796.8, -3428.6, '10n25410650-1850-c-3f01a00--4'], // 3804 N Paulina: recessed upper balcony on right, wreathed white doors
  [-1797.1, -3436.8, '20225002530-080414-3fh--00--2'], // 3808 N Paulina: stone diamonds, lower right entry wing
  [-1797.3, -3443.9, '10q27412650-1620-4-3f01-00--5', { gable: [7.4, 11, 1] }], // 3810 N Paulina: wide side wing with long porch, gabled entry
  [-1797.7, -3458.4, '20128500000-182004-3f0--00--4'], // 3814 N Paulina: dark brick, iron gate, square porch posts
  [-1753, -3455.6, '10j27400650-1240-4-3f41f00--4', { gable: [7.1, 10.9, 1] }], // 3815 N Paulina: porch with solid white front, wooden door, chimney
  [-1754.7, -3464.8, '10z26610650-0840-4-3f21-00--2', { gable: [7, 10.5, 1] }], // 3817 N Paulina: green porch posts and green gable edge
  [-1754.2, -3472.2, '10j17401650-0840-4-3f01-00--1', { gable: [5.3, 8.4, 1] }], // 3819 N Paulina: clipped gable, awning on upper window
  [-1752.4, -3486.5, '10p27410650-1220-4-3f01-00--4'], // 3825 N Paulina: white panels round the bay, white stairs
  [-1753.5, -3493.5, '20225012530-021404-3fh--20--2'], // 3827 N Paulina: small gabled hood over door, plain front
  [-1754.2, -3501.6, '20029010030-123404-3f0--80--4'], // 3831 N Paulina: glass block basement, wide stone stairs
  [-1796.6, -3512.9, '20328501570-080505-3f0--10--3', { high: 8.901 }], // 3832 N Paulina: dark metal band over ground floor
  [-1756.1, -3509.5, '10s2a410650-1205-4-3f01-10--4'], // 3833 N Paulina: white panels in the bay, shingled band between floors
  [-1796.5, -3520.2, '10p29400650-1854-4-3f01-00--4'], // 3834 N Paulina: ornate gable boards, shingled skirt, upper balcony
  [-1755.9, -3517.2, '207371000122122404-3f0--00--4'], // 3835 N Paulina: red wooden stairs and porch rail
  [-1757.2, -3524.8, '20028040050-120c04-3f00-00--3'], // 3837 N Paulina: set far back, pale stone base, low gable
  [-1798.6, -3526.8, '10n23410650-0820-4-3f21-20--2'], // 3838 N Paulina: small gabled porch with two doors
  [-1798.3, -3543.1, '10j17412650-18-4-4-3f01-00--1', { gable: [5.9, 9.3, 1] }], // 3842 N Paulina: large bay with dark roof, basement bay windows
  [-1754.6, -3535.4, '20029042050-122404-3f00-40--2'], // 3843 N Paulina: cream stucco upper floor, wide bracketed eaves, open balcony over porch
  [-1797.4, -3550.8, '20429001070-080404-3f0--10--3', { high: 9.101 }], // 3844 N Paulina: arched ground floor openings, flower boxes, open parapet
  [-1798.8, -3558.4, '203290011210080404-3f00-10--3', { high: 8.901 }], // 3846-3848 N Paulina: brick panels between pale piers, slate roof
  [-1799.3, -3565.7, '10n29410650-1804-4-3f01-00--4', { gable: [7.4, 10.3, 1] }], // 3850 N Paulina: gable over wide bay, set back entry wing
  [-1763.6, -3574.5, '60s22410512-3--0-4-3f4--00--4'], // 3851 N Paulina: corner house, blue-grey wooden oriels, pointed roof on the corner bay
  [-1799.8, -3573.3, '30c28202021-2804-4-3f0--10--2'], // 3852 N Paulina: red brick side wing with iron balcony
  [-1800.3, -3580.7, '60k25412550-0220-4-3f00-00--1'], // 3854 N Paulina: double gable, dark panel between windows
  [-1800.5, -3588.4, '10t22412250-28-0-4-3f00-00--2'], // 3856 N Paulina: black shutters, arched window top, dark blue side
  [-1795.2, -3623, '30g17413550-0864-4-3f01-00--1', { gable: [4.6, 7.8, 180] }], // 3902 N Paulina: thin layered stone facing, side stairs with lattice
  [-1763.8, -3626.4, '30f2-010521312-0-2-3f4--00--5'], // 3911 N Paulina: corner oriel, wide old shop front of grey wood
  [-1801.8, -3658.9, '10p28412650-0844-4-3f00-00--3'], // 3914 N Paulina: gabled dormer with fan window, glass porch rail
  [-1818, -3666.5, '10p26411650-0840-4-3f11d00--2'], // 3916 N Paulina: white square porch posts, dark shingled porch roof
  [-1756.9, -3668.8, '10o27410650-1224-4-3f00-00--4', { gable: [6.9, 10.1, 180] }], // 3919 N Paulina: white wooden porch, corner at an alley
  [-1753.4, -3683.8, '20026042250-022404-3f10-00--2'], // 3923 N Paulina: arched window over a group of three, dark porch roof
  [-1758.2, -3690.5, '10j28310650-1224-4-3f01-20--4'], // 3925 N Paulina: brown window boards, small gabled porch
  [-1802.1, -3701.6, '10j27410650-1820-4-3f01000--4', { gable: [7, 10.6, 2] }], // 3928 N Paulina: red door and red stairs, green porch edge
  [-1801.1, -3710.6, '204380100122182504-3f0--00--4'], // 3930 N Paulina: red painted porch and stairs, stone bands
  [-1759.8, -3712.2, '20741111540-020004-3fh--10--2'], // 3933 N Paulina: curved raised parapet right, small corner merlons, door at ground
  [-1755.6, -3719.5, '20327001021008-504-3f10-00--2', { high: 7.701 }], // 3935 N Paulina: slate roof band over a wide pale cornice
  [-1802.5, -3727.9, '20125010050-020204-3f00-10--4'], // 3936 N Paulina: stone quoins, set back entry wing, spruce in front
  [-1802.3, -3736.3, '10n29400650-084414-3f20-00--3'], // 3938 N Paulina: white diamond in the gable, dark porch rail
  [-1758.3, -3729.1, '20021012530-220004-3fh--00--2'], // 3939 N Paulina: small tiled roof edge over the left part, bushes at the door
  [-1802.2, -3744.5, '10l1c411650-1824-4-3f01720--1', { gable: [5.5, 9.6, 180] }], // 3942 N Paulina: pedimented porch, blue door, long white stairs
  [-1754.9, -3743.8, '10j28400650-1244-4-3f41-00--3', { gable: [7.4, 9.8, 1] }], // 3943 N Paulina: porch wraps round the corner, white rails
  [-1763.3, -3760.5, '20031611650-2200-4-3f40-00--1', { upper: 0xdfd8c2, gable: [10, 12.5, 2] }], // 3947 N Paulina: end of a row, narrow gabled front over a red brick ground floor
  [-1793.7, -3769.2, '204280000---182404-3f0--00--4'], // 3948 N Paulina: white porch columns, red porch roof
  [-1763.3, -3767, '20031618650-0810-4-3f00-00--1', { upper: 0xd8cb98, gable: [10, 12.7, 2] }], // 3949 N Paulina: townhouse, green cornice over second floor, red brick ground floor
  [-1763.4, -3770.8, '20031618650-0210-4-3f00-00--1', { upper: 0xd8cb98, gable: [10, 12.6, 2] }], // 3951 N Paulina: townhouse, flower box balcony, green cornice, red brick ground floor
  [-1763.5, -3777.3, '20031618650-0210-4-3f00-00--1', { upper: 0xd8cb98, gable: [10, 12.5, 2] }], // 3953 N Paulina: townhouse, flower box balcony, green cornice, red brick ground floor
  [-1763.6, -3781.3, '20031618650-0810-4-3f00-00--1', { upper: 0xd8cb98, gable: [10, 12.5, 2] }], // 3955 N Paulina: townhouse, green cornice over second floor, red brick ground floor
  [-1740.4, -3086, '10j29401650-0224-4-3f10-00--2', { gable: [7.2, 10.4, 1] }], // 3625 N Paulina St: double gable, all white, white stairs
  [-1797, -3332.2, '10q28200650-0814-4-3f20-00--3', { gable: [7.4, 9.5, 1] }], // 3740 N Paulina St: broad pale frames on a dark front, wide stone stairs
  [-1746.8, -3337.8, '10k28412650-0244-4-3f10-00--2'], // 3743 N Paulina St: steep gable, white porch, chimney at the side
  [-1799.3, -3473.2, '60j28405550-0804-4-3f11-10--2', { gable: [7.5, 11, 1] }], // 3820 N Paulina St: small oval window in the gable, arched entrance, chimney on the left
  [-1755, -3706.6, '20828001050-081404-3f0--00--3', { hip: [7.8, 10.4, 1] }], // 3931 N Paulina St: steep shingled hip roof, tall white chimney, iron fence
  [-1803.2, -3719.9, '30e2a000050-0214-4-3f20-00--2', { gable: [7.8, 10.1, 0] }], // 3934 N Paulina St: arched window in steep gable, dark metal porch roof, balcony
  [-1946.6, -3465.7, '10m25241650-0820-4-3f11-00--2'], // 3819 N Ravenswood: weathered siding, deep plain gable, small corner porch
  [-1947.1, -3509.9, '20027010030-082504-3f2--20--3'], // 3833 N Ravenswood: gabled porch, bands of ornamental brick at the top
  [-1947.1, -3517.5, '20027010000-08240c-3f2-420--3'], // 3835 N Ravenswood: green doors and stairs, white gabled porch on iron posts
  [-1949.9, -3524.8, '10n32410650-1840-4-3f40700--2', { gable: [8.9, 10, 2] }], // 3839 N Ravenswood: blue door, narrow angular oriel under small gable
  [-1946.5, -3543.7, '20022001500-020104-3f0--00--6', { high: 8.001 }], // 3845 N Ravenswood: wide building, pale band between floors, door at far left
  [-1944.2, -3586, '20321415550-08100c-3f11a20--2'], // 3857-3859 N Ravenswood: two white doors under small pediment, large square windows
  [-1949.5, -3656.1, '10j234-0650-0240-4-3f21e00--2', { gable: [7, 10.4, 1] }], // 3915 N Ravenswood: porch across the front, lattice below, brown door
  [-1949.6, -3664.1, '10k-8411650-0224-4-3f0--00--1'], // 3917 N Ravenswood: large barn-shaped dormer, porch with small gable, brick base
  [-1951.4, -3671.7, '10k25411650-0220-c-3f11a20--2'], // 3919 N Ravenswood: white double doors, wide gabled porch at left
  [-1948.5, -3694.3, '10q26400650-0840-4-3f21-20--3'], // 3927 N Ravenswood: full porch with white railing, small gable over stairs
  [-1944.1, -3501.7, '10l28412650-0844-4-3f10-20--2', { gable: [7.1, 10.2, 1] }], // 3831 N Ravenswood Ave: two stepped gables, white porch with small gable over stairs
  [-1162.5, -1902.7, '10k2-4--6---0--0-2-370--00---'], // 3032 N Southport: darkred brick ground floor with two large white window grids
  [-1166.4, -1909.6, '10u26410650-0800-c-3721-00--3', { gable: [8, 11.5, 2] }], // 3034 N Southport: white oval window, stone-faced base, wide white frames
  [-1112.6, -1906.4, '10q2-411550-38-0-2-3741-00--2'], // 3035 N Southport: white corner turret, black cone roof with green copper finial
  [-1163.8, -1918.1, '10o22412650-0800-4-3701-00--1', { gable: [7.5, 11.2, 2] }], // 3036 N Southport: outside wooden stair to a second floor door
  [-1113.4, -1914.4, '10k2c401650-2224-4-3701-00--2'], // 3037 N Southport: blue shutters, long wooden stairs, recessed gable window
  [-1114.9, -1922.4, '20221005050-021004-3711d00--2'], // 3039 N Southport: black door, chimney pipe, red maple before it
  [-1159.6, -1926.2, '10o29410650-18-0-4-3701-00---'], // 3040 N Southport: white wooden stairs at the right
  [-1114.3, -1928.4, '10j23412650-0200-c-3711000--2'], // 3041 N Southport: two dark red doors with transoms, iron fence
  [-1115.3, -1935.9, '10j2c402650-2224-4-3704-00--2'], // 3043 N Southport: arched attic window, brown stairs, yellow brick base
  [-1162.4, -1941.3, '10k2c412650-2824-c-3701-00--2'], // 3044 N Southport: tall narrow house, long white stairs, dark brick base
  [-1118, -1943.3, '10j254--650--220-c-3701a00---'], // 3045 N Southport: two white doors under a flat porch roof
  [-1161.5, -1949.1, '10p22410650-1820-4-3741e00--4'], // 3046 N Southport: brown double door, thin white porch posts
  [-1116.1, -1950.3, '201270--050-080004-3700-10---'], // 3047 N Southport: arched stone doorway with fanlight, black wide window
  [-1161.9, -1955.9, '10p18410650-1814-4-3701-00--1', { gable: [4.4, 7.8, 180] }], // 3050 N Southport: black shutters at gable window, glass door, pointed hood
  [-1116.8, -1957.8, '10k25500550-1200-4-3741-00--2'], // 3051 N Southport: curved small oriel, arched ground window, brick stairs, bracketed eaves
  [-1162.6, -1962.5, '20622410550-082004-3721-20--2'], // 3052 N Southport: leaded casement group, arched pediment over dark door
  [-1112.8, -1965, '20022012250-080004-3700-10--1'], // 3053 N Southport: large arched window with lower side lights
  [-1161.4, -1971.2, '60j21500550-0200-4-3721-10--2'], // 3054 N Southport: modern, black-brown left strip and base, white upper right
  [-1162.6, -1979.5, '10m--410650-0--0-2c372--00-d3'], // 3056 N Southport: corner house, black awning over the whole ground floor
  [-1166.4, -2005.9, '10n21410650-0-00-4-3721-10--3'], // 3100 N Southport: false front with central gable, corner entry cut away
  [-1164.9, -2022.8, '10o264--650-0820-4-3700020---'], // 3104 N Southport: white railings, small gable over the porch
  [-1163.9, -2028.1, '20122300000-12-004-370--00--4'], // 3108 N Southport
  [-1167, -2037.8, '10t22412600-0--0-4-370--00--2'], // 3110 N Southport: large white window groups, chimney on the right
  [-1166, -2043.6, '10v274126---08-c-4-370--00---'], // 3112 N Southport: rough pale stone base, stone gate posts
  [-1169.9, -2050.9, '10t21412650-0810-c-3711a00--2', { gable: [7.3, 11.3, 1] }], // 3114 N Southport: pale grey upper gable, white double doors
  [-1166.8, -2058.4, '20517410550-0--404-3720-00--2'], // 3116 N Southport: low cottage on a high basement, iron fence
  [-1168.3, -2065.5, '10l273-0650-0800-4-3721-00--2'], // 3120 N Southport: dark brown window boards on a pale yellow front
  [-1164.8, -2080.7, '10u23412650-0800-4-3711-10--2'], // 3124 N Southport: corner house, false front with central gable, row of small transoms
  [-1379.7, -2969, '200270------0--404-380--00---'], // 1501 W Addison: wide low block behind trees
  [-1401.2, -2966.3, '30d2700001201804-4-3f0--00--4'], // 1509 W Addison: rough stone blocks, heavy black cornice
  [-1421.5, -2965.9, '201224125---020004-3d1--10--2'], // 1517 W Addison: two wide groups of four white windows
  [-1620.5, -3021.2, '10k15411650-0200-4-3f01-10--1', { gable: [5.2, 9.1, 91] }], // 1614 W Addison: corner porch cut into the house, small dormer at the left
  [-1636.4, -3020.4, '10j18401650-0224-4-3d01-00--1', { gable: [4.9, 8.3, 92] }], // 1620 W Addison: alley at right, sloping porch roof
  [-1651.9, -3021.3, '20727100500-1--404-3f0--00--5'], // 1624 W Addison: long plain side to the street, no door seen
  [-1679.6, -3021.2, '20226010000-182405-3d0-000--4', { high: 8.601 }], // 1634 W Addison: bright red door, flat dark porch roof
  [-1689.1, -2965.6, '30d28012540-0224-4-3f1--00--2'], // 1637 W Addison: smooth grey front with low curved parapet, tree in front
  [-1714.7, -3020.9, '204350025---020404-3f1--80--2'], // 1644 W Addison: round stone arch at the door, glass blocks, open porches at right
  [-1710.7, -2965.2, '200-7010500-0--405-3d2--00--3', { high: 15.4 }], // 1645 W Addison: plain blank wall, small middle window, no door seen
  [-1895.4, -3016.9, '20631002330-080014-3fh--10--2'], // 1738 W Addison: raised parapet left with stone shield, stone door frame, lower stair part
  [-1896.2, -2967.9, '204310100121020104-3f2--00--3'], // 1739 W Addison: arched top windows, black-green cornice with posts, striped base
  [-1905.3, -3016.6, '20535010021-122504-3f0--00--4'], // 1742 W Addison: gabled stone porch, band courses
  [-1908.2, -2964.4, '20535012021-181404-3f0-a20--2'], // 1743 W Addison: very shallow bay windows, small stone gable over the white door
  [-1923.8, -2971.3, '504--015500-0--102a1j0--00-24'], // 1755 W Addison: orange band over the windows, beige panels above, rounded dark sign block
  [-1199.8, -2013.7, '10j22410650-0--0-4-3821-00--3'], // 1414 W Barry: tall glazed middle strip rising into the gable
  [-1198.8, -1970, '10p28410650-1820-c-3801-20--4', { gable: [8, 12, 91] }], // 1415 W Barry: shingled gable, doors with oval glass, small pediment
  [-1208.1, -2012.4, '10j25410650-1220-4-3800-20--4'], // 1416 W Barry: gabled porch with turned posts and white railing
  [-1207.3, -1973.6, '30c29208570-02-4-4-380--00--3', { high: 10.4 }], // 1417 W Barry: iron balconies, balustrade with iron panels on the roof
  [-1215.6, -2015, '20029000021-0--004-382--00--3'], // 1420 W Barry: tall glazed doors on both floors, iron fence
  [-1215.1, -1972.2, '10j26412650-2810-4-3804f00--2'], // 1421 W Barry: arched attic window, carved wooden door, metal skirt roofs
  [-1223.3, -2013.3, '60n294--5---0250-4-380--00---'], // 1422 W Barry: balcony with iron rail over the door, white stairs
  [-1222.5, -1969.6, '10j21410450-0810-4-3821000--3', { gable: [7, 9.7, 92] }], // 1423 W Barry: low red door, shrubs in front
  [-1230.5, -2015.1, '20527001030-020c05-380--10--3', { high: 10.2 }], // 1424 W Barry: parapet with three open slots, stone base
  [-1231.1, -1969.6, '10j25403650-0814-4-3801-00--4', { gable: [7.1, 8.9, 91] }], // 1425 W Barry: glazed triangle gable, regular grid of square windows
  [-1238.2, -2010.2, '10l29412650-2214-c-3801-00--2'], // 1426 W Barry: metal skirt roofs over door and bay, brick base
  [-1238.8, -1972.8, '10q26410650-1820-4-3804-20--4'], // 1429 W Barry: arched attic window group, white pediment porch
  [-1246.1, -2011.2, '10p214106---0290-4-382--00--2'], // 1430 W Barry: small glazed porch of wood at the left
  [-1247.6, -1975.3, '10q22412650-0--0-4-380--00--2'], // 1431 W Barry: long side to street, small pointed cross gable, no door seen
  [-1253.5, -2011.4, '10l29151650-0224-c-3811720--2'], // 1432 W Barry: two blue doors, white gabled porch, brick base
  [-1261.3, -2010.8, '10p23500650-0220-4-3821-00--2'], // 1434 W Barry: pointed porch with arched opening, white posts
  [-1276.3, -2013.2, '10o29410650-1204-c-3801-10--3', { gable: [7.4, 11, 92] }], // 1440 W Barry: corner balconies cut in at left, upper one closed, vines on stairs
  [-1283.8, -2013.9, '10m28410650-1254-c-3804000--4'], // 1442 W Barry: arched attic window, red doors, vine on the balcony
  [-1305.1, -2008, '10o--411550-02-0-2-381--00--2'], // 1450 W Barry: one-storey tan brick shop front with roof terrace, house behind
  [-1313.6, -2018.8, '30d32010030-12-0-4-3d0--00--4'], // 1452 W Barry: merlons on the parapet, high bay top
  [-1386, -1967.8, '20a215055---0500-4-380--10--1', { upper: 0xe0dfd9 }], // 1511 W Barry: black brick ground floor, large black windows
  [-1413.1, -1963.7, '10o28410650-0814-4-3820-20--2'], // 1521 W Barry: brick base, gabled hood over the door
  [-1428.6, -1959.2, '20627012050-0--404-3801-00--1'], // 1525 W Barry: keystone over the window
  [-1436.5, -1964.6, '10p27410650-1650-4-3801-00--3'], // 1527 W Barry: white wooden stairs
  [-1459.4, -1965.7, '10j28412650-0804-4-3811-80--2', { gable: [7.5, 11.1, 92] }], // 1535 W Barry: brown wooden landing, glass block round the door
  [-1467, -1965.5, '10t264--650-0820-c-3800-00---'], // 1537 W Barry: dark shutters, glazed double doors
  [-1496.8, -1967.3, '10j27412650-2200-4-3801-10--1'], // 1549 W Barry: small octagonal window, black skirt roofs, spindle work at entry
  [-1598.2, -1962.3, '20028012012008000c-381-a00--2'], // 1615 W Barry: black cornice, two white doors
  [-1622.1, -1961.3, '10j25402550-2810-4-3801-00--2', { gable: [7.6, 11.1, 92] }], // 1623 W Barry: black windows, dark metal hood
  [-1629, -1956.7, '30c32212500-0800-5-380--00--1', { high: 12.4 }], // 1625 W Barry: rough stone, terrace with pale rail in front
  [-1639, -1957.8, '10o28410650-1820-c-3801f00--4', { gable: [7.6, 11.5, 92] }], // 1627 W Barry: two wooden doors, small flat porch roof
  [-1649.1, -1962.1, '10k27410650-1824-c-3801000--4'], // 1633 W Barry: dark red double doors, corner porch
  [-1658.2, -1960.4, '10n27110650-1824-c-3801700--4', { gable: [7.4, 11.2, 91] }], // 1635 W Barry: blue doors and stairs, white railing and lattice
  [-1667.9, -1963.4, '10o23412650-0811-c-3811c20--2'], // 1637 W Barry: white band at second floor, pointed hood, grey double doors
  [-1675.3, -1960.2, '10j17410650-0--4-4-3820-00--2', { gable: [5.6, 9, 91] }], // 1641 W Barry: white picket fence
  [-1686.6, -2005.3, '10s1a411650-0244-4-3801-00--1'], // 1642 W Barry: white shingles in gable, blue stairs, white railing
  [-1683.7, -1959.2, '200280------0-4404-380--00---'], // 1643 W Barry: porch with brick parapet
  [-1694.2, -2001.6, '10k3c412650-02-4-4-3811-00--2', { gable: [10.3, 13.2, 91] }], // 1644 W Barry: long brown wooden stairs, dark brick base
  [-1692.6, -1961.2, '205223005002124004-384--00--4'], // 1647 W Barry: small gable over the bay
  [-1701.9, -2002.4, '10p2a411650-0204-c-3814-00--2'], // 1648 W Barry: round-topped window in the gable, dark wooden stairs
  [-1703.6, -1958.6, '10m15312650-1810-4-3801-20--1'], // 1649 W Barry: shingle siding, brown pointed roofs over door and bay
  [-1709.4, -2002.7, '10n294106---12-4-4-380--00--3'], // 1650 W Barry: red-brown stairs, wire fence
  [-1717.1, -2001.3, '10y12401650-0210-4-3801f00--1', { gable: [4, 7.3, 91] }], // 1652 W Barry: dark red and cream gable panels, light wooden door, stone terrace wall
  [-1712.1, -1959.4, '10o234006---0800-4-382--10--2'], // 1653 W Barry: upright boards, recessed porch at the corner
  [-1724.2, -2000.5, '10j--51261200--0-2-380--00--3'], // 1654 W Barry: dark green base, roof terrace with green railing
  [-1731.4, -2003.6, '10j3-621650-28-0-213840-00--3'], // 1658 W Barry: corner oriel with own pointed roof, grey panel ground floor
  [-1766.5, -2001.6, '10j29412650-0204-4-3811-00--2', { gable: [7.7, 11.3, 91] }], // 1702 W Barry: plain cement base, iron stair rails
  [-1773.9, -2002, '200290-------22004-380--20---'], // 1704 W Barry: small stone pediment porch, stone stairs
  [-1772.1, -1960.8, '10s23410650-1824-c-3804-00--4', { gable: [6.2, 7.6, 92] }], // 1707 W Barry: arched attic window group, white stairs, white panelled base
  [-1781.1, -2002, '10q28410650-1854-4-3801-00--4', { gable: [7.1, 8.6, 93] }], // 1708 W Barry: balcony with black iron railing, dark double door
  [-1786.4, -1961.4, '10v26210650-0844-4-3820-00--3'], // 1711 W Barry: porch on square posts, iron fence
  [-1793.6, -1955.9, '10j18412650-0810-4-3801-00--1', { gable: [5.7, 9.7, 92] }], // 1713 W Barry: flower box under the window, white wooden stairs
  [-1803, -2001.5, '10o284--2---0254-c-380--00---'], // 1714 W Barry: round-headed bay windows, dark double doors
  [-1810.7, -2002.1, '10n18411650-0244-4-3801-00--1'], // 1716 W Barry: deep porch with white posts, black slatted base
  [-1801.1, -1960.1, '10j19411650-0820-4-3801-00--1'], // 1717 W Barry: low cottage, flower boxes, white stairs
  [-1808.8, -1957.3, '10j2c412650-0854-4-3801-00--1'], // 1719 W Barry: black iron balcony and stairs, square transoms over windows
  [-1816.3, -1960.9, '10o27418650-0820-c-3801f00--2'], // 1721 W Barry: two wooden doors, small balconies before left windows
  [-1825.2, -2001.3, '10m314126---1210-4-380--00--2'], // 1722 W Barry: white shutters, narrow skirt roof under the top floor
  [-1823.9, -1960.3, '10n2a411650-0824-4-3804-00--1', { gable: [7.6, 11.1, 92] }], // 1723 W Barry: large half-round attic window, high pointed porch
  [-1832.5, -2000.2, '10m31415550-1210-4-3800720--2', { gable: [8.8, 10.6, 91] }], // 1724 W Barry: white shutters, boxed bay windows with small roofs, blue door
  [-1839.8, -2004.1, '20029411550-12660c-3800-00-d3', { gable: [7.6, 9.9, 91] }], // 1728 W Barry: black round awning, pale corner quoins
  [-1838.8, -1954.5, '10p28412650-2248-4-384--20--2'], // 1729 W Barry: small gables over bay and porch, white railing, stone porch base
  [-1847.4, -2003.7, '2042c410250-180404-3800-00--4', { gable: [8, 10.3, 91] }], // 1730 W Barry: arched window over door, black iron stairs
  [-1846.6, -1960.2, '10k28412650-0804-4-3811-10--2'], // 1731 W Barry: two small windows in grey gable, porch cut into the corner
  [-1855.2, -2001.4, '10o2940066232804-4-3841-00--4', { high: 9.001 }], // 1732 W Barry: panelled second floor, wide curved dormer
  [-1854.5, -1962, '10p28412650-0804-c-3801080--1'], // 1733 W Barry: red doors, dark green base, glass block basement window
  [-1862.8, -2001.1, '10s19412650-0240-4-3801-20--1', { gable: [4.7, 8.3, 91] }], // 1734 W Barry: porch with small gable over stairs, white railing
  [-1870.7, -1999.6, '20027000121-080c04-38a--10--3'], // 1736 W Barry: stone ground floor with arches, stone balustrade on the roof
  [-1865.4, -1953.9, '20025700021-140404-380--10--8'], // 1737-1739 W Barry: wide twin front, pale round arch over the door
  [-1878, -2001, '10q19502550-0840-4-3801-00--1', { gable: [5.1, 8.7, 91] }], // 1740 W Barry: metal porch roof on wooden posts, one large attic window
  [-1876.8, -1953.5, '20125002350-082004-3810-40--2'], // 1741 W Barry: round arched ground window, balcony over porch, metal porch roof
  [-1884.7, -1960.6, '10u28411650-0820-c-3811020--2'], // 1743 W Barry: red doors, white gabled porch, horizontal slat fence
  [-1893.3, -1999.5, '30c234100---0894-4-380--00--3'], // 1744 W Barry: glazed porch bay with white columns, wide stairs
  [-1892.1, -1954.6, '20027000021-080405-382--00--2', { high: 8.501 }], // 1747 W Barry: stone keystone on parapet, flower boxes, arched stone door surround
  [-1904.2, -1994.7, '20011315500-020005-380--90--3', { high: 4.501 }], // 1748 W Barry: large panels of glass blocks under narrow windows
  [-1900, -1957.8, '10k2c411650-2824-c-3801-00--2'], // 1749 W Barry: new wooden stairs, basement of tan brick
  [-1907.8, -1957.7, '10x26412650-2220-4-3800-00--2'], // 1751 W Barry: arched small porch, green gable, white panelled corner boards
  [-1922.7, -1955.9, '10p28411650-081c-4-3810d00--2', { gable: [7.1, 9.2, 91] }], // 1757 W Barry: front gable with round window and battens, pale stone base
  [-1930.4, -1953.4, '204-3413500-0--404-380--00--2'], // 1759 W Barry: low house, row of wide basement windows
  [-2029.3, -1954.7, '10o2d410650-1824-c-3801-00--4'], // 1821 W Barry: lacy wooden porch arches, ivy at right corner
  [-2036.3, -1948.5, '20027005021-320404-380--10--3'], // 1823 W Barry: cone roof on turret, circular door opening under brick gable
  [-1268.5, -2013.7, '10w23410650-1220-c-3844-20--3', { gable: [7, 9.5, 92] }], // 1438 W Barry Ave: bright teal, half-round attic window, ornate pediment
  [-1795.7, -2012.6, '10p384002---1254-c-380--00--4'], // 1712 W Barry Ave: recessed balconies at left, round-headed bay windows
  [-1821.3, -2012.2, '10s28410650-0848-4-38g1-00--2'], // 1720 W Barry Ave: wide porch on tapered white posts with stone bases
  [-1831.5, -1954.8, '10k18411650-1620-4-3801-20--1', { gable: [5.9, 9.5, 92] }], // 1727 W Barry Ave: brick-pattern siding, wide gabled porch, brown roof edge
  [-1916, -1999.8, '2012c001030-020004-38h--10--2'], // 1752 W Barry Ave: new, right part stands forward, concrete stairs
  [-1915, -1952.9, '10v1e415650-1824-4-3801-00--1', { gable: [5.9, 9.5, 91] }], // 1753 W Barry Ave: high porch in the corner, long red-railed stairs
  [-1451.8, -1962.2, '10l28410650-1854-4-3801-00--4', { gable: [8.9, 12.6, 91] }], // 1533 W Barry Ave 1: roof strip under gable, balcony with white railing
  [-1444.2, -1962.1, '20538502500-080404-380--10--1'], // 1531 W Barry Ave 2: new, large black window groups at left
  [-1265.7, -2169.6, '10n2c410650-0814-4-3621-00--2'], // 1435 W Belmont: narrow house, dark stairs along the front, arched door light
  [-1317.6, -2168.8, '10n27412650-2804-4-3804-10--2'], // 1453 W Belmont: round window in gable, tall transom windows, white stairs
  [-1333, -2162, '60n2-502500-08-1-27360--00-d1'], // 1457 W Belmont: rounded corner, black bands, black awning over shop window
  [-1765.8, -2155, '4004-0020---05-902l1r8--00--2'], // 1701-1703 W Belmont: stone ground floor with red bands, iron balconies in the middle
  [-1659.7, -3582.2, '10o23511550-0210-4-3f11-00--2'], // 1623 W Byron: half timber in gable, black shutters
  [-1693.3, -3631.5, '20027710512218-404-3f0--00--5'], // 1632 W Byron: long front, red cornice, white boards at the right end
  [-1703.3, -3631.2, '20627110070-12-404-3f0--00--4'], // 1636 W Byron
  [-1955.1, -3628.4, '20021103070-0--104-3f0--00--4'], // 1754 W Byron: old firehouse look, large glazed garage door, stone bands
  [-1420.1, -2780.9, '20135310030-050404-3f0--00--9'], // 1515-1517 W Cornelia: wide flats with round corner bays, small stair windows
  [-1615.4, -2772.4, '20132300012224100c-3f0--00--6'], // 1615-1617 W Cornelia: symmetrical double house, dark hood over middle doors
  [-1802.6, -2765.1, '200370300120180d04-3f0--00--4'], // 1711 W Cornelia: stone bands, stone base, dark cornice
  [-1906.5, -2808.5, '204110---21-0--104-3f0-e00---'], // 1742-1744 W Cornelia: single wide brown garage door, two pale stone bands
  [-1900.3, -2751.3, '10l25302650-0850-4-3f1--00--2'], // 1743 W Cornelia: dark brown wooden porches, brick piers below
  [-1908.2, -2765.2, '206-7102550-0-4404-3f0--00--1'], // 1745 W Cornelia: porch on brick piers with hipped roof, balcony above it
  [-1940.6, -2808.5, '10o1c410650-1224-4-3f01-00--1', { gable: [5.7, 9.2, 91] }], // 1754 W Cornelia: long unpainted wooden stairs, low brown plank fence
  [-1962.7, -1393.7, '60m27412550-0--4-4-3g0--00--1', { hip: [7.4, 9.9, 1] }], // 1800 W Diversey: two large white window groups, white side wing
  [-1355.2, -1405.3, '20026730030-182404-3g0--00--4'], // 1506 W Diversey Parkway: battlements on the parapet, red tile porch roof
  [-1363.7, -1403.4, '10q19410550-0204-4-3g01-00--1'], // 1508 W Diversey Parkway: oval windows at right, large grouped windows, flared gable
  [-1378.7, -1407.5, '20531013500-0--005-3g0--00--2', { high: 9.301 }], // 1512 W Diversey Parkway: blank brick front, white top windows, stone panel, wide garage
  [-1401.8, -1404.1, '204370080---020604-3g0--10--1'], // 1520 W Diversey Parkway: stone quoins, balconies with iron rails at large windows
  [-1409.5, -1402.5, '10s21410650-2220-4-3g01-00--2'], // 1522 W Diversey Parkway: second gable over bay, small iron balconies at windows
  [-1417, -1401.1, '10s26412650-0820-c-3g10-00--2', { gable: [7, 10.1, 91] }], // 1524 W Diversey Parkway: half round vent in gable, long window rows, stone porch piers
  [-1424.4, -1399.2, '10j2a4--650-0214-4-3g00-00---'], // 1528 W Diversey Parkway: steep dark stairs at left, white basement wall
  [-1432.2, -1402.3, '20421730650-1220-4-3g01-00--4', { upper: 0xc8bfaa }], // 1530 W Diversey Parkway: brown brick ground floor, porch with gable, pink door frames
  [-1439.7, -1404, '10k2c41061230224-4-3g2--00--3'], // 1532 W Diversey Parkway: wooden stairs along the front, dark picket fence
  [-1447.2, -1398.1, '10o22412650-0--0-4-3g01-00--2'], // 1534 W Diversey Parkway
  [-1448, -1358.1, '20138310021-185404-3g0--00--4'], // 1537 W Diversey Parkway: brick porches with stone posts on two floors
  [-1455.1, -1401.8, '10q28412650-0204-4-3g10-00--2'], // 1538 W Diversey Parkway: white wooden stairs, white framed basement windows
  [-1457.7, -1356.6, '2012e410050-182504-3g01-20--4', { gable: [8.3, 12.2, 91] }], // 1539 W Diversey Parkway: red wooden stairs, white gabled porch, stone band under gable
  [-1462.3, -1403, '200420150---0--004-3g0--00--1', { high: 12.6 }], // 1542 W Diversey Parkway: pale stone lowest floor
  [-1467.4, -1358.3, '20q38105000-020404-3g0--10--1'], // 1543 W Diversey Parkway: recessed balconies at right lined with brown wood
  [-1470.3, -1402.5, '10q2a410650-1804-4-3g01-10--4', { gable: [7.8, 11.6, 95] }], // 1544 W Diversey Parkway: stairs that turn, iron fence, overhanging gable
  [-1583.1, -1398.9, '10u26410650-0840-4-3g24-00--2'], // 1614 W Diversey Parkway: arched window in shingled gable, white porch posts
  [-1595.3, -1406.4, '10j2-310650-38-0-2n3g4--01--2'], // 1618 W Diversey Parkway: turret with pointed roof, small pointed dormer
  [-1154, -1607.4, '10o26410650-1210-4-3701-00--4'], // 1402 W George
  [-1303.3, -1604.5, '10j2c4--6---2624-4-360--00---'], // 1452 W George: long white stairs to the right, brown brick base
  [-1318.5, -1606.7, '5062-505500-0--0022360--00--2'], // 1456 W George: dark green shop floor, red doors
  [-1344.2, -1560.9, '205221150---0--004-360--00--2'], // 1501 W George
  [-1352.6, -1564.7, '204320--000-18-004-360--00---'], // 1503 W George: top floor set back behind the bay
  [-1160.3, -1608.3, '10o26410650-1220-4-3701-00--4', { gable: [9.7, 12.6, 92] }], // 1404 W George St
  [-1492.2, -3382.4, '20128008021-080d04-3f0-f10--2'], // 1537 W Grace: stone balcony band over ground floor, wide wooden door
  [-1503.7, -3428, '20129001021-080404-3f0--10--3', { high: 9.101 }], // 1540 W Grace: stone balustrade on roof, arched ground floor openings, set-back top
  [-1507.1, -3382.3, '10p29411650-0244-4-3f10-20--2'], // 1541 W Grace: white porch with double posts, small gable over stairs
  [-1514.8, -3379.9, '20038010050-120a04-3f01-00--4', { gable: [11.4, 14.6, 91] }], // 1543 W Grace: stone quoins, two small gable windows, stone base
  [-1518.5, -3427, '30c27202521-0814-4-3fh--00--2', { high: 8.801 }], // 1544 W Grace: balustrade on the roof edge, grooved stone front
  [-1526.5, -3427, '201280100122180404-3f0--10--4'], // 1546 W Grace: roof terrace with railing and pergola
  [-1628, -3380, '10n28410650-1804-4-3f01-10--4'], // 1615 W Grace: iron fence, porch cut in at the right
  [-1641.4, -3377.4, '10p24410650-1590-4-3f4--01--4', { hip: [6.5, 11.4, 92] }], // 1619 W Grace: closed front porch, large gabled dormer with window row
  [-1701.8, -3378.1, '30d28000021-1824-4-3f0-000--4'], // 1639 W Grace: stone porch with flat roof, red door
  [-1706.2, -3428.2, '10q22510650-3840-4-3f4--20--3'], // 1640 W Grace: corner turret with pointed roof, wide porch
  [-1711.5, -3378, '30d28000021-1824-4-3f0--00--4'], // 1641 W Grace: stone porch columns with balustrade and urns above
  [-1731.1, -3422.1, '10n27410650-1220-4-3f00-00--4', { gable: [7, 9.3, 91] }], // 1648 W Grace: gable over the wide bay, white steps
  [-1746.1, -3424.2, '10n27412650-0224-4-3f11-20--2', { gable: [8.2, 11.9, 92] }], // 1652 W Grace: small gabled porch, white stairs
  [-1753.3, -3424.8, '10p28412650-0844-4-3f10-20--2'], // 1654 W Grace: small gable on porch roof, white railing
  [-1926.1, -3415.7, '204310120---021005-3g1--00--2', { high: 9.101 }], // 1746 W Grace: stair window between floors, stone blocks at windows
  [-1934.5, -3416.7, '10k19411650-0540-4-3g01-00--1', { gable: [4.9, 8.6, 92] }], // 1748 W Grace: broad white wooden stairs, porch across the front
  [-1308.6, -2477.2, '10v28410650-1860-c-3d01-00-a4', { gable: [7.2, 11, 92] }], // 1447 W Henderson: concrete stairs that turn, white metal awning
  [-1316.1, -2473.8, '10l18310650-0840-4-3d01-20--1'], // 1449 W Henderson: brown roof edges, gabled porch in yellow wood
  [-1324.6, -2520.9, '202290000600020005-3d21-10--3', { high: 9.001 }], // 1452 W Henderson: three pale ornate dormers, grey slate mansard
  [-1324.3, -2470.4, '205290000210080405-3d21-10--3', { high: 9.001 }], // 1453 W Henderson: dark mansard with small pointed dormers
  [-1339.2, -2474.6, '10n--410650-38-0-2-3d4--00--3'], // 1457 W Henderson: corner turret with pointed roof over corner entry
  [-1366, -2472.1, '10p31412650-0800-c-3d10c00--2'], // 1501 W Henderson: plain front, grey doors at street level
  [-1374.5, -2473.5, '10k25710650-1860-4-3d01e00--4'], // 1503 W Henderson: dark red shutters and roof edges, brown door
  [-1376.1, -2517.2, '10j28410650-1200-c-3d01710--4'], // 1504 W Henderson: dark blue doors, open upper porch at left
  [-1382.2, -2474.7, '10k2d610650-1825-4-3d01-00--4'], // 1507 W Henderson: ornament in gable tip, green shingle band on bay
  [-1398.6, -2515.6, '10k1c413550-0204-4-3d01-00--1'], // 1510 W Henderson: brown wooden stairs along the front
  [-1397.1, -2470.2, '20127000150-020404-3d20-10--3'], // 1511 W Henderson: round stone plate in the gable, tall glazed windows below
  [-1406.5, -2518.7, '20437005500-021405-3d1--00--2', { high: 11.801 }], // 1514 W Henderson: roofed top terrace, tall pale pillars, grey panels
  [-1412.1, -2475.6, '10n23411650-2820-4-3d01-40--2', { gable: [6.3, 11.9, 92] }], // 1517 W Henderson: carved gable tip with brackets, balcony over the porch
  [-1436.5, -2519.2, '20036012050-222c04-3d00-20--2', { gable: [10.7, 14, 92] }], // 1524 W Henderson: white gabled porch, stone base
  [-1444.1, -2518.8, '20036012050-282c04-3d00-20--2', { gable: [11, 14.1, 91] }], // 1526 W Henderson: white gabled porch, small iron balcony, stone base
  [-1452.1, -2515.2, '20527002021-020604-3d1--00--2', { high: 8.801 }], // 1528 W Henderson: two-storey window with stone mullions, stone quoins, set-back top
  [-1459.5, -2518.3, '20029011000-020005-3d0--10--3', { high: 9.801 }], // 1530 W Henderson: two round arched ground windows, brick garden wall
  [-1482.7, -2514.7, '20429415650-080404-3d11000--2', { gable: [7.6, 10.6, 91] }], // 1538 W Henderson: red door in white classical frame, white basement door
  [-1490, -2513.8, '201280010600080405-3d01-00--3', { high: 8.801 }], // 1540 W Henderson: black mansard with wide dormer, stone frames
  [-1498.1, -2518.7, '60y38505500-2835-4-3d4--00--2'], // 1544 W Henderson: brown box above glass ground floor, brick piers, white top band
  [-1383.4, -2520.7, '200260100122123404-3d0--00--4', { high: 8.601 }], // 1506 W Henderson St: brown metal cornice, brick porch
  [-1802, -3777.2, '10p27410650-1820-c-3f01-00--4'], // 1703 W Irving Park Road: white porch railing, brown steps
  [-1816.9, -3780.6, '10l25710650-1800-4-3f01-10--4'], // 1709 W Irving Park Road: dark red roof edges, open upper porch at right
  [-1240.2, -2319.8, '20036015050-182404-3d00-40--4', { gable: [9.9, 12.1, 91] }], // 1426 W Melrose: three arched top windows, brick gable, balustrade over porch
  [-1251.4, -2318.4, '20027001021-020404-3d0--10--4', { high: 8.801 }], // 1430 W Melrose: stone door surround and window frames
  [-1250.9, -2271.7, '10n1c410550-2824-4-3d01-20--1', { gable: [5.6, 9.1, 91] }], // 1431 W Melrose: white wooden stairs, gabled porch, shallow bay window
  [-1259.3, -2318.6, '20b275003210020504-3d21-00--3', { high: 8.701 }], // 1432 W Melrose: black shingled top floor with wide window, black band
  [-1258.3, -2272.8, '20128005130-020c05-3d0--10--3', { high: 8.901 }], // 1433 W Melrose: battlements, three round arches with stone rings on ground floor
  [-1266.6, -2317.4, '10w1c231650-1224-4-3d01f00--1', { gable: [5.1, 8.7, 92] }], // 1434 W Melrose: patterned shingles, carved gable boards, green stairs, wooden door
  [-1265.8, -2271.1, '10j23600650-1821-4-3d00-00--4'], // 1435 W Melrose: turquoise trim, brown shingle band between floors
  [-1274.2, -2318.3, '20938105500-021405-3d1--00--2', { high: 11.801 }], // 1436 W Melrose: roofed top terrace, pale grey panels between windows
  [-1273.4, -2272, '20038001070-020405-3d0--00--3', { high: 12.101 }], // 1437 W Melrose: brick piers, pale stone panels, set-back dark top floor
  [-1282.1, -2318.7, '10j26412650-2205-c-3d01-90--2', { gable: [7.7, 11.5, 91] }], // 1440 W Melrose: grey shingle band over ground floor, glass block basement
  [-1281.3, -2270.6, '20428001050-020404-3d0--10--3'], // 1441 W Melrose: pale stone frame round the right window group
  [-1289.4, -2318.7, '20039010050-120004-3d00-00--4'], // 1442 W Melrose: white trim on top of the bay, concrete stairs
  [-1297.1, -2318.6, '20039010050-120104-3d00a00--4'], // 1444 W Melrose: white door, concrete stairs, stone band
  [-1312.4, -2318.5, '30c-2305530-0204-4-3d0--10--3'], // 1450 W Melrose: orange brick piers, set-back top with curved metal roof
  [-1311.8, -2270.4, '20128000021-080405-3d0--10--4', { high: 8.901 }], // 1451 W Melrose: stone window frames
  [-1328, -2318.6, '10m21622650-2210-c-3d01020--2', { gable: [7.2, 10.8, 91] }], // 1454 W Melrose: red doors, dark green gabled hood and window frames
  [-1362.8, -2314.3, '10j21412650-0200-4-3d13-00--2'], // 1500 W Melrose: blank ground floor, three small gable windows
  [-1386.4, -2314.1, '10k28412650-0220-4-3d14-00--2'], // 1508 W Melrose: white fan pattern in porch gable, tall gable windows
  [-1394.2, -2312.3, '20027001200-020505-3d0--10--3', { high: 8.801 }], // 1510 W Melrose: arched upper windows, openings in parapet, stone bands
  [-1409.2, -2312.6, '20226001221-020405-3d0--10--3', { high: 8.601 }], // 1516 W Melrose: arched upper windows, tall ground windows with iron rails
  [-1446.8, -2311.7, '20027010050-12200c-3d01-00--4'], // 1528 W Melrose: orange wooden porch posts, stairs and doors
  [-1454.1, -2315.1, '20028000021-080c04-3d2--10--3'], // 1530 W Melrose: stepped brickwork under the parapet, stone base
  [-1461.4, -2315.1, '20228001221-080405-3d0--10--3', { high: 8.901 }], // 1532 W Melrose: arched upper windows, chimney at left, set-back top
  [-1483.5, -2311.3, '20029010021-020c05-3d2--10--3', { high: 9.101 }], // 1540 W Melrose: pale stone base
  [-1490.9, -2313.9, '20229011021-080e05-3d1--10--2', { high: 8.701 }], // 1542 W Melrose: stone quoins beside the door, pale stone base
  [-1498.7, -2311.2, '10j23412650-0820-4-3d11-20--2', { gable: [7.2, 10.8, 91] }], // 1544 W Melrose: white picket fence, gabled porch
  [-1303.2, -2268.3, '201270100210020404-3dg1-00--3', { high: 8.701 }], // 1447 W Melrose St: mansard with one dormer, stone door frame
  [-1351.8, -1861.3, '2002a4106---1800-4-364-010--3', { upper: 0xe0dfd9 }], // 1501 W Nelson: red brick lower floor, red doors, straight brick-walled stairs
  [-1755.1, -1909.8, '204313105002286004-1l4--00-45'], // 1700 W Nelson: bay clad in white siding, green rounded awning over the door
  [-2128.3, -1896.5, '20127010000-0--404-3g2--00--3'], // 1852 W Nelson: pale panel between the floors
  [-2127, -1850.2, '20027400030-052404-3g2--00--3'], // 1853 W Nelson: wide villa, white column porch, high pale parapet
  [-1841.7, -2673.8, '200117---00-0--004-3f0--00---'], // 1725 W Newport: low brick box with one wide pale door
  [-1347, -1663.2, '60j324005---1860-4-360--00--4'], // 1501 W Oakdale: ivy climbing up the white front
  [-1368.7, -2571.1, '20027005050-0--404-3800-00--1'], // 1501 W Roscoe: one tall window through two floors in stone frame
  [-1498.7, -2572.7, '10q29412650-02-4-4-3800-00--1'], // 1545 W Roscoe: wooden stairs at the left side
  [-1229.7, -2371, '20128005030-080c04-389--00--2'], // 1423 W School: pale stone ground floor, blind stone arches over upper windows, brick gateposts
  [-1254, -2422.2, '20027002021-020404-380--10--1'], // 1428 W School: stone surround joins door and wide window
  [-1261.1, -2422.4, '201280000212180404-384--00--3'], // 1432 W School: stone balustrade on the roof edge, stone window frames
  [-1313.6, -2371.6, '20129001221-080404-380--10--3'], // 1451 W School: stone arches over windows and door, stone stairs
  [-1328.9, -2376.6, '20627011021-020515-380--00--3', { high: 8.801 }], // 1455 W School: small diamonds in the parapet, stone bands
  [-1380.9, -2416.6, '20433115500-021005-381--00--2', { high: 11.601 }], // 1506 W School: top floor terrace behind brick frame, grey metal panels between windows
  [-1716.1, -2368.4, '10n28410650-1854-c-3801-00--4', { gable: [7.7, 11.7, 91] }], // 1651 W School: open upper porch with columns beside the bay
  [-1727.5, -2405.3, '200350110702120404-384--10--3', { upper: 0x8c4a40 }], // 1654 W School: corner bay clad in red boards, brick piers above the parapet
  [-1833, -2410.8, '20323010021-122004-380--00--4'], // 1722 W School: cream wooden bay, ivy beside the porch
  [-1832.4, -2362.6, '20029412050-080404-3804-00--3', { gable: [7.6, 9.1, 91] }], // 1723 W School: half round window in the gable, small panes
  [-1848.1, -2407.2, '10j27400550-0224-4-3820-00--3'], // 1726 W School: black windows, metal porch roof, upright boards in the gable
  [-1314.9, -2419.8, '10m28410650-1254-c-3801-00--4', { gable: [8.9, 12.6, 91] }], // 1450 W School St: recessed balcony, two dark doors, lattice under porch
  [-1869.5, -2359.1, '10r2950151202214-4-38h--00--2'], // 1735 W School St: left strip of tan brick, right part black
  [-1601.8, -3220.5, '200-3011070-080404-3d0--80--4'], // 1606 W Waveland: glass block basement windows, small gable in parapet, stone door frame
  [-1612, -3218.1, '200-3012070-020504-3d0--90--3'], // 1610 W Waveland: glass block basement windows, long wall with stone bands
  [-1627.8, -3182.5, '206250025120050604-2f0-e00--3'], // 1615-1617 W Waveland: red brick quoins and red brick base, stone door frame with pediment
  [-1700.5, -3213.9, '2073711051230--404-3d0--80--4'], // 1638 W Waveland: glass blocks in the basement, corbelled brick frieze
  [-1749.3, -3180.9, '20027012321-28-404-3f0--00--3'], // 1653 W Waveland: projecting left part is higher, pale coping
  [-1066.6, -1816, '10o28410650-1230-4-3801-00--3', { gable: [8.4, 12.1, 92] }], // 1340 W Wellington: dark red porch and brick stair walls, small gable window
  [-1083.2, -1817.1, '201310120402280014-38l--10--3'], // 1344 W Wellington: stone diamonds in the brick, raised curved parapet in the middle
  [-1093.7, -1818.4, '30d380100----540-4-380--00--3'], // 1348 W Wellington: stone porch columns with balustrade above
  [-1247, -1808.5, '20027011050-0--404-3801-00--2'], // 1430 W Wellington: white gable boards, tall evergreen before the front
  [-1255.3, -1810.8, '10s1c410650-14-4-4-3801-00--3', { gable: [4.9, 7.9, 91] }], // 1434 W Wellington: wide blue stairs, white rails
  [-1262.7, -1808.8, '10p26412650-0214-4-3811-20--2'], // 1436 W Wellington: gabled hood, dark stairs
  [-1270.7, -1813.4, '20029000021-080404-382--10--3'], // 1438 W Wellington: stone balustrade on the parapet, stone door frame and stairs
  [-1277.2, -1812.6, '20026010000-080404-382--10--2'], // 1440 W Wellington: wide window with small panes on the ground floor
  [-1285.5, -1812.7, '10o314186---0220-4-380--00--2'], // 1444 W Wellington: gabled white balcony over the door
  [-1292.5, -1810.9, '2012a0000---220404-38g--10--4'], // 1446 W Wellington: round stone arch at the door, stone stairs
  [-1300.1, -1810.9, '2012a011030-080404-38h--10--3'], // 1448 W Wellington: stone stairs with side walls
  [-1315.9, -1812.4, '10q29412650-0244-4-3810-20--2'], // 1454 W Wellington: two gables one behind the other, small gable over the stairs
  [-1350.5, -1808.2, '10n2a410650-1254-4-3801000--4'], // 1500 W Wellington: red door, open upper porch, bay at the corner
  [-1349.7, -1762.1, '204273100502183004-384--41--3', { hip: [8.1, 11.9, 91] }], // 1501 W Wellington: dormer with gable, balcony on the porch roof, hedge
  [-1358.7, -1809.3, '10l21411650-0210-4-3814720--2', { gable: [7.2, 10.7, 91] }], // 1502 W Wellington: round window in small roof gable, bright blue door
  [-1357.8, -1763.4, '10j28412650-282c-4-3800-00--2'], // 1503 W Wellington: blue boards in gables and corners, stone base
  [-1365.6, -1765.5, '10k274--6----814-4-380--00---'], // 1505 W Wellington: white rails, dark stairs
  [-1366.5, -1808.7, '10k17412650-0840-4-3801-00--1', { gable: [4.8, 8.9, 90] }], // 1506 W Wellington: sloping porch roof across the front, tall chimney
  [-1373.9, -1806, '10v21410650-0220-4-3821-00--2', { gable: [7, 9.7, 91] }], // 1508 W Wellington: white balcony over the door, white fence
  [-1373.3, -1765.9, '10j29412650-2814-4-3801a00--2'], // 1509 W Wellington: black iron balcony over the white double door
  [-1381.8, -1805.8, '10t2a410650-1254-4-3801-00--4'], // 1510 W Wellington: white balcony over the entry, bracketed gable window
  [-1380.3, -1762, '200370100---121c05-380--00--3', { high: 11.701 }], // 1511 W Wellington: pale stone base
  [-1387.9, -1761.1, '2002a0000120021404-382--00--3'], // 1513 W Wellington: heavy black cornice, black stairs and door canopy
  [-1389.6, -1813.1, '10q2a412650-0244-4-3810-20--2'], // 1514 W Wellington: two gables, black shutters, small gable over the stairs
  [-1395.5, -1764.6, '10k28410650-0260-c-3820-00-32'], // 1515 W Wellington: yellow awning and doors, round evergreen, white picket fence
  [-1397, -1810.4, '10t22412650-0--0-4-3800-00--1'], // 1516 W Wellington
  [-1404.8, -1810.7, '60m32102500-0--0-4-380--00--1'], // 1518 W Wellington: slatted panels between windows, top floor set back in part
  [-1403.1, -1763.3, '10k1a411650-0204-4-3801-10--1', { gable: [6.3, 9.8, 91] }], // 1519 W Wellington: straight stairs to a recessed corner entry
  [-1412.5, -1807.3, '10n2c410650-1224-c-3801000--4'], // 1520 W Wellington: two red doors, blue grey shingle porch roof
  [-1411.4, -1763.4, '10n18411650-1824-4-3801-80--1'], // 1521 W Wellington: oval window beside the door, glass block basement
  [-1420.2, -1817.7, '20429021021-020405-380--00--3', { high: 8.6 }], // 1522 W Wellington: stone window frames, stone stairs, brick gateposts
  [-1418.9, -1762.3, '10k29410650-1854-4-3801-00--4'], // 1523 W Wellington: white wooden stairs, brick base, open upper porch
  [-1427.7, -1804.5, '10n264106---1200-c-380-710--4'], // 1526 W Wellington: blue doors
  [-1426.4, -1762.3, '10p26410650---40-4-3801-00--2', { gable: [7.2, 11, 91] }], // 1527 W Wellington: white porch rails
  [-1435.3, -1804.7, '10j2a410650-1224-c-3804000--4', { gable: [8.5, 11.9, 91] }], // 1528 W Wellington: two red doors, large arched window in the gable
  [-1434.3, -1763.5, '10p2a4--650--850-4-3801-00---'], // 1529 W Wellington: turquoise shingled balcony, turned porch posts
  [-1442.9, -1804.2, '201290010600020005-3801-00--3', { high: 9.001 }], // 1530 W Wellington: curved dormer in grey roof between brick chimneys
  [-1441.9, -1763.4, '200270000120081404-382--00--3', { high: 8.801 }], // 1531 W Wellington: heavy dark cornice, stone window frames, dark door canopy
  [-1450.4, -1804, '20433305500-220005-380--10--2', { high: 11.501 }], // 1532 W Wellington: big box of warm wood boards, brick frame round top terrace
  [-1449.4, -1763.1, '10t29412650-0244-4-3800-00--1'], // 1533 W Wellington: wood shingle porch roof with small gable, white rails
  [-1458.2, -1808.6, '201240010600020404-3801-00--3', { high: 6.601 }], // 1536 W Wellington: roof terrace behind brick crenels, dark roof with dormers
  [-1457.1, -1762.9, '10p29410650-1820-4-3801-00--4', { gable: [7.7, 11.4, 92] }], // 1537 W Wellington: blue panels in the bay, oval door glass, white iron stairs
  [-1465.6, -1808.9, '10p2a402650-082c-4-3810-20--2'], // 1538 W Wellington: shingles in the gable, gabled porch, stone base
  [-1464.8, -1761.5, '20417330250-080504-3824-10--2'], // 1539 W Wellington: two arched windows in the gable, worn stone band
  [-1473, -1805.2, '10j294106---1220-4-380--00--3'], // 1540 W Wellington: blue-green stairs, white picket fence
  [-1472.3, -1762.9, '10t29710650-1855-4-3801-00--4'], // 1541 W Wellington: dark red bands, ornate small gable over the entry, blue columns
  [-1480.6, -1802.4, '10r223--650-0-21-4-3801-00---'], // 1542 W Wellington: brown shingles in the gable, band of windows on the side
  [-1480.1, -1762.8, '10l28210650-1854-c-3801-00--4'], // 1543 W Wellington: two pale doors, open upper porch, beside an alley
  [-1762.4, -1760.2, '60j31415500-0--0-4-380--00--2'], // 1701 W Wellington: red brick ground floor, glazed corner, white steel rails
  [-1759.7, -1802.7, '200270120---022005-380--00--1', { high: 9.601 }], // 1704 W Wellington: small porch on pale columns
  [-1767, -1802.5, '10k26410650-0220-4-3804-20--4'], // 1706 W Wellington: round window in the gable, tall ground floor windows, gabled porch
  [-1774.3, -1802.3, '10n26412650-0220-4-3801700--1'], // 1708 W Wellington: arched window above the middle upper windows, blue door
  [-1782.5, -1797.9, '10k264--650--204-c-3800-00---'], // 1710 W Wellington
  [-1780, -1754, '200270---21-0--404-380--00---'], // 1711 W Wellington
  [-1790.2, -1806.8, '20022005540-080005-380--00--1', { high: 8.601 }], // 1712 W Wellington: two small square windows over the door, pale round gable
  [-1787.6, -1753.9, '20128000021-280404-38g--00--3'], // 1713 W Wellington: brick gateposts with iron fence
  [-1795.3, -1753.6, '20028012021-280504-38h--00--1'], // 1715 W Wellington: wide stone bands, brick gateposts with iron fence
  [-1798.6, -1799.3, '60j274--5---020c-4-380--00---'], // 1716 W Wellington: black windows, stone base
  [-1803, -1753.4, '200270020---180404-38h--10--1'], // 1717 W Wellington: iron fence with brick posts
  [-1810.6, -1753.4, '202270120---0--404-380--00--1'], // 1719 W Wellington: wide stone frame round the window, iron fence
  [-1813.1, -1795.2, '20029010221-020504-382--10--3'], // 1720 W Wellington: three round arched windows, flower box, stone bands
  [-1818.2, -1753.3, '202280--0---280404-38g--10---'], // 1721 W Wellington: stone framed windows, brick gateposts
  [-1820.5, -1797.9, '10o12412600-0240-4-380--00--1', { high: 4.301 }], // 1722 W Wellington: door of orange wood, white iron fence
  [-1826, -1753.2, '201280--021-280404-38g--10---'], // 1725 W Wellington: large window in stone frame, brick gateposts
  [-1828.4, -1795.9, '10k18410650-0--4-4-3821-00--2', { gable: [4.9, 8, 91] }], // 1726 W Wellington: raised wooden deck with lattice in front
  [-1833.8, -1752.9, '20022000021-0--104-382--00--2'], // 1727 W Wellington: broad limestone bands and window frames, iron fence
  [-1835.9, -1802, '20027000021-022405-382--00--3', { high: 8.901 }], // 1728 W Wellington: small hipped porch roof on white columns
  [-1843.7, -1797.7, '10j15411650-0200-4-3801a00--1', { gable: [4, 7.2, 91] }], // 1730 W Wellington: white door, evergreen beside it, side dormers
  [-1851.2, -1801.6, '20529000050-084404-3820-00--3', { gable: [7.6, 8.9, 91] }], // 1734 W Wellington: pale stone corner blocks, stairs at the right side
  [-1858.9, -1801.5, '20027000050-080404-3820-10--3', { gable: [7.3, 9, 91] }], // 1736 W Wellington: gabled front part, entrance set back beside it
  [-1862, -1755.2, '20031414500-080004-380--80--2'], // 1737 W Wellington: white panel corner with tall window grid, glass blocks, roof terrace
  [-1866.6, -1802.4, '20029402050-024404-3800-00--1', { gable: [7.6, 8.7, 91] }], // 1738 W Wellington: red wooden porch and stairs, hanging flower baskets
  [-1868.8, -1755, '20031715500-020004-380--00--1'], // 1739 W Wellington: one tall window through two floors, white steel fence
  [-1874.2, -1804.1, '20522002050-020004-3800-00--1'], // 1740 W Wellington: raised arch in the middle window, small stone gable over the door
  [-1875.4, -1754.9, '60j2c411500-0804-4-380--00--1', { high: 9.401 }], // 1741 W Wellington: white steel stairs that turn, brick below, roof block
  [-1881.7, -1804.1, '20527000050-280504-380--00--3'], // 1742 W Wellington: stone door frame, stone bands
  [-1889, -1801, '2002a000070-020504-380--00--4'], // 1744 W Wellington: iron rails between brick piers on the parapet, stone tooth band
  [-1892.6, -1754.6, '60j-c4--500-0804-4-380--00---'], // 1747 W Wellington: white steel stairs that turn, brick strips below
  [-1896.9, -1801.7, '20028000021-020504-380--00--4'], // 1748 W Wellington: stone tooth band under the parapet, stone stairs
  [-1898, -1754.6, '60j-c411500-0804-4-380--00--1'], // 1749 W Wellington: white steel stairs that turn, brick gateposts
  [-1904.5, -1795.7, '10n18411650-0514-4-3801000--1'], // 1750 W Wellington: dark steep gable over the red door, wide window with own roof
  [-1903.4, -1754.5, '60j-c411500-0804-4-380--00--1'], // 1751 W Wellington: white steel stairs that turn, brick gateposts
  [-1908.6, -1754.4, '60j-c4--500-0804-4-380--00---'], // 1753 W Wellington: white steel stairs that turn, brick strips below
  [-1913.6, -1754.3, '60j-c411500-0804-4-380--00--1'], // 1755 W Wellington: white steel stairs that turn, brick strips below
  [-1927.6, -1804.4, '20b21505521-080104-380-700--3'], // 1758 W Wellington: white painted brick with black band and blue door
  [-1924.3, -1754.1, '60j2c411500-0804-4-380--00--1', { high: 9.401 }], // 1759 W Wellington: white steel stairs that turn, brick strips below
  [-1930.5, -1754, '2002c411500-080404-380--00--1', { high: 9.401 }], // 1761 W Wellington: white steel stairs that turn, white framed glass ground floor
  [-1936.6, -1753.9, '2002a415500-0-0404-380--00--1'], // 1763 W Wellington: white steel stairs that turn, white gate
  [-2017.2, -1759.5, '5022-010000-0--002-382--007-3'], // 1817 W Wellington: blue wooden shopfront, half columns between upper windows, pale parapet
  [-2028.5, -1799.6, '20428000021-080404-380--10--4'], // 1820 W Wellington: arched ground floor windows in stone frames, large stone entry, double door
  [-2024.6, -1751.1, '10p2a411650-0840-4-3811-20--2'], // 1821 W Wellington: small gable window, shingled porch roof, white stairs
  [-2032.1, -1749.3, '20027000050-0--504-380--00--4'], // 1823 W Wellington: half round stone in the parapet gable, stone bands
  [-2039.6, -1750.7, '20128002070-280004-380--10--3'], // 1825 W Wellington: metal rails in the stone parapet, stone stairs
  [-2048.4, -1798.4, '10s224--550-0240-4-3800-00---'], // 1826 W Wellington: white porch rails, brick red porch roof
  [-2047.2, -1747.8, '30c27201521-28-1-4-380--00--2'], // 1827 W Wellington: horizontal joints in pale stone, tooth band, wide stone stairs
  [-2055.2, -1746.5, '60o2240151230820-4-381--00--2'], // 1829 W Wellington: balcony with iron rail over the entry, moulded window frames
  [-2056, -1795.6, '10n26412650-0240-4-3800-00--1'], // 1830 W Wellington: white corner boards, chimney at the side
  [-2063.6, -1799.7, '20825035500-280404-380--10--2'], // 1832 W Wellington: very plain, red maple before the front
  [-2062.8, -1750.8, '20022705221-085004-381--00--2'], // 1833 W Wellington: tall arched window over two floors, brick pier porch with balcony
  [-2071.2, -1796.1, '60m28115500-0804-4-38h--10--2'], // 1834 W Wellington: blue glass windows, overhanging top with iron rail, roof terrace
  [-2070.3, -1752, '10o284--650--820-4-3800-00---'], // 1835 W Wellington: white stairs, grey porch roof
  [-2078.8, -1796.4, '10o2a410650-1244-4-3840-00--3'], // 1836 W Wellington: wooden stairs, white pickets under the porch
  [-2077.8, -1752.9, '10l15410650-1604-4-3801a00--2'], // 1837 W Wellington: second smaller gable at the right, white door
  [-2086.7, -1798.8, '30h29412050-0820-4-3810-00--2'], // 1840 W Wellington: rough pale stone front, small round vent in the gable
  [-2085.5, -1754.2, '10v15311650-0240-4-3801-00--1', { gable: [5.3, 8.8, 91] }], // 1841 W Wellington: brown wooden porch with lattice, shingled gable
  [-2092.8, -1748.5, '20424411350-080004-3810-10--2'], // 1843 W Wellington: large arched ground floor window, flower boxes, hedge
  [-2102, -1797.2, '10j244--550-0240-4-3800-00---'], // 1844 W Wellington: white rails with lattice under the porch
  [-2109.5, -1797.1, '10z2c700550--254-4-3800-00--2'], // 1846 W Wellington: brown wooden stairs and balcony
  [-2108.4, -1751.1, '200280455122185404-380--00--2'], // 1847 W Wellington: balcony over the door, oval door glass, small bay windows
  [-2115.9, -1752.3, '10n264106---1800-d-380--00--4', { high: 8.201 }], // 1849 W Wellington: small iron balcony over the doors
  [-2117, -1798.8, '20227018050-083404-3800-40--2', { gable: [7.4, 9.5, 90] }], // 1850 W Wellington: terrace on the porch roof with iron rail
  [-2126.3, -1796.7, '20027002240--80804-380--10--1'], // 1852 W Wellington: tall glazed centre over two floors, stone base
  [-1075, -1817.9, '20122411450-02-004-3800-00--1', { gable: [7, 9.5, 92] }], // 1342 W Wellington Ave: ornate white window cap, white balcony railing, ivy
  [-1308, -1811.3, '10j28402550-0244-4-3810-00--2', { gable: [7.4, 9.5, 91] }], // 1452 W Wellington Ave: dark shingled porch roof, black window frames
  [-2100.5, -1746.4, '10j2a402650-0204-4-380--10--1', { hip: [7.4, 9.2, 91] }], // 1845 W Wellington Ave Hse: new, white panelling round black windows, dark grey base
  [-1342.6, -1502.8, '200270000---0--c04-362--00--3'], // 1500 W Wolfram: pale stone base, corner house
  [-1351.5, -1503.1, '200-70000---0--c05-362--00--3', { high: 11.401 }], // 1502 W Wolfram: pale stone base
]);
