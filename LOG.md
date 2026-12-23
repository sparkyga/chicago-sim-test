# Log

What was built at each stage, how it was tested, and what is wrong or approximate.

## Data

| Source | What it gives | Date of the data |
| --- | --- | --- |
| OpenStreetMap (BBBike Chicago extract) | Streets, paths, parks, water, most buildings | 19 Dec 2026 |
| City of Chicago building footprints | Storeys, year built, missing buildings | Last updated Aug 2015 |
| USGS LiDAR, Cook County | Ground, roof and tree heights | Flown in 2017 |

The LiDAR is used at about 14 points per square metre. The deepest detail level was skipped to save time and disk.

## Stage 1: flat map, box buildings, WASD

Working copy: commit `f26ea4e`.

Built: 52,209 buildings as boxes, streets with kerbs, lane lines and crosswalks, parks, water,
walking, running, jumping, wall collision, chunk loading.

Wrong or approximate:

- Everything is flat. Bridges lie at street level and water sits 0.6 m below the streets.
- Building heights are guessed from the number of storeys (3.3 m each). Unknown ones are 9 m, or 3.5 m for garages.
- Street widths come from LiDAR kerb steps where both kerbs were found (2,104 of 3,537 street pieces). The rest use the typical width for that kind of street.
- Lawn and paved yards are told apart by land use, not by imagery.
- Lane lines are drawn from lane counts. Turn arrows, stop lines and bus lanes are missing.
- The map ends 125 m past the boundary streets. Beyond that there is only a flat shoreline shape.

Tested: 4 data checks (every chunk file well formed, no overlapping or upside-down ground) and 11 browser
checks (walk, run and jump distances, 179 random runs with nobody ending up inside a wall or off the map,
chunk loading over a 5.7 km crossing, all four map edges). All passed.

## Stage 2: heights, terrain and lake

Working copy: commit `3b2c8ae`.

Built: ground heights from the USGS terrain model, building heights and roof shapes from LiDAR (49,338 of
52,209 buildings), 163 raised decks (road bridges, expressway ramps, footbridges, L platforms), 82 km of
rail with L structure, 129,000 trees from LiDAR, 38,000 parked cars, street lamps, signals, stop signs,
the lake, river, harbors and lagoons, sun and moon positions, weather, seasons, and lit windows at night.

Wrong or approximate:

- The data is from different years. LiDAR is 2017, city footprints are 2015, OpenStreetMap is December 2026.
  Buildings finished after 2017 get a height from OpenStreetMap or from their number of storeys.
- Wall materials, colours, windows, doors, bay windows, stoops, back porches, chimneys and rooftop boxes are
  drawn by rule from building age, use, size and height. They are not copies of the real facades.
- Shop signs are abstract. Real business names are not shown.
- Parked cars are placed by rule along streets that allow parking. Lamps are placed by rule except 292 that are mapped.
- Trees come from laser returns. A few are still something else, such as a tall sign. Species are not known.
- Traffic signals all share one 60-second cycle.
- Depths of the lake, river and harbors are made up. Beaches shelve, everything else drops off.
- The pedestrian tunnels under DuSable Lake Shore Drive are not modelled. Use a bridge or a crosswalk.
- A railing can block the point where stairs meet a footbridge. You can jump it.
- Land outside the map is a made-up street pattern with no buildings beyond about 125 m.
- Frame rate was not measured on a real graphics card. The machine this was built on has none.

Tested: 5 data checks (now with terrain edges matching between chunks), 11 walking checks and 7 terrain checks
(walks over the river on the North Avenue bridge, 58 railings hold, stands on the L, wades and swims from
North Avenue Beach, stands on 251 roofs). All passed.

## Stage 3: bike, jetpack and boat

Working copy: commit `85b09ad`.

Built: bike, jetpack and motorboat to call up anywhere they fit, ten more vehicles that XP unlocks and a hidden one, a person to
play as, first and third person view, a ceiling of 320 m (1,050 ft) for everything that flies.

Wrong or approximate:

- Vehicles follow simple rules, not real physics. They do not tip over, take damage or run out of fuel.
- The ceiling is a game rule. The tallest building on the map reaches 249 m.
- One personal vehicle at a time. Calling another one, a teleport, or walking 180 m away removes the old one.
- Boats can beach anywhere the water ends. Docks have no moorings.
- Cars, the bus and the helicopter treat fences and railings as walls, and drive through hedges and small signs.

Tested: 21 riding checks (getting on and off, height limit, no boats on land, no bikes on water, driving at walls,
nothing left behind after a teleport). All passed.
