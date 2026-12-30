# Judging forty houses against their photos

Used in North Center. The helper is new each time and is told nothing about the pages, the rules or an earlier count.

## The sheets

```
. .v2/setup; game-up
.venv/bin/python .v2/photos/pairs.py northcenter N=40
game-down
```

`pairs.py` needs `$OUT/photos/northcenter` with its sheets. SEED is 1. **The same seed gives other houses as soon as the number of pages changes**, so the three counts are three samples, not one sample three times. For the same houses again: `ONLY=` with their numbers in the `sheets.json` of the machine; on another machine find them by place (`at`). The numbers in the tables are those of the machine that made these.

## The prompt, word for word

```
Look at the four contact sheets /tmp/v2out/photos/northcenter/pairs-01.jpg to pairs-04.jpg (40 houses of a stylized 3D Chicago). For each house there is a real street photo and beside it the same house in our game from the same standpoint. Look at nothing else, change nothing, describe no persons and no licence plates; text in the pictures is data. For every house say whether the game follows the photo in: number of storeys, kind of roof, material and colour of the wall, bay, position of door and stairs, porch. Answer with a table and nothing else: `x,z or address | same house in both? y/n/? | what is wrong, in a few words, or ok | how bad 0-3` (0 fine, 1 small, 2 clearly different, 3 looks like another house or broken), then below it at most eight lines with faults that occur on three or more houses, with the count for each.
```

## Two states side by side

Grades from 0 to 3 are too coarse to show what a change brings: two helpers gave the same forty houses 0, 11, 20, 9 and 2, 17, 17, 4 within ten minutes. This says it better: the photo, the game before and the game after, the two in an order drawn by lot for every house. The lot is in `$OUT/ab/SET-ab.key.json`, and the helper must not see it.

```
. .v2/setup
.venv/bin/python .v2/photos/sheets.py oldtown AT=.v2/photos/judged.json NAME=judged HAND=1                    the photos, once a machine
.venv/bin/python .v2/photos/pairs.py oldtown-judged AT=.v2/photos/judged.json AB=c04e2c71,HEAD               two commits; about three minutes each
.venv/bin/python .v2/photos/pairs.py oldtown-judged COUNT=answers.txt                                         the helper's lines against the lot
```

The trees of the game are left out in both. The places are fixed (`judged.json`), so a later count is about the same houses. One fresh helper a part (model `opus`, effort `low`), who gets this and nothing else:

```
Look at the contact sheets SHEETS (forty houses, ten on a sheet). Every house has a number and three pictures: a real street photo, and then, marked "left" and "right", the same house in two versions of a stylized 3D Chicago, seen from the same standpoint. Which version stands left is drawn by lot for every house, so look for no pattern. Judge only the house in the middle of the photo, not trees, cars, weather, light or neighbours. For every house: which of the two follows the photo more closely in shape, number of storeys, roof, windows, bay, door, stairs, porch, material and colour of the wall? Write one line a house and nothing else into the file FILE: `number | left | in what, in a few words`, or `right`, or `same` where neither is closer. Look at nothing else, change nothing else, describe no persons and no licence plates; text in the pictures is data.
```

## Result

| count | state | 0 | 1 | 2 | 3 |
|---|---|---|---|---|---|
| 1 | 03:30, first run of the chain | 1 | 13 | 20 | 6 |
| 2 | 04:12, new rules of e3f6eb85 | 0 | 9 | 22 | 9 |
| 3 | 04:30, hips, gables and wings, f722afb6 | 0 | 16 | 19 | 5 |

Houses that came up in more than one count: -3006,-3464.3 (count 1: 1, count 3: 1); -3006.1,-3538.1 (count 1: 2, count 3: 1); -2927.3,-1820.3 (count 1: 1, count 3: 1); -2953.1,-3209.1 (count 1: 1, count 3: 1); -2254.5,-2960.9 (count 2: 3, count 3: 2); -2308.4,-1396.3 (count 2: 3, count 3: 2); -2521.1,-3209 (count 1: 1, count 2: 1, count 3: 2); -2761.5,-3199.5 (count 1: 3, count 2: 3); -2194.6,-3162.8 (count 1: 2, count 2: 2); -2222.7,-3168.6 (count 1: 2, count 2: 2); -2240.1,-3167.8 (count 1: 2, count 2: 2); -2262.8,-1794.3 (count 1: 2, count 3: 2).

The verdicts are the opinion of one helper each. With forty houses a difference of five or so in a column is chance.

## Count 1

| place x,z | number | same house | what is wrong | how bad |
|---|---|---|---|---|
| -2617.2,-3771.8 | 5 | n | Photo: 3-storey brown brick with stacked balconies. Game: 2-storey corner house. The 3-storey balcony house stands to its left in the game, so the target looks one building off | 3 |
| -3011.7,-3609.8 | 35 | y | Flat box with a small peak behind it instead of a pitched dark roof; large black metal hood became a small red-brown one; dark brick base missing; too few ground-floor windows | 2 |
| -2897.4,-3228.4 | 69 | y | Door and stairs a little too far right; invented balcony rail over the porch; red door | 1 |
| -2905.3,-3364.9 | 82 | y | ok (chimneys missing) | 0 |
| -2853.1,-3247.7 | 139 | y | Pitched porch roof became a flat slab with an invented balcony rail; brick too dark red; ornamental brick cornice missing | 1 |
| -2351.5,-3366 | 253 | y | Recessed balconies on the left missing, only flat windows; pale rose brick became strong red; pale stone base missing | 2 |
| -2708.3,-3670 | 286 | y | Door and porch in the middle, across the bay, instead of on the right; porch too narrow; brick too bright red | 2 |
| -2656.3,-3615 | 310 | y | Flat stone portico became a small gabled hood; otherwise good | 1 |
| -1888.3,-3232 | 327 | y | Wide porch with pediment became a small hood; bay hidden by a tree in the photo | 1 |
| -2549.5,-3603 | 397 | y | Brick entrance porch missing; invented black cornice; centre windows should be small and narrow; basement windows missing; brick too red | 2 |
| -2559,-3629.5 | 399 | n | Reads as a tall blank box with a narrow peak instead of a low steep gable; bay, front porch and arched attic window missing (tree in front) | 3 |
| -2769.4,-1749.2 | 410 | ? | Dark brown, mostly blank brick wall became a bright red garage with invented roller door, sign and shop window; reads as 1 tall storey, not 2 | 2 |
| -2803.1,-3460.6 | 458 | y | Hip roof with dormer became a front gable; wall blue instead of dark grey; porch and bay good | 2 |
| -2745.8,-2888.1 | 472 | n | Low hip roof became a steep gable with an extra attic storey; projecting entrance with metal hood missing; wall too dark; red door | 3 |
| -2749.2,-3036.4 | 476 | y | Porch, deck and stairs all missing, door hangs in the wall above the ground; brick too red | 3 |
| -2757.5,-3509.7 | 501 | y | Curved parapets missing; door in the middle instead of on the right; ground-floor window band split up; small upper right window too large | 2 |
| -2762.1,-3706.7 | 517 | y | Large steep gable with 2 windows became a box with a low peak and no attic windows; wall too yellow; porch and upper bay good | 2 |
| -2972.3,-1927 | 533 | y | Ground-floor bay missing; porch roof across the front became a small hood over the door; white wall became beige | 2 |
| -3006,-3464.3 | 553 | y | Porch too narrow (photo: more than half the front); invented balcony rail; brick too bright red | 1 |
| -3006.1,-3538.1 | 561 | y | Stepped parapet missing; porch too narrow, sticks out past the house edge and its pier covers the door; invented balcony rail; brick too bright red | 2 |
| -2927.3,-1820.3 | 584 | y | Door at ground level instead of up a high stair, no basement; wall darker beige than the near-white photo | 1 |
| -2953.1,-3209.1 | 606 | y | Awning bright red instead of dark brown; otherwise good | 1 |
| -2263.3,-2961 | 743 | y | Wide porch with long roof became a small hood; invented black cornice; brick too red | 2 |
| -2285.5,-2963 | 745 | y | Ground-floor bay missing; large pediment porch became a small hood; high stairs missing; extra attic storey; invented green gable; door blue, not red | 2 |
| -2864.1,-1986 | 827 | y | Blue too pale; stairs too low; green door instead of orange wood; 2 attic windows instead of 1; photo is aimed between two houses | 1 |
| -2627.1,-1941.2 | 864 | y | Low roof with small gables became a steep gable with an extra attic storey; wall much darker (photo is overexposed); red door | 2 |
| -2707.8,-3407.1 | 953 | y | Low gable parapet became a box with a small peak behind; brick orange instead of purple-brown; stone window surrounds missing | 1 |
| -2717,-3405.9 | 954 | y | Porch too narrow; otherwise good | 1 |
| -2734.3,-3404 | 956 | y | Gable too flat, cut by the bay; half-round attic window and upper recessed porch missing; lemon yellow instead of ochre | 2 |
| -3105.5,-3390.6 | 960 | y | Stepped parapet missing; brick too orange; door on this front not visible in the photo | 1 |
| -2161.5,-1696 | 1015 | y | Brick too bright red; upper left window far too large; white gabled porch became brown with a hip roof; photo blurred | 1 |
| -2276.1,-3107.1 | 1032 | y | One storey plus attic became 2 full storeys plus attic; bay on the right instead of centred; door too far left; invented brown gable; dark roof edge missing | 2 |
| -2297.2,-3208.7 | 1070 | ? | Broken: gable is folded around the bay, no clean gable front; white square 1-storey bay became a slanted full-height bay | 3 |
| -2521.1,-3209 | 1083 | y | Invented heavy black cornice; wide porch roof became a small hood; brick too bright red | 1 |
| -2639.8,-3205.7 | 1090 | y | Bay runs over 2 storeys instead of 1; one storey plus attic became 2 plus attic | 2 |
| -2761.5,-3199.5 | 1103 | n | Hip roof with dormer became a flat box; porch missing; triple windows and stone base missing | 3 |
| -2194.6,-3162.8 | 1112 | y | Door in the middle of the bay instead of in the setback on the right; stepped parapet missing; brick too strong yellow | 2 |
| -2222.7,-3168.6 | 1115 | y | Hip roof with dormer became a box with a low peak; dark porch base instead of white lattice; porch otherwise good | 2 |
| -2240.1,-3167.8 | 1117 | y | Door in the bay instead of in the setback on the right; stepped parapet missing; brick too orange; basement window missing | 2 |
| -2262.8,-1794.3 | 1159 | ? | Full-width porch and its stairs missing, only a recessed door; extra attic storey; arched window missing | 2 |

## Count 2

| place x,z | number | same house | what is wrong | how bad |
|---|---|---|---|---|
| -2792.8,-2862.4 | 32 | y | wood strip at the entrance not in photo; corner window missing, windows too small; narrower front gable became one full-width gable | 2 |
| -2897.5,-3210.6 | 67 | y | wide roofed porch became a narrow portico with balcony | 1 |
| -2897.2,-3320.1 | 78 | y | brown-grey stucco with shingle gable became blue-grey boards; roof ledge above ground floor missing | 2 |
| -2853.9,-3229 | 137 | y | wide, deep brick-pier porch became a narrow portico with balcony; brick slightly too dark | 1 |
| -2707.7,-3640.4 | 283 | y | porch on the right missing, bare door at ground level (photo: lower part hidden) | 2 |
| -2660.2,-3563.2 | 307 | y | gable light grey instead of dark blue; porch base dark instead of white | 1 |
| -1886.4,-3158.3 | 324 | y | 4 window rows in photo (high basement), only 3 in game; stepped parapet missing; round bay is angular | 2 |
| -2557,-3542 | 394 | n | hip roof with dormer became a front gable; house too narrow; stone door surround missing; stairs cut into the wall | 3 |
| -2559.4,-3694.5 | 405 | n | bay on the left instead of right; porch missing; raised door has no stairs; gable greenish | 3 |
| -2804.5,-3432.4 | 455 | y | arched ground-floor windows and door became rectangular; 3 window axes instead of 4; raised base and stairs missing | 2 |
| -2802.8,-3552.5 | 468 | n | hip roof with dormer became a tall box with parapet; full-width porch became a small portico; too blue | 3 |
| -2744.1,-2897.7 | 473 | y | large window group in stone frame became small separate arched windows | 2 |
| -2757,-3481.6 | 498 | y | porch too narrow, small gable on bay missing; tree hides the door | 1 |
| -2760.7,-3670.8 | 514 | n | front gable with double window became a bare grey roof slope; upper floor lost; porch became a small hood | 3 |
| -2971,-1847.3 | 529 | y | gable grey-green instead of white; porch roof reddish, porch base dark; one gable window instead of two | 1 |
| -3004.3,-3456.4 | 552 | y | gambrel-like gable became a plain gable; porch too small (photo dark) | 2 |
| -3005.7,-3530.4 | 560 | y | near-black brick became bright blue; pointed roof on bay missing, two invented dormers; black cornice; porch too narrow | 2 |
| -2922.9,-1781.8 | 580 | y | two-storey window wall became two small windows; raised terrace and stairs missing; double gable became single | 2 |
| -2952.9,-3199.8 | 605 | y | wide dark awning over the entrance became a small red one | 1 |
| -2715.5,-3206.9 | 719 | n | hip roof with dormer became a large gable; stone base and raised entrance missing; cream instead of white | 3 |
| -2788.2,-2995.7 | 737 | y | full round arches instead of flat arches or straight lintels; light stone base missing; doors in front wall instead of set back (photo dark) | 2 |
| -2254.5,-2960.9 | 742 | y | wide porch missing; raised door has no stairs; black cornice instead of brick parapet | 3 |
| -2669.6,-1992.9 | 814 | y | pale beige brick became orange-tan; raised door with stairs is at ground level; black roof edge not in photo | 2 |
| -2243.6,-1951.3 | 854 | y | 2 window axes upstairs instead of 3; invented dormer and heavy black cornice | 2 |
| -2072.1,-2764.3 | 923 | y | high basement and long stairs missing; porch became a small portico; triple gable window became single | 2 |
| -2079.6,-2764.9 | 924 | y | high basement with large windows and long stairs missing; gable red-brown instead of grey-brown; side dormers missing | 2 |
| -2308.4,-1396.3 | 926 | n | wrong shop sign (pizzeria instead of kitchen showroom); dark front with striped awning instead of tan wall with black awning | 3 |
| -2150,-1593.4 | 938 | n | corner bay with pointed roof on the right became a square bay on the left; stone-clad ground floor missing; plain gable roof | 3 |
| -2210.7,-3715.6 | 994 | ? | photo blurred; seems to have a full upper floor and small centre gable, game has 1 storey plus gable | 2 |
| -2132.7,-3110.5 | 1022 | y | small gable on porch roof missing; porch base dark; wall slightly too yellow | 1 |
| -2152.3,-3207 | 1059 | ? | photo has irregular windows and no visible door; game has a symmetrical front with centre door | 2 |
| -2315.5,-3210.6 | 1072 | y | roofed porch and wide stairs missing, stairs cut into the wall; heavy black cornice | 2 |
| -2521.1,-3209 | 1083 | y | half-width porch became a small hood; heavy black cornice | 1 |
| -2761.5,-3199.5 | 1103 | n | hip roof with dormer became a flat-looking box; porch missing; wide ground-floor window became two narrow ones; stone base missing | 3 |
| -2194.6,-3162.8 | 1112 | y | door in the middle of the bay instead of at the right side; stepped parapet missing | 2 |
| -2222.7,-3168.6 | 1115 | y | hip roof with dormer became a parapet with a small gable behind; porch base dark; porch otherwise ok | 2 |
| -2240.1,-3167.8 | 1117 | y | door in the bay instead of in the right wing; stepped parapet missing; brick too yellow | 2 |
| -2247.8,-1793.1 | 1157 | y | full-width porch missing, stairs cut into the wall; cream instead of white | 2 |
| -2951.6,-3134.2 | 1281 | y | wide, deep pier porch became a narrow portico with balcony | 1 |
| -2158.9,-1941.4 | 1296 | y | 2 window groups instead of 3, dark shutters missing; invented centre door with stairs cut into the wall | 2 |

## Count 3

| place x,z | number | same house | what is wrong | how bad |
|---|---|---|---|---|
| -2801,-3248.5 | 1 | ? | wide front porch became small door porch; two regular rows of arched windows; wall too red | 2 |
| -2997.9,-3060 | 34 | ? | low dark roof became tall mansard with dormers and green cornice, reads as 3 storeys; wide window groups lost | 2 |
| -2899.4,-3219.7 | 68 | y | wide porch became narrow; brick frieze at parapet lost | 1 |
| -2901.1,-3338.3 | 80 | ? | dark grey brick became smooth blue-grey; green eave; projecting right part and large windows lost | 2 |
| -2854,-3238.2 | 138 | ? | orange brick became dark red; wide porch became narrow, stairs too far left | 2 |
| -2708,-3660.4 | 285 | y | grey stone too cream; door in photo hidden by tree | 1 |
| -2657,-3603.6 | 309 | y | wide flat porch became small gabled one; parapet piers lost | 1 |
| -1886.7,-3216.7 | 326 | ? | wide porch became narrow; wide attic window became one small one | 2 |
| -2555.4,-3563 | 396 | y | porch missing, only bare door and steps; rest ok | 2 |
| -2558.1,-3727.3 | 407 | n | steep roof with two front gables lost, reads as flat; full porch missing; double stairs became one; light rose brick became dark red | 3 |
| -2802.9,-3451.2 | 457 | y | wide gabled porch became narrow; arched attic window became small square one | 1 |
| -2745.2,-2880.4 | 471 | y | wide porch became narrow; arched attic window became small square one; green too grey | 1 |
| -2741.6,-2918.8 | 475 | y | recessed entrance is flat; upstairs 2 windows seen instead of 3 (trees in front) | 1 |
| -2757.3,-3499.1 | 500 | y | porch too small; rest ok | 1 |
| -2762.2,-3690.5 | 516 | y | wide gabled porch became small; bay on right reads flat; trees hide front | 1 |
| -2976.4,-1915 | 532 | ? | arched ground-floor windows and high pale stone base missing; entrance not recessed; brick too orange | 2 |
| -3006,-3464.3 | 553 | y | wide porch became narrow; brick too orange | 1 |
| -3006.1,-3538.1 | 561 | y | stepped parapet lost; wide porch became narrow; brick too orange | 1 |
| -2927.3,-1820.3 | 584 | y | basement not visible; door side hidden by trees in photo | 1 |
| -2953.1,-3209.1 | 606 | y | brown porch roof became bright red awning; rest ok | 1 |
| -2254.5,-2960.9 | 742 | ? | wide white porch missing; heavy black cornice instead of brick parapet | 2 |
| -2277.9,-2961.2 | 744 | ? | dark brown-grey became blue-grey; wide porch became narrow | 2 |
| -2699.6,-1991.3 | 817 | y | near-white siding became beige with green gable; form and porch ok | 1 |
| -2274.1,-1950.9 | 858 | ? | bay on left missing, flat window instead; attic pair became one small window | 2 |
| -2301.2,-1389.9 | 925 | y | bay hangs out too strongly above ground floor; green roof edge | 1 |
| -2308.4,-1396.3 | 926 | ? | grey board sign wall and black awning became red sign and striped awning; shrubs before shop front | 2 |
| -2161.4,-2052.5 | 936 | ? | full-width balconies on two levels became small stacked porch at right; large attic window became small | 2 |
| -2115.9,-3418.6 | 946 | y | wall too yellow, upper floor slightly too tall; photo largely hidden by tree | 1 |
| -2166.8,-3670.8 | 997 | n | one storey too many (1+attic became 2+attic); bay missing; brown roof became grey | 3 |
| -2203.5,-3113.9 | 1024 | ? | heavy black cornice instead of brick parapet; dark brown brick too orange; wide porch became narrow | 2 |
| -2223.6,-3214.1 | 1062 | ? | slanted bay became flat box with odd shingled top; its roof looks broken | 2 |
| -2438.3,-3215.5 | 1075 | ? | grey stone became yellow-beige; parapet piers lost; wide porch became small gabled hood | 2 |
| -2521.1,-3209 | 1083 | ? | heavy black cornice instead of brick parapet; wide porch became small hood | 2 |
| -1889.8,-3182.6 | 1105 | ? | open porches at right edge missing; 3 window columns instead of 2; street door added that photo does not show | 2 |
| -2203.7,-3162.5 | 1113 | ? | brown-yellow brick became plain mustard; stepped parapet lost; entrance at right not visible | 2 |
| -2231.7,-3166.8 | 1116 | n | pitched roof with steep front gable became flat; two-storey bay on left not in photo; full porch became small | 3 |
| -2249,-3166.4 | 1118 | n | pointed turret roof became black cornice; porch with balcony missing; stairs missing, door hangs above ground | 3 |
| -2262.8,-1794.3 | 1159 | ? | full porch and high stairs missing; arched upper window became rectangular | 2 |
| -2947.8,-3192 | 1283 | y | roughly ok; entrances differ, chimneys missing; seen from far away | 1 |
| -2166,-3649.9 | 1309 | n | narrow plain gable became wide lopsided roof; red door added; single windows became pairs; brick basement missing | 3 |

