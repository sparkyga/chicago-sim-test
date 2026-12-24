# Landmarks, west side: report

Branch `claude/v2-landmarks-west`. Pictures: `landmarks-west-1.jpg` (ten places before and now, from the same spots) and `landmarks-west-2.jpg` (Damen Avenue bridge, Western station, St. Mary of the Angels, Chopin Theatre, Salt Shed, Wicker Park at night).

## Scores

0 to 10 against photos of the real place, where there are any: recognizable from the street, proportions, colors, detail beside its neighbors, no faults. "Before" is the state at the start of this session. Both columns are my own judgment.

| Place | Before | Now | What was wrong | What changed |
| --- | --- | --- | --- | --- |
| trail606 | 5 | 8.5 | Lanes on the mapped deck, bridges as slabs between grass hills, streets that climbed under them | Laid out anew: path, beds, wire railings, retaining walls, 16 crossings of four kinds, ramps, plaza, stairs |
| walsh | 4.5 | 7.5 | Grey path without lanes, no dog run | Loop with lanes that joins the bridge, dog run, benches |
| holstein | 6.5 | 7.5 | Trees before the door, the pool a flat blue shape, one arrived 90 m from the house | Pool with deck, lanes and high chairs, a walk with lamps to the door, arrival before the house |
| wickerpark | 6.5 | 8.5 | Fountain too squat, basin of straight blocks | Basin with four bays and shells, slender iron with two bowls, urns, paved ring, benches in beds, lamplight on the ground |
| flatiron | 8 | 8.5 | Bays evenly spaced, plain piers | Twelve and ten bays as measured, dotted piers, chequered panels, leaf capitals, roof and back |
| robey | 8 | 8.5 | Parapet climbed towards the tip, one arrived behind a tree trunk | Level parapet, window columns in groups, cap, lantern and mast; one sees the whole tower on arrival |
| myopic | 7.5 | 8 | Nothing said what the shop does | "We buy & sell used books", paper snowflakes in the bay |
| angels | 6.5 | 8.5 | Porch too shallow, dome plain | Measured in four photos: equal towers, dome of twelve panels, chapels, deep porch |
| polishtriangle | 5.5 | 8 | A bus shelter drawn as a grey block, gravel, old stairs, a plain bowl | Fluted bowl, blue tiles, brick, tree fences, lamps, the steel and glass canopy. The crowns hide the fountain from most sides |
| chopin | 7.5 | 8.5 | A flat front | A whole house: white glazed brick, blue panels, recessed porch on steps. One no longer arrives inside a bus shelter |
| kostka | 7 | 8.5 | Brick too dark, towers too broad, no top on the south tower | Slim towers, stepped gable, one great roof, stone porch on steps |
| trinitypolish | 6.5 | 8.5 | Towers and gable simplified | Measured in a photo and drawn again, with the Madonna in her niche |
| orthodox | 7.5 | 8.5 | Red-brown tower, onions plain | Square tower with curved shoulders, open belfry, star-shaped eaves, walled court, rectory |
| rainbo | 6 | 8 | A glass shop door on a bar that has hardly a window | Boards, worn door, gate, glass block behind a grate, a painted beer sign |
| poop | 6 | 8 | Round post without a name | Tiled foot with the name on four sides, sandstone post, flowers |
| cortland | 7 | 9 | Few parts, no racks, no median | Two leaves with curved racks, lattice portals, yellow planters, piers, the tender's house and bell |
| hideout | 7.5 | 8 | One block | House, low addition behind it, patio with a fence and lamps |
| saltshed | 7 | 8.5 | The name in new letters on both slopes, one saw only the brick hall on arrival | White slope towards Elston Avenue with the old name, monitor, yard with stage and terrace; one arrives before the roof |
| River bridges | 3 | 8.5 | All of them the same slab on thin posts | Eleven crossings with shapes of their own, approaches from street to street |
| River banks | 3 | 8 | A bare edge | Sheet piling, timber, concrete, boulders, reeds, ladders, stairs, barges |
| Steel works site | 2 | 7.5 | Bare dirt | Floors of the halls, gravel, meadow, rails, fences, a sign |
| Industry on Elston and Clybourn | 3 | 8 | Empty lots | Concrete yard with a silo 35 m high, belts, bays, mixers |
| Damen, Blue Line | 5 | 8.5 | The common station: flat roofs, pipe railings | Hipped canopies on lattice posts, cast railings, crook lamps, round brick porch, signal tower, colored lights |
| Western, Blue Line | 4.5 | 8.5 | The same | White roof over both tracks on beams with holes, terra cotta front with green letters, stairs across the avenue |
| Division, Blue Line | 5.5 | 8 | Stairs from before the canopy | Canopy of steel and glass. See the Triangle |

Every place stands at 7.5 or more. The weakest are Walsh Park, Holstein and the works site, for which I found the fewest photos. The Blue Line station "Chicago" lies south of the map, which ends at Oak Street.

## What was built and where

- `src/landmarks/exteriors/bloomingdale/`: The 606. `line.ts` has the course, the edges and the crossings, `ground.ts` cuts the ground under and beside it, `strip.ts` path and walls, `bridges.ts`, `places.ts` ramps, stairs and plazas, `garden.ts` plants, `props.ts`.
- `src/landmarks/exteriors/fountains.ts`, `westside.ts`, `west.ts`: fountains, Holstein, the Triangle, Walsh Park's dog run, the entrance at Division, Rainbo, Myopic.
- `angels.ts`, `kostka.ts`, `trinity.ts`, `orthodox.ts`, `flatiron.ts`, `robey.ts`, `chopin.ts` with `masonry.ts` for parts they share and `standins.ts` for their tops far away.
- `crossings.ts` (tools for bridges), `river.ts` (the eleven), `banks.ts`, `works.ts`, `elston.ts` (Salt Shed, Hideout).
- `src/landmarks/trains/blueline.ts`: Damen and Western. It hangs on single lines in `station.ts`, `kit.ts` and `plans.ts`.
- New calls for everyone, described in `docs/building.md`: `world.lower` (cap the ground), `world.level` (straighten a mapped bridge), `clearing` with `rails` and `raised`, the surfaces `WIRE` and `PLANKS`. Also `world.lowerFar` (cut the plain boxes far away).
- Three new pins: the bridges at Damen, North and Cherry Avenue.

## Decisions

- The roof of the Salt Shed says "Morton Salt" in plain letters. I left out the figure and the umbrella that stand beside it: no logos.
- Cortland Street is drawn as restored and open. In reality it has been closed to traffic since September 2025.
- The works site is drawn as it was before the ground was broken for housing in October 2026. A sign at the gate says so.
- The cathedral has the cream stucco and dark wood of the newest photos.
- Outlines and heights of the map are kept. The tip of The Robey is 3.1 m wide as in photos, the map has 2.3 m.
- Nothing was changed at the treasure hunt in Walsh Park. The starting spot of the trail's quest moved with the ramp.

## Tests

On the state with the common branch merged in:

- `npx tsc --noEmit` is clean, the data tests pass (7).
- All 49 headless suites, 865 checks. Three suites noticed the new bridges and pass after a change (next paragraph): `airraces` 46 of 46, `courses` 24 of 24, `plane` 47 of 47. `kit` allows 50 µs for a line of sight over 125 m and measured 41 to 87 µs here, depending on the load. Timed directly, both branches are equally fast.
- 18 browser suites pass: exteriors 18, skyline 8, phone 47, neighbors 37, rides 10, trains 7, trains-cost 3, fit 23, walls 2, terrain 7, street 20, jobs 15, hunt 19, places 5, walk 7, ui 25, stream 4, sidewalk 14. Before this merge also halls 15, playground 10, trains-clear 3, trains-way 9, trains-phone 7, trains-ride 10, trains-brown 5.
- `sidewalk` fails now and then: a passer-by steps more than 1.7 m aside for the player who stands in the way at Belmont and Clark. I counted 3 of 10 runs on the common branch, so it is not from here.
- Every place was looked at by day and as the player arrives, most of them also at night, in winter and in snow. The frame rate on a real phone is not measured.

The races along the river had to follow. The pylons at North Avenue stood in the dotted line of "River run", so the course has one more ring, between them. Its line and ghost, and those of the boat race "Under the bridges", were made again with their builder's tools. The medals are unchanged. The deck at Cortland Street has the headroom of the old map, because a test flight touched it.

New suites: `bloomingdale` (37 checks: all ways up on foot and by bike, no gaps, railings hold, headroom), `westside` (12), `river` (10: every crossing walked and driven, a free lane for boats, ways out of the water, costs).

Checks I changed:

- `exteriors`: "six bridges of The 606" measured solid blocks. The walls are thin now, so it uses the crossings' own distances and asks for walls that push back. The runs at the fronts go through the open porches up to the doors, and three fronts were added.
- `skyline`: its limits for all groups in one place, 40,000 triangles and 12 draw calls, date from version 1. It now holds the budget of `docs/building.md`, 150,000 and 40.

Costs:

- River bend at the works site, the fullest place: 145,000 triangles and 38 draw calls for everything within reach. It was 356,000 when I first measured it.
- The 606: at most 122,000 with St. Mary's beside it. The shapes that always show far away: 10,300.
- Groups build in less than 25 ms each on this machine when it is not busy. The signs of the Flat Iron take about 110 ms to paint, once, when one jumps there.

## Found on the way

- A figure whose first movement goes backwards stopped the frame loop with an error ("reading 'feet'"), for example when an arrival is pushed out of a wall. Fixed in `src/anim/mover.ts` with one condition; a check in `steps` covers it.
- Floors of the Salt Shed's terrace, the swing bridge and the heaps were given in the wrong coordinates and lay elsewhere on the map. Fixed; the river suite now checks that floors lie where they are drawn.
- Fronts of other builders where the camera has less than 1.3 m behind the player: lathrop, athenaeum, biograph, lincolnhall, secondcity.

## Wrong or approximate, for LOG.md

- The 606: rise of the arch and hangers at Milwaukee, which streets have concrete viaducts, the murals and the sculpture on the plaza are my own designs. The look-out in Walsh Park is missing.
- Walsh Park's dog run, the furniture of Holstein's pool, the white urns and beds in Wicker Park are guessed. The fountain on Augusta, Rainbo and Myopic follow descriptions.
- Division: the second entrance's sign is guessed, the stairs end in the dark, nobody can go down.
- Damen: the porch is an open round one, the colored lights are simplified. Western: the transfer bridge, the elevators and the second stairs in the west are missing.
- The Robey's back, base and terrace and the Chopin's sides are guessed. A few windows of The Robey's stand-in flicker 1.6 km away.
- River: 4 of 234 places on the banks have no way out of the water within 35 m, before this work it was 65. Fences, floors and heaps on the works site are placed by eye.
- Where a sidewalk of an approach ends at a side street, its corner is sharp instead of round (West Division).

## For whoever merges

The common branch is merged in. It had conflict markers in `docs/building.md` from an earlier merge; they are resolved here.

Against the other branches these files will conflict, all of them because both sides add something:

- `world.ts`, `worker.ts` (green, houses, free, bugs, kit, lakeview, oldtown): keep both. Mine are `lower` with `cap`, `level`, and the clearing bits 64, 128 and 256 with a height `y`. In the worker the ground is capped first, then bridges are straightened, then everything else that asks for heights. Decks are built before the ground now, because the ground leaves out curbs that would cross a bridge.
- `exteriors.ts`: keep the lines of both, every builder has groups of their own.
- `trains/station.ts` (north, oldtown, lakeview): mine are single lines with `plan.blue`. Damen's house has the look `brick`. If brick houses get a dress of their own, look at its porch afterwards.
- `art.ts`, `glsl.ts`, `materials.ts`: my surfaces are 46 and 47. If they are taken, a new number goes into `art.ts` and into two places in `glsl.ts`.
- `exteriors/kit.ts` (north, park): I added `root` and `ends` to `Kit`, for the church tops that change between near and far. `built()` has to return that `root` and call `ends` in `dispose`.
- `tests/browser/skyline.cjs` (north): that branch counts only what is large enough to be seen, which is better than my change. Its limits are still 40,000 and 12. The river bend has 24 groups with 38 draw calls, so it needs higher limits there, or groups that share their meshes.
- `green` changes the trees. Then look at The 606: `bloomingdale/ground.ts` puts trees between the walls onto the embankment and slims crowns that hang over the path.

## Proposals

- The bell at Cortland Street could raise the bridge for a boat.
- The Salt Shed's stage has lights, loudspeakers and a yard: a concert.
- The signal tower at Damen has a cab with windows over the tracks.

## Sources

The 606: [NSBA](https://www.aisc.org/nsba/prize-bridge-awards/prize-bridge-winners/the-606-milwaukee-avenue-bridge/), [Structurae](https://structurae.net/en/structures/the-606-bloomingdale-trail-bridge), [Structure magazine](https://www.structuremag.org/article/chicagos-bloomingdale-trail/), [John Marvig, Milwaukee Avenue](https://johnmarvigbridges.org/606%20Trail%20Milwaukee%20Avenue%20Bridge.html), [John Marvig, Winnebago](https://www.johnmarvigbridges.org/new/bridge.php?id=1831), [Wikipedia](https://en.wikipedia.org/wiki/Bloomingdale_Trail). Fountains: [Time Out](https://www.timeout.com/chicago/things-to-do/fountain-of-waste), [DNAinfo](https://www.dnainfo.com/chicago/20160704/ukrainian-village/chicagos-poop-fountain-has-reminded-pet-owners-pick-up-for-12-years), [HMDB](https://www.hmdb.org/m.asp?m=229462), [Chicago outdoor sculptures](https://chicago-outdoor-sculptures.blogspot.com/2023/02/wicker-park-gurgolye-fountain.html). Triangle: [Chicago magazine](https://www.chicagomag.com/real-estate/February-2018/Polish-Triangle-Revamp/). Holstein: [Chicago Park District](https://www.chicagoparkdistrict.com/parks-facilities/holstein-park). Rainbo: [DNAinfo](https://www.dnainfo.com/chicago/20170718/wicker-park/rainbo-club-neon-sign). Myopic: [Chicago Maroon](https://chicagomaroon.com/?p=9577). Stations: [Damen](https://chicago-l.org/stations/damen-ohare.html), [Western](https://chicago-l.org/stations/western-ohare.html).

River: [Damen Avenue arch](https://www.aisc.org/globalassets/modern-steel/archives/2000/07/2000v07_damen_ave.pdf), [North Avenue](https://www.aisc.org/globalassets/modern-steel/archives/2007/06/2007v06_-form_meets_function.pdf), [Halsted Street](https://www.chicago.gov/content/dam/city/depts/cdot/bridge/news/Halsted_Bridge.pdf), [Ashland Avenue](https://structurae.net/en/structures/ashland-avenue-north-branch-bridge), [Webster Avenue](https://raddoc1947.com/2017/08/14/webster-avenue-bridge), [Division Street](https://www.loc.gov/item/il0827), [Cherry Avenue](https://en.wikipedia.org/wiki/Cherry_Avenue_Bridge), [Bloomingdale line](https://www.chicago.gov/dam/city/depts/zlup/Historic_Preservation/Publications/Historic_Chicago_Railroad_Bridges.pdf), [Cortland Street closed](https://blockclubchicago.org/2025/09/05/cortland-street-bridge-closing-this-month-until-2027-for-restoration/). Works site: [Sun-Times on the start of building](https://chicago.suntimes.com/real-estate/2026/10/21/foundry-park-developers-break-ground-3-billion-project). Salt Shed: [landmark report of the city](https://www.chicago.gov/content/dam/city/depts/zlup/Historic_Preservation/Publications/Morton_Salt_Company_Warehouse_Complex.pdf). Hideout: [Wikipedia](https://en.wikipedia.org/wiki/The_Hideout_Inn). Photos of the churches, the Flat Iron, The Robey and the Chopin Theatre are from Wikimedia Commons.
