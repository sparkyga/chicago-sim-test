# Green: trees, gardens, parks, snow and the ground

Branch `claude/v2-green`, common branch merged. The spots and seasons are those of the handover, plus 18 new ones (58 in all, `.v2/tools/green/spots.json`). Pictures: `green-streets.jpg` and `green-parks.jpg` (V1 beside now), `green-year.jpg` (South Pond in four seasons).

## What there is, and where

- **Trees** (`src/render/species.ts`, `grove.ts`, `leaves.ts`, `noise.ts`). Twelve species, two shapes each: elm, maple, oak, honey locust, pear, ginkgo, cottonwood, willow, crab apple, hawthorn, spruce, pine. Limbs in three orders, twigs, crowns of 14 clumps with gaps, single leaves up to
  about 35 m, needles and branch tips on spruces. One table says how each species looks on every day: buds, blossom, green, fall colors, what stays on in winter. All trees of the detailed map take four draw calls and up to six for shadows. Four shapes by distance (60, 130, 230 m) that turn into each other.
  A trunk never stands on the walk to a door, and a spruce beside one has no low boughs. The same species and shade from near and from afar: 8,800 of 8,801 trees checked agree.
- **Ground** (`turf.ts`, `src/world/build/cover.ts`, `plan.ts`). Lawns with dry, lush, worn and shaded patches, soil round trunks and along walls, mown bands on fields and in parks, soft borders between lawn, prairie and woods, clover and dandelions, fallen leaves, footprints and a line of weed on the beach, earthy pond banks, colors by season.
- **Snow** (`drift.ts`, `turf.ts`). By surface: streets with tracks, salted, half shoveled and trodden walks, a blanket with thickness over soft ground, walks cut into it, plowed banks at the curb, less of it in the sun and more behind houses when it thaws. Depth comes from the live report.
- **Ice** (`rimIce` in `materials.ts`, `U.uIce`). From the middle of December to the first week of March along the lake shore and the banks of ponds, with pancakes that float before it. The walkable ice of `landmarks/ice.ts` is untouched.
- **Yards** (`src/world/build/yards.ts`, `plot.ts`, `src/render/yard.ts`). By rule from the depth of the yard, the kind of house and the neighborhood: walks to every door, iron fences with an open gate, hedges, pickets, low walls, ten ways of planting, pots, flag, chair, bird bath, gnome, bike; behind the house board fences, patio and grill, raised beds,
  trampoline, swings, shed, doghouse, laundry, pool, fire pit; low fences, flowers or stones round street trees; pumpkins in October, snowmen in deep snow, lights in the hedges from the end of November to January 5.
- **Small plants** (`src/world/build/sprigs.ts`, `src/render/sprigs.ts`). Twenty kinds in one draw call: tufts, clover, weeds in cracks, prairie grass and flowers, cattails, water lilies, beach grass, undergrowth, tulips to mums in beds, hostas, daisies, ornamental grass, vegetables, loose leaves, raked piles of leaves in October and November.
- **Mapped gardens** (`pipeline/build_green.py`, `public/data/green.bin`, 18 KB): 431 gardens, among them 12 community gardens with raised beds and 2 farms, 22 hedges, 77 picnic tables, planters and shrubs.
- The lights in the zoo's trees did not show any more. They work again.

## Numbers

Against V1, "Far", 58 spots each, 640x360, shadows included (`look.cjs`):

| | July | October | January with snow | May | July night | Christmas |
|---|---|---|---|---|---|---|
| triangles, mean | ×0.93 | ×0.96 | ×0.72 | ×0.60 | ×1.03 | ×0.71 |
| triangles, worst | ×1.02 | ×1.05 | ×0.87 | ×0.78 | ×1.11 | ×0.86 |
| draw calls, mean | -1.6 | -1.6 | +2.8 | -10.4 | +2.8 | +0.6 |
| draw calls, worst | +11 | +11 | +15 | +2 | +7 | +13 |

- Phone settings, ten dense views: triangles ×0.99 in July (worst ×1.04), ×0.84 in snow; calls -1.1 and +2.6 on average, +10 at worst. The worst cases come from the snow blanket, one call for each block close by.
- **Loading is slower.** A block takes 164 to 217 ms in the browser here (three workers, no graphics card), 7 to 34 ms in V1. Around a new place that is 1.5 to 2.7 s instead of 0.6 to 1.0 s. It happens in the workers, nothing stutters.
- Main thread: 0.13 ms a frame on average for 8,200 trees and all yards and plants (Node), 4 to 8 ms every 7 m when the trees are sorted again.
- Memory: about 28 MB for the yards and 6 MB for the small plants of 26 blocks.
- When detail changes, at most 0.18 % of the picture jumps (`pop.cjs`, two streets, three seasons); small plants and yards 0.
- Suites: `tsc`, data 8 of 8 (one of them new, for `green.bin`), new `tests/sim/green.sim.mjs` 12 of 12 and `tests/browser/green.cjs` 14 of 14. Browser suites near the change: terrain, gpu, walk, places, animals, street, exteriors, trains-clear and phone passed; terrain, trains-clear and phone again after the last merge. A production build works. Headless: all 46 suites on the merge before the last one, 44 passed at once; the other two and `green` again on the last merge.
  - `street` failed while browsers ran beside it ("nobody runs a red light", once "wheels are on the ground") and passes otherwise, 10 of 10, three times. Blocks take longer to build now, so on a very busy machine they can arrive in the middle of a drive.
  - `animals` missed its rabbit, on the common branch without my work too. Fixed there since: 28 of 28.
  - `zoo-budget` (browser) hangs close to its limit since the new figures: 110,000 to 127,000 of 120,000 triangles at the farm from run to run, 106,000 on the common branch, with the number of visitors.
- `zoo-walls` now tests the real shape of every tree. It found one oak that reached into the lion house; that tree is felled. `sketch.mjs` draws trees again.

## Decided

- Species come from the place and the measures of a tree, not from data: OpenStreetMap has a leaf type for 159 trees here, the game has 119,881. Willows only at water, street trees mostly one kind per block.
- 44 km of mapped fences are left out: no type and no gates on the map.
- Front fences are at most 1.15 m high, so one can jump them (a jump clears about 1.34 m). Board fences are 1.75 m high. A flood fill per block leaves out every board fence that would shut a yard in.
- The walk of a house goes to the door that is there now. Front yards read `steps`, and `doorU` where there are no steps.
- Any `clearing` for trees, furniture, buildings or doors, and any `enclose`, keeps yards and small plants out too.
- Not built: **window boxes**. They would have to hang under windows whose places only the shader knows, and "houses" is changing exactly those. Pots stand at the doors instead. Puddles and wet streets are left to "light", as its brief says.

## Wrong or approximate, for `LOG.md`

- Yards are made up by rule. They fit the lot and the street, not the real garden of an address.
- A house that lies across the border of a block is unknown to the block beside it, so a shrub or a fence can end in its wall there.
- Leaves on the ground and in piles do not move when somebody walks through them. Fences, hedges and sheds are solid, shrubs are not.
- The ice at the edge of the lake and of ponds is only drawn. Who walks onto it swims.
- Trees beyond the detailed blocks keep their old plain shape of ten triangles, in the right color for the day.
- Bare crowns in front of a bright sky look somewhat too light at middle distance: the samples of several layers of twigs do not add up.
- Snow lies as deep on a lawn as the weather report says, everywhere the same. It does not drift against walls.

## What others must know

- **houses**: `steps` (six numbers a flight) and `posts` go into `buildYards`. If doors move, yards follow. `doorU` is imported in `yards.ts`. Pumpkins stand on stoops here too, on a third of them: one of us should drop them. For window boxes, a list of places (x, y, z, angle, width) is enough: `Plot.box` for the box and `S.sow(…, Q.POTTED, …)` for the flowers.
- **light**: `water()` calls `rimIce()` at its end; `uIce` is in the common uniforms. Keep that line when water changes. In ponds the second byte of the 4 m cells (`uAux`, `world.shore`) now says how far the bank is; it was 0 there.
- **landmarks-park**: the Lily Pool draws its own lilies on its branch. Mine grow there as well until that place has a `clearing`.
- **free**: yards bring 1.75 m board fences and garden sheds. `tests/sim/green.sim.mjs` tries about 300 lawns for a way out.
- **merging**: all of this hangs in `src/world/green.ts` and `src/world/build/grow.ts`; `world.ts` and `worker.ts` have few lines for it. Branches that still build trees with `Spread`, `treeMaterial` or `LITE.trees` (houses, street, beyond) take my side there. `zoo/lights.ts` is new, take mine.
- **everybody**: `treeGeometry` and `bareTreeGeometry` are gone. `world.grove.kinds(key)`, `tones(key)` and `boughs()` replace them. `docs/building.md` says how.

## Tools

`.v2/tools/green/`: `look.cjs` (spots × seasons with counts), `yardcam.cjs` (random front or back yards), `plantcam.cjs` (one kind of small plant from close by), `pop.cjs` (what jumps when detail changes), `sheet.py` (contact sheet).
