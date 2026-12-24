# join: the new streets and what stands on them

Branch `claude/v2-join`. Pictures: `join-bridges.jpg`, `join-streets.jpg`, `join-ties.jpg`.

## What did not fit, and what was done

| Place | Fault on the merged map | Now |
| --- | --- | --- |
| Ten street bridges on the North Branch | Slabs narrower and shifted, curbs somewhere else: holes, steps, walks that end | The slab is pulled into the shape of the bridge that stands on it (`was` in `river.ts`), approaches and lane lines follow the new curbs and lanes |
| Lake Shore Drive at Belmont Harbor (1161, -2041) | The road sagged by 1.4 m, cars drove 1.1 to 1.6 m above it | The pedestrian tunnel that is there in reality, open, with the road level above it |
| Division St (-3012, 1888), Commonwealth Ave (995, -1566) | Walkways between two houses stood on the street as walls, traffic drove through | They hang over the street |
| Ashland Ave (-1475, 352), Honore St (-2125, 1260) | A lift shaft and a signal box in the middle of the street | Gone |
| Elston Ave (-1336, 244) | Concrete mixers stuck out into a lane | Moved into the yard |
| Greenview Passage (-1343, -1268) | A lane led through a row of houses; the map has no archway | Closed for cars |
| Kennedy beyond the line (-857, 2273) | A bank lay on two lanes | Cut |
| Railroad viaducts | Girders 1.4 m deep, buses drove through them | Thin floor between two plate girders, as Chicago has them: 0.85 m more room |
| 46 sidewalks under the railroad and the expressways | The survey's bank lay on them, up to the girders | Level walks and upright abutment walls |
| Railroad bridges over those walks | They ended at the curb, and since the banks were cut the ties lay on air over the walk | The bridge reaches as far as the wall (`span()` in `worker.ts`), picture `join-ties.jpg`, above before |
| Sheridan | A car touched the platform by 2 cm in the bend | The edge keeps 2 cm more there |
| Diversey | No leg of the elevated was missing: the check looked at the old places | It reads all legs from the map (71) and finds them |
| Halsted, Diversey | Two metres beside the walk before the bridge had no railing above the water | Railings (`guard` in `river.ts`) |
| Diversey, pedestrians | Whoever walked against the end of the station's wall turned round after 1.6 s, 3 to 6 in 50 | They step to the side; 145 of 149 got past, 4 left the street as people do |
| Leavitt under The 606 | Piers in the road | Fixed by the tester at the same time; theirs is kept |
| Ballhawk on Sheffield Ave | The new street is 8 to 9 m wide, the map has no parked cars there | Ten cars of the neighbours while the street is closed |
| Ballhawk everywhere | Three of the six new car bodies were not known as cars; the camera leapt up to 2.8 m when a porch came between | Both fixed |

## Checks

- New suite `lanes` drives every lane and turn of the traffic by points of 1.5 m: road under the wheels, no step, nothing solid, 3.2 m of room (2.4 m in alleys), then the walks under the railroad, on foot as well, and the tunnel. By default the mended places, all 46 underpasses and a random tenth of the map; it waits until the map around a square is all there, and fails if a point is missed. `SIM_ALL=1` for everything. The whole map had 487 bad points of 650,000 at the beginning. 44 were left: 30 in alleys and a side street with 2.5 to 3.2 m of room, the rest at road works, one alley and three small bumps.
- New suite `ramps` watches the expressway ramps from beside the road. All 21 places, 180 s each: nobody stood for more than 43 s, and that was at a red light.
- `hawk`: the check for two hedges on Sheffield Avenue had lost its hedges. It now runs into the ends of all hedges within reach. The camera is judged over 3 and 5 rounds instead of 1 and 3, because one ball moves the result by 7 %; the limits are the same. "No cars" in Lincoln Park means none on the field: the new map has some at a curb 46 m away.
- `stations`: see Diversey.
- `guests`: the check on the children watches until one has been there for half a minute, instead of hoping that one comes.
- All 46 underpasses looked at from above and from the walk. Lake Shore Drive at North Avenue is whole: the three walks there are in again, with a cut that ends in front of the wall of the map; the largest step on the pavement is 0.10 m with and without them. No other road above was touched.
- `terrain` (browser): the "65 of 190 railings" were on the Kennedy, 600 m from the player, and the map there had been put away while the suite ran. With the map there none of them can be walked through; the suite now waits for it. The beach check stood on the concrete shore at z = 850, which has the same heights as in the old map. It wades out from the sand at z = 600 now.
- On the merged state: `river` 12/12, `lanes` 10/10, `stations` 6/6, `street` 10/10, `street-player` 6/6, `people` 5/5, `guests` 8/8, `free` 12/12, `terrain` 7/7. All 139 headless suites ran once; about 100 of them on the state of 11:15, before the last merges, the other 36 and all named here on the newest. Those that failed were run again alone:
  - Pass alone, so it was the load: `animals`, `finder`, `net`, `free`.
  - Fail the same way on the common branch 66438f9f without this work: `light` (shop window, dark under a deck), `tennis` (beginner at Irene's court), `flatcar-months` (the pool on the last car), `parade` (7 of 57, after a null at `march`).
  - `window` fails only when the machine is busy, on the common branch too (31, 39 and 40 of 40 with six runs at once; 40 of 40 with three): the friend on the platform at Belmont does not appear.

## For others

- `world.raise(box, low)` fills the ground up, the opposite of `lower`. `world.hang(x, z, under, top)` lifts a mapped house over a street. `world.level` takes `was` and `to` and pulls a slab into shape.
- `src/landmarks/exteriors/mends.ts` has single places, `underpasses.ts` with `underpasses.data.ts` the walks. After a new pipeline run: empty `STRETCHES`, run `.v2/tools/join/underpass.mjs` and `underpass.py`, look at new numbers of walks before they go into `USE`.
- After a new pipeline run the numbers `was`, `deck`, `ends` and `lines` in `river.ts` have to be measured again: `crossings.mjs`, `lanes.mjs`, `paint.mjs`, then `plot.py` in `.v2/tools/join/`.
- After a merge the game server has to be restarted (`game-down`, `game-up`): it does not notice changed files, and the page then fails with "does not provide an export".

## Ladders

`public/data/ladders.bin` is that of the common branch. A sweep of mine found five more courts without a way out; the file with their ladders is in commit 1169971f, for whoever makes the next one. Without a way out remain two places in the water:

- a pool of 4 m² behind the quay wall at Ashland Avenue (-1516, -266), where the river of the new map reaches farther than the wall;
- a single cell of water in a pier (1734, -531), 0.3 m².

R helps in both. `tinker` passes: the putter is offered at the mini golf hut.

## Wrong or approximate, for `LOG.md`

- Cortland Street stays 26.6 m wide; the map's outline of the real bridge is 18.4 m. The game "The gap" is built on this width, so it was not changed.
- The roadways of Damen, North and Ashland are wider between their trusses than the streets that lead to them. The outer lanes are painted, but no car uses them.
- Parked cars on Sheffield appear when a round begins and go when it ends.
- The walks below the Drive at Belmont and at North Avenue are uneven at the foot of the wall.
- At (452, -3856), below the Drive, a slit of sky shows at the foot of the bank. It is in the map data.
- `river.ts` and `crossings.ts` belong to another builder. The bridge work above was done in part after that had been settled, because messages were read late.
- The abutment walls, the tiles and lamps of the tunnel and the legs under the school's walkway are guessed.
- Seen once in four runs on the common branch before the newest traffic fixes, not since: a jam of seven cars on Belmont Avenue at (43, -2217).
