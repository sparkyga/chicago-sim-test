# landmarks-oldtown: Old Town, the Gold Coast, Lincoln Park west, five stations

Branch `claude/v2-landmarks-oldtown`. Pictures beside this file: `landmarks-oldtown-before-after.jpg` (27 places, V1 on the left, now on the right, same camera), `landmarks-oldtown-day.jpg`, `landmarks-oldtown-night.jpg`.

Scores are mine, 0 to 10, from pictures of ours beside photos of the real place. "V1" is `96b2a0b`, "hand-over" what the first session left (scored again, stricter than it scored itself), "now" what is handed in.

| Place | V1 | Hand-over | Now | Judged against | What was wrong at the hand-over, or what it is |
|---|---|---|---|---|---|
| St. Michael | 5 | 7.5 | 8.5 | photos | flickering doors, clock cut by a cornice, spire through its gables |
| Second City and its row | 5 | 7.5 | 9 | photos | fronts were thin walls; now four houses with real depth, the arches from the Garrick with heads and leaves |
| Zanies and neighbours | 5 | 7 | 9 | photos | one face ten times, no bulbs on the sign |
| Old Town gate | none | 7 | 8.5 | photos | |
| Corcoran's | none | none | 8.5 | photos | new, across from Second City |
| Steppenwolf | 3 | 8 | 8 | photos | the open steel sign was a closed box |
| Playboy Mansion | 5.5 | 8 | 9 | a frontal photo | rebuilt to its axes |
| Archbishop's House | 5 | 7.5 | 9 | photo | all nineteen chimneys, eleven rise out of the walls |
| Museum of Surgical Science | 6 | 7.5 | 8 | photo | limestone neighbour, statue and board where they stand |
| Charnley-Persky House | 4 | 7.5 | 9 | photo | two wings with the loggia between them |
| Ambassador | 5 | 7.5 | 8 | photos | stepped top, near and far |
| Esquire | 6.5 | 6 | 8.5 | photos of 1938 and 2006 | was limestone; brick, granite, fluted corner, neon |
| Biograph | 3 | 7.5 | 9 | photos | seven windows instead of ten, wrong letters |
| Lincoln Hall | 5 | 7 | 8.5 | photo of 2020 | was from text only |
| Kingston Mines | 4.5 | 5 | 8.5 | photo of 2026 | the front was invented |
| DePaul: Cortelyou Commons, student center, gate | 3 | 6 | 8.5 | photos | |
| Oz Park | 6.5 | 7 | 8 | photo | yellow bricks, Toto on his hind legs |
| Massacre lawn | 5 | 6.5 | 8 | photo | brick piers and hedge were invented; now fence, maples, worn ground, parking lot and cars stand where the photo has them |
| Old Town School | 4.5 | 7.5 | 9 | photo of 1968 | the Aldine building |
| Pequod's | 4.5 | 7 | 8 | the restaurant's own drawing | no photo from the street |
| Fullerton | 6.5 | 6 | 8.5 | photos | cream steel under milky sheets |
| Armitage | 5 | 6.5 | 8 | photos | |
| Sedgwick | 5 | 6.5 | 8 | photos | |
| Clark/Division | none | 8 | 8 | photos | |
| North/Clybourn | none | 8 | 8.5 | photos | |
| Latin School: Upper School | 2 | none | 9 | photos of 2013 and 2026 | new, with its glass storey, overhangs and entrance |
| Latin School: Middle School | 2.5 | none | 9 | photo of 2007 | new |
| Latin School: Lower School | 2 | none | 8.5 | photos of 2023 | new |
| 1547 North Dearborn, the school's mansion | 2 | none | 9 | photos of 2023 | new |
| 1527 North Dearborn | 2 | none | 7.5 | photo, half behind a tree | new |
| Three row houses beside the school | 2 | none | 9 | photos of 2023 | new: golden stone, brownstone, brick |
| Germania Club | 2 | none | 8.5 | photo, postcard | new |
| Fifteen Fifty on the Park | 1 | none | 9 | photos of 2021 and 2024 | new, with the kept front of the Village Theatre |
| The Parkside (tower) | 3 | none | 7.5 | backgrounds of photos | new skin |

## Where it is

`src/landmarks/exteriors/`: `stmichael.ts`, `secondcity.ts`, `wells.ts` (Zanies, Corcoran's, gate), `stages.ts` (Lincoln Hall, Kingston Mines, Pequod's, Steppenwolf), `goldcoast.ts` (Playboy Mansion, surgical museum, Ambassador), `archbishop.ts`, `charnley.ts`, `esquire.ts`, `biograph.ts`, `aldine.ts` (Old Town School), `depaul.ts` (DePaul, massacre lawn), `parks.ts` (Oz Park), `subway.ts` (two subway stations), `latin.ts` (Upper and Middle School), `dearborn.ts` (Lower School, mansion, annex, row houses, tower), `germania.ts` (club, Fifteen Fifty). `src/landmarks/trains/dress.ts` dresses the platforms of three L stations. Clearings, cuts and groups are in `exteriors.ts`, arrivals in `fronts.ts`.

## How it was measured

The fronts are measured, not drawn by eye. Named lines of a photo go into a small solver that returns metres, and the survey heights of the map are the second witness. Typical error 1 to 2 pixels. The solver is `.v2/tools/elev.py`, with a guide at its top: it works for any crooked photo, for overhangs, and for corners with two fronts. For the massacre lawn the spot of the photographer was worked out from the houses behind it. It turned out to be the south fence, not Clark Street, and the parking lot had been six metres off.

## Decisions

- **Which year.** Places look as they do today, except the Esquire: as it was until its marquee came down in 2011, at the height of 1938 (21 m; what stands there now is higher). Fifteen Fifty on the Park (2020) replaces three low houses the map data still has.
- **Trees.** 84 of the 119,881 mapped trees are gone. Of the 55 that were taken out one by one, 38 were roof edges, chimneys and lamp posts that the laser survey took for trees; 17 are real and stood in the view. The rest stood where a building or a square is now.
- **Words on signs.** No logos: the school's helmet is left out, chain shops in the Germania Club became COFFEE, CLEANERS, BOOKS. DePaul's statue carries a line of ours instead of its real inscription, which is a quote. House numbers only on public buildings.
- **Heights.** The student center is lowered to its real eaves, with the plant room drawn on top. The hotel is cut to its shoulders and its top is drawn, also from far away.
- **Thirteen arrivals** moved to where the front is seen whole.
- **Rebuilding without a gap.** A group that was built before the map tile next to it had arrived was dropped and built again: the building blinked out half a second after a landing. `Sites.renew` in `src/game/sites.ts` now keeps the old one in the picture until the new one is. All exterior groups of the city use it, also when the season changes.
- **Seasons.** Red maples are bare in winter, tubs hold flowers in summer and green twigs in winter, street trees that a landmark plants are trees of the common grove.

## Tests

Full run on `696009d`, with the common branch of 07:00 UTC in it (trees, gardens, music); what was red there ran again on `38cdd3a`:

- `tsc` clean, data test passed, headless suites 60 of 60, browser suites 61 of 69.
- Seven of the eight red browser suites fail with the same message on the common branch without my work: `animals`, `murmur` and `sound` (the stand-in for audio had no `createMediaElementSource`), `beachhouse`, `hands`, `jobs` and `rides` (a song that is broken off counts as an error).
- The eighth, `skyline`, is mine: see "Cost".
- When everything ran at once on four cores, eight more suites failed or crashed: `batting`, `courts`, `continue`, `sidewalk`, `terrain`, `green`, `fishing` and `benches`. The first seven passed alone, on my state. `benches` was a real fault: a clearing at the student center had swallowed a mapped bench. It is back, 14 of 14.

After the last merges my tree is the common branch of 08:39 UTC plus this report, its pictures and a faster check, so whatever is red there is red on the common branch. Around my work: `exteriors` 22 of 22, `fit` 23 of 23, `places` 5 of 5, `trains-cost` 3 of 3, headless `stoops`, `fronts`, `city`, `visit`, `people`, `pins`, `grid`, `kit` and `halls` all passed. Red, and not from here: `skyline` (209,490 triangles round the Hamilton statue, 46 draw calls at the Cortland Street bridge), `trains` (a door gap of 13 cm), headless `benches` (26 benches where nobody gets) and `green` (yards that reach onto the new streets).

New checks: light pools only after dark; houses stay in the picture while they are built again; the red maple on Dearborn is bare in winter; trees planted by a landmark come and go with it (all in `exteriors`). Headless suite `stoops`, 5 of 5: steps and thresholds of nine doors, nobody walks through the walls, drawn paving carries, nineteen chimneys.

Changed check: the sign check of `exteriors` counted every hidden mesh as an unpainted sign. Now it counts signs, because neon and light pools are hidden by day on purpose.

By eye: 32 fixed views after the last three merges, twelve places in deep snow, four in summer, October and snow, the night sheet, and one search for plants that grow through my paving (45 in the parking lot on Clark, now none).

## Cost

Quiet machine, one group each. Budget: 150,000 triangles, 40 draw calls, 25 ms to build, 1 ms to update.

- Largest: St. Michael 31,956 triangles, Second City 25,870, Archbishop's House 20,640, Germania Club 20,218, Fifteen Fifty 19,294, Ambassador 19,050. The median of my 28 groups is 11,100. Two to five draw calls each.
- Built in 0.3 to 12.7 ms, updated in at most 0.02 ms.
- The seven groups round the Latin School were cut from 125,846 to 97,400 triangles, Second City from 33,052 to 25,870. In 24 pictures before and after, at most 1.2 % of the pixels changed: edges of window bars and hedges, the shade of a curtain.

**`skyline` adds up all groups within 300 metres.** Its limits were 40,000 triangles and 12 draw calls, from the time when exteriors were signs and statues. The corner of Clark and North Avenue has 138,690 and 32. I left the check alone. With landmarks-west its limits went up to the budget of `docs/building.md` (150,000 and 40), and this corner is inside them.

landmarks-north solves the same problem at the root: its kit does not draw pieces narrower than a pixel and a half, and its version of the check keeps 40,000 and 12 but counts only what is drawn. I tried my work on it in a scratch merge: 60,421 triangles and 27 draw calls at the fullest place. So its kit is worth having, and its limits would be red here. 75,000 and 30 would hold.

What a whole picture costs at that corner, shadows included: 1.75 million triangles in 183 draw calls on a desktop, 1.44 million in 158 at the size of a phone. The exteriors are 419,000 and 340,000 of them, and 149,000 and 101,000 with the kit of landmarks-north.

## What is wrong or approximate (for LOG.md)

- Sides no photo shows follow the rules of the measured front: south and west of the Archbishop's House, south and east of the Upper School, west of the Middle School, the back of Fifteen Fifty, the upper floors of 1527 North Dearborn.
- The bridges between Upper and Middle School exist, but where exactly they sit is a guess, and so is the plan of the roof garden.
- Sources give Fifteen Fifty ten or eleven storeys. The photos show shops, seven rows and a metal storey, 37.5 m in all, and that is what stands here.
- The heights of 1547 North Dearborn come from photos and do not agree with the laser survey (13.6 m on average).
- Under the tracks at Sedgwick the street columns are cream in reality, ours are brown: they belong to the track. Fullerton's street hall is the common one.
- The turret roof of the Old Town School comes from one word in a text and the survey height.
- Pequod's follows a drawing, not a photo.
- The way into the massacre lawn and the sign on its fence are ours; the real lawn is closed. Of the apartment block beside it only the brick foot is after the photo.
- The Constellation (north of 1547 North Dearborn), Sandburg Village and the bus terminal at North Avenue are still what the map makes of them.
- Street trees hide part of the Lower School and of the mansion from some sides, as they do in summer.

## For others

- `exteriors/openings.ts`: `pierced` draws a wall with real holes and their sides, `glazed` fills one (bars, shades, lit windows), `face` gives any wall its own frame for drawing, boards, solids and light, `bead` is a ball of eight faces.
- `exteriors/floods.ts`: `floods(k, p, pools)`, light on walls after dark, one draw call for each group, none by day.
- `exteriors/trees.ts`: `trees(k, spots, kind)` plants trees of a chosen kind for as long as a landmark is there, without a draw call (`g.world.plant` is for trees that always stand). `redMaple`, `potted`.
- `pave`, `path` and `apron` in `exteriors/arches.ts` lay a floor as well: feet stand on it and no plant comes up through it.
- `clearWall(..., { bare: true })` takes windows, doors and cornices off a mapped wall that is covered. `g.world.cut(x, z)` without a height removes a mapped building.
- `k.gone.push(...)` in an exterior group: what to put away when the group goes.
- Surfaces `M.HEWN` (rough stone), `M.PUNCHED` (sheet with holes), `M.MILKY` (sheet that lets daylight through) in `src/game/art.ts`.
- In an exterior group `p.frame()` has to come before `p.stairs`, `p.floor` and `railing`: they draw in the frame that was set last. The material of these groups shows both sides, so no sheet needs drawing twice, but a sheet on the ground has to face up or it shades itself.

## Proposals

- Map entries for the Latin School, the Germania Club, the two subway stations and the Old Town gate. They are built, but the map does not name them.
- At the Biograph: follow the way John Dillinger went on 22 July 1934, from the seat to the alley, six stops with one line each.
- At St. Michael: ring the hour from the tower, heard in the streets around it.
- The wind wheel on the Upper School's roof turns; a jetpack finds a garden next door. Both could be things to spot.
