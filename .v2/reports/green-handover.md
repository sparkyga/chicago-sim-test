# Green: handover

State: looking and planning are done, **no game code is written yet**. Nothing below under "Decided" has been built or measured. The brief is `.v2/briefs/green.md`.

On the branch: `.v2/tools/green/` with `look.cjs` (spots × conditions in one browser, with draw calls and triangles), `spots.json` (40 spots), `sheet.py` (contact sheet), `static.mjs` (server for a fixed build),
`map.py` (map picture from `public/data` alone; its `read()` opens any chunk file). `.v2/reports/green-before.jpg`: eight streets of V1 in summer and with snow.

## Found (line numbers at commit 3b94647)

- 119,881 trees, 98 % of them 4 to 25 m high (median 11) with a crown radius of 1.6 to 7.5 m (median 4.2). No species anywhere: OpenStreetMap has 1,905 trees here, 159 with a leaf type.
- Measured on 12 streets, "Far", shadows included (`renderer.info` is reset before the shadow pass, WebGLRenderer.js:1755 and 1761): summer 2.0 to 2.9 M triangles, 132 to 199 calls; bare winter 3.1 to 4.0 M, 136 to 206 calls.
- Triangles per tree, counted from the code: summer 332 near and 28 beyond 70 m; bare 1,346 / 312 / 48; far tiles 10 (`src/render/models.ts:14,46,97`).
- Every tree in every direction is drawn three times, once for the picture and once for each of two shadow cascades (`src/render/spread.ts:27`, SunLightShadow.js). By my estimate that is about 1.5 M of the winter triangles and 0.6 M of the summer ones. Here is the budget for better trees.
- Detail goes by the player's x and z only (`spread.ts:44`), so high up in the air the finest trees are drawn far below.
- Weak spots seen: one shape for all trees; one ball on a pole; from 70 m on a plain icosahedron; no branches in summer; winter limbs too thick, twigs end in stars and flicker; the trunk's cut end shows; lawns are one flat green; **snow lies equally on street, sidewalk and lawn** (`weathered`, `src/render/glsl.ts:42`; `hold` by class in `groundDetail`).
- Blocks are regular: roadway, lawn strip with trees (3 to 4 m), sidewalk, front lawn (3 to 6 m), house, back yard, garage, alley. All of it can be read from the 0.5 m raster `cls` in the worker. Front walls are `vf & 3 == 2`, rear walls 3, the wall with the door `vf & 4` (`src/world/build/props.ts:251`).
- Seasons in the settings: winter 20 Jan, spring 4 May, summer 1 Jul, autumn 20 Oct (`src/core/clock.ts`). Weather "snow" means cover 0.9 (`src/core/live.ts`).
- Mapped green in `osm.pkl`: 430 gardens, 30 meadows, 8 wetlands, 9 flower beds, 22 hedges (384 m), 763 fences. As [x, z]:
  allotments r6130102 [-1880, 2027], w409585130 [-1873, 1937], w320326347 [724, 1728], w361444671 [-1740, 1707];
  community gardens w1316815082 [-588, 1954], w1016793301 [1243, -1084], w1333093434 [1041, 1169], w1333093436 [1044, 1288], w1022933035 [-9, -2593], w411429542 [-175, -379], w1288540979 [1172, -1539], w1344859174 [59, -3622];
  prairie around South Pond x 1320..1575, z 95..405, with reeds w759340016 [1412, 323]; marsh w1159544669 [1222, -1892]; wetland w1448085124 [747, -3220]; Graceland prairie w1317233297 [-621, -3906]; floating gardens r18063528 [-164, 1468]; scrub strip behind the beach w1258855013 [1794, 207].

## Decided

1. **Trees: own renderer `src/render/grove.ts`**, cars stay with `Spread`. One draw call per distance band for all species: vertices of all shapes in one float texture, one record per tree in a second, vertex and instance number as ordinary attributes (not `gl_VertexID`). A depth material with the same vertex code for the shadows.
   Inside a band the trees are sorted by direction around the camera, and only the directions in view are drawn (offset and count); shadows get their own range in `onBeforeShadow` / `onAfterShadow`. Expected to save about 60 % of the color pass. Distance in three dimensions, with the camera's height.
   No popping: crowns are 12 to 14 lobes of 80 triangles whose edge midpoints sink into 20-triangle lobes toward the end of the band; those merge in pairs toward the next.
   Buffer order leaves, limbs, twigs: summer draws the first two, winter the last two. Needles of conifers belong to the limbs.
   Targets per tree: up to 1,500 (summer) or 2,500 (winter) within 70 m, 200 to 280 up to 190 m, 60 to 100 beyond.
2. **Look**: solid lobes on the ends of real limbs, sky between them, ragged leafy outline near the camera, light side and dark underside, a slightly different tint per facet. No leaf cards. In winter real limbs in three orders; fine twigs as a haze on the lobes (lines by the shader, alpha to coverage as the far trees do), not as thin triangles.
3. **Twelve species**: elm, maple, oak, honey locust, pear, ginkgo, cottonwood, willow, spruce, pine, crab apple, hawthorn. A small calendar texture (species × day: color and density), each tree a few days early or late, one uniform for the day. `uLeaf`, `uLeafTint`, `uGrassTint` stay for ivy and others.
   Winter has its own marks: oaks keep some tan leaves, crab apples small red fruit, pears drop late, willow twigs are yellow, conifers stay green and carry snow.
4. **Species by place in the data**: new array `ts` in near chunks and far tiles, so that both show the same tree. The client falls back to a hash when it is missing, because code is merged before data. Own step `pipeline/build_green.py`, since "street" edits `build_props.py`.
5. **Ground**: a mask per chunk made in the worker (distance to the next hard edge, canopy, wear, wet), 256² each, layers of one array texture found through a table like `uMask`. It gives worn edges, soil at trunks, fallen leaves under crowns, snow banks. Snow by class: plowed streets with dark tracks and slush, shoveled walks with remains, thick lawns; heavy snowfall covers all.
   "street" may add snow piles, "light" does wet streets, ice sheets and water later: keep to the surface and the shore.
6. **Small plants near the player**: one more draw call of the same kind, placed by hash per cell: tufts, clover, dandelions, leaves, weeds in cracks to about 30 m; prairie, beach grass, reeds, lily pads to about 90 m. They grow in by size.
7. **Yards**: `src/world/build/yards.ts` in the worker, one mesh per chunk, seen to about 170 m, shadows to 60 m. Iron fences are two triangles per panel with pickets by the shader. 150 to 250 triangles per lot. Nothing in front of doors, `steps`, sidewalks, clearings (`g.world.clearing`) and `CUSTOM` buildings.
8. Extra for the season: string lights on some evergreens and hedges from late November to early January, by shader only.

## Order

1. Before pictures: `git worktree add /tmp/v2out/v1src 91ce124`, link `node_modules` into it, `npx vite build --outDir /tmp/v2out/v1`, serve that with `static.mjs /tmp/v2out/v1 6879`, then `URL=http://localhost:6879/ node .v2/tools/green/look.cjs .v2/tools/green/spots.json …`. A spot takes 20 to 40 s on a busy machine. **This set does not exist yet.**
2. A test page with only trees, light and sky, to try shapes in seconds. 3. `grove.ts` with today's shapes, culling measured. 4. Species, winter crowns, calendar, wind. 5. Snow by ground class (largest gain in winter for the least work), then the mask. 6. Yards. 7. Small plants. 8. Species in the data. 9. Suites, 20 dense views counted, after pictures.

## Traps

- `src/landmarks/zoo/lights.ts:28` hangs its light strings on the edges of `bareTreeGeometry(1)`: a new tree shape needs new strings. `tests/sim/zoo-walls.sim.mjs:95` reads `treeGeometry(1)`; `tests/browser/trains-clear.cjs:48` finds trees by the attribute `crown` and `instanceMatrix`; `tests/sim/sketch.mjs:34` draws trees only from an `InstancedMesh`.
- `src/landmarks/trains/track.ts:90` changes `Chunk.trees` in `onChunk`, after the trees were handed to the renderer (`world.ts`, `attach`): keep the same array and read it later, as `Spread` does. Trees it removes get size zero there: skip them.
- `src/landmarks/animals/land.ts:55` and `census.ts:110,142` read crown width and height from the matrices: nests sit at 0.985 of the height, squirrels climb trunks of 0.045 of the crown radius.
- The new machine has only `osm.pkl`, `buildings2.pkl` and the ground heights in `data/work`. `props.pkl`, `roads2.pkl` and `ground/*.npz` are missing, so `build_green.py` should work on the finished chunk files (`cls`, `tx`, `ty`, `th`, `tr`, buildings).
- Spots 1, 2, 3, 5, 6, 7, 8 of `spots.json` were looked at. Number 4 was moved afterwards, and 9 to 40 were chosen on the map and never seen: some will stand in a bush or face a wall.
- No reference photo has been looked at yet. `ref find` with general words ("street trees Chicago") brings little; search for species and for named parks.
- `materials.ts` and `glsl.ts` are changed by several builders: new shader code goes into files of its own.
