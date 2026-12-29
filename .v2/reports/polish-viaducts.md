# Viaducts: streets below the Drive, the railroads and the Kennedy

The sheet `polish-viaducts.jpg` shows twelve places before and after.

## What there is now

- **An upright cut in the ground** (`src/world/build/carve.ts`, `world.carve`). The survey knows a height every two metres, so a bank below a bridge was always a slope across the sidewalk. A room between two lines has a floor of its own: the triangles of the ground are cut exactly along its edge, faces close every step that is left, and heights for walkers, cars, trees and props follow the same edge (`HeightGrid`). No hollow behind a wall. Any module can use it. No tiles were changed.
- **Four streets below Lake Shore Drive** (`exteriors/viaducts.ts`, `viaducts.data.ts`): Irving Park, Belmont, Fullerton, LaSalle Drive. Level walks, walls with wings that come down with the bank, stains, lamps, beams of concrete at Irving Park and Belmont, steel girders that grow toward the walls at Fullerton, an arched slab at LaSalle Drive, bands and teeth on the parapets. The mosaic of 2011 at Belmont and the painted walls of 2017 at Fullerton in broad strokes of our own. At Belmont the walls go on along the ramps.
- **The mouth of Diversey Harbor**: the path on the south bank runs through below the bridge.
- **A rule for every bank wall of the map** (`fronts` in `carve.ts`): the ground before it goes level at the height of the roadway beside it, as far as the curb, and the wall reaches down to it.
- **43 walls that were missing** (`viaducts.walls.ts`, 640 m), found by `tests/tools/making/join/walls.mjs` and `walls.py`, and six abutments by hand: Damen south of the river, the Kennedy over Fullerton and at Milwaukee, Augusta.
- **Undersides**: 35 decks of the Kennedy have girders and beams on their columns, 200 lamps hang below the railroad and the Kennedy (`viaducts.girders.ts`, made by `join/girders.py`).
- **Two smaller rules**: median barriers that climbed onto the bridge above them stay on the ground (`duck` in `landings.ts`, 29 pieces), and roadway steeper than one in two at the end of a bridge is concrete.

## Numbers

`tests/tools/heaps.mjs` counts pavement steeper than one in two below bridges, outside of walls, in a minute.

| | before | after |
|---|---|---|
| whole map | 2796 m² | 1085 m² |

Helpers looked at all crossings outside the five places by the lake twice. The first look gave about 80 places with a fault. The second gave ten: three were cameras inside a building, one was a station stair, and the other six (Augusta, the wall end at Webster, the barriers at Milwaukee, the corner of Ashland and Armitage) were mended or looked at again.

Triangles on the ten streets: 1309 k before and after. Below the Kennedy at Fullerton 1 % more triangles and 5 calls.

The suite `lanes` walks through below the bridges of the Drive and at the harbor, in both directions.

## What it rests on

Spans and years: what a web search shows of the bridge records. Belmont: the Park District's page about the mosaic with its photo, and a picture of the ride along the trail from the east. Fullerton: a photo of the blizzard of 2011 on Wikimedia. Irving Park: the ride along the trail, from the east. LaSalle Drive: the ride, from far away. How the walls look inside at Irving Park and LaSalle Drive is not known from a photo, nor are the undersides of the Kennedy: they are drawn as such bridges are built.

## Weak, or not done

- What the count still finds is mostly slopes below the Kennedy and below bridges over the river, and ground behind walls that the count does not see as hidden.
- Damen Avenue south of the river: the bank beside the approach is still a gray cone in the parking lot.
- The north bank at the mouth of Diversey Harbor has no path below the bridge: the slab ends at the water there.
- Ashland and Armitage: three tracks, short walls at different angles. Clean on the walk, restless above.
- Ashland under the railroad (-1485,345): the curb lane still has a hump of 0.7 m from the survey, beside the walk.
- Ravenswood at (-1997,-3580): the wall no longer floats, but the ends of the ties of the track look through it. The girder of the bridge over Western (-3091,690) from the list of the neighborhoods was not looked into.
- `ways.bin` has to be made again: the walks below these bridges are open now.
