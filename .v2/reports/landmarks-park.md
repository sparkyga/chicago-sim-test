# landmarks-park: Lincoln Park, the zoo and the beaches, drawn after photos

Branch `claude/v2-landmarks-park`. Scores are my own judgement, 0 to 10, ours beside photos from the same spot. "Before" is the first version of the game.

| place | before | now | what changed |
|---|---|---|---|
| northbeach, beach house | 4.5 | 9 | white walls with blue doors and round windows, set back under a walk on posts; raised deck with a white parapet, tent over the wheel, awnings, funnels with a black band, palms, strings of lamps |
| northbeach, pier and hook | 3 | 8.5 | concrete pier with ledge and steps, the jetty light with its red flash, the old breakwater as single piles, sheet-steel jetties |
| trail | 4 | 9 | asphalt with yellow line and white edges, promenade with curb, wall, ladders and signs |
| footbridge (passerelle) | 0 | 9 | steel arch, deck, both ramps and both stairs, to walk on and under |
| oakbeach | 3 | 8.5 | café with its white and teal roof, terrace, tent, palms in tubs, umbrellas, boats |
| southpond | 5 | 9 | 921 m of boardwalk on piles, three decks, bridge with a flat arch, reeds, prairie and lilies that follow the seasons |
| honeycomb | 6.5 | 9 | twenty thin bands of bent wood that touch nine times each, bolts, shells only up high |
| zoo, Main Mall and paths | 5 | 8.5 | one paving, planted beds with a stone edge, bowls, 90 lamps, banners, green along fences and walls |
| zoo, gates | 3 | 9 | west: limestone block with three bronze bears; south: split stone with a bronze branch, monkey, bird, snake, antelope; east: tilted sheets of slotted bronze over red herringbone brick; farm: white timber |
| zoo, Lion House | 5.5 | 9 | both fronts: dark glazed bricks in a light grid, animals in brick relief, deep arch with herringbone tiles, glass porch with three pairs of doors |
| zoo, yards | 5.5 | 8.5 | split rails with teal wire behind, bare earth, rocks, termite mounds, stumps, field stones |
| zoo, seal pool | 3.5 | 8.5 | worn sandstone rocks, still water |
| zoo, administration building | 6 | 9 | turned to face Clark Street, as on the map; forecourt with yellow brick, small trees, two bronze cats on their octagon |
| zoo, other closed houses | 3 | 8 | 21 houses and 20 sheds from their outlines |
| conservatory, outside | 5.5 | 8.5 | octagon with its white glass tent, green skirt with the name, golden stone, conifers, copper caps, aged panes |
| conservatory, rooms | 5 | 7.5 to 8 | orchids along a winding path with a rock wall, fern room with moss and cycads, show house with arch, pagoda and blue pots |
| formal garden, fountain | 5 | 8 | twelve beds in layers through four seasons; boys and herons of the Bates Fountain |
| farm | 6.5 | 8 | painted sign in its shelter, yellow farm house, raised beds, a field with sunflowers and pumpkins, hay wagon |
| lilypool | 2 | 8.5 | dark still water under pads, thin-bedded ledges, terrace with both shelters, birches, turtles |
| brauer | 5 | 8.5 | one hipped roof 2 m lower than before, both fronts with their friezes, open ways under the galleries, terrace with tables and boats |
| grant | 4 | 9 | the path leads through the arch, stone stairs on both sides up to the hall, new horse and rider |
| couch | 3 | 8.5 | corner piers, low gable, fence of iron links, lawn up to it |
| lincoln | 5 | 8 | open frock coat, bowed head, the curved chair, the bench with its wings |
| history | 4 | 8 | the half from 1988 on Clark Street in brown brick, the glass corner, the steel gable |
| moody | 5 | 9 | buttresses and windows in groups, arcade, golden diamonds, doors under the big sign |
| chess | 4 | 8.5 | one leaf of concrete on two flared piers, tubes of light, benches with boards |

Before above, now below: `landmarks-park-sheet-1.jpg`, `landmarks-park-sheet-2.jpg`. Single pictures: `landmarks-park-lionhouse.jpg`, `-lilypool.jpg`, `-beachhouse.jpg`, `-grant.jpg`.

![Before and now, 1](landmarks-park-sheet-1.jpg)
![Before and now, 2](landmarks-park-sheet-2.jpg)

## Where it is

- Beaches: `beachhouse/plan.ts` (measures), `hull.ts`, `topside.ts`, `season.ts`, `rooms.ts`; `exteriors/hook.ts` (pier, jetty light, breakwater, jetties, promenade edge); `lakefront.ts` (trail, promenade); `oakbeach.ts`; `passerelle.ts`.
- South Pond: `exteriors/southpond.ts`, `honeycomb.ts`, `meadow.ts` (wild plants, summer planting, evergreens: one mesh per patch, sways in the wind, follows the seasons, has a plain version for further away).
- Zoo: `exteriors/zoogrounds.ts` (paving, beds, lamps, banners, green, soil of the yards), `zoogates.ts`, `visitor.ts` (east gate), `laflin.ts` (forecourt on Clark Street), `zoohouses.ts` (closed houses); `zoo/lionfront.ts`, `zoo/bronze.ts` (animals of the zoo as statues), new parts in `zoo/kit.ts` (fence style `split`, `crag`, `mound`, `stumps`, `cobbles`, facetted `rock`).
- Monuments and houses: `exteriors/grant.ts`, `brauer.ts`, `moody.ts`, `lilypool.ts`, `lincolnmonuments.ts`, `parkhouses.ts`.
- Conservatory, garden, farm: `conservatory/**`, `zoo/barns.ts`, `zoo/farm.ts`.

## New for other builders

- `repave(g, ring, {from: to}, looks)` and `flood(g, ring, from[], water, level, looks)` in `landmarks/ground.ts`: other ground or open water inside an outline. With `looks` only the picture changes.
- `C.REDBRICK`, `C.YELLOWBRICK`: herringbone paving, only for looks.
- `g.world.lamps([[x, z], …], k)`: lamps that a module puts up light the ground at night, like the mapped ones.
- `Kit.cast`: how near one has to be for a group to throw shadows. Each caster is drawn twice more, so small things should set it.
- `Shape.tri(a, b, c, color, code)`: a triangle that costs one, not two.
- `g.world.plant(x, z, height, radius)`: a tree where the map has none. Its species follows from place and measures, so try the measures first (`speciesAt`).
- `thaw(g, ring)`: water that is drawn without ice in winter, as in the seal pool.
- `fence(…, shut)` in `Builder` and `Place`: nobody climbs over it. For barriers that reach higher than what is drawn.
- `scenery(group(…))` marks a group that is only to look at. `sites.ready(x, z, near)` leaves such groups out; the animals wait only for solid things within 200 m now. Before that they came late or not at all around the South Pond.
- `Meadow`, `bronze(p, kind, breed, x, y, z, {…})`.

## Decisions

- The administration building faced the wrong way: the map has its porch, both walks and the sculpture on the Clark Street side. It is turned around.
- The gatehouse at the east gate is 4.6 m high instead of 8.4 m. The survey seems to have measured the sheet above it; the sheet now reaches 8.4 m.
- The arch of the Lion House is 6.3 m wide instead of 9 m, as in the photos. The hall inside is 2 m shorter for that.
- The west gate is a little wider than on the photo, so that nobody runs into its pier.
- Neighbours: the board of the air race "Gold Coast slalom" moved 4.5 m onto the promenade (it stood in the lake), the piles of stones on the pier and at the South Pond know the new heights, and the patch from the volleyball report is applied.
- Mini golf on the beach house: the lower deck is open to guests on the park side. Steps lead down to it through the parapet beside the first tee, another way goes along from the outer stairs, a railing runs along the edge. The sign and one lantern post moved a little, two steamer chairs went elsewhere.
- Benches that these places draw are seats (43). A bench of the map that stood in the South Pond is gone. `benches.ts` accepts decks over water.
- Railings of the Passerelle and the glass walls of the conservatory cannot be climbed. Its roof can.

## Tests

- Changed on purpose: `tests/browser/beachhouse.cjs` now takes the outer stairs down to the walk and back instead of steps to an outer deck, and has one more check (the walk around the house is open). Apart from one number in `benches` (below) no other existing check was touched, no limit was raised.
- New headless suites: `parks` 30, `zoogrounds` 15, `memorials` 21, `glassgarden` 22.
- Before the last two merges, on c29bae4: data 7 of 7, 50 headless suites with 865 of 866 checks (`animals`, repaired since; `kit` measures time and passes alone, 65 of 65), browser suites beachhouse 18, zoo 14, zoo-budget 5, glasshouse 19, exteriors 18, zoo-rides 18, zoo-phone 4, neighbors 37, places 5, terrain 7, walk 7, phone 47, fishing 32 of 33 (the head stays visible in the first person while fishing; I touched none of that code and did not look for the cause, so please check it on the common branch).
- On the merged state: types clean, data 15 of 15, `deck` 10, `parks` 30, `memorials` 21, `glassgarden` 22, `zoogrounds` 15, `animals` 28; `benches` 14 one merge earlier. After the first merge 12 views in winter, 12 in snow, 8 in autumn and 4 in spring, after the second one 24 in summer and 2 at night, all without an error in the console. **The full headless set and the browser suites did not run on it**; the tester does that on the common branch.
- `visit` fails on the common branch as well: "nobody walks through a local: Maxine". An error in `fronts` was the same there and is gone since the last merge.
- After the last merge: types, data 15, `deck` 10, `fronts` 7, `zoogrounds` 15, `memorials` 21, and one more picture of four places.
- Changed in suites of others: `benches` expects nine benches that are left out instead of six (eight before the one in the pond).

## What it costs

Measured before the merge with the new trees; not measured again.

Draw calls and triangles of a whole frame, first version → now, 1280 × 720:

| from | calls | triangles |
|---|---|---|
| Main Mall | 218 → 270 | 2.11 → 2.31 M |
| giraffes | 198 → 240 | 1.70 → 1.85 M |
| seal pool | 217 → 271 | 1.84 → 2.04 M |
| Clark Street | 175 → 240 | 1.46 → 1.63 M |
| South Pond | 208 → 293 | 1.81 → 2.07 M |
| North Avenue Beach | 204 → 230 | 1.33 → 1.45 M |

The zoo suite's own budget holds: 115 thousand triangles at most, limit 120.

## Wrong or approximate, for LOG.md

- Beach house: order of doors and windows, texts, height of the railings, the tent. Pier: its cross-section with steps to the bay, distance between the piles (6.1 m), the jetties. Trail: cross-section of the promenade. Oak Street: murals and roofs of the café, chairs of the lifeguards.
- South Pond: railings, density of the plants, height of the decks (1.35 m over the water, so that swimmers pass), underside of the bridge, places of the benches; the Honeycomb has twenty bands, not counted on site.
- Zoo: the south gate and its branch follow photos only loosely; the farm gate, crags and termite mounds, most lamps, all bowls and the planting are placed by eye. Looks of houses without a photo: primate, mammal, apes, antelope, foreman, cottage, children, cultural, learning, hospital, boats, all sheds. The African Journey is red brick because of one photo of the zebra yard. A purple steel arch stands beside the administration building in one photo from years ago; the map does not have it, so it is left out.
- Relief animals on the Lion House are drawn by hand from two photos, lions west, tigers east.
- Couch and Chess rest on one photo each. Moody's LaSalle front and north wing, the rhythm of its bays (45 degrees a group) and its gate are approximate. Brauer's side walls, the places of the boats and the ice cream hatch are guessed. Lily pool: planting, birches and conifer by eye; place of the council ring guessed.
- Sentences on boards are true as far as one look at an encyclopedia goes. Lincoln's year (1887) is from memory.
- Conservatory: heights of the front come from one photo with a door as the scale; our floor lies half a metre above the scanned ground, so the paving climbs up to 10 %. Conifers and planting are mixed from photos of different years; statue, orchid pond, pots, arch and lamps are placed by eye. Bates Fountain: three boys and four herons are a guess, its benches and lamps under water are invented.
- Farm: outlines of sign, house, beds and field are from the map. Layout of the beds, beehives, scarecrow, wagon, pump and the second board are invented. There were no free photos of the barns.

## Weak spots

- Evergreen shrubs at the monuments and the relief of the gate at Moody Church are plain. Brauer's galleries can only be reached with the jetpack.
- Garden beds change to a plainer version at 13 m, and one can see it. Flowers are blocky from close up. The palm house lacks the big arched trusses of the photos.
- The heaviest places are the lily pool (44 thousand triangles) and the South Pond (about 120 thousand in all).
- I could test phones only in an emulated browser, not on a real one, and measured no frame rates there.

## Proposals

- A game of chess at the pavilion.
- The seal pool and the penguins could have feeding times on the clock.
