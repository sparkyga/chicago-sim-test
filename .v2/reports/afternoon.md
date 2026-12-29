# The afternoon: hand-ins

| Job | Commit | What | Open |
| --- | --- | --- | --- |
| weight | 0d9e037e | one file for each part of the city, fetched before the first block that needs it; main script 2.76 MB compressed instead of 4.86; a page left open survives an update | not seen in a real Safari |
| gestures (morning) | d8e49038 | arms no longer thrown round when a gesture begins at the neck, people farther off turn their shoulders | |
| racine (morning) | b10da328 | seven pages on Clark that described the house next door, 3328 N Clark, 910 to 914 W Webster | |
| diversey (morning) | e0dffa6a, as one commit | 41 buildings by hand, 17 pages, open sources only | 35 by hand and 239 pages stay out |
| sports, for the engine | f8483690 (patch) | who sets off at a run out of standing lifts the first foot in every direction: dragged by 65 cm before, 13 now; new check in `steps` | |
| stoops (morning), done | 379be756 | steep stairs go inside where there is no room (224 houses), the railings of stairs along the wall are solid (288 houses, one walked through them), nothing grows before the steps; `city` and `green` green again | ways.bin has to be made again |
| civic 1 | 267f1586 | Engine 57, Ogden School on Walton, the old fire house at 1732 W Byron, five churches with a look of their own; six buildings that were no churches or schools have their real kind; the right list of 275 places | only Engine 57 and Ogden after photos, the churches' brick, windows and doors are guesses |
| tennis (moves) | 8fbf7d33, on its own for a release at 16:25 | a ball that bounced once and went over the edge of a roof court froze the game for good; a new check in `rackets` that the old code fails | |
| cars 1 | a328a518 | twelve bodies, half of the parked cars crossovers and sport utilities, colours as they are sold, snow and salt; 610 triangles close up, 616 before | `hawk`: the first ball is ready after 4.1 s in one round of 230, older, with sports; 1.6 MB more on the graphics card |
| winter 1 | 357c2fbc | a jacket in the cold, tire tracks, fog, gray salted asphalt, lights in the trees of shopping streets until January 5, more people from 4 to 7 pm | lights cost a phone one or two draw calls after dark; only Wells Street has a source for them |
| cars 2 | a008abea | no snow on the windows of what drives | |
| shops, done | 29105e1f | seven kinds of shop fronts by year and street, 1,287 doors to the flats, awnings with the name, twelve letterings, empty shops, hours by trade, grilles | the mix is by lot, counted by eye on 40 pictures of 2022; hours are made up; after a change of today.ts run `pipeline/boards.py` |
| today-north, done | 5e2a669d | every place made by hand north of Fullerton held against permits, licences, the air photo of 2025 and news: Our Saviour with its new hall, two artworks of April 2026, building site at Lathrop, crosswalks on Halsted, Music Box, school yards | both artworks after descriptions, no open photo; a dozen small churches with no word of a change |
| cars 3, done | 9b31fbff | four kinds of fronts, roof of the electric crossover | headlights of silver cars stand out little by day |
| civic 2, done | 3025cfb9 | St. John Cantius and St. Boniface whole past the southern edge, a synagogue and others there without cross and pointed windows, churches and schools without a picture look like their decade | fronts of six buildings are guesses; the years of eleven places past the edge are from memory |
| animals 1 | 6d77a2a7 | animals sleep on their side or curled up, birds start and land without tail or wings in the ground, nobody slides before it has got up; dogs in coats, squirrels round trunks, rabbits at dusk, cats in alleys; new suite `habits` | browser `animals`: gulls take 1.0 to 1.2 ms in three of four runs, 1 allowed; birds on wires wait for the poles |
| winter 2, done | f6df6aab | one draw call for all lights (none on phones), berries by the season, slush in clumps, shop light as before | only Wells Street has a source for the lights; `street`: a pair of walkers 0.35 m over the ground at -1645,-2492 in three runs |
| today-south, done | c788067c | places south of Fullerton held against permits, licences, the school list of 2025-26 and the air photo of 2025: the Esquire without its marquee, Centennial Hall as a building site, two floors on the Ludlow, clinic at Webster Place, the Standing Lincoln restored, names of today | front of the Esquire and the floors of the Ludlow partly guessed; Three Crosses, Engines 4 and 22, Saint Hedwig, Carling, Marshall not found out; slots between houses not searched |
| weight 2, done | e543efb1 | a file shared by several parts that failed once was never fetched again in some browsers, and the blocks waited until the page was loaded anew; now files are fetched first and run then, one that never comes ends in houses by the rules after 12 to 45 s; `late` is stricter | nobody has tried the game in Safari or Firefox themselves |
| today-north 2, done | 04419c46 | artificial turf green all year; the suites `parks` and `memorials` build again | from afar these fields are still brown |
| cars 4, done | a1d79e2e | the light a car throws no longer ends in a hard edge | |
| sports, done | 81602103 | new suite `games`, a bot plays 14 games: feet that slide 50 to 11, joints that jump 71 to 35; three ways to shoot, miss and be glad; first ball of Ballhawk in 2.8 s at most | volleyball has seven low steps in the sand in 50 s; not looked at in snow, at night, on a phone |
| courtyards 1 | 6e0af7f2 | 158 courts of 146 houses open to the street with walks, gardens and gates, blocks of flats by the shares of 69 pages, 31 four-plus-ones | 13 courts across the edge of a block have hardly any garden; shares of walls, urns and tiles guessed; `walk`: three fronts on Southport at z -3035, older |
| animals 2, winter 3 and 4, sports 2 | 5b335ad7, 7a31e805, 25ec9d97 | birds on wires; bulbs on the bark, none on phones; lower steps at the YMCA on Marshfield where people walked in the air; a regular no longer throws from half way | |
| alleys | a165ba67 | 6,567 poles along 235 km of alleys with wires, transformers, lights, drains, hoops, no parking; new suite `alleys` | triangles +1.3 %, phone +0.7 %; part of the wires is not drawn, a matter of rounding; poles by rule, not by survey |
| animals 3, done | 2a2f7c71 | dogs keep out of the banks of snow, their people stop when a dog is caught | `dogs` is red about once in ten runs, by a hair (20 cm asked between dog and person) |
| alleys 2, done | d546f689 | every wire is drawn; ten streets 1,277 k triangles (+1.0 %), phone 789 k (+0.5 %) | one wire hangs 5.0 m over the street at -3,-2725, 4.7 asked for |
| service 1 | bc62418a | nine vehicles of the city: plow with salt in snow, garbage truck in alleys on weekday mornings, police, fire engine and ambulance on a call every 4 to 8 minutes while others pull over, school bus, mail, tow truck, sweeper; new suite `service` | the road behind a plow gets no clearer, side streets are not plowed, the garbage truck has no crew; the map has a wall over the west walk of Southport at -1177,-3105 (older) |
| critic-north 1 | 774ea5e0 | sidewalk up to the window before 1,872 shop walls that had lawn or a fence there, guests at tables, entrances on the long side of corner blocks, gates that hung on nothing are gone, the camera no longer goes behind a fence of boards; new suite `aprons` | a trunk between lens and player in 6 of 100 views; after a change of houses or shops run `APRONS=1 … aprons` |
| alleys 3, done with the road | 8a4012bb | the road over the harbor tunnel stands as long as its pit, a gap in the Drive at LaSalle closed: no more cars in the air | poles and wires in the way of the L, being mended |
| critic-south 1 | ddeb175a | small bulbs over whole hedges, no two fences in one line, a heap across the walk of Willow Street gone, smaller rose hips | courts across the edge of a block have no walk |
| service 2, done | a027c4a3 | passers-by look at a siren | |
| sports 3, animals 4, faults | e47aab84, df27bff8, 66157bf9 | no miss twice in a row; who naps by day wakes and answers; the slot at -1391,-2367 closed, the one at -1033,-3631 needed nothing | |
| trees 1 | d25b4e00 | crowns begin higher, airy kinds on shopping streets, young trees, stumps, twigs by kind: the floor above the shops is free to 80 % from the other sidewalk, 60 before (Southport 27 to 64) | shadows of airy crowns are full ones; expected numbers of `hawk` for the wind changed after 72 rounds, tolerance as before |
| alleys 4, done | 85fba220 | no pole within 15 m of a track, no wire within 12 m, 6,529 poles; `trains-clear` 3/3, `alleys` checks it without a browser | |
| critic-north 2, done | dd0778ef | no trunk between the lens and the player, 28 of 1,200 views before, 0 now; new suite `lens` | who stands with the back close to a wall is not seen in third person, as before |
| people, done | 31c26ec6 | coats, scarves, gloves, children; whirls 0.93 to 0 a minute, dead stops 1.94 to 0.59; heads turn after a siren; new suite `bystanders` | `dogs` red 3 of 11 with it (dogs that stop), `passersby` by the seed |
| faults 2, done | 2ae9ddec | whoever steps off a roof into a slot between houses is carried across, also where a tree stands in it, for all slots at once | one place left at -2326,2395 |
| critic-south 2, done | 6512a909 | 107 km of hairlines of lawn between two slabs of sidewalk closed | 13 courts across the edge of a block and three more have no walk; buses are dark inside at dusk |
| trees 2, done | fbc0a332 | pears keep more leaves, no torn paper close up; first floor above the shops free to 78 % | |
| street, done | 3e5719f8 | 533 pay boxes, 8,336 signs, baskets, planters, boards before cafes, speed humps, bikeways with posts and green crossings; new suite `things` | what signs say is a rule; +1.2 % triangles, phone +0.2 % |

## Usage

| UTC | seven days |
| --- | --- |
| 14:50 | 0.21 |
| 16:22 | 0.24 |
| 17:06 | 0.25 |
| 17:43 | 0.26 |
| 18:25 | 0.27 |

## Tests on the way

- abd07abe (weight, gestures, racine, diversey): `free visit near fronts saves book oldsaves stoops takes pastime figure riding` green; `houses` 3/4, five walls that are in `hung.ts` now.
- 7df39ed7, 760bbfeb: all green but `hawk` (first ball, mended by sports) and `parks` (imports, mended).
- 922805e9, full round on ten machines, so far: browser sets A, B, E and headless parts 3 and 4: green but `animals` in the browser on one machine (gulls 1.2 ms, 1 allowed; online 1.1 there), `light` (counted no lights of the alleys, mended), `free` with seed 986010 (a gap between two roofs at -1391,-2367, online too). `farm` and `continue` once, green alone; `continue` stood on the tracks instead of the platform, mended.
- bd2d1adc: `free visit yards fronts stoops walk street street-player over-gates service houses` green. trains-clear was still red there (poles).
- `passersby`: people stop as often as online (16 to 18 a run, measured in 13 runs), the suite scatters by the seed.

## Release set

Everything merged is c55e3cc4. 62c37d46 is the same with a new `ways.bin` (609,475 squares, 132,578 closed ways). The full set ran on c55e3cc4 in eleven parts on eleven machines (`.v2/split.md`): all 102 browser suites green, 166 of 172 headless suites green on the first run.

| Part | Result |
| --- | --- |
| headless 1 | 31 of 31 green, 483 checks |
| headless 2 | 32 of 34 green, both reds green when repeated alone. `stations`: slowest station 31.3 ms, 25 allowed, 19.2 alone; online red under load too. `riders`: one waiting person moved 3.3 m onto a bench at once; same code online |
| headless 3 | 30 of 32 green, both reds green when repeated alone, both causes online too. `flatcar-months`: at under 60 frames a second the band on the October car can miss its 32.6 ms wait for the triangle (`flat/october.ts`). `window`: the friend is not called to the platform at Belmont, 3 of 48 arrivals today, 2 of 48 online, cause not found |
| headless 4 | 34 of 35 green, `houses` 4/4. `hall` 20 of 21: a rally on court 1 with only 5 strokes, green alone. The code of the rally is as it is online and draws its luck anew each time |
| headless 5 | 19 of 20 green; `hawk` 52 of 53: the test's player stands 1.5 s on Sheffield, 1.4 allowed. Most likely a gap in the test, online too: it plays its made-up rounds in the open street, where a car that happens to be there is a wall. In the game the street is closed first. Seen with a car at another corner, not at this very spot. One line for the suite waits on claude/v2-after-street, 2dc34942, limit unchanged |
| headless 6 | 20 of 20 suites green |
| browser A | 21 of 21 green, 341 checks |
| browser B | 20 of 20 green |
| browser C | 21 of 21 green, 367 checks, `late` 15/15, `trains-clear` 3/3 |
| browser D | 20 of 20 green |
| browser E | 20 of 20 green, 243 checks |

On 62c37d46: data 17/17, tsc, `free route visit finder over-gates papers freed` green.

Numbers of this state, those of the morning release in brackets:

- Ten streets: 1,294 k triangles (1,263 k), phone 790 k (785 k). That is 2.5 % and 0.6 % more.
- To start: 14.8 MB until nothing loads any more, main script 2.83 MB packed (4.86 MB). The folder `dist` has 156 MB.
- Pages of houses: 11,105 (11,048).
- Search on foot over the whole map: no place without a way out. The slot at -2326,2395 is too narrow for a ladder and stays.

Online since 19:09 UTC as 08c618d8 on main. Outside `.v2` it is the same, file by file, as 8bdd2ca4 here. Releases go to main as single commits, so main is not an ancestor of this branch.

## Waiting for the next round

Patches, made on c55e3cc4 (what became of them is in `polish.md`):

- `.v2/patches/animals-ready.patch`: the animals ask `sites.ready` every frame. It takes 261 microseconds a look, 132 at the start of the afternoon, cause not proven. The patch keeps a yes for half a second: 0.64 ms a frame in place of 0.96 at the beach. With it: tsc, `habits` 10/10, browser `animals` 12/12. Headless `animals` was red once with it (27/28, "nobody in a wall, a trunk, the road or the air") and green twice, without it green once. Whether the patch causes that is open. Run `animals` several times on both sides before it goes in.
- `.v2/patches/hawk-street.patch` (2dc34942 on claude/v2-after-street): `hawk` empties the street before its made-up rounds. `hawk` 53/53 with it, once.

Known and left:

- `riders`: somebody who waits is put on a bench at once when the benches of a station appear, over 14 m from the camera.
- `flatcar-months`: the wait for the triangle in `flat/october.ts` needs a wider window than 0.05 beat.
- `window`: the friend is sometimes not called to the platform at Belmont, cause not found.
- `stations`: the slowest station takes 19 to 32 ms, 25 allowed.
- `hall`, `passersby` and `dogs` scatter by luck.
- The slot between houses at -2326,2395 is too narrow for a ladder.
- 13 courts across the edge of a block and three more have no walk.
- Buses are dark inside at dusk. The road behind a plow is not clearer. Artificial turf looks brown from afar.
- A wall of the map crosses the west sidewalk of Southport at -1177,-3105 (older).
- Never tried in real Safari or Firefox, nor on a real phone.
- About 35 buildings on Diversey were taken out with their pages because of their sources and have to be drawn again.
- To be decided: older pages after the assessor's photos and listings.
