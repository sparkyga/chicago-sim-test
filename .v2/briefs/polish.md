# The polish round: nothing cuts into anything, no plain boxes where people look

Three aims. Things that overlap are taken apart: fences in stairs, trunks on sidewalks, ground that pokes through walls, slabs over slabs. Buildings look right and are up to date. And many of the large buildings that are still plain get a look of their own.

Read `.v2/README.md` first, then the top of this file and your job. Of the older briefs only what your job names.

## Clock and usage

Times are UTC on December 29. The conductor reads the usage meter every half hour.
- Rule jobs (`passages viaducts trees fences walks joints flicker backs types-old types-new`): first hand-in by 06:30, then every 60 minutes, last one 09:15.
- Neighborhoods: first hand-in 07:00, then every 75 minutes. Merge the common branch at 06:45 and 08:15, because the rules get better while you work.
- **At 0.46 the conductor tells everybody to hand in for the last time: ten minutes, nothing new.** What is not green then stays out.
- When your list is done or gets thin, stop. Do not look for work.

**Usage is what this round runs out of first.** Every picture and every file you have read is paid for again with every later step. So:
- Contact sheets are looked at by helpers (tool `Agent`, a fresh one, not a fork): one for 15 to 20 sheets, two at a time. Tell it what to look for. It answers with a table and nothing else: `x,z | what is wrong | how bad 1-3`. You keep the table and open at most a few sheets yourself.
- Read the lines you need. Long output goes into a file, you read the end of it.
- When your own context passes 400,000 tokens: finish the piece, hand in, write your report so that somebody else can go on from it, and tell the conductor.

## Sources: only these

- the street camera of KartaView (`street`), one picture at a time;
- single pages of Wikimedia Commons and Wikipedia (articles, categories, files), single photo pages of Flickr;
- the open data portals of the city and the county (permits, licences, records), the county's pictures from the air (`air`);
- pages of the National Park Service, the National Archives and the Library of Congress;
- the own website of the church, school, library, park, hall or company you are drawing, when its robots.txt and terms do not shut out programs;
- what `WebSearch` itself shows.

**Everything else is closed**, above all every site that sells, rents or lists property (the websites of apartment towers too), real estate news, Block Club, WBEZ, the assessor's website and its house photos. No answer, 401, 403, 429 means closed. Another site: ask the conductor with its robots.txt and the line of its terms, and go on with something else until there is an answer. A page says in `what` what it rests on. Without a photo that is fine, if it says so: outline, height and roof from the survey, year and material from the records, use and storeys from the permit, the roof and the yard from the air. Then draw what a building of that year, size and use looks like in this city, not something remarkable that nobody has seen.

## For everybody

- **A fault that comes back is mended in the rule, by its owner.** Neighborhoods send the owner one line (`x,z what`), at most one message an hour with all of them together, and mend by hand only what was made by hand.
- What is there and good stays. A thing made by hand wins over every rule.
- It has to look right in winter at noon, at dusk, in snow and in summer.
- Triangles and draw calls on the ten streets of `.v2/streets10.txt` (`tests/tools/cost.mjs`): rule jobs stay within 1 %, `types-*` and `backs` within 2 % each. Nothing more on a phone.
- Nobody gets locked in, nothing stands in a door, on a walk or in a route.
- **Map tiles** (`public/data/c`, `far`, `overview.bin`) are changed by a script in `pipeline/` that works on the finished tiles, gives the same when it is run again, and takes its list from a file. Commit script and list, never the tiles: they are binary, and three jobs change them. The conductor runs all scripts in the order `viaducts`, `walks`, `trees` and commits the tiles. The same for `fences.bin`, `street.bin`, `alleys.bin`, `houses.bin`, `ways.bin`, `ladders.bin`: say in your hand-in which have to be made again. What can be done by a rule in the worker, without new tiles, is done there.
- Prove it with numbers: count the fault on the whole map before and after, with a script that stays in `tests/tools` and finishes in a minute or two, and show one sheet of twelve places before and after.
- No word in files, commits or reports about who asked for what, or what came first and why. Before the first push: `git log --oneline origin/claude/happy-hawking-wbnfga..HEAD` shows nothing but your own commits.
- Hand in: merge the common branch, tsc, the suites named or near, push, one message with the commit, numbers, what is weak. Report `.v2/reports/polish-<job>.md`, one sheet under 400 KB.

## Tools for looking

```
.venv/bin/python .v2/bin/walkall.py <part> [<part>] > $OUT/spots.json     every street, both sides, from the opposite sidewalk; BACKS=1 the alleys; WALKS=1 along the sidewalks, as a walker sees them; STREETS="…" only these
.venv/bin/python .v2/bin/under.py > $OUT/under.json                       every place where one walks or drives under something, from both ends; ONLY=foot|road|rail  NEAR=x,z,r
.venv/bin/python .v2/bin/plain.py <part> [N]                              buildings without a page or anything by hand, those one sees most first
slot web node tests/tools/tour.cjs $OUT/spots.json $OUT/walk --cols 5 --rows 4 --size 480x270 --life 0 --wait 0 --season winter --near 260 --from 0 --to 400     sheets of 20, one to three seconds a view, two of them at once at most
```
Bare trees (`--season winter`) for houses, `--season summer` for what overlaps with green. `look`, `pair`, `air`, `street`, `shot.cjs` as before.

## Who owns what

| what is wrong | owner | files |
|---|---|---|
| paths that go below the Drive or another road, in tunnels | passages | `exteriors/passages*.ts` (new) |
| streets and tracks below or above others, their walls, undersides, banks, rails | viaducts | `pipeline/build_decks.py grade_streets.py`, `exteriors/underpasses*.ts`, `src/world/decks.ts landings.ts` |
| trunks, tree pits, guards, bushes on walks and in walls | trees | `plants.ts species.ts sprigs.ts`, a new `pipeline/trunks.py` |
| fences, hedges, gates, railings of yards | fences | `build_fences.py`, `build/fences.ts`, `plot.ts yards.ts` |
| sidewalks, curbs, front walks, paths, and what stands on them | walks | `apron*.ts slivers.ts ground.ts cover.ts street.ts props.ts`, `build_street.py build_curbs.py` (the script on finished tiles) |
| what hangs on or stands before a house: steps, porches, balconies, bays, awnings, wires, parked cars | joints | the front part of `houseTrim.ts`, `court.ts alleys.ts` |
| flicker, pop, seams, shadows, distance | flicker | `src/render/*`, `green.ts`, distances in `world.ts` |
| roofs, side and back walls, garages, back porches | backs | `roofs.ts`, the back and roof part of `houseTrim.ts` |
| houses by rule until 1945 | types-old | `look.ts facades.ts palette.ts`, `src/render/walls.ts` |
| houses by rule since 1945 | types-new | files of its own, single lines in the four above |
| a single building, sign, park, school, corner | the neighborhood | `book/<part>.ts`, `landmarks/hoods/<part>*.ts`, `landmarks/exteriors` |

To reach an owner: `mcp__claude-code-remote__list_sessions` (`mine`, limit 40) shows the sessions by title, "Chicago polish: …"; the words of the title say the job. One message with everything, not one for each place.

## Jobs

### passages
`LOG.md` says it: the tunnels for walkers and bikes below DuSable Lake Shore Drive are not built. The path climbs the bank and ends at eight lanes. They are at Addison (514,-3268), Fullerton (1434,-668), LaSalle Drive (1573,725) and (1717,836), North Avenue (2024,975), Division (2062,1757) and Oak Street (2220,1986); more by `ONLY=foot under.py` (the one that says TUNNEL and is no cellar), such as Stockton Drive (1237,42) and the Metra station at Clybourn (-1502,292). The one at (1161,-2041) shows how good it can look.
Find out how each really looks (portal, wing walls, width, lamps, tiles or paint, stairs or ramp, water on the floor). Then: the path goes down between walls, a portal, a lit passage one can walk, ride and see through, up again on the other side. The ground is cut open where the path goes down and stays whole above. No tree, lamp, fence or car stands in the cut. Walkers, bikes, dogs, balls, the camera in third person and the routes (`ways`, `finder`) use it. Nobody falls through, nobody is stuck. Take the line about it out of `LOG.md`.

### viaducts
Where the Drive crosses Irving Park Road (430,-3848), Belmont (975,-2277), Fullerton (1544,-676) and LaSalle Drive (1958,795), and at the mouth of Diversey Harbor (1493,-1380), the surveyed bank sticks through the walls: gray heaps lie on the sidewalks and in the lanes. `underpasses.ts` mended this below the railroads with an upright wall and a level walk. Do it here and wherever `ONLY=road` and `ONLY=rail under.py` still shows it (379 places, let helpers look at all of them): the Kennedy, the Metra banks, Western, Ashland, Damen, The 606, the L.
Then make them look like what they are: a level walk with a curb, a wall with joints, stains and a drain, beams or a slab below the roadway, piers, lamps, a railing on top, wing walls that meet the grass. Check the undersides (missing, flickering, too low), decks that end in the air, railings in pieces, and that lane lines and arrows run through.

### trees
On 8 of 40 sidewalks picked at random a trunk or its pit stands in the middle of the walk, with a little fence around it, and one has to step into the street: (-1667,817), (830,1206), (-2025,1060), (-2297,479), (-24,-1420), (-915,-1443). Trunks come from laser returns and are a guess of a metre or two; the walks are right. So the tree steps aside: into the strip at the curb, or on a paved walk to within 0.6 m of the curb with at least 1.5 m left to pass, else it goes. Pits lie along the curb, not across the walk.
Then every other trunk that stands in something: wall, stairs, fence, front walk, drive, garage door, parked car, lamp, hydrant, sign, bus shelter, pole; and crowns that go through a wall or a window. Bushes and flowers on pavement.

### fences
Look along the walks (`WALKS=1`, summer) in six neighborhoods. Known: a yard fence runs through the front steps and their railing (-2749,338), a piece of chain link stands behind the stairs (-165,-2975), iron ends inside the steps (-39,-2530), a fence closes the way to the door (-1673,487), two kinds stand side by side (-2461,1647), a fence enters a house (31 m in one circle of 200 m).
The rule should know what a person who builds a fence knows: it ends at the steps or turns to the house beside them, has a gate where a walk goes through, keeps off the public walk, stays on its own lot, stops at walls, trees, poles and lamps, follows the slope without floating or sinking, and the neighbor's fence is shared, not doubled.

### walks
Front walks of brick or concrete lie beside the steps instead of before them, reach over the public walk or stop short of it (-2959,-2793), (-5,-2733), (-1673,487). Edges of park paths are ragged where they meet grass, slopes and pavement. Look for slabs over slabs, strips of lawn between two pavements, walks that end at nothing, curbs that cut a crossing, drives without a cut in the curb, paint on curbs.
Then what stands on the walk: signs, hydrants, racks, shelters, benches, baskets, pay boxes, planters, boards, meters. Nothing stands in something else, before a door, a gate or a crossing, and 1.5 m stay free.

### joints
What belongs to a house and meets something it should not: steps out onto the walk, a porch or balcony in the neighbor's wall, a bay in a tree or a pole, stairs twice because a page and the rule both make them, an awning through a sign, flags in walls, wires through rooms, poles in garages, parked cars in porches, hydrants, crossings, drives and trunks. Write the finder first: all boxes of what is attached to houses against walls, each other, walks and furniture, on the whole map. Mend by frequency.

### flicker
Two surfaces in one plane flicker. Tool first (`tests/tools/flicker.cjs`, same list of spots as `tour.cjs`): draw a view twice with nothing changed but the near plane of the camera (0.12 and 0.131, no time passes). Every pixel that differs is two surfaces fighting for one place. Report clusters with the place in the world and a crop. Run it over the walk of every part, give each neighborhood its list, mend what comes from a rule.
Then distance: at 0.12 m near and 24 bits, everything within a few centimetres flickers beyond 200 m; see whether the near plane can grow in third person and in the air. What pops in or changes shape while one walks, rides or flies (trees that turn into blocks, houses that lose their windows, fences, yards, snow), seams between tiles, shadows that swim or float, leaves and glass drawn in the wrong order.

### backs
From the air and from the alley the city is flat brown walls and empty roofs. Side walls: windows where the lot leaves room, a light well, brick that is patched where a neighbor was torn down, an old painted sign now and then, downspouts, vents, meters, chimneys on the wall. Roofs: drains, seams, patches, hatches, vents, coolers, skylights, antennas, decks on newer houses with rail, chairs and grill, water tanks where they stand, a parapet with tiles or metal, solar panels. Garages: doors, roofs, decks. The gray wooden stairs behind the flats are the best known thing about Chicago's alleys: they have to be right. Cheap: patterns in the wall before boxes.

### types-old, types-new
About 23,000 houses follow the rules in `look.ts`. Make a sheet of 60 of them, picked at random by year and class, beside photos of the same kind (National Register files, Wikimedia categories such as greystones, two-flats, workers' cottages, bungalows). What gives the rule away? Mend the ten most frequent things, then add variety that is real. Old: cottages with a raised basement, Italianate two-flats, greystones, Queen Anne with a turret, frame houses with a front gable, six-flats, corner buildings with a chamfer and a shop. New: townhouse rows of the eighties and nineties, three-flats of split block and limestone with balconies, boxes with black windows, blocks of flats of every decade, coach houses, stores, garages, car parks with ramps.
Two houses side by side that were not built as a row never look the same. A wall longer than 40 m is divided the way its decade did it, and a company's sign hangs on it once, not five times (-840,1379).

### Neighborhoods
Eleven parts: `northcenter`, `lakeviewwest`, `southport` (with wrigleyville), `lakevieweast`, `broadway` (with lincolnnorth), `depaul` (with lincolnwest), `lincolneast` (with nearnorth), `oldtown` (with goldcoast), `bucktown`, `wickerpark`, `westtown` (with ukrainian and gooseisland). `.v2/hoods/<part>.md` says what is there, `hoods.md` how to write pages.
1. Every street, both sides (`walkall.py`), on sheets, looked at by helpers. They look for: a building that looks wrong or like a box, the same house twice in a row, a sign that repeats, a door in the air, windows cut by a roof, stretched bricks, wrong use, empty fronts, things in each other. Put the table in order of how many people pass there.
2. The large plain ones: `plain.py <part> 100`. Towers, blocks of flats, schools, halls, stores, warehouses, car parks. Each gets a page, those that people know get a hand-built front. At least the first hundred.
3. Up to date: names of shops and companies on what you touch (licences), what was torn down, built or painted since (permits up to today, `.v2/new/<part>.md`). Hand-built places of the first rounds that nobody has looked at since are listed in the reports.
4. Then street by street, main streets first, houses that look like their neighbors: pages from the records, permits and the street camera.
5. At 08:15 merge, then walk along the sidewalks (`WALKS=1`, every third view): what still overlaps and is made by hand is yours.

### eyes (second half)
Four sessions, a quarter of the map each, who have built nothing of this round. You look the way somebody does who opens the site today, walks along a street and flies over a block, and you mend what you see.

| session | parts | owns these rules now |
|---|---|---|
| `eyes-nw` | northcenter lakeviewwest southport | trees, fences, hedges, yards |
| `eyes-ne` | lakevieweast wrigleyville broadway lincolnnorth | what stands before and hangs on houses; walls, windows, shop fronts |
| `eyes-sw` | bucktown wickerpark ukrainian westtown gooseisland | sidewalks, front walks, what stands on them, ground, edges of paths |
| `eyes-se` | depaul lincolnwest lincolneast nearnorth oldtown goldcoast, and the lakefront | bridges, tunnels (`under.py`), roofs and backs, flicker, distance |

What is built by hand belongs to whose quarter it stands in; a rule to its owner, one line to that session.

1. Numbers first. `.v2/reports/polish-faults.md` and the open reds in `polish.md`, then the finders over your parts: `narrow.mjs`, `trunks.mjs`, `fences.mjs`, `walks.mjs`, `joints.mjs`, `flicker.cjs`. Each owner runs its own ones over the whole map.
2. Sidewalks: `WALKS=1 walkall.py` of your parts, every third view, in summer. Helpers look, one for 15 sheets: something in the way; one thing in another; ground through a wall or a slab; something in the air; slabs over slabs; windows cut off; a door without steps or behind a fence; a sign that repeats. Look at each of the worst thirty once yourself, from the front and at 800 by 500, before you touch it: a third of what a small picture shows is not a fault.
3. New houses: sixty of the large ones drawn this round, from across the street in winter at `--time sunset`, in `--weather snow`, at night, twenty each; and twenty places from 25 metres up. Black boxes, windows all lit or all dark, floors that do not meet, roofs that float.
4. `eyes-se` only: all of `under.py` again, and every tunnel walked, ridden and looked through.
5. Mend by how often one sees it, rule before hand. A fault you cannot mend goes to `polish-faults.md` with its place.

First hand-in 45 minutes after your start, last one after 90. Suites near what you touched, always `free`, `green`, `visit`, `houses`, `near`. Crossed out in `polish-faults.md` is what is mended. Report `.v2/reports/polish-eyes-<quarter>.md` with the counts before and after.

### conductor
As in the morning and afternoon. First take in the two patches of `.v2/patches` (`hawk-street` as it is; `animals-ready` only after five runs of `animals` on both sides without a difference). Then hand-ins as they come: rules first. Tiles, packs and lists as written above; after them `houses.bin`, `ways.bin` last. The meter every half hour, noted in `.v2/reports/polish.md`. At 0.46 last hand-ins; then two critics (the lead starts them) until 0.49; then the full set on the builders' machines and the final commit. The search for traps and `main` belong to the lead.
