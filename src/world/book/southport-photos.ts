import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-2977.4, -2613.2, '200117---30-0--004-3f0-'], // -: three dark garage doors side by side
  [-2318.6, -2796.1, '10k11503550-0--0-4-3f01'], // -: wide white garage door, dark ground floor, bare vines on gable
  [-2508.3, -2766.5, '200111---00-0--005-3f0-', { high: 4.501 }], // -: wide brown garage door, dark slatted screen on the roof
  [-1291.2, -3078.9, '20625100350-020004-382-'], // -: wide dormer of dark metal, black window frames, iron fence
  [-940.8, -3154, '30c2800006200204-5-3d0-', { high: 10.301 }], // -: red brick between upper windows, four dormers, two brick chimneys
  [-940.6, -3163.8, '30c2620006200204-5-3d0-', { high: 10.001 }], // -: arched entrance with lanterns, four round dormers
  [-3014.8, -2382.8, '10o12401600-0--8-4-380-'], // -: low garage with stone base, beside tall dark gate
  [-3044.7, -2520.8, '200-20---21-0--004-380-'], // -: blank brick garage wall without windows
  [-1338.5, -3439.4, '20638000021-020404-3g2-', { high: 12.4 }], // 1450 Grace Unit 2: row of evergreens on the roof, brick piers between windows
  [-1541.1, -3126.4, '30g2-612550-08-0-2-3801'], // 3639 N Ashland: grey blue shopfront, green bracketed gable, green shutters
  [-1537.2, -3138.7, '30i-3208540-0514-4-380-', { high: 13.4 }], // 3643 N Ashland: small red brick squares, two red arched roof canopies, iron balconettes
  [-1540.1, -3149.6, '200297100120123404-380-'], // 3645 N Ashland: wooden balcony rail over porch
  [-1535.4, -3156.2, '10o2-412500-25-1-2-384-'], // 3649 N Ashland: cream brick ground floor with rounded corner, red brick band
  [-1535.7, -3164.6, '506--1-3500-05-102-380-'], // 3651 N Ashland: large glass block window, black tiled upper band
  [-1538.2, -3171.2, '20426012070-220404-38h-'], // 3653 N Ashland: arched basement window, ivy beside entrance, taller right part
  [-1536.8, -3182.9, '507--105300-02-002l380-'], // 3655 N Ashland: low corner building
  [-2833.2, -2388.8, '10v25410650-0240-4-3f01', { high: 8.6, round: true }], // 3301-3303 N Bell: porch wraps the corner, stone chimney, stone fence piers
  [-2835.9, -2398.6, '10n21410650-0200-4-3f21'], // 3307 N Bell: recessed upper balcony left, white panelled ground floor
  [-2879.3, -2405.5, '10j1a401550-0824-4-3f01', { gable: [5.5, 9, 2] }], // 3308 N Bell: black porch roof, white stairs, vertical boards
  [-2834.3, -2406, '20028008050-020004-3f00'], // 3309 N Bell: arched windows, stone balustrade balcony, stone stairs
  [-2882.5, -2413.1, '10j2a402550-0214-4-3f10', { gable: [7.4, 9.6, 1] }], // 3310 N Bell: dark blue door, black metal hood, dark base
  [-2839.4, -2413.9, '10o27505550-2210-4-3f01'], // 3311 N Bell: black framed glass bay, black stairs
  [-2833.2, -2421.2, '10o27412650-0244-4-3f00', { gable: [7.2, 9, 0] }], // 3313 N Bell: white porch railing and lattice
  [-2883.9, -2432, '20025002340-280404-3fh-'], // 3318 N Bell: arched gateway left with small iron balcony above
  [-2838.9, -2444.4, '10k2a4-3550-0214-c-3f01'], // 3321 N Bell: black outside stairs, tan metal awnings
  [-2883.8, -2447.9, '201310100120022014-3f2-'], // 3322 N Bell: stone portico with small balcony, stone diamonds in parapet
  [-2883, -2457.5, '10w31410650-1800-4-3f03', { gable: [10, 13.2, 2] }], // 3326 N Bell: brick ground floor, big windows in white gable
  [-2837.5, -2459.5, '10k29502550-0224-4-3f01', { gable: [7.8, 11.3, 2] }], // 3327 N Bell: porch with hipped roof on the left side, iron fence
  [-2882.1, -2466.6, '201-1018000-0--004-3f0-'], // 3328 N Bell: wide middle windows with iron balconettes
  [-2839, -2474.9, '10m26411650-0804-4-3f01', { gable: [7.4, 10.2, 1] }], // 3331 N Bell: blue door, roof slopes low on right side
  [-2882.1, -2480.6, '20137000012018240c-3f0-'], // 3332 N Bell: pale flat porch roof, stone urns by stairs
  [-2818.8, -2482.4, '10j1a4--650-0-44-4-3f01'], // 3333 N Bell: set far back, white porch with steep stairs on the left
  [-2882.1, -2489.2, '10p-84-0650-0244-4-3f2-'], // 3336 N Bell: dark awnings over upper windows, white porch and stairs
  [-2883, -2496.7, '10j1a411550-0844-4-3f01', { gable: [4.8, 8.4, 2] }], // 3338 N Bell: wide dormers, ornate iron porch posts, white wooden stairs
  [-2838.3, -2497.5, '10k2c4--650-0204-4-3f01'], // 3339 N Bell: white outside stairs, upper balcony
  [-2887.8, -2504.5, '10q28410650-0244-4-3f20'], // 3340 N Bell: dark porch roof across front
  [-2839.7, -2505.4, '20029710000-122404-3f0-'], // 3341 N Bell: small gable on dark porch roof, white wooden stairs
  [-2882, -2512.4, '10q27503550-0210-4-3f01'], // 3342 N Bell: brown wood door, brown wood cladding on the right half
  [-2838.8, -2630.3, '10j22150650-0--1-4-3f2-'], // 3415 N Bell: very wide flat eaves, grey bands, narrow windows
  [-2887.5, -2637.6, '60j27505550-0804-4-3f10'], // 3416 N Bell: steep black gable, arched entrance, arched window with lantern below
  [-2840, -2638.2, '10q29410650-2224-4-3f00'], // 3417 N Bell: brown door, arched porch roof, white bay panels
  [-2841.6, -2646, '10s-a412650-0214-4-3f0-'], // 3421 N Bell: brown wooden outside stairs, scalloped white hood
  [-2884.4, -2652.7, '10q28410650-0824-4-3f00'], // 3422 N Bell: dark red door, white gable, white panelled ground floor
  [-2844.4, -2653.3, '209291000120080404-3f2-'], // 3423 N Bell: mottled brick, grey door
  [-2886.4, -2659.6, '2042c010030-182404-3fg-'], // 3424 N Bell: grey wooden stairs and porch, tile porch roof
  [-2884.1, -2667.9, '10s28410650-1244-c-3f41', { gable: [7.6, 10.9, 1] }], // 3426 N Bell: brown doors, white porch, high base
  [-2842.2, -2668.4, '10o25412650-0800-4-3f00'], // 3427 N Bell: red door, arched middle window, flower box, projecting upper floor
  [-2840.8, -2676.7, '10j28412650-2224-4-3f01'], // 3431 N Bell: black door, steep small porch gable
  [-2886.9, -2687, '20135010030-150404-3f0-'], // 3432-3434 N Bell: carved stone frame at entrance, stepped gablets over bays
  [-2841.2, -2683.7, '20227042050-280404-3f00'], // 3433 N Bell: arched doorway and arched small window
  [-2839.2, -2689.8, '200290103120022404-3f2-'], // 3435 N Bell: white columns, white cornice, brick gate piers
  [-2886.7, -2698.5, '10j27400650-1824-4-3f01'], // 3436 N Bell: dark brown doors, very large window in gable
  [-2838.9, -2699.1, '10n27412650-0244-4-3f00'], // 3437 N Bell: arched window over triple, small gable on dark porch roof
  [-2886.8, -2706.2, '10p28410650-1824-4-3f01'], // 3440 N Bell: white wooden stairs, lattice under porch, small porch gable
  [-2845, -2706.1, '10o-c211550-0-44-4-3f0-'], // 3441 N Bell: brown wooden balcony porch and stairs
  [-2884.4, -2713.5, '10l25410650-0220-4-3f21'], // 3442 N Bell: white picket fence, fan pattern in porch gable
  [-2843.5, -2715.9, '10q27412650-0244-4-3f00'], // 3443 N Bell: white porch, taller middle window
  [-2885.6, -2720.3, '10p21412650-0800-4-3f11'], // 3444 N Bell: white door surround with pediment
  [-2846.3, -2722, '10o1c410650-0544-4-3f01', { gable: [5.4, 9.1, 2] }], // 3445 N Bell: natural wood porch and turning stairs, round gable vent
  [-2886.5, -2728.3, '200290100120182404-3f0-'], // 3446 N Bell: white wooden porch and stairs
  [-2885.4, -2736.9, '10k27610650-1825-4-3f01'], // 3448 N Bell: brown shingle bands, ornate porch gable
  [-2846, -2730, '2001d508550-181404-3f01', { gable: [6.1, 9.3, 1] }], // 3449 N Bell: black iron stairs, iron balcony in gable, black bay window
  [-2845.5, -2737.4, '10j28610650-1204-c-3f01', { gable: [7.7, 11, 1] }], // 3451 N Bell: two white doors, dark green cornices, black wooden stairs
  [-2846.9, -2744.9, '10o28412650-0244-4-3f02'], // 3453 N Bell: white wooden stairs, white glazed door
  [-2884.2, -2760, '10u22400650-0220-c-3f21', { gable: [7, 10.4, 1] }], // 3456 N Bell: two white doors
  [-2894.2, -2788.2, '20127310500-181404-3f0-'], // 3500 N Bell: glass block window over door, dark hood roof
  [-2845, -2796, '20028700021-123404-3f0-'], // 3505 N Bell: black door, dark porch roof, black stairs
  [-2888.2, -2804.5, '20028010012018240c-3f0-'], // 3506 N Bell: green stairs, white porch beam, lattice
  [-2844.6, -2816.1, '60m2a201550-0224-4-3f11'], // 3511 N Bell: wide stone stairs, brick chimney left
  [-2889, -2824.2, '20127300021-18-404-3f0-'], // 3514 N Bell: dark grid windows in the bay
  [-2889.2, -2833.3, '200280500120183404-3f0-'], // 3516 N Bell: glass block basement window
  [-2890.5, -2850.6, '20125012040-280404-3fh-'], // 3522 N Bell: curved gable over left part, large garden windows
  [-2889.8, -2860.7, '200280500120183004-3f0-'], // 3524 N Bell: reddish stairs, dark metal porch roof
  [-2891.2, -2870.2, '200270000120182004-3f0-'], // 3526 N Bell: white square porch posts, lattice under porch
  [-2841.2, -2753.9, '20927000050-022404-3f00', { gable: [7.4, 9.6, 2] }], // 3455 N Bell Ave: brown door, dark wooden slat fence, black porch roof
  [-2889.4, -2798.5, '20527002050-0--404-3f0-', { hip: [7.4, 10.5, 179] }], // 3504 N Bell Ave: lantern lamps on the wall, dark hipped roof
  [-2892.6, -2878.6, '20725010330-181404-3f0-'], // 3530 N Bell Ave 1: battlements on a tower-like bay, arched stone hood at door
  [-1453.1, -3381.4, '10j-6410650-0-40-4-3f0-'], // 3755 N Bosworth: white porch railings
  [-3036.9, -2394.8, '20523305050-020004-381-', { hip: [6.8, 9.5, 1] }], // 3305 N Claremont
  [-3082.9, -2394.4, '30e23411550-0800-c-3811'], // 3306 N Claremont: rough stone facing, white doors
  [-3082.1, -2402.1, '20713312550-0--404-380-', { hip: [4, 7.5, 2] }], // 3308 N Claremont: bungalow, hipped dormer with shingles, broad brown roof
  [-3036.9, -2406.3, '20112010-50-0-4004-3822'], // 3309 N Claremont: deep brick porch, brick fence posts with stone caps
  [-3037.2, -2418, '10o-a412650-02-0-4-380-'], // 3315 N Claremont: brick chimney at right side, brick fence piers, white stairs
  [-3082.1, -2424.7, '20029011050-080004-3811'], // 3316 N Claremont: round headed windows in gable and over door, stairs that turn
  [-3083.2, -2448, '20028010030-180004-380-'], // 3322 N Claremont: battlements on tower-like bay, brick stair walls, shingled hood
  [-3083.7, -2456.1, '10k17410650-1820-4-3801'], // 3324 N Claremont: gabled porch with brown shingles, white stairs
  [-3039.5, -2456.1, '30d27410650-1224-c-3801'], // 3327 N Claremont: pointed window in shingled gable, balcony over porch
  [-3084, -2462.3, '201280000120182104-380-'], // 3328 N Claremont: black wooden porch and stairs, patterned brick band
  [-3037.6, -2463.7, '10q27412650-022c-4-3810'], // 3329 N Claremont: white corner porch, dark stone base
  [-3085.8, -2470.6, '20735010030-180404-38g-'], // 3330 N Claremont: arched brick panels near the top
  [-3085.1, -2478.1, '20035010030-120404-380-'], // 3332 N Claremont: white iron fence, stone door surround
  [-3042.4, -2471.5, '10o25410650-1220-4-3801', { gable: [7.3, 11, 1] }], // 3333 N Claremont: raw wood porch posts
  [-3084.5, -2486.2, '10q29412650-2240-4-3840'], // 3336 N Claremont: two gables, small gable over the stairs, white porch
  [-3084.7, -2492.7, '201290------080004-380-'], // 3338 N Claremont: curving brick and stone stair walls
  [-3036.2, -2494.4, '10u28410650-024c-4-3820'], // 3339 N Claremont: brown door, deep shingled porch roof, stone base
  [-3084.1, -2500.9, '2012a010050-18340c-380-', { hip: [8.5, 11.8, 3] }], // 3340 N Claremont: white balcony rail over porch, hipped dormer, stone stairs
  [-3039.7, -2501.8, '10o-8415250-0240-4-380-'], // 3341 N Claremont: half round window in gable, dormers on both sides, small porch gable
  [-3085.4, -2508.9, '10j28410650-1800-c-3800'], // 3342 N Claremont: blue doors, porch on upper floor with shingled railing, beside alley
  [-3040.4, -2509.5, '10l-8411650-1224-4-380-'], // 3343 N Claremont: small gable on porch roof
  [-3084.7, -2626.4, '10k1c412550-0864-4-3f01'], // 3414 N Claremont: dark red wooden balcony and stairs, beside alley
  [-3041.5, -2625.7, '20225012370-220404-3fh-'], // 3415 N Claremont: arched glass block basement window
  [-3084.6, -2634.5, '20428000000-080404-3f2-'], // 3416 N Claremont
  [-3043.9, -2634.6, '10k26412650-0240-4-3f11', { gable: [8.2, 11.4, 2] }], // 3417 N Claremont: green door, white porch and lattice
  [-3086.6, -2641.7, '10k29400650-1814-c-3f01'], // 3420 N Claremont: dark landing and stairs, small white pediment hood
  [-3044.7, -2642.6, '205213505120120104-3f4-'], // 3421 N Claremont: yellow door, large red framed window, painted colourful bands
  [-3086.8, -2649.2, '20925100050-180c04-3f00'], // 3422 N Claremont: black door, stone base, black roof edge
  [-3087.7, -2658.4, '10o26512650-0240-4-3f10', { gable: [7, 10, 1] }], // 3424 N Claremont: dark porch, white picket porch rail, lattice
  [-3043.3, -2658.5, '20125000030-120404-3fg-'], // 3425 N Claremont: blue door, battlements on tower-like bay, glass block basement window
  [-3085.9, -2664.7, '10l1f4--650-0804-4-3f01', { gable: [5.9, 9.5, 2] }], // 3426 N Claremont: long white outside stairs, high front door
  [-3041.9, -2665.3, '20028005030-050405-3f0-', { high: 8.901 }], // 3427 N Claremont: black door, tall dark glass panes, stone stairs
  [-3044.7, -2672.1, '207-3412550-020004-3f0-', { hip: [3.4, 4.8, 1] }], // 3431 N Claremont: red door, low bungalow, clipped hedge, wire fence
  [-3088.5, -2680.8, '20219620050-180404-3f01'], // 3432 N Claremont: dark green wooden bay and roof edge
  [-3047.5, -2680.7, '10j28402550-084c-4-3f10'], // 3433 N Claremont: grey metal porch roof, dark stone base
  [-3085, -2688, '10q18412650-0844-4-3f01', { gable: [4.4, 8, 2] }], // 3434 N Claremont: white porch with large lattice below
  [-3040.7, -2695.4, '20028010350-080404-3f20'], // 3437 N Claremont: dark door, tall lower windows, brick gate piers
  [-3041.9, -2702.9, '60m28118530-0804-5-3f0-', { high: 8.101 }], // 3441 N Claremont: iron balconettes, wide recessed entrance
  [-3090.5, -2710.3, '20523000050-080004-3f00'], // 3442 N Claremont: blue door, half-round window in gable, arched doorway
  [-3044.8, -2710.6, '10j29410650-2224-4-3f01'], // 3443 N Claremont: brick chimney at right, wide white stairs, white columns
  [-3087.5, -2718.2, '10q29412650-022c-4-3f10'], // 3444 N Claremont: pale stone base, black door
  [-3042.3, -2718.2, '20023002150-080004-3f10'], // 3445 N Claremont: brown door, round window over arched entrance, stone corner blocks
  [-3043.8, -2726.1, '20526002521-020504-3f1-'], // 3447 N Claremont: orange wooden door, pale stone band between floors, iron fence
  [-3087.3, -2734.3, '10y19331650-0814-4-3f01'], // 3450 N Claremont: clipped gable, raw dark wood, wooden stairs and lattice
  [-3087.6, -2740, '20417012050-181404-3fh-'], // 3452 N Claremont: bungalow with clipped gable, glass block basement window
  [-3044.4, -2740.8, '20025011330-020404-3fh-'], // 3453 N Claremont: red door, front half stands forward, entrance part set back
  [-3087.7, -2748.9, '30d2900001201224-4-3f0-'], // 3454 N Claremont: dark metal porch, stone stairs
  [-3046.2, -2749.5, '10o-a411650-1224-4-3f0-'], // 3455 N Claremont: blue door, white wooden stairs, dormer on the side
  [-3048.2, -2757, '10w28412650-0824-c-3f11'], // 3457 N Claremont: pale mint boards, red-brown wooden stairs, glass block basement window
  [-3058.8, -3008.4, '207323323------004-1n0-'], // 3605 N Claremont: large courtyard apartment building
  [-3090.5, -2694.7, '10j27400550-021c-4-3f00'], // 3436 N Claremont Ave: black door, small black hood roof, low stone base
  [-3091.1, -2755.3, '10p1c411650-0544-4-3f01', { gable: [5.9, 9.5, 1] }], // 3456 N Claremont Ave Hse: white picket fence, brown porch rail, wooden stairs
  [-907.8, -3579.3, '500--4---00-05-002-2x0-'], // 3848-3850 N Clark: white piers between three shopfronts
  [-902.5, -3599.5, '20037011330-0--404-3f0-'], // 3852-3856 N Clark: corner apartment building, small stone ornaments
  [-940.4, -3651.9, '504--012070-02-10212x0-'], // 3912 N Clark: arched middle bay with small iron balconies, slate band at top
  [-946.3, -3659.3, '30e3-051070-02-0-222x0-'], // 3914 N Clark: green tile roof strip, middle balconies, arched side door, ornate centre gable
  [-988, -3801.3, '207213103120020004-3g2-'], // 3963 N Clark: lone old house beside cemetery, chimneys, stone wall
  [-2373.9, -2355.3, '10m2-412650-08-0-273801'], // 3256 N Damen: pale green awning over shopfront
  [-2333, -2362.5, '20037051300-0--404-3f0-'], // 3257 N Damen: scattered pale stones set in brick, stone corners
  [-2374.7, -2361.7, '5022-500412038-002-384-'], // 3258 N Damen: black corner turret with pointed grey roof, black shopfront
  [-2378.4, -2397.5, '200380100---182c04-3f0-'], // 3302 N Damen: white wooden porch with small gable, stone base
  [-2376.3, -2406.2, '10m25412650-2800-c-3f01', { gable: [7.6, 11.1, 1] }], // 3304 N Damen: red doors side by side in white frame
  [-2378.7, -2459.5, '205390--021-0-0404-3f0-'], // 3322 N Damen: half of a double building, deep balconies, pale stone middle, roof terrace
  [-2377.3, -2467.1, '20539002021-020404-3f1-'], // 3326 N Damen: deep balconies, pale stone stair part, roof terrace
  [-2378, -2474.9, '10o31413600-0--0-4-3f0-'], // 3328 N Damen: strip of brown shingles between floors, no front door visible
  [-2379.1, -2489.4, '20038000050-180e04-3f82', { high: 12.8 }], // 3332 N Damen: green door, stone quoins, stone ground floor
  [-2381.7, -2496.8, '20038002050-020404-3f11', { high: 13 }], // 3336 N Damen: large half-round window in gable, three arched ground floor windows
  [-2383.6, -2520.5, '20533001021-050104-3f0-', { high: 11.6 }], // 3342 N Damen: pale stone bands at every floor
  [-2344.4, -2517.7, '503--622500-05-002-3f0-'], // 3343 N Damen: green door, green lattice fence on roof
  [-2337.9, -2539.1, '50x--605500-08-002-380-'], // 3349 N Damen: low dark green building, red chimney
  [-2382.9, -2637.7, '10p28410650-1824-c-3f01'], // 3414 N Damen: dark shingled strip between floors, brown wooden stairs, beside alley
  [-2337.2, -2636, '10o22401650-0224-4-3f10'], // 3415 N Damen: black door, shingles in gable, porch roof across front, white stairs
  [-2336.8, -2644.1, '207-3412550-080404-3f0-'], // 3417 N Damen: white door, glass blocks above door, stone strip between floors
  [-2383, -2653.7, '10j1a311650-1824-4-3f01', { gable: [5.1, 8.3, 1] }], // 3418 N Damen: red-brown wooden stairs and porch, ornament in porch gable, side dormer
  [-2381.5, -2660.8, '60j27502550-0804-4-3f10', { gable: [7.4, 9.5, 1] }], // 3422 N Damen: smooth white front, black window frames, black railing
  [-2382.8, -2677.6, '201-7011050-081404-3f0-'], // 3426 N Damen: brown wooden door, entrance built forward, brick stair walls
  [-2382.9, -2684.1, '20129010021-122404-3f0-'], // 3428 N Damen: white porch gable with round ornament, white stairs
  [-2383.7, -2700, '20225012330-026404-3fh-'], // 3434 N Damen: front half stands forward, entrance part set back
  [-2346, -2693.7, '2023700201200--404-3f0-'], // 3435 N Damen: dark red brick base, corner building
  [-2384.4, -2707, '10j-8503550-0814-4-3f0-'], // 3436 N Damen: black window frames, white stairs, iron fence
  [-2344.3, -2703.9, '20425032030-081414-3f1-'], // 3437 N Damen: stone diamond above right window, stone door hood
  [-2382.1, -2714.7, '10m-9411650-2824-c-3f0-'], // 3438 N Damen: dark red double door, white shingles in gable, white stairs
  [-2340.1, -2712.1, '10k-6411650-0240-4-3f0-'], // 3441 N Damen: dark red door, half-round vent in gable, white porch railing
  [-2340.7, -2719.7, '10n234--650-0220-c-3f00'], // 3443 N Damen: flowering tree in front, iron fence
  [-2340.6, -2726.3, '20125011330-020404-3fh-'], // 3445 N Damen: green door, glass block basement window, entrance part set back
  [-2383.5, -2738.7, '20017413650-084404-3f01'], // 3446 N Damen: white door, white porch columns, grey boards in gable
  [-2341.2, -2734.9, '10q26410650-1224-4-3f01', { gable: [8, 11.4, 1] }], // 3447 N Damen: brown wooden door, shingles in gable, white cornice under gable
  [-2384.3, -2745.1, '10o29410650-1824-4-3f01'], // 3448 N Damen: white wooden stairs, small porch gable, upper balcony door
  [-2341.3, -2742.5, '10j27412650-0224-c-3f11'], // 3451 N Damen: brown wooden doors and stairs
  [-2383.3, -2760.3, '500--500500-05-102-3f2-'], // 3454 N Damen: black shopfront, flower boxes, stone band above windows
  [-2383.1, -2768.2, '20131502300-020104-3f1-'], // 3456 N Damen: wide band of black windows on ground floor
  [-2383.1, -2796.8, '10p21201650-1800-4-3f40'], // 3500 N Damen: white door, corner turret with pointed roof over corner entrance
  [-2342.2, -2796.2, '10k21410650-12-0-4-3f41'], // 3501 N Damen: corner turret with brown pointed roof, dark grey ground floor
  [-2386.9, -2802.4, '20125330070-186014-3f0-'], // 3502 N Damen: dark red awning, shield ornament in parapet
  [-2342.7, -2804, '203290100120122504-3f0-'], // 3505 N Damen: white round porch columns, pale stone bands, brown stairs
  [-2342.5, -2812.7, '10p2e411650-0214-4-3f11'], // 3507 N Damen: lilac door and long lilac stairs, brick base
  [-2385.1, -2818.8, '10t38410600-1824-4-3f0-'], // 3508 N Damen: white wooden stairs
  [-2387.6, -2826.4, '20128330030-186404-3f0-'], // 3510 N Damen: glass block basement windows
  [-2342, -2828.2, '20031012340-080004-3fh-'], // 3511 N Damen: green door, middle part stands forward
  [-2386.8, -2834, '10k27452650-2805-c-3f01'], // 3512 N Damen: purple doors, turquoise window trim and bands
  [-2340.9, -2836.3, '20025012330-020404-3fh-'], // 3515 N Damen: green door, four windows in a row, entrance part set back
  [-2387.2, -2841.4, '10n15411650-1820-4-3f02'], // 3516 N Damen: white door, round vent in gable, green wooden railing
  [-2341.5, -2847.1, '10k28410550-0240-4-3f21'], // 3517 N Damen: orange wooden door, white porch with lattice below
  [-2387.2, -2849.1, '10k28412650-2824-4-3f01', { gable: [7.6, 11, 1] }], // 3518 N Damen: brown wooden door, dark shingled strip, red-brown porch
  [-2386.4, -2856.9, '10k28412650-082c-4-3f11'], // 3520 N Damen: tall narrow gable house, stone base
  [-2333.5, -2820.4, '202280000620020404-3f2-'], // 3509 N Damen Ave: two arched dormers, tall brick chimney, stone stairs
  [-1381.2, -2682.2, '20427012050-022404-3810', { gable: [8, 12, 1] }], // 3424 N Greenview
  [-1328.8, -2725.7, '203380050---020004-380-'], // 3439 N Greenview: orange wooden door, tall stone window grid over several floors
  [-1328.8, -2733, '2042a040050-024004-3823', { gable: [8.7, 12.1, 2] }], // 3441 N Greenview: cream half timber gable, porch across the front
  [-1328.9, -2740.8, '20429051050-022c04-3811', { gable: [8.6, 11.9, 1] }], // 3443 N Greenview: half-timbered cream gable, rough stone base and stair wall
  [-1334, -2755.9, '20326000021-080804-380-'], // 3449 N Greenview: dark door, pale stone base
  [-1333.5, -2763.3, '20327000021-020805-38o-', { high: 8.801 }], // 3451 N Greenview: stone balustrade on roof, pale stone ground floor
  [-1336.7, -2771.7, '202250520620022004-381-', { high: 9.801 }], // 3455 N Greenview: slate mansard with one round-topped and one pointed dormer
  [-1326.9, -2783.3, '20037011300-0--404-3f0-', { round: true }], // 3457 N Greenview: corner apartment building
  [-1321.4, -2818.3, '20035012330-050404-3f0-', { round: true }], // 3501-3503 N Greenview: wide corner apartment building
  [-1332.6, -2852.7, '2012c0020120022404-381-'], // 3515 N Greenview: black door, black porch, wide pale stairs
  [-1337.1, -2900.5, '20329000021-080c05-38o-', { high: 9.101 }], // 3529 N Greenview: smooth pale stone ground floor
  [-1335.7, -2921.2, '2002a002050-080404-3810'], // 3537 N Greenview: large stone-framed window grid, small balcony with stone balusters over door
  [-1338.4, -2933.9, '202270300120122404-380-'], // 3539 N Greenview: yellow porch columns, blue-grey stairs and lattice
  [-1337.9, -2941.6, '10j274--650-0200-c-3802'], // 3543 N Greenview: yellow wooden doors, grey stairs
  [-1377.9, -3034.8, '30c37230070-1804-4-3d0-', { round: true }], // 3600-3610 N Greenview: old smooth pale stone front, stone porch
  [-1388.5, -3063.9, '20037010040-0--414-380-'], // 3614 N Greenview: small pale stone diamonds between floors, beside alley
  [-1338.9, -3066, '200293100120122404-380-'], // 3617 N Greenview: rounded brick bay, porch on brick piers
  [-1389.1, -3072.9, '204290--0---020404-380-'], // 3618 N Greenview: tall stone door surround with two lanterns
  [-1395.6, -3098, '20735411330-050404-380-'], // 3624-3626 N Greenview: dark door, small iron balconies in the middle
  [-1340.2, -3093.8, '10u18410650-3540-4-3803'], // 3625 N Greenview: brown door, turret with pointed brown roof, round-arched gable window
  [-1386.8, -3109.6, '20032018021-020004-380-'], // 3630 N Greenview: balconies set back over door, iron window railings, roof terrace
  [-1341.8, -3121.6, '20025410050-080004-38g-', { hip: [7, 8.7, 2] }], // 3635 N Greenview: white glazed sunroom across ground floor, small dormer
  [-1391.3, -3119.3, '202-2410-50-150004-380-'], // 3636 N Greenview: low steep gable, big hedge
  [-1338.4, -3134.3, '30d270100120-520-c-380-'], // 3637-3639 N Greenview: double house, dark grey-green shared porch, two grey stairs
  [-1389.7, -3140.9, '20025050650-154104-384-', { hip: [7, 11.4, 1] }], // 3642 N Greenview: tall turret with striped blue and cream pointed roof, garage at right
  [-1335.2, -3149.3, '20737012330-22-404-380-'], // 3643-3645 N Greenview: green tile roof strip at top, ivy
  [-1341, -3169.6, '30d2a01001201224-4-380-'], // 3651 N Greenview: white wooden porch, grey stairs, glass block basement windows
  [-1340.6, -3176.9, '20028000050-080404-38g-'], // 3653 N Greenview: two large round arched windows in stone below
  [-1393.1, -3236.2, '20628000021-080c05-38a-', { high: 8.901 }], // 3706 N Greenview: black door, pale stone ground floor
  [-1342.3, -3241.5, '20028010221-080404-382-'], // 3709 N Greenview: small arched windows above, wide white grid window below
  [-1344.3, -3263.7, '202280100120152004-380-'], // 3715 N Greenview: yellow porch and stairs
  [-1344.7, -3276.8, '200290001620052005-380-', { high: 10.501 }], // 3721 N Greenview: brown door, slate roof, pale stone panels, stone porch
  [-1348.5, -3295.3, '10j28100650-1824-4-3801'], // 3725 N Greenview: blue-grey trim and stairs, white lattice
  [-1390.6, -3304.6, '20038000221-080004-382-'], // 3728 N Greenview: set-back top floor behind terrace, arched stone window frames
  [-1391.7, -3312.2, '10v28210650-1820-c-3801', { gable: [7.2, 10.7, 2] }], // 3730 N Greenview: dark doors, wide dormers behind gable
  [-1345.7, -3310.3, '30e27002050-0206-4-3801'], // 3731 N Greenview: narrow iron balcony at second floor, stone quoins
  [-1347.7, -3325.7, '20339001021-080804-388-'], // 3735 N Greenview: pale stone ground floor, openings in parapet
  [-1391.4, -3327.5, '10m28240650-2824-4-3802', { gable: [7.5, 10.9, 1] }], // 3736 N Greenview: metal porch roof, glass block basement window
  [-1391.5, -3335.1, '10y27410650-1840-4-3841'], // 3738 N Greenview: dark door in white frame, brick-patterned brown cladding
  [-1346, -3336.8, '200380100120122004-380-'], // 3739 N Greenview: wide porch with flat roof on brick piers
  [-1391.7, -3342.7, '10n28210650-1820-4-3801'], // 3740 N Greenview: balcony with railing over porch
  [-1347.2, -3349.7, '206-70--0620020004-380-'], // 3743 N Greenview: brown door under stone arch, small dormers
  [-1347.5, -3355.1, '200260000121122404-380-'], // 3745 N Greenview: dark green cornice and porch roof
  [-1348.8, -3364.9, '20428000021-020005-382-', { high: 8.901 }], // 3749 N Greenview: lamps beside door, stone balusters in parapet, brick gate posts
  [-1347.3, -3371.4, '20028000050-020604-3801', { gable: [8.4, 12.3, 1] }], // 3751 N Greenview: stone quoins around all windows, slate roof
  [-1348.1, -3379.3, '30c29200021-0804-5-382-', { high: 9.101 }], // 3753 N Greenview
  [-1346.9, -3386.8, '20029010250-152404-380-'], // 3755 N Greenview: pointed ornate terracotta gable on bay, white porch, red-brown stairs
  [-1348.4, -3394.1, '202270402120182404-380-'], // 3757 N Greenview: ornate pointed gable over the corner bay, white double door
  [-1459.8, -3450, '201250120120020404-3f0-'], // 3810 N Greenview: front nearly bare, small windows beside entrance
  [-1383.1, -3473.1, '40737112330-12-404-3f0-', { kind: 'courtyard' }], // 3815-3823 N Greenview: end wing of courtyard apartment building
  [-1473.7, -3481.2, '20438008021-020004-3f0-'], // 3820 N Greenview: deep middle balconies, square openings either side
  [-1421.5, -3491, '10o19413650-0220-4-3f02', { gable: [5.2, 9, 1] }], // 3825 N Greenview: wide white window group with panes above, shingles in gable
  [-1469.8, -3498.8, '10j17410650-1824-4-3f00'], // 3826 N Greenview: dark door, small gabled porch
  [-1472.6, -3505.6, '20027001021-080005-3f0-', { high: 8.801 }], // 3828 N Greenview: brown door, stone balustrade on parapet, brick gate posts
  [-1472.9, -3513.2, '20427001062-020004-3f0-', { high: 10.201 }], // 3830 N Greenview: arched door, oval roof window, arched ground floor windows
  [-1466.8, -3533.6, '201290100620084404-3f2-', { high: 10.501 }], // 3838 N Greenview: low mansard with roof windows, wide porch with flat roof
  [-1405.2, -3542.4, '40437011330-12-404-3f0-'], // 3839-3845 N Greenview: green tile roof strip between two bays
  [-1470.3, -3543.9, '201290100120122404-3f0-'], // 3840 N Greenview: white porch with curved roof, white wooden railings
  [-1422.9, -3558.7, '30c27500062-1220-4-3f0-'], // 3847 N Greenview: black shingled mansard, black porch
  [-1423.2, -3577.1, '30c27210040-1224-4-3f0-'], // 3853 N Greenview: orange wooden door, thin iron porch posts
  [-1423.8, -3595.6, '201-30023---0--404-3f0-'], // 3859 N Greenview: large apartment building
  [-1433.3, -3649.5, '20037012330-0--404-3f0-', { round: true }], // 3901-3913 N Greenview: corner courtyard apartment building, small stone ornaments
  [-1423.5, -3673.5, '200314125120020004-3f1-'], // 3919 N Greenview: white door, zigzag brick frieze at top, beside alley
  [-1335.8, -2874.4, '20b275055120020404-381-'], // 3521 N Greenview Ave: dark blue bracketed cornice, wide ground floor window, iron fence
  [-1394.9, -3349.8, '60j2850051200244-4-382-', { high: 8.901 }], // 3744 N Greenview Ave: black porch roof, white base, iron fence
  [-2677.6, -2393.5, '10j286--6----220-4-380-'], // 3302 N Hamilton: white stair railings
  [-2690.2, -2763.2, '20422011-30----004-3f0-'], // 3456 N Hamilton
  [-2574.9, -2345.1, '10j22410650-1820-4-3f41', { gable: [7.7, 11.1, 2] }], // 3252 N Hoyne: brown strip below porch roof
  [-2534.8, -2344.7, '201224100---0--004-382-'], // 3253 N Hoyne
  [-2579.2, -2359.7, '20022----00----004-3f0-'], // 3258 N Hoyne: long low corner building
  [-2536.2, -2396.4, '20328001050-080404-3f0-', { round: true, hip: [8.1, 9.7, 2] }], // 3303 N Hoyne: brown wooden door, stone-framed windows
  [-2515.2, -2396.4, '201-23---00-0--004-3f0-'], // 3303 N Hoyne: wooden pergola and terrace on the garage roof, beside alley
  [-2578.7, -2448.7, '201280010620080404-3f0-', { high: 10.301 }], // 3320 N Hoyne: dark mansard with three small dormers
  [-2581.9, -2457.2, '20227001050-081404-3f10', { gable: [7.4, 10, 1] }], // 3322 N Hoyne: black door, black gabled hood, stone window frames
  [-2538.3, -2465.8, '10p28242650-0224-4-3f10', { gable: [7.4, 10.6, 1] }], // 3327 N Hoyne: cream gable, black metal porch roof
  [-2540.8, -2643, '20628002050-222c04-3fc0'], // 3417 N Hoyne: large arched window in pale upper bay, stone ground floor
  [-2543.4, -2673.7, '20429000050-080404-3f2-', { hip: [8.4, 11.2, 1] }], // 3427 N Hoyne: brown wooden door, stone-framed windows, pale stairs
  [-2543.9, -2680.1, '60p27510550-1214-4-3f00', { gable: [7.4, 10, 2] }], // 3431 N Hoyne: dark grey boards beside bay, black metal roof over door
  [-2538, -2696.7, '20327000050-020404-3f00', { gable: [7.4, 9.9, 180] }], // 3435 N Hoyne: small slate roof tower at left, stone door frame
  [-2585.1, -2741.6, '10j28500550-0264-4-3f00', { gable: [7.4, 10.9, 1] }], // 3450 N Hoyne: black door, black metal roof over door, dark brick base
  [-2544.4, -2800.6, '20127010012118240c-3f0-'], // 3503 N Hoyne: dark green cornice with brackets, brown wooden doors and stairs
  [-2545.9, -2808.6, '10j16411650-2224-4-3f02', { gable: [5.3, 8.6, 1] }], // 3505 N Hoyne: white iron door, small bay window with roof, blue base, many plants
  [-2544.6, -2815.9, '20029010250-080004-3f20'], // 3509 N Hoyne: three arched windows with shutters, tall dark windows below
  [-2545.3, -2823.7, '10j27501550-0204-4-3f00'], // 3511 N Hoyne: dark door, black stairs, wide black-framed window
  [-2544.4, -2832.6, '10n18411650-0224-4-3f01'], // 3513 N Hoyne: dark red door, white wooden stairs, porch with hipped roof
  [-2542.2, -2842.9, '20725112330-081404-3fh-'], // 3517 N Hoyne: dark door with stone hood, arched basement opening
  [-2540.3, -2851.6, '20029000070-022404-3f0-'], // 3521 N Hoyne: orange wooden door, two arched windows below, stone porch, iron parapet railings
  [-2545.2, -2869.1, '10m25412650-0224-4-3f11'], // 3527 N Hoyne: orange wood door, small porch at left corner
  [-2588.3, -2881.8, '10s27410650-1840-4-3f40'], // 3530 N Hoyne: turret with pointed grey roof, white porch columns, lattice
  [-2543, -2883.9, '20025401050-024004-3f00'], // 3531 N Hoyne: dark porch roof, white stairs and lattice
  [-2587.5, -2889.8, '10y1a310650-1824-4-3f02'], // 3532 N Hoyne: brown shingled strip under gable, brick base, wooden stairs
  [-2546, -2891.9, '10k19411650-0224-4-3f01', { gable: [5.7, 9.1, 1] }], // 3533 N Hoyne: brown shutters at gable window, concrete stairs, wide dormers behind gable
  [-2547, -2899.7, '10q2a410650-022c-4-3f00'], // 3537 N Hoyne: white wooden stairs, stone base
  [-2588.5, -2905.9, '10u17413650-0824-4-3f01', { gable: [5.9, 9.3, 1] }], // 3538 N Hoyne: dark blue-black front, bare grey concrete base
  [-2544.9, -2916, '200280000120122404-3f0-'], // 3541 N Hoyne: black porch, pale stairs
  [-2554.8, -2954.8, '500--030070-08-00213f0-'], // 3549 N Hoyne: green shopfront, round green awnings, door on cut corner
  [-2539.8, -2765.4, '10j29400550-082d-4-3f00'], // 3457 N Hoyne Ave: black door, black metal roof band over ground floor, stone base
  [-2541.3, -2860.2, '30e26000050-0204-4-3f00'], // 3523 N Hoyne Ave: rough mixed stone front, pale chimney right
  [-2540.5, -2876.5, '10q27412650-024c-4-3f10'], // 3529 N Hoyne Ave: brown door, broad white boards, stone porch base
  [-2591.5, -2897.6, '10j29500550-0814-4-3f20', { gable: [7.4, 9.8, 176] }], // 3536 N Hoyne Ave: black metal hood, black lamps, iron fence
  [-1227.6, -2615.8, '202-1012050-0--004-380-'], // 3401 N Janssen: townhouses, garage doors below, white top floor behind long terrace
  [-1228.5, -2787.1, '20132410----0--004-3f0-', { round: true }], // 3457 N Janssen
  [-1236.3, -2904.7, '2022a000050-080c04-38g-'], // 3531 N Janssen: brick arches between floors, grey slate roof, stone base
  [-1237.5, -2926.9, '20228000062-020004-380-'], // 3539 N Janssen: round arched ground floor windows, slate roof with rounded dormers
  [-1245.8, -2970.8, '40635002550-050404-3f0-', { round: true }], // 3545-3551 N Janssen: two pointed gables over a tiled edge
  [-1279.4, -3051.8, '10j15303550-0800-4-3801'], // 3612 N Janssen: upper part juts forward, ivy, small old cottage beside alley
  [-1240.1, -3070.6, '30c2841201202224-4-38h-'], // 3619 N Janssen: blue grey wooden stairs, large windows with transoms
  [-1241.4, -3094.6, '20127000021-123404-380-'], // 3625 N Janssen: iron fence, brick porch with small stone parapet
  [-1240.6, -3102.8, '2002a0100120122404-380-'], // 3627 N Janssen: double door, pale round columns, bracketed cornice
  [-1292.7, -3103.1, '202380000120182c04-38g-'], // 3628 N Janssen: yellow wooden porch and stairs, rough stone base
  [-1289.8, -3125.7, '20528002021-020405-380-', { high: 8.901 }], // 3636 N Janssen: arched stone porch, stone window frames
  [-1289.9, -3138.4, '30d29000070-1824-4-380-'], // 3640 N Janssen: rough stone, crown-like parapet on bay, gabled porch
  [-1240.4, -3140.5, '30d280000---1220-4-380-'], // 3641 N Janssen: pale porch on round columns
  [-1290.9, -3146, '200280100120182404-380-'], // 3642 N Janssen: white porch, stairs and railings
  [-1241.2, -3162, '20539000000-122504-380-'], // 3647 N Janssen: cream porch with small pediment, pale stone bands
  [-1290, -3165.9, '20128011050-080404-380-'], // 3648 N Janssen: dark door in tall stone frame, flower boxes, slate roof
  [-1241, -3172, '30d22000021-1220-4-380-'], // 3651 N Janssen: ivy on the side wall
  [-1242.8, -3183.5, '10j28610650-1220-4-3803'], // 3655 N Janssen: green fan ornament over gable window, brown porch roof, brick piers
  [-1289.1, -3249, '20427000021-080404-382-'], // 3710 N Janssen: roof terrace behind pierced parapet, chimney left, stone frame round large window
  [-1292.6, -3258.2, '10k2941066231240-4-384-', { high: 10.101 }], // 3712 N Janssen: steep pointed gable between small dormers, pointed gable over porch steps
  [-1243.6, -3258.8, '20039000040-020005-382-', { high: 11.201 }], // 3713 N Janssen: round arch in stone over the door
  [-1288.4, -3264.9, '10j-2710650-1210-4-384-', { gable: [5.8, 7.6, 3] }], // 3714 N Janssen: two steep pointed gables, red edged gable over door, red shingles above bay
  [-1246.7, -3266.6, '10z1a411650-0214-4-3802'], // 3717 N Janssen: dark green door, small gable hood, long wooden stairs
  [-1290.5, -3281, '10q29410650-1824-4-3801'], // 3720 N Janssen: black metal porch roof, black iron railings and fence
  [-1245.5, -3289.6, '20637000021-122504-380-'], // 3723 N Janssen: pale stone bands, black porch
  [-1290.6, -3296.3, '10j28400650-1820-4-3801'], // 3726 N Janssen: black door, white porch
  [-1246.4, -3297.2, '10k-9411650-1220-4-380-'], // 3727 N Janssen: brown shingled porch roof, white wooden stairs, narrow evergreens
  [-1247.3, -3311.4, '20741112300-020204-381-'], // 3731 N Janssen: projecting brick quoins, small second door right
  [-1244.9, -3320.2, '20039110021-120c05-380-', { high: 11.601 }], // 3733 N Janssen: white door, grey stone base, small stone ornaments
  [-1247.7, -3336.4, '10j27410650-1240-4-3840'], // 3739 N Janssen: balcony with white railing over the porch
  [-1290.2, -3342, '10o28410650-1801-4-3802'], // 3740 N Janssen: band of green shingles between floors, brown wooden stairs
  [-1291.2, -3350, '204274100---0-2004-382-'], // 3742 N Janssen: white wooden porch on the right half
  [-1246.8, -3350.5, '20632010021-0--004-382-'], // 3743 N Janssen
  [-1292, -3357.1, '20029010062-08-405-382-', { high: 10.501 }], // 3744 N Janssen: grey metal top floor, pale stone window frames
  [-1248.7, -3357.9, '10o28410650-1220-c-3802'], // 3747 N Janssen: white doors, red ornament in porch gable, red brown steps
  [-1292.9, -3364.6, '10p274106---0840-4-382-'], // 3748 N Janssen: white porch railing, grey stairs
  [-1247.9, -3372.9, '20024000021-080404-382-'], // 3751 N Janssen: pale stone window frames
  [-1249.2, -3380.3, '10j1a405650-0240-4-3801', { gable: [4.8, 8.3, 1] }], // 3753 N Janssen: white porch with two lamps, long straight stairs
  [-1249.6, -3388.4, '20028000050-020104-382-'], // 3755 N Janssen: pale stone bands, pale window hoods against the roof
  [-1331.7, -3466.5, '20425000050-054004-3f20'], // 3814-3816 N Janssen: wide low gable, dark porch roof on pale columns
  [-1269.8, -3529.7, '40735012330-120404-3f0-'], // 3835-3839 N Janssen: blue grey door, stone arch at door, raised round parapet over bay
  [-1340, -3531.5, '20437100021-220004-3fk-'], // 3836 N Janssen: grey metal bay above the ground floor
  [-1328.5, -3538.9, '10n27410650-1855-c-3f02'], // 3838 N Janssen: green shingle bands, balcony over porch, brown wooden stairs
  [-1284.3, -3539.6, '20039005021-025404-3f0-'], // 3841 N Janssen: deep brick balconies on every floor, roof terrace with pergola
  [-1328.6, -3546.5, '10n28410650-1854-4-3f01', { gable: [7.4, 11.2, 1] }], // 3842 N Janssen: double black door, balcony with black railing, dentils under the gable
  [-1284.9, -3548.6, '20037008050-020104-3f00', { gable: [10, 12, 180] }], // 3843 N Janssen: pointed glass gable, central balconies, stone bands
  [-1330.7, -3559.8, '10o23410650-1220-c-3fg-', { hip: [7, 11, 180] }], // 3846 N Janssen: small gable over bay, low porch with tiny gable
  [-1288.1, -3560.3, '202270000120182c04-3f0-'], // 3847 N Janssen: dark green wooden porch, stone base
  [-1331.7, -3569.4, '10q26410650-1820-4-3f02', { gable: [7.3, 11.7, 2] }], // 3848 N Janssen: large sloping windows in the gable
  [-1287.4, -3569.2, '20229010021-121404-3f0-'], // 3849 N Janssen: dark shingled hood on iron posts, red stairs
  [-1331.8, -3596.4, '10o25410650-1200-4-3f02'], // 3858 N Janssen: yellow door, black lanterns, white steps with iron gate
  [-1286.8, -3595.9, '20015011650-080404-3f0-', { hip: [4.4, 7.8, 1] }], // 3859 N Janssen: bungalow, white door, hipped dormer, straight concrete stairs
  [-1338, -3636.2, '40435011330-0-0404-3f0-', { round: true }], // 3900-3904 N Janssen: wide apartment block, small raised parapets with stone
  [-1288.9, -3625.7, '10j22410650-0--1-4-3f2-'], // 3901 N Janssen: dark shutters above, grey shingle band between floors
  [-1291.3, -3642.8, '20028011021-052404-3f0-', { high: 8.901 }], // 3907 N Janssen: arched wooden door under white arched porch, set back glass top floor
  [-1334.3, -3647.4, '10s-a411650-1804-4-3f0-'], // 3908 N Janssen: grey wooden stairs with railings
  [-1333.8, -3663, '20q2a101021-080505-3f0-', { high: 9.301 }], // 3912 N Janssen: pale stone bands, beside alley
  [-1275.6, -3678.5, '40041012030-050a04-3f0-'], // 3917-3921 N Janssen: arched stone entrance, stone quoins on ground floor, two raised gables
  [-1335.5, -3675.1, '30d39000021-1824-4-3f0-'], // 3918 N Janssen: red stair railing, dark porch roof
  [-1336.5, -3684.5, '20235010040-025c04-3f0-'], // 3920 N Janssen: wide balconies on tall brick piers, round raised parapet, stone base
  [-1334.9, -3700.7, '10p19100650-1824-4-3f02', { gable: [5, 8.6, 1] }], // 3924 N Janssen: round wooden arch and lattice at porch, carved panels, old cottage
  [-1287.9, -3708.9, '20629012021-080404-3f1-'], // 3929 N Janssen: small balcony rail, straight stone stairs
  [-1288.9, -3716.6, '10n-9410650-0240-4-3f2-'], // 3931 N Janssen: red door, white wooden porch and stairs, round ornament in gable
  [-1252.9, -3736.9, '40035012350-050404-3f0-', { kind: 'courtyard' }], // 3933-3943 N Janssen: two projecting wings with gabled parapets, recessed middle with tiled edge
  [-1345.4, -3726.9, '20036008021-0--904-3f0-', { high: 12.8 }], // 3934 N Janssen: stone bands on ground floor, top floor slightly set back
  [-1350.1, -3745.2, '60n29211550-0524-4-3f0-', { round: true }], // 3940 N Janssen: green metal porch roof, red brick ground floor, wide flat eaves
  [-1332.2, -3768.1, '10m27110650-1524-4-3f0-', { hip: [7.4, 9.9, 1] }], // 3944 N Janssen: corner turret with pointed roof and round window, glass blocks, garage behind
  [-1328.2, -3789.4, '20137011330-0--404-3f0-', { round: true }], // 3954-3958 N Janssen: blind brick panels, stone ornaments in the parapet
  [-1286.8, -3154, '20114042050-0--404-380-'], // 3648 N Janssen Ave: half round window over the middle, slate roof, flower boxes, iron fence
  [-1285.9, -3697.7, '20238010040-126404-3f0-'], // 3925 N Janssen Ave: dark red awning over wide porch
  [-1291.4, -3113.3, '10p-e412650-08-4-4-381-'], // 3632 N Janssen Ave 1St: long outside stairs with pale sides
  [-1343.7, -3714, '20831000370-050004-3f0-'], // 3930 N Janssen Ave 2: large round brick arch at entrance, unfinished openings
  [-977.7, -2561.5, '20037012030-120404-3d0-'], // 3348 N Lakewood: white door, tall stepped gable
  [-978, -2569, '20038010050-120405-3d0-', { high: 11.701 }], // 3352 N Lakewood: white door, low gabled parapet, pale stone steps
  [-975.3, -2576.7, '2001a003050-080004-3d01'], // 3354 N Lakewood: brown wooden stairs that turn, landing with lattice, curved stone lintel
  [-940.9, -2677.6, '200250110120050404-3d0-'], // 3417 N Lakewood: very wide low apartment block, small stone gabled entrance
  [-968.5, -2674.4, '20132010500-0--004-3d2-'], // 3418-3420 N Lakewood: plain front, stone sills only
  [-941.5, -2735.9, '20737112300-12-404-3d0-'], // 3433-3443 N Lakewood: plain corner apartment block, black iron fence
  [-972.8, -2775.7, '40131002330-050004-3f0-', { round: true }], // 3448-3450 N Lakewood: pale stone entrance, round raised parapet in the middle
  [-971.9, -2837.1, '2003200201200--104-3f0-', { round: true }], // 3500-3510 N Lakewood: wide window bands on every floor, brick piers, flat overhanging cornice
  [-973.3, -2878.6, '40135012330-150404-3d0-', { round: true }], // 3514-3516 N Lakewood: wide corner apartment block, stone entrance
  [-943, -2879.2, '40035012000-250504-3g0-'], // 3515-3525 N Lakewood: deep courtyard, pale bands, overhanging roof edge
  [-944.2, -2941.7, '40335001521-150404-3g0-'], // 3535-3543 N Lakewood: courtyard, stone door frame, stone ornament at top
  [-976.6, -2939, '40035002070-250404-3g0-', { round: true }], // 3538-3540 N Lakewood: deep courtyard, arched stone entrance
  [-948.1, -3037.2, '500--012350-05-00a-3d0-', { sells: 'cleaner', round: true }], // 3607-3609 N Lakewood: two small arched doors, low gable in parapet, blue window frames
  [-989.3, -3079.3, '20027118000-0--404-3d0-'], // 3614-3620 N Lakewood: row of townhouses, pale boxed bay windows, roof terraces
  [-939.1, -3080.9, '30d3800001201220-4-3d0-'], // 3619 N Lakewood: dark porch roof on pale columns, iron railings
  [-983.8, -3098.9, '30c2820006200200-4-3d2-'], // 3624 N Lakewood: dark slate roof, stone gate posts
  [-940.1, -3094.1, '20037000021-050004-3d0-'], // 3625 N Lakewood: wide symmetrical front, black balconies, recessed middle, black double door
  [-940, -3108.7, '20428011062-220404-3d4-'], // 3627 N Lakewood: grey slate roof with wide dormers, large dark window below
  [-988.7, -3107.6, '20039000021-080005-3d0-', { high: 11.901 }], // 3628 N Lakewood: round windows on top, balustrade, arched ground floor openings, stone columns
  [-940, -3118, '20328000021-080c04-3d2-'], // 3631 N Lakewood: tall arched ground floor windows, stone base
  [-988.3, -3118.9, '20439002021-085404-3d1-'], // 3632 N Lakewood: stone garden floor, balconies on the right
  [-984.9, -3129.6, '20828000121-180405-3d0-', { high: 8.901 }], // 3634 N Lakewood: arched windows, balustrade on top, black iron railings
  [-941.6, -3134.4, '30c28200062-0204-5-3d0-', { high: 10.301 }], // 3637 N Lakewood: row of round arched dormers, tall french windows
  [-987.9, -3138, '204380100120182404-3d0-'], // 3638 N Lakewood: green door, white columns, white wooden steps
  [-940.6, -3144.8, '20039010000-122504-3d0-'], // 3639 N Lakewood: white wooden porch with balcony, brown stairs, white band under top floor
  [-986.6, -3149.5, '20026010050-082c04-3d21', { gable: [7.7, 11.5, 2] }], // 3640-3642 N Lakewood: dark green gabled porch, rough stone base
  [-985.4, -3159.8, '10k-a411650-1804-4-3d0-'], // 3644 N Lakewood: white door, brown wooden stairs, skirt roof between floors
  [-987.6, -3166.4, '203280051620020405-3d0-', { high: 10.301 }], // 3646 N Lakewood: slate roof with stone dormers, curved top on middle dormer
  [-986, -3173, '20429410550-28040c-3dg2', { gable: [8.3, 11.7, 2] }], // 3648 N Lakewood: white double door, white window frames, concrete stairs
  [-941.8, -3171, '204270005620020804-3d8-', { high: 10.201 }], // 3649 N Lakewood: grey shingled top floor with wide dormers, pale stone ground floor
  [-941.6, -3181.4, '30c27200021-1224-4-3d0-', { high: 8.801 }], // 3651 N Lakewood: iron balcony over porch, set back upper floor
  [-985.9, -3182.7, '20128010030-183404-3d0-'], // 3652 N Lakewood: flat porch roof on brick piers
  [-985.8, -3189.6, '20427310050-182004-3d01', { gable: [7.3, 11, 2] }], // 3654 N Lakewood: iron balcony over the porch
  [-988.9, -3196.9, '20022000021-0--304-3d0-'], // 3656 N Lakewood: stone quoins, stone band, tall ground floor openings with iron rails
  [-936.4, -3231.7, '20037000021-122404-3d0-', { round: true }], // 3701 N Lakewood: checkered brick and stone parapet, small stone porch
  [-995.3, -3234.7, '40435010330-150404-3d0-', { round: true }], // 3702-3706 N Lakewood: wide apartment block, pale stone entrance
  [-938.8, -3242.6, '200370100---122404-3d0-'], // 3705 N Lakewood: white porch columns, red brown wooden stairs
  [-991.1, -3255.8, '200350100120150404-3d0-'], // 3708-3710 N Lakewood: heavy pale stone blocks striping the brick, round arched entrance
  [-943.4, -3252.2, '30c37200021-1224-4-3d0-'], // 3709 N Lakewood: black porch with iron posts
  [-943, -3261.5, '30d39020021-1224-4-3d0-'], // 3711 N Lakewood: green porch roof, broad concrete stairs
  [-990.6, -3269.4, '200290000120183c04-3d0-'], // 3714 N Lakewood: stone urns on brick porch parapet, stone base
  [-943.1, -3270.8, '30d39020021-1224-4-3d0-'], // 3715 N Lakewood: dark green porch roof, dark stairs
  [-990.1, -3278.8, '30c2621006200200-4-3d0-', { high: 10.001 }], // 3716 N Lakewood: slate roof with four pale dormers, iron fence
  [-990.1, -3286.8, '20028010000-182404-3d0-'], // 3720 N Lakewood: double door, white porch columns, red brown wooden steps
  [-990.2, -3297.4, '30d2900006201820-4-3d0-'], // 3722 N Lakewood: turret roof over bay, dark slate roof, wide porch with lattice
  [-991.4, -3305.6, '30d2700001201824-4-3f0-'], // 3726 N Lakewood: square pale porch columns, double door
  [-991.4, -3315.2, '2002a4005120182c04-3d0-'], // 3728 N Lakewood: white bracketed cornice, white porch columns, stone base, small paned windows
  [-991.5, -3325.3, '30c35200021-1824-4-3d0-'], // 3732 N Lakewood: double wooden door, small stone porch, pointed iron fence
  [-990.5, -3335.8, '30c2a200040-1824-4-3d0-'], // 3734 N Lakewood: round parapet with stone balls, balcony on porch, broad stone stairs
  [-991.4, -3343.7, '30d2900001201834-4-3d0-'], // 3738 N Lakewood: pointed slate roof on the bay, balcony over porch
  [-991.8, -3353.7, '30d3801001201800-4-3d0-'], // 3742 N Lakewood: rough stone blocks, stone parapet over the porch
  [-992.4, -3366.7, '30d35000021-180c-4-3d0-'], // 3746 N Lakewood: stone framed double door near ground level
  [-993.2, -3375.8, '20137010021-182004-3d0-'], // 3748 N Lakewood: double door, pale porch with low gable
  [-990, -3384.7, '10k28500450-2820-4-3d0-'], // 3752 N Lakewood: black carved window hoods, gold sunburst in porch gable, dark base
  [-989.9, -3395.3, '10p28410650-1820-4-3d01', { gable: [7.8, 11.7, 3] }], // 3754 N Lakewood: white porch and stairs, side roof with skylights
  [-993.1, -3402.2, '20626000062-080005-3d0-', { high: 10.001 }], // 3758 N Lakewood: wide arched dormer in grey metal roof, wall lamps between windows
  [-992.3, -3410.8, '20127000021-182004-3d0-'], // 3760 N Lakewood: white porch with square columns on brick
  [-994.8, -3478.1, '20035008000-050404-3d0-'], // 3808 N Lakewood: stone panels between large windows with iron balconies
  [-997.7, -3490.1, '20931110030-181004-3d4-'], // 3810 N Lakewood: dark brown wooden bay reaching to the ground, white door
  [-995.2, -3497.9, '2052a018050-080404-3d01'], // 3812 N Lakewood: stone balustrade balcony, steep dark stairs
  [-992, -3505.7, '10t1c411650-0244-4-3d01', { gable: [5.5, 8.9, 3] }], // 3816 N Lakewood: red door, white shutters, white porch posts and stairs
  [-994.2, -3514, '20122000262-0--204-3d2-', { high: 9.401 }], // 3818 N Lakewood: two very tall round headed windows, pale corner stones
  [-993.6, -3520.7, '10k1a311650-1824-4-3d02'], // 3820 N Lakewood: dark red wooden porch and stairs, brown cornice on bay
  [-993.3, -3527.1, '10n-a412650-1224-4-3d0-'], // 3822 N Lakewood: round fan window in gable, white stairs, gabled porch
  [-992.8, -3545, '20027000021-080d04-3d2-', { high: 8.801 }], // 3828 N Lakewood: black door, carved stone band, stone framed ground floor
  [-945.4, -3541.9, '20421000550-0--004-3d2-'], // 3829 N Lakewood: tall oval stone frame around windows, wide wooden garage door
  [-992.5, -3551.1, '10n-7412650-0240-4-3d0-'], // 3830 N Lakewood: arched gable over porch steps, white lattice under porch
  [-947.3, -3549.4, '30c38210021-1224-4-3d0-'], // 3831 N Lakewood: stone balustrade over porch, brown double door
  [-949.8, -3557.9, '207220100120122004-3d0-'], // 3833 N Lakewood: white door, brown carved wooden porch
  [-994.1, -3566.6, '20125002021-220404-3dh-'], // 3834 N Lakewood: stone framed door, large grid windows
  [-951.2, -3565.3, '30c27200021-1224-4-3d0-'], // 3835 N Lakewood: dark flat porch roof, white wooden stairs, brown door
  [-950.4, -3573.2, '30c29210021-1224-4-3d0-'], // 3837 N Lakewood: stone porch with balcony, heavy stone stair walls
  [-995.2, -3574.2, '20027000121-080405-3d2-', { high: 8.801 }], // 3838 N Lakewood: terrace and set back floor behind parapet, wide stone arches, french windows below
  [-994.5, -3580.7, '204280050120082404-3dh-'], // 3840 N Lakewood: very large single panes, pale porch columns
  [-997.7, -3588.3, '20632108000-0--004-3d0-'], // 3842 N Lakewood: narrow front, small iron balconies
  [-952.2, -3588.1, '30c38200021-1204-4-3d0-'], // 3843 N Lakewood: glass blocks in basement, stone stairs
  [-955.2, -3602.4, '20035011330-050404-3d0-'], // 3849 N Lakewood: glass blocks in basement, wooden entrance door, lower wing right
  [-996.4, -3535.6, '60j2750051200214-4-3d0-', { high: 8.801 }], // 3824 N Lakewood Ave: plain smooth front, dark metal cornice, grey door
  [-2779.8, -2341.4, '20023002050-080004-3810'], // 3252 N Leavitt: small pale stone squares in gable
  [-2738.3, -2350.2, '10n22411650-0--0-4-3f0-'], // 3255 N Leavitt: very tall white framed window group in the middle
  [-2781.5, -2356.7, '20127010521-0--504-382-'], // 3258 N Leavitt: corner house, pale bands
  [-2729, -2357.9, '10j-1450650-1801-4-3f4-'], // 3259 N Leavitt: blue barred door, blue band over ground floor, former shop at corner
  [-2734.5, -2384.2, '20327000000-0--404-3f2-'], // 3301 N Leavitt: pale stone window frames, roof structure set back
  [-2779.8, -2414.5, '20922115550-250004-3f41'], // 3310 N Leavitt: smooth grey box over the entrance, rough grey wall, tall chimney left
  [-2781.6, -2452.6, '10n27412650-2848-4-3f40', { gable: [7, 10.1, 1] }], // 3322 N Leavitt: two overlapping gables, small porch gable, stone base
  [-2733.1, -2476.8, '10v29412650-224c-4-3f40'], // 3331 N Leavitt: overlapping gables, small porch gable, pale stone base, brown door
  [-2734.5, -2506.6, '10p28412650-0240-4-3f00'], // 3341 N Leavitt: small gable over porch steps, white porch, metal chimney
  [-2777.9, -2619.1, '10o12411650-0--0-4-3f00', { gable: [4, 6.1, 2] }], // 3410 N Leavitt: low plain building, blue grey gable
  [-2741.6, -2662.6, '20027002000-024004-3f1-'], // 3425 N Leavitt: dark flat porch on brick piers
  [-2786.9, -2670.1, '10j29502550-0214-4-3fh0', { gable: [7.4, 9.8, 180] }], // 3426 N Leavitt: black door, dark brick base, tall black windows
  [-2739.3, -2693.6, '10p28412650-0244-4-3f00'], // 3435 N Leavitt: brown wooden door, white porch and stairs
  [-2741.5, -2708.3, '20429000121-020504-3f2-'], // 3441 N Leavitt: brown wooden door in stone frame, balustrade on top, toothed brick band
  [-2742, -2716, '10l18711650-0220-4-3f02'], // 3443 N Leavitt: white ground floor under yellow gable, dark red stairs and base
  [-2743.6, -2738, '20025012300-220404-3fh-'], // 3451 N Leavitt: door halfway below upper window, right half projects and is taller
  [-2744.5, -2746.8, '20028411350-022004-3f00'], // 3453 N Leavitt: dark metal porch roof, black door
  [-2744.5, -2754.6, '10w1c413650-1254-4-3f01'], // 3455 N Leavitt: red brown wooden decks and stairs across the front, blue green boards
  [-2793.4, -2788.3, '20025010300-050404-3f0-'], // 3500 N Leavitt: very wide low apartment block, three chimneys
  [-2745.6, -2789.4, '20121010000-020104-3f2-'], // 3501 N Leavitt: white door, air conditioner, stone band between floors
  [-2787.8, -2806.8, '201280000120182404-3f0-'], // 3506 N Leavitt: black cornice with white garlands, black porch
  [-2745.1, -2812.8, '10n19412650-02-4-4-3f02'], // 3509 N Leavitt: dark red shingles in gable, glass blocks below, stairs at left side
  [-2790.1, -2817.3, '20128000040-182c04-3f0-'], // 3510 N Leavitt: white porch and stairs, stone keystones over windows, stone base
  [-2744.2, -2822.4, '20012013050-0--004-3f01'], // 3511 N Leavitt: wide low bungalow gable, chimney, small tiled roof over front window
  [-2790, -2826.6, '2042a000021-182c04-3f0-'], // 3512 N Leavitt: dark porch, stone base
  [-2789.5, -2835.4, '20128000050-020404-3f01', { gable: [7.4, 10, 1] }], // 3514 N Leavitt: gable beside grey side roof, chimney right, stone window frames
  [-2745.4, -2834.2, '10q29412650-222c-4-3fc0', { gable: [7.4, 11.4, 3] }], // 3515 N Leavitt: pale stone ground floor, dark metal porch roof, chimney right
  [-2789.9, -2844.5, '30d29000030-1824-4-3f0-'], // 3518 N Leavitt: stone porch with balcony, balusters beside stairs
  [-2745.9, -2852.8, '202270000120122404-3f0-'], // 3521 N Leavitt: dark wooden porch on pale stone wall
  [-2789.9, -2854.4, '20135012030-220414-3fh-'], // 3522 N Leavitt: projecting middle with battlements, diamond stone ornaments
  [-2744.9, -2861.7, '202290000120122404-3f0-'], // 3525 N Leavitt: black cornice, black metal porch roof, black door
  [-2733.8, -2423.8, '20928000050-281404-3f0-', { hip: [7.7, 10, 2] }], // 3313 N Leavitt St: dark mottled brick, slate roof
  [-2740.1, -2723.4, '60j27502550-022c-4-3f10', { gable: [7.4, 9.5, 1] }], // 3445 N Leavitt St: black strips dividing white panels, pale stone base
  [-2789.7, -2796.6, '10j28400550-0814-4-3f20', { gable: [7.4, 10.1, 1] }], // 3504 N Leavitt St 1: black door, black flat hood, very wide lower window
  [-2980.8, -2344.5, '200274115---086004-380-'], // 3254 N Oakley: white awning over the door
  [-2938.8, -2389.2, '10p22412650-0210-4-3812'], // 3303 N Oakley: small bracketed roof over the door
  [-2945.5, -2628.4, '10j-3400650-0210-c-3f2-'], // 3415 N Oakley: two wooden doors under small hipped hood, shed dormer
  [-2986.6, -2635, '20725111370-186414-3fh-'], // 3416 N Oakley: octagonal front like a turret, shield in parapet, iron fence
  [-2943.8, -2636.9, '20027420350-022404-3f02'], // 3417 N Oakley: arched wooden door, gabled porch on stone piers, stone steps
  [-2985.6, -2644.5, '20117412050-053004-3f0-', { hip: [4.6, 7.8, 1] }], // 3420 N Oakley: white door, hipped dormer, wide porch on brick piers
  [-2992, -2650.7, '60m28202550-0806-4-3f10'], // 3422 N Oakley: french balconies of iron, light quoins, iron fence
  [-2943.6, -2651.7, '10k25410650-0234-4-3f21'], // 3423 N Oakley: tan brick ground floor, arched gable window, red wooden door
  [-2991.6, -2658.1, '20625001050-020404-3f00'], // 3424 N Oakley: red door, iron balcony, blossoming tree, iron fence
  [-2985.1, -2666.3, '10r19411650-0824-4-3f02', { gable: [5.2, 8.8, 2] }], // 3426 N Oakley: white gable top, white wooden stairs and small pediment porch
  [-2987.5, -2673.6, '20129000221-080505-3f2-', { high: 9.101 }], // 3430 N Oakley: round-headed upper windows, stone band between floors
  [-2946.4, -2673.2, '10p2d110650-0224-4-3f01'], // 3431 N Oakley: red door, octagonal window, high new yellow wood stairs
  [-2945.9, -2682.7, '10s1a415650-0204-4-3f01'], // 3433 N Oakley: white door, pointed gable window, white picket fence
  [-2985.6, -2689, '10v26410450-1844-c-3f41'], // 3434 N Oakley: green doors, dark porch roof across the front
  [-2987.9, -2696.7, '10y1c412650-1804-c-3f03', { gable: [5.9, 9.5, 2] }], // 3436 N Oakley: white doors, cream bay, long wooden side stairs with lattice
  [-2990.9, -2704.1, '30e-1412550-0260-4-3f0-', { hip: [2.9, 5.3, 1] }], // 3438 N Oakley: low bungalow, one very wide window, entrance at the side
  [-2943.3, -2697.9, '2061a411350-120404-3f01', { gable: [5.5, 9.2, 1] }], // 3439 N Oakley: red door, green copper roof on wide white bay
  [-2946, -2705.5, '10o2a410650-1224-4-3f02'], // 3441 N Oakley: brown door, dark red shingles over porch, brick base
  [-2991.2, -2712, '10k-84--650-0544-4-3f0-'], // 3442 N Oakley: two gables one behind the other, white porch rails
  [-2986.5, -2719.7, '10m19411650-1824-4-3f02'], // 3444 N Oakley: round vent in gable, white wooden porch and stairs
  [-2941.9, -2728.7, '201-1010230-0-0004-3f0-'], // 3447 N Oakley: stone arches over middle windows, stone frame round left door
  [-2987.8, -2734.9, '10v27310650-1210-c-3f02', { gable: [7.1, 10.3, 1] }], // 3448 N Oakley: dark enclosed entrance with small gable, large evergreen
  [-2945.6, -2735.9, '10y29412650-0244-4-3f00'], // 3451 N Oakley: white porch with small gable over the stairs, iron fence
  [-2987.8, -2743.6, '10q2a402650-2244-4-3f40'], // 3452 N Oakley: black door, two gables, porch on tapered posts
  [-2988, -2748.3, '20126410650-182404-3f0-'], // 3454 N Oakley: pale stone facing round the porch, brown shingle roof
  [-2944.3, -2751, '10q29412650-0244-4-3f10'], // 3455 N Oakley: white porch with small gable over stairs, pale base
  [-2991, -2758.1, '10q29415650-222c-4-3f0-'], // 3456 N Oakley: small gables over door and bay, pale stone base, iron fence
  [-2942.7, -2794.7, '20028042330-022404-3fh-'], // 3505 N Oakley: projecting right half with battlements, white stair rails
  [-2944.3, -2804.7, '20128010000-12340c-3f0-'], // 3507 N Oakley: flat white porch roof, dark stairs
  [-2944.5, -2814, '200297103---12342c-3f0-'], // 3511 N Oakley: white triangular porch roof, two wooden doors, sunk brick panels
  [-2990.2, -2821, '20125312370-081404-3fh-'], // 3512 N Oakley: projecting left half with raised parapet, small white hood
  [-2945.8, -2823.3, '2092a1--0120022404-3f0-'], // 3515 N Oakley: brown door, pale painted brick, dark window frames
  [-2990.9, -2832.9, '30e2800101200204-4-3fh-'], // 3516 N Oakley: dark grey panels between pale stone, broad modern front
  [-2944.8, -2832.2, '201283103---12340c-3f0-'], // 3517 N Oakley: brick crosses in the parapet, grey stairs, flat porch roof
  [-2991.6, -2840.6, '20029000000-18340c-3f0-'], // 3518 N Oakley: balcony with iron rail over the porch, pale stair walls
  [-2946.5, -2840, '200220000---122004-3f0-'], // 3519 N Oakley: under repair, raw wood porch, building fence
  [-2990.8, -2850.8, '20122312330-020004-3fh-'], // 3520 N Oakley: projecting right half with raised parapet, hedge in front
  [-2945.4, -2859.8, '201270100---12340c-3f0-'], // 3525 N Oakley: white triangular porch roof, dark stairs, glass blocks below
  [-2991.6, -2868.3, '20125311370-181404-3f0-'], // 3528 N Oakley: battlements over the bay
  [-2945.8, -2868.8, '200294105---12300c-3f0-'], // 3529 N Oakley: brown doors, white pediment with red ornament on the porch
  [-2991, -2875.8, '20128010000-18350c-3f0-'], // 3530 N Oakley: white balcony door over the porch, stone bands
  [-2991, -2885.1, '20129010000-18640c-3f0-'], // 3534 N Oakley: green awning over the doors, light iron stair rails
  [-2946, -2887, '201280100---123404-3f0-'], // 3535 N Oakley: lattice under the porch, glass blocks in the basement
  [-2991, -2894, '20128010000-18640c-3f0-'], // 3536 N Oakley: black metal awning, big round bush before the bay
  [-2947.2, -2896.3, '200290100---12240c-3f0-'], // 3537 N Oakley: curved arch roof over the porch
  [-2991.4, -2903.2, '20129010000-18340c-3f0-'], // 3540 N Oakley: white triangular porch roof on brick piers
  [-2992.9, -2913.4, '20128010000-18340c-3f0-'], // 3542 N Oakley: porch with low dark hipped roof
  [-2946.5, -2914.6, '200280005---123404-3f0-'], // 3543 N Oakley: wide concrete stairs, brick porch
  [-2986.8, -2942.9, '20631102330-12-004-3f0-', { round: true }], // 3546-3548 N Oakley: large corner apartment house with battlements
  [-2985.9, -3004.2, '2072501131200--404-3f0-'], // 3600-3610 N Oakley: long corner apartment house
  [-2958.4, -2999.2, '20137312370-0--404-3f0-'], // 3605-3607 N Oakley: corner house, projecting left half with raised parapet
  [-2995.8, -3033.1, '20028010300-18240c-3f0-'], // 3614 N Oakley: two wooden doors with transoms, flat white porch roof
  [-2950.6, -3033.8, '200270400---12340c-3f0-'], // 3615 N Oakley: orange wooden doors, white triangular porch roof, toothed brick cornice
  [-2994.6, -3042.4, '20127300021-18300c-3f0-'], // 3618 N Oakley: brown wooden double door
  [-2949.5, -3043.1, '20029000000-123404-3f0-'], // 3619 N Oakley: black stairs, dentil brick cornice, white triangular porch roof
  [-2994.8, -3051.2, '20129000000-18240c-3f0-'], // 3620 N Oakley: green porch roof, dark green wooden stairs
  [-2482, -2388.7, '201254120120050404-3f0-'], // 3300 N Seeley: red door, wide apartment house with stone door frame
  [-2476.8, -2396.8, '10j26400550-0820-4-3f20'], // 3302 N Seeley: black windows
  [-2435.1, -2404.1, '20027000000-123404-3fg-'], // 3307 N Seeley: flat porch roof on brick piers
  [-2484.8, -2801.6, '10o18411650-0840-4-3f0-'], // 3502 N Seeley: front dormer gable over the porch, white railings
  [-2443.1, -2802.2, '10j224126---0--0-4-3f0-'], // 3503 N Seeley: low hipped strip of roof between the floors
  [-1177.3, -2485.5, '20932010570-0--004-3d2-'], // 3324 N Southport: tall narrow stair windows, roof house on top, corner house
  [-1186, -2678.9, '504--3---00-0--002k370-'], // 3420-3424 N Southport: low shops between two higher buildings
  [-1188.2, -2759.2, '501--3---30-05-002-3d0-'], // 3448 N Southport: red dome awning over a garage door, rough stone beside it
  [-1177.3, -2817.2, '5003-712350-0--00213d0-'], // 3500-3502 N Southport: long black awning, small pointed gable with round medallion
  [-1190.2, -2879.4, '506--1---70-05-102-3d0-'], // 3518 N Southport: long low front, dark blue band, garage entrance at left
  [-1139.6, -2923.2, '20731101570-0--004-3d0-', { round: true }], // 3533-3537 N Southport: two floors over open parking behind a dark fence
  [-1135.4, -2939.3, '5044-000221-05-802-3d8-'], // 3539 N Southport: recessed balconies both sides, tall stair tower, limestone ground floor, red awning
  [-1135.5, -2954.6, '5044-000221-05-802-3d8-'], // 3541-3543 N Southport: recessed balconies both sides, tall stair tower, limestone ground floor, black awnings
  [-1139.1, -2966.7, '5063-011340-02-80283d9-'], // 3549 N Southport: stone ground floor, brick pilasters with stone brackets, curved parapet
  [-1139.2, -2975.7, '50a3-405612008-00213d1-'], // 3553 N Southport: white top floor, glass garage doors above, wooden terrace
  [-1131.9, -2989.1, '5063-000112015-10213d4-', { round: true }], // 3555-3557 N Southport: round corner at left, stone bands, dark cornice
  [-1136.5, -3228.3, '200350300120122504-3e0-', { round: true }], // 3701 N Southport: checkered brick parapet, pale stone bands, corner house
  [-1187.9, -3236.9, '20125408021-080604-3e0-', { high: 8.401 }], // 3706 N Southport: smooth white stone centre, quoins, small iron balcony
  [-1144.8, -3242.2, '20035012030-150404-3e0-'], // 3707 N Southport: stone door arch, battlements, large apartment house
  [-1139.8, -3253.7, '20035012030-150404-3e0-', { high: 13.2 }], // 3709-3711 N Southport: stone door arch, battlements, large apartment house
  [-1138.7, -3337.6, '200-30010120020404-3e0-'], // 3737 N Southport: long low apartment house, stone door frame
  [-1193.3, -3336.3, '10k27410650-0225-4-3e01'], // 3738 N Southport: round-topped gable window, low roof band over ground floor
  [-1148.7, -3380.1, '20035042350-020404-3e0-'], // 3751 N Southport: stone door frame, stair windows above, pointed parapet
  [-1148.4, -3386.7, '200-3042330-050404-3e0-'], // 3753 N Southport: stone frame round stair windows, wide wooden door
  [-1149.1, -3394.6, '20035042350-080404-3e0-'], // 3755 N Southport: long apartment house, stone frame round stair windows
  [-1140.1, -3402.9, '200-37423---0--404-3e0-'], // 3759 N Southport: part of a long apartment house, barred basement windows
  [-1145.7, -3468.3, '20035012040-051c04-3f0-', { high: 12.6 }], // 3813-3815 N Southport: two round parapet tops of pale stone, stone base, iron fence
  [-1149.6, -3483.3, '5073-410012015-00253e4-', { high: 13.6 }], // 3819-3821 N Southport: ornate dark metal bay like a turret, white shop front
  [-1150.3, -3494.5, '5003-011040-08-002-3f1-'], // 3823 N Southport: green awning, curved top of the parapet
  [-1148.7, -3509.9, '5004-0180---08-802-3e8-', { high: 13.4, sells: 'jeweler' }], // 3829 N Southport: deep balconies between brick piers, grey stone ground floor
  [-1143.6, -3519.2, '500--0180---05-802-3e8-'], // 3831 N Southport: deep balconies between brick piers, grey stone ground floor
  [-1145.3, -3533.2, '20037012050-082c04-3f10', { high: 13.4 }], // 3835 N Southport: white pediment porch, french balcony, pale stone base
  [-1149.1, -3579.4, '5073-002312008-002-3e0-'], // 3851 N Southport: green tile roof edge, painted mural of a theatre
  [-1152.5, -3697.8, '5072-1023---08-00223e1-'], // 3925 N Southport: white terrace frame before the ground floor
  [-1206.7, -3714.6, '500--008000-0--80263e8-', { high: 12.8 }], // 3930 N Southport: corner house, tan stone ground floor, small iron balconies
  [-1206.3, -3741.6, '200350120120080404-3e1-', { high: 13.4 }], // 3938 N Southport: school, tall arched window over the entrance
  [-1198.4, -3751, '200350100120020404-3e0-'], // 3940 N Southport: school, arched window over the entrance, iron fence
  [-1182.6, -2519.5, '50a4-505500-0--002-3d0-', { sells: 'bakery', round: true }], // 3334 N Southport Ave: large glass fronts, corner balconies, narrow stair window strip
  [-1080.1, -3025.1, '10y25310650-0824-4-3d2-'], // 3600 N Wayne: white door, dark dormer on the roof
  [-1080.1, -3034.7, '10t22410650-0824-4-3d01'], // 3604 N Wayne: white door, flared gable eaves, blue porch, new wood stairs
  [-1080.4, -3044.3, '10p-2450650-0824-4-3d0-'], // 3606 N Wayne: white door, flared gable eaves, white porch and lattice
  [-1049.5, -3048.2, '10k35450650-1804-4-3d0-'], // 3607 N Wayne: long wall with small gable over a hanging bay
  [-1080.5, -3053.9, '10m26410650-0824-4-3d0-'], // 3610 N Wayne: green door, small dormer, white porch rails
  [-1085.2, -3068.6, '201-8001050-020004-3d0-', { high: 12.4 }], // 3616 N Wayne: large dark wooden doors like a fire station
  [-1088.3, -3078.2, '20125001050-0--c04-3d00'], // 3618 N Wayne: small gable over projecting part, grey stone base
  [-1040.6, -3078.4, '206-2511500-020004-3d1-'], // 3619 N Wayne: red door, right half dark grey stucco, red board fence
  [-1088.6, -3085.2, '20125011050-0--c04-3d00'], // 3620 N Wayne: small gable over projecting part, grey stone base
  [-1041.6, -3089.8, '20028002021-020404-3d0-'], // 3623 N Wayne: much pale stone, arched doorway, openings in the parapet
  [-1084.3, -3095.3, '10j-1412650-0810-4-3d1-'], // 3624 N Wayne: white door, gabled dormer with arched window
  [-1042.1, -3097.6, '10z17410650-0224-4-3d01'], // 3625 N Wayne: small gabled porch, bright red boards
  [-1042.2, -3104.7, '10p29410650-1204-c-3d01'], // 3627 N Wayne: blue doors, black balcony above, blue base, large pine
  [-1085.5, -3106.2, '10n29412650-0820-4-3d12'], // 3628 N Wayne: pointed windows in the gable, brown wooden porch
  [-1041.2, -3112.2, '10j33410650-0220-c-3d22'], // 3629 N Wayne: brick ground floor, tall narrow house, two glass doors
  [-1083.4, -3114.4, '10j2e410650-1804-c-3d01'], // 3630 N Wayne: red brick base, brown wooden deck and side stairs
  [-1087.9, -3126, '10k29410650-0844-4-3d20'], // 3634 N Wayne: toothed gable boards, white porch over lattice, black door
  [-1090.1, -3133.6, '20127000221-080404-3d2-'], // 3636 N Wayne: openings in the parapet, round-headed windows with keystones
  [-1040.7, -3131.8, '200290000120080c05-3d8-', { high: 9.101 }], // 3637 N Wayne: pale stone ground floor, brick gate posts
  [-1090.7, -3141.1, '20537000000-080404-3d0-'], // 3638 N Wayne: tiny windows on the top floor, iron fence
  [-1087.9, -3149.4, '10j2941061201824-4-3d0-'], // 3642 N Wayne: red door, black cornice, white wooden stairs
  [-1040.3, -3150.9, '60z27705500-0200-5-3d0-', { high: 8.801 }], // 3643 N Wayne: modern, whole upper floor of glass, rust red frame
  [-1039.8, -3157.3, '20837412300-022005-3d0-', { high: 12.8 }], // 3645 N Wayne: white porch with small gable, narrow front
  [-1087.9, -3163.7, '20126000021-080405-3d2-', { high: 8.601 }], // 3646 N Wayne: tall windows to the floor, iron fence
  [-1045.1, -3165.8, '10j35410550-1220-4-3d01'], // 3647 N Wayne: all white tall house, flat porch roof
  [-1087.7, -3172, '10u28410650-1825-4-3d03'], // 3648 N Wayne: white bay with blue striped panels, white porch
  [-1085.8, -3179.9, '10p29410650-1825-c-3d02'], // 3652 N Wayne: ornate carved pediment on porch, dark roof band
  [-1092.4, -3190.7, '10n-3415650-0240-4-3d0-'], // 3654 N Wayne: round-topped gable window, white door, slender porch posts
  [-1107.6, -3233.4, '40135012350-080404-3d0-', { round: true }], // 3704-3706 N Wayne: wide apartment house, small pointed parapet over the door
  [-1043.5, -3239.8, '200380100---123404-3d0-'], // 3705 N Wayne: balcony over the stone-stepped porch
  [-1089.1, -3249.8, '30d3850001201824-4-3d0-'], // 3708 N Wayne: dark cornice, dark porch, iron fence
  [-1044.2, -3250.3, '20036048021-080804-3d8-'], // 3709 N Wayne: narrow side windows, iron balconies, stone ground floor
  [-1090.2, -3259.3, '20029700000-182404-3d0-'], // 3710 N Wayne: white porch column, iron fence
  [-1044.3, -3259.3, '30d29010021-1264-4-3d0-'], // 3711 N Wayne: small dark round awning over door
  [-1090.1, -3266.6, '20629100500-080404-3d0-', { high: 9.101 }], // 3714 N Wayne: modern plain front of long pale bricks, dark roof storey behind
  [-1043.9, -3268.3, '20027011021-024004-3d1-'], // 3715 N Wayne: brown wooden door, stone corner blocks, white columns on brick piers
  [-1088.6, -3276.7, '205250110120124014-3d4-'], // 3716 N Wayne: yellow diamond tiles under the cornice, white columned porch, big sycamore
  [-1042.7, -3276.8, '30d2a010030-1224-4-3d0-'], // 3717 N Wayne: carved stone porch, small turrets on the parapet
  [-1091.5, -3284.9, '20037010000-182c04-3d0-'], // 3720 N Wayne: white porch, pale stone base and steps
  [-1044.8, -3286.2, '20027010050-020c04-3fa1', { gable: [8.4, 12.4, 3] }], // 3721 N Wayne: steep stone-edged gable at right, stone ground floor, iron fence
  [-1042.6, -3297, '30d28030021-1230-4-3d0-'], // 3723 N Wayne: stone balustrade on the wide porch
  [-1089.3, -3304.1, '205254114120054004-3d0-'], // 3726 N Wayne: white balcony over a white porch with paired columns, dark window hoods
  [-1043.6, -3305, '30d3a01001201214-4-3d0-'], // 3727 N Wayne: brown wooden double door, rough stone edges on bay
  [-1091.3, -3313.1, '30d29500021-1824-4-3d0-'], // 3728 N Wayne: dark porch roof, slanting wooden fence
  [-1044.4, -3314.3, '20039050021-123404-3f0-'], // 3729 N Wayne: large brick porch with stone beam, wooden double door
  [-1092.3, -3320.7, '30d39010070-1834-4-3f0-'], // 3732 N Wayne: rough stone, battlements, stone porch
  [-1045, -3321.9, '2072a000021-122804-3d0-'], // 3733 N Wayne: black porch, pale stone base and stairs
  [-1090.6, -3332.5, '30c29208062-0204-5-3fg-', { high: 10.501 }], // 3734 N Wayne: arched ground floor openings, stone balustrade before blue mansard
  [-1045.3, -3331.7, '30d39500021-1224-4-3d0-'], // 3735 N Wayne: black porch and black iron window grilles
  [-1092.2, -3339.5, '20327002050-080404-3d01', { gable: [7.4, 11, 4] }], // 3738 N Wayne: steep black gable over right half, curved dormer at left
  [-1044.8, -3341.5, '202283300120122404-3d0-'], // 3739 N Wayne: red door, dark red porch roof, red brown cornice
  [-1091.5, -3349.6, '20228002050-080404-3d01', { gable: [8.6, 12.5, 2] }], // 3740 N Wayne: steep black gable over right half, arched stone door
  [-1040.9, -3351.3, '20629030021-122404-3d0-'], // 3741 N Wayne: white porch with gable and columns, wooden double door
  [-1092.6, -3360.1, '209270104120080404-3d2-'], // 3744 N Wayne: ornate pale stone frames, curved hood over door, bluish brick
  [-1045.7, -3361.3, '30c2920151200204-5-3d0-', { high: 9.101 }], // 3745 N Wayne: grey door, tall french windows on first floor
  [-1092.9, -3367.7, '20735001030-180404-3fh-'], // 3746 N Wayne: red door, green tile roof edge at right, octagonal bay
  [-1045.6, -3369.7, '30d2800001201224-4-3d0-'], // 3747 N Wayne: white wooden porch, wooden door
  [-1046, -3378, '202280300120183004-3d0-'], // 3749 N Wayne: brick porch with balustrade on top
  [-1094.1, -3377.8, '20127002021-080c05-3d9-', { high: 8.801 }], // 3750 N Wayne: stone balustrade in the parapet, pale stone ground floor
  [-1093.2, -3387, '30d2800001201834-4-3d0-'], // 3752 N Wayne: orange wooden door, balcony over stone porch
  [-1045.7, -3388.9, '20128000021-123404-3d0-'], // 3755 N Wayne: heavy brick porch with balustrade
  [-1091.6, -3397.4, '30d27500070-1824-4-3d0-'], // 3756 N Wayne: dark triangular porch roof on stone columns
  [-1045.8, -3396.9, '60j27305500-0204-5-3d0-', { high: 8.801 }], // 3757 N Wayne: deep white frame around two storeys of glass, balcony, wooden side
  [-1091.8, -3404.6, '30d29500021-1824-4-3d0-'], // 3758 N Wayne: flat dark porch roof, wide stone stairs
  [-1026.4, -3415.7, '40037052321-1--404-3d0-', { kind: 'courtyard' }], // 3759-3765 N Wayne: shallow metal bay in the middle
  [-1095.5, -3410.4, '20137310000-180404-3d0-'], // 3760 N Wayne: brick balcony over the entrance, stone stair posts
  [-1094.7, -3422.8, '205350100120150404-3d0-', { round: true }], // 3762-3766 N Wayne: arched stone doorway, heavy pale cornice, apartment house
  [-1053, -3463.5, '10j13402650-0540-4-3d03', { gable: [5, 9, 91] }], // 3805 N Wayne: low corner cottage, dark porch roof, picket fence
  [-1094.7, -3476.6, '30c26200521-0204-5-3d0-', { high: 8.601 }], // 3806 N Wayne: smooth pale front, black grid windows, stone fence posts
  [-1047.2, -3477.2, '203-3005021-250404-3d0-'], // 3809 N Wayne: top floor set back, iron balconies, stair windows in the middle
  [-1094, -3488.6, '10y27505500-2800-5-3d0-', { high: 8.301 }], // 3810 N Wayne: modern, huge windows, warm wood, grey stone beside the door
  [-1048, -3489.2, '10j27330650-2224-4-3d41'], // 3811 N Wayne: red brick basement, wooden porch and stairs
  [-1096, -3499.6, '20135002000-250414-3d0-'], // 3812-3814 N Wayne: two towers with wide dark roofs, arched stone door, stone diamonds
  [-1046.4, -3496.9, '20337000221-020c05-3da-', { high: 12.701 }], // 3813 N Wayne: stone ground floor, top floor behind parapet, chimney right, iron fence
  [-1046.1, -3504.5, '206-2001021-020404-3f1-'], // 3817 N Wayne: curved roof on a set back top floor, dark door
  [-1095.8, -3511.9, '20122000021-0--105-3d2-', { high: 8.001 }], // 3818 N Wayne: two-storey tall window, balustrade in parapet, stone bands
  [-1047.3, -3519.5, '20327001021-0--405-3d0-', { high: 8.801 }], // 3821 N Wayne: stone balustrade on the roof edge
  [-1094.3, -3525.4, '10j28410650-1824-4-3d02'], // 3822 N Wayne: dark red wooden stairs and porch
  [-1046.6, -3528, '20327001062-08-405-3d0-', { high: 10.201 }], // 3823 N Wayne: slate roof, arched windows below, flower boxes
  [-1097.3, -3534.1, '20026001021-080404-3dh-', { high: 8.601 }], // 3826 N Wayne: arched stone doorway, tall windows with iron rails
  [-1046.8, -3534.6, '20435008050-0--404-3d00', { gable: [9.8, 11.4, 2] }], // 3827 N Wayne: round window in the gable, iron balconies
  [-1049, -3541.7, '10n29410650-1844-4-3d4-', { hip: [7.4, 8.9, 176] }], // 3829 N Wayne: red door, white wooden porch and stairs
  [-1100, -3547.1, '30c29202162-020424-3d0-', { high: 10.501 }], // 3830 N Wayne: stone balustrades and balconies, curved dormers, sunken garage
  [-1047.9, -3550.3, '20025000221-080404-3dg-', { high: 8.401 }], // 3831 N Wayne: two very tall arched windows, balustrade, dark roof storey behind
  [-1097.5, -3555.9, '200-20100---1--004-3f0-'], // 3832 N Wayne: narrow tall brick tower, iron rails at the ground floor
  [-1052.5, -3557.8, '204290102120120404-3d0-'], // 3833 N Wayne: round stone arch over door, arched bay windows, dark cornice
  [-1098.1, -3564.1, '20628002050-020604-3d11'], // 3834 N Wayne: large grid windows, quoins, iron fence
  [-1051.8, -3564, '2002a0120120020504-3dh-'], // 3835 N Wayne: dark door, black cornice, stone bands, grey stairs
  [-1097.4, -3571.6, '10j12411650-0--0-4-3d01', { gable: [4.7, 8.2, 2] }], // 3838 N Wayne: flower boxes under the windows, small roofed bay below
  [-1050.4, -3572.8, '10j2c410650-1204-c-3d01', { gable: [9.5, 13.1, 180] }], // 3839 N Wayne: two dark doors, shingles in the gable
  [-1093.9, -3581.1, '10k28410650-1820-4-3d0-'], // 3840 N Wayne: pointed turret roof over the bay, white porch and stairs
  [-1048.4, -3580.2, '10n29412650-0240-4-3d00'], // 3841 N Wayne: white porch with small gable, lattice below
  [-1053.2, -3588.2, '10v1d410650-1224-4-3d03'], // 3843 N Wayne: glazed white entry porch with gable, wide stairs
  [-1089.5, -3156.3, '20428000050-080404-3d2-', { hip: [7.9, 9.7, 0] }], // 3644 N Wayne Ave: yellow brown door, slate roof
  [-1041.5, -3174.6, '20227000070-080504-3d2-'], // 3649 N Wayne Ave: broad pale stone bands, iron rail in parapet
  [-3135.4, -2720.5, '509--1-3500-02-002-1r0-'], // 3445 N Western: white garage door with blue frame, glass blocks
  [-3142.6, -2748, '504--405500-02-002-1r0-'], // 3455 N Western: wide shop window under large sign boards
  [-3144.9, -2811.7, '20026000021-123404-1r0-'], // 3511 N Western: brick porch with gable
  [-3144.8, -2821.1, '200280100---12640c-1n0-'], // 3513 N Western: two white doors, black awning, glass blocks
  [-3145.8, -2848.3, '20028010021-123404-1n0-'], // 3521 N Western: porch wider than the front to the left
  [-3130.1, -2886.5, '60j-----51200--1-2-1r0-', { sells: 'grocer' }], // 3523-3545 N Western: white metal roof band
  [-3142.2, -3036.3, '502--6---00-08-102j1r0-'], // 3615-3629 N Western: green door, green metal band on top, glass corner at left
  [-2170.1, -2505.7, '20137010----0-5404-3g2-'], // 3338-3340 N Wolcott: corner house, open porches in the front
  [-2144.4, -2554.7, '60m3-4--5---12-0-2-3g4-'], // 3351 N Wolcott: corner house, white bay with balconies over the corner
  [-2147.7, -2724.2, '200250110120020404-3g0-'], // 3445 N Wolcott: stone frame round the door
  [-2177.9, -2818.3, '40435012340-050404-3f0-', { round: true }], // 3504-3510 N Wolcott: wide flats, stone door frame, stair windows in the middle
  [-2147.3, -2812.4, '40435012040-051404-3f0-', { round: true }], // 3505-3511 N Wolcott: stair windows in the middle, ivy at the right
  [-2184.7, -2841.6, '30d2901001201824-4-3g0-'], // 3514 N Wolcott: pointed turret roof on the bay
  [-2185, -2860.7, '30d29010070-1824-4-3g0-'], // 3520 N Wolcott: raised blocks on the parapet, stairs between plants
  [-1325.2, -2571.8, '20b37502500-281404-380-'], // 1453 Roscoe 2: dark metal bay, flat black canopy, iron fence, twin house at right
  [-925.5, -3040.4, '500--002040-05-80a-3d8-', { sells: 'gallery', round: true }], // 1248-1252 W Addison: two arched doors in a stone ground floor, stone gable line
  [-921.2, -2985.4, '30d29000062-1220-4-3d0-', { high: 10.501 }], // 1249 W Addison: slate roof with two pointed dormers, balcony over the porch
  [-930.1, -2985.5, '30d36500062-1220-4-3d0-'], // 1253 W Addison: dark roof storey with three pointed dormers, balcony on the porch
  [-938.9, -2985.7, '30d36500062-1220-4-3d0-'], // 1255 W Addison: dark roof storey with three pointed dormers, balcony on the porch
  [-947.4, -2984.3, '30d38501062-1220-4-3d0-'], // 1257 W Addison: dark roof storey, glass railings, stone balustrade
  [-975, -2980.6, '206350-00120150404-3d0-'], // 1301 W Addison: long front with two bays, porches at the side
  [-986.1, -3033.6, '20127000030-020404-3fg-'], // 1302 W Addison: door in a set back part at left
  [-985.8, -2983, '20132010030-182004-3f0-'], // 1305 W Addison: pale stone balcony on the porch, hedge and iron fence
  [-993.4, -3034.1, '201-7005570-025504-3f0-'], // 1306 W Addison: deep balconies on brick piers, pale stone bands, roof terrace with railing
  [-1020.2, -2977.9, '40435011050-050404-3f0-', { kind: 'courtyard' }], // 1307-1317 W Addison: red door, pale stone door frame, small gable in the parapet
  [-1001.1, -3034.1, '20127005570-085504-3f1-', { high: 8.801 }], // 1308 W Addison: deep balconies on brick piers, pale stone bands, roof terrace
  [-1008.9, -3038, '201283000620120404-3f0-'], // 1310 W Addison: large round arched window on the first floor
  [-1016.2, -3031, '20027011030-020404-3dh-'], // 1312 W Addison: stone cap over the door
  [-1024.3, -3032.9, '20026002070-055404-3d0-', { high: 8.601 }], // 1316 W Addison: deep balconies on both sides, roof terrace
  [-1031.9, -3037.3, '20026002070-055404-3d0-'], // 1318 W Addison: deep balconies on both sides, roof terrace
  [-1059.9, -2977, '40135012350-051404-3d0-', { kind: 'courtyard' }], // 1319-1329 W Addison: pale stone gable in the parapet, stone door frame
  [-1040.9, -3031.7, '10j36410650-1804-4-3fg0'], // 1322 W Addison: round vent in the gable
  [-1048.8, -3032.5, '20729750150-020404-3d2-'], // 1324 W Addison: red brick arch over the door, slate roof with gable
  [-1100.1, -2976.3, '40041012330-050804-3d8-', { kind: 'courtyard' }], // 1331-1341 W Addison: pale stone round the ground floor and door
  [-1091.8, -3036.4, '20036010050-180404-3d02', { gable: [11.8, 14.8, 90] }], // 1338 W Addison: tall and narrow, stone edge on the gable
  [-1100.6, -3032.1, '10t17411650-1220-4-3d02'], // 1340 W Addison: white door, grey wooden stairs, shingled porch roof across the front
  [-1106.3, -3032.3, '200270100120122004-3d0-'], // 1342 W Addison: small window beside a dark door, grey porch roof
  [-1122.2, -3033, '20231705300-080004-3d1-'], // 1348 W Addison: wide brick arches with balconies behind, terrace on top, iron fence
  [-1223.4, -2986.4, '20025042321-050404-3d0-', { high: 8.401 }], // 1415-1417 W Addison: arched stone door frame, mural on the left
  [-1293.1, -3026.4, '20038002040-120404-3f0-'], // 1436-1438 W Addison: closed brick sun porches at left with tiled edge
  [-1321.6, -2972.6, '201-2018050-0-5004-3d0-'], // 1449 W Addison: iron balconies, projecting blocks with small gables
  [-1332.4, -2971, '201-2018050-055004-3d0-'], // 1453 W Addison: iron balconies, projecting blocks with small gables, arched door
  [-1391.9, -3029.5, '30c3520001201804-4-3dg-'], // 1506 W Addison: nearly white front, brown brick side wall at the corner
  [-1410, -3027.6, '200-30510---12-c05-3d0-', { high: 7.701 }], // 1510 W Addison: stone base
  [-1421.5, -3030.7, '200-2002040-0--004-3d0-'], // 1514-1516 W Addison: two wings around a narrow court, stone ornament on top
  [-2445.4, -2957.3, '205220120---18-004-1n0-'], // 2021 W Addison: brick panel with stone corners under the windows
  [-2503.6, -2958.4, '10v23240650-0250-4-1n20'], // 2041 W Addison: ornate wooden porch, carved brackets, orange posts, balcony above
  [-2538.9, -2957.6, '5002-040012015-402-3f0-'], // 2053 W Addison: dark green shop front built before the right half
  [-2921.5, -3004.5, '201220100---182004-1j0-'], // 2244 W Addison: low pediment on the porch roof
  [-2930.8, -3004.1, '200280100---182004-1j0-'], // 2248 W Addison: porch with dark flat roof, stone stairs with iron rail
  [-2939.6, -3003.5, '200290100120183404-3f0-'], // 2250 W Addison: brick porch with grey hipped roof, glass blocks
  [-2949, -3003.2, '200270100120182404-3f0-'], // 2254 W Addison
  [-3003.7, -3003.8, '200280100---122404-1j0-'], // 2306 W Addison: white door, iron fence
  [-3002.5, -2948.9, '207-21025---1--004-1n0-'], // 2307 W Addison: shrubs before the ground floor
  [-3011.8, -2948.2, '2002201201200--004-1n0-'], // 2309 W Addison
  [-3020.9, -2947.9, '20121012000-180004-1nh-'], // 2313 W Addison: low iron fence
  [-3030.9, -2997.6, '201220123---0--004-1n0-'], // 2314 W Addison
  [-3030, -2943.3, '2012201201200--004-1n0-'], // 2317 W Addison
  [-3048.2, -2946.7, '20022012050-0--004-1n0-'], // 2323 W Addison: hedge along the front
  [-917.3, -3604.2, '20035011040-083404-3f0-'], // 1239-1243 W Byron: long flats, brick door frame, stair windows
  [-927.8, -3595.2, '20035011030-0-0404-3f0-', { round: true }], // 1245-1255 W Byron: wings around a shallow court
  [-943.2, -3603.6, '20035011050-050404-3f0-'], // 1257-1259 W Byron: wooden door in stone frame, stair windows, glass blocks
  [-991.2, -3643.9, '2062c010021-18240c-3d0-'], // 1302 W Byron: two dark doors, black stairs, full garden flat
  [-999.6, -3639.8, '10j19412650-0244-4-3d01', { gable: [5.2, 8.9, 91] }], // 1304 W Byron: orange wooden door, white stairs
  [-1006.5, -3639.8, '20929005021-080404-3d0-'], // 1306 W Byron: flower boxes, brick chimney
  [-1003.5, -3599.7, '10p27410650-1824-4-3dg1', { gable: [7.4, 10.4, 90] }], // 1307 W Byron: porch gable with white ornament, side wing
  [-1014.4, -3639.3, '10v29410650-1224-4-3d01'], // 1308 W Byron: white bay, porch with small gable, shingles in the gable
  [-1016, -3599.3, '10p27410650-1824-4-3dg1', { gable: [7.4, 10.5, 93] }], // 1311 W Byron: dark green door, porch with gable, side wing
  [-1022.6, -3640, '10q-a410650-0244-4-3d0-'], // 1312 W Byron: white porch and stairs
  [-1029.9, -3640.2, '10k18761650-2204-4-3d01'], // 1314 W Byron: bright red window frames, stone stairs
  [-1037, -3635.3, '10k27410650-154014-3d41', { gable: [7, 10.5, 93] }], // 1316 W Byron: shingles in the big gable, small diamond window, white porch
  [-1033, -3599.4, '10x22610650-1820-4-3d0-'], // 1317 W Byron: corner turret with pointed roof, small dormer, green wood porch
  [-1044.5, -3637.1, '10m27410650-1240-4-3d40', { gable: [7, 10.1, 92] }], // 1318 W Byron: shingles in the big gable, white porch, lattice
  [-1052.8, -3636, '30d2a500021-1224-4-3d0-'], // 1322 W Byron: porch and stairs of wood
  [-1057.2, -3599.1, '10p-3410650-1220-4-3d0-'], // 1323 W Byron: corner turret with pointed roof, small dormer, white porch
  [-1060.2, -3642.5, '10o2c410650-2254-4-3d01'], // 1324 W Byron: balcony over the door, brick basement
  [-1068.1, -3637, '10m26412650-0240-4-3d00'], // 1326 W Byron: white porch with small gable
  [-1076, -3638.6, '10k27411650-2804-4-3f00'], // 1328 W Byron: white door
  [-1083.1, -3634.5, '10p18411550-0224-4-3f01'], // 1332 W Byron: white shutters in the gable, white door, iron porch
  [-1090.7, -3635.9, '10y18311650-1524-4-3f01'], // 1334 W Byron: shingles in the gable, brown wooden porch and stairs
  [-1091.7, -3597.6, '10k18412650-1520-4-3f01', { gable: [4.4, 9.1, 93] }], // 1335 W Byron: white porch with low gable, stairs from the side
  [-1098.4, -3636.4, '10q29410650-1224-4-3f01'], // 1336 W Byron: white bay against grey wall, white porch and stairs
  [-1104.6, -3597, '10u19411650-1520-4-3f01'], // 1339 W Byron: white porch, stairs from the side, lattice
  [-1113.1, -3641.3, '20135012030-280404-3fh-'], // 1340 W Byron: stair windows over the door, stone ornaments on top
  [-1114.8, -3596, '20027002050-051004-3f0-', { hip: [8.1, 11.6, 91] }], // 1343 W Byron: big brick dormer with arched window
  [-1129.2, -3637.7, '10l29410650-2224-4-3f01'], // 1346 W Byron: long white ramp and stairs
  [-1209.7, -3635.8, '60j2-5005---08-1-2-3e2-'], // 1406 W Byron: black and white striped awning, black shop front
  [-1360, -3632.9, '200-3012021-082c04-3f8-'], // 1456 W Byron: white gabled entry, small iron balconies, stone ground floor
  [-1368.2, -3637.1, '20637002062-02-c05-3f8-', { high: 12.601 }], // 1458 W Byron: green roof storey, iron balconies, stone ground floor
  [-1380, -3574.8, '400310030---020904-3fg-', { round: true }], // 1461-1465 W Byron: pale stone band over the ground floor, garages in the side alley
  [-1405.2, -3585.8, '200-70--0---020404-3f0-'], // 1471 W Byron: large stone door frame with lamps
  [-942.8, -2779.8, '207250010120080404-3d0-'], // 1257 W Cornelia: very long low front, dark brick base
  [-982.2, -2831.1, '201393000120123004-3f0-'], // 1304 W Cornelia: brick porch, dark roof
  [-990.9, -2832, '20738050021-123404-3f0-'], // 1306 W Cornelia: dark green porch gable with white ornament
  [-990, -2787.4, '200373000120183404-3f0-'], // 1307 W Cornelia: small iron balcony on the porch roof, brick porch piers
  [-1000.1, -2836.4, '30d3803001201224-4-3f0-'], // 1310 W Cornelia: stone porch with columns and balcony
  [-999.1, -2787.2, '201374100120183404-3f0-'], // 1311 W Cornelia: white cornice on the porch
  [-1009.1, -2836.2, '20036010021-120504-3f0-'], // 1312 W Cornelia: wooden door between two slits, yellow brick band on top
  [-1007.9, -2780.1, '30d3501001200814-4-3f0-'], // 1313 W Cornelia: dark red door, stacked stone loggias with carved cornice on the left
  [-1018.3, -2835.7, '203377104120123404-3f0-'], // 1314 W Cornelia: balcony on the porch
  [-1017.3, -2782.6, '30d38010021-1224-4-3f0-'], // 1315 W Cornelia: blue-grey steps
  [-1027.6, -2831.4, '207374100120122404-3f0-'], // 1318 W Cornelia: painted orange yellow, white columns, balcony on the porch
  [-1026.7, -2782.6, '30d28500021-1224-4-3f0-'], // 1319 W Cornelia: white shutters inside the windows, iron fence
  [-1035.7, -2777.4, '201293000120123404-3f0-'], // 1321 W Cornelia: white cornice on a brick porch
  [-1036.2, -2830.7, '30d38000021-1820-4-3f0-'], // 1322 W Cornelia: wooden door, white columns, iron balcony on the porch
  [-1045.8, -2835.7, '30d38010021-1824-4-3f0-'], // 1324 W Cornelia: white columns, iron balcony on the porch, rough stone
  [-1055, -2830.3, '30d3701001201810-4-3f0-'], // 1326 W Cornelia: dark porch roof, rough stone
  [-1054.2, -2782.3, '30d26500021-1220-5-3f0-', { high: 8.601 }], // 1327 W Cornelia: dark addition set back on the roof, stone gate posts, iron gate
  [-1064, -2829.9, '20127012021-183404-3f0-'], // 1330 W Cornelia: closed sun porch over the open porch, glass blocks
  [-1063.1, -2782.3, '30d28500021-1224-4-3f0-'], // 1331 W Cornelia: pale round porch columns, iron fence
  [-1073.2, -2834.5, '30d375100---1824-4-3f0-'], // 1334 W Cornelia: black wooden porch and stairs, wooden door
  [-1072, -2777, '30d27500021-1224-4-3f0-'], // 1335 W Cornelia: dark porch roof on stone posts
  [-1082.4, -2829.7, '30d39000021-1824-4-3f0-'], // 1336 W Cornelia: stone porch with column and solid parapet
  [-1081.5, -2781.9, '30d29000021-1224-4-3f0-'], // 1337 W Cornelia: wide porch with flat metal roof
  [-1091.6, -2829.6, '30d3841001201824-4-3f0-'], // 1338 W Cornelia: white columns and white railings
  [-1090.8, -2781.5, '30d27500021-1224-4-3f0-', { high: 8.801 }], // 1339 W Cornelia: dark gabled addition on the roof, green porch roof
  [-1196.3, -2786.6, '506--002570-05-002-3f0-', { sells: 'clothes', round: true }], // 1405-1409 W Cornelia: two raised blocks with a recess between
  [-1192.4, -2817.9, '20035042321-021404-3f0-'], // 1406 W Cornelia: arched brick hood over the door, ivy
  [-2095.1, -2764.8, '10n17412650-0820-4-3f01', { gable: [4.9, 8.3, 91] }], // 1835 W Cornelia: dark red door, half-round window over triple window in gable
  [-2105.5, -2760.6, '10s18411650-0544-4-3f02'], // 1837 W Cornelia: dark porch roof across the front, iron railing
  [-2107.1, -2805.5, '20027500050-250404-3f4-'], // 1838 W Cornelia: brick box over the open entry, slate roof
  [-2113.2, -2805.6, '20026050050-150404-3f0-'], // 1840 W Cornelia: slate roof with steep turret cap on the bay
  [-2119.6, -2805.6, '20026051050-152404-3f0-'], // 1842 W Cornelia: slate roof with steep turret cap, white columned porch
  [-2126, -2806.8, '20127310050-180404-3f0-'], // 1844 W Cornelia: slate roof with pointed top on the bay, row house
  [-2133.8, -2810.4, '20125000150-120c04-3f00'], // 1846 W Cornelia: upper floor hangs over the entry, stone base
  [-2192.3, -2761.9, '10v28240650-1824-4-3f01'], // 1907 W Cornelia: teal panels on the bay and gable, half-round window in the gable
  [-2200.7, -2805.8, '10j27402250-0240-4-3f00'], // 1908 W Cornelia: dark metal porch roof, white columns, wooden stairs
  [-2207.5, -2764.1, '10u27410650-1844-4-3f40', { gable: [7.4, 9.2, 92] }], // 1911 W Cornelia: round window in the gable, small gable over the porch
  [-2229.7, -2809.8, '204270000120080c05-3fg-', { high: 9.801 }], // 1918 W Cornelia: recessed balcony over the door, pale stone round windows and base
  [-2238.8, -2804.1, '10j18411650-0244-4-3f02'], // 1920 W Cornelia: wide brown wooden deck, ornament in the porch gable
  [-2246.4, -2807.1, '10n17415650-1224-4-3f01'], // 1922 W Cornelia: round vent in the gable, white porch railing
  [-2248.5, -2761.3, '10j16501650-0540-4-3f02'], // 1925 W Cornelia: dark red shutters, red ornament in the porch gable
  [-2261.5, -2804.9, '10u-8412650-1224-4-3f0-'], // 1928 W Cornelia: round window in the gable, white picket fence, dormer on the side
  [-2299.6, -2804.9, '10k-7412650-0244-4-3f0-'], // 1940 W Cornelia: dark red door, big round-topped window in the gable
  [-2307.6, -2804.3, '20025622550-025004-3f01', { gable: [7, 9.6, 91] }], // 1942 W Cornelia: dark green windows, red wooden balcony and stairs on the left
  [-2306.6, -2758.8, '10p1a411650-1224-4-3f02'], // 1943 W Cornelia: high porch on pale rough stone piers, long stairs
  [-2319.2, -2763.8, '10p-3211650-0224-4-3f0-'], // 1947 W Cornelia: teal steps and railing, half-round vent in the gable
  [-2348, -2763.3, '10x-6240450-0540-4-3f2-'], // 1957 W Cornelia: dark red door, cream ornament in the gable, cream stairs
  [-2402.7, -2794.8, '20025011030-050404-3f0-'], // 2010 W Cornelia: wide six-flat, raised brick parapet in the middle, stair window
  [-2407.3, -2767.3, '10n-2413550-0--0-4-3f0-'], // 2011 W Cornelia: plain end wall without a door
  [-2438.5, -2794, '20027011330-0--404-3f0-'], // 2018-2020 W Cornelia: corner house, small stone blocks at the window corners
  [-2540.9, -2792.2, '200214105120020004-3f2-'], // 2050 W Cornelia: dark red door with fan window, blind row of brick above
  [-2608.1, -2764, '10j25501550-021c-4-3f01', { gable: [7.4, 10.9, 91] }], // 2109 W Cornelia: white upright boards, tan stone base, dormer on the right
  [-2726.3, -2793.2, '20025010030-051404-3f0-'], // 2146-2148 W Cornelia: wide twin flat building, stair window over the door
  [-2740.8, -2761.6, '2002770531200--404-3f0-'], // 2153 W Cornelia: brick brackets at the top, iron fence
  [-2839.1, -2761.6, '20022052330-28-004-3f0-'], // 2219-2221 W Cornelia: stone blocks at window corners, iron fence, dark slatted fence right
  [-2939.1, -2759.9, '20027001030-28-404-3f0-'], // 2251-2253 W Cornelia: pale stone ornaments, front part stands out on the left
  [-2992.3, -2785, '20628511300-02-404-3f1-'], // 2308-2310 W Cornelia: iron stairs and iron fence, dark brick frames round windows
  [-2234.8, -2763.2, '20a27501500-050004-3f0-'], // 1921 W Cornelia Ave: all black front, wide and plain
  [-922.6, -2933.6, '20132412500-250004-3g0-'], // 1248-1250 W Eddy: round arched stone entry between two glazed wings
  [-993, -2932, '201290100120122c04-3g0-'], // 1306 W Eddy: white door, pale stone base, white porch railing
  [-992.5, -2885.6, '30d37000021-1820-4-3g0-'], // 1307 W Eddy: gabled white porch roof, double door
  [-1001, -2879, '30d37010021-1824-4-3g0-'], // 1311 W Eddy: dark porch roof on square stone posts, iron fence
  [-1011.5, -2931.8, '30d38410021-1224-4-3g0-'], // 1314 W Eddy: white iron railing on the stairs
  [-1010, -2877.9, '30c392100---1820-4-3g0-'], // 1315 W Eddy: stone balcony over the porch, white stair walls
  [-1020.5, -2935.7, '20139000021-122404-3g0-'], // 1316 W Eddy: red steps, ivy on the left side
  [-1019.1, -2883.6, '30d370000---1864-4-3g0-'], // 1317 W Eddy: curved black canopy over the door, black iron stairs
  [-1029.9, -2929.8, '30d38000021-1224-4-3g0-'], // 1318 W Eddy: white stair rails, iron fence
  [-1039.6, -2932.5, '30d39000021-1224-4-3g0-'], // 1322 W Eddy: flat stone porch on round columns
  [-1037.6, -2877.1, '201360100---180904-3g0-'], // 1323 W Eddy: striped stone and brick ground floor, carved round crest over door
  [-1048.8, -2932.3, '30d3800001201220-4-3g0-'], // 1324 W Eddy: stone balcony with pierced rail over the porch, iron fence
  [-1046.7, -2877.4, '30d370100---1824-4-3g0-'], // 1325 W Eddy: stone balcony with pierced rail over the porch
  [-1055.8, -2877.3, '30d360000---1820-4-3g0-'], // 1327 W Eddy: red stairs, dark red porch roof edge, iron fence
  [-1057.2, -2930.9, '30d37000021-1224-4-3g0-'], // 1328 W Eddy: broad porch, tall evergreen beside the bay
  [-1066.1, -2934.3, '201373000120123404-3g0-'], // 1330 W Eddy: brick porch piers, pale steps
  [-1064.8, -2881.8, '200370100---123404-3g0-'], // 1331 W Eddy: white gable over the porch, glass blocks in the basement
  [-1075.5, -2930.6, '201370000120123504-3g0-'], // 1332 W Eddy: pale stone bands, stone planter on the porch wall
  [-1073.9, -2876.9, '30d390000---18-0-4-3g0-'], // 1333 W Eddy: black iron stairs and fence
  [-1084.4, -2931.8, '207321125---020004-3g1-'], // 1336 W Eddy: deep open porch in the wall, yellow brick garden wall
  [-1094, -2931, '2073a100021-182c04-3g8-'], // 1338 W Eddy: stone ground floor under yellow brick, grey wooden stairs
  [-1083.8, -2878.5, '30d37500021-1824-4-3g0-'], // 1339 W Eddy: narrow porch on white tapered posts, white steps
  [-1103.2, -2930.6, '30d28000021-1224-5-3g0-', { high: 8.901 }], // 1340-1342 W Eddy: roof terrace with chimney walls behind the parapet
  [-1092.7, -2880.7, '207360000---180804-3g8-'], // 1341 W Eddy: stone ground floor under yellow brick
  [-1102.3, -2878.3, '30d290100---1820-4-3g0-'], // 1343 W Eddy: green stairs, lattice under the porch, alley at right
  [-1121.5, -2921.4, '20735105500-050404-3g0-', { round: true }], // 1450-1458 W Eddy: wide apartment house
  [-2151, -2863.3, '202254106120022004-3g2-'], // 1853 W Eddy: small white gabled porch
  [-999.4, -3461.2, '20127310030-0--404-3d2-', { round: true }], // 1300-1310 W Grace: long plain side without a door
  [-1031.9, -3464.4, '10j18410650-0240-4-3g01'], // 1316 W Grace: white rail and stairs at left, terrace at right
  [-1044.1, -3463.9, '10j16412650-1200-4-3g03'], // 1320 W Grace: red door, closed front porch with shingle roof, white picket fence
  [-1131.4, -3421.4, '20532301570-0--004-3f0-'], // 1347-1349 W Grace: long plain wall at a corner, small raised stones on the parapet
  [-1330.8, -3426.3, '10n21230650-0200-c-3821', { gable: [7, 10.2, 91] }], // 1446 W Grace: two grey doors at street level, white grid windows below
  [-1346.2, -3431, '20126000050-180404-3g0-'], // 1452 W Grace: stone bay with arched window, steep small gable, chimney
  [-1361.2, -3429.7, '20q29000070-020004-3g2-'], // 1456 W Grace: large stone framed window, roof terrace, iron fence
  [-1370.5, -3429.2, '200354100120150c14-3g0-'], // 1458 W Grace: diamond brick pattern at the top, stone base, ivy
  [-1399.3, -3428.8, '10n-3330650-1220-4-3g0-'], // 1468 W Grace: white door, framed panels between bay windows, small gabled porch
  [-1407.1, -3429.1, '10v27410650-1264-4-3g01'], // 1472 W Grace: white door, green awning, brick stairs
  [-1429.9, -3429.5, '20937005030-0--405-3f0-', { high: 12.601 }], // 1480 W Grace: long side of a large house with corner towers
  [-1386.9, -3385.7, '10k3641061231820-c-3g0-'], // 1503 W Grace: white brackets under the cornice, two dark doors
  [-1405.5, -3385.5, '200280-------80804-3g0-'], // 1509 W Grace: stone balustrade before the ground floor
  [-1413.1, -3385.2, '10p254--6---1814-4-3g0-'], // 1511 W Grace: white door, red steps
  [-1420.8, -3385.2, '10n26410650--804-c-3g01', { gable: [7.4, 10.6, 91] }], // 1513 W Grace: two red doors
  [-1439.1, -3383.7, '10y26310650-02-0-4-3f21'], // 1519 W Grace: wooden porch and fence
  [-1469.1, -3424.9, '30e350000---1804-4-3f0-'], // 1528 W Grace: rough stone, tall stone pier at the right edge
  [-1488.2, -3426.6, '10y22111550-0220-4-3f00'], // 1534 W Grace: natural wood boards, glass blocks, small balcony, grey gabled porch
  [-1496.2, -3427.4, '201280000620080405-3f0-', { high: 10.301 }], // 1536 W Grace: three round arches below, half-round dormer, small balcony
  [-1008.1, -2522.7, '10y27418650-0224-4-3d01'], // 1314 W Henderson: light blue shutters, balcony across the second floor
  [-1017.2, -2532.5, '20025030070-050404-3d2-'], // 1316 W Henderson: dark red door, stone corners and stone frames, openings in parapet
  [-1033, -2527.4, '20227011050-082004-3d10', { gable: [8.3, 12, 92] }], // 1322 W Henderson: brackets under the gable, small gabled porch on columns
  [-1040.5, -2526.4, '20027010050-080404-3d00'], // 1324 W Henderson: white pediment gable, arched basement window
  [-1048.4, -2527.3, '203280302120080504-3d2-'], // 1326 W Henderson: dark red windows, stone bands, openings in the parapet
  [-1041.4, -2475.2, '20529000070-080404-3d0-'], // 1327 W Henderson: mostly pale stone, openings in the parapet, iron fence
  [-1053, -2476, '201370080120020404-3d0-'], // 1331 W Henderson: round stone arch at the door, brick fence posts
  [-1062.7, -2478, '10v11411450-0820-4-3d01'], // 1333 W Henderson: small cottage, small glazed entry, white picket fence
  [-1071.2, -2525.6, '10s-8411650-0240-4-3d0-', { gable: [6.5, 9.8, 91] }], // 1334 W Henderson: small window in the gable top, white porch and picket fence
  [-1078.3, -2475.2, '30c27200070-0804-4-3d0-'], // 1337 W Henderson: round arched door, red brick panels, openings in parapet, lanterns
  [-1082.3, -2525.3, '20035012050-050404-3d0-', { high: 13 }], // 1338-1340 W Henderson: stone corner blocks, round windows high in the two gables
  [-1085.6, -2474.8, '30c27200070-0204-4-3d0-'], // 1341 W Henderson: round arched door, red brick panels, openings in parapet, lanterns
  [-1094.1, -2525.2, '200270002120080505-3d2-', { high: 8.801 }], // 1342 W Henderson: brown wooden door, stone band between floors
  [-1106.9, -2518.5, '200320220---0--000-3d0-'], // 1346 W Henderson: pale brick side wall
  [-1196.3, -2480.4, '60p-21-3500-0--1-4-3d0-'], // 1409 W Henderson: low block building, orange tile stripe with a band of glass blocks
  [-1209.5, -2521.6, '10j2e410650-1824-4-3d03'], // 1414 W Henderson: round-topped middle window in gable, long wooden stairs, brick base
  [-1208.6, -2477.2, '200380100120122c04-3d0-'], // 1415 W Henderson: stone base, stone stairs, carved porch posts
  [-1217.5, -2518.9, '10j28410650-1224-c-3d02'], // 1416 W Henderson: two white doors, wooden stairs, brick base
  [-1232.5, -2475.6, '10l28410650-2824-4-3d01'], // 1423 W Henderson: light green door, white carved porch, shingle skirt on the bay
  [-1240, -2475.9, '10o29412650-2855-c-3d01', { gable: [8.9, 12.5, 91] }], // 1425 W Henderson: carved lattice on the porches, pale blue shingle bands
  [-1248.3, -2520.7, '10p27410650-1254-c-3d01'], // 1426 W Henderson: two white doors, closed balcony over the porch
  [-1247.4, -2471.8, '10k27412650-0220-4-3d00'], // 1427 W Henderson: round vent in the gable, hipped porch roof
  [-1257.7, -2520.9, '10j2c760650-1224-c-3d01'], // 1430 W Henderson: two white doors, dark red carved gable edge, grey stairs
  [-1267, -2519.2, '10o-a418650-2500-4-3d0-'], // 1432 W Henderson: balcony before the gable window, white stairs and fence
  [-1286.2, -2471.4, '201380000620080404-3d2-'], // 1439 W Henderson: two dormers, high brick chimney wall on the right
  [-1294.1, -2518.8, '10j29610650-1214-4-3d01'], // 1442 W Henderson: white door, green cornices and gable edge
  [-1293.2, -2474.2, '20025002021-080405-3d1-', { high: 8.401 }], // 1443 W Henderson: iron railing of a roof terrace, large grid windows
  [-1301.1, -2471.8, '20527008021-020404-3d0-'], // 1445 W Henderson: pale stone frames, low iron fence
  [-1317.2, -2519.9, '10n2c410650-1254-c-3d01', { gable: [9, 12.6, 91] }], // 1448 W Henderson: two dark red doors, curved carved wood in the gable, balcony
  [-1055.4, -2522.7, '20939405062-080c04-3d0-'], // 1328 W Henderson St: dark roof storey with thick white frame, stone base
  [-1389.8, -3792.9, '501--0---50-05-00223f0-'], // 1465-1469 W Irving Park Road: row of glass shopfronts, small gables and posts on the parapet
  [-2339, -2247.6, '20522300300-0--000-1v2-'], // 1959 W Melrose: corner building with plain parapet
  [-876.4, -2680.4, '30d28500040-1824-4-3d0-'], // 1237 W Newport: round carved gable with finial over the bay, white stairs
  [-885.3, -2679.6, '30d28010021-1824-4-3d0-'], // 1241 W Newport: white porch posts and stairs
  [-895.4, -2680, '30d27010021-1824-4-3d0-'], // 1243 W Newport: black door, pale porch roof
  [-903.5, -2679.4, '30d3901001201224-4-3d0-'], // 1245 W Newport: flat stone porch on columns, small finials at the corners
  [-909.4, -2737.8, '30d270000---1824-4-3d0-'], // 1246 W Newport: white round porch columns, iron fence
  [-913.9, -2679.3, '30d28010021-1824-4-3d0-'], // 1249 W Newport: brown wooden door, white porch, blue-grey steps
  [-918.6, -2737.5, '30d270000---1820-4-3d0-'], // 1250 W Newport: dark metal porch roof on round stone columns
  [-922, -2679.6, '30d27010050-1824-4-3d0-'], // 1251 W Newport: pointed stone gable with finial, dark green porch gable with scrolls
  [-928, -2731.1, '20035012021-220404-3dh-'], // 1252 W Newport: wide windows in the projecting part, iron fence
  [-931.8, -2683.7, '30d270100---1824-4-3d0-'], // 1253 W Newport: balcony on the porch roof, white steps
  [-979.6, -2731.1, '30d28000021-1224-4-3d0-'], // 1304 W Newport: flat stone porch on round columns, glass blocks in basement
  [-978.3, -2686.7, '20735412500-221404-3dh-'], // 1305 W Newport: dark overhanging roof edge, entry set back on the left
  [-989.2, -2730.8, '30d27000021-1224-4-3d0-'], // 1306 W Newport: brown wooden door, stone porch, raised corner posts on parapet
  [-987.7, -2681.7, '20122410021-054004-3d2-'], // 1307 W Newport: iron balcony over the whole porch, white porch base
  [-997.6, -2684.9, '20136312530-280404-3dh-'], // 1309 W Newport: door on the right side of the front
  [-998.5, -2730.7, '30d27010021-2224-4-3d0-'], // 1310 W Newport: iron railing on porch and roof, stone porch columns
  [-1006, -2676.5, '30d370000---1824-4-3d0-'], // 1311 W Newport: stone balustrade over the porch, iron fence
  [-1007.7, -2730.1, '30d27010021-2224-4-3dg-'], // 1312 W Newport: flat stone porch, iron fence
  [-1015.1, -2681.4, '201290000---182404-3d0-'], // 1315 W Newport: cream round porch columns, pale steps
  [-1016.9, -2732.2, '30c22200070-1220-4-3d0-'], // 1316 W Newport: stone balustrade over the porch, curved cornice on the bay
  [-1026.3, -2733, '20027010021-123505-3d0-', { high: 8.801 }], // 1318 W Newport: pale stone band between floors
  [-1024.4, -2682.3, '30d290000---1824-4-3d0-'], // 1319 W Newport: white tapered porch posts, glass blocks in the basement
  [-1033.6, -2681.2, '201280000---182404-3d0-'], // 1321 W Newport: cream round columns on brick piers, wood lattice below porch
  [-1036.6, -2732.7, '30d28000021-1234-4-3d0-'], // 1322 W Newport: stone urns on high porch posts, broad stone stairs
  [-1051.8, -2680.7, '201283000120182404-3d0-', { high: 8.901 }], // 1327 W Newport: dark wide stairs, roof railing
  [-1055.4, -2729, '30d26000030-1824-4-3d0-'], // 1328 W Newport: dark porch roof on white columns
  [-1064.1, -2728.6, '30d27000050-1824-5-3d0-', { high: 8.801 }], // 1330 W Newport: small stone peak over the bay, iron railing on porch
  [-1061.3, -2678.2, '30d275000---1824-4-3d0-'], // 1331 W Newport: green porch cornice on round columns, stone urns, iron gate
  [-1073, -2728.9, '30c27201021-1824-5-3dh-', { high: 8.801 }], // 1334 W Newport: smooth new stone, chimney on the left
  [-1070.1, -2680.2, '200290100---122404-3d0-'], // 1335 W Newport: red door, cream porch columns, iron balcony railing above
  [-1081.8, -2728.7, '30d27010021-1820-4-3d0-'], // 1336 W Newport: stone balustrade over the porch, high stone chimney right
  [-1079.2, -2680.9, '204290000---122404-3d0-'], // 1337 W Newport: black porch and stairs
  [-1090.8, -2728.3, '30d27000021-1824-4-3d0-'], // 1340 W Newport: twisted stone porch columns
  [-1088.6, -2680.8, '201280000---122404-3d0-'], // 1341 W Newport: dark porch roof, unpainted wooden railing
  [-1099.6, -2728.8, '30d29000050-1814-4-3d01'], // 1342 W Newport: gabled attic set back behind the parapet with railing
  [-1098.4, -2679.4, '204280100---122404-3d0-'], // 1343 W Newport: dark red door, dark porch and stairs
  [-2143.3, -2699.8, '200250100120020404-3g0-'], // 1848-1850 W Newport: white door, long side with some blind windows
  [-929.9, -2628.9, '20622012030----004-3d0-'], // 1252 W Roscoe
  [-940, -2629.3, '20622012030-080004-3d1-'], // 1256 W Roscoe: deep arched porch opening, battlements at the top
  [-1010.9, -2580.7, '20438000021-020504-382-'], // 1315 W Roscoe: stone bands, planted wall in front, alley at left
  [-1191.4, -2616.2, '506--111500-0--002-380-', { sells: 'clothes', round: true }], // 1412 W Roscoe: dark tile strip along the roof edge, green awnings
  [-1226.8, -2578, '20436002500-025104-380-'], // 1419 W Roscoe: deep brick balconies on every floor, stone stripes at corners
  [-2187, -2555.2, '10n224106---1820-4-380-'], // 1905 W Roscoe: small pediment on the porch
  [-2639.4, -2615.8, '10o-2211650-12-0-4-380-'], // 2120 W Roscoe: brick base, dark roof on the bay, house set back
  [-1295, -2572.1, '10v25411650-0804-4-3811', { gable: [8.9, 12.6, 91] }], // 1443 W Roscoe St: dark red door at street level, small roof below the gable
  [-1310.3, -2571.6, '200270300120183404-380-', { high: 8.801 }], // 1447 W Roscoe St: brick porch with red roof
  [-1302.6, -2572, '10o28412650-2814-4-3801', { gable: [8.9, 12.6, 91] }], // 1445 W Roscoe St 2: white door
  [-1214.8, -2419.6, '200280000120080404-380-', { high: 8.901 }], // 1416 W School: pale stone frames, iron railing
  [-1223, -2419.5, '203380010620080404-381-'], // 1420 W School: pale slate top floor, stone frames, lanterns
  [-2409.8, -2353.4, '10j27500550-1824-4-3f42', { gable: [7.6, 11.6, 92] }], // 2015 W School: black double door, black metal roofs on porch and bay
  [-2417.8, -2353.2, '10s19411650-0814-4-3f02', { gable: [4.7, 8.6, 91] }], // 2017 W School: brown wooden door, white stairs and gabled hood
  [-2425.8, -2352.9, '20427000050-020504-3f2-', { hip: [7.4, 9.5, 92] }], // 2019 W School: small pointed gable in the slate roof, stone band, iron fence
  [-2432.9, -2351.8, '20127002250-024004-3f1-'], // 2023 W School: large arched window group under a steep gable, chimney
  [-2441.1, -2356.2, '20113410250-054004-3f0-'], // 2025 W School: low cottage, brick gable dormer with arched window
  [-2448.6, -2354.2, '10y27410650-0244-4-3f20'], // 2027 W School: small gable over the steps, white railing
  [-2456.2, -2351.4, '10j28412650-2224-4-3f00'], // 2029 W School: big white box bay with four tall windows, grey side part
  [-2471.4, -2352.3, '20022011030-221004-3fh-'], // 2035 W School: battlements, stair part set back on the left
  [-2479.1, -2354, '10u2a410650-2854-4-3f01'], // 2037 W School: dark roofs between floors, white stairs that turn
  [-2486.4, -2354.3, '10o27410650-0240-4-3f20'], // 2039 W School: round window in the gable, white lattice under the porch
  [-2493.9, -2353.5, '10n27410650-1824-4-3f00'], // 2043 W School: white door, small balcony over the entry
  [-2501.1, -2348.9, '60k27101550-022c-4-3f9-', { hip: [7.4, 9.1, 93] }], // 2045 W School: grey stone ground floor, dark panels between windows
  [-2619.2, -2352.3, '10o1a412650-0814-4-3801'], // 2117 W School: light blue stairs, bay-like dark hood over the door
  [-2627, -2354.7, '60j28501550-0214-4-380-'], // 2119 W School: steep gable with oval window, black metal hood, white chimney
  [-2634.8, -2352.8, '20128005050-020404-380-', { hip: [8, 10, 91] }], // 2123 W School: brown door, slate roof with small gable, pale stone frames
  [-2642.2, -2352.9, '20023011050-022004-3811', { gable: [7, 9.5, 91] }], // 2125 W School: dark red gabled porch, white gable edge, iron fence
  [-2649.4, -2352.6, '10n23410550-0800-4-3822'], // 2127 W School: white door, shingles in the gable, balcony set into the wall
  [-2664.3, -2351, '20028010030-182504-380-'], // 2133 W School: grey wooden porch and stairs, pale stone bands
  [-2672.4, -2350.2, '20028011021-083004-381-'], // 2135 W School: deep brick porch with balcony on top, yellow lattice below
  [-2694.2, -2349.5, '30c27201021-0204-4-381-'], // 2143 W School: black door between lanterns, large grid window
  [-2702, -2349.4, '10o292-06---0540-4-382-'], // 2145 W School: green wooden porch and stairs, picket fence
  [-2819.6, -2343.6, '20427410350-120004-3f00'], // 2217 W School: white stairs, white roof edge on the bay
  [-2835.1, -2349.2, '205270100120182504-3f0-'], // 2223 W School: pale stone band, white porch posts and steps
  [-2858.5, -2345.8, '10t27412650-0240-4-3f00'], // 2229 W School: white door, white porch and white ground floor
  [-2866, -2344.8, '10o26410650-1240-4-3f40'], // 2233 W School: white grid windows, small gable over the steps
  [-2873.5, -2345.9, '10j18411650-1824-4-3f02'], // 2235 W School: half-round ornament in the gable, long roof with dormer behind
  [-2881.1, -2343.2, '10p284--650-1240-4-3f40'], // 2237 W School: white porch railing and stairs
  [-2888, -2344.8, '20029412550-08-004-3f00'], // 2239 W School: round vent in the gable, white stairs at right
  [-3015.3, -2344.4, '2012c3100---126404-380-'], // 2315 W School: red wooden door, metal awning, long stairs
  [-3033.2, -2344, '20127410030-183404-380-'], // 2323 W School: white balcony over a brick porch
  [-3042.3, -2343.9, '207290100------004-380-'], // 2325 W School
  [-2280.9, -2399.1, '10m17331650-0240-4-38h1', { gable: [4.5, 8.5, 90] }], // 1938 W School St: white door, blue porch, brick stairs
  [-2317.6, -2402.3, '10o16411650-0240-4-3801', { gable: [4.1, 9.5, 91] }], // 1948 W School St: dark red door, red wooden stairs, shingles in the gable
  [-2687.3, -2346.8, '10p2e4106---18-4-4-384-'], // 2141 W School St: long straight grey stairs, small iron balcony over the door
  [-935.3, -3194.4, '40432302330-0--004-3d0-', { round: true }], // 1249-1255 W Waveland: long side without a door, hedge and iron fence
  [-1035.3, -3229, '20027000021-0--404-3d0-'], // 1314-1320 W Waveland: glass block windows, long side without a door
  [-1307.2, -3221.2, '10j2541151201204-4-3dl-', { high: 8.101 }], // 1440 W Waveland: long side front, turret-like bay hanging over the ground floor
]);
