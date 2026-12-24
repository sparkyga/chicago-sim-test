# Landmarks, west side: report

Branch `claude/v2-landmarks-west`. Pictures: `landmarks-west-1.jpg` (ten places before and now, from the same spots), `landmarks-west-2.jpg` (the railroad's lift bridge, Damen Avenue bridge, Western station, St. Mary of the Angels, Chopin Theatre, Wicker Park at night) and `landmarks-west-3.jpg` (the lift bridge from the water and from above, before and now, and two more views).

## Scores

0 to 10 against photos of the real place, where there are any: recognizable from the street, proportions, colors, detail beside its neighbors, no faults. "Before" is the state when this branch began. Both columns are my own judgment.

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
| River bridges | 3 | 8.5 | All of them the same slab on thin posts | Eleven crossings with shapes of their own, as wide as the streets that lead to them. Curbs and lines run through from street to street |
| Railroad's lift bridge | 2 | 8.5 | Two rails on a girder over the water | The bridge of 1916 at Ashland Avenue: a truss of 57 m, the tower, two slabs of concrete that balance it, the tender's brick house, a third track |
| River banks | 3 | 8 | A bare edge | Sheet piling, timber, concrete, boulders, reeds, ladders, stairs, barges |
| Steel works site | 2 | 7.5 | Bare dirt | Floors of the halls, gravel, meadow, rails, fences, a sign |
| Industry on Elston and Clybourn | 3 | 8 | Empty lots | Concrete yard with a silo 35 m high, belts, bays, mixers |
| Damen, Blue Line | 5 | 8.5 | The common station: flat roofs, pipe railings | Hipped canopies on lattice posts, cast railings, crook lamps, round brick porch, signal tower, colored lights |
| Western, Blue Line | 4.5 | 8.5 | The same | White roof over both tracks on beams with holes, terra cotta front with green letters, stairs across the avenue |
| Division, Blue Line | 5.5 | 8 | Stairs from before the canopy | Canopy of steel and glass. See the Triangle |

Every place stands at 7.5 or more. The weakest are Walsh Park, Holstein and the works site, for which I found the fewest photos. The Blue Line station "Chicago" lies 370 m south of the area one can enter, where the city is drawn plain.

## What was built and where

- `src/landmarks/exteriors/bloomingdale/`: The 606. `line.ts` has the course, the edges and the crossings, `ways.ts` the paths and stairs that come up, for which bed and slope make room, `ground.ts` cuts the ground under and beside it, `strip.ts` path and walls, `bridges.ts`, `places.ts` ramps, stairs and plazas, `garden.ts` plants, `props.ts`.
- `src/landmarks/exteriors/fountains.ts`, `westside.ts`, `west.ts`: fountains, Holstein, the Triangle, Walsh Park's dog run, the entrance at Division, Rainbo, Myopic.
- `angels.ts`, `kostka.ts`, `trinity.ts`, `orthodox.ts`, `flatiron.ts`, `robey.ts`, `chopin.ts` with `masonry.ts` for parts they share and `standins.ts` for their tops far away.
- `crossings.ts` (tools for bridges), `river.ts` (ten street bridges and the swing bridge), `bascule.ts` (the lift bridge), `banks.ts`, `works.ts`, `elston.ts` (Salt Shed, Hideout).
- `src/landmarks/trains/blueline.ts`: Damen and Western. It hangs on single lines in `station.ts`, `kit.ts` and `plans.ts`.
- `src/landmarks/benches/seats.ts`: `p.seat()` in the kit makes a bench that a module draws a real seat. Used along The 606, in Walsh Park, at the Wicker Park fountain and at the Chopin.
- New calls for everyone, described in `docs/building.md`: `world.lower` (cap the ground), `world.level` (straighten a mapped bridge), `clearing` with `rails` and `raised`, the surfaces `WIRE` and `PLANKS`. In `crossings.ts`: `claim`, `seams` (closes the pits between a slab and the street), `guard` (parapet, with a level walk if asked), `patch`, `stripes`. Also `world.lowerFar` (cut the plain boxes far away).
- For the whole city: rails on the ground rest on their ballast (7,873 of 8,935 points were buried in it), roads have no curb where a slab ends, and lamps and signs keep their heights when a module clears a ring.
- Three new pins: the bridges at Damen, North and Cherry Avenue.

## Decisions

- The roof of the Salt Shed says "Morton Salt" in plain letters. I left out the figure and the umbrella that stand beside it: no logos.
- Nine street bridges are as wide as the slabs of the new map, and the map's own curbs and lines lead up to them. Cortland Street keeps the width of its opening leaves, 26.6 m instead of 18.4 m, because the game there is built on it. It is the only one that still draws its approaches.
- Cortland Street is drawn as restored and open. In reality it has been closed to traffic since September 2025.
- The works site is drawn as it was before the ground was broken for housing in October 2026. A sign at the gate says so.
- The cathedral has the cream stucco and dark wood of the newest photos.
- Outlines and heights of the map are kept. The tip of The Robey is 3.1 m wide as in photos, the map has 2.3 m.
- Nothing was changed at the treasure hunt in Walsh Park. The starting spot of the trail's quest moved with the ramp.

## Tests

The common branch is merged in as of `3b0c5eae`.

- `npx tsc --noEmit` is clean, the data tests pass (15).
- The full headless set ran once, three merges earlier: 119 of 126 suites passed. The other seven were `finder` and `lakeview` (time limits, three runs shared the machine), `dogs`, `animals`, `green`, `street-player` and `tennis`. All seven passed after the next merge, without other load. The full set has not run on the final state.
- On the final state: `river` 12 of 12, `gap` 39, `lanes` 10, `bloomingdale` 38, `westside` 12, `benches` 14, `visit` 12, `fronts` 8. After the bridges had their shape, before the last two merges: `steps` 96, `finder` 29, `plane` 47, `airraces` 46, `races` 52, `courses` 24, `street` 10, `net` 6.
- Browser suites that pass: `exteriors` 23, `phone` 51, `neighbors` 37, `ui` 25, `fit` 23, `street` 20, `hunt` 19, `walk` 7, `places` 5, `stream` 4, `trains-clear` 3, `trains-cost` 3.
- Browser suites that fail, and fail in the same way on the common branch without this one: `skyline` 6 of 8 (the zoo and the farm are over the budget), `trains` 4 of 7 (Addison's Red Line station cannot be reached, the gap at Sheridan is 19 cm wide and at Diversey a train touches the platform), `rides` 8 of 10 (Lakefront sprint takes too long), `jobs` 14 of 15 (the lawn chair after a reload), `terrain` 5 of 7 (below), and `sidewalk` in one of three runs (at most 11 people on Milwaukee Avenue, 12 or 13 were there).
- Every place was looked at by day and as the player arrives, most of them also at night, in winter and in snow. All ten street bridges were looked at from above and along each walk, at both ends. The frame rate on a real phone is not measured.

The races along the river had to follow. The pylons at North Avenue and the lift bridge stood in the dotted line of "River run", so the course has a ring between the pylons and two over the lift bridge. Its line and ghost, and those of the boat race "Under the bridges", were made again with their builder's tools. The bot flies 48.47 s, the medals are unchanged.

New suites: `bloomingdale` (38 checks: all ways up on foot and by bike, no gaps, railings hold, headroom), `westside` (12), `river` (12: four or five lanes of every street bridge driven, both walks walked, no place where one steps into the depth, the lift bridge, a free lane for boats, ways out of the water, costs).

Checks I changed:

- `exteriors`: "six bridges of The 606" measured solid blocks. The walls are thin now, so it uses the crossings' own distances and asks for walls that push back. The runs at the fronts go through the open porches up to the doors, and three fronts were added. The bell at Cortland Street stands on the railing's line.
- `skyline`: its limits for all groups in one place, 40,000 triangles and 12 draw calls, date from version 1. It now holds the budget of `docs/building.md`, 150,000 and 40.
- `benches`: counts the benches that modules bring, and eight of the map that are left out.
- `river`: told roads from rails by a field that nine bridges no longer have. It drives 5.6 km of lanes now, 1.2 km before.
- `bloomingdale`: a new check that nothing lies over the paths and stairs where they reach the trail; 155 of 611 places had soil on them. And the bike has to stay up on the path. Before, it also passed when it rode on the ground below. The map is loaded before the bike gets there, which under load it was not.

Costs:

- Street bridges: 5,500 to 28,000 triangles, 3 or 4 draw calls (Cortland Street 10, with its leaves), at most 19 ms to build. The lift bridge: 19,700, two draw calls.
- Everything of the exterior groups that is drawn from one spot: at most 58,000 triangles and 35 draw calls (Cortland Street), 34,000 and 13 on The 606. If every group within reach were drawn in full, the river bend at the works site would have 141,500 triangles. It was 356,000 when I first measured it.
- The shapes that always show far away: 11,900 triangles.
- Lines and patches on the ground are no longer drawn beyond 300 and 240 m. That saves the seven walkways under the railroad a draw call each.
- The signs of the Flat Iron take about 110 ms to paint, once, when one jumps there.

## Found on the way

- A figure whose first movement goes backwards stopped the frame loop with an error ("reading 'feet'"), for example when an arrival is pushed out of a wall. Fixed in `src/anim/mover.ts` with one condition; a check in `steps` covers it.
- `s.put()` of the headless harness waits for the map within 60 m. A suite that then drives farther without a pause may find no map there, and with it no landmark. Loading the far end first helps.
- `terrain` fails on the common branch too: three to five railings of the railroad's bridge over North Avenue near (-1250, 1015) let one through, and the swim at North Avenue Beach. Not looked into.
- `skyline` finds up to 300,000 triangles and 78 draw calls together at the zoo and the farm. None of these groups is from here.
- Bed and slope of The 606 ran on over the paths and stairs that come up at Milwaukee, Leavitt and Damen Avenue, by up to 60 cm. One climbed the grass instead of the steps, so no suite noticed. They make room now. The nearly level flight in the park at Milwaukee Avenue is a piece of path, and the stairs at Leavitt Street begin 2.3 m farther out.
- The ground is drawn in larger pieces since the last merge. What lies a few centimetres above it can sink in where it dips; the rubber mats before the swing bridge did. Whoever has flat things on uneven ground should look at them.
- A trunk and a signal pole of the new map stood right before those who arrive at The 606 and The Robey. Both arrivals moved a few steps.
- Fronts of other builders where the camera has less than 1.3 m behind the player: lathrop, athenaeum, biograph, lincolnhall, secondcity.

## Wrong or approximate, for LOG.md

- The 606: rise of the arch and hangers at Milwaukee, which streets have concrete viaducts, the murals and the sculpture on the plaza are my own designs. The look-out in Walsh Park is missing.
- Walsh Park's dog run, the furniture of Holstein's pool, the white urns and beds in Wicker Park are guessed. The fountain on Augusta, Rainbo and Myopic follow descriptions.
- Division: the second entrance's sign is guessed, the stairs end in the dark, nobody can go down.
- Damen: the porch is an open round one, the colored lights are simplified. Western: the transfer bridge, the elevators and the second stairs in the west are missing.
- The Robey's back, base and terrace and the Chopin's sides are guessed. A few windows of The Robey's stand-in flicker 1.6 km away.
- River: 3 of 234 places on the banks have no way out of the water within 35 m, before this work it was 65. Fences, floors and heaps on the works site are placed by eye.
- The lift bridge follows photos and the measures on one page. Its machine room, the bracing across and the fence are simplified, and no train crosses it. The parapets before the street bridges are my own.
- Small lawn corners from the map lie in the sidewalk before Division Street's west bridge.

## For whoever merges

- `river.ts` and `crossings.ts` had been fitted to the new map twice, here and by the builder of the joins. This branch has the result of both: nine bridges from here, Cortland Street with its leaves, `raise`, `hang` and the walkways from there. If either file conflicts again, keep this side and look at the slab ends.
- `Way.was`, `ends` and `lines` are left for Cortland Street alone. `world.level` keeps the painted lines of a slab unless it is told where its curbs belong.
- After new street data: `node tests/sim/run.mjs river lanes gap`, then the numbers in `WAY`, `seams`, `guard` and `NEEDLES` in `river.ts`.

## Proposals

- Commuter trains over the lift bridge: rails and headroom are there (5.9 m), the line north and south of it is on the map.
- The Salt Shed's stage has lights, loudspeakers and a yard: a concert.
- The signal tower at Damen has a cab with windows over the tracks.

## Sources

The 606: [NSBA](https://www.aisc.org/nsba/prize-bridge-awards/prize-bridge-winners/the-606-milwaukee-avenue-bridge/), [Structurae](https://structurae.net/en/structures/the-606-bloomingdale-trail-bridge), [Structure magazine](https://www.structuremag.org/article/chicagos-bloomingdale-trail/), [John Marvig, Milwaukee Avenue](https://johnmarvigbridges.org/606%20Trail%20Milwaukee%20Avenue%20Bridge.html), [John Marvig, Winnebago](https://www.johnmarvigbridges.org/new/bridge.php?id=1831), [Wikipedia](https://en.wikipedia.org/wiki/Bloomingdale_Trail). Fountains: [Time Out](https://www.timeout.com/chicago/things-to-do/fountain-of-waste), [DNAinfo](https://www.dnainfo.com/chicago/20160704/ukrainian-village/chicagos-poop-fountain-has-reminded-pet-owners-pick-up-for-12-years), [HMDB](https://www.hmdb.org/m.asp?m=229462), [Chicago outdoor sculptures](https://chicago-outdoor-sculptures.blogspot.com/2023/02/wicker-park-gurgolye-fountain.html). Triangle: [Chicago magazine](https://www.chicagomag.com/real-estate/February-2018/Polish-Triangle-Revamp/). Holstein: [Chicago Park District](https://www.chicagoparkdistrict.com/parks-facilities/holstein-park). Rainbo: [DNAinfo](https://www.dnainfo.com/chicago/20170718/wicker-park/rainbo-club-neon-sign). Myopic: [Chicago Maroon](https://chicagomaroon.com/?p=9577). Stations: [Damen](https://chicago-l.org/stations/damen-ohare.html), [Western](https://chicago-l.org/stations/western-ohare.html).

River: [Damen Avenue arch](https://www.aisc.org/globalassets/modern-steel/archives/2000/07/2000v07_damen_ave.pdf), [North Avenue](https://www.aisc.org/globalassets/modern-steel/archives/2007/06/2007v06_-form_meets_function.pdf), [Halsted Street](https://www.chicago.gov/content/dam/city/depts/cdot/bridge/news/Halsted_Bridge.pdf), [Ashland Avenue](https://structurae.net/en/structures/ashland-avenue-north-branch-bridge), [Webster Avenue](https://raddoc1947.com/2017/08/14/webster-avenue-bridge), [Division Street](https://www.loc.gov/item/il0827), [Cherry Avenue](https://en.wikipedia.org/wiki/Cherry_Avenue_Bridge), [the railroad's lift bridge](https://johnmarvigbridges.org/Deering%20Bridge.html), [Bloomingdale line](https://www.chicago.gov/dam/city/depts/zlup/Historic_Preservation/Publications/Historic_Chicago_Railroad_Bridges.pdf), [Cortland Street closed](https://blockclubchicago.org/2025/09/05/cortland-street-bridge-closing-this-month-until-2027-for-restoration/). Works site: [Sun-Times on the start of building](https://chicago.suntimes.com/real-estate/2026/10/21/foundry-park-developers-break-ground-3-billion-project). Salt Shed: [landmark report of the city](https://www.chicago.gov/content/dam/city/depts/zlup/Historic_Preservation/Publications/Morton_Salt_Company_Warehouse_Complex.pdf). Hideout: [Wikipedia](https://en.wikipedia.org/wiki/The_Hideout_Inn). Photos of the churches, the Flat Iron, The Robey and the Chopin Theatre are from Wikimedia Commons.
