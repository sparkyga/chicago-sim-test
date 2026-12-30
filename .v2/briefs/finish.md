# The finishing round: this area gets done

The area from Western Avenue to the lake and from Irving Park Road to Oak Street is to be finished in this round: what `.v2/new/open.md` names is mended or honestly crossed out, the fronts of houses follow real photos wherever an open photo exists, and nothing plain is left where people pass. No new area, no new games.

Read `.v2/README.md` first, then the top of this file and your job. What `polish.md` says under "For everybody", "Tools for looking" and "Map tiles" still counts; owners of rules are new, see the table below.

## Clock and usage

December 30, times in UTC. The conductor reads the usage meter and says when it is the last hand-in; building stops at 0.66 at the latest. Rule jobs hand in at about 04:15 and 05:30, photo jobs and neighborhoods every 90 minutes. Usage runs out before time does: pictures are looked at by helpers (tool `Agent`, a fresh one for 15 to 20 sheets, answer as a table), long output goes into files. At 450,000 tokens of context hand in, write the report so that somebody else can go on, and end.

## Photos

`photo X,Z …` (`.v2/bin/photo`, read its head) finds the best street photos of a building in every open source: Mapillary by its official interface, if a key is there, and the drives of KartaView. `street` reads the 360-degree rides. Besides these the list of `polish.md` counts: single pages of Commons and Flickr, the city's and county's data, the county's pictures from the air, the National Register, the own website of an institution.
**Closed as before**: every site that sells, rents or lists property, real estate news, Block Club, WBEZ, the assessor's website and photos, Google, Bing and Apple street views. Other sites only after the conductor has said yes.
A photo is looked at, never copied: no picture, crop, texture or lettering of a logo goes into the repository, no person, no licence plate is described. Say in the page what it rests on and the year ("street photo of 2022"). A photo older than a permit for a new building shows the old one. Positions are off by some metres: find something that cannot repeat before you write.

**What there is** (counted December 30): 235,900 pictures of Mapillary; 16,429 of our 34,600 buildings are seen from the street of their address, 11,710 of them in pictures since 2022. The list is `.v2/seen.json.gz` (three best pictures of each building); `photo` uses it, `photo --list part` prints it. Fronts by part: lakevieweast 2,869, southport 1,928, lakeviewwest 1,762, northcenter 1,674, lincolnnorth 1,064, wickerpark 1,044, oldtown 960, wrigleyville 892, depaul 698, broadway 573, bucktown 553, lincolneast 512, ukrainian 480, westtown 403, lincolnwest 354, gooseisland 349, goldcoast 186, nearnorth 128.
`straight.py` gives an upright view out of a 360-degree picture with the exact turn of the camera; use it instead of the cut in `photo` for these. The camera's place is off by up to four metres along the street, half a lot, about the same on a whole drive: check with the widths and heights of the neighbours which house you see.

How to go through a street with photos: a sheet of ten buildings in a row with their photos beside the same ten in the game from about the same standpoint; write down for each what differs, in this order: storeys and roof line, brick or frame and its colour, bays, where the door and the stairs are, windows and their heads, ground floor and what is sold, porch, fence, trees. Change the page, draw by hand only what people recognize. Then the same sheet again. A house that already fits stays as it is. **It is better to get 200 houses right than to touch 600.**

## Who owns which rules now

| owner | what |
|---|---|
| `walkfree` | sidewalks, front walks, what stands on them, curbs, crossings, ground, banks, edges of paths |
| `green` | trees, firs, bushes, plants on walls, fences, yards |
| `fronts` | houses by rule: walls, openings, blank ground floors, repetition in a row, garages, back porches, stairs, balconies |
| `names` | invented names, signs, empty shops, what is lit when |
| `planes` | flicker, seams, distance, bridges and tunnels, tracks, start size, speed |
| `play` | traffic, people, vehicles, routes, ladders, checks that are red by chance |

A single building, sign, park or corner belongs to the neighborhood; a fault that comes back to the owner of the rule, one message with all places.

## Jobs

### walkfree, green, fronts, names, planes, play
Take from `.v2/new/open.md` everything of your kind, most seen first (the number in front: 3 is what many see). Look at each place once, cross out in your report what is no fault any more. A fault of a rule is counted over the whole map before and after (the finders are in `tests/tools`: `narrow walks trunks fences joints rails planes edges heaps flicker`). Then what you find yourself in your field.
- `walkfree`: 243 stretches of sidewalk under 1.05 m, 57 without a way round: near zero in the end, also beside things made by hand. Crossings and banks in loose triangles, pale slabs in the roadway, ground round the Salt Shed.
- `green`: firs and trunks at park paths, a trunk through the deck of the L, plants that hang from the trail as chains of squares, iron fences that turn into pale sheets over the water, fences across windows and steps.
- `fronts`: the same house two to four times in a row; boxes with hardly an opening; blank ground floors; blank side walls at corners and long walls of schools and stores; garages before shop fronts; townhouses without garage doors.
- `names`: each trade has two or three names, so "Noodle Counter" hangs five times on one street. Forty to sixty for each trade in the manner of the city, none a real company, no name twice within 600 m; a factory's name once on its front; empty shops say so. What is lit at which hour, by trade.
- `planes`: the 82 places of `polish-flicker-list.md` and what `flicker.cjs` finds new; tracks and banks; the start of the game got 1 MB heavier: find out why and take it back; phones first.
- `play`: the garbage truck that stops too late, the hover and the moped that do not move, gaps between roofs that catch somebody, waiting people who jump onto a bench, buses dark inside at dusk, checks red by chance. Real causes, not wider limits. Cars take the road tunnel at Oak Street if that is safe.

### photo-…
A list of streets with photos stands in your first message. See "Photos". Your files: a book file and a hoods file of your own; pages that exist are changed where they stand.

### Neighborhoods
Everything of your parts under "Pages and buildings", "Made by hand" and "Guesses" of `open.md`; the large plain buildings that are left (`plain.py`); then houses that look alike or wrong for their year, with photos where there are any.

### conductor
As in `polish.md`; the routine for tiles, packs and lists stands in `.v2/reports/polish.md`. Report `.v2/reports/finish.md`. The search for traps, the release and `main` belong to the lead.
