import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-199.9, -2237.3, '5044-001000-05-002-380--00--4', { roof: 0xdcdad3, sells: 'dentist' }], // -: recessed balconies in the middle, beige panels, arched top windows
  [-287.7, -3410, '10o-2505650-0-40-4-3f0--00--2', { roof: 0xc3c0b8 }], // -: dark porch roof over full width, dark painted gable edge
  [-288.1, -3288.5, '20535002030-080514-3f0--00--3', { roof: 0xc3c0b8 }], // -: carved stone door surround, stone bands, small diamond ornaments
  [-312.7, -3258, '200330100122150c05-3e0--00--4', { high: 9.5 }], // -: carved stone door frame with curved pediment, stone base, barred basement windows
  [-321, -3593, '20651010000-0--804-3ea--00--2', { roof: 0xc3c0b8 }], // -: pale stone ground floor, windows stacked in two upright strips
  [-381.1, -2029.5, '10q-14--600-0800-4-380-a00---'], // -: garage with a skirt of grey shingles along the top
  [-39.7, -3761, '60o--2--500-08-1-2-380--00---'], // -: orange stripe along roof, open drive-through door framed orange
  [-426.1, -2230, '5063-000012235-0022384--00-46', { roof: 0xdcdad3 }], // -: dark metal corner turret, arched windows on second floor, green awning
  [-548.3, -1744.5, '60n2141351230--0-5-3g0--00--2', { high: 6.3 }], // -: two garage doors with pale frames, plain box
  [-570.5, -2320.1, '20139002030-020004-3g0--10--3'], // -: arched top window group, iron balconies, raised middle of the parapet
  [-691, -2892.3, '204460--021----c04-3g0--00---'], // -: pale stone base, row of small squares under the top
  [-691.4, -2421, '10q11412650-0--0-4-2y0-a00--1'], // -: steep white centre gable with half-round window, two white garage doors
  [-74, -2087.6, '205450--000-050c04-3f0--10---', { roof: 0x9c9a95 }], // -: recessed corner balconies, pale stone base, iron fence
  [-764.1, -2036.6, '20537052050-080404-3d01-10--3', { gable: [10.4, 13.2, 2] }], // -: arched window in gable, iron balconies, tall stone framed window strip
  [-770.9, -2590.1, '5072-710312215-102-384--00--8'], // -: bays clad in red shingles, red brick bands and corner stripes
  [-928.1, -2254.9, '201-13---00-0--104-3d0--00---'], // -: garage, low band of pale stone, garage doors on the alley side
  [-722.9, -2992.1, '20545005000-080004-3d1--10--2', { roof: 0xc3c0b8 }], // 1143 Addison 2: recessed balconies at right, open frame in the parapet
  [-54.7, -2040.6, '20039005021-280004-380--10--2', { roof: 0xc3c0b8 }], // 836 Barry 3: black metal framed bay, top floor set back
  [237.7, -1775.8, '20941105500-0--000-1z0--00--2'], // 2947 Clark P11: deep open balconies between brick piers, top floor set back in metal
  [-922.3, -2316.3, '20236001021-050404-3d0--10--4', { roof: 0x9c9a95, round: true }], // 3235 Lakewood 1: symmetrical, blind centre panels, heavy pale lintels
  [250.8, -3018.7, '20737052030-22-404-3d0--00--2', { roof: 0xdcdad3, round: true }], // 3559 N Broadway: pointed gable and battlements, dark red brick base
  [225.6, -3079.2, '30i--205500-0--0-2-3d0--00--1'], // 3601-3619 N Broadway: low corner building with cut corner
  [203.7, -3122.3, '20631000050-050014-3d0--10--4', { roof: 0xdcdad3, round: true }], // 3621-3631 N Broadway: tiled roof edge, round stone door arch, diamond ornaments, brown base
  [183.5, -3173.5, '506--335500-0--102-3d0--00--3', { roof: 0xdcdad3, sells: 'bank', round: true }], // 3639 N Broadway: glazed centre between two blank brick blocks, sloping metal roof band
  [168.3, -3233.4, '5014-012012208-802-380--00--5', { roof: 0xdcdad3 }], // 3665 N Broadway: ornate stone frame at top centre, stone ground line
  [135.9, -3342.7, '4092-102540-05-003-380--00--3', { high: 9.1, roof: 0xdcdad3 }], // 3727 N Broadway: painted front, brick chimney at left
  [-12.2, -3809.5, '501--0--500-02-002-2x0--00---'], // 3949-3959 N Broadway: long low row with large shop windows
  [152.3, -1691.9, '40032000021-0--104-382--00--2', { roof: 0xdcdad3 }], // 2920-2926 N Burling: corner block, brick band over ground floor
  [197.7, -1710.7, '5063-00101220--002-3e0--00--6', { roof: 0xdcdad3 }], // 2933 N Burling: long corner block with rounded corner, dark shopfronts
  [123.2, -1963.2, '500--155500-0--102-1f0--00--2'], // 3051 N Clark: round glass corner tower with red band, pale stripes in the brick
  [-136.2, -2275.4, '60q7-612500-02-0-2c2x1--00--2'], // 3226-3228 N Clark: old cream terracotta arch front below, balconies at both sides above
  [-647, -1843.7, '10j-2412650-0--0-4-2y0--00--3'], // 3008 N Clifton: long low house, skylights in dark roof, brick base
  [-655, -1860.1, '10k28410650-0804-c-2y21a00--3'], // 3014 N Clifton: white double doors, wooden stairs that turn, red brick base
  [-612.9, -1861.9, '10j28412650-0204-c-2y00-00--1'], // 3015 N Clifton: round window in gable, wide blue-toned window, wooden stairs
  [-657.4, -1867.6, '10n29410650-0820-4-2y21-00--3'], // 3016 N Clifton: half round window in gable, yellowish gable, white stairs, iron fence
  [-609.3, -1868.6, '10p27412650-0240-4-2y00-20--1'], // 3017 N Clifton: small gable over porch steps, dark stairs
  [-654.7, -1874.1, '20027000021-183404-2y0--00--4'], // 3020 N Clifton: deep brick porch with dark wooden roof
  [-657.7, -1882.4, '10p-2410650-1820-4-2y0--00--4', { gable: [10.1, 13.6, 180] }], // 3022 N Clifton: red shingles in gable, metal porch roof, dark double door
  [-613, -1889.8, '30d38000021-2210-4-2yg-f00--2'], // 3025 N Clifton: dark wooden hood, wide windows at right, wooden double door
  [-655.8, -1897.7, '10s27410650-0824-4-2y22-00--3'], // 3026 N Clifton: dark brick base, iron fence
  [-614.7, -1899, '10o384106120022c-4-2y2--80--3'], // 3027 N Clifton: dark bracketed cornice, glass blocks in stone base
  [-658.7, -1905, '10k27410650-0804-4-2y21-00--2', { gable: [7.9, 11.5, 1] }], // 3030 N Clifton: brown shutters, white picket fence, white wooden stairs
  [-609.4, -1906.7, '20422000221-08-004-2yg--00--3'], // 3031 N Clifton: white balustrade on the parapet, stone corner blocks
  [-655.8, -1913.1, '10s28410650-1825-4-2y02000--4', { gable: [7.7, 11.2, 4] }], // 3032 N Clifton: bright red door, dark shingle band between floors, red porch roof
  [-611.7, -1914.7, '10v27412650-2840-4-2y40-20--2', { gable: [7, 10.5, 1] }], // 3033 N Clifton: small gable over the bay, porch gable over the stairs, white posts
  [-613.4, -1920.7, '10n25405650-2200-4-2yh1-10--2', { gable: [8.4, 11.8, 2] }], // 3035 N Clifton: white two-storey bay, triangular top window
  [-660.7, -1925.3, '10j-2415650-0500-4-2y0--00--1'], // 3036 N Clifton: bright blue panels round the windows, garden in front
  [-611.6, -1930.5, '10o21410650-1210-4-2y01-00--4', { gable: [7, 10.1, 2] }], // 3037 N Clifton: white carved truss in gable and over door
  [-656.5, -1936, '2011a412650-080404-2y01-10--1', { gable: [5.1, 7.7, 1] }], // 3040 N Clifton: blue shingles in gable, flower box, long grey stairs
  [-612.2, -1937, '10o22410650-0--0-4-2y20-00--2'], // 3041 N Clifton: ivy covered tree trunk before the middle
  [-656.4, -1942.7, '30d370000---18-4-4-2y0--00--4'], // 3042 N Clifton: rough stone front, large trees before it
  [-616, -1944.4, '10k25410650-1224-4-2y02-00--4'], // 3043 N Clifton: dark porch base, thin white rails
  [-658.8, -1951.1, '10p264--6---0840-4-2y0--00---'], // 3044 N Clifton: dark metal porch roof, white balcony railing above
  [-616.4, -1952.2, '20431410650-1220-4-2y42-00--4', { upper: 0xc8bfaa }], // 3045 N Clifton: brick ground floor, white fretwork in gable, tall and narrow
  [-658.2, -1957.7, '201370010122280c04-2yh--00--2'], // 3046 N Clifton: great arched stone window on ground floor, green metal cornice
  [-616.2, -1959.8, '10k2a602650-0220-4-2y11-00--2'], // 3047 N Clifton: dark green trim, side stairs with white rails, lattice
  [-661, -1966.3, '10p23410650-0820-4-2y21-00--3'], // 3050 N Clifton: white posts under porch roof
  [-611.3, -1967.9, '20035010021-180404-2yg-a00--4'], // 3051 N Clifton: arched top window, white glazed door, narrow stair windows
  [-660.4, -1973.6, '10o27412650-0820-4-2yh0-00--2', { gable: [7, 10.7, 179] }], // 3052 N Clifton: arched window group on second floor, dark stairs
  [-658.4, -1980.6, '10k22410650-0500-4-2y02-00--2'], // 3054 N Clifton: blue metal roof on brick ground-floor bay
  [-657.5, -1989.4, '201234-55---08-404-380--00--1'], // 3056 N Clifton: wide white-framed window, white stair rail
  [-651.4, -2029, '200317101122050004-2y0--00--7'], // 3108 N Clifton: long plain corner block
  [-660, -2058.2, '10q29412650-2824-4-2y00-20--2'], // 3114 N Clifton: second small gable over the bay, white wooden stairs
  [-616.4, -2060, '10u28410650-1824-4-2y01000--4'], // 3115 N Clifton: scalloped gable edge, red door, white porch
  [-660, -2066.1, '20532040021-180004-2y0--00--4'], // 3116 N Clifton: stone door frame, red brick wall before the entry
  [-617.4, -2068.2, '200397000122122404-2y0--00--4'], // 3117 N Clifton: green porch posts, twin of the orange house beside
  [-659.2, -2074.7, '30d35000021-1814-4-2y0--00--4'], // 3118 N Clifton: flat hood over door
  [-616.9, -2075.9, '202370000122182004-2y0-f00--4'], // 3121 N Clifton: stone porch posts, wooden door
  [-663.3, -2083.4, '10n31410550-1800-c-2y40a10--4', { gable: [10, 12.8, 2] }], // 3122 N Clifton: round window in gable, green iron balcony, double white doors
  [-618.2, -2084.2, '20o28202500-020004-2y0--10--1'], // 3123 N Clifton: low red brick wall, black iron stairs
  [-669.8, -2095.3, '20032710321-180004-2y0--10--2', { roof: 0xdcdad3 }], // 3124-3126 N Clifton: stone door frame with cap, brick pilasters, heavy terracotta coloured cornice
  [-616.4, -2091.3, '20037002050-0--c14-2y80-00--3'], // 3125 N Clifton: stone ground floor, stone diamonds in gable, iron balconies
  [-620.3, -2102.5, '20225500150-022004-2y21-00--2'], // 3129 N Clifton: black carved wood in gable, dark wooden porch
  [-664.2, -2107.2, '30d390100---1824-4-2y0--00--4'], // 3130 N Clifton: white wooden porch with low gable
  [-618.6, -2112.8, '30c37210021-1220-4-2y0--00--4'], // 3131 N Clifton: green porch posts and rails
  [-683.2, -2108.6, '20535042500-080404-2y1--10--2', { roof: 0xdcdad3 }], // 3132-3134 N Clifton: flower boxes under windows
  [-619.1, -2123, '200360100122122404-2y0--00--4'], // 3135 N Clifton: ivy over the front, white columned porch
  [-666.6, -2125.4, '200370000120180504-2yg--00--4', { roof: 0xdcdad3 }], // 3136 N Clifton: wide pale stone bands, black cornice and black stairs
  [-663.3, -2133.3, '30e3c010021-1824-4-2y0--40--4'], // 3138 N Clifton: white wooden porch with balcony on top, white stairs that turn
  [-616.8, -2135.2, '204224001502182004-2yk2-00--3', { gable: [7, 11.2, 2] }], // 3139 N Clifton: steep gable, side wing with white balcony
  [-619.2, -2142.6, '10q25410650-1220-4-2y01-40--4'], // 3141 N Clifton: white balcony on the porch, shingles in gable
  [-666.7, -2142.3, '11025412650-0840-4-2y00600--1'], // 3142 N Clifton: pink front, turquoise door, white porch
  [-664.1, -2149.5, '10m26412650-0840-4-2y10-20--2'], // 3144 N Clifton: white porch with small gable over steps, iron balcony
  [-619.3, -2150.2, '10k2a410650-1224-4-2y01-20--4'], // 3145 N Clifton: small gable on porch, white stairs that turn
  [-661.5, -2160.7, '10y22412650-0800-c-2y11000--2'], // 3148 N Clifton: weathered shakes, two red doors
  [-655.8, -2176.6, '60q3150851200200-4-2y0--10--1'], // 3150 N Clifton: corrugated metal ground floor, black iron balcony
  [-656, -2184.2, '60q3150251200200-4-2y0--10--1'], // 3152 N Clifton: one of a dark row, balcony with flowers
  [-656.2, -2191.5, '60q3150851200800-4-2y0--10--1'], // 3154 N Clifton: pale garage door in corrugated metal, two balconies
  [-665.3, -2258, '10s2a410650-1804-4-2y01010--4', { roof: 0xc3c0b8 }], // 3212 N Clifton: red door, flared shingle skirt between floors, long grey stairs
  [-619, -2257.6, '204370020---08-004-2y0--00--1'], // 3213 N Clifton: floor high grid windows, long plain brick side wall
  [-620.6, -2266.1, '10k28410650-0214-c-2y01a00--2'], // 3217 N Clifton: white double doors, grey stairs
  [-620.4, -2273.3, '200370100---180204-2y0-a00--4', { roof: 0xc3c0b8 }], // 3219 N Clifton: stone quoins at the corner, white door frame
  [-665.4, -2276.6, '30d370100---1824-4-2y0--00--4'], // 3220 N Clifton: new wooden porch rail and stairs
  [-621, -2284.8, '20031002050-050104-2y00-10--3', { roof: 0xdcdad3 }], // 3221-3223 N Clifton: twin gables with arched windows, iron balconies, stone bands
  [-621.3, -2296.1, '30c36205050-0204-4-2y10-10--2'], // 3227 N Clifton: arched top window at right, iron balcony
  [-668.1, -2310.3, '20436005021-020404-2y1--10--2', { roof: 0xc3c0b8 }], // 3228-3230 N Clifton: deep corner balconies on brick piers, top floor set back
  [-620.2, -2307.6, '20431002021-050104-2y0--10--3', { roof: 0xdcdad3 }], // 3229-3231 N Clifton: symmetrical, wide pale bands, iron balconies
  [-624.4, -2318.3, '30d37010021-1224-4-2y0--00--4'], // 3233 N Clifton: white columned porch
  [-668.3, -2320.5, '200350000---080d04-2y2--00--3'], // 3234 N Clifton: pale stone bands, french window with iron balcony, stone base, hedge
  [-620.7, -2327.3, '10o22412650-22-0-4-2y41-00--2', { gable: [8.5, 12.5, 1] }], // 3237 N Clifton: dark hood roof over the bay, brick chimney
  [-622.6, -2334.8, '30d320100---12-0-4-2y0--00--4'], // 3239 N Clifton
  [-667.4, -2341.1, '10q21410650-1840-4-2y41-00--4'], // 3240 N Clifton: metal porch roof across ground floor, shingled gable
  [-619, -2341.3, '20436002021-020104-2y0--10--3'], // 3241 N Clifton: french windows with iron balconies, narrow side windows, pale stone bands
  [-620.2, -2349.5, '20138002050-080204-2y00-10--3', { roof: 0xdcdad3 }], // 3243 N Clifton: arched top window, pale stone quoins at the corners
  [-686.1, -2367.4, '40135012030-020404-2y0--00--3', { roof: 0xdcdad3, kind: 'courtyard' }], // 3244-3254 N Clifton: battlements, raised centre part
  [-622.3, -2357.6, '20337002021-080c04-2y1--10--2', { roof: 0xc3c0b8 }], // 3247 N Clifton: black iron balconies, stone ground line
  [-620.7, -2365.2, '20036002021-080404-2y0--10--1'], // 3249 N Clifton: deep loggias with brick piers, flower boxes
  [-624.5, -2372.4, '10j27412650-0220-4-2y12-00--2', { gable: [7.8, 11.2, 0] }], // 3251 N Clifton: dark red wooden stairs
  [-626.7, -2381.2, '20821400350-022004-2y21-20--3', { gable: [7, 10.4, 0] }], // 3253 N Clifton: brick garden wall with round arched gates, white gabled porch
  [-668.7, -2386.4, '30d39000030-1814-4-2y0--20--4'], // 3256 N Clifton: battlements, orange wooden stairs, small gabled hood
  [-626.2, -2389, '10m17412650-0204-4-2y02-00--1', { gable: [5.3, 8.7, 1] }], // 3257 N Clifton: concrete stairs, brick base
  [-670.6, -2394.9, '20537002000-0--404-2y0--00--1', { roof: 0xc3c0b8, round: true }], // 3258 N Clifton: deep open balconies, top floor set back
  [-624.6, -2394.4, '10j21412650-0800-4-2y13-10--2', { roof: 0xc3c0b8, round: true }], // 3259 N Clifton: small centre gable in square front, arched fan light over door
  [-672.8, -2421.9, '10r23412650-2820-4-2y01-00--2', { gable: [7, 10.5, 1] }], // 3300 N Clifton: white classical porch, white picket fence
  [-674.5, -2433.3, '20047010050-050e04-2y0--10--4', { roof: 0xc3c0b8 }], // 3306 N Clifton: symmetrical, corner stones, stone base, narrow centre windows
  [-669.3, -2444.1, '30d39000021-1804-4-2y0--10--3'], // 3308 N Clifton: small stone balcony over entry
  [-674.1, -2452.5, '30c31222521-0850-4-2y0--00--1'], // 3310 N Clifton: round stone columns, green steel windows, ivy, two cone shaped evergreens
  [-673.6, -2460.7, '20833622550-080004-2y00-10--3'], // 3312 N Clifton: half-round window in gable, green iron balconies
  [-673.8, -2467.7, '20538002050-080004-2y00-10--3'], // 3316 N Clifton: arched top window, iron balconies
  [-670.1, -2475.9, '10o25412650-0840-c-2y11000--2', { gable: [8.2, 12, 2] }], // 3318 N Clifton: white columns, lattice under porch, red doors
  [-674.1, -2485.3, '2003c002021-085504-2y0--00--1'], // 3320 N Clifton: two deep loggias with brick posts, small top windows, checkered brick band
  [-670.8, -2493.8, '30e28412650-2804-c-2y02a00--2'], // 3324 N Clifton: thin layered stone cladding, white double doors
  [-676.1, -2519.7, '20135010040-120404-2y0--10--4', { roof: 0xa39885 }], // 3334 N Clifton: arched door, wide arched top window
  [-674, -2528.6, '20032012050-280004-2y03-10--2', { roof: 0xc3c0b8 }], // 3336 N Clifton: beige gable, bay framed in pale stone
  [-669.9, -2536.7, '10l28311650-2214-4-2y01-00--2'], // 3338 N Clifton: pale yellow with red-brown trim, brown wooden stairs
  [-673.1, -2544.5, '10o29410650-1824-c-2y02-00--3'], // 3340 N Clifton: dark wooden stairs, concrete base
  [-666.6, -2572.7, '20426411650-0-20-4-2y0--00--4', { roof: 0xc3c0b8, round: true, upper: 0x8f9190 }], // 3344-3352 N Clifton: row houses with repeated gables, brick ground floor, white stairs
  [-625.8, -2568.1, '10z22410650-0200-4-2y20-10--2', { gable: [6.2, 7.1, 1] }], // 3349 N Clifton: dark red boards, dark wooden fence
  [-624.4, -2579.6, '20137012021-0--404-2y0--00--2', { roof: 0xdcdad3 }], // 3351-3353 N Clifton: small oval stone ornament in the middle
  [-632.2, -2595.3, '5023-400012238-002-3d4--00--8', { roof: 0xdcdad3, round: true }], // 3357-3359 N Clifton: white ornate metal turret at corner, second white bay at right
  [-611.8, -1874.3, '209-2105550-020004-2yh--10--1'], // 3021 N Clifton Ave: low house, big corner window, wide flat eaves, iron fence
  [-660.4, -1889.8, '10l19415650-0814-4-2y01-00--1', { gable: [5.9, 9.5, 1] }], // 3024 N Clifton Ave: yellow wooden stairs and landing, small awning-like hood
  [-679.5, -2510.4, '20038005021-080404-2y0--10--1'], // 3330 N Clifton Ave 3: deep loggia on second floor, large window framed in pale stone
  [5.1, -2279, '10z-3410650-3800-4-3f0--00--3', { hip: [3.4, 9.9, 3] }], // 3219 N Dayton: corner tower with wide pointed roof, small garage at left
  [-51.3, -2321.4, '201-13--500-050004-3f0--00---'], // 3236 N Dayton: large dark double doors in blank brick
  [-49.5, -2375.7, '20011413330-050004-3f0-d00--3'], // 3251 N Dayton: white shutters, black glazed garage door
  [-179.8, -2854.9, '20548008000-080404-3f0--10--2', { roof: 0x9c9a95 }], // 3504 N Fremont: curved iron balconies one over the other
  [-127.9, -2862.6, '20441012021-080004-3f0--10--1', { roof: 0xdcdad3 }], // 3509 N Fremont: cut corner with post at the entrance, three tall ground floor windows
  [-175.7, -2873.7, '20942012-00-0--004-3f0--00--1', { roof: 0xdcdad3 }], // 3510 N Fremont: tall narrow front with large windows
  [-179.9, -2884.3, '20048002021-020504-3f1--10--2', { roof: 0xdcdad3 }], // 3514 N Fremont: stacked arched loggias at left, wide pale bands
  [-130.8, -2900.1, '205360100302184104-3f4--00--4'], // 3521 N Fremont: white wooden porch roof on thin posts, stone bands
  [-182.1, -2931, '200370--021-120c04-3f0--10---', { roof: 0xc3c0b8 }], // 3530 N Fremont: pale stone base
  [-182.5, -2938.3, '200450--000-020804-3f8--10---', { roof: 0xc3c0b8 }], // 3532 N Fremont: pale stone ground floor
  [-182.6, -2945.1, '20047002000-020804-3f9--10--2', { roof: 0xdcdad3 }], // 3534 N Fremont: pale stone ground floor, iron balconies, large grid windows
  [-131.7, -2980.3, '20041002021-25-104-3f0--00--3', { roof: 0xdcdad3 }], // 3545-3547 N Fremont: broad limestone bands and piers, brick gate posts, iron fence
  [-185.3, -3086.9, '30d390-------824-4-3fg--00---', { roof: 0xdcdad3 }], // 3614 N Fremont: big arched window on the first floor, iron fence
  [-187.6, -3094.9, '30d39005030-2824-4-3f0--40--2', { roof: 0xdcdad3 }], // 3618 N Fremont: big round-arched ground window, stone balcony over porch, small battlements
  [-187, -3104.5, '30c42200562-1820-4-3f0--00--4', { roof: 0x9c9a95, high: 13.101 }], // 3620 N Fremont: dark slate mansard with dormers, small iron balconies on the right
  [-186.4, -3113.6, '30d39000021-1824-4-3f0--00--4', { roof: 0xa39885 }], // 3622 N Fremont: dark mansard roof with dormer, ornate frieze under the cornice
  [-186.7, -3121.6, '20448002000-020304-3f1--10--2', { roof: 0xa39885 }], // 3624 N Fremont: striped stone quoins at both corners, iron balconies
  [-187.6, -3128.7, '204260510120286104-3fh--00--2'], // 3628 N Fremont: striped cloth awning over door, dark bracketed cornice, iron fence
  [-188.2, -3144.7, '20447005000-0--e04-3f0--00--1', { roof: 0x9c9a95 }], // 3634 N Fremont: brick quoins at the corners, pale stone base
  [-185, -3159.9, '2053a0100---182504-3f0--00--4'], // 3638 N Fremont: dark red wooden stairs and porch, pale stone bands
  [-186.3, -3168.3, '203420102---020c04-3f0--10--4'], // 3640 N Fremont: all windows round arched with stone frames, pale stone base
  [-188.3, -3185.3, '30d49000062-1224-4-3fg-d40--4', { roof: 0xa39885, sashes: '1 B' }], // 3646 N Fremont: top floor in grey shingles, stone balustrade on the porch
  [-188.5, -3194.5, '30c37210021-1824-4-3f0--00--4', { roof: 0xdcdad3 }], // 3650 N Fremont: smooth pale stone, wide stone stairs
  [-187.3, -3204.3, '30d390120---0200-4-3f0--10--1', { roof: 0xdcdad3 }], // 3652 N Fremont: rough stone blocks, stairs with railing
  [-185.9, -3252.6, '400350--000-085404-3fg--00---', { roof: 0xdcdad3, round: true }], // 3700-3706 N Fremont: three brick porch towers with gabled wooden roofs, cream panels
  [-189.3, -3269.2, '30d38000021-1804-4-3f0--10--4'], // 3708 N Fremont: very rough rock-faced stone, broad stone stairs with iron rail
  [-190.8, -3317.6, '30d32000521-1510-4-1z0--20--8', { roof: 0xdcdad3 }], // 3722-3724 N Fremont: stone pediment over middle door
  [-143.9, -3323.4, '20031010021-150104-1z0--00--9', { roof: 0xdcdad3, round: true }], // 3725-3727 N Fremont: pale stone bands, dark cornice, small stone door frame
  [-192.1, -3329.4, '30d32000521-1810-4-1z0--20--4'], // 3728 N Fremont: carved stone pediment on columns over door
  [-190.2, -3335.8, '30d-2000521-1210-4-1z0--20--4'], // 3730 N Fremont: carved stone pediment on columns over door
  [-191.3, -3396.9, '202224100123-82004-1jg--00--3', { sashes: '1 1 1' }], // 3750 N Fremont: wooden porch on thick white columns
  [-193.4, -3518.4, '20032011000-12-004-3f0--00--2', { roof: 0xdcdad3 }], // 3814 N Fremont: tall blank beige stucco panel between the two brick bays, iron fence
  [-141.6, -3519.4, '20237150000-1--404-3f0--00--4', { roof: 0xdcdad3 }], // 3815 N Fremont: shallow metal-framed bays, blind brick panel on the right
  [-140.7, -3529.6, '20237100000-12-404-3f0--00--5', { roof: 0xdcdad3 }], // 3817 N Fremont: long flat brick front with shallow metal-framed bay, iron fence
  [-94.5, -3553.3, '40235152300-056404-3f0--00--3', { roof: 0xdcdad3, kind: 'courtyard' }], // 3823-3829 N Fremont: small dark awning over door, patterned brick under roof edge
  [-195.4, -3554.9, '20032011000-12-004-3f0--00--2', { roof: 0xdcdad3 }], // 3824-3826 N Fremont: tall blank beige stucco panel between brick bays, iron fence
  [-198.6, -3574, '20027010000-12-404-3f0--00--4'], // 3832 N Fremont: large beige stucco field between the brick parts, iron fence
  [-147.2, -3594.3, '20437052321-021405-3f0--00--1', { high: 11.7 }], // 3839 N Fremont: grey brick base, ribbed brick corner, stone arched doorway at left
  [-147.3, -3599, '204350523---021405-3f0--00--1', { high: 11.6 }], // 3841 N Fremont: stone doorway with curved top and globe lamps, grey brick base
  [-147.4, -3603.6, '200350525---050405-3f0--00--2', { high: 11.5 }], // 3843 N Fremont: stone door frame with curved cap and two lamps, darker brick base
  [-147.5, -3608.3, '200-3012521-080404-3f0--00--4'], // 3845 N Fremont: long building, stone door frame, darker brick base
  [-147.7, -3613, '200-3012521-050404-3f0--00--4'], // 3847 N Fremont: long building, stone door frame, darker brick base
  [-147.8, -3617.8, '200-3012521-0-0404-3f0--00--4'], // 3849 N Fremont: long building with two stone door frames, darker brick base
  [-193.8, -3651, '200-1010000-0--004-370--00--4'], // 3900 N Fremont: row house, two brick bays, beige stucco beside them
  [-212.3, -3650.8, '200-1010000-050004-372--00--2'], // 3900 N Fremont: row house, brick beside beige stucco with small square windows
  [-218.4, -3650.7, '200-1011000----004-370--00--4'], // 3900 N Fremont: brick on lower floors, beige stucco on upper, tiny top windows
  [-230.9, -3650.5, '60n-1413500-0-00-4-370--00--2'], // 3900 N Fremont: nearly blank stucco front, two pale doors, iron fence
  [-155.1, -3702.2, '4053201001200--004-1z2--00--3', { roof: 0xdcdad3, kind: 'courtyard' }], // 3915-3921 N Fremont: long corner building, dark cornice
  [-131.5, -2962.4, '20542005500-080004-3f0--00--1', { roof: 0xc3c0b8 }], // 3541 N Fremont St 1: deep loggia on second floor, tall narrow windows above
  [-1302.8, -1313.1, '10v221--650-0--0-4-3601-00---'], // 2741 N Greenview
  [-1274.7, -1365.1, '205310520002280804-3gc--00--3', { roof: 0xdcdad3 }], // 2757 N Greenview: blue panelled bays, pale stone ground floor, iron fence
  [-1282, -1364.9, '205316225502220804-3gc--00--1'], // 2757 N Greenview: green board bay under steep pointed gable, pale stone ground floor
  [-1289, -1364.7, '205316225502220804-3gc--00--1', { roof: 0xdcdad3 }], // 2757 N Greenview: green board bay under steep pointed gable, pale stone ground floor
  [-1296.2, -1364.5, '205316225502280004-3g4--00--1', { roof: 0xdcdad3 }], // 2757 N Greenview: green board bay under steep pointed gable, wooden fence
  [-1302.9, -1364.4, '201316225502280004-3g4--00--1'], // 2757 N Greenview: green board bay under steep pointed gable, wooden fence
  [-1309.6, -1364.2, '205316225502280004-3g4--00--2', { roof: 0xdcdad3 }], // 2757 N Greenview: green board bay, ivy-covered fence
  [35, -2385, '500--5155---02-003-381--00d-2', { roof: 0xa39885, high: 10.101 }], // 3250 N Halsted: black framed shop front, thin tree before it
  [-406, -2023.6, '20635001300-050404-380--00--4', { roof: 0xdcdad3, round: true }], // 3101-3105 N Kenmore: stone door frame, pale stone strips at corners
  [-464.6, -2424.6, '20031018500-0--104-380--00--1'], // 3300 N Kenmore: low ground floor under pale stone band, iron rail at tall windows
  [-464.8, -2429.2, '20031412500-080004-380--00--1'], // 3300 N Kenmore: row house, large second floor windows with transoms, low hedge
  [-464.9, -2433.7, '20031412500-020004-380--00--1'], // 3300 N Kenmore: row house, large second floor windows with transoms, low hedge
  [-465, -2438.3, '20031412500-0-0004-380--00--1'], // 3300 N Kenmore: row house, large second floor windows with transoms, low hedge
  [364, -3448.6, '204410000212180104-3d4--00--3', { roof: 0xdcdad3, round: true }], // 3726 N Lake Shore Drive: round tower beside recessed balconies, stone bands
  [-902.2, -1477.1, '20226010121-020005-3e2-000--3', { roof: 0x9c9a95, high: 8.601 }], // 2825 N Lakewood: red door, arched windows, parapet with openings
  [-904.6, -1484.7, '20038012050-080405-3e1--00--2', { high: 14.5 }], // 2827 N Lakewood: very large top windows, small gable tip in the parapet
  [-942.4, -1552, '20222701350-0--004-3e0--00--3'], // 2850 N Lakewood: taller middle block, tiny square windows, grey brick panels
  [-959.3, -1712.9, '205261--050-023004-2x00-00---'], // 2934 N Lakewood: big porch with stone posts and brick terrace on top, iron railing
  [-921.8, -1971.5, '200324---50----004-3800-00---', { roof: 0xc3c0b8 }], // 3053-3057 N Lakewood: tall white framed window strip near the corner, small gable over side window
  [-971.9, -2270.7, '20b26501530-050004-3d0--10--2'], // 3220 N Lakewood: two floor high dark window strips, dark middle field over the door
  [-972.4, -2312.1, '10p26415650-2821-4-3d02-00--2', { round: true }], // 3232 N Lakewood: white lacy porch trim, dark roof band between floors
  [-968.4, -2320, '10v28212650-2821-4-3d01000--2', { gable: [8.5, 11.8, 1] }], // 3236 N Lakewood: arched gable window, red double doors, dark roof band between floors
  [-968.5, -2326.1, '60r28505500-2804-4-3dl-210--2', { high: 8.901 }], // 3238 N Lakewood: black metal box above white brick, orange wooden door, roof terrace
  [-921.2, -2327.7, '20027010050-080404-3d01-00--4'], // 3239 N Lakewood: flat brick screen before left half of gable, open stairs
  [-969.4, -2334.6, '10m19621550-0804-4-3d02000--1', { gable: [6.1, 9.5, 2] }], // 3240 N Lakewood: red door, stucco stair wall with trellis square
  [-925.6, -2335.5, '10k18400650-0214-4-3d21020--2', { gable: [5.6, 9, 1] }], // 3241 N Lakewood: red door under small gabled hood, white broad stairs
  [-970.5, -2341.8, '2071a501050-081404-3d02200--1', { gable: [6.8, 10.7, 1] }], // 3242 N Lakewood: broad black gable boards, black bracketed hood, orange door
  [-922.8, -2342, '20438005521-080404-3d0--10--1'], // 3243 N Lakewood: deep recessed balcony on second floor, flower boxes, toothed cornice
  [-971.9, -2349.2, '10s27150650-1821-4-3d03000--4'], // 3244 N Lakewood: shingle bands, ornate gable with round window, red double doors
  [-927.8, -2349.5, '20031400650-1210-4-3d41700--4', { upper: 0xe0dfd9 }], // 3245 N Lakewood: red brick ground floor, blue door, red siding on the side
  [-970.1, -2364.5, '10j22411650-0-4014-3d01-00--2'], // 3250 N Lakewood: clipped gable, boarded-in front porch with dark opening, diamond shapes
  [-923.3, -2365.3, '20031000121-080804-3da--00--3'], // 3251 N Lakewood: limestone ground floor behind iron fence, carved window caps
  [-970.2, -2372.1, '10m28412650-0824-4-3d11-00--2'], // 3252 N Lakewood: dark shingles in the gable, stairs at the side
  [-924.8, -2372.8, '20426211650-2-04-4-3d40-00--3', { upper: 0xa8b5bd }], // 3253 N Lakewood: brick ground floor, tiny gable over middle window, small round vent
  [-925, -2380.4, '20425211650-0-00-4-3d00-00--3', { upper: 0xe0dfd9 }], // 3255 N Lakewood: brick ground floor with large middle window, small square gable vent
  [-972.6, -2378.7, '20439010121-183504-3d0--00--4'], // 3256 N Lakewood: wide black cornice, striped stone and brick lintels
  [-925.3, -2388.1, '204-2102500-280404-3d0--10--2'], // 3257 N Lakewood: large black window groups with grey panels between, pale stone right part
  [-971.2, -2388.3, '10k--411650-05-0-2-3d0--00a-2'], // 3258 N Lakewood: old white wooden shopfront with a side door
  [-974.9, -2415.1, '20037011550-0--404-3d01-00--1', { roof: 0xc3c0b8, round: true, gable: [11.5, 14.6, 2] }], // 3300 N Lakewood: oval window in gable, narrow set-back part at left
  [-926.1, -2416.2, '10p21413650-3200-4-3d4--00--2', { roof: 0xc3c0b8, round: true }], // 3301 N Lakewood: white corner turret with pointed roof
  [-969.5, -2421.6, '10k29410650-1854-4-3d02-00--4', { gable: [7.8, 11.3, 180] }], // 3302 N Lakewood: balcony with wavy iron rail over the porch, white stairs
  [-928.7, -2421.3, '10k26410650-1254-c-3dg2-00--4', { gable: [8.3, 11.7, 1] }], // 3303 N Lakewood: two gables, covered balcony over the double doors
  [-975.5, -2429, '20026622250-082405-3d1--00--2', { roof: 0xdcdad3, high: 8.601 }], // 3306 N Lakewood: small pointed brick gable with shingles, iron-grid windows, red wooden porch
  [-970.5, -2437.3, '205370000122182504-3d0--00--4'], // 3308 N Lakewood: stone bands, dark wooden porch
  [-926.5, -2437.5, '20928001021-026505-3d0--00--3', { roof: 0xdcdad3, high: 10.301 }], // 3309 N Lakewood: slate mansard with stone cap, stone band, side fir tree
  [-970.7, -2443.2, '10k2a600650-1814-c-3dg-021--4', { hip: [7.4, 11.6, 180] }], // 3310 N Lakewood: tower-like dormer, green and red gabled door hood, white stairs
  [-924.5, -2445.4, '20031000021-050805-3da--10--3', { high: 12.2, roof: 0xdcdad3 }], // 3311 N Lakewood: limestone ground floor, round dormer windows in slate mansard, iron gates
  [-926.7, -2452.8, '20227010121-080404-3d2--10--3'], // 3313 N Lakewood: arched openings with keystones, iron balconettes, brick gate posts
  [-926.9, -2460.4, '20326000121-080404-3d2--00--3', { high: 8.601 }], // 3315 N Lakewood: roof terrace with wooden screen, flower boxes
  [-975.7, -2458.3, '20037052050-085404-3dh--00--2'], // 3316 N Lakewood: pointed brick gable at left, recessed balconies at right
  [-925.9, -2468, '20227000050-020404-3d20-10--3', { roof: 0x9c9a95, gable: [9.3, 13, 1] }], // 3317 N Lakewood: stone-edged gable, deep corner entry
  [-976.2, -2467, '20137412050-082c04-3d91a20--2', { roof: 0xc3c0b8 }], // 3318 N Lakewood: white pedimented door porch, pale stone ground floor, iron balcony rails
  [-926.3, -2475.6, '20229002050-022404-3d00-00--1'], // 3321 N Lakewood: small hipped porch roof on pale posts, iron fence
  [-971.9, -2482.2, '10k--411650-05-0-2-3d0--00--2'], // 3322 N Lakewood: old wooden shopfront under shingled roof strip
  [-922.1, -2489, '40441011040-050204-3d0--00--4', { roof: 0xdcdad3, round: true, kind: 'courtyard' }], // 3323-3325 N Lakewood: curved parapet with stone urns, stone quoin strips, arches at top floor
  [-929.9, -2518.1, '10j3161061212800-4-3d4--10--3', { roof: 0xdcdad3, round: true }], // 3335 N Lakewood: corner bay, green cornice, white roof railing, corner entry on post
  [-971.8, -2524.4, '10n26412650-0800-4-3d11-10--2', { gable: [7.2, 10.5, 1] }], // 3336 N Lakewood: arched gable window, small balcony over the door, pink shingled gable
  [-929.9, -2523.6, '10j2a410650-2214-c-3dg1-20--2'], // 3337 N Lakewood: small green roof over double doors, second gable, white stairs
  [-973.1, -2531.6, '20529000121-020404-3d2--00--3', { high: 9.101 }], // 3338 N Lakewood: arched windows with stone caps, three brick panels in parapet
  [-931.4, -2532.3, '10n2c210650-1224-4-3d02-00--4'], // 3339 N Lakewood: long pale wooden stairs, broad gable over the bay
  [-973.7, -2538.9, '20539001040-082405-3d1--00--2', { high: 11.2 }], // 3340 N Lakewood: arched stone porch on paired columns, big arched top window
  [-925.9, -2539.6, '30c27200021-0804-4-3d2--10--3'], // 3341 N Lakewood: small red brick inlays, parapet with openings, stone gate posts
  [-978.6, -2552.1, '610-2101550-05-0-4-3d0--00--4', { roof: 0xdcdad3 }], // 3344 N Lakewood: unfinished building, four roof dormers, tall stair window at right
  [-929.7, -2547.5, '10k26410650-1224-4-3d02400--4', { gable: [7.9, 11.6, 2] }], // 3345 N Lakewood: green door, white lacy porch with shingled roof
  [-926.4, -2554.9, '20027038121-080504-3d0-e00--3'], // 3347 N Lakewood: curved iron balcony, broad limestone band, brown wooden doors
  [-926.5, -2562.4, '20026002021-080404-3d0--10--3'], // 3349 N Lakewood: arched ground openings, parapet with balusters, flower urns
  [-926.5, -2570.4, '20625002262-080404-3dh--10--1', { high: 8.801 }], // 3351 N Lakewood: tall arched middle window over two floors, patterned slate roof
  [-941.9, -2840.9, '40135012030-250404-3f0--00--4', { roof: 0xdcdad3, round: true, kind: 'courtyard' }], // 3503-3505 N Lakewood: balustraded terraces on two brick wings, open court between
  [-980.9, -2450.2, '20428000021-082c04-3d2--00--3', { roof: 0xc3c0b8 }], // 3312 N Lakewood Ave: white columned porch, black roof terrace railing, stone base
  [-928.8, -2577.5, '20236005021-020404-3d1--10--2', { roof: 0xdcdad3 }], // 3355 N Lakewood Ave: pale stucco top floor, large black grid windows
  [-765.9, -1465.3, '5004-000030-05-00273d0--00--6', { roof: 0xc3c0b8 }], // 2815 N Lincoln Ave: black iron balconies stacked in the recessed centre
  [-1030.1, -1660.5, '5044-005000-08-002-3d1--00--2', { roof: 0xc3c0b8 }], // 2930 N Lincoln Ave: big square grid windows in pale frames, dark glazed ground floor
  [-1096, -1729.7, '5093-105500-08-002-3d0--00--1', { roof: 0x757371 }], // 2962 N Lincoln Ave: wide loggia opening on second floor, single square opening above
  [-108.9, -1642.5, '400320000122152804-3e8--00--7', { round: true }], // 852-2909 N Mildred: pale stone ground floor under brick, small stone porch
  [-137.9, -1533.5, '40432002521-12-104-2y0--00--4', { roof: 0xdcdad3 }], // 2834-2840 N Mildred: thin stone bands, corner building
  [-105.9, -1553.6, '20531002330-081014-2y0--00--1'], // 2843 N Mildred: small stone diamonds, stone ornament on parapet, curved door hood
  [-143.9, -1563.3, '10j27415650-0804-c-2y12-00--2'], // 2846 N Mildred: large windows with transoms, brown steps
  [-153.6, -1593.9, '40141011530-050904-2y0--00--5', { roof: 0xdcdad3, round: true }], // 2854-2858 N Mildred: stone door frame, stone band above ground floor
  [-109, -1578.9, '20041010000-020004-3e0--00--3', { roof: 0xdcdad3 }], // 2855 N Mildred: arched top middle window, french windows, high blank parapet
  [-188.6, -1638.1, '70541011530-050004-3e0--00--3', { roof: 0xdcdad3, kind: 'courtyard' }], // 2900-2914 N Mildred: stone door frame, corner building with shops on the side
  [257.3, -1455.1, '5068-105500-05-002-3e0--00--3', { roof: 0xdcdad3, round: true }], // 2800 N Orchard: tower set back on a one floor base with pointed arch windows
  [253.9, -1498.3, '20041018070-020005-3e0--10--2', { high: 15.7, roof: 0xc3c0b8 }], // 2822 N Orchard: narrow arched windows, iron balcony rails, roof terrace with stone finials
  [255.9, -1517.3, '30e37000021-1824-4-3e0--00--4'], // 2824 N Orchard: dark wooden porch, low brick front wall
  [251.3, -1506.7, '30e36000021-1824-4-3e0--00--4', { roof: 0xdcdad3 }], // 2828 N Orchard: dark wooden porch, low brick front wall
  [245.9, -2067.7, '10s22411650-0--0-4-1z01-00--1'], // 3124 N Orchard: white panelled box bay on ground floor
  [295.6, -3224.3, '40441010370-0-0004-3d0--00--8', { roof: 0xdcdad3, kind: 'courtyard' }], // 3638-3648 N Pine Grove: iron balconies in two columns, stone-framed doors
  [240.5, -3305.9, '40635001040-250404-3d0--00--4', { roof: 0xdcdad3, round: true, kind: 'courtyard' }], // 3700-3702 N Pine Grove: recessed balconies on both sides, arched stone doorway, dark cornice
  [229.6, -3335.1, '40441015500-056004-3d0--00-89', { roof: 0xdcdad3 }], // 3710 N Pine Grove: long building, dark blue awning, many thin posts on the roof
  [181.3, -3365.9, '40435301300-020404-3d0--00--3', { roof: 0xdcdad3, kind: 'courtyard' }], // 3720-3728 N Pine Grove: patterned brick top, door at pavement level
  [276, -3406.4, '400410110502250814-3dc--00--6', { roof: 0xdcdad3, round: true }], // 3727-3729 N Pine Grove: limestone ground floor, two stone-edged gables, carved shield
  [255.4, -3413.4, '20035010030-151404-3d0--00--7', { roof: 0xdcdad3 }], // 3731-3733 N Pine Grove: two tower bays with battlements, tiled door roof
  [199, -3388.9, '20422305500-0--004-3d0--00--2', { roof: 0xdcdad3 }], // 3732 N Pine Grove: bare ivy on front, set-back boarded top floor, high brick wall
  [184.2, -3398.1, '40c41202530-0500-4-3d0--00--4', { roof: 0xdcdad3, round: true }], // 3734-3738 N Pine Grove: flat stone piers, stepped parapet, side door
  [249, -3427.2, '20235000030-151404-3d0-400--7', { roof: 0xdcdad3 }], // 3737-3739 N Pine Grove: two tower bays with battlements, green tiled door roof
  [161.4, -3422.9, '70635102350-080404-3d1--00--2', { roof: 0xdcdad3, kind: 'courtyard' }], // 3740-3750 N Pine Grove: two shallow gables in parapet, door at pavement level
  [140, -3566.7, '40841400050-150004-3d0--00--9', { roof: 0xdcdad3, kind: 'courtyard' }], // 3812-3814 N Pine Grove: two towers with balustrades, red tile roof strip, white panels
  [97.9, -3730.3, '406420115---0--904-380--00--2', { roof: 0xdcdad3, kind: 'courtyard' }], // 3912-3928 N Pine Grove: stone band over the ground floor, dark window surrounds
  [206, -3777.9, '20427010050-0--404-382--01--3', { roof: 0xdcdad3, hip: [7.4, 12, 0] }], // 3939 N Pine Grove: large dormer, stone scroll capitals at corners, small framed middle window
  [-718.5, -2044.6, '20035010030-120404-3dg--00--4'], // 3111 N Racine
  [-714, -2053.4, '10x26410650-1224-4-3d00-20--4'], // 3113 N Racine: white porch with pointed roof, stone stairs
  [-712.8, -2060.9, '10j28602450-0214-4-3d10020--2'], // 3117 N Racine: red door, yellow pediment over the door, dark green base
  [-716.6, -2067.5, '20b36500030-123404-3d0--40--4'], // 3119 N Racine: raised parapet over the bay, balcony on the porch
  [-715.3, -2076.4, '10k2a610650-1224-4-3d01000--4'], // 3121 N Racine: red doors, ornate dark porch, green panels under the bay
  [-716.2, -2104.4, '201370110---081404-1i0-a20--3', { roof: 0xdcdad3, round: true }], // 3131 N Racine: white pedimented door at the side, small balcony in the middle
  [-722.4, -2317.4, '20038012050-080c05-3d0--10--3', { roof: 0xc3c0b8, high: 12.501 }], // 3233 N Racine: wide middle windows, pale stone base, narrow side windows
  [-721.4, -2332.8, '20232000221-0--004-3d0--00--4'], // 3239 N Racine: arched windows, curved stone balcony at right
  [-771.2, -2345, '207321500122---104-1z0--00--2'], // 3242 N Racine: darker brick bands
  [-772.4, -2360.8, '200-2002021-0--104-1z0--00--1', { upper: 0x8f9190, sashes: '3' }], // 3248 N Racine: pale stone bands, roof terrace, set back top floor in grey shingles
  [-770.5, -2391.5, '10k2e330650-2214-c-2y01e00--2'], // 3258 N Racine: corner house, two orange-brown doors, brick garden floor
  [-752.7, -1506.5, '10s22512650-0810-4-3d11-00--2', { roof: 0xdcdad3, gable: [8.9, 12.6, 1] }], // 2832 N Racine Ave: white picket fence, dark carved window caps
  [-753, -1514.1, '10p294--550-0810-c-3d01-00---', { roof: 0xdcdad3, gable: [8.9, 12.6, 1] }], // 2834 N Racine Ave: boarded windows, burnt roof edge, concrete stairs
  [-733.7, -2933.3, '204370---21-0-5504-3d0--00---', { roof: 0xc3c0b8 }], // 3537 N Racine Ave Unit 1: deep loggias with brick posts, pale stone bands
  [-79.6, -2907.8, '203420020------004-1z0--00--2', { roof: 0xc3c0b8 }], // 3520 N Reta: tall stacked windows with dark frames
  [-543.8, -1571.7, '401353100122120404-3e0--10--8', { roof: 0xdcdad3, round: true }], // 2848-2852 N Seminary: third bay in the middle, two arched entrances, corner building
  [-506.8, -1629.1, '40735101300-050404-3e0--00--5', { roof: 0xdcdad3, round: true }], // 2901-2911 N Seminary: arched stair windows over the door, small gable in parapet
  [-544.9, -1630.7, '40735002030-050404-3e0--00--7', { roof: 0xc3c0b8, kind: 'courtyard' }], // 2904-2910 N Seminary: recessed middle under green tiles, projecting wings, stone panels in parapet
  [-545.6, -1661, '205-2011550-0--004-3g0--00--2', { hip: [5.8, 7.2, 2] }], // 2914 N Seminary: high wooden fence in front
  [-553.2, -1682.7, '20412011550-0--004-3g0--00--2'], // 2926 N Seminary: row house, reddish roof, chimney, wooden fence and hedge
  [-546, -1682.9, '204-2011550-081004-3g1--00--2'], // 2928 N Seminary: row house, reddish roof, small white hood, hedge
  [-555.5, -1869.4, '10r274005---0810-5-3g2-a00--2', { high: 8.301 }], // 3016 N Seminary: right part white around the door, black metal hood, iron fence
  [-511.6, -1879.2, '10j28412650-0200-4-3g00300--1'], // 3019 N Seminary: wide lattice window on ground floor, yellow door, iron gate
  [-559.3, -1899.4, '204390020---080504-3g0--10--1', { roof: 0xc3c0b8 }], // 3026 N Seminary: stone bands between floors, iron fence
  [-559.3, -1907, '204390020---080504-3g0--10--1'], // 3030 N Seminary: stone bands, wide window beside the door
  [-556.8, -1931.1, '10o31410650-0800-4-3g20a00--2'], // 3036 N Seminary: dark blue ground floor, white door
  [-511.7, -1977, '60k231185---0210-5-3g0--00--2', { high: 8.201 }], // 3053 N Seminary: arched hood over the door, tall window group with balcony railing
  [-510.3, -1989.2, '402414101122350804-3gc--10--8', { roof: 0xdcdad3, round: true }], // 3055-3057 N Seminary: corner turret, slanted bay at right, white stone ground floor
  [-514.5, -2046.4, '20721412062-050004-3g0-a00--3', { roof: 0xdcdad3, sashes: '3 2 3', high: 8.201 }], // 3111 N Seminary: paired white dormers on both sides, stair windows between floors, iron fence
  [-515.4, -2058.1, '10j2c412650-2204-c-3g01-10--2'], // 3113 N Seminary: white stairs, bay with own small roof, garden flat
  [-560.8, -2062.2, '10v2c410650-1824-4-3g03-00--4'], // 3114 N Seminary: tan shingles in gable, white porch stairs, garden door below
  [-563.3, -2088.3, '20035018030-050504-3g0--10--6', { roof: 0xdcdad3 }], // 3122-3124 N Seminary: symmetric twin, small iron balconies, recessed middle, stone bands
  [-566.8, -2116, '20632010021-22-004-3g0--00--4', { roof: 0xdcdad3 }], // 3132 N Seminary: top of the bay in pale panels, four windows in a row
  [-517.9, -2180.6, '5063-014500-0--1022380--00--6', { roof: 0xdcdad3, round: true, kind: 'industrial' }], // 3157-3159 N Seminary: carved ornaments under roof, wide window bands
  [-514, -2239.9, '4063-014521-0--102-380--00--6', { roof: 0xdcdad3, sells: 'furniture' }], // 3201 N Seminary: wide window bands between brick pillars
  [-566.4, -2244.1, '10o23410650-0800-c-3g20000--3'], // 3208 N Seminary: two red doors with fanlights, small gabled entry to basement
  [-570.1, -2251.7, '2002b6------08-404-3g0-100---'], // 3210 N Seminary: long wooden stairs, green and cream panels under the bay
  [-565.4, -2266.3, '30d38500021-1824-4-3g0--00--4'], // 3216 N Seminary: heavy dark cornice, twin of the right neighbor
  [-520.4, -2269.5, '200330000122020004-3g2--10--3'], // 3217 N Seminary: tall windows, stone sills, clipped hedges in front
  [-565.9, -2274.4, '30d39000021-1205-4-3g0--00--4'], // 3218 N Seminary: rough stone bands, wide stone stairs
  [-566.7, -2283.1, '20038002021-080d05-3g8--10--3', { high: 11.7 }], // 3220 N Seminary: stone ground floor bands, small balconies in middle
  [-518.5, -2280.1, '30c39505530-0504-4-3g0--10--3', { roof: 0xdcdad3 }], // 3221 N Seminary: symmetric, open loggias each side, brick side strips
  [-565.3, -2289.9, '10u25410650-0810-4-3g21020--3'], // 3224 N Seminary: red door under white pediment, white window frames
  [-567.4, -2297.8, '20037005000-080104-3g0--10--3'], // 3226 N Seminary: stone stripes in brick, large middle windows with iron balconies
  [-569, -2304.3, '20537005021-080404-3g0--10--1', { roof: 0xc3c0b8 }], // 3228 N Seminary: deep loggia on second floor, set back top floor
  [-570, -2312.4, '20035010050-120204-3g02a00--4', { roof: 0xdcdad3, gable: [10.9, 14.1, 4] }], // 3230 N Seminary: white door, bay with stone cap below the gable, stone quoins
  [-569, -2327.7, '20037012050-020404-3g00-10--3', { roof: 0xdcdad3, upper: 0x8c4a40 }], // 3236 N Seminary: stone gable, small side windows, red panels on top floor
  [-521.7, -2329.2, '201380020---020404-3g0--00--3', { roof: 0x9c9a95 }], // 3237 N Seminary: stone piers beside the middle windows, iron stairs
  [-570.7, -2336, '200380--050-086804-3g01-00-7-', { roof: 0xc3c0b8, gable: [10.4, 13.6, 180] }], // 3238 N Seminary: small blue awning, pale stone base
  [-567.8, -2345, '20138011050-080404-3g00-10--3', { roof: 0xc3c0b8 }], // 3240 N Seminary: many small panes, stone gable, tiny windows over the door
  [-566.4, -2351.2, '20338700021-186404-3g0--00--4'], // 3242 N Seminary: black window frames, dark double door
  [-567, -2358.6, '20027011050-080504-3g12-10--2'], // 3246 N Seminary: carved white bargeboards, stone bands, stone framed entrance
  [-570.7, -2365.6, '20032018050-08-804-3g01-00--3', { roof: 0xc3c0b8, gable: [11.2, 14.3, 180] }], // 3248 N Seminary: french windows in the middle, narrow side windows, pale stone base
  [-567.1, -2373.9, '20127010021-18-504-3g0--00--4'], // 3250 N Seminary: pale stone band under the parapet, red leaved tree
  [-570.8, -2380.2, '200370---21-085404-3g0--00---'], // 3252 N Seminary: deep loggias with brick posts, top floor set back
  [-521, -2385.9, '20431011000-0--004-3g0-400--2', { roof: 0xdcdad3 }], // 3255-3257 N Seminary: green framed garden doors, wide middle floor windows
  [-567.6, -2389.9, '10v29202650-0224-c-3gh1-40--2', { gable: [8.1, 11.5, 2] }], // 3256 N Seminary: two door porch with balcony on top, dormer to the left
  [-522.3, -2486.3, '20636005021-020004-3g0--10--1', { roof: 0x9c9a95 }], // 3321 N Seminary: deep loggia with iron railing, set back top floor
  [-523.3, -2497.8, '200370--0---0-5504-3g0--00---', { roof: 0xc3c0b8 }], // 3323-3325 N Seminary: wide double front with loggias, pale stone bands
  [-524.5, -2509.1, '20036002021-080804-3g1--10--2'], // 3329 N Seminary: wide window with iron balcony, stone ground floor frames
  [-524.6, -2516.6, '20032002021-08-804-3g1--00--2'], // 3331 N Seminary: wide window with iron balcony, stone ground floor frames
  [-524.8, -2524.4, '20038012021-080004-3g0--10--3'], // 3333 N Seminary: wide middle windows between brick piers
  [-523.9, -2571.8, '30c25251521-0514-4-3g0--00--5', { roof: 0xdcdad3, high: 8.401 }], // 3351 N Seminary: roof terrace with pergola, projecting stair tower in middle
  [-569.9, -2583.7, '205350100122182004-3g0--00--4'], // 3352 N Seminary: stepped top over bay, keyed stone lintels, bricked ground window
  [-524.7, -2585.7, '2003a000030-020405-3g2--10--3', { high: 11.8 }], // 3353 N Seminary: curved stone stairs, keyed stone round windows
  [-574.2, -2591.8, '2063c110021-120404-3g0--00--4', { roof: 0xdcdad3 }], // 3356 N Seminary: small pediment on bay, wooden stairs
  [-530.8, -2592.2, '200350100---120c04-3g0--10--4'], // 3357 N Seminary: arched double door of light wood, stone base
  [-571.6, -2598.8, '201350100122122004-3d4--00--4'], // 3358 N Seminary: white pressed metal bay, arched ground window, white columns
  [-530.1, -2599.2, '5063-0100--338-102-3g4--00--4', { roof: 0xdcdad3, round: true }], // 3359 N Seminary: striped corner turret, dark brick ground floor
  [-580.6, -2629.1, '40842010570-0--014-3g0--00--4', { roof: 0xdcdad3, round: true, kind: 'courtyard' }], // 3400-3402 N Seminary: ornate parapet with shields, orange brick ground floor
  [-528.2, -2628.3, '20037011530-0--404-3d0--80--3', { roof: 0xdcdad3, round: true }], // 3401-3405 N Seminary: corner building, glass block basement windows
  [-574.2, -2641.8, '20135008050-080004-3g00-10--3', { gable: [10, 12.7, 1] }], // 3404 N Seminary: large arched window under gable, small iron balconies
  [-577.2, -2649.3, '20039010050-120404-3g02-00--4', { high: 12, roof: 0xa39885 }], // 3406 N Seminary: stone surround at the door, elevated tracks beside
  [-526.1, -2650.1, '20139015540-020405-3g1--00--2', { high: 10.6 }], // 3409 N Seminary: oval windows over door, grey left part, arch at top
  [-574.9, -2671.5, '20a35405521-020004-3g0--10--1'], // 3414 N Seminary: loggias on every floor, white stone sills, roof terrace
  [-530.8, -2672.2, '10j384005---12-4-4-3g0--00--4', { sashes: '1 B' }], // 3415 N Seminary: dark wooden stairs
  [-529.9, -2678.1, '203380000---020404-3g2-f10--3'], // 3417 N Seminary: wooden door, tall black windows, iron fence
  [-574.6, -2678.5, '10k21411650-0808-4-3g90a00--2'], // 3418 N Seminary: pale stone ground floor, white door
  [-575.5, -2686.8, '10r1a505550-0824-4-3g02-00--1'], // 3420 N Seminary: upright black boards, red brown wooden stairs
  [-530.1, -2687, '203380010---080404-3g1-f10--2'], // 3421 N Seminary: wooden door, floor high black windows, iron fence
  [-571.5, -2697, '20421512550-28-004-3d0--00--1'], // 3422-3424 N Seminary: black panelled bay with gable, rest a blank brick wall
  [-529.9, -2693.5, '30e39030021-1805-5-3g0--00--4', { roof: 0xdcdad3, high: 12.501 }], // 3423 N Seminary: rough stone bands, tall bay windows
  [-530.3, -2700.5, '10j22410650-3800-4-3g42-00--5', { roof: 0xa39885, round: true }], // 3425 N Seminary: corner turret with pointed brown roof, wood shingles in gable
  [-538.3, -2734.9, '500--0---21-05-002-3d0--00---'], // 3435 N Seminary: large blind window over grey door, ribbed brick piers
  [-569, -2744.5, '40435011021-020404-3d0--10--9', { roof: 0xdcdad3, kind: 'courtyard' }], // 3436-3444 N Seminary: long block, open balconies near the left
  [-568.3, -2773.3, '10o2540066231815-4-3g0-d20--5', { high: 8.301 }], // 3448 N Seminary: slate mansard, white pediment over black door, patterned bands
  [-540.8, -2777.3, '20235012021-080404-3g0--10--3'], // 3449 N Seminary: wooden porches on the left side, stair windows over door
  [-526.7, -2832.6, '404410110502180004-3f4--10--5', { roof: 0xdcdad3, round: true, kind: 'courtyard' }], // 3501 N Seminary: corner block, stone keyed windows, reddish ground floor
  [-573.6, -2867.1, '209-1103500-080004-3g0--10--2', { roof: 0xc3c0b8, round: true }], // 3504-3522 N Seminary: long low block, middle part stands out, box on the roof
  [-530.6, -2844.7, '20837015500-0-5404-3g0--00--1', { roof: 0xc3c0b8 }], // 3505 N Seminary: modern stacked brick balconies like boxes, chimney at the left
  [-534, -2851.7, '20728110521-122404-3g0--00--4'], // 3507 N Seminary: unpainted wooden porch and stairs with lattice
  [-531.4, -2858.6, '20a3a5025---080c04-3gh-a00--1'], // 3511 N Seminary: open iron stairs, pale stone base with white garden door
  [-535.7, -2872.9, '20039012050-020c04-3gh2710--2', { roof: 0xdcdad3 }], // 3515 N Seminary: pale stone base, blue door, stone stairs
  [-534.7, -2882.7, '10j29410650-1224-4-3g01-00--4'], // 3519 N Seminary: shingled porch roof, pink railing, lattice under porch
  [-538.8, -2898.7, '10k28410650-0240-4-3gg1-00--3'], // 3525 N Seminary: half round attic window, side wing at left, white stairs
  [-527.6, -2735.7, '200120---21-0--804-3d0--00---'], // 3435 N Seminary Ave: flat brick panels in the wall, pale stone base
  [-569.3, -2396.4, '20537005021-020404-3g0--10--1', { roof: 0xdcdad3, round: true }], // 3258 N Seminary Ave 2: top floor set back, open balcony on second floor
  [-342.5, -1518.1, '10o3150061200800-5-372-000--3', { high: 11.2, round: true }], // 2834 N Sheffield: grey board wall on ground floor, red door
  [-343.7, -1526.6, '30d350100---1804-4-370-e10--4', { roof: 0xdcdad3 }], // 2836 N Sheffield: lattice windows, heavy brown double door
  [-344.3, -1535.2, '200367000---180c04-378--10--4', { roof: 0xdcdad3 }], // 2838 N Sheffield: brown stone ground floor, carved door frame
  [-347.9, -1542.9, '30e36000021-1205-4-370-710--4', { roof: 0xdcdad3 }], // 2842 N Sheffield: rough stone stripes, blue door
  [-342.9, -1551.1, '10o24411650-1250-4-3700700--4', { roof: 0xc3c0b8 }], // 2844 N Sheffield: shingled balcony front, blue door, temple like gable
  [-349, -1563.1, '200370--0---055404-370--00---', { roof: 0xc3c0b8 }], // 2846-48 N Sheffield: double front with loggias on both sides of the entrance
  [-279.2, -1569, '401--002070-02-013-3e0--80--4', { high: 15.4, roof: 0xdcdad3, round: true, kind: 'industrial' }], // 2847-2855 N Sheffield: stone keyed windows, glass blocks, diamonds in raised ends
  [-348.9, -1573.4, '20532411500-0--004-370--00--1', { roof: 0xc3c0b8 }], // 2852 N Sheffield: windows of right part stand half a floor lower, tan panel under top window
  [-349.1, -1581.1, '20733410500-0--404-370--00--2', { roof: 0xc3c0b8 }], // 2854 N Sheffield: plain front, white frames, iron fence
  [-348.6, -1588.9, '5043-010030212-102-3e4--00--7', { roof: 0xdcdad3 }], // 2858 N Sheffield: corner building, left bay dark, pale bands on bays
  [-350.3, -1628.8, '50b--5---00-08-002-3e0--00---'], // 2900 N Sheffield: low white box with glazed corner entrance and yard
  [-297.2, -1639, '50b--5---00-0--0022370--00---', { roof: 0xdcdad3 }], // 2909 N Sheffield: two low fronts, dark one left, white one right, terrace
  [-351.6, -1647.3, '20446102500-085004-370--00--1'], // 2910 N Sheffield: wide balconies with glass railings and wooden undersides
  [-354, -1658.2, '20047005030-050004-370--10--4', { roof: 0xdcdad3 }], // 2912-2914 N Sheffield: symmetric, deep loggias each side, recessed stair middle
  [-306.9, -1658.5, '500--003030-08-102-370--007-3', { roof: 0xdcdad3 }], // 2915 N Sheffield: blue painted shopfront, white band under stepped parapet
  [-307.1, -1666, '500--001421-05-00a1370--007-4', { roof: 0xdcdad3 }], // 2917 N Sheffield: blue shop window right, white overhanging cornice, terrace
  [-354.2, -1673.6, '20048005021-050004-370--10--4', { roof: 0xc3c0b8 }], // 2918-2920 N Sheffield: symmetric, deep loggias each side, set back top floor
  [-314.1, -1684.4, '5073-011512212-002-3e4--00--6', { roof: 0xdcdad3 }], // 2921-2925 N Sheffield: corner building, ground floor boarded up
  [-348.7, -1720.7, '30d3-500021318-0-213e4--00d-5', { roof: 0xdcdad3 }], // 2934 N Sheffield: arched window on top floor, black shop front
  [-311.8, -1751.6, '40135001521-080404-3e0--10--9', { roof: 0xdcdad3 }], // 2935-2951 N Sheffield: long plain block, arched stair window over door
  [-348.6, -1728.9, '30d--0---50-05-0-313e0--00---', { high: 6.4, roof: 0x9c9a95 }], // 2936 N Sheffield: stone gable with wide flat arch over glazed doors
  [-354.3, -1739.5, '20042008030-050804-3e8--10--5', { roof: 0xdcdad3 }], // 2940 N Sheffield: stone ground floor, loggias with pillars, balustrade on roof
  [-352.4, -1751.1, '20517315550-082004-3e02-00--1', { roof: 0xa39885 }], // 2944 N Sheffield: gabled wooden porch, finial on the steep gable
  [-355, -1762.3, '20042008030-050004-3e0--10--5', { roof: 0xc3c0b8 }], // 2946 N Sheffield: loggias with pillars, white balustrade on roof, stone lintels
  [-348, -1773.2, '30e3-500021318-0-283e4--00--4'], // 2950 N Sheffield: grey boarded bay, carved shell over top window
  [-301.5, -1789.1, '502--5---00-08-10223e0--00---', { roof: 0xdcdad3, round: true }], // 2953-2955 N Sheffield: painted orange with dark sign band and awnings
  [-358.8, -1943.8, '2093a112050-080004-3e01-10--3', { roof: 0xc3c0b8 }], // 3040 N Sheffield: tall white middle windows, high side stairs
  [-295.9, -1969.2, '2002e015521-020c04-3e1--10--2'], // 3049 N Sheffield: very high stairs to the second level, stone base
  [-314.5, -2333.6, '5002-011340-05-002-3e0--00--5'], // 3233-3235 N Sheffield: brick piers with stone knobs, curved middle parapet
  [-315.4, -2374.7, '204110---00-050004-3e0-a00---'], // 3247 N Sheffield: long low front, white roller door, dark windows
  [-329.9, -2991.7, '501--005570-05-002-3e0--00-42'], // 3551 N Sheffield: tan brick piers, round green awning, dotted brick panels
  [-331.9, -3085.4, '30c-9200000-2804-5-3e0--10--4', { high: 19.3 }], // 3617 N Sheffield: large glazed box on top floor, half of a twin
  [-332.1, -3095.2, '30c-9200000-2804-5-3e0--10--4', { high: 19.3 }], // 3619 N Sheffield: glazed box on top floor, arched ground window, twin
  [-336.7, -3289.8, '30c26210521-1224-5-3e0--40--4', { high: 8.601 }], // 3715 N Sheffield: balcony on the porch, red tile edge
  [-340.4, -3392, '30d26000062-1204-4-3e0--10--4', { roof: 0xdcdad3, high: 8.901 }], // 3749 N Sheffield: carved stone gable in the roof, stone balustrade balcony
  [-394.6, -3666, '60k2-50551200--0-223f0--00--5', { roof: 0xdcdad3, round: true }], // 3900 N Sheridan Road: row of dark windows between ornate brackets, green edge
  [-341.4, -3658.4, '400360000122120c04-3f0--10--8', { roof: 0xdcdad3, round: true }], // 3901-3909 N Sheridan Road: two equal blocks with gap, stone base, arched entrances
  [-404.7, -3695.3, '60j5-415500-22-0-2-374--00---', { roof: 0xdcdad3, round: true }], // 3920 N Sheridan Road: white boxes stand out over glass shops, yellow set-back walls, roof canopies
  [-340.7, -3776.2, '5022-505500-02-012-3f1--00--2', { roof: 0xdcdad3 }], // 3945 N Sheridan Road: very wide panes, white diamond in the brick
  [-1154.8, -1501, '30d3-0000--312-0-2-374--00---', { roof: 0xdcdad3, sells: 'restaurant' }], // 2832 N Southport: rounded corner over a cafe with terrace
  [-1117.2, -2014.9, '10o224--650----0-4-3800-00---'], // 3103 N Southport: front room with own low roof and wide window group, high hedge
  [-1172.9, -2137.3, '10s29410650-0804-4-3722-00--3', { roof: 0xa39885, gable: [7.6, 11.1, 1] }], // 3142 N Southport: small balcony over the raised door
  [-1115.6, -2168.8, '5062-5---00-08-0022370--00---'], // 3157 N Southport: upper wall a screen of open brickwork, glazed ground floor
  [-1116.3, -2312.6, '10k27410250-3524-4-3d0--00--3', { roof: 0xc3c0b8, hip: [7.4, 10.1, 1] }], // 3233 N Southport: corner tower with pointed roof, red middle part, balcony
  [-1101.4, -1526, '60n31400550-0--0-4-3721-00--2', { roof: 0xdcdad3, gable: [11.9, 15.6, 1] }], // 2841 N Southport Ave: tall plain gabled front on yellow brick ground floor
  [-1149.9, -1449.9, '205370--000-020404-370--10---', { roof: 0xc3c0b8 }], // 2816 N Southport Ave 3: recessed balconies one over the other
  [-1106.3, -1660, '5004-0--021-02-002-370--00---', { roof: 0xdcdad3 }], // 2919 N Southport Ave 3: tall narrow front with shop window on the ground floor
  [-1110.9, -1710.7, '60r4-205500-08-0-2-3d0--00--1', { roof: 0xdcdad3, sells: 'realty' }], // 2935 N Southport Ave 4A: black frame round the whole front, glass wall, recessed balconies at right
  [-213.2, -2281.9, '20049012000-080104-3f0--10--1', { roof: 0xc3c0b8 }], // 3217 N Wilton: wide middle windows, stone bands, steep stairs
  [-219.2, -2289.3, '20426411650-0514-4-3f01-00---', { upper: 0xdfd8c2, gable: [7.4, 10.6, 2] }], // 3221 N Wilton: brick ground floor under pale siding, iron fence
  [-230.1, -2929.3, '30e370000---1204-4-3f0--10--4', { roof: 0xc3c0b8 }], // 3531 N Wilton: round arched entrance, bare brick side wall
  [-230.7, -2944.3, '20142000021-0-0904-3f0--10--2', { roof: 0xc3c0b8 }], // 3535 N Wilton: open loggias across the front, pale stone bands and base
  [-230, -2951.9, '200420180---0--204-3f0--00--3', { roof: 0xc3c0b8 }], // 3537 N Wilton: cream corner quoins, small iron balconies
  [-241.2, -3072.4, '30c28210030-1224-4-3f0--40--4'], // 3611 N Wilton: battlements like a castle, stone porch with balcony
  [-282, -3087.1, '201370010---050404-3f0--10--2', { roof: 0xdcdad3 }], // 3614-3616 N Wilton: two wings around a deep entrance court, iron fence
  [-237.7, -3084.9, '30c37500530-1225-4-3f0--00--4'], // 3615 N Wilton: dark band under parapet, grey brick floor set back
  [-235.8, -3093.8, '30d32000021-1820-4-3f0--40--4'], // 3617 N Wilton: stone balustrade over the porch
  [-230.9, -3103.2, '20438300030-122404-3f0--00--4', { roof: 0xdcdad3 }], // 3619-3621 N Wilton: carved ornaments, keyed window frame, white columns
  [-283.6, -3101.5, '10o27511650-2224-4-3fh--00--3', { hip: [8.2, 11, 2] }], // 3620 N Wilton: gable over the bay, dark window frames, wooden stairs
  [-236.3, -3113.7, '20439000021-122404-3f0--00--4'], // 3625 N Wilton: black cornice, green porch roof, stone stairs
  [-283.6, -3119.1, '30d380000---1824-4-3f0--00--4', { roof: 0xc3c0b8 }], // 3626 N Wilton: rough stone, arched ground window, balustrade over the door
  [-236.1, -3120.7, '30d27000021-1524-4-3f0--00--6'], // 3627 N Wilton: three narrow windows with stone posts, green porch roof, stone balustrade
  [-283.7, -3129.4, '10v26411650-2804-4-3fh--01--2', { hip: [7.4, 11.1, 1] }], // 3628 N Wilton: gable with attic window over left part
  [-237.1, -3130, '20938000000-080404-3f0--00--4'], // 3629 N Wilton: tall windows in pale stone frames, dark grey brick, iron fence
  [-283.8, -3142.5, '20137000012218-504-3f0--00--4'], // 3632 N Wilton: broad pale stone bands, overgrown front garden
  [-236.9, -3139, '20045018000-021804-3f0--00--4', { roof: 0x9c9a95 }], // 3633 N Wilton: wide arched ground window, small iron balconies, stone base
  [-237.3, -3146.9, '20045008000-026805-3fg--00--4', { high: 14.2, roof: 0x9c9a95 }], // 3635 N Wilton: wide arched ground window, small iron balconies, rough stone base
  [-238.3, -3157.5, '200430080122226804-3f0--00-d3'], // 3639 N Wilton: black awning, stone base, wide arched ground floor window, iron balconies
  [-284, -3161.8, '20116412050-0--504-3f0--02--1', { hip: [4.4, 8.6, 180] }], // 3640 N Wilton: bungalow, white hipped dormer, arched basement window, white base band
  [-238.7, -3167.2, '2043c0200122122104-3f0--00--4'], // 3641 N Wilton: green wood porch, lattice under stairs, pale stone bands
  [-285.1, -3171.8, '200290152122082c04-3f1--00--2'], // 3642 N Wilton: big arched window, stone base, white columns
  [-235.4, -3178.4, '20235010030-122004-3f0--00--4', { roof: 0xdcdad3 }], // 3645-3647 N Wilton: bright painted brick, grey stone parapet, lacy wood porch
  [-284.4, -3180.9, '30d2700006221824-5-3f0--00--4', { sashes: 'B 1', high: 10.201 }], // 3646 N Wilton: dark slate roof over the bay, white porch column
  [-237.1, -3196.5, '20735010050-153404-3f0--20--8', { roof: 0xdcdad3 }], // 3651 N Wilton: wide symmetrical front, central stone portico, small pediment on top
  [-286.6, -3303.1, '20435002530-050414-3f0--10--3', { roof: 0xc3c0b8, high: 11.801 }], // 3718-3720 N Wilton: stone door frame, stone diamonds in brick
  [-238.9, -3314.2, '20431001040-020014-3f0--00--3', { roof: 0xc3c0b8, high: 11.201 }], // 3723 N Wilton: part of a long block, ivy round the door, stone diamonds
  [-239.1, -3321.9, '20431002030-280004-3f0--00--2', { roof: 0xc3c0b8, high: 11.201 }], // 3725 N Wilton: red panels between sunroom windows, ivy, lilac bush
  [-286.8, -3321.1, '10p-7415650-0840-4-3f0--00--1', { roof: 0xa39885 }], // 3726 N Wilton: hipped dormer with white balcony, white porch railings
  [-240, -3333.4, '20131002021-250004-3f0--00--4', { high: 11.201 }], // 3729-3731 N Wilton: pale stone door frame, sunroom bay with dark overhanging roof
  [-287.4, -3348.1, '20648508530-050404-3f0--10--5', { roof: 0xc3c0b8 }], // 3734 N Wilton: black iron balconies each side, taller stair tower in middle
  [-238.8, -3364.2, '206-2108070-080404-3f0--10--1', { roof: 0xdcdad3 }], // 3739-3741 N Wilton: two tall raised piers at the sides, iron balconies
  [-242.3, -3381.8, '20349008000-080504-3f0--10--3', { roof: 0xc3c0b8 }], // 3745 N Wilton: wide grid windows with iron balconies, pale stone bands
  [-240.4, -3391.8, '200490080---080c04-3fg--10---', { roof: 0xc3c0b8 }], // 3749 N Wilton: tall iron-railed windows, stone base, broad stone stairs
  [-241.7, -3399.1, '20243008000-021104-3fg--20--3', { roof: 0xdcdad3 }], // 3753 N Wilton: dark small gable over the door, pale stone bands, iron balconies
  [-239.1, -3410.1, '20249008000-081104-3f0--20--3', { roof: 0xc3c0b8 }], // 3755 N Wilton: dark small gable over the door, pale stone bands, iron balconies
  [-245.4, -3424.9, '203420--000-050404-3f0--10---'], // 3759-3761 N Wilton: wide block, central stone stairs, open lawn with fence
  [-247.1, -3436.4, '203490--000-050404-3f0--10---', { roof: 0xc3c0b8 }], // 3763 N Wilton: deep balconies on both sides, central stone stair, iron fence
  [-286, -3495.3, '20421012300-050104-3f0--00--5'], // 3806 N Wilton: long plain front, raised band between floors
  [-286.1, -3502.6, '5042-310300-02-00263f0--00--5'], // 3810 N Wilton: arched door with keystones, metal ornaments on wall
  [-247.5, -3504.8, '201310080---050904-3f0--10--2'], // 3811 N Wilton: stone base and bands, recessed balconies at both sides
  [-286.3, -3509.6, '5042-310300-08-00263f0--00--4'], // 3812 N Wilton: corner entrance, chimney on the parapet
  [-247.3, -3527.4, '200350100---180c04-3f0--10--5'], // 3817 N Wilton: pale stone base, thin stone string courses
  [-288.1, -3532.9, '30d28510221-1824-5-3f0--00--4', { high: 10.4 }], // 3818 N Wilton: row house, arched upper window, ivy on porch
  [-246.8, -3538, '30d370000---1824-4-3f0--00--4', { roof: 0xdcdad3 }], // 3821 N Wilton: stone balustrade over the entry, rough stone
  [-287.2, -3539.6, '30d28510221-1824-5-3fg--00--4', { high: 9.7 }], // 3822 N Wilton: row house, black cornice, arched upper window, brick gate posts
  [-289.1, -3551, '10j13410650-1820-4-3f0--20--4', { hip: [4.8, 8.5, 4] }], // 3824-3826 N Wilton: bay with tall pointed shingle gable, grey porch roof
  [-246.6, -3548.7, '30e360000---1504-4-3f0--00--8', { roof: 0xdcdad3 }], // 3825 N Wilton: carved pediment over the central door, wide stone stairs, iron fence
  [-248, -3557.2, '30d37000021-1224-4-3f0--00--4'], // 3827 N Wilton: dark porch roof, leaded transom in the ground floor window
  [-289.3, -3563.7, '10o12411650-0--0-4-3f0--00---'], // 3828-3830 N Wilton: round vent in the gable, large spruce in front
  [-249.4, -3568.9, '30d38010021-1524-4-3f0--00--4', { roof: 0xdcdad3 }], // 3831-3833 N Wilton: pair of greystones, small gable over the bay, ivy
  [-289, -3596, '40435000040-150404-3e0--10--8', { roof: 0xdcdad3, round: true, kind: 'courtyard' }], // 3834-3844 N Wilton: curved tops over both bays, stone framed arched door
  [-219, -2334.8, '20548502521-020d04-3f0--00--1', { roof: 0xa39885 }], // 3235 N Wilton Ave 2: wide window band on each floor, iron fence, pale stone base
  [-721.8, -2394.5, '204370--0---0-5504-380--00---', { roof: 0x9c9a95, round: true }], // 3259 Racine Unit 2: brick-pier balconies over each other with pale stone bands
  [260.1, -3091.6, '20041018340-056004-3d0--00--4', { roof: 0xdcdad3, kind: 'courtyard' }], // 632-644 W Addison: two wings round a court, round parapet tops, iron balconies
  [274.1, -3027.3, '40735011350-052404-3d0--00--2', { roof: 0xdcdad3, kind: 'courtyard' }], // 633-639 W Addison: two wings round a court, red tile roof over gate
  [-306.5, -3056.6, '406--000021312-002-3d4--00--9'], // 944 W Addison: row of three bays over shops, blue shop trim
  [-338.5, -3045.9, '30e3-005521-0--0-213f0--00-73'], // 952-956 W Addison: open top floor terrace behind square openings, blue awnings, corner sign tower
  [-550.1, -2992.6, '5042-501500-08-00213f0--00d-4'], // 1059 W Addison: long corner building, large billboard on the roof, black shopfront
  [-647.8, -2996.8, '503--5--5---05-102-3d0--00---'], // 1119 W Addison: ribbed windowless upper wall, dark brick band over shopfront
  [-655.3, -2994.6, '503--5055---0--102-3d0--00--1'], // 1121 W Addison: ribbed wall beside large blue glass, dark brick band
  [-670.5, -2992.3, '20035018030-080805-3d0--00--2', { high: 11.8 }], // 1125 W Addison: iron rails at double glass doors, stone base, stepped parapet
  [-692.9, -2986.4, '200-7413550-0--404-3d0--00--2', { roof: 0xc3c0b8 }], // 1133 W Addison: steep front gable with paired window, white rake boards
  [-730.8, -2983.7, '20332008021-02-804-3d8--00--2', { roof: 0xc3c0b8 }], // 1147 W Addison: iron balconies, pale stone ground floor
  [-794.1, -2988.3, '30d28001030-1824-4-3f0--40--2'], // 1207 W Addison: stone balustrade over porch columns, notched parapet
  [-802.5, -2987.6, '201-3012030-280404-3d0--00--5'], // 1211 W Addison: castle like notched parapet, pale stone door frame
  [-809.9, -2986.8, '201-3012030-220404-3dh--00--4'], // 1213 W Addison: castle like notched parapet, pale stone door frame
  [-817.8, -2987.1, '201-3012030-220404-3d0--10--2'], // 1215 W Addison: battlements on the parapet, stone door frame, projecting middle bay
  [-825.1, -2986.4, '30d29000021-1824-4-3f0--20--4'], // 1217 W Addison: small pediment on stone porch, twin house at the right
  [-0.9, -2438.9, '202370000------404-380--00---', { roof: 0xdcdad3 }], // 814 W Aldine: dark brown brick base under orange brick
  [-10.8, -2447.1, '20543008021-020004-380--10--2', { roof: 0xdcdad3 }], // 818 W Aldine: deep stacked balconies with stone rails, open roof parapet
  [-115.8, -2442.6, '200380100122020404-3f2--10--3'], // 852 W Aldine: round arched top windows, wide arched ground window
  [-138.1, -2444.1, '20447008021-081404-3f0--20--3', { roof: 0xdcdad3 }], // 860 W Aldine: small dark hood over door, stone stair walls
  [271.8, -2019.1, '406410023---220004-1z0--00--4', { roof: 0xdcdad3 }], // 658-660 W Barry: pale stone door frame, barred ground windows
  [200, -1948.6, '407-70003------504-1i0--00---', { roof: 0xdcdad3, kind: 'courtyard' }], // 717-727 W Barry: pale stone sill band all along, black frames
  [-78.9, -1985.8, '40037011121-0--404-380--00--8', { roof: 0xdcdad3, kind: 'courtyard' }], // 829-865 W Barry: two equal blocks with a narrow gap between
  [-45.6, -2042.7, '20627161500-020404-380--00--1'], // 832 W Barry: red double windows with iron flower balconies, blank wall, brick garden wall
  [-62.9, -2034.4, '10k2a410650-0220-4-3800-00---'], // 838 W Barry: small porch with spindle frieze, long white-railed stairs, iron fence
  [-70.1, -2033.8, '20028705050-181404-38h--00--3'], // 840 W Barry: red tile entry roof, carved brick, red iron fence
  [-78.7, -2044.2, '30d38001021-1224-4-380--00--4', { roof: 0xdcdad3 }], // 842 W Barry: wide stone porch with columns, iron balcony above
  [-85.5, -2038.9, '30d39010021-1824-4-380--40--4', { roof: 0xdcdad3 }], // 846 W Barry: rough stone, stone balustrade over porch columns
  [-93, -2038.9, '30d39000021-1224-4-380--00--4', { roof: 0xdcdad3 }], // 848 W Barry: rough stone, stone balustrade over thick porch columns
  [-238.1, -2034.4, '20032000021-18-104-380--00--4'], // 930 W Barry: dark red cornice, pale stone bands, iron fence
  [-245.9, -2036.4, '20342008500-0--204-380--00--1', { roof: 0xa39885 }], // 932 W Barry: narrow tower, pale quoins, round windows on cut corner
  [-299.8, -2035.6, '200420--000----104-380--00---', { roof: 0xc3c0b8 }], // 950 W Barry: pale stone bands, iron fence
  [-307.4, -2035.3, '20842028550-0-0004-3801-10--3', { gable: [13, 16.2, 92] }], // 952 W Barry: half round window in gable, green frames and balconies
  [-557.4, -1990.5, '20741110530-020104-3g0--00--3', { roof: 0x9c9a95, round: true }], // 1101-1103 W Barry: coloured tile band in parapet, small iron balconies
  [-573, -2026.9, '10y27410650-1854-4-3801-00--3', { gable: [8.7, 12.2, 92] }], // 1108 W Barry: sage shingles between bay floors and in gable, white picket fence
  [-584.2, -2034.5, '10k274--6---02-0-4-380--00---'], // 1110 W Barry: white wooden stairs, small metal roof over the bay
  [-591.8, -2026.3, '10s2c4--650-08-4-4-3801-00---'], // 1114 W Barry: brown wooden stairs, brick basement, white picket fence
  [-593.7, -1985.3, '201314000--2280804-384--10--3'], // 1115 W Barry: white wooden oriel, grey stone base
  [-601.9, -2027.5, '10k19412650-0244-4-3802-00--1', { gable: [6.4, 11, 92] }], // 1116 W Barry: metal porch roof, brackets under eaves, white picket fence
  [-612.5, -2029.1, '10l2a411650-2214-4-3802-00--1'], // 1120 W Barry: brown roof edges, side dormers, brick base
  [-623.3, -2027.4, '10u28411650-0820-4-2yh0-20--2'], // 1124 W Barry: small gable on porch roof, white picket fence
  [-659.6, -2027.1, '10n28202650-082c-4-3810-00--2'], // 1136 W Barry: shingles in the gable, shingle roof between floors, stone base
  [-666.8, -2026.9, '10j1f412450-0244-4-3803-00--1', { gable: [6.7, 10.9, 91] }], // 1138 W Barry: fishscale shingles in gable, long white stairs
  [-673.8, -2020.4, '20431411550-0200-4-3811-00--2', { upper: 0xe0dfd9 }], // 1140 W Barry: pale brick ground floor, triangular window in gable
  [-681.9, -2026.1, '10k29411650-0244-4-3810-00--2'], // 1142 W Barry: white porch railing, small house beside alley
  [-695, -1988.3, '10j21410650-0800-4-3800-00--6'], // 1147 W Barry: long side wing with flat roof, brick chimney base
  [-797.7, -2021, '203380--000-083404-380--00---'], // 1214 W Barry: brick-pier porch with stone caps, corner at an alley
  [-796.5, -1979.5, '20137002500-020404-380--10--1'], // 1215 W Barry: deep balconies between brick piers, top floor set back
  [-806.1, -2024, '10n29412650-2214-c-3841-00--2'], // 1216-1218 W Barry: dark shingles in gable, white stair rails
  [-805, -1979.3, '10o2d412650-2814-c-3800-20--2', { gable: [7.9, 11.3, 91] }], // 1217 W Barry: half round window in small gable, long dark stairs
  [-812.5, -1978.2, '10n28410650-1851-c-3802-00--4', { gable: [7.4, 10.9, 91] }], // 1221 W Barry: brown shingle bands, round vent in gable, upper porch
  [-829.1, -2025.6, '10j25411650-2204-4-3801-10--2', { gable: [7.4, 10.6, 91] }], // 1224 W Barry: black metal balcony over door, side dormer
  [-827.6, -1977.8, '10j2d412650-2814-4-3801-00--2'], // 1225 W Barry: shingled hood over the door, long blue-grey stairs
  [-836.7, -2021.8, '10n2e415650-2204-c-3803-10--2', { gable: [8.4, 11.9, 91] }], // 1228 W Barry: round topped windows, balcony over doors, long stairs
  [-835.5, -1977.7, '10j224--650--8-0-4-3801-00---'], // 1229 W Barry
  [-843.1, -1979.1, '10w19412650-0864-4-3801-00--1', { gable: [5.1, 8.7, 91] }], // 1231 W Barry: metal awning over door, small cottage
  [-851.6, -2021.6, '10p2c2--650-0814-4-3801-00---', { gable: [7.6, 8.9, 92] }], // 1232 W Barry: cream bay with leaded upper sashes, long stairs
  [-850.5, -1977.7, '10o1a411650-0824-4-3802700--1', { gable: [6, 9.6, 91] }], // 1233 W Barry: half round window in gable, blue door, white stairs
  [-859.3, -2023.9, '10p28400650-1214-4-3840-20---', { gable: [7.1, 8.3, 92] }], // 1234 W Barry: small gabled hood over the door, tiny square window above
  [-857.9, -1975.8, '10o31411650-1810-4-3801-00--4', { gable: [9.6, 11.4, 92] }], // 1235 W Barry: half round window on top floor, crossed panels in bay
  [-867, -2019.7, '10k264--6---0224-4-380-300---'], // 1236 W Barry: yellow front door, triple window beside it, iron fence
  [-866.1, -1974.5, '10q29410650-022c-4-3820-20--2'], // 1237 W Barry: gabled porch, large leaded window, pale stone base
  [-874.8, -2019.2, '20421400650-1220-4-3801-20--4', { upper: 0xdfd8c2 }], // 1240 W Barry: brick ground floor under boards, small gable over door
  [-873.2, -1975.1, '10k274--650-0814-4-3800-00---'], // 1241 W Barry
  [-882, -2018.5, '10s29412650-0244-4-3800-20--3'], // 1242 W Barry: brick porch base, small gable over stairs, white railing
  [-881.2, -1975.4, '10k28412650-2804-4-3801-10--2', { gable: [8.8, 12.1, 90] }], // 1243 W Barry: red shingles in gable, arched entry, brick base
  [-890, -2021.9, '10p294--6---0244-4-380--00---'], // 1244 W Barry: white porch railing, wide window group with transoms
  [-888.5, -1970.8, '10j29412550-0865-c-3812700--2', { roof: 0xc3c0b8 }], // 1245 W Barry: two blue doors and blue stairs, striped awning
  [-897.3, -2017, '10o25410650-1221-4-3803700--4'], // 1246 W Barry: wide window band in gable, blue door
  [-896, -1976.3, '10q28410650-1255-4-3801-00--4'], // 1247 W Barry: ornate brackets and carved bands, blue stair rails
  [-905, -2017.4, '10p2a412650-084c-4-3800-20---', { gable: [7.4, 9.7, 91] }], // 1250 W Barry: pale fieldstone base and porch piers, small roof over porch
  [-903.6, -1977.8, '10v21410650-0-00-4-3822000--3'], // 1251 W Barry: two dark red doors at the ends, strip window low between
  [-917.5, -2035.8, '10n27412650-082c-4-3800-00--2', { roof: 0xc3c0b8, round: true }], // 1252 W Barry: shingle roof between floors, rough stone base, chimney
  [-911.1, -1976.4, '10w28410650-2220-4-3801-00--1'], // 1253 W Barry: carved gable ornament, small dormer, green wooden stairs, stick style boards
  [-960.4, -2016.8, '10j26112650-0224-c-3810000--2'], // 1302 W Barry: two dark red doors under small gable
  [-959.8, -1976.6, '10s29412650-2824-c-3802-00--2', { round: true }], // 1305 W Barry: white shingles in gable and as skirts over bay and porch
  [-968.3, -2022.8, '10y29412650-084c-4-3810-00--2'], // 1306 W Barry: rough stone porch base, shingle roof between floors
  [-967.2, -1977.8, '10s25412650-0810-c-3811-00--2', { gable: [7, 10.2, 91] }], // 1307 W Barry: dormers on both roof sides, fan ornament in door gable
  [-975.9, -2018.3, '20027410040-123404-380--00--4'], // 1308 W Barry: white cornice, ivy on the bay, brick stairs
  [-974.8, -1977.3, '10j22500650-1800-c-3801300--4'], // 1309 W Barry: black corner boards, yellow glazed double doors, brackets under eave
  [-983.6, -2019.2, '10v27411650-0--4-4-3800-00---'], // 1312 W Barry: square bay with transoms, tall side chimney
  [-982.3, -1972.6, '20022000021-020004-382-f00--3'], // 1313 W Barry: wooden door in stone surround, iron balconets, stone panels in parapet
  [-990.9, -2020.6, '30c28208170-0200-5-380--10--3', { high: 8.901 }], // 1314 W Barry: red brick right half, stone balusters, oval window
  [-999.4, -2020.1, '10q26400450-0240-4-3821000--3', { gable: [7.7, 11, 92] }], // 1316 W Barry: red door, arched porch roof, brackets under white eaves
  [-997.5, -1975.7, '10j28410650-1824-c-3801000--4'], // 1317 W Barry: two dark red doors, white porch railing
  [-1006.3, -2016.4, '10m2f412550-0214-c-3812700--2'], // 1318 W Barry: two light blue doors, long dark wooden stairs
  [-1004.9, -1969.4, '10s2a410650-0804-c-3800a00---'], // 1319 W Barry: two white doors with transoms, broad concrete stairs
  [-1013.7, -2018.7, '30d28000050-1204-4-3803-10--4', { gable: [8.1, 11.7, 93] }], // 1322 W Barry: rough stone gable with arched window, stone finial
  [-1012.9, -1972.5, '10u29410650-1854-4-380--00--4', { hip: [9.2, 12.2, 91] }], // 1323 W Barry: navy front, upper porch beside the bay, orange wood soffit
  [-1021.6, -2017.6, '204250101122122404-380--00--4'], // 1324 W Barry: green porch and cornice, pale keystones, red stairs
  [-1020.5, -1974.5, '10s2a412650-0814-4-3811d00--2'], // 1325 W Barry: steep wooden stairs, black door
  [-1029, -2015.7, '20137622062-222404-380--00--2'], // 1326 W Barry: steep green gable over bay, green porch and stairs
  [-1028.1, -1975.6, '10n294--650---20-4-3803-00---'], // 1327 W Barry: triple window in gable, chimney at left, red maple before it
  [-1036.6, -2018.9, '10n2c412650-0204-4-3811700--2'], // 1328 W Barry: blue door, long white stairs
  [-1035.5, -1971.2, '20128000121-080105-382--00--3', { high: 8.901 }], // 1329 W Barry: three openings with iron grilles in parapet, broad stone bands
  [-1044.3, -2016.5, '10n29410650-1224-4-3803-20--4'], // 1332 W Barry: carved leaves in small porch gable, dark red stairs
  [-1043.4, -1973.3, '206276100121182404-380--00--4'], // 1333 W Barry: round ornament in parapet over bay, green cornice, white porch columns
  [-1051.9, -2017.1, '10o28410650-0214-c-3802-00--2', { gable: [7.4, 10.8, 91] }], // 1334 W Barry: copper roofs over bay and doors, side dormers
  [-1051.1, -1974.5, '10n27410650-0820-4-3802-20--3', { gable: [7.6, 11, 93] }], // 1335 W Barry: flower boxes under upper windows, small pediment on porch
  [-1058.8, -1975.2, '10p27412650-0810-c-3811020--2'], // 1337 W Barry: red gabled hoods over door and window, red doors, flower box
  [-1067.1, -2015.7, '200290000502124104-3842-00--4'], // 1338 W Barry: shingle porch roof, pale stone band, stone stairs
  [-1066, -1970.6, '10j2e4--650-0804-c-3800-00---', { roof: 0xc3c0b8, gable: [9.6, 13.1, 91] }], // 1339 W Barry: dark grey basement storey, long black stairs
  [-1073.2, -1970.2, '10y22201650-0--0-4-3800-00--2'], // 1341 W Barry: round window in gable, half-round window in smaller gable
  [-1074.2, -2012, '10k27412650-0224-c-3812-20--2'], // 1342 W Barry: small gable on brick posts over the doors
  [-1082.6, -2015.8, '10o27410450-0224-4-3821-00--2'], // 1344 W Barry: dark blue window frames and corner boards, beside alley
  [-1081.6, -1973.5, '10j29411650-0200-c-3800-00---'], // 1345 W Barry: ivy covered trunk in front, beside an alley
  [-1095.5, -1980.9, '10k21410450-0200-4-380--00--4', { hip: [7, 10.3, 93] }], // 1349 W Barry: third floor box at right, curved window caps, brick base
  [-1098.3, -2014.2, '20035010030-050c0c-388--10--4', { roof: 0xdcdad3 }], // 1356-1358 W Barry: two arched doors in stone ground floor
  [-1115, -1979.1, '5073-410012232-0026374--00--4', { roof: 0xdcdad3 }], // 1357-1359 W Barry: pale green metal corner turret, entrance cut under corner
  [-820.8, -2024.2, '10q29505550-0214-4-3800-00--3'], // 1222 W Barry Ave: metal shed roof over natural wood door, all dark modern front
  [-820.2, -1977.5, '10y27412650-0240-4-3810-00--2', { gable: [7, 9.2, 91] }], // 1223 W Barry Ave: white porch railing, shingle roof between floors, brick chimney
  [12.4, -2184.6, '80q--5--5---05-002-380--00d--'], // 829 W Belmont: bare brick panels between toothed brick piers, large glass wall at right
  [-136.8, -2183, '50b3-402012205-002-380--00--3'], // 901 W Belmont: white painted brick, papered shop windows
  [-906.9, -2229.3, '502--305500-05-002-3d0--00--4'], // 1238-1248 W Belmont: low strip with brick posts and covered walk
  [-974.8, -2178.9, '200320000---086004-380--00---'], // 1315 W Belmont: rounded dark awning, row house with tall narrow windows
  [-987.5, -2176.9, '204380--0---020c04-388--10---', { roof: 0xdcdad3 }], // 1319 W Belmont: grey stone ground floor, iron fence
  [-995.3, -2176.6, '204380--000-080c04-388--10---', { roof: 0xdcdad3 }], // 1321 W Belmont: grey stone ground floor, iron fence
  [-1174.6, -2166.6, '5004-501121-0--002b380--00d-5', { roof: 0xdcdad3, round: true }], // 1401 W Belmont Ave: open corner balconies at both ends, black shopfront
  [-1071.5, -2174.3, '5054-002521-08-002-380--00--1', { roof: 0xc3c0b8 }], // 1347 W Belmont Ave 3: deep full width balconies, top floor set back
  [-31.9, -2494.8, '20a48505500-020404-3f1--10--2', { roof: 0x9c9a95 }], // 825 W Buckingham Pl 1: very wide panes, plain dark modern front
  [-2.6, -2547.7, '20148008000-020c04-3f0--10--2', { roof: 0xdcdad3 }], // 814 W Buckingham Place: iron balconies one over the other at right, stone base
  [-10.1, -2547.5, '20048002000-080c04-3f0--10---', { roof: 0x9c9a95 }], // 816 W Buckingham Place: stone balustrade at an upper window, stone base
  [-9.5, -2499.2, '30d37010021-1824-4-3f0--80--4'], // 817 W Buckingham Place: glass block basement windows, wide porch
  [-18.5, -2546.5, '20438012021-280405-3f0--00--2', { high: 14.6, roof: 0xc3c0b8 }], // 820 W Buckingham Place: dark mansard with three dormers, iron balconets, white muntins
  [-17.7, -2497.9, '10v26412650-0240-4-3f12-00--2'], // 821 W Buckingham Place: balcony over white wooden porch, balconet in gable
  [-26.3, -2545.8, '20256000021-080504-3f2--00--3', { roof: 0x9c9a95 }], // 822 W Buckingham Place: stone bands at each floor, stone stair walls
  [-24.2, -2493.9, '20048010000-020404-3f2--00--3'], // 823 W Buckingham Place: iron balconets in the middle, tan brick top
  [-33.4, -2546.1, '20042000050-0--004-3f22-00--3', { roof: 0xc3c0b8, gable: [13, 16, 90] }], // 824 W Buckingham Place: pale brick gable top, arched recess with iron balconies in the middle
  [-41.7, -2540.8, '30d390100---1204-4-3f0--10--4'], // 826 W Buckingham Place: rough stone, carved figures beside the door, stone stairs
  [-39.4, -2494.4, '20946002000-020604-3f1--10--2', { roof: 0xdcdad3 }], // 827 W Buckingham Place: pale stone quoins, iron balconets
  [-49.2, -2542.2, '10j37410650-0220-4-3f21-40--2', { roof: 0xa39885 }], // 828 W Buckingham Place: dark wooden balcony on porch roof
  [-48.2, -2496.5, '20448002000-080404-3fh--00--3', { roof: 0xdcdad3 }], // 831 W Buckingham Place: cream stone window frames, set-back stone piers
  [-56.7, -2544.1, '20745112300-020404-3fh--00--2', { roof: 0xdcdad3 }], // 832 W Buckingham Place: small stair windows at left, stone hood over low door
  [-59.4, -2494.5, '30d36500021-1524-c-3f0--00--8', { roof: 0xdcdad3 }], // 833-835 W Buckingham Place: symmetrical double house, wide black porch roof
  [-68.1, -2546.3, '20037002021-252004-3f0--00--4', { roof: 0xc3c0b8, high: 12.401 }], // 834-836 W Buckingham Place: green mansard with four round dormers, arched loggias, stone balustrades
  [-71.1, -2497.1, '20447002521-0-5505-3f0--00--1', { high: 14.2, roof: 0xdcdad3 }], // 837 W Buckingham Place: deep open balconies on all floors, set-back top with stone band
  [-82.4, -2546.2, '20241000270-280804-3f8--00--8', { roof: 0xdcdad3 }], // 840-842 W Buckingham Place: limestone ground floor, round window, tall arched green balcony windows
  [-78.7, -2497, '204480020---080405-3fh--10--2', { high: 14.1, roof: 0xc3c0b8 }], // 841 W Buckingham Place: tall pale stone strips between the windows, brick stair walls
  [-89.7, -2493.7, '20448008000-050504-3f0--10--2', { roof: 0xc3c0b8 }], // 843 W Buckingham Place: deep recessed balconies on both sides, pale stone bands
  [-94.9, -2544.7, '20341012050-080804-3f91-00--2', { roof: 0xdcdad3 }], // 844 W Buckingham Place: round window in stone gable, limestone ground floor, many muntins
  [-101.5, -2545.3, '20947002000-220604-3f0--00--1'], // 846 W Buckingham Place: octagonal side windows, pale stone quoins, iron balconets
  [-105.1, -2493.7, '20042000050-0--005-3f0--00--4', { high: 15.2, roof: 0xdcdad3 }], // 847-849 W Buckingham Place: tall windows on second floor, low hedge before it
  [-110.2, -2545.6, '20527305030-080404-3f1--10--2'], // 850 W Buckingham Place: open porch cut into both floors at right, iron fence
  [-117.7, -2540.5, '30e38000021-1564-4-3f0--00-d4'], // 852 W Buckingham Place: black round canopy over door, rough stone
  [-115.6, -2492.4, '20448002000-020604-3f1--10--2', { roof: 0xc3c0b8 }], // 853 W Buckingham Place: cream stone quoins, iron balconies
  [-128.6, -2543.5, '30c452080---0504-4-3f0--10---', { roof: 0x9c9a95 }], // 854-856 W Buckingham Place: wide pale banded front, central door, small iron balconies
  [-127.1, -2491.9, '20047002021-051904-3f0--00--2', { roof: 0xc3c0b8 }], // 855 W Buckingham Place: pale stone base, cream bands between floors
  [-138.4, -2491.8, '20047008000-080c04-3f0--10--2', { roof: 0xc3c0b8 }], // 859 W Buckingham Place: iron rails at wide glass doors, white stone base
  [-144.5, -2544.3, '200410--0---050004-3f0--10---', { roof: 0xc3c0b8 }], // 860-862 W Buckingham Place: two pale banded stone floors under red brick
  [-146.7, -2493.9, '30c492080----204-4-3f0--10---'], // 863 W Buckingham Place: rough pale stone, broad curved stairs, at an alley
  [-155, -2545.5, '200420080---020104-3f0--10--1', { roof: 0xdcdad3 }], // 864 W Buckingham Place: iron rails at wide glass doors, stone bands, curved brick side wall
  [-163.5, -2539.6, '20437310000-020104-3f2--10--3'], // 866 W Buckingham Place: stone stairs, pale stone band under parapet
  [-178.7, -2556.6, '10x22610650----0-4-3f0--01--2', { hip: [7, 9.1, 91] }], // 872 W Buckingham Place: behind a high wooden fence with gate, dark green gabled dormer
  [-186.3, -2540.1, '2002a012062208040c-3f1--00--2', { roof: 0xdcdad3, high: 9.601 }], // 874 W Buckingham Place: red shingled mansard with pointed double dormers, cream stairs
  [-16.4, -2847.5, '20735012000-050404-3d0--00--5', { roof: 0xdcdad3 }], // 814-818 W Cornelia: stone door surround with small balustrade, brown brick base
  [-82, -2844.7, '200317100122120004-3d4--10---', { roof: 0xdcdad3 }], // 836-844 W Cornelia: long red row with several upper oriels, pale door frames
  [-262.6, -2792.9, '40035711330-050404-3d0-d00--4', { roof: 0xdcdad3, kind: 'courtyard' }], // 841-935 W Cornelia: plain wide flats, low black door
  [-123.8, -2845.1, '40632000021332-004-3d4--00--3', { roof: 0xdcdad3, round: true, kind: 'courtyard' }], // 846-856 W Cornelia: corner turret with pointed brown roof, clad in grey metal
  [-475, -2791.6, '40a41002500-0--004-3f0--00--3', { roof: 0xdcdad3, round: true }], // 1045 W Cornelia: black brick with tan blocks, recessed balconies, set-back top
  [-493.3, -2787, '20044001021-055404-3f0--00--3'], // 1051 W Cornelia: open balconies between brick piers, set-back top floor
  [-502.6, -2794.2, '20436002021-080c04-3f9--10--2', { roof: 0xc3c0b8 }], // 1053 W Cornelia: iron balconets, stone ground floor base
  [-511.1, -2795.5, '10o26400650-0864-c-3f01700-d2'], // 1057 W Cornelia: bright blue double doors, black round awning
  [-518.3, -2792.3, '20036010050-120a04-3f02-00--4', { roof: 0xc3c0b8, gable: [10.8, 14, 91] }], // 1059 W Cornelia: stone base, stone quoins at right, stone door surround
  [-526.3, -2795.1, '10p29410650-1821-4-3f02-00--4'], // 1061 W Cornelia: shingle bands, clipped arch in gable, white spindle porch
  [-534, -2794.2, '209294120122282404-3fh--00--2'], // 1063 W Cornelia: weathered blue-grey paint, arch over ground window, bracketed white cornice
  [-541.7, -2795.1, '10p21412650-0290-4-3f11-10--2'], // 1067 W Cornelia: enclosed front porch with four windows, corner house
  [-598, -2829.9, '20621101500-051004-3g0-200--3', { roof: 0xc3c0b8, round: true }], // 1100 W Cornelia: nearly blank long wall, orange wood door, iron balconet
  [-575.9, -2790.5, '20037018050-020404-3f00a10--2'], // 1103 W Cornelia: white glass doors with iron rails on every floor
  [-587.5, -2787.8, '205-3002070-050404-3f0--00--6', { roof: 0xc3c0b8 }], // 1107-1109 W Cornelia: recessed middle with stair windows, iron rail on roof, balconets
  [-699, -2777.8, '20122313500-0--004-3f0--00---', { roof: 0xdcdad3 }], // 1133 W Cornelia: long low modern row, trees in front
  [-688.7, -2839.4, '20415004550-080404-3f0--90--1', { roof: 0xc3c0b8, kind: 'industrial', high: 5.101 }], // 1140 W Cornelia: old workshop, glass block strip, arched door, roof terrace
  [-700.5, -2834.9, '20932000050-0--004-3f2--00--3', { roof: 0xc3c0b8 }], // 1142 W Cornelia: stone keyed window frames, iron balconets
  [-780.3, -2788.2, '20125612030-220404-3f0--00--2'], // 1205 W Cornelia: green bracketed eave with tiles, stone hood over door
  [-789.6, -2788.1, '20125612030-220404-3f0--00--2'], // 1207 W Cornelia: bracketed eave under stepped parapet
  [-787.3, -2838.3, '20129000021-182404-3f0--00--4'], // 1208 W Cornelia: dark red stairs, brick porch piers
  [-796.6, -2838.3, '20029012021-080504-3f1-000--2'], // 1210 W Cornelia: dark red stairs, stone bands, red door frame
  [-805.9, -2835.1, '20428010021-183404-3f0--a0--4'], // 1212 W Cornelia: pale pediment on porch, grey stairs, glass block basement
  [-815.5, -2836.3, '20025012040-280404-3f0--00--2'], // 1214 W Cornelia: white wide eave over the bay, stone door surround with columns
  [-807.8, -2788.4, '20926002000-020405-3f1--00--2', { high: 8.601 }], // 1215 W Cornelia: set-back dark roof floor, wide black windows, new grey brick
  [-816.8, -2785.3, '30c28210021-0846-4-3f2--00--3'], // 1217 W Cornelia: red brick quoins on stone porch, balustrades, terrace on porch
  [-834, -2833.5, '20328000021-182504-3f0--00--4'], // 1220 W Cornelia: tapered stone porch posts, cream bands, stone stairs
  [-834.6, -2782.1, '30d220000---1820-4-3f0--00--4'], // 1223 W Cornelia: stone porch columns
  [-843, -2835.9, '30c27201021-0806-4-3f0--00--3'], // 1224 W Cornelia: new smooth stone front with quoins, panelled piers
  [-843.9, -2782.2, '30d28010021-1824-4-3f0--00--4'], // 1225 W Cornelia: broad stone stairs, wide porch roof
  [-852.1, -2838.8, '20225000021-182004-3f0--00--4'], // 1226 W Cornelia: round stone porch columns
  [-853, -2782, '30d29000021-1824-4-3f0--00--4'], // 1229 W Cornelia: dark stairs
  [-861.3, -2832.8, '30c28200021-1824-4-3fg--00--4', { high: 8.901 }], // 1230 W Cornelia: very rough stone, stone gate posts, iron fence
  [-870.5, -2832.7, '20227000021-182404-3f0--80--4'], // 1232 W Cornelia: white porch columns, red wooden stairs, lattice, glass block basement
  [-871.1, -2781.5, '30d28010021-1824-4-3f0--00--4'], // 1235 W Cornelia: pale porch roof, raised parapet over bay
  [-879.5, -2834.8, '20429000221-022404-3f2--00--3', { roof: 0xa39885, high: 9.101 }], // 1236 W Cornelia: stone balustrade on roof, large arched windows, stone side stairs
  [-880.3, -2780.6, '30d26000040-1824-4-3f0--40--4', { high: 8.601 }], // 1237 W Cornelia: two round tops in parapet, balcony on porch, stone gate posts
  [-888.9, -2835.2, '20028510021-123404-3f0--40--4'], // 1240 W Cornelia: iron balcony over porch, stone stairs
  [-889.4, -2780.4, '30d27000030-1824-5-3f0--00--4', { high: 8.801 }], // 1241 W Cornelia: iron balcony on stone porch, planters
  [-897.9, -2834.4, '20028000021-123404-3f0--00--4'], // 1242 W Cornelia: dark porch roof on thick brick piers, stone stairs
  [-898, -2780.5, '30d26000021-1800-5-3f0--00--4', { high: 10.001 }], // 1243 W Cornelia: dark mansard floor behind, lamps beside double door
  [-907, -2780.3, '30d29000021-1824-4-3f0--00--4'], // 1247 W Cornelia: pale round porch column, stone stairs
  [-916.4, -2829.4, '20029002021-123c04-3fh--40--2'], // 1248 W Cornelia: black porch roof with balcony above, brick piers, stone arch in base
  [-924.5, -2834.9, '206410013---18-004-3f0--00---', { roof: 0xdcdad3 }], // 1250-1252 W Cornelia: stone string courses, slim bay front, iron fence
  [-924.5, -2779.9, '20129000021-182414-3f0--00--4'], // 1251 W Cornelia: black cornice, white porch columns with iron balcony above, stone diamonds
  [-933.4, -2779.5, '20128000021-182404-3fg--00--4'], // 1255 W Cornelia: white porch columns, iron balcony above, dark overhanging cornice
  [-497.5, -2839, '20a41505500-050004-3f0--10--3'], // 1050 W Cornelia Ave: cut corner with stacked metal balconies on the right
  [-861.8, -2784.1, '30c22200521-0800-4-3f0--10--4', { roof: 0xdcdad3, high: 8.301 }], // 1231 W Cornelia Ave: three round stone dormers, large arched entry
  [-915.1, -2782.6, '30d29000030-0534-5-3f2--00--3', { roof: 0xc3c0b8, high: 9.101 }], // 1249 W Cornelia Ave: broad stone porch, twin stone stairs, stepped parapet
  [-839.7, -1415, '20537003021-050404-3e0--00--5', { roof: 0xdcdad3 }], // 1236 W Diversey Ave 3: symmetrical front, wide pale lintels, iron fence
  [-995.8, -1409.1, '20332410050-086004-290--00--4'], // 1320 W Diversey Parkway: wide arched strip window in gable, round arched ground windows
  [-1173.1, -1408.4, '10p22110650-12-0-4-3g40-00---', { gable: [7, 9, 91] }], // 1410 W Diversey Parkway
  [-1231.6, -1409.4, '20132002021-0--004-3g0--00--1', { high: 12.6 }], // 1430 W Diversey Parkway: iron balconets, stone-topped brick pier at right
  [-1253.3, -1405.2, '10j224--650-18-0-4-3g02-00---', { roof: 0xc3c0b8 }], // 1438 W Diversey Parkway
  [-570.1, -2943.9, '20121310300-080004-3g0-000--4'], // 1124 W Eddy: roll-up red door in the middle, blue door at right
  [-633.9, -2886.1, '60p32700500-0--0-4-3g0--00--5', { roof: 0xdcdad3, round: true }], // 1151 W Eddy: grey panels framed in red brick, raised brick corner at right
  [-662.8, -2892.6, '200450020---280404-3g0--10--2'], // 1155 W Eddy: stone framed bay with huge black windows, balconets
  [-671, -2892.5, '10k27302650-0240-4-3g11-20--2', { gable: [7, 10.7, 92] }], // 1159 W Eddy: arched window in gable, brown wooden porch, pointed gablet over door
  [-678.8, -2889.4, '2063a008050-120404-3g01-00--2', { roof: 0xa39885, gable: [11.8, 15.4, 91] }], // 1161 W Eddy: arched window in top gable, iron balconies, narrow stone stairs
  [-702.3, -2890.7, '204370020---080504-3g0--10--3', { roof: 0xa39885 }], // 1169 W Eddy: broad stone bands, large black windows, brick gate post
  [-777, -2930, '20441302321-050004-3d0--90--5', { roof: 0xdcdad3, round: true }], // 1200-1202 W Eddy: pale stone arch round the door, small glass block windows
  [-789.9, -2941.1, '30c28210021-3824-4-3g0--20--4', { roof: 0xdcdad3, hip: [10.3, 12.5, 89] }], // 1206 W Eddy: pointed shingle roof over bay, pale porch columns
  [-788.8, -2887.1, '20028010021-123504-3g0--00--4'], // 1207 W Eddy: pale stone bands, brick porch piers, red stairs
  [-799.6, -2936.6, '30c28400021-1224-4-3g0--20--4'], // 1208 W Eddy: white pediment porch with columns, white wooden rails
  [-797.7, -2886.1, '20127002021-022004-3g1--00--2'], // 1209 W Eddy: small dark porch, iron fence
  [-808.5, -2935.8, '30c28410021-1224-4-3g0--00--4'], // 1212 W Eddy: flat white porch roof, white wooden rails, dark stairs
  [-806.7, -2886.1, '20428000021-120404-3g0-f00--4'], // 1213 W Eddy: wide wooden double door, stone surround
  [-815.7, -2885.4, '20727000021-123004-3gg--00--4'], // 1215 W Eddy: orange-yellow brick, wide porch with brick pier
  [-817.8, -2936, '30c262010---1200-4-3g0-000--4'], // 1216 W Eddy: dark red door, tall evergreens beside it
  [-825, -2885.5, '200280000---123004-3g0--20--4'], // 1217 W Eddy: cream pediment porch, stone stairs
  [-826.9, -2935.7, '30c274000---1224-4-3g0--00---'], // 1218 W Eddy: white wooden porch railing and stairs
  [-834.1, -2885.1, '20037000021-123404-3g0--20--4'], // 1221 W Eddy: black set-back roof floor, pediment on porch
  [-845, -2940.5, '30c274--0----824-4-3g0--00---'], // 1224 W Eddy: white porch columns, lawn with hedge
  [-843.2, -2885, '20038010021-122405-3g0--00--4', { high: 11.6 }], // 1225 W Eddy: dark set-back roof floor, tiled porch roof, broad stairs
  [-852.3, -2884.9, '20428002021-024004-3g1--00--2'], // 1227 W Eddy: wide porch on three brick piers with bracketed cream eave
  [-863.4, -2935.3, '30c284--0---1824-4-3gg--80---'], // 1230 W Eddy: white porch columns, glass blocks in the basement
  [-862.2, -2886.9, '30c28200021-1224-4-3g0--40--4', { high: 8.901 }], // 1231 W Eddy: stone balcony over porch, iron fence
  [-872.4, -2934.9, '30c28500050-1824-4-3g01-00--4', { gable: [7.6, 11.6, 92] }], // 1232 W Eddy: dark-edged porch gable, matching roof gable with strip window
  [-871.4, -2887.1, '30c2851000031240-4-3g4--00--4'], // 1233 W Eddy: dark porch roof, iron railing, black stairs
  [-881.6, -2934.9, '30c284--0----824-4-3g0--00---'], // 1236 W Eddy: white porch columns
  [-880.5, -2886.5, '30d220--050--2-0-4-3g01-00---'], // 1237 W Eddy
  [-890.8, -2934.7, '30c384000---1824-4-3g0--00---'], // 1238 W Eddy: set-back top floor, stone porch piers, brick side wall
  [-899, -2885.7, '20027010021-182004-3g0--00--4'], // 1243 W Eddy: white porch roof with drain pipe, dense shrubs
  [-907.6, -2881.2, '30c294000---1220-4-3g0--00---'], // 1245 W Eddy: broad white porch with white wooden stair rails
  [-917.1, -2886.1, '30c282000---1224-4-3g0--00--4', { high: 8.901 }], // 1249 W Eddy: low porch roof on stone columns, iron fence
  [-925.8, -2884.6, '30d28000021-1224-4-3g0--00--4', { roof: 0xdcdad3, high: 8.901 }], // 1251 W Eddy: green porch roof edge, wooden stairs
  [-889.7, -2885.4, '20a18511650-024004-3g02-00--1', { gable: [5.7, 9.8, 92] }], // 1241 W Eddy St: dark bungalow, broad low gable, heavy porch piers, red-brown stairs
  [-86.1, -2130.4, '207350000120150404-3f0--00--8', { roof: 0xdcdad3 }], // 842-846 W Fletcher: round corner bays, stone framed door, black cornice
  [-124.1, -2132.5, '204370103---0--604-3f2--00--2', { roof: 0xc3c0b8 }], // 854-858 W Fletcher: cream brick quoins round all windows
  [-140.4, -2087.2, '20337002000-020404-3f0--10--3', { roof: 0xdcdad3 }], // 863 W Fletcher: stone keyed window frames, pale stairs
  [-149.3, -2085.6, '204450000---020504-3f0--00---', { roof: 0xc3c0b8 }], // 901 W Fletcher: ground door at the left, pale stone bands, planted terrace
  [-164, -2130.6, '20341005121-020804-3fh--10--1', { roof: 0xc3c0b8 }], // 904 W Fletcher: arched open loggias on three floors, pale stone base
  [-171.7, -2122.6, '20022412521-0--004-3f0--00--1'], // 906 W Fletcher: white framed sunroom windows, white panels between floors, framed brick base
  [-179, -2132.6, '20046002050-020c04-3f10-10--2', { roof: 0xc3c0b8, gable: [13.4, 15.5, 92] }], // 910 W Fletcher: iron balconets, pale stone base
  [-187.4, -2131.2, '20137002000-02-404-3f0--00--3', { roof: 0xc3c0b8 }], // 912 W Fletcher: iron balconets, lilac bush before door
  [-195, -2130.7, '201370000---021004-3f2--00--3'], // 914 W Fletcher: black hood over the door, wooden stairs
  [-206.2, -2132.2, '60p32112500-22-0-4-3f4--00--2', { roof: 0xc3c0b8 }], // 916-918 W Fletcher: grey modern block, wide upper boxes, blank brown base
  [-300.9, -2079.2, '200380080---080d04-3f0--10--2', { roof: 0xa39885 }], // 951 W Fletcher: pale stone balcony band, stone base, iron fence
  [-1047.1, -2115.6, '10j-2411650-0--0-4-1i0--00--1', { gable: [6.4, 10.4, 92] }], // 1334 W Fletcher: tall arched window in gable between two small ones
  [-1061, -2071.8, '10n224106---0810-4-1i2--20--3'], // 1339 W Fletcher: small white pediment over the door
  [-1068.7, -2075.5, '10v224126---0810-c-1i1-720--2'], // 1341 W Fletcher: blue double doors under wide white pediment
  [-1117.6, -2110.8, '200314185---0--004-1k0-a00---'], // 1356 W Fletcher: row house, pale concrete ground floor, white railed glass doors
  [-1123, -2110.6, '20031418500-0--004-370-a00---'], // 1358 W Fletcher: row house, pale concrete ground floor, white railed glass doors
  [-1128.3, -2110.4, '200314185---0--004-370-a00---'], // 1360 W Fletcher: row house, pale concrete ground floor, white railed glass doors
  [-186.2, -2082.9, '10o-c415650-0854-4-3f0--00--3', { roof: 0xdcdad3, gable: [12, 15.6, 91] }], // 913 W Fletcher St: white lacy porch trim, pointed window in the gable, wooden stairs
  [-178.6, -2083.3, '20248002000-020504-3f0--10--1', { roof: 0xc3c0b8 }], // 909 W Fletcher St 2: recessed loggia on second floor, thin stone bands
  [33.3, -1597.7, '20o12410130-0--004-3e2--00--2'], // 809 W George: low painted brick front without a door, stepped ends
  [-3.3, -1590.7, '20536000000-020005-3e2--10--3', { high: 10.8 }], // 823 W George: tall windows in pale stone frames
  [-19.5, -1638.9, '20128012050-352004-3e0--20--2', { roof: 0x757371 }], // 828 W George: conical turret roof, arched dormer, white columns with curved porch pediment
  [-27, -1590.2, '20037000130-020504-3e2--10--3', { roof: 0x9c9a95 }], // 831 W George: arched stone bands over wide middle windows, iron balconies
  [-33.9, -1589.6, '20337001021-020404-3e0--10--3'], // 833 W George: stone frames, low iron balconies at all windows
  [-75.1, -1586, '20429000021-080405-3e2--10--3', { high: 9.101 }], // 847 W George: tall stone door surround with arch and two lamps
  [-200, -1633.2, '20745000070-180405-3eg--00--4', { high: 16.3, roof: 0xdcdad3 }], // 920 W George: narrow tower-like bay with battlements, set-back wing at right
  [-213.7, -1581.4, '20035000021-021404-3eg--00--4', { roof: 0x9c9a95 }], // 927 W George: set-back entry wing on the left, stone framed windows
  [-223.9, -1581.8, '20031000050-050804-3ea0-00--3', { gable: [9.7, 11.5, 94] }], // 929 W George: stone ground floor, middle balconies, low row of square windows
  [-238.5, -1634.4, '20235012000-220405-3e0-a00--2', { high: 12.7, roof: 0xdcdad3 }], // 932 W George: white door, iron balconet on top floor, evergreens
  [-234.4, -1583.4, '20231012500-020004-3e0--10--1', { roof: 0xc3c0b8 }], // 933 W George: tall plain block with a pale strip of windows, low set-back wing
  [-245.8, -1634.4, '202350100002220405-3e4-a00--4', { high: 12.7, roof: 0xc3c0b8 }], // 936 W George: rows of four tall windows with iron rails, white door
  [-247.2, -1582.5, '20137312530-0--404-3e0--00--2', { roof: 0xdcdad3 }], // 937 W George: modern block with tall ground floor windows
  [-252.8, -1634.3, '20035012000-020405-3e1--00--2', { high: 12.8, roof: 0xc3c0b8 }], // 938 W George: small square window over the door, iron balcony on top floor
  [-357.3, -1691.5, '20437012340-12-504-3e0--00--2', { roof: 0xdcdad3, round: true }], // 1001 W George: white stone plaques between floors, arched parapet, pale stone bands
  [-381.6, -1623.8, '20421702512202010c-3e1-a00--2', { high: 7.901 }], // 1014 W George: pale metal cornice, red brick bands, two white doors
  [-389.5, -1628.6, '20038010050-020004-3e20-10--3', { roof: 0xc3c0b8 }], // 1016 W George: narrow side windows, iron balconies before middle glass doors
  [-382.1, -1582.6, '10t27400650-0220-4-3e20-20--3'], // 1017 W George: cladding unfinished, bare blue building wrap, gabled porch
  [-390, -1580.3, '10j26410550-0220-4-3eg0-00--3'], // 1019 W George: small gabled dormer beside the front gable
  [-397.6, -1628.8, '20037000050-020804-3e20-10--3'], // 1020 W George: iron balconies before middle windows, stone base
  [-397.9, -1581.2, '10q27412650-2824-c-3e02-00--2'], // 1021 W George: gabled white porch, double attic window
  [-405.3, -1626.9, '10t2a412650-0214-4-3e11a00--2', { gable: [8.2, 11.9, 92] }], // 1022 W George: wide concrete stairs, white double door
  [-405.5, -1581, '10k26332650-2800-4-3e01-10--2', { gable: [7.9, 12.4, 91] }], // 1023 W George: arched attic window, copper-like roof over the bay, dark trim
  [-413.2, -1632.3, '204337000122120004-3e0--00--4'], // 1024 W George: bright red cornice, iron fence
  [-413.1, -1578.4, '20037001050-020104-3e10-10--2'], // 1025 W George: striped stone gable, stone bands, iron balcony on top
  [-420.5, -1627.4, '206355000120121004-3e0--00--4'], // 1026 W George: dark cornice, iron fence
  [-421.1, -1580.5, '10k27410650-1220-4-3e01-00--4'], // 1029 W George: grey shingles in the gable, arched attic window, lacy porch
  [-428.2, -1627.4, '30d38010021-1204-4-3e0--00--4'], // 1030 W George: dark glazed door, bracketed cornice, iron fence
  [-428.5, -1580.3, '10j29310650-0824-4-3e21-00--3'], // 1031 W George: arched attic window, wide porch, brown window frames, wooden stairs
  [-435.7, -1624.5, '30d29000021-1814-4-3e0--00--4'], // 1032 W George: wide flat dark hood, wooden stair rails, rough stone
  [-443.5, -1626.3, '30d27011021-1204-4-3e0--00--4'], // 1034 W George: steep slate roof with gabled dormer over the bay, arched door
  [-451.2, -1626.3, '30d27000021-1204-4-3e0--00--4'], // 1038 W George: carved stone panels over the bay
  [-457.8, -1625.7, '30d28000021-1224-4-3e0--00--4'], // 1040 W George: porch with round pale columns, stone stairs from the side
  [-466.1, -1628.4, '20127410521-0--414-3e0--00--2'], // 1042 W George: no door on the front, small stone diamonds, gravel yard
  [-473.6, -1625.5, '30d26410021-1220-4-3e0--00--4'], // 1044 W George: dark steep roof with white gabled dormer, round white columns
  [-489.3, -1637.3, '40441011570-026104-3e0--00-44', { roof: 0xc3c0b8, round: true }], // 1048-1058 W George: wide apartment block, pale stone bands and parapet, green awning
  [-562.2, -1581.3, '10n25410650-1800-c-3e01a00--4'], // 1107 W George: two white doors, stone stairs
  [-567.1, -1631.6, '10m26415650-0800-4-3e01-10--1', { gable: [7, 10.3, 92] }], // 1108 W George: round window over arched entry, white picket fence, steep gable
  [-575.1, -1625.1, '20028011050-182404-3e01-20--4', { roof: 0xc3c0b8 }], // 1110 W George: cream siding in the gable, pedimented porch
  [-569.7, -1577.3, '10j27410650-1825-c-3e02a00--4', { gable: [8.8, 12, 91] }], // 1111 W George: two white doors, white wooden stairs, shingled band
  [-577, -1579.6, '10j28510650-0804-4-3e20610--3', { gable: [7.7, 11.3, 91] }], // 1113 W George: turquoise door, dark shingles in the gable, small round window
  [-584.8, -1577.7, '10n27412450-2855-4-3eh2-00--2'], // 1115 W George: two ornate gables with small arched windows, pink shingled band
  [-596.4, -1625.3, '10j2a400650-0214-4-3e21000--3', { gable: [8.7, 12.8, 92] }], // 1118 W George: red door, ornate white hood, long wooden stairs
  [-604.2, -1624.9, '20037012021-022405-3e1--00--2', { high: 10.3 }], // 1120 W George: dentil brick cornice, blocky pale lintels, right half stands forward
  [-600.1, -1578, '30d2a000021-1824-4-3eg--00--4'], // 1121 W George: bright blue stairs, white porch posts
  [-607.7, -1577, '10q27410650-1825-4-3e02-00--4'], // 1123 W George: white shingled band between bay windows, white porch rail
  [-611.9, -1622.8, '10j21510650-1211-4-3e02-00--4'], // 1124 W George: black trim, gabled door hood, green band between bay windows
  [-615.2, -1574.3, '20023010021-080004-3e2--10--3', { high: 8.501 }], // 1125 W George: large arched window at ground, three arched dormers in slate roof
  [-627.9, -1630.3, '20026000021-082405-3e2--00--3', { roof: 0xc3c0b8, high: 8.601 }], // 1128 W George: roof terrace with openwork brick parapet, stone columns
  [-634.1, -1620.5, '20026001021-080004-3e1--10--2'], // 1130 W George: large stone framed picture window, pale stone cornice
  [-630.6, -1576.4, '10j27500550-1804-4-3e01-00--4'], // 1131 W George: modern white front, dark panel around door and window
  [-641.7, -1623.6, '10v27200650-0820-4-3e01-20--2'], // 1132 W George: gabled porch, green gable, small square attic window
  [-638.2, -1576.3, '60o36200500-1810-5-3e0--00--4', { high: 11.4 }], // 1133 W George: modern front, tall slit window on the right, terrace on the bay
  [-646, -1576.2, '20128001030-080405-3e0--10--3', { high: 8.901 }], // 1135 W George: roof terrace behind battlement-like brick posts
  [-649.8, -1627.8, '10o28412650-2850-c-3e02000--2'], // 1136 W George: two red doors, stacked porches, two nested gables
  [-657.7, -1620, '20026010021-182d04-3e0--00--4'], // 1138 W George: stone base and bands, iron fence
  [-669.1, -1576.7, '10p27410650-0200-4-3e22000--2'], // 1143 W George: brown shingles in the gable, small balcony over red door
  [-785.6, -1620.4, '20025012500-080004-3e1--00--2'], // 1214 W George: brick piers two floors high between stone framed windows, deep flat eave
  [-785.5, -1571.5, '10p294--650-08-4-4-3e01-00---'], // 1215 W George: half-round window in the gable, tall board fence, wooden stairs
  [-793.9, -1574.4, '10l27410650-1824-4-3e02-00--4'], // 1217 W George: wide eave under the gable, white porch rails
  [-801.3, -1577.2, '10k23410550-0210-c-3e22-00--3', { gable: [7, 10.6, 93] }], // 1219 W George: red wood deck and arched red hood, arched middle windows
  [-808.6, -1618.5, '20026010500-080404-3e0--10--4'], // 1222 W George: brick piers two floors high, stone frame, deep flat eave
  [-808.8, -1575.2, '10j21410450-0800-4-3e21-00--3', { gable: [7, 10, 91] }], // 1223 W George: arched windows in broad white frames
  [-816.1, -1618.5, '20026010550-020405-3e0--10--4', { high: 8.601 }], // 1224 W George: brick piers two floors high, stone frame, deep flat eave
  [-823.5, -1618.2, '20526500500-020404-3e0--10--4'], // 1226 W George: dark brick piers two floors high, deep black eave
  [-831, -1618.1, '20026010500-080404-3e0--10--4'], // 1228-1232 W George: brick piers two floors high, stone frame, brick terrace wall
  [-838.5, -1618.1, '20526500550-020405-3e0--10--4', { high: 8.601 }], // 1234 W George: dark brick piers two floors high, deep black eave
  [-848.3, -1618.5, '20025010021-120404-3e0--10--4'], // 1236 W George: entry at ground level under the main floor, stone window frames
  [-858.4, -1618.3, '20025010021-320404-3eg--10--4'], // 1238 W George: round brick turret on the right, entry at ground level
  [-867.6, -1618.3, '20029002021-280404-3e0--10--2'], // 1240 W George: pale stone bay with large windows, stone framed door
  [-877.9, -1621.3, '20927305500-080404-3e0--10--1', { roof: 0x9c9a95, high: 8.801 }], // 1244 W George: deep recessed balcony under wooden soffit, rough pale stone wall right
  [-885.7, -1622, '20a-1505500-0-0004-3e0--10--2'], // 1246 W George: modern black front, large panes, terrace on top
  [-1107.5, -1609.5, '20032011050-0--004-3701-00---'], // 1354 W George: pale rake boards on the gable
  [-827.2, -1576.5, '20022502500-0--004-3e0--00--2', { roof: 0xdcdad3 }], // 1527-1529 W George: black clad set-back upper floor over long brick wall, six windows
  [-620.5, -1626.3, '60j27500550-0224-4-3e20-00--3', { gable: [7.4, 9.5, 91] }], // 1126 W George St: steep black edged gable, lower wing over the door
  [-654.6, -1574.6, '10p29410650-1824-4-3e01-00--4', { gable: [7.4, 9.5, 92] }], // 1139 W George St: arched window in shingled gable, lattice under porch, red stairs
  [-662.2, -1576.8, '60j22500550-0810-4-3e00-00--4', { gable: [7, 9.5, 92] }], // 1141 W George St: unfinished, steep black edged gable, lower wing over the door
  [-793.6, -1619, '30c27202500-0--4-4-3e0--00--1', { roof: 0xdcdad3, high: 8.801 }], // 1216 W George St: huge windows in framed recess, plain modern block
  [301.8, -3591.2, '30c35200021-1514-4-3d0--00--8', { roof: 0xdcdad3 }], // 628 W Grace: wide apartment house with bays, central entry, lawn
  [273.9, -3575.2, '202320-5300-185004-3d0--00--2', { roof: 0xdcdad3 }], // 638-640 W Grace: deep brick balconies on the right, top floor set back
  [283.3, -3516.5, '406-3711500-086404-3d0--00--6', { roof: 0xdcdad3 }], // 639 W Grace: apartment block, red brick strips ending in arches at the top
  [260.3, -3574.9, '207354105---180404-3d0-f10--4', { roof: 0xdcdad3 }], // 644 W Grace: white painted ground floor under yellow, wooden door with transom
  [261.4, -3501.7, '40841115500-0-6004-3d0--00--4', { roof: 0xdcdad3 }], // 655 W Grace: tall arches of brick over the window rows, dark vertical strips
  [221.4, -3500.1, '40845111500-0--404-3d0--00--6', { roof: 0xdcdad3 }], // 663-665 W Grace: apartment block with tall dark arches over window strips
  [147.5, -3529.1, '40135011000-250404-3d0--10--6', { roof: 0xdcdad3, round: true }], // 706-710 W Grace: two brick bays under wide timbered gables, stone door frame
  [119, -3534.7, '30d36000030-1220-4-3dg--00--4', { roof: 0xdcdad3 }], // 712-714 W Grace: pointed stone gable over the bay, battlement parapet
  [97.3, -3519.8, '200357000212122404-3d4--00--4', { roof: 0xdcdad3 }], // 722 W Grace: all painted brick red, corner bay hanging over the ground floor
  [-779.2, -2533.5, '10v32405650-1--0-4-2y00-00--3', { roof: 0xdcdad3, gable: [9.9, 12.6, 37] }], // 1206 W Henderson: high dark hedge and iron fence, white corner boards
  [-795.4, -2532.3, '30e38400050-1205-4-3d00a00--4'], // 1210 W Henderson: rough stone bands, white door with side lights, stone stairs
  [-803, -2532.2, '30e39410050-1205-4-3d00a00--4'], // 1212 W Henderson: rough stone bands, white door with side lights, stone stairs
  [-808.8, -2483.3, '20021500021-082104-3d0-f00--3'], // 1213 W Henderson: two wooden garage doors, dark flat eaves, pale stone bands
  [-810.7, -2531.4, '10n27412650-0240-4-3d00-20--1'], // 1216 W Henderson: white porch with lattice below, gable over the door side
  [-821.1, -2481.3, '30c29202521-2824-4-3d0-d00--3', { roof: 0xdcdad3, high: 9.401 }], // 1217 W Henderson: stone columns at the entry, black double door, urns on gate posts
  [-818.4, -2532.9, '20127030270-080404-3d2--10--3'], // 1218 W Henderson: arched windows and arched door, roof terrace balustrade
  [-826.9, -2530.8, '20736001070-020004-3d0--10--3'], // 1220 W Henderson: black curved set-back top floor, stone pilasters two floors high
  [-831.5, -2480.6, '20138000021-020c04-3d8--10--4', { roof: 0xdcdad3 }], // 1221 W Henderson: limestone ground floor, arched door and bay window
  [-834.3, -2527.7, '10j3621051231210-4-3d0-020--4'], // 1222 W Henderson: red door under a pediment, wood cornice
  [-840.4, -2480.8, '20026000021-022404-3d2--00--3', { roof: 0x9c9a95, high: 8.601 }], // 1225 W Henderson: arched stone hood on columns, heavy stone cornice
  [-841.9, -2530.9, '20127001021-020004-3d0--10--3'], // 1226 W Henderson: slate roof with wide wooden dormer, stone frames
  [-848.9, -2481.7, '20428012021-080c04-3d1--10--2', { high: 8.901 }], // 1229 W Henderson: grey slate top storey set back, stone base, stone gate posts
  [-857.5, -2531.2, '20026001021-080405-3d0--10--3', { high: 8.601 }], // 1230 W Henderson: stone framed windows, iron fence
  [-856.4, -2479.6, '20026008570-080504-3d0--10--3'], // 1231 W Henderson: stone bands across the brick, tall narrow glass doors
  [-865.5, -2528.6, '60l28213550-0204-4-3d00-10--3', { gable: [7.5, 9.4, 93] }], // 1232 W Henderson: arched middle windows, iron balcony, walled front yard
  [-863.9, -2482.2, '10k28412650-0824-4-3d11-00--2'], // 1233 W Henderson: simple old frame house, wooden stairs with lattice
  [-871.1, -2479.2, '10j27412650-0240-4-3d0-001--1', { hip: [8.4, 9.6, 91] }], // 1235 W Henderson: red door, gabled dormer with wide glass triangle
  [-873, -2528.9, '20027001050-021404-3d10-00--2'], // 1236 W Henderson: stone gable hood over the door, brick triangle in stone frame
  [-880.1, -2527.5, '10n29410650-1254-4-3d00-00--4', { gable: [7.4, 9.4, 92] }], // 1238 W Henderson: two white balconies before the bay, brick base, white stairs
  [-878.6, -2481, '10n29412650-0224-4-3d00d00--1'], // 1239 W Henderson: arched porch roof on posts, black door
  [-888.7, -2529.2, '60k26401500-2204-5-3d0--10--2', { high: 9.4 }], // 1240 W Henderson: smooth modern front, low iron balcony at tall window
  [-886.5, -2481.2, '10o27410650-0840-4-3d22-00--3'], // 1241 W Henderson: slanted attic windows in the gable, white porch rail
  [-896, -2530.1, '20027008021-080404-3d0--00--3'], // 1242 W Henderson: round-arched ground floor openings, pale stone cornice, iron fence
  [-894.5, -2483, '30c27201000-0204-4-3d0--00--3', { high: 8.801 }], // 1243 W Henderson: smooth pale front with grooved ground floor
  [-973.6, -2516.3, '10s2-410650-02-1-2-3d22-00--3'], // 1304 W Henderson: green metal band over closed shopfront, balcony rail above
  [-1008.7, -2479.7, '10n29412650-2824-c-3dh2000--2', { roof: 0xc3c0b8, gable: [8.1, 12.2, 92] }], // 1315 W Henderson: two dark red doors, white stairs, flat roofed bay
  [-1017, -2478.7, '20421402650-0820-4-3d01-00--1', { upper: 0x6b7f8f }], // 1317 W Henderson: dark brick ground floor, arched attic window, brackets under the eave
  [-1025, -2478.5, '10x2a611550-2804-4-3d40-00--2'], // 1321 W Henderson: pale wooden stairs that turn, ivy on the gable, metal fence
  [-1032.6, -2476.2, '20327011121-020804-3d8--10--3', { roof: 0xdcdad3, high: 9.101 }], // 1323 W Henderson: limestone ground floor with arched windows, dormers in slate roof
  [-850.7, -2531.3, '20037000021-020404-3d2--10--3', { roof: 0xdcdad3 }], // 1228 W Henderson St 1: tall narrow front, windows in full stone frames
  [-277.9, -3800.4, '20351011030-050004-3g0--10--3', { roof: 0xdcdad3 }], // 929 W Irving Park Rd: dark balconies at both ends, top floor set back
  [7, -3820.4, '60p--3--500-08-1-2g380--00---'], // 801-805 W Irving Park Road: low blank wall, brown band at the top, corner entry
  [-54.6, -3777.3, '60p--4--500-0--0-2-380--00---'], // 841 W Irving Park Road: low blank block, no windows to this street
  [-233.6, -3809.6, '20035000021-156d04-3g0--00--9', { roof: 0xdcdad3 }], // 913-915 W Irving Park Road: stone base and bands, two bays with a flat middle
  [-245.8, -3807.3, '5043-011340-05-002-3g0--00--2', { roof: 0xdcdad3, sells: 'clothes' }], // 917-919 W Irving Park Road: round stone ornament in the parapet, wide shop windows with pale frames
  [-259, -3807.9, '30d31000021-1500-4-3g0--00--a', { roof: 0xc3c0b8 }], // 923-925 W Irving Park Road: symmetrical front, stone hood over central door
  [-294.2, -3807.7, '500--514530-0--002-3g0--00-d1', { sells: 'nails' }], // 933 W Irving Park Road: large central glass grid under curved black canopy, sloping wing walls
  [72.7, -2322.3, '20422224500-22-004-3d0--00--2'], // 765 W Melrose: beige panel bays with grids of green panes, brick garden wall
  [-787.7, -2288, '10j22410650-18-9-4-3d02-00--4'], // 1211 W Melrose: brown shingled band between bay windows, stone base, no front door
  [-799.8, -2323.9, '10n28410650-2220-c-3d02a00--2', { roof: 0xa39885 }], // 1214 W Melrose: two white doors, wooden stairs, alley corner
  [-798.9, -2282.5, '10k28310650-1824-4-3d02-a0--4'], // 1215 W Melrose: dark brown trim, gabled porch, glass blocks in basement
  [-807.1, -2325.8, '20027000050-080404-3d20-10--3', { gable: [8.8, 12.1, 92] }], // 1216 W Melrose: stone stairs with side walls, wide window at the ground
  [-806.3, -2279.8, '60r38505500-02-4-4-3d0--00--1'], // 1217 W Melrose: huge glass window over two floors, white base, brown brick top
  [-814.7, -2325.4, '20037008030-080104-3d0--10--3'], // 1218 W Melrose: curved iron balconies in the middle, stone bands
  [-814, -2277.4, '20037010050-120d04-3d80a00--4', { gable: [10.6, 13.9, 90] }], // 1219 W Melrose: white door, stone ground floor band, stone stairs
  [-822.7, -2326.2, '20015005570-080004-3d0--10--1', { high: 5.001 }], // 1220 W Melrose: terrace balustrade before set-back gable with half-round window
  [-821.2, -2277.5, '10j27410612-1254-c-3d0-600--4'], // 1221 W Melrose: two turquoise doors, upper porch, green roof edge
  [-831.2, -2321.3, '10j27410650-0214-4-3d20e00--3'], // 1224 W Melrose: brown door, plain old frame house
  [-829.3, -2277, '20037010050-12-d04-3d80-00--3'], // 1225 W Melrose: pale stone ground floor band, iron fence
  [-838.9, -2325.3, '20037008021-020004-3d0--10--3'], // 1226 W Melrose: arched middle window at the ground, tall narrow windows
  [-846.2, -2331.8, '60j36505500-0804-4-3d0--10--1', { roof: 0xc3c0b8 }], // 1228 W Melrose: modern front with deep balconies and glass rails, set-back top
  [-854.3, -2321.9, '20435008521-085504-3d0--00--3'], // 1230 W Melrose: stacked balconies with stone bands and iron rails, top balcony open
  [-863.4, -2326.7, '20036003021-080504-3d0--10--3', { roof: 0xc3c0b8 }], // 1232 W Melrose: corner balconies on the left, stone bands
  [-857.9, -2277, '20125410050-182004-3dg0-00--4'], // 1233 W Melrose: pale boards in the gable, white wooden stairs
  [-865.3, -2277, '20425400021-180404-3d0--00--4'], // 1235 W Melrose: small iron balcony over the door, wide white cornice
  [-872.6, -2277.5, '10o29411650-0840-4-3d00-00--1'], // 1239 W Melrose: half-round window in the gable, white stairs
  [-879.9, -2276.5, '20128400050-181404-3dg0-00--3', { gable: [7.5, 10.7, 95] }], // 1241 W Melrose: two nested gables with grey boards, dark hood over the door
  [-887.4, -2276.4, '10q28412650-0844-4-3d00000--1', { gable: [7.1, 10.6, 90] }], // 1243 W Melrose: red door, white porch posts, small round window in the gable
  [-894.7, -2276.3, '20128410650-122404-3dg0-00--3', { gable: [7.5, 10.9, 93] }], // 1245 W Melrose: white boards in the gable, white porch posts
  [-906.8, -2274.8, '20133002000-051004-3d0--00--4', { roof: 0xdcdad3 }], // 1249 W Melrose: dark central stair strip, wide flat eave, chimneys, balconies
  [-926.8, -2276.1, '20133002000-051004-3d0--00--4', { roof: 0xdcdad3, round: true }], // 1253 W Melrose: dark central stair strip, wide flat eave, chimneys, balconies
  [-1005, -2324, '20027000021-080c04-3d0--10--3'], // 1314 W Melrose: stone pilasters two floors high, stone base
  [-1003.6, -2278.8, '201350000122120404-3d0--10--4'], // 1315 W Melrose: arched entry framed by alternating stone blocks
  [-1013.5, -2323.2, '20035010050-080404-3dg0a00--4'], // 1316 W Melrose: projecting left half with balcony doors, white door
  [-1012.7, -2274.6, '30c27201070-0204-5-3d0--10--3', { high: 8.801 }], // 1317 W Melrose: roof balustrade with stone balusters, brown brick between floors
  [-1021.6, -2319.9, '10n29410650-1220-4-3d01-20--4'], // 1320 W Melrose: open timber gable over the porch, white stairs
  [-1020.5, -2275.7, '20026001070-020c04-3d8--00--3', { high: 8.601 }], // 1321 W Melrose: limestone ground floor, roof balustrade
  [-1028.9, -2320.5, '10k2a410650-1224-c-3d02e00--4'], // 1322 W Melrose: two brown doors, wooden stairs, dark porch roof
  [-1027.7, -2272.4, '20539000062-082505-3d2--20--3', { high: 12, roof: 0xc3c0b8 }], // 1323 W Melrose: small pediments at the roof, stone band, pale stair walls
  [-1036.7, -2320.8, '20027001021-080c04-3d9--10--2', { high: 8.801 }], // 1324 W Melrose: limestone ground floor under brick
  [-1035.3, -2270.8, '20027000070-020405-3d2--10--3', { high: 10.4, roof: 0xdcdad3 }], // 1325 W Melrose: roof balustrade, set-back dark top floor
  [-1044.4, -2320.7, '10m26410650-0820-c-3d21620--3', { gable: [7, 10.7, 92] }], // 1326 W Melrose: two turquoise doors, pedimented porch, white stairs
  [-1043.3, -2277, '10o2a412650-2814-4-3d01-00--2', { gable: [8.4, 12.1, 91] }], // 1327 W Melrose: shingled skirts over bay, fan ornament over door, white wooden stairs
  [-1052.1, -2318.6, '10k1a412650-0814-4-3d03-00--1'], // 1328 W Melrose: slanted roof over the door, long stone stairs
  [-1059.6, -2317.7, '20035002521-020404-3d0--10--1'], // 1332 W Melrose: long balcony on second floor, entry at the far side
  [-1058, -2274, '20121302350-080004-3dh--00--2'], // 1333 W Melrose: lower set back entrance part at right, small pointed parapet
  [-1067.2, -2320, '10k28410650-1254-4-3d01f00--4'], // 1334 W Melrose: wooden door, white pedimented porch, shingled gable
  [-1066.4, -2276.1, '20128110021-182504-3d0--00--4'], // 1335 W Melrose: white wooden porch and stairs, stone bands
  [-1075.1, -2318.7, '10o27413650-0214-4-3d01-00--2'], // 1336 W Melrose: round window, dark shutters, flower boxes, triangular attic window
  [-1073.6, -2272.9, '20025015250-050004-3d00-00--1'], // 1337 W Melrose: arched balcony window in the middle, door with side lights
  [-1082.6, -2317.5, '20427000050-080404-3d20-10--3', { gable: [8.9, 12.3, 91] }], // 1340 W Melrose: stone gable edge, flower box at wide window
  [-1081.4, -2275, '30c27201021-02-4-4-3d1--00--2', { high: 8.801 }], // 1341 W Melrose: stone balustrade on the roof, iron fence
  [-1090.3, -2317.4, '20026000050-080404-3d20-10--3', { gable: [8.3, 12.5, 91] }], // 1342 W Melrose: pointed stone heads over windows, half-round vent in the gable
  [-1088.8, -2270.7, '20327000021-0--504-3d2--00--3'], // 1343 W Melrose: wide pale stone bands across the brick, tall ground floor windows
  [-1205.1, -2317.4, '10p25412650-2810-4-3d01a00--2', { gable: [7, 10.5, 92] }], // 1414 W Melrose: boxed bay windows with shingle roofs, white double door
  [-1203.7, -2270.2, '20138000162-080405-3d2--00--3', { high: 12.3, roof: 0xc3c0b8 }], // 1415 W Melrose: stone upper front, dark top floor set back, brick fence piers
  [-1212.6, -2273.3, '10p19412650-0820-4-3d01-20--1', { gable: [5, 8.7, 92] }], // 1417 W Melrose: white gabled porch, two windows with flower boxes
  [-1221.4, -2323.6, '10w-8411650-1228-4-3d0--20--1', { gable: [6.7, 11, 91] }], // 1420 W Melrose: pale green cottage, stone base, gabled porch, wooden stairs
  [-1220.5, -2272.5, '60p3e115530-0504-5-3d0--10--3', { high: 11.701 }], // 1421 W Melrose: long middle stairs, grey block front, balcony over door
  [-1230.4, -2320.5, '20025010021-020404-3d0--10--5'], // 1424 W Melrose: raised left tower part, two large arched windows at the ground
  [-1235.5, -2271, '20328005170-020c05-3d8--10--3', { high: 8.901 }], // 1425 W Melrose: roof terrace with iron rail between brick piers, stone ground floor
  [-891, -2326.8, '60j27400562-0804-4-3d2--10--3', { roof: 0xdcdad3, high: 9.101 }], // 1240 W Melrose St: unfinished, three dormers in steep roof
  [-1050.4, -2272.4, '10j29412650-0840-4-3d11-00--2', { roof: 0xc3c0b8, gable: [8.9, 12.6, 91] }], // 1331 W Melrose St: full white porch under shingle roof, white stairs
  [9.7, -2707.1, '20437012021-0--504-3d0--00--3', { roof: 0xdcdad3 }], // 807 W Newport: pale stone bands, broad triple windows in the middle
  [-74.8, -2699.8, '30d3c010050-1804-4-3d0--10--4'], // 837 W Newport: arched ground floor window and arched porch with balustrade on top
  [-129.1, -2746.2, '20035012330-020414-3dh--00--2'], // 854 W Newport: entrance part set back at left, small stone diamonds
  [-427.5, -2695.6, '10s2a412650-0814-c-3d11-20--2', { roof: 0x9c9a95 }], // 1021 W Newport: dark gabled door hood, pink stairs with blue rails
  [-433.7, -2731.7, '203317155002220004-3d4--10--3'], // 1022 W Newport: modern, pale siding box with tall slit windows over entrance
  [-435.2, -2694.2, '10o28410650-1814-c-3d01-00--4'], // 1023 W Newport: blue wooden stairs, two oval glass doors
  [-442.8, -2695.9, '10k17411650-1824-4-3d02-00--1'], // 1027 W Newport: carved white porch arches, stick ornament in the gable
  [-449.5, -2740.9, '20036000021-020c04-3d0--10--3', { roof: 0xc3c0b8 }], // 1028 W Newport: stone surround at ground floor, iron window balconies
  [-450.5, -2695.3, '30d27002100-2804-4-3dh--10--2'], // 1029 W Newport: rough stone with arched window groups, dark double door
  [-458.9, -2739.8, '20036012050-020404-3d11-00--2', { gable: [10.9, 14.1, 91] }], // 1030 W Newport: small balconies before french doors, four storeys tall
  [-458.2, -2694.1, '20037000030-080404-3d2--10--3', { roof: 0xdcdad3 }], // 1031 W Newport: set back top floor, recessed balcony openings
  [-465.5, -2691.4, '20137005021-025404-3d0--00--1'], // 1033 W Newport: deep recessed balconies, top floor set back
  [-473.2, -2739.9, '200380123502180404-3d41-10--2', { roof: 0xc3c0b8 }], // 1036 W Newport: white windows with many small panes, stone gable
  [-473.5, -2694.1, '10k28412650-0814-c-3d11000--2'], // 1037 W Newport: red doors, narrow side lights beside wide windows
  [-481.5, -2736.6, '10n18211650-0840-4-3d02000--1', { gable: [5, 8.9, 91] }], // 1038 W Newport: red door, cross gable behind, wooden porch
  [-481, -2691.4, '20542001021-085404-3d0--00--1', { roof: 0xdcdad3 }], // 1039 W Newport: recessed dark balconies, top floor set back
  [-489.1, -2739.1, '10o29410650-1824-4-3d01740--3'], // 1040 W Newport: white balcony over porch, blue door, scallop shingles in gable
  [-493.1, -2693.9, '20531015040-050004-3d0--10--3', { roof: 0xdcdad3 }], // 1041-1043 W Newport: two brick wings with iron balconies, pale middle strip
  [-497.1, -2739.4, '10j2a310650-1814-c-3d01000--4', { roof: 0xdcdad3 }], // 1042 W Newport: copper coloured bay cornices, two red doors, round gable vent
  [-593.7, -2696.9, '200355002120150404-3d4--10--a', { roof: 0xdcdad3 }], // 1109-1111 W Newport: black metal bays, big stone arch over door
  [-598.3, -2734.9, '10j29110650-1814-4-3d01-00--4'], // 1110 W Newport: shingled skirt between bay floors, white stairs
  [-609.6, -2692.4, '10o2e410650-1804-c-3d01-00--4'], // 1115 W Newport: turning timber stairs to raised landing, alley at left
  [-617.6, -2735.5, '20543005070-020404-3d0--10--1', { roof: 0xc3c0b8 }], // 1118 W Newport: recessed balcony at second floor, set back top floor with pergola
  [-626.3, -2732.1, '200280112122022404-3d1--20--2'], // 1120 W Newport: big arched window with stone surround, small pediment in cornice
  [-624.4, -2690.2, '20237005021-025404-3d0--00--1', { roof: 0xc3c0b8 }], // 1121 W Newport: deep recessed balconies, top floor set back
  [-632.9, -2689.9, '10j28450650-1850-4-3d01-00--4', { roof: 0xdcdad3 }], // 1123 W Newport: painted red and blue panels, balcony over porch
  [-645, -2688.6, '20022013500-0--004-3d0--00--1', { roof: 0xdcdad3 }], // 1125 W Newport: end wall with tall pale stone strips, one oriel window
  [-664.5, -2688.9, '20022013500-0--004-3d0--00--2', { roof: 0xdcdad3 }], // 1129 W Newport: end wall with tall pale stone strips, one oriel window
  [-682.8, -2688.1, '20022013500-0--004-3d0--00--2', { roof: 0xdcdad3 }], // 1135 W Newport: end wall with tall pale stone strips, one oriel window
  [-682.6, -2740.2, '202-2715500-0--004-3d0--00--1', { roof: 0xdcdad3, sashes: 'w' }], // 1140 W Newport: plain brick box, large wooden deck on the left
  [-708.3, -2680.7, '20931010021-0--004-3d2--80--3', { roof: 0xdcdad3 }], // 1141 W Newport: top floor set back with pergola, glass block middle, pointed evergreens
  [-701.6, -2742.5, '10q-6412650-1200-4-3d0--00--1', { roof: 0xdcdad3 }], // 1144 W Newport: raised terrace before the house, thick white trim
  [-737.6, -2674.9, '40931118000-0-0004-3d0--00--5', { roof: 0xdcdad3 }], // 1145-1157 W Newport: row of townhouses with garage doors and chimneys
  [-726.6, -2736.6, '20138002021-085404-3d0--00--1', { roof: 0xa39885 }], // 1152 W Newport: deep recessed balconies, top floor set back
  [-732.9, -2732.6, '30d36610021-1824-4-3d0-f00--4'], // 1154 W Newport: green metal cornice, wooden door
  [-789.1, -2682.2, '30d27410030-1824-4-3d0--00--4'], // 1207 W Newport: white wooden porch, stepped crest over bay
  [-790.1, -2737, '202270000---12-404-3d0--00--4'], // 1208 W Newport: stone frames round windows, white side of stairs, stone fence
  [-798.6, -2733.4, '60m274005---1224-4-3d0-f00--4'], // 1210 W Newport: white porch posts and cornice, double wooden door
  [-797.1, -2682.2, '30d25500021-1824-4-3d0--00--4'], // 1211 W Newport: small onion-shaped dome with finial over the bay
  [-805.8, -2681.9, '30d28500040-1814-5-3d0--00--4', { high: 8.901 }], // 1213 W Newport: onion shaped crest with finial, brick gate piers
  [-807.4, -2736.6, '30d275000---1204-4-3d0--00--4'], // 1214 W Newport: open terrace at door with white lattice
  [-814.5, -2681.7, '30d28410040-1814-4-3d0--00--4'], // 1217 W Newport: half round shell crest over the bay, iron fence
  [-823.3, -2681.2, '30d27410030-1824-4-3d0--00--4'], // 1219 W Newport: white porch with iron railed balcony on top
  [-827, -2730, '30d28500021-1224-4-3d0--00--4', { roof: 0x9c9a95, high: 8.901 }], // 1220 W Newport: pergola on the roof, dark cornice, white steps
  [-832.2, -2681.3, '30d27510040-1814-4-3d0--00--4'], // 1221 W Newport: small crest over bay, dark flat hood
  [-836.3, -2737.1, '30d274000---1224-4-3d0--00--4'], // 1222 W Newport: white porch posts, red brown wooden stairs
  [-841, -2681.4, '30d28500050-1814-4-3d0--00--4'], // 1225 W Newport: pointed crest with stone balls over the bay
  [-845.5, -2737.2, '30d284100---1224-4-3d0--00--4'], // 1226 W Newport: weathered stone, dark stairs
  [-849.8, -2681, '30d28510021-1824-4-3d0--00--4'], // 1227 W Newport: green metal porch roof on white columns
  [-854.7, -2736.8, '30d270100---1224-4-3dg--00--4'], // 1228 W Newport: lanterns on porch posts, white lattice
  [-863.6, -2738.3, '30d275000---1224-c-3d0--00--4'], // 1230 W Newport: raw new timber porch without steps yet
  [-858.6, -2681, '30d27000050-1824-4-3d0--00--4'], // 1231 W Newport: scrolled crest with urn over the bay
  [-867.5, -2680.8, '30d29500021-1824-4-3d0--00--4'], // 1233 W Newport: white wooden stairs, carved panel over bay
  [-872.9, -2738.2, '30d270000---1224-4-3d0--00--4'], // 1234 W Newport: dark metal porch roof on stone columns, carved shell above bay
  [-882, -2736.2, '30d280000---1224-4-3d0--20--4'], // 1238 W Newport: porch pediment with dark scroll ornament
  [-891.2, -2736.1, '30d275000---1224-c-3d0--00--4'], // 1240 W Newport: wide concrete steps, round porch columns
  [-900.4, -2737.5, '30d280100---1224-c-3d0--40--4'], // 1244 W Newport: stone balustrade over the porch, columns with scroll capitals
  [-612.9, -2681.8, '20537001000-080404-3d0--10--1'], // 1115 W Newport Ave: deep wide balcony, top floor set back behind terrace
  [-710.1, -2732.6, '20436015521-080004-3d0--10--1', { roof: 0xc3c0b8 }], // 1146 W Newport Ave 1: deep wide balcony, top floor set back behind terrace
  [144.8, -1754.2, '20135011330-180404-380--00--4'], // 722 W Oakdale: ivy over the lower floors, stone ornament at top of bay
  [137.3, -1752.6, '30d22110050-1224-4-38g1-00--4', { gable: [6.6, 8.8, 96] }], // 724 W Oakdale: steep slate gable, ivy under the roof, broad stone steps
  [129.8, -1752, '30d3a000062-1220-4-380--00--4'], // 726 W Oakdale: slate roof part beside a stone bay, long stone stairs
  [121.6, -1751.9, '20239012021-285404-38h--00--2'], // 730 W Oakdale: iron railed balconies above the entrance
  [132.2, -1721.4, '20037000070-0--404-382--00--3', { roof: 0xdcdad3, round: true }], // 733-735 W Oakdale: corner building, raised corner pier with stone cap
  [35.1, -1676.7, '406350000122150c04-3e8-000--8', { roof: 0xdcdad3 }], // 809-813 W Oakdale: dark red metal bays, greystone ground floor, red door
  [-206.2, -1739.7, '404-1011321-0-0014-3e0--00--5', { roof: 0xdcdad3, kind: 'courtyard' }], // 920-932 W Oakdale: stone balconet at top floor, small stone shields
  [-254.9, -1738.9, '40441011321-050004-3e0--00--3', { roof: 0xdcdad3, kind: 'courtyard' }], // 934-938 W Oakdale: stone balconet in the middle, stands beside elevated tracks
  [-290.5, -1692.1, '2083501131220-0404-3e0--00--5', { roof: 0xdcdad3 }], // 947 W Oakdale: small arched stair windows over the doors
  [-515, -1675, '30c384---21---40-4-3g0--00---', { roof: 0xdcdad3, round: true }], // 1059 W Oakdale: white columned porch, stone balustrade fence
  [-556.9, -1725, '30d380--0--31240-4-3g4--00---', { roof: 0xdcdad3 }], // 1104 W Oakdale: double entrance under a dark porch, stairs with pale side walls
  [-762.8, -1709.7, '20032011021-0--004-3d0--00--4'], // 1200-1206 W Oakdale: long plain corner building
  [295.7, -3165.7, '406-1115500-086004-3f0--00-06', { roof: 0xdcdad3 }], // 611 W Patterson: long low block, red round awning at entrance
  [265.5, -3213.6, '40081011021-056804-3d0--00-46', { roof: 0xdcdad3, round: true }], // 612 W Patterson: terra cotta panels between windows, stone base, green awnings
  [239.9, -3196.8, '20771000040-056004-3d0--00--6', { roof: 0xdcdad3, round: true }], // 622 W Patterson: two towers with ornate white crests, arched top windows
  [256.1, -3154.9, '20422502350-281104-3dh--00--2', { hip: [6.8, 8.1, 114] }], // 623 W Patterson: broad overhanging roof, bands of dark sunroom windows
  [244, -3146.5, '20036012021-050c04-3d0--10--3', { roof: 0xdcdad3 }], // 625 W Patterson: stone base and stone corner blocks
  [224.3, -3195.5, '20037025330-12-404-3d0--00--7', { roof: 0xdcdad3 }], // 626-628 W Patterson: green window frames and green iron fence
  [209.2, -3187.2, '20037022030-2--404-3d0--00--3', { roof: 0xdcdad3 }], // 630-632 W Patterson: green window frames, green iron fence, sunroom tower
  [224.3, -3130.3, '40641002350-080004-3d0--10--6', { roof: 0xdcdad3, kind: 'courtyard' }], // 633-645 W Patterson: dark red brick ground floor, arched stone doorway, dark tile roof
  [-616.4, -2594.7, '205-13---00-020004-3d0-a00---'], // 1117 W Roscoe: low garage wall with white roller door
  [-639.1, -2634.8, '10o23410650-0210-c-3d21a00--3'], // 1124 W Roscoe: shingled ledges, white double doors
  [-662.2, -2631.6, '10j2c410650-1254-4-3d01-00--3', { gable: [8.8, 12.8, 91] }], // 1132 W Roscoe: open balcony over porch, large blue spruce in front
  [-677.2, -2632.1, '1102c710650-12141c-3d01000--4'], // 1136 W Roscoe: red doors with diamond panes, dark red roof edges
  [-684.8, -2632.4, '10l2d350650-1224-c-3d01a00--4'], // 1140 W Roscoe: long stairs with white rails, white doors
  [-696.6, -2627.4, '20441008021-050804-3d8--00--4', { roof: 0xdcdad3 }], // 1142-1144 W Roscoe: iron balconies at both ends, stone ground floor, shutters
  [-712.2, -2627.1, '20441008021-050004-3d0--00--4', { roof: 0xdcdad3 }], // 1146-1148 W Roscoe: iron balconies, arched windows with yellow shutters, stone corner blocks
  [-727.4, -2627.2, '20441008021-050804-3d8--00--4', { roof: 0xdcdad3 }], // 1150-1152 W Roscoe: iron balconies, arched windows with yellow shutters, stone ground floor
  [-797, -2580.9, '20021018650-0--004-3800-00--1', { gable: [7, 10.1, 92] }], // 1211 W Roscoe: broad balcony under a wide roof, tall glazed ground floor
  [-804.5, -2584.1, '20222018250-0--004-3800-00--1'], // 1213 W Roscoe: half round window over balcony doors, deep roof edge
  [-820.2, -2585.9, '10j23401550-0210-4-3800-00--3'], // 1219 W Roscoe: modern farmhouse, dark metal hood, slope beside front gable
  [-829.8, -2631.5, '201250120---081404-38h-400--1'], // 1220 W Roscoe: green tiled door hood on brackets
  [-827.5, -2586.5, '10j1a411450-0824-4-3801-00--1', { gable: [6.1, 9.9, 91] }], // 1221 W Roscoe: sunroom of many small panes on the left, white stairs
  [-834.8, -2584.5, '20037000021-0--504-382--00--3'], // 1223 W Roscoe: stone bands and window frames
  [-839, -2631.2, '20427012030-0--404-380--80--1'], // 1224 W Roscoe: stone caps on the parapet, glass blocks in basement
  [-847.9, -2633, '30d270--0----2-0-4-380--00---'], // 1228 W Roscoe: iron fence round front yard
  [-850.2, -2582.2, '200370120---080404-381--10--2'], // 1229 W Roscoe: pale corner blocks at the edges, stone steps
  [-857.7, -2638.8, '202290--021-12040c-380--00---'], // 1230 W Roscoe: wooden stairs and terrace at the door
  [-884.3, -2630.1, '202226-------22004-380--00---'], // 1238 W Roscoe: green porch with red roof
  [-888.8, -2581.1, '20328000021-020405-382--10--3', { high: 8.901 }], // 1241 W Roscoe: small balustrade openings in the parapet
  [-902.7, -2629.9, '20127010021-122504-380--00--4'], // 1244 W Roscoe: dark wooden porch with red roof, pale band at top
  [-924.1, -2590, '40042000000-0--004-3d0--00--6', { roof: 0xdcdad3, round: true, kind: 'courtyard' }], // 1247-1257 W Roscoe: row of pale blocks under the roof edge
  [-299.9, -2434.5, '10j27500650-0200-c-3f20-00--3'], // 938 W School: plain gable with small vent, stands beside elevated tracks
  [-402.7, -2435.6, '200370123122020404-381--00--2', { roof: 0xdcdad3 }], // 1014 W School: brick terrace with rail at the door, iron columns between windows
  [-407.2, -2396.6, '20535010021-150404-380--00--9', { roof: 0xdcdad3 }], // 1015-1017 W School: small stone balcony over the door, wide court-like front
  [-485.6, -2429, '200355000120150414-380--10--8', { roof: 0xdcdad3 }], // 1040-1044 W School: diamond pattern in the parapet, pale stone doorway
  [-719, -2426, '20523411650-021004-2y0--00--3', { roof: 0xc3c0b8, round: true }], // 1138-1148 W School: row of townhouses, siding above brick, arched window in gable
  [-806.9, -2416.7, '2062711250032--404-384--80--2'], // 1212 W School: blank side with one boxy oriel, glass block basement windows
  [-801.3, -2382.8, '201380020---085c04-380--00--1'], // 1215 W School: deep recessed balconies, pale stone base
  [-808.3, -2379, '201380050---025c04-380--00--1'], // 1217 W School: deep recessed balconies, pale stone base
  [-815.8, -2381.4, '10q1a412650-0204-c-3803010--3', { gable: [5.3, 9.4, 90] }], // 1219 W School: bright red double door, long balcony in the gable
  [-823.7, -2378.8, '20236012050-082404-3811-20--2', { gable: [10.6, 13.8, 90] }], // 1221 W School: small iron balconies, white gabled porch
  [-878.8, -2433.6, '20532000021-02-004-382--00--3', { roof: 0x9c9a95, high: 9.901 }], // 1238 W School: dark slate roof with one stone dormer, thick stone window frames
  [-885.8, -2424.3, '10k15411650-0240-4-3801-00--1', { gable: [4.6, 8.5, 91] }], // 1240 W School: scalloped porch edge, ivy at right corner
  [-1021.9, -2376.5, '30c28201021-0204-4-380--00--3', { high: 8.901 }], // 1321 W School: smooth classical front with carved panels, lanterns at door
  [-1031.8, -2423.8, '200360100---180405-380--00--4', { roof: 0xdcdad3, high: 11.901 }], // 1322 W School: iron fence, stone lintels
  [-1039.7, -2424.6, '20028000121-020c04-38a--00--3', { high: 8.901 }], // 1324 W School: stone ground floor, balustrade on the roof edge
  [-1046, -2424.6, '200350120---082404-381--00--2', { roof: 0xdcdad3 }], // 1326 W School: small balconies before doors, stone porch
  [-1054.1, -2424.5, '20227000021-080405-382--00--3', { roof: 0x9c9a95, high: 8.801 }], // 1330 W School: iron rail openings in parapet, stone window frames
  [-1060.6, -2375.9, '30c33201450-0--4-4-380--00--3', { hip: [9.2, 12.4, 92] }], // 1333 W School: tiled roof with deep edge, small top windows, pediments
  [-1076.6, -2420.9, '20229010121-080c05-38a--00--3', { high: 9.101 }], // 1336 W School: balustrade on roof edge, stone ground floor, brick gate piers
  [-1075.2, -2375, '20127000050-080c04-38g-d10--5', { sashes: '1 1 1 1 1' }], // 1337 W School: three round topped dormers, arched french windows below, stone base
  [-892.9, -2427, '20927000021-081404-380--00--4', { roof: 0xc3c0b8, high: 8.801 }], // 1242 W School St 1: unfinished, stone framed windows, lower wing over the door
  [326.6, -3695.2, '20761115500-086004-3dh--00-d5', { high: 19.4 }], // 628-630 W Sheridan Road: plain postwar block, black canopy at entrance
  [328.4, -3627, '40437012321-28-404-3d0--00--2', { roof: 0xdcdad3, kind: 'courtyard' }], // 629-631 W Sheridan Road: sunroom tower, ivy on the wall, alley at right
  [314.1, -3634.8, '20137012050-2--404-3d0--00--3', { roof: 0xdcdad3, hip: [10.4, 12.8, 92] }], // 635 W Sheridan Road: sunroom tower with broad tiled roof
  [248.1, -3687.8, '208-30000122152404-3d0--00--5'], // 656 W Sheridan Road: one round-headed window in the bay, small stone portico
  [136.2, -3605.6, '400-2015570-0--004-3d0--00--9', { roof: 0xc3c0b8 }], // 701-717 W Sheridan Road: long block with brick ribs, ornamental panel at right end
  [-95.9, -3598.2, '20051005030-056804-378--00--4', { roof: 0xdcdad3, kind: 'courtyard' }], // 835-843 W Sheridan Road: pale stone ground floor
  [-126.7, -3604, '30d350--021-1550-4-370--00---', { roof: 0xdcdad3 }], // 845-849 W Sheridan Road: stone balconies on columns over the entrance
  [-131.9, -3662.5, '30d35000021-1504-4-370--10--7', { roof: 0xdcdad3 }], // 846-848 W Sheridan Road: iron fire escape on the front, arched entrance
  [-205.9, -3611.8, '30d35010021-1504-4-370--10--8', { roof: 0xdcdad3 }], // 909 W Sheridan Road: arched entrance in the middle
  [-224.5, -3604, '30d35000040-1504-4-370--00--a', { roof: 0xdcdad3 }], // 913-915 W Sheridan Road: two curved bays with raised half round tops
  [-279, -3661, '20435410062-150c04-3e8--00--7', { roof: 0xdcdad3, round: true, high: 10.301 }], // 928-930 W Sheridan Road: tiled roof skirt with peaks, greystone ground floor
  [-289.7, -3658.6, '20421011040-050004-3e0--80--3'], // 932 W Sheridan Road: round raised parapet, glass block windows below
  [182.2, -3311.6, '70135012070-080404-3d0--00--3', { roof: 0xdcdad3, kind: 'courtyard' }], // 714-728 W Waveland: two wings round a deep courtyard
  [198.6, -3233.8, '200217-5500-0--004-3d0--00--2', { roof: 0xdcdad3 }], // 727-729 W Waveland: long low block beside a driveway
  [-60.7, -3256.8, '30d39010021-1224-c-3dg--00--4', { roof: 0x9c9a95 }], // 828 W Waveland: broad stone stairs, flat porch on stone columns
  [-72.3, -3260, '200-3008521-0-5504-3d0--00--3'], // 830 W Waveland: brick balconies with pale bands, plain brick storey set back
  [-92.8, -3259.6, '202-30100---180404-3d0-300--5'], // 838 W Waveland: ornate curved stone pediment over yellow double door
  [-103, -3256.9, '202350100122121c04-3d0--20--4', { roof: 0xc3c0b8 }], // 842 W Waveland: ornate stone doorway with curved pediment, pale stone base
  [-136, -3247.4, '400370100---0-5404-3d0--00--1', { roof: 0xc3c0b8, round: true, kind: 'courtyard' }], // 848-854 W Waveland: stacked porches with pale balustrades and brick piers
  [-232.1, -3211.2, '207331000122152004-3f0--60--8', { roof: 0xdcdad3, round: true, sashes: 'B 1 1 B' }], // 915-923 W Waveland: small gable in the middle, balcony on the porch, iron fence
  [283.9, -1846.2, '2002341255022--404-384--00--1', { gable: [7.1, 10, 90] }], // 658 W Wellington: white boards with dark timber in the gable
  [-8.1, -1784.6, '40431311550-080004-1z1--00--2', { roof: 0xdcdad3 }], // 825 W Wellington: two low gables in the parapet, plain recent brick front
  [-661.6, -1823, '10q26410650-1204-c-3801a10--4'], // 1138 W Wellington: white bay beside dark shingles, two white doors
  [-691.9, -1784.1, '204-13---00-0--004-380-c00---'], // 1149 W Wellington: row of four grey garage doors
  [-850.6, -1770.5, '2092a500321-020404-382--10--3'], // 1235 W Wellington Ave: black cornice, tall narrow window left, black frames, iron fence
  [-777.4, -1824.5, '20425012330-286404-380--00-42', { roof: 0xdcdad3, high: 8.401 }], // 1208 W Wellington Ave 1F: stepped parapet with stone caps, small green awning
  [250.2, -1849.2, '20937400500-0--405-380--00--2', { roof: 0xdcdad3, high: 12.101 }], // 702 W Wellington Ave 2S: white panel fields between grey brick piers, slit window on top
  [-493.7, -1477.4, '20125412021-050104-3g0--00--1'], // 1053 W Wolfram: broad pale band between the floors, three dark openings below
  [-505.7, -1474.9, '20032002000-0--004-3g0--00--2', { roof: 0xc3c0b8, round: true }], // 1055 W Wolfram: wide block with large dark windows on the ground floor
  [-537.6, -1518.5, '201214------080004-3g0-a00---'], // 1100 W Wolfram: old corner shop made a home, white window groups, black iron posts
  [-537.1, -1477.2, '10j29410650-1824-4-3g01-00--4'], // 1101 W Wolfram: corner house, decorated gable, iron fence
  [-953.8, -1467, '20122412030-0--004-3e0--00--1'], // 1305 W Wolfram
  [-1314.5, -1454.6, '205223---00-080004-360--10---'], // 1457 W Wolfram: corner house, pale side wall
]);
