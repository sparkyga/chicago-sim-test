# Houses: handover to a fresh session

State: **no game code has been changed.** I read all code of this field, chose 60 spots, wrote picture tools and looked at 28 photos (small, on one sheet). There is **no picture of ours yet**: this machine
was too full, the tour had not finished its first stop when I stopped it. The faults below come from reading the code, not from seeing them. Look first, then trust or drop them.
Line numbers are those of commit 3b94647.

## Tools (`.v2/tools/houses/`)

- `spots.json`: 60 spots on sidewalks, two letters for the neighborhood and a number, each looking along the street at the fronts across it. `tour.cjs`: all spots in one browser, several lights at each stop:
  `slot web node .v2/tools/houses/tour.cjs $OUT/before --cond bare,night,snow --missing` (goes on where it stopped; `--ids rv1,gc1`; `--lite`; `info.json` gets draw calls and triangles). `bare` is a day in March: no leaves before the fronts.
  Tested: it opens the game and starts (44 s here). Not tested: a finished picture, `--missing`. After that run I only made its paths relative and checked the syntax.
- `sheet.py`: contact sheet, also before/after in pairs (tested). `spots.py`: made the spots; needs files only the lead's machine has.
- Not good yet: wv2 lv1 dp5 lp3 ot2 ot4 gc4 uv3 wt1 found no sidewalk (camera 8 m from the middle of the street); at wv2 le2 le3 ot5 the two streets do not meet, so the spot lies elsewhere. Look and correct.
- Missing: a cost script (triangles and build time of 20 dense chunks, before and after) and views from 40 and 150 m up.

## What there is (52,219 buildings)

brick 19,480 · garage 15,442 · frame 5,827 · modern 4,726 · greystone 2,671 · store 1,580 · courtyard 1,187 · concrete tower 236 · industrial 214 · canopy 188 · civic 187 · big box 141 · old tower 132 · church 102 ·
glass tower 61 · parking 45. The first five are 92 %. Year built is known for about 27,500, storeys for about 25,000 each in the city's data and on the map, units for 22,500, material for only 62.
Year built is packed into every chunk as `byear` (`write_chunks.py:63`) and **nothing in `src` reads it**. The kind of shop (cuisine, laundry, bar …) is in `osm.pkl` and is only counted.

## Faults and causes, by what I expect them to cost

1. One window for every house of a style, painted flat: no recess, no shadow, same sill, same door. `if (st < …)` chain, `glsl.ts:132`; door `:162`.
2. One cornice and one straight parapet for all: `facades.ts:122`, heights `:19`.
3. Colour, style and details all hang on the hash of the building's id (`build_facades.py:120`): rows built together do not match, greystone and frame are drawn by lot (`:157`, `:153`), age and neighborhood play no part in the colour (`palette.ts:28`).
4. Bays that are in the mapped outline stay blank, because walls under 1.7 m get no windows (`glsl.ts:151`). A made-up bay comes only on one-piece fronts of 5.6 to 13 m (`facades.ts:130`).
5. Roofs: five greys for every style (`palette.ts:45`), the light ones near white at noon by my estimate, one plain lid (`facades.ts:153`), hardly any surface (`glsl.ts:113`).
6. Roof boxes: 1, 3 or 6 of random size by area alone, whatever the building (`props.ts:292`).
7. Shopfronts: sign letters are random stripes, awnings lie flat in the wall, doors are not recessed (`glsl.ts:214`, `:234`). No door names a trade.
8. Stoops have no railings (`props.ts:251`); one kind of back porch, never on frame houses (`:264`).
9. All wall detail is drawn out to the full radius: one mesh per chunk without steps (`world.ts:323`). Props go at 520 m, on phones at 260 m (`:207`).

Seen in photos: Bissell St, high stoops with iron rails, stone lintels, a low front fence; 440 W Belden, two full-height octagonal bays, bracketed cornice with small gables, stone band, balcony over the porch;
Ann Halsted rows, arched windows and an ornamented crest; Arlington and Roslyn, each house of the row different in stone, gable and turret; alley, low wide garage doors in beige and brown, black carts, a drain in the middle.

## Decisions (none built)

- A new `src/world/build/look.ts` decides the look of a building **once**, from style, year, storeys, size, neighborhood and seed. `facades.ts`, `props.ts` and the shader (one more vertex attribute) all read it, so that sills, awnings, balconies and air conditioners meet the painted windows.
- Windows stay in the shader: glass set back by shifting it along the view, shadow of head and jamb from `uSunDir`, sills and lintels with a shadow line. No triangles. What has a silhouette is geometry: crests, brackets, bays, turrets, railings, awnings, dormers, tanks.
- Detail goes behind the shell in the index, with a count, and `setDrawRange` drops it by distance, sooner on phones, as `world.ts:214` does for far tiles.
- Signs: one canvas atlas for the whole game, read by the facade shader through a style code of its own, so no extra draw call. Trades from the real kind of shop, names invented.
- Rows: neighbours of the same year with like area and height share a seed for colour and type and keep their own for curtains and the like.
- Walls that carry signs of hand-built places need a new bit in `clearing` (`world.ts:243`; 1 to 32 are taken): nothing projecting there. `clearWall` (`kit.ts:195`) could set it.

## Plan

1. Baseline: the tour, 20 chunks measured. Rank by the pictures. 2. Windows, trim and look for brick, greystone, frame and modern (63 % of all). 3. Roofs. 4. Crests, cornices, bays, stoops. 5. Shopfronts and signs.
6. Alleys: garages (30 %), porches. 7. Courtyards, towers, civic, industrial, churches. 8. Night, winter, far version, phones. Budget: at most 30 % more triangles per full chunk.
Suites: `neighbors`, `fit`, `fronts`, `exteriors`, `halls`, `trains-clear`, `walls`, `walk`, `gpu`, `animals`.

## Traps

- **The pipeline does not run on a machine of its own.** `.v2/setup` brings only `osm.pkl`, `buildings2.pkl` and the ground heights. `build_facades.py` wants `buildings.pkl`, `layers.pkl` and `roads.pkl`; `write_chunks.py` wants ground, decks and props.
  Way out, not tried: a step of its own that reads `buildings2.pkl` and `osm.pkl` and adds arrays to the existing `public/data/c/*.bin`. Buildings of a chunk are in the order of `buildings2.pkl`, by centroid (`write_chunks.py:312`); check against `bseed`. The lead can run it after the pipeline.
- `BASE`, `storeys` and `doorU` (`props.ts:194` to `:202`) must match the shader's floor height and door, or steps lead to windows. The parapet heights are repeated in `animals/land.ts:36`: birds sit on them.
- Two walls in one plane flicker: `covered` (`facades.ts:43`) handles upper parts; the inner side of a parapet stands 21 cm in, because a neighbour's wall may stand on the edge.
- Solid is only the mapped outline (`world.ts:521`) plus stoops through `steps`: what projects can be walked through.
- `ref find` finds no house types. Good: `cat:Lincoln Park, Chicago` 1 32 41 44 45, `cat:Alleys in Chicago` 9 31. Not yet looked at: `Old Town, Chicago`, `Lakeview, Chicago`, `Bucktown, Chicago`, `Wicker Park, Chicago`, `Brick houses in Chicago`.
