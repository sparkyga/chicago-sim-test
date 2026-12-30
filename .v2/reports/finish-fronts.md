# Fronts: houses by rule

Branch `claude/v2-finish-fronts`. Picture `finish-fronts.jpg`: twelve places in winter, before above after. **`houses.bin` has to be made again** (`pipeline/build_houses.py`); it is not in the branch. Without it the new shares of brick, the rows and the colours do not show.

## How the shares were counted

Two samples of street photos, by lot. Helpers noted each front on a form with 18 questions; they knew neither the rules nor the records.

1. 389 photos of KartaView (nearly all October 2022), mostly Halsted, Clark, Southport, Sheffield: all 149 houses by rule that were in the picture, the rest with a page. 296 could be used. One development was in it 26 times and counts as one house.
2. 240 photos of Mapillary (2022 to 2024), by lot from the 2,946 houses by rule that a good picture shows. 199 could be used. These are side streets, but 187 of them lie north of Fullerton and none in the southwest (south of Fullerton, west of Ashland).

Then 117 fronts of the game went through the same form, to see whether a helper calls a thing what the rules call it. Windows, hoods, frames, bands and steps: yes. Colours: yes, but red and orange, white and cream run into each other. A wooden house without a window head is noted as "wood", so heads of wooden houses are left out.

The notes are in `tests/tools/fronts.json`, the table comes from `node tests/tools/shares.mjs` (5 seconds), `--fit` moves the factors (`STREET` in `look.ts`). The photos count as many as they are, the shares of the pages as 20 houses. So where there are few photos the rules stay between the two.

## The same houses, photos beside rules

Second sample only, because the first fit did not know it: of a hundred houses so many would have to change for the rules to have the shares of the photos.

| | until 1945, before | after | since 1980, before | after |
|---|---|---|---|---|
| wall | 8 | 6 | 20 | 8 |
| colour | 22 | 15 | 31 | 21 |
| bay | 23 | 8 | 11 | 11 |
| windows | 31 | 8 | 29 | 22 |
| porch | 36 | 16 | 23 | 21 |
| band between floors | 14 | 5 | 7 | 16 |
| garden floor | 35 | 16 | 59 | 37 |
| steps | 39 | 35 | 60 | 40 |
| frames | 7 | 6 | 12 | 9 |

"After" was measured when the second sample was already in the fit, so it says how well the rules can follow, not how well they would do on a third sample. Before that, with the first sample alone: windows 31 to 17, porch 36 to 24, garden 35 to 24, bays 23 to 16; bands and the colours of new houses got worse, which is why the second sample was taken in.

Photos / rules now, in percent, both samples:

| | brick until 1945 (109) | boards (105) | brick and stone since 1980 (139) | stone until 1945 (23) |
|---|---|---|---|---|
| single windows | 63/61 | 63/58 | 33/31 | 92/68 |
| pairs, triples | 36/36 | 36/39 | 29/33 | 8/13 |
| wide panes | 0/3 | 1/4 | 14/15 | 0/19 |
| slanted bay | 23/26 | 43/39 | 5/7 | 68/57 |
| nothing before the door | 70/65 | 16/22 | 52/61 | 65/48 |
| porch along the front | 3/2 | 28/17 | 0/0 | 0/1 |
| balconies one over the other | 4/0 | 7/5 | 17/12 | 0/0 |
| garden floor | 69/56 | 59/49 | 63/56 | 89/58 |
| red, orange, brown brick | 73/75 | - | 88/75 | - |

What was wrong before: 27 % of the houses since 1985 had panels, on the streets of the photos nearly half (photos 6 %); a wide pane on every eighth old house (1 of 208); a small roof over 28 % of the old brick doors (4 of 84); a garden floor under every third house (two of three); one new house in four with two or three steps (seven and more are the rule); dark gray fronts; hardly any brown brick.

## What changed

- **Material since 1985** by decade, record of the county and roof (`kind_of`), from 1,740 pages. Where the county says wood, 20 to 50 % have a front of brick, fewer the newer they are.
- **Rows.** Two neighbours are of one build if height, size, width and line of the front are as good as equal. Counted on 8,215 pairs with two pages: of the pairs the old rule called a row 63 % look alike, of the tight ones 7 to 9 in 10. Of the houses by rule 15 % stood in rows, now 11 %. `twins.mjs`: two pairs by rule look alike and are no row (one of them factories); the other 165 pairs have pages.
- **New houses have a window over the door** and a wide one beside it. Fronts with one hole on every floor: 556 before, 68 now.
- **Corner houses** have a side on their side street: uneven columns, a stair, a plain door near the back. Long walls on a street without a door: 1,186 before, 423 now: 167 have shops with doors of their own, 111 are schools, churches and the like, about 100 are homes, the rest towers and halls.
- **Garage doors** in the front of new houses that no alley, drive or lot reaches, with a drive to the street (about 120, all of 2900 to 3000 N Wolcott). No fence, hedge or bush on the drive; trees may still stand there.
- Higher stoops, full porches on wooden houses, attic windows that stand on their floor, no canopy to the curb before a small house, no awning over the edge of a low roof.

Pages: 0 of 17,284 have another look than on the common branch, when both have made `houses.bin` again.
Twenty streets by lot looked at last, in winter at noon: no fault of these rules seen. Dusk, snow and summer were not looked at.
Cost on the ten streets: 1,308 k triangles before and after, the same draw calls. A phone was not measured.

## Second hand-in

- **Storeys over shops** (498,-1690; 490,-1868; 392,-1534): a higher block counted its floors from the ground, not from the top of the shop, and a strip of wall over the shops had a squeezed row of windows. Of 478 buildings with shops, several blocks and storeys from a page 165 had as many as the page says, now 411. 326 lower blocks lose the squeezed row. 30 that were right have one storey too few now (such as -3334.3,-3812.3; -2925.5,-1898.1): their blocks end between two floors.
- **New words for pages** (`src/world/book/index.ts`): `leaf` the colour of the front door (five steps of red, green and blue each), `deep` a door that stands back in a frame of stone, `peak` a small gable over the door or the steps, `dormer` one with a gable or a hipped roof of its own. The dormer needs a roof that rises from the street, else nothing is drawn. No page has any of these words yet; they were tried on twelve houses and seen in winter at noon.
- **Colours of shops**: `paint` for the frames and the panels under the panes, `cloth` for the awnings; with `cloth` every shop of the house gets an awning. One colour for all shops of a building. Tried on eight houses, winter at noon.
- A porch on brick piers has no iron rail on its roof any more on houses with a page. On houses by rule two in five still may.
- Not taken: `iron`, `bayTo`. Not mended: a full porch comes out as a small roof where the outline of the survey holds the porch already (14 of 40 in North Center).

## Third hand-in

Four faults that twelve houses beside their photos had shown:

- **Bays under a gable.** The survey has the slanted bay of about 330 houses with a pitched roof in the outline, so its walls ran up into the roof. `unbay` in `look.ts` takes it out of the outline, and it is drawn like other bays, with a small roof under the eave (1922 W Cornelia). Nine odd outlines are left. Where the page says `bay: 'none'` the front is flat now. A page with `bay: 'turret'` under a pitched roof gets the round tower.
- **Corner shops.** On the side street stands one shop at the corner, more only where a name of today hangs; behind it a home with uneven windows and a side door. 492 walls, 10.5 km. Not for shops made by hand, not under 6.6 m of height. `spread.ts` counts the names of shops that are no longer there, so there may be gaps, no doubles.
- **Porches over a low floor.** A page with a porch and a base under 45 cm gets 45 cm, and its porch.
- The small gable (`peak`) and the rail were in the second hand-in already.

New words for pages: `upper` (colour of boards over a ground floor of brick), `block` (glass block in the basement windows, where the ground floor is 1.05 m up or more), and `closed` at the end of ENTRY (a porch closed in with windows, its way in stands open). Each was tried on two to six houses in winter at noon. Still not drawn: `iron`, `bayTo`.

## Fourth hand-in: porches

A judge who knew nothing had found the porch too narrow on 17 of 40 houses of North Center. `node tests/tools/porches.mjs` (new, half a minute) says what becomes of the 4,160 porches that pages ask for.

| page says | before | now |
|---|---|---|
| `posts`, 2,377 | all 1.9 m wide, 30 % of the wall | 1.9 to 4.4 m, half of them over 3.5 m, 58 % |
| `piers`, 639 | 493 drawn, 2.4 m in the middle; 146 none | 526 drawn, 3.5 m; 41 on posts; 72 none |
| `wide`, 645 | 482 drawn; 105 a small roof, 58 none | 556 drawn; 51 a small roof, 38 none |

A porch reaches from the corner of the house to a step in front of the bay, also where the survey has the bay in the outline; without a bay it takes 58 % of the front. A full porch goes along the whole front, bay included. Where there is little room it is 1.6 or 1.25 m deep instead of missing, then narrower. Of houses by rule with `posts` 6 in 10 have the wide one. What is still missing has no room for its stairs before the house (`withdraw` of photo-factory is about that).

Metal cornices since 1903 on homes are half as heavy, and the broad dark frieze under them is corbelled brick.

Looked at beside their photos: twenty houses whose porch a judge had named, in winter at noon, by me and not by somebody who knew nothing. Ten of them have the right kind of porch now, six are wrong because the page says something else than the photo shows (-2254.5,-2960.9, -2555.4,-3563, -2558.1,-3727.3, -2438.3,-3215.5, -2521.1,-3209 have none or a hood in the page; -2745.2,-2880.4 lacks the gable), on the rest a car or a tree stands before it or the photo shows another place.

## Fifth hand-in: houses at the edge of a map block

A worker knows only the ground of its own block of 256 m. For a house whose front looks over that edge it took "nobody knows" for a sidewalk, and drew neither steps nor porch. Whole rows were like that: Wellington, Paulina, Hoyne, Patterson.

`src/world/build/borders.ts` (46,000 letters, 18 KB packed) now says how the ground goes on across the edge: how far to the first paving, how far a house of the next block reaches. `border.ts` reads it; `settle`, `withdraw` and `houseTrim` ask it.

| | before | now |
|---|---|---|
| front beyond the edge, steps in a slot of the wall | 843 of 1,193 | 113 |
| front beyond the edge or less than 4 m before it, the same | not counted | 8.8 % of 2,454 |
| all other houses, the same | | 7.3 % |
| front walks that go on in the next block | 252 | 1,305 |

`node tests/sim/run.mjs borders` checks both. When tiles, `houses.bin` or front walls change: `BORDERS=1 node tests/sim/run.mjs borders`, then `node tests/tools/walks.mjs --edges --fresh`.

Pages whose door stands 0.75 m up or more step back when their stairs have no room, the whole front with its bay, up to 1.9 m (`withdraw`). Raised entrances of 8,600 pages: as asked 7,161, then 7,798; stairs in a slot 1,077, then 589. That was counted before the houses at the edges were mended.

The paper round's first door follows the drawn one at 1655 N Sedgwick.

## Sixth hand-in: parapets, dormers, a tower

- **Porches on brick piers** have a closed brick parapet with a stone cap, a low pier at each side of the steps, a brick base, and in seven of ten cases walls beside the steps. On 15 porches in photos where one can see it, 7 of 7 with piers have such a parapet and 7 of 8 wooden ones an open railing. So the wooden ones keep the railing.
- **Dormers** on the roof to the street: 70 of the 77 that pages ask for are drawn, 60 before. A low roof gets a smaller one further down. The rest have a roof that does not rise from the street.
- **1323 W Byron:** the round tower stands on the longer part of the front beside the porch, not over the porch. The rule touches pages with `turret` whose door is in the shorter part.

Ten streets: 1,307 k triangles on average, 1,303 k before.

`free` had one fault in two runs of the same seed (426622): a bus on a deck beside the river at -577,868 did not move. No house, step or porch is within 9 m, and the floor there is the same as on the common branch. A bus put there by hand drives off on both. The cause is not found.

## Seventh hand-in: the second street of a corner

3607 N Wilton showed 26 m of bare wall to Wilton. The cause was not `made` or `hung.ts`: the house is one of 314 blocks that a neighborhood draws whole from an outline (`Block` in `lakeviewwest-flats.ts`), with a letter for what each wall looks at, and that wall said "yard".

| walls of 6 m and more within 25 m of a street, not drawn as a front | |
|---|---|
| found over the whole map | 37 |
| long sides at a street, now with the new letter `r` | 18, and 3 short pieces between them |
| rightly blank (supermarkets, stores, ends of rows, a box of block) | 9 |
| at a drive inside a court (0.8 m), or more than 20 m off | 10 |

`r` draws windows, heads, courses and the stone of the front, a door from 12 m on, two bays on old houses of three floors from 18 m on. `rows` looks at every one of these walls within 20 m and names those that are no front; with the old letters it names 3607 and 3551 N Wilton and 3914 N Clark.

Second street walls that the rules draw, on homes with something made by hand: 939 of 6 m and more. They have the windows, heads and belts of their page, 13 of 13 looked at, and `rows` finds none of 26,934 walls toward a street without an opening over the ground floor. What they do not have is a bay, because nothing may stick out of a wall of such a house: 23 of them have a page with a bay. No window count was made against c04e2c71.

Porches after two notes of photo-factory: a page that names no porch gets none across the front; houses since 1990 without a bay have one just over the door and its steps, unless the page names it.

## Eighth hand-in: steps at short walls, eaves of hipped roofs

- **Doors that hung over the lawn.** `houseTrim` passed over every wall under 2.2 m. 464 homes have their front door in such a wall, beside a bay that the survey has in the outline; at 425 the ground floor is raised, and the door had no steps (seen at -484,-722 on Clifton). They have steps and porch now, the steps no wider than the wall (`stepsOf`); 53 have no room and get their steps inside. Eleven picked by chance looked at, all with steps.
- **Hipped roofs**, 636 homes, 260 of them pages: the eave stands out half a metre, slants on with the roof and goes round the corners. Where a neighbor stands closer than 0.9 m there is none on that side. Looked at beside seven photos (1913 W Waveland, 3835 N Hamilton, 1619 W Grace among them).

## From `open.md`

Looked at, no fault any more: -2163,-2362; -2163,-2396; -2147,-2463; -944,-2623; -3071,-2551; -2150,-2563; 176,-2352; -2074,-2896; -2291,-3280; -2827,-1855; -1122,-3607; -1053,-3626; -2104,-2676; -1038,-3435; 437,-2701; -457,-3376; -2868,-2453; -2950,-2419; -2656,-2761; -973,-3163; -1256,-3157; -1377,-3289; -3173,-2824; -3060,-2855; -1073,-2915; -860,-3397; -567,-2604; -596,-2705; -2580,-77; -2137,39.
Mended by a rule: -2018,-3108 (awning at the roof), -2986,-2507 (canopy).
Not mended: -211,-2608. The row has an alley near it, so the rule leaves its garages at the back; whether that is right only a photo can say.
Belongs to a neighborhood, it is a single building: -2697,22 (page: blank upper floor); garages of a house that is gone, before a newer front: -2093,-1353 and -2337,-2134.

## Weak

- The southwest (Bucktown south, Wicker Park, Ukrainian Village, West Town) cannot be counted from open photos: 174 of its 3,227 houses by rule are in a picture taken more or less square to the wall, and of 16 of those I looked at, about six showed the front. The shares there rest on the north side and on the pages; frame or brick by neighborhood on the county's record.
- 23 photos of old stone houses are too few: the table still differs by 20 to 30 there.
- Garden floors and stairs stay under the photos: the survey leaves no room for them on many lots.
- In photos of June to October trees hide the ground floor of every third house, and porches more often than walls.
- The side doors, the garages and which corner has what are rules without a count.
