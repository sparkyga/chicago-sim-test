# Flicker

Two surfaces in one plane, the near plane, and what changes while one walks.

## Tools

- `tests/tools/flicker.cjs spots.json outdir [--every 8]`: by pixels, from the same list of views as `tour.cjs`. Every view is drawn four times with depth rounded in another way: the camera moves by 0.1 mm, turns by 0.00001 rad and has another near plane. A pixel with another colour at the same depth has two surfaces in one place. The near plane alone finds only 12 to 22 of the 600 to 1700 pixels of two planted boards.
  It leaves out lines one pixel wide and surfaces of nearly the same colour. `--pop 20` shows what changes when only the player goes 20 m back. Read it with care: plants that shrink little by little in the shader show up there too.
- `tests/tools/planes.mjs [x,z …]`: by geometry, without a browser, the whole map in about four minutes, `--every 4` in one. Counts only what can be seen from outside. It does not know yards and their fences, plants, and what moves.
- `.v2/bin/planes_by_part.py planes.json`: that result by neighborhood.

## Mended

| what | where |
|---|---|
| parapets in the plane of the wall below them, all houses with `House.flat()` | `northcenter-homes.ts` |
| cheeks of front steps in the plane of the steps, railings of a landing without depth in the back wall | the same |
| ends of cornices in the plane of the side wall, about 19,000 | `facades.ts` |
| a wall drawn two or three times where parts of one building share it (Hemingway House and others): now the highest part draws it | `facades.ts` |
| porch pillars, slabs of balconies and fire escapes, roof corners | `houseTrim.ts`, `facades.ts` |
| hand-built walls and paving in the plane of what the rules draw: the rule gives way by a hair of depth | `behind` in `world.ts` |
| pillars between the windows of parked cars, which dipped into the glass: the side windows are one plane now | `bodies.ts` |
| near plane 0.3 m behind somebody and 0.8 m behind a plane from 25 m up, 0.12 m in first person, in games, in photo mode and beside walls. The shadows are fitted as if it had not moved | `stage.ts`, `camera.ts` |

## Numbers

Twelve places before and after: `polish-flicker.jpg` (left as it was, middle the pixels that fight, right now).

Whole map, `planes.mjs`, the same tool for both, surfaces less than 3 mm apart that can be seen: **44,429 places before, 11,090 after**, although much was built by hand in between.

| | before | after |
|---|---|---|
| 330 views along sidewalks in all parts, `flicker.cjs` | 37 places, 4,411 pixels | 13 places, 1,017 pixels |
| 17 views from 60 and 180 m up, near plane 0.12 and 0.8 | 14 places, 9,252 pixels | 4 places, 5,083 pixels |
| triangles, mean of the ten streets | 1,308 k | 1,308 k |

The pictures of the sidewalks before were taken without yard fences, those after with them, so the gain there is at least that large.

## Left

- 82 places by hand, confirmed by pixels, in `polish-flicker-list.md`. They belong to the neighborhoods.
- 78 more of the 160 largest were not confirmed: something stood in the way, or the colours are alike. They were not looked at one by one.
- The ground: about 1,300 slivers of sidewalk, path and lawn over each other, 0.1 m² each (`walks`).
- Trees change their shape before they change their mesh, and small plants shrink before they go. No jump was found there, in 36 views in summer and 18 with the settings of a phone. Flying was not looked at.
- Seams between tiles and the order of leaves and glass were not looked at.
