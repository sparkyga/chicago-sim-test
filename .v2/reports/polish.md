# The polish round: hand-ins

Began on fe95a354, December 29, 04:57 UTC.

| Job | Commit | What | Open |
| --- | --- | --- | --- |
| hawk, from the afternoon | with this commit | the test empties the street before its made-up rounds, as a real round does; 53/53 | |
| `sites.ready`, from the afternoon | with this commit | the distance to a place is asked before anything is looked up: the same answers, the animals at the beach take 0.73 ms in place of 0.81 (mean of three runs each) | |
| lincolneast, a tool | f4715d63 | `plain.py` finds pages written in lists and loops too; before it counted two of three as plain | |
| types-new, a word | 35369402 | `type` in a page for buildings since 1950, see `.v2/briefs/hoods.md`; nothing is drawn yet | |
| flicker, a tool | 0ac465d0 | `tests/tools/flicker.cjs` finds surfaces up to half a millimetre apart that fight for one place; 91 views of Wicker Park: 4 small places | surfaces of nearly the same color and lines one pixel wide are missed |
| fences, done | aed9fc0e, efcc99e7 | fences and gates end at houses, steps, porches, trunks and poles. On the whole map: in house walls 3,583 to 40, in trunks 2,602 to 17, in porches and stairs 1,222 to 62, on the public walk 381 to 8, in the way to a door 63 to 14, before a garage door 676 to 2, two side by side 475 to 186 | bays that only `facades.ts` draws are not known; 870 m of fence still float; board fences at the end of two alleys (-1876,386), (-2956,-1734) |
| types-new, done | b85c0d3f, 5dbc8ca8 | seven ways to put a building since 1945 together, for pages (`type`, `box`) and by lot; doors behind balconies, wide entrances, car parks with ramps; 215 houses with a blank upper front mended, shop fronts for 15 stores without a shop on record; 2,665 of 12,760 buildings changed, no page | shares by decade by eye from 30 pictures; 8 corner houses with a blank wall; no garage doors on the street in rows of townhouses |
| types-old, done | 98754268, 5686beb0, ad5e2939 | houses by rule until 1945: upper windows that do not go with the door 3,568 to 221, wooden boards into the ground 2,823 to 0, flat wooden roofs with a bare edge 774 to 243, 56 long fronts divided; by lot 326 round towers, 488 high bays, 731 crests; gables that broke over a recess 424 to 0; houses of a row differ; 138 gables of pages mended; 63 old stores drawn as houses | shares by eye; eight gables made by hand still break; long side walls at corners without a door |
| lincolneast, done (with nearnorth) | 2cb5e8ef, afc19730 | 728 of 1,401 and 261 of 410 with a look of their own (562, 197 before); eight fronts on Halsted, Lincoln and Belden by hand, Park West, 36 names of shops | 120 large buildings by records only; Park West's canopy is a guess |
| trees, done | 5503a1a1, 1d1fc13a | trunks step to the curb, out of walls, steps, doors, cars and fences, by a rule in the worker: with a fault 20,705 to 561, in the middle of the walk 6,938 to 84, before doors 1,092 to 0, in houses 576 to 53; crowns far into a house 46,401 to 4,661; 119,403 trees of 130,825 are left, about 8,500 gone stood in a back porch | within 2 m of the edge of a block a trunk may stay or go wrongly; from 560 m (320 on a phone) trees stand where the survey has them; `green` compares near and far trees by their place in the survey |
| broadway, done (with lincolnnorth) | 3083520a, be91def0 | about 300 pages for large plain buildings, some 40 fronts by hand, the substation on Clybourn, 2401 to 2447 N Clark as eight fronts, 680 roofs in the color of the picture from the air | nearly all pages without a photo; 348 larger houses still by rule |
| backs, done | 6a791310, 331885ab, 5d74ae9b | 58,416 of 60,073 roofs in the color of the county's picture from the air of 2025 (`public/data/roofs.bin`, new, 56 KB), seams, patches, drains; 16,137 wooden stairs behind flats with floors one can stand on, 5,670 decks behind new flats, 2,146 on roofs, 1,691 on garages; side walls mended and sooty | triangles +0.4 % (phone -1.1 %, Wellington +0.9 %); which roof has a deck is a guess; long back walls of schools and stores still plain |
| passages, done | 51889fae, 9240f5b2, 25135c28 | twelve tunnels for walkers and bikes: North, Division, Oak, LaSalle (2), Fullerton, Addison, Stockton Drive (3), Clybourn station (2); new suite `passages`, 94 checks | all look alike inside after one photo; heights below the roads worked out from both ends; the game's own walkers do not use them; two bus stops at Division left out; the road tunnel of two lanes at Oak Street (2181,2008) to (2186,1934) is not built |
| oldtown, done (with goldcoast) | b7adeadc | 307 pages (190 and 117), 1250 N LaSalle, Royalton Towers, 1219 and 1325 N Wells, five more places by hand; two stairs off public walks; tools `narrow.mjs`, `walklines.py`, `who.py` | two thirds without a photo of the front; 300 plain ones left in Old Town; 750 W North stands finished by a permit alone |
| lakeviewwest, done | e0dd0340 | 176 large plain buildings drawn whole on Ashland, Lincoln, Belmont, Diversey, Clybourn; Whole Foods, the fire escape at 3160 N Lincoln, 3111 N Hoyne mended | no photo for nearly all: how fronts are divided and their colors are guesses, the pages say so |
| lakevieweast, done | 8b34319b, 67ac6145 | 247 pages, 22 of them on Diversey drawn again from records and the air; the Point at Clark with its glass tower, Viridian, 3833 N Broadway, the Belray and seven more by hand; 30 corner houses with windows on the long side; 1,200 roofs in their color | most pages without a photo; 3252 N Kenmore lacks its two corner towers; goes on as lakevieweast-2 (south of Belmont) and lakevieweast-3 (north) |
| bucktown, done | b576f8c4, 4d85ccab | 420 pages: 131 large buildings, 174 houses since 2006 after permits, 56 since 1955; stores on Elston, Logan and Ashland, four storage houses by hand | fronts and colors mostly guessed, the pages say so; `houses` red until `hung.ts` is made; not looked at at dusk, in snow, in summer |
| depaul, done (with lincolnwest) | fc718557 | 255 pages for large plain buildings and houses with a wrong year, 100 shops by licence; 908, 939 and 1000 W North, 1623 and 1714 N Sheffield, the power station at 1141 W Diversey and four more drawn whole | no photos: colors and windows are guesses; signs of warehouses repeat on Kingsbury and Racine; sidewalks not walked |
| joints, done | ba93ef5b, 718b4e25, 693fa9e9 | what hangs on or stands before houses against walls, walks, trunks, poles, cars, wires, each other: 3,512 pairs to 1,314 on the whole map; wires through houses 611 to 74, front walks into a house 119 to 2; finder `tests/tools/joints.mjs`; `alleys.bin` made again | 74 wires whose house lies in the next tile; 163 trunks in things made by hand, many along the quays |
| flicker, done | 3bc1bf04, c74756a3, 0e87080d | near plane 0.3 m behind somebody and 0.8 m in the air (0.12 in first person, in games, beside walls); walls by rule give way to what is made by hand; doubled walls in `facades.ts`: 20,756 places to 1,097; surfaces less than 3 mm apart on the whole map 44,429 to 11,090; seen from sidewalks 37 to 13 of 330 views | 82 places by hand in `polish-flicker-list.md`; long fences appear at 190 m; seven checks accept 0.12 or 0.3 after a game |
| wickerpark, done | 650e0a1b | 180 large buildings with pages after permits and records, 34 shops where homes stood, nine blocks on Western, Damen and North, Lowe's, the Comptometer factory, Saint Elizabeth and more by hand, 714 roofs | almost no photos, the pages say so; seen only in winter at noon; sidewalks not walked |
| walks, done | 95dc220b, ba709e9f | one sheet of front walk from the last step to the paving: over the sidewalk 6,431 to 28, slab over paving 6,269 to 6, lawn between steps and sidewalk 983 to 3, no walk 460 to 99; curbs let down before alleys, drives and crossings; park paths without a gray rim, 45,769 m2; 355 things moved out of the way | triangles +1.0 %; 957,652, -2480,-1050, 117,-2060 not done; about 150 slabs on the road that are islands or medians |
| oldtown-2 | e36de0f4, 64a3c25f | 324 homes of Old Town with the year, flats and walls of the county instead of those of the house torn down before them; garages in ten fronts, the bank of 1961 at North and Clark; its rule for 554 more homes on the map is in `build_houses.py` | hardly a photo of a front |
| northcenter 1 | e5379111 | 323 pages, Lathrop Homes north of Diversey, the clock tower at 1801 W Larchmont, doors for 8 rows of town houses and 14 long blocks, 39 shop names | fronts likely for their year, not seen; +3 % triangles at Lathrop |
| westtown 1 (with ukrainian, gooseisland) | 78054609 | 81 halls, stores and storehouses drawn whole, nine rows of town houses, 384 pages, 23 houses of Noble Square; the long wall at -840,1379 is six lots with one name | bays and colors made up; not seen in snow, in summer, from the sidewalk |
| viaducts, done | 2029c319, 9aa95916 | Irving Park, Belmont, Fullerton, LaSalle Drive and Diversey Harbor below the Drive: level walks, walls, beams, lamps, two murals; `world.carve` cuts the ground upright; level ground before every bank wall; 43 missing walls, girders below 35 decks of the Kennedy, 200 lamps; pavement steeper than 1 in 2 below bridges 2,796 to 1,085 m2 | undersides not after photos; gray bank cone at Damen south of the river; Ashland and Armitage restless above the walk |
| southport, done (with wrigleyville) | 14f27d60 | 269 pages, 128 corner houses with windows on both streets, five houses gone, the bow of 3630 N Southport off the walk, 3700 N Sheffield and three more by hand | nearly no photos; what 400 looks along the walks found is in `polish-southport.md`, not mended |
| lakevieweast-3 | 4a962cae | 442 pages north of Belmont, 3640, 3171 and 3256 N Halsted, 3217 N Clark and three more by hand | no photos for nearly all |
| lakevieweast-2 | 7b99acbd | 384 pages south of Belmont, 48 shops by licence, 3001 to 3025 N Clark, 740 W Diversey and two corners by hand; tool `twins.mjs`; 19 pages out again that DePaul or Lincoln Park North drew better | no photos for nearly all |
| lincolnnorth-2 | 3cf28f90 | 326 pages, 37 fronts with doors, bays and gables, 46 shops by licence, 293 roofs | four houses after a photo; 800 smaller houses by rule |
| depaul-2 | c58f9c41, 0355ea0a | the open table, 1561 N Fremont, 1200 W Fullerton, 63 pages, 31 shops; the fences of two parks off the public walk, gates open away from it | half of the sidewalks looked at |
| wickerpark-2, done | 7eb44205 | 201 pages, De Diego and St. Aloysius with windows on the long sides, two houses on Hermitage, street doors on ten long fronts | no photo for any of the 201; top floors set back look like thin boxes on four roofs |
| eyes-alleys, done | 1b6cd202, 5ef89d3d | 2,147 views of alleys; garages with one car door on the paving: doors into a yard 17,727 to 443, before a wall 786 to 5; poles before garages 60 to 0; doors on 2,515 landings of cottages; no fence and no pole before a garage door; lamps over back doors; bare walls at alleys with doors, meters, vents; `alleys.bin` made again | two thirds of the views not looked at; 634 larger porches without a door; steps at -2609,-2505 end in the lane |
| eyes-ne, done | 31d69914, 675c844c | balconies that stand out have a rail on top on their sides: 6,600 bars without one on 362 houses, now 0; towers on a low base have open balconies in the wall over the shops, 13 buildings; canopy posts in the middle of a walk 23 to 1, awnings in the house next door 23 to 2; the block at Addison and Clark stands on the ground; finder `rails.mjs` | 64 narrow places in the quarter, 11 looked at, none changed; 24 remarks on new houses at sunset, in snow, at night not mended |
| eyes-se, done | branch of 08:52, bc6ee0f8 | the road tunnel of two lanes at Oak Street, ditches behind its ramp filled; all 1,314 views below bridges looked at, LaSalle Drive, Diversey Harbor and Augusta mended; light slits at curbs below bridges closed, girders of 35 decks out of the walls; Moody Church, the Cultural Center, the Esquire without flicker | traffic does not use the tunnel; folds in the walk at Fullerton (-2590,-544); **the sidewalks of the southeast were not walked, nor its new houses seen at dusk, in snow, at night** |
| rest 1 | 8def542d | 372 large plain buildings compared with the records, 90 drawn whole, 145 pages; `plain.py` leaves out what is drawn whole by hand | hardly any front after a photo |
| eyes-parks, done | be9d65c0, 4aec1a55 | 32,439 m2 of ground in parks: gravel off asphalt, stone and concrete, slabs off paths; 17,157 m2 of path at the river and the harbors level to its edge; lawn at the harbors level with the path; two scripts for tiles; nothing found in snow and at sunset | firs over paths and trunks at their edges; iron fences look like pale sheets over the water from 25 m; 26 things in paths without a free place |
| eyes-sw, done | 80ba23f9, c5097921, 1bbbe129 | paving where a house stands on the walk, 463 places; 1,853 crumbs of lawn in paving gone; bank walls below the Metra at Ashland and Webster; walks under a metre without a way round 155 to 78, with the work of the others; script for tiles | 57 such spots are left, half of them beside things made by hand; eight houses right at the curb |
| eyes-nw, done | branch of 08:59, aef3750f, cb972167 | a trunk in a back porch steps into the yard: 119,727 trees to 126,593; chain link keeps its mesh from afar; no boards before the front of a house; hedges, planters and a pillar off five walks; the trap at -1607,-3581 closed; no firs over paths; 2,065 loose bits of fence gone; iron fences keep their bars from afar | 52 narrow points left in the quarter, mostly lines of the map inside new houses |
| eyes-oldtown | 9a0c7102 | 939 views in Old Town, the Gold Coast, Near North; a car out of the Old Town arch, fences off shop windows on Clark and Rush, paving round a shelter on Halsted, two trunks; `world.clearing` can cut fences of the map | two thirds of the views not looked at; a tree in the walk on Menomonee (883,650) |
| eyes-lincoln | aad37588 | 763 views in Lincoln Park and DePaul; fences off the walk on Halsted, rails with posts on Seminary, works on Marcey free, bicycles clear of fences on the whole map | two thirds of the views not looked at; nine walks under a metre without a way round |

## Tiles, packs and lists

Map tiles are made here, one after the other: viaducts, then walks, on the tiles as they are on main. trees and viaducts need none. **walks: done at 06:58** on the tiles of main (301 tiles, `overview.bin`, `street.bin`), a second run changes nothing. Then `build_paths.py`, `build_quays.py`, `build_rounds.py`, `build_passages.py`, in this order: **done at 09:02** (5d331292, 501 files), run again they change nothing. `build_quays.py` in its second version, poles and wires after it: 8c46e096. `pipeline/build.sh` calls all of them after `build_street`; the whole of it was not run from the start. Each in a commit of its own.

Made on 4b997aa6 and again on ae7e66e8 after the last hand-ins: `hung.ts`, `aprons.ts`, `hands.json`, `fences.bin`, houses.bin, `trunks.json`. To be made again at the end: the same where the eyes add things by hand, `src/world/trunks.json` (`tests/tools/trunks.mjs --list`), then `ways.bin` (fences, trees, floors of back porches, tunnels).

## Usage

| UTC | seven days |
| --- | --- |
| 04:38 | 0.35 |
| 05:06 | 0.37 |
| 05:12 | 0.38 |
| 05:24 | 0.39 |
| 05:38 | 0.40 |
| 05:58 | 0.41 |
| 06:26 | 0.42 |
| 06:41 | 0.42 |
| 07:06 | 0.44 |
| 07:27 | 0.44 |
| 07:34 | 0.45 |
| 08:16 | 0.46 |
| 08:47 | 0.47 |
| 09:39 | 0.48 |
| 10:37 | 0.48 |

## Tests on the way

- `animals-ready.patch` stays out: `animals` was red once in three runs with it, a pigeon in a wall, and green three times without. `sites.ready` also says yes while the ground is not loaded yet. Kept for half a second, that yes lets birds settle where a wall is about to come. The faster `sites.ready` takes its place, `animals` 28/28 three times.

- 04cbe993 (fences): data, tsc, `yards free walk stoops visit green` green.
- 705b64fc (types-new): browser `neighbors exteriors shaders` green.
- 1553d380 (types-old, garage fences): data, tsc, `free finder yards fronts visit curbs` green.
- `roofs.bin` goes by the order of the houses in `houses.bin`. That order comes from the map tiles alone, so new pages do not disturb it; checked after the merge of backs, 60,073 the same. Check again when tiles with buildings change.
- 9dbe42d0 (trees): data, tsc, `walk street-player green hawk gap city traffic stoops visit over-gates houses` green. `free` is green on 1d1fc13a with the seeds 869792 and 912855, which were red.
- 9b96a818 (tunnels, backs, Old Town): `street parks lanes curbs alleys` green, `city` red (53 wall faces on others, 35 on b24216cf), with flicker.
- f7ded6ba (joints, flicker, the neighborhoods until 06:43): browser `walk phone tennis courts-phone street exteriors booth trains-clear`, headless `lens` green.
- b24216cf: `green` red, plants in the air at a portal of LaSalle Drive; mended with passages 2, 13/13 on f36bff5b.
- 04da0fe3: 17 suites that had not run in this round (`benches grounds oldsaves seams postcards atbat guests playgrounds zoo-walls bloomingdale records pages parks people net westside`) green but `aprons` (list to be made).
- f6948a59: `city` 6/6, `green` 14/14, `book`, `near` green. Before it, on the state with all rules: `passages lanes curbs grounds landings ramps stoops` green.
- 4b997aa6: `hung.ts`, the strips of `aprons`, `hands.json`, `fences.bin` and houses.bin made again after all hand-ins; `houses` 4/4 when the list was made, `aprons` 4/4, `yards stoops near`, data green. The full headless set runs on it.
- 144 tall flats that the map dated before 1945 get the county's year (`build_houses.py`).

## The full set

On 8c46e096, after the last hand-ins, spread over the machines; `houses`, `aprons` and what is near the last merges on ae7e66e8.

| Part | Result |
| --- | --- |
| headless 1 | 30 of 31 green; `service` 16/17 by chance: a garbage truck touches something or stops late, red in 4 of 15 runs, on main in 2 of 12 |
| headless 2 | 32 of 34 green; `memorials` 20/21, ours: the lily pool had 297 triangles over its limit, because the bank beside it changed, mended; `parade` 64/65, somebody in the way of a trumpet for a moment, green alone and on main |
| headless 3 | 30 of 32 green, both reds green alone and on main: `window` 32/40, the friend at Belmont not called as on December 25, the rest follows from it; `traffic` 14/15, two vehicles touch once at -35,-2186 |
| headless 4 | 32 of 34 green (`houses` separately); `near` 7/8, its list was older than the tunnels, green on the head; `snowman` 35/36, ours: the wall of the new passage below Stockton Drive stood in the straight way between two snowmen at 1242,43; it ends two metres beside it, the way round is less than a metre longer, the test takes it, 36/36 |
| headless 5, 6 | 39 of 40 green (`aprons` separately); `benches` 13/14, ours: a script had moved a bench off a path into a fenced tennis court, where things are cleared away; it stands at 1444.5,-1548.5 now, 14/14 |
| browser A, D | 41 of 41 green, `echo` at its repeat (a speed check) |
| browser B, E | 40 of 40 green at the first try |
| browser C, on 45b4116a | 21 of 21 green, 367 checks |
| before the release, on dfebf743 | browser `load late places trains-clear start phone exteriors walk neighbors`, headless `saves oldsaves visit papers near book` green |
| on ae7e66e8 | `houses aprons free visit green walk yards stoops gap` green |
| on 8d2aa42c, after the southeast | `free visit green book city lanes memorials parks yards seams` green; `houses` 4/4 on 3a93ff2b |

Online since 11:09 UTC as 7a18865c, outside `.v2` the same as dfebf743. On that commit the whole set ran once more: browser 102 of 102 (`zero` and `echo`, speed checks, at their repeat), headless 169 of 173 at the first run. The other four are green alone, and repeated on both versions they are not worse than on 08c618d8: `parade`, `stations`, `street-player`, `service`. `free` with twelve seeds: 11 green, one gives up on the terrace at 2077,2009.

To look at first next time: `service`, the garbage truck does not always stop for somebody right before it, red in 5 of 21 runs on states of this round, 2 of 16 on 08c618d8. Too few to say whether that is worse.

## Numbers

On 8a854259, those of the version online (08c618d8) in brackets.

- Pages: 16,366 (11,105).
- Ten streets: 1,308 k triangles (1,294 k), phone 785 k (790 k). That is 1.0 % more and 0.6 % less.
- To start: 15.8 MB until nothing loads any more (14.8), main script 2.80 MB packed (2.83). The folder `dist` has 158 MB (156).
- Routes: 612,637 squares (609,475), 133,384 closed ways; `finder` 30/30, `route` 12/12. On foot they use 11 of the 12 tunnels; not the one to the east platform at Clybourn.

## What is left

- Places without a way out: the lead searched the whole map on 8c46e096, eight places; six have ladders now (`ladders.bin`, 1,560, in 5e5f1abc), one is closed, one is the roof beyond the border. The terrace of The Whitney, -1030,1896 and 1245,935 were tried one by one: a way out everywhere.
- `free`, now and then, a gap between two roofs that catches somebody: 3436 and 3438 N Hamilton (-2677.25,-2705.85, seed 303763), -266.6,-3810.8 (seed 771, older than this round).
- `free`, seed 104: gives up on a terrace at 2077,2009, 11.7 m up, on main too. The lead tried every spot within 16 m: one gets down by a ladder. The check searches less far than the search over the whole map.
- `free`, seen once each and not repeated: a hover stuck at 610.3,-2498.8 (seed 222), a moped at 309.69,-1998.10 that does not move (seed 51234).
- `bystanders`, by chance: people look elsewhere 1.2 to 2.5 % of the time in ten runs on fe6b4b9d (mean 1.8), 1.1 to 2.4 % in nine on fe95a354 (mean 1.5); single runs of 3.0 and 3.3 % on the way. "Nobody stops dead" red in 2 of 10, green when repeated. Red in the full set: run it again with other seeds first.
- `street`, now and then: somebody 0.12 m in a post at -101.7,-2209.1.
- Narrow sidewalks: `polish-narrow.md`, 256 places. Faults by owner: `polish-faults.md`. Flicker: `polish-flicker-list.md`.
- Ladders: all 1,560 were climbed, every one that stands leads up. 149 entries of `ladders.bin` do not stand, because their wall no longer fits (129 on main): `ladders.json`. `free` took seven such twins and two narrow ledges for broken ladders; it asks for the very ladder it picked now.
- The southeast (Lincoln Park, DePaul, Old Town, the Gold Coast) and the alleys were looked at in every third view.
- Trees: about 4,200 of 131,000 found no place. Firs and trunks at the edge of park paths are the fault seen most often in the parks.
- The start is 1 MB heavier than before the round; which files make it was not looked at.

## What waits

- What the neighborhoods found for the owners of rules: `polish-faults.md`.
