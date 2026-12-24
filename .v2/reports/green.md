# Green: trees, gardens, parks, snow and the ground

Branch `claude/v2-green`, common branch merged. The spots and seasons are those of the handover, plus 18 new ones (58 in all, `.v2/tools/green/spots.json`).

## What there is, and where

- **Trees** (`src/render/species.ts`, `grove.ts`, `leaves.ts`, `noise.ts`). Twelve species, two shapes each: elm, maple, oak, honey locust, pear, ginkgo, cottonwood, willow, crab apple, hawthorn, spruce, pine. Limbs in three orders, twigs, crowns of 14 clumps with gaps, single leaves up to
  about 35 m, needles and branch tips on spruces. One table says how each species looks on every day: buds, blossom, green, fall colors, what stays on in winter. All trees of the detailed map take four draw calls and up to six for shadows. Four shapes by distance (60, 130, 230 m) that turn into each other.
  The same species and shade from near and from afar: 8,811 of 8,812 trees checked agree.
- **Ground** (`turf.ts`, `src/world/build/cover.ts`, `plan.ts`). Lawns with dry, lush, worn and shaded patches, soil round trunks and along walls, mown bands on fields and in parks, soft borders between lawn, prairie and woods, clover and dandelions, fallen leaves, footprints and a line of weed on the beach, earthy pond banks, colors by season.
- **Snow** (`drift.ts`, `turf.ts`). By surface: streets with tracks, salted, half shoveled and trodden walks, a blanket with thickness over soft ground, walks cut into it, plowed banks at the curb, less of it in the sun and more behind houses when it thaws. Depth comes from the live report.
- **Ice** (`rimIce` in `materials.ts`, `U.uIce`). From the middle of December to the first week of March along the lake shore and the banks of ponds, with pancakes that float before it. The walkable ice of `landmarks/ice.ts` is untouched.
- **Yards** (`src/world/build/yards.ts`, `plot.ts`, `src/render/yard.ts`). By rule from the depth of the yard, the kind of house and the neighborhood: walks to every door, iron fences with an open gate, hedges, pickets, low walls, ten ways of planting, pots, flag, chair, bird bath, gnome, bike; behind the house board fences, patio and grill, raised beds,
  trampoline, swings, shed, doghouse, laundry, pool, fire pit; low fences, flowers or stones round street trees; pumpkins in October, snowmen in deep snow, lights in the hedges from the end of November to January 5.
- **Small plants** (`src/world/build/sprigs.ts`, `src/render/sprigs.ts`). Twenty kinds in one draw call: tufts, clover, weeds in cracks, prairie grass and flowers, cattails, water lilies, beach grass, undergrowth, tulips to mums in beds, hostas, daisies, ornamental grass, vegetables, loose leaves, raked piles of leaves in October and November.
- **Mapped gardens** (`pipeline/build_green.py`, `public/data/green.bin`, 18 KB): 431 gardens, among them 12 community gardens with raised beds and 2 farms, 22 hedges, 77 picnic tables, planters and shrubs.
- The lights in the zoo's trees had been dead since V1 (they needed a tree model that was gone). They work again.

## Numbers

@@NUMBERS@@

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
- **light**: `water()` calls `rimIce()` at its end; `uIce` is in the common uniforms. Keep that line when water changes. The fourth byte of the 4 m cells (`uAux`) now holds the distance to the bank of a pond.
- **landmarks-park**: the Lily Pool draws its own lilies on its branch. Mine grow there as well until that place has a `clearing`.
- **free**: yards bring 1.75 m board fences and garden sheds. `tests/sim/green.sim.mjs` tries 320 lawns for a way out.
- **everybody**: `treeGeometry` and `bareTreeGeometry` are gone. `world.grove.kinds(key)`, `tones(key)` and `boughs()` replace them. `docs/building.md` says how.

## Tools

`.v2/tools/green/`: `look.cjs` (spots × seasons with counts), `yardcam.cjs` (random front or back yards), `plantcam.cjs` (one kind of small plant from close by), `pop.cjs` (what jumps when detail changes), `sheet.py` (contact sheet).
