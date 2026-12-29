# Viaducts: streets below the Drive, the railroads and the Kennedy

State of the first hand-in. The sheet `polish-viaducts.jpg` shows twelve places before and after.

## What there is now

- **An upright cut in the ground** (`src/world/build/carve.ts`, `world.carve`). The survey knows a height every two metres, so a bank below a bridge was always a slope across the sidewalk. A room between two lines has a floor of its own: the triangles of the ground are cut exactly along the edge, faces close every step that is left, and heights for walkers, cars, trees and props follow the same edge (`HeightGrid`). Nothing is hollow behind a wall any more. Any module can use it. No tiles were changed.
- **Four streets below Lake Shore Drive** (`exteriors/viaducts.ts`, `viaducts.data.ts`): Irving Park, Belmont, Fullerton, LaSalle Drive. Level walks, walls with wings that come down with the bank, stains, lamps, beams of concrete at Irving Park and Belmont, steel girders that grow toward the walls at Fullerton, an arched slab at LaSalle Drive, bands and teeth on the parapets. The mosaic of 2011 at Belmont and the painted walls of 2017 at Fullerton are drawn in broad strokes of our own. At Belmont the walls go on along the ramps.
- **A rule for every bank wall of the map** (`fronts` in `carve.ts`): the ground before it goes level at the height of the roadway beside it, as far as the curb.
- **43 walls that were missing** (`viaducts.walls.ts`, 640 m), found by `tests/tools/making/join/walls.mjs` and `walls.py`, and six abutments by hand (Damen south of the river, the Kennedy over Fullerton, the path over the Kennedy at Milwaukee, Augusta).

## Numbers

`tests/tools/heaps.mjs` counts pavement steeper than one in two below bridges, outside of walls, in a minute.

| | before | after |
|---|---|---|
| whole map | 2796 m² | see the message of the hand-in |
| the four streets below the Drive | 640 m² | under 25 m² |

Triangles and draw calls on the ten streets: 1295 k before and after, no call more.

## What it rests on

Spans and years: what a web search shows of the bridge records. Belmont: the Park District's page about the mosaic with its photo; a picture of the ride along the trail from the east. Fullerton: a photo of the blizzard of 2011 on Wikimedia. Irving Park: the ride along the trail. LaSalle Drive: the ride, from far away. How the walls look inside at Irving Park and LaSalle Drive is not known from a photo.

## Weak, or not done

- Most of what the count still finds are grass banks and slopes below the Kennedy and below bridges over the river, where nobody walks.
- The mouth of Diversey Harbor, decks that end in the air and railings in pieces come next.
- `ways.bin` has to be made again: the walks below these bridges are open now.
