# Eyes in the alleys

Sheet: `polish-eyes-alleys.jpg`, twelve places in winter at noon, above before, below after.

Every third view of `LANES=1 walkall.py` over all parts: 2,147 of 6,439, on 108 sheets, looked at by seven helpers. About 200 lines came back. I looked at about 60 places again. Not looked at: the other two thirds.

## What was wrong, and the rule now

| what | seen | on the whole map before | after |
|---|---|---|---|
| garage door into a yard (every garage had one in each wall with room before it) | 6 | 17,727 | 437, garages with no paving near |
| garage door right before a wall | - | 786 | 5 |
| garage whose door is not in the wall at the paving | 3 | 674 | 50 |
| fence across a garage door | 27 | all in front of those wrong doors, as far as looked at again (13) | 0 (`fences.mjs`) |
| carts before a garage door or a front door | 20 | - | none by rule |
| pole before a garage door | 2 | 60 | 0 |
| steps behind a cottage at a window without a door | 3 | 2,515 | 0 |
| lowest flight of a back porch into the alley, a wall or paving | 3 | not counted alone, 2,971 ends of porches have no room | the other end, or for 276 under the porch |
| wooden porch before shop windows on all sides of a corner shop | 4 | 79 | 0, two of the four not looked at again |
| long bare walls of shops and halls | 14 | - | doors, meters, vents, glass blocks |
| open parking floor of a "four plus one" as a black hole | 5 | - | floor, ceiling with a tube, pillar, cars |

- `carDoors` in `look.ts` (called by `settle`): the car door is in the wall with the nearest paving that leaves a car room to get out, an alley before a lot, one to a garage up to 90 m², and the garden side gets a small door, sometimes with a window (`walls.ts`). `a.gates` lists the car doors for whoever puts something down there; it goes to the main thread as `raw.gates`.
- `service` in `render/backs.ts`: painted, no triangles. On walls with windows it only fills the columns that have none, without doors.
- `alleys.bin` and `alleys.json` are made again and are in the commit: 6,530 poles, `poles.mjs` finds none in the way.

## Counting
`node tests/tools/garages.mjs` (7 seconds; `--poles` writes the doors with a pole before them into `pipeline/alleys.json`), `node tests/tools/bare.mjs` (long high walls beside alleys by kind), `backs.mjs`. `fences.mjs` takes the doors of `gates` now; the kinds that are left are in it as before.

## Cost
Ten streets of `streets10.txt`: 1,309 instead of 1,308 thousand triangles.

## Looked at again
A fresh sample of 300 views from the second third, by one more helper: 19 lines, six of them clear faults of the first kind at first sight. They are garages at a corner of two alleys; the car door is on the other one, and one side is blank, as it should be. No fence, pole or trunk before a door any more. Carts still stand before roll doors made by hand (-1921,-3747).
Eight places at night and in snow: right. The lamps over the new steel doors and the tubes in the open parking floors shine at night. Summer was not looked at.
Hand-made: the back steps of the row houses in `northcenter-homes.ts` (`rear`) turn along the wall where they would end in a lane. Seen at -2609,-2505 only; the kit serves some 600 houses.

## Not mended, sent to the owners
- eyes-nw: firs over the lane, trunks and pits before garage doors, lone fence panels.
- eyes-sw: torn paving at walls, the worst at -3081,429; -2420,1003; -393,-2852.
- eyes-se: railroad bank over the lane at -1873,1495; long gray railroad walls; columns of the L in the middle of the lane, ten places.
- Nobody: 634 larger porches have no door, because no window lies behind their floor.
- Two views seemed to be inside something (401,-1899; 1607,2134): the alley of the map runs through a tower there, which is not a fault of the game.

## Tests
On the last state with the common branch up to fe6b4b9d: tsc, near 8/8 (`near.json` made again), alleys 13/13, shaders 3/3. One merge earlier (cca18428; since then one pole, three wires to low houses and near.json): free 12/12, yards 7/7, green 14/14, animals 28/28, data 17/17. On ab041230: aprons 4/4, visit 12/12, houses 4/4. On 5ef89d3d houses is 3/4: `hung.ts` (made 08:18) does not know the `lw-block` places that came in at 08:23. Not run: joints since the porches changed, the full set, a phone.
