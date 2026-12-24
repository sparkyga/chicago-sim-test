# Houses: the ordinary buildings

All ordinary buildings are dressed anew, by rule and in the same flat, low-poly style: 60,000 with the new rim around the map. Branch `claude/v2-houses`, common branch merged (with `green`, `street`, `beyond`, the border and the landmarks so far). Pictures, V1 beside now: `houses-day.jpg`, `houses-night-snow.jpg`, `houses-air.jpg`; and `houses-details.jpg`.

## What there is now, and where

- **Decided once, used everywhere.** `pipeline/build_houses.py` gives every building a style, colours, neighbours that match, a trade and a house number, from year, height, storeys, outline, part of the city and the map. It writes `public/data/houses.bin` (386 KB) in 7 seconds and leaves the chunks alone. **Run it after every change of the chunks** (it is in `build.sh`), or houses swap their clothes. Houses that `buildings2.pkl` does not know yet, 7,567 at the rim, are taken over from the chunks. `src/world/build/look.ts` turns that into floors, windows, doors, bays, the edge of the roof and the porch. Walls, steps, porches and shader read their measures from there.
- **Walls** (`src/world/build/facades.ts`): bays with slanted, square or pointed ends, several entrances on long fronts, cornices that go round corners, stepped, curved and gabled crests, mansards, corner taverns whose door stands in a corner that is cut off, some with a turret, entrance blocks for stores and schools, gables, buttresses and pointed towers for churches, awnings, signs that hang over the sidewalk, year stones, flags.
- **What stands before, behind and on top** (`src/world/build/houseTrim.ts`, new, taken out of `props.ts`): stoops with railings, seven kinds of porches, front walks, balconies, the wooden back porches with their stairs, fire escapes, canopies, gas stations with pumps and a lit sign with prices, dormers, chimneys, coolers, dishes, tanks.
- **The surface** (`src/render/walls.ts`, new, taken out of `glsl.ts`): windows set back behind the wall, with sills, lintels, curtains, shades, plants and cats, glass that mirrors the fronts across the street, coloured glass; shops one can look into, with the goods of their trade; rooms behind lit windows; loading docks, fire stations, parking decks, lobbies; three kinds of glass towers: tinted frames, black steel with fins, flats between white floors; pictures painted on 133 side walls beside parking lots, old advertisements, outlines of vanished neighbours on 158, glass blocks, meters and steel doors on plain sides; garages with the number of their house; snow on sills, wreaths and lights around Christmas.
- **Names** (`src/render/signs.ts`): 64 names of shops, 8 of factories, short words and digits, drawn on one canvas. All made up.
- `docs/building.md`, "Ordinary houses", says what others have to know. Tools in `.v2/tools/houses/`: `tour2` (all spots, two browsers), `types.mjs` (some of every kind), `walks.mjs` (random streets), `cost.mjs` (triangles), `walls.cjs` (time of the shader), `sheet.py`. `tests/tools/shaders.cjs` says in four seconds whether all wall programs compile.

## What others must know

- **Something hung on a mapped building** (sign, door, clock) needs its wall as it is. `src/world/hung.ts` lists these buildings and single walls beside fences and platforms; nothing sticks out of them, and the buildings keep colours and windows from V1. The headless suite `houses` fails and names the place when a front is missing. Then: `HUNG=1 node tests/sim/run.mjs houses && .venv/bin/python -I pipeline/build_houses.py` (3 minutes). **Run this once after all landmark branches are merged.**
- `street` and `beyond` are merged here already: their door in the shopfront is gone, because the shader draws doors; `Chunk.doors` has their four numbers for 17,000 more doors than there are steps, shops, stores and schools included.
- **Gardens** (`yards.ts`) now get `doors` and `pads`. They begin before a porch, keep clear of doors without steps, and lay a brick walk on the slabs that are there. Three mistakes in them came to light and are fixed: board fences across a front door, bare hedges that stood out over the walk, hedges before level doors. The pumpkins are theirs; mine are gone from the walls.
- **At the edge of the map** (`src/world/beyond.ts`): while the houses around the map were loading, a tile showed its coarse rows of houses also inside the map, in front of the real ones, and clumps of trees that look like glass pyramids from inside. One line fixes it; whoever works on `beyond` should know.
- Surface codes 60 (front walk) and 61 (open wooden stairs) are mine.
- Walls of a chunk have two materials now (`[homes, shops and big buildings]`), so `mesh.material` is a list there.
- `World.warm` gets the wall programs ready while the map loads; walls show and `isReady` says yes only then.
- `steps` from `buildProps` is as before (six numbers); new are `pads`, floors of porches one can stand on (nine numbers).
- `uDeco` (materials.ts): wreaths and lights on houses, on the same days as the lights in the gardens (`uFest`).

## Decisions

- No textures from outside, no new dependency, no change to saves. Everything that needs no silhouette is in the shader; what sticks out is geometry and goes with distance (240 m, on phones 90 m).
- Colours follow age and part of the city: red pressed brick of the 1880s in Lincoln Park and Old Town, brown and buff of the 1910s further west and north, greystone fronts with sides of common brick. Rows built together match.
- Shops get the trade the map has for them, else one by lot. House numbers come from the map and the city's records, the rest are counted from the grid.
- Houses at the edge of the sidewalk have their door at its level instead of steps that reach into it.
- Heights and outlines of the data stay, with four exceptions: wide masonry blocks whose measured roof hardly slopes are flat behind a parapet; 219 corner shops lose 1.65 m of a corner; churches with a flat roof get a gable of up to 3.3 m, 24 measured church towers a pointed roof.
- Phones: a wall shader with less behind the windows, trim and porches only close by.

## Cost

Against V1 (commit 5a36bfc7), measured in turns on the same machine:

| | V1 | now |
|---|---|---|
| walls, roofs, trim and props of the 20 chunks with most buildings | 426,340 triangles | 547,030 (+28.3 %) |
| time to build them, Node | 8 to 10 ms a chunk | 13 to 17 ms |
| their size in memory | 1,127 KB a chunk | 1,508 KB |
| a whole chunk in the worker, browser, 82 chunks (*) | 36 to 39 ms | 59 to 62 ms |
| street views at 5 places, 420 m (*) | 152 to 204 calls, 1.9 to 2.5 M triangles | 145 to 197 calls, 1.9 to 2.5 M |
| wall shader, operations after optimizing | 2,771 | 6,778 for homes, 11,051 for shops and big buildings |
| walls alone in the software renderer: shops, row of houses, alley | 34, 70, 78 ms | 46, 99, 110 ms |
| start until one can play, no graphics card (*) | 10.0 to 10.4 s | 13.5 to 14.8 s |

(*) before gardens, streets and the city around the map came in, so that only the houses count. `houses.bin` adds 386 KB to the download.

The first version of the shader had 18,255 operations in one program. Two programs, and drawing brick, stone, writing and shops only once, brought it down with the same pictures (difference 0.6 of 255).

**Not measured: real graphics cards, real phones, Firefox.** Everything here is drawn by the processor. Chrome, Edge and Safari can make the programs beside the loading; Firefox cannot say when they are done, so there they are only begun early. **Please look at one Windows laptop, one phone and Firefox:** how long until the houses show, and frames per second on Milwaukee Avenue at night.

## Tests

- **Headless:** all 121 suites once, on commit 66b26ac7, in 91 minutes; 108 passed. Of the other 13 the common branch without the houses fails the same ones: `benches`, `bugs`, `finder`, `green`, `hawk`, `music`, `pages`, `plane`, `stations`, `visit`. `animals` and `street` passed when repeated. `fourteen` was mine: the game on the windows of a tower ran the old wall shader with the old call. Fixed, and the fields lie on the real windows, checked in pictures.
- After the last merge once more: `houses`, `city`, `fronts`, `green`, `fourteen`, `street`, `stoops`, `seams`, `steps`, `pins` pass, `animals` in two of three runs (a pigeon in a tree).
- **Browser:** `trains-clear`, `walls`, `gpu`, `phone`, `fit`, `walk`, `start`, `places`, `exteriors`, `neighbors`, `street` pass. `sidewalk` (number of people), `terrain` (the beach), `halls` and `green` (an aborted download of `ways.bin`) fail on the common branch as well; `animals` fails one check there too, another one each time.
- **New:** `tests/sim/houses.sim.mjs` (23,775 stoops and 1,831 porches keep off sidewalks, streets and other houses, steps can be climbed, hand-made fronts are known) and `tests/tools/shaders.cjs`.
- **Checks I changed:** `terrain` picks railings of bridges first and tries 60 instead of 16. `green` tells a stoop from the floor of a porch. `fourteen` compares the colour of the walls as well and knows their new base. `city` accepts two materials.
- **Found on the way:** one can walk through 65 of 190 railings on the bridges around North Avenue (about -1260 to -1217, 1025 to 1061), with or without the houses. The sharper `terrain` shows it.
- Spots: the same 60 before and after, by day, at night and in snow, and from 40 and 150 m; plus random streets, backs, alleys, the edge of the map and 20 landmarks between ordinary houses.

## Own ranking, weakest first

1. **Schools, clinics and other public buildings** (231): one kind of entrance block, long even rows of windows. They look right, but one tells them apart only by the name over the door.
2. **Long low halls** along Elston, Clybourn and the river: better with docks, doors, old names and murals, but still long and even.
3. **Concrete high-rises** (271): good from the park, plain at the door.
4. **Backs and sides**: columns of narrow windows and gaps by now, but still one kind of window on every wall of common brick.
5. **Glass towers** (78): black, white and tinted now, but all of them boxes with an even grid; no setbacks or balconies that stick out.

## Wrong or approximate (for `LOG.md`)

- Material and colour of a building are inferred from year and place; the city records neither. Windows, doors, bays, porches and roofs are placed by rule, not measured.
- Murals, old advertisements, outlines of former neighbours, shop names, trades without an entry on the map, and flags are invented.
- House numbers without an entry on the map or in the city's records come from the address grid.
- Gables and pointed roofs of ordinary churches are guessed and stand above the measured height.
- 12 of 23,775 stoops have steps of more than 36 cm, because the sidewalk begins right before the house.
- Seen on the way, not from this job: at Belmont and Clark somebody who walks between the player, the wall and the post in front of it can get stuck beside the player for a while (5 of 100 rounds of 100 seconds, in the common branch as here). `walkers.ts` lets the place on the line run on while the person stands.
