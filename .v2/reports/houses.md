# Houses: the ordinary buildings

All 52,000 ordinary buildings are dressed anew, by rule and in the same flat, low-poly style. Branch `claude/v2-houses`, common branch merged. Pictures: `houses-day.jpg`, `houses-night-snow.jpg`, `houses-details.jpg`, `houses-air.jpg`.

## What there is now, and where

- **Decided once, used everywhere.** `pipeline/build_houses.py` gives every building a style, colours, neighbours that match, a trade and a house number, from year, height, storeys, outline, part of the city and the map. It writes `public/data/houses.bin` (336 KB) in 6 seconds and leaves the chunks alone. `src/world/build/look.ts` turns that into floors, windows, doors, bays, the edge of the roof and the porch. Walls, steps, porches and shader read their measures from there.
- **Walls** (`src/world/build/facades.ts`): bays with slanted, square or pointed ends, several entrances on long fronts, cornices that go round corners, stepped, curved and gabled crests, mansards, corner taverns whose door stands in a corner that is cut off, some with a turret, entrance blocks for stores and schools, gables, buttresses and pointed towers for churches, awnings, signs that hang over the sidewalk, year stones, flags.
- **What stands before, behind and on top** (`src/world/build/houseTrim.ts`, new): stoops with railings, seven kinds of porches, front walks, balconies, the wooden back porches with their stairs, fire escapes, canopies, gas pumps, dormers, chimneys, coolers, dishes, tanks.
- **The surface** (`src/render/walls.ts`, new, taken out of `glsl.ts`): windows set back behind the wall, with sills, lintels, curtains, shades, plants and cats, glass that mirrors the fronts across the street, coloured glass; shops one can look into, with the goods of their trade; rooms behind lit windows; loading docks, fire stations, parking decks, lobbies; pictures painted on 122 side walls beside parking lots, old advertisements, outlines of vanished neighbors, glass blocks, meters and steel doors on plain sides; garages with the number of their house; snow on sills, pumpkins before Halloween, lights around Christmas.
- **Names** (`src/render/signs.ts`): 64 names of shops, 8 of factories, short words and digits, drawn on one canvas. All made up.
- `docs/building.md`, "Ordinary houses", says what others have to know. Tools in `.v2/tools/houses/`: `tour2` (all spots, two browsers), `types.mjs` (some of every kind), `walks.mjs` (random streets), `cost.mjs` (triangles), `walls.cjs` (time of the shader), `sheet.py`. `tests/tools/shaders.cjs` says in four seconds whether all wall programs compile.

## What others must know

- **Something hung on a mapped building** (sign, door, clock) needs its wall as it is. `src/world/hung.ts` lists these buildings; nothing sticks out of their walls, and they keep colours and windows from V1. The headless suite `houses` fails and names the place when one is missing. Then: `HUNG=1 node tests/sim/run.mjs houses && .venv/bin/python -I pipeline/build_houses.py`. **Run this once after all landmark branches are merged.**
- Surface codes 60 (front walk) and 61 (open wooden stairs) are mine; `landmarks-west` uses 46 and 47, `landmarks-oldtown` 38, `landmarks-north` 44.
- Walls of a chunk have two materials now (`[homes, shops and big buildings]`), so `mesh.material` is a list there.
- `World.warm` gets the wall programs ready while the map loads; walls show and `isReady` says yes only then.
- `steps` from `buildProps` is as before (six numbers); new are `pads`, floors of porches one can stand on (nine numbers).
- **For the merge with `street`:** its `doors` list is already here, with the same four numbers and the same names (`buildProps(…, steps, doors, pads)`, `Chunk.doors`), for the new doors of houses, shops (`shopDoors` in `look.ts`), stores and schools. In a conflict take this side for `houseTrim` (now `houseTrim.ts`), for the wall shader (now `walls.ts`; the door that `street` drew into the shopfront is not needed any more) and for `palette.ts` above `PAINT`; take theirs for everything about cars, lamps and signals.
- `uFest` (materials.ts): 1 from October 12 to November 2, 2 from December 1 to January 7, by the game's date.

## Decisions

- No textures from outside, no new dependency, no change to saves. Everything that needs no silhouette is in the shader; what sticks out is geometry and goes with distance (240 m, on phones 90 m).
- Colours follow age and part of the city: red pressed brick of the 1880s in Lincoln Park and Old Town, brown and buff of the 1910s further west and north, greystone fronts with sides of common brick. Rows built together match.
- Shops get the trade the map has for them, else one by lot; 34,630 doors carry a number, most of them real, the rest counted from the grid.
- Houses at the edge of the sidewalk have their door at its level instead of steps that reach into it.
- Heights and outlines of the data stay, with four exceptions: wide masonry blocks whose measured roof hardly slopes are flat behind a parapet; 223 corner shops lose 1.65 m of a corner; churches with a flat roof get a gable of up to 3.3 m, 24 measured church towers a pointed roof.
- Phones: a wall shader with less behind the windows, trim and porches only close by.

## Cost

Measured against V1 (commit 5a36bfc). Walls, roofs, trim and all props of the 20 chunks with most buildings:

| | V1 | now |
|---|---|---|
| triangles | 426,340 | 551,519 (+29.4 %; with the ground about +21 %) |
| time to build, Node | 8.0 ms | 12 ms a chunk |
| time in the worker, browser | 31 ms | 50 ms a chunk (82 chunks, this machine) |
| memory | 1,127 KB | 1,537 KB a chunk |
| street views (5 places, 420 m) | 152 to 204 calls, 1.9 to 2.5 M triangles | 142 to 197 calls, 1.9 to 2.5 M |
| wall shader, operations | 2,771 | 6,364 for homes, 10,615 for shops and big buildings |
| walls alone, software renderer | 71 ms (row of houses) | 93 ms |

`houses.bin` adds 336 KB to the download. The first version of the shader had 18,255 operations in one program; the split and drawing brick, stone, writing and shops once brought it down, with the same pictures (difference 0.6 of 255).

**Not measured: a real graphics card.** Here everything is drawn by the processor. Starting takes 12 to 14 s here against 9 to 10 s without these changes, all of it for making the wall programs. In a browser with `KHR_parallel_shader_compile` (all current ones) they are made beside the loading. **Please look at one Windows laptop and one phone:** how long until the houses show, and frames per second on Milwaukee Avenue at night.

## Tests

TESTS

## Own ranking, weakest first

1. **Schools, clinics and other public buildings** (187): one kind of entrance block, long even rows of windows. They look right, but one tells them apart only by the name over the door.
2. **Glass towers** (61): one curtain wall in four tints, no balconies, no base of their own.
3. **Long low halls** along Elston, Clybourn and the river: better with docks, doors, old names and murals, but still long and even.
4. **Concrete high-rises** (236): good from the park, plain at the door.
5. **Gas stations**: roof, pumps and posts, but no price sign and hardly a shop.
6. **Backs and sides**: columns of narrow windows and gaps by now, but still one kind of window on every wall of common brick.
7. Real streets have more in front of the houses: fences, hedges, planters, wires. That is the work of `green` and `street`.

## Wrong or approximate (for `LOG.md`)

- Material and colour of a building are inferred from year and place; the city records neither. Windows, doors, bays, porches and roofs are placed by rule, not measured.
- Murals, old advertisements, outlines of former neighbours, shop names, trades without an entry on the map, and flags are invented.
- House numbers without an entry on the map or in the city's records come from the address grid.
- Gables and pointed roofs of ordinary churches are guessed and stand above the measured height.
- 18 of 20,668 stoops have steps of more than 36 cm, because the sidewalk begins right before the house.
