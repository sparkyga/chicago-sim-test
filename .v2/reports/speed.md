# speed

Goal: version 2 as quick as version 1, without making anything uglier and without raising a limit. Triangles and new places are there. Draw calls are close, 15 to 18 percent over version 1 on a computer and level with it on phone settings. Building a block, the start and memory are not there. Milliseconds per frame I could not measure reliably.

"Common" is the common branch of 11:20 UTC, before any of this work was merged into it (that was at 11:55); "now" is this branch with the same state merged.

## What changed

- **Blocks** (`src/world/build/`). Yards, small plants and the thick snow come to a block when the player is within 300 m (190 on phones; snow 200 and 120, and only when it lies). They are only drawn up to 190 m. Before, every block out to 560 m had them. The loops behind ground cover, yards, plants and snow are rewritten. `World.isReady` waits for them within 90 m, so nothing appears late after a jump. The worker, not the main thread, works out how large a block is.
- **Draw calls.** Solid parts of all exteriors and all plant patches share a call each, shadows included (`src/landmarks/exteriors/bulk.ts`, a `BatchedMesh`). Walls have two materials since version 2, and three.js drew their shadow twice: now once (`split` in `src/render/stage.ts`). Land and bridges beyond the map are 4 pieces and 1, the ground and bridges under the map come in larger tiles, and far rows of houses in groups of sixteen.
- **South Pond.** Tiles of 32 m instead of 64, simpler blades from 27 m, plain ones from 37 m, straight ones from 45 m, half of them from 75 m.

- **Start** (added after 12:51, on the conductor's word that it matters most). The game drew pictures before one could start. Each made the shaders it needed one at a time while the page stood still. Now nothing is drawn before the start: all programs of the first picture are asked for at the beginning (`stage.ask()`, `World.samples()`) and are made while the map comes in. The start waits for the 9 far tiles within 1500 m of the player, not for all 40; the rest and the city around the map (5 MB) follow after the first picture. Programs are no longer made twice for meshes that were still empty.

## What looks different

- Reeds and prairie at the South Pond: the fine plants reach less far (37 m to the middle of a tile, was 52), but in every direction alike. Compared in pictures at two spots: close, not identical.
- The vegetables of the kitchen garden at the farm are not drawn beyond 110 m.
- Everything a block is made of is the same to the last byte (30 to 119 blocks compared with `tests/tools/blocks.mjs`, always against a state without this work).

![South Pond, above before, below now; the colour of the water is the work on the light](speed-pond.jpg)

## Numbers

30 views at noon:

| view | k triangles: v1 | common | now | calls: v1 | common | now |
|---|---|---|---|---|---|---|
| Beach, start | 1197 | 1138 | 1206 | 206 | 266 | 221 |
| Wrigley plaza | 2738 | 2558 | 2647 | 294 | 388 | 323 |
| Wrigley, inside | 2873 | 2727 | 2819 | 282 | 392 | 322 |
| Clark and Addison | 3031 | 2931 | 3010 | 333 | 436 | 357 |
| Belmont and Clark | 2696 | 2630 | 2688 | 217 | 299 | 245 |
| Belmont station | 2942 | 2713 | 2754 | 225 | 323 | 261 |
| Milwaukee and Damen | 2615 | 2367 | 2467 | 213 | 331 | 270 |
| Bloomingdale trail | 2333 | 2332 | 2450 | 188 | 313 | 239 |
| Old Town, Wells | 2057 | 1795 | 1871 | 195 | 278 | 206 |
| Armitage | 2554 | 2291 | 2343 | 200 | 279 | 227 |
| Zoo, main walk | 1684 | 1519 | 1598 | 185 | 274 | 214 |
| Zoo, farm | 2277 | 2087 | 2161 | 213 | 322 | 245 |
| South Pond | 1964 | 2121 | 2181 | 195 | 298 | 240 |
| Reeds of South Pond | 2323 | 2151 | 2228 | 238 | 368 | 280 |
| Conservatory | 1743 | 1516 | 1608 | 187 | 249 | 211 |
| North Pond | 1934 | 1654 | 1723 | 205 | 280 | 224 |
| Harbor, Diversey | 1106 | 927 | 1030 | 142 | 198 | 168 |
| Belmont Harbor | 879 | 701 | 768 | 134 | 163 | 134 |
| Lakefront trail | 1222 | 1090 | 1138 | 156 | 221 | 176 |
| North Avenue | 2283 | 2337 | 2384 | 225 | 354 | 267 |
| Oak Street beach | 838 | 1318 | 1366 | 133 | 284 | 229 |
| Goose Island | 2171 | 1905 | 1968 | 228 | 342 | 267 |
| River, Webster | 2211 | 2006 | 2085 | 208 | 333 | 254 |
| Side street, west | 2396 | 2049 | 2118 | 184 | 263 | 218 |
| Side street, Lake View | 2727 | 2662 | 2753 | 209 | 300 | 250 |
| Side street, Lincoln Park | 2100 | 2040 | 2105 | 184 | 275 | 221 |
| Alley | 2404 | 2403 | 2471 | 198 | 280 | 231 |
| Lincoln Square way | 2062 | 2124 | 2172 | 159 | 239 | 205 |
| Lathrop | 2122 | 2045 | 2133 | 173 | 269 | 216 |
| North edge | 973 | 1256 | 1292 | 119 | 220 | 173 |
| **mean** | 2082 | 1980 | 2051 | 201 | 295 | 236 |

Memory after these views: version 1 177 geometries, 14 textures, 70 programs, heap 174 MB; common branch 441 geometries, 40 textures, 104 programs, heap 431 MB; now 384 geometries, 46 textures, 107 programs, heap 433 MB.

Every third view in snow:

| view | k triangles: v1 | common | now | calls: v1 | common | now |
|---|---|---|---|---|---|---|
| Beach, start | 1382 | 1009 | 1104 | 163 | 215 | 181 |
| Clark and Addison | 3348 | 2626 | 2708 | 288 | 381 | 315 |
| Milwaukee and Damen | 3561 | 2615 | 2687 | 224 | 347 | 271 |
| Armitage | 3635 | 2628 | 2656 | 212 | 303 | 247 |
| South Pond | 2652 | 2172 | 2213 | 198 | 301 | 243 |
| North Pond | 2515 | 1756 | 1824 | 211 | 298 | 237 |
| Lakefront trail | 1527 | 1168 | 1216 | 171 | 237 | 185 |
| Goose Island | 2828 | 2021 | 2084 | 245 | 363 | 282 |
| Side street, Lake View | 3780 | 2772 | 2868 | 215 | 307 | 249 |
| Lincoln Square way | 3203 | 2200 | 2250 | 172 | 257 | 212 |
| **mean** | 2843 | 2097 | 2161 | 210 | 301 | 242 |

Memory after these views: version 1 203 geometries, 13 textures, 63 programs, heap 195 MB; common branch 387 geometries, 36 textures, 92 programs, heap 491 MB; now 338 geometries, 42 textures, 96 programs, heap 481 MB.

Phone settings (Pixel 7, 320 m):

| view | k triangles: v1 | common | now | calls: v1 | common | now |
|---|---|---|---|---|---|---|
| Beach, start | 770 | 667 | 696 | 154 | 163 | 147 |
| Clark and Addison | 1601 | 1458 | 1568 | 221 | 253 | 213 |
| Old Town, Wells | 992 | 770 | 856 | 132 | 159 | 126 |
| South Pond | 981 | 983 | 1060 | 135 | 170 | 139 |
| Side street, Lake View | 1011 | 926 | 1035 | 119 | 138 | 120 |
| **mean** | 1071 | 961 | 1043 | 152 | 177 | 149 |

Memory after these views: version 1 133 geometries, 9 textures, 47 programs, heap 155 MB; common branch 218 geometries, 34 textures, 69 programs, heap 338 MB; now 175 geometries, 40 textures, 72 programs, heap 345 MB.

Night was measured for version 1 only; I ran out of time.

| | version 1 | common | now | how |
|---|---|---|---|---|
| a block, middle, code warm | 12.5 to 15 ms | 91 ms | 61 to 67 ms | Node, 30 blocks, best of 5 to 8 rounds, all parts including snow |
| 29 or 30 blocks one after the other, code cold | not compared | 12.3 to 15.5 s | 9.2 to 12.0 s | Node, three runs each in turn, on a machine busy with tests; on a quiet one a single run gave 8.3 and 3.3 s |
| from asking for a block to having it, middle | 125 ms | 364 ms | 192 ms | browser, eight jumps |
| new place stands within 60 m, middle / worst | 1.68 / 2.34 s | 0.59 / 1.44 s | 0.40 / 0.97 s | the same run |
| new place stands within 400 m, middle / worst | 3.61 / 7.20 s | 2.92 / 3.82 s | 1.59 / 2.36 s | the same run |
| seconds until one can walk | 3.1 | 9.4 | 8.4 | development server, no real network |
| map data until then / after ten minutes on foot | 6.9 / 11.0 MB | 10.1 / 18.9 MB | 10.1 / 20.1 MB | the same run |
| program, packed | 0.98 MB | 2.93 MB | 2.9 MB | production build |

The five rows from the browser are one run for each version, one after the other. The wait for a new place in version 1 swings a lot between runs.

Start on a production build, no real network, `tests/tools/start.cjs`. It imitates a graphics chip that makes four programs at a time in 0.4 s each, and paints nothing. The 0.4 s are an assumption, so only the relation counts:

| | version 1 | before (common of 12:51, my earlier work in it) | now, common of 13:36 merged |
|---|---|---|---|
| start button after | 11.8 and 12.9 s | 23.7 and 25.2 s | 12.9 and 16.8 s |
| the page stood still for programs | 10.2 and 10.7 s | 15.8 and 17.2 s | 0 and 2.8 s |

Two runs each. With software drawing and without the imitation this machine shows no gain at the button (32 to 39 s, now and before), because it paints the first picture for 15 s. Everything fetched before the start, program included and not packed: 19.0 MB before, 17.0 to 17.3 MB with software drawing now.

## Budget suites

- `skyline` 8 of 8. Fullest place 147,359 triangles (was 300,665, limit 150,000), 14 calls there (was 57); most calls anywhere 26 (was 78, limit 40). **Part of this is a better count:** the suite added the fine and the plain version of the same plants, of which one is shown. Counted properly the old state had 231,629. The suite now also counts a call that all groups share once.
- `parks` counts shared calls and shown triangles the same way.
- `zoo-budget` 5 of 5, `figures` passes.
- `trains-cost`: Belmont 98,000 of 90,000 when I ran it. `landmarks-north` reports in e8cc01cb that it is below the limit; I did not touch the stations and did not test that commit.

## What is not solved

- **Milliseconds per frame.** This machine has no graphics card and spends minutes compiling shaders, and that ends up in the numbers: on average version 2 took 1.4 to 3 times as long as version 1, now and before alike, and single views scatter far more than the two differ. A profile of one view on a quieter machine gave 6.9 ms for version 1 and 16.9 ms for the common branch, of which three.js about 4.7 and 8. Part of the rest is the planner of routes, which works in slices after a start and then stops; animals and street life take about three times what they did. Needs a real phone.
- **Hitches.** In the one run on foot, by bicycle and in the air, frames over three times the middle one were 4, 0 and 5 in version 1, 7, 4 and 5 on the common branch, 2, 0 and 5 now, but now only 13, 34 and 47 frames were drawn in each half minute, too few to say anything. The demand of the brief is not shown to be met.
- **Building a block** still costs four to five times what it did in version 1. Most of it is yards (about 20 ms), ground cover (10 to 14) and small plants (10).
- **Size of the program.** 3.2 MB packed, version 1 has 1.0. Not split: every place registers itself at the start, in one go, and taking that apart needs more than an hour and all suites.
- **Memory.** The heap is 2.2 to 2.5 times as large. Nothing done about it. Of the heap about 240 MB were arrays of the map and its meshes, 50 MB canvases of signs. `bulk.ts` keeps a second copy of what it draws.
- Rows of houses and trees beyond the map still take one call for every tile, 10 to 30 in a view. The hint in the brief (one buffer, sorted by tile) is not tried.
- `street` failed once in four runs here, "feet are on the ground" at 1003,-2304. The one run on the common branch passed. Not explained.
- `stations` wants every station built in 25 ms. Side by side: 21.2 ms and green with this work, 39.7 ms and red on the common branch of 11:20 without it. On the last state, with the common branch of 12:14 merged, it is red with 59.5 ms (damen), alone on the machine. So something merged since makes stations slower, or it scatters that much; not looked into.

## For others

`docs/building.md` has it: `k.patch(mesh, from, to)` and `userData.still` for things that never move, `chunk.has`, and the two tools. A mesh that goes into `bulk.ts` keeps its place in its group: hide it, shorten its index or switch its shadow there.

## Tests

The full headless set was not run: one suite takes one to four minutes here, and there are 122. Please run it.

- Browser, between 10:48 and 11:25 on states up to three merges before the last: shaders 3, stream 4, exteriors 23, neighbors 37, places 5, skyline 8, zoo-budget 5, phone 49; zoo, walk and figures without a fault. After the last merge only shaders was repeated.
- Headless, on the last state (43542e19): grounds, freed, stoops, landings, green, curbs, parks, soak, fronts, lakeview without a fault; `stations` red, see above. A little earlier: city, street (see above), beyond, people, pins, river, zoogrounds.
- After the work on the start (720269e1, before the last merge): start 15, load 7, shaders 3, stream 4, continue 9, wrigley 23, skyline 8, phone 57, ui 26, gpu 3, walk 7; headless beyond, ballpark, fronts, green. On the last state (828e1bd5): shaders, start, load, and 30 blocks as on the common branch.
- Red: `green` in the browser, "lights in the hedges at dusk in December": 82 bright points and 71 in February, 12 more are wanted. With the old start it was 83 and 70, one more than wanted. So the check sits on its limit; whether my change costs these two points or they scatter I do not know, the repeat did not finish. `lakeview` missed its 40 ms limit once with 50 ms beside other runs and passed at 12:45.
- `tsc` clean, data tests 15 of 15.
- Tests changed: how `skyline` and `parks` count, as said above; `load` wanted the counter to end at 99 %, with 9 tiles it ends at 93, now it wants over 90 and "Building the city" after it.
