# Eyes in the alleys

Sheet: `polish-eyes-alleys.jpg`, twelve places in winter at noon, above before, below after.

Every third view of `LANES=1 walkall.py` over all parts: 2,147 of 6,439, on 108 sheets, looked at by seven helpers. About 200 lines came back. I looked at about 60 places again. Not looked at: the other two thirds.

## What was wrong, and the rule now

| what | seen | on the whole map before | after |
|---|---|---|---|
| garage door into a yard (every garage had one in each wall with room before it) | 6 | 17,727 | 443, garages with no paving near |
| garage door right before a wall | - | 786 | 5 |
| garage whose door is not in the wall at the paving | 3 | 674 | 56 |
| fence across a garage door | 27 | all in front of those wrong doors, as far as looked at again (13) | - |
| carts before a garage door or a front door | 20 | - | none by rule |
| pole before a garage door | 2 | 60 | 0 |
| steps behind a cottage at a window without a door | 3 | 2,515 | 0 |
| lowest flight of a back porch into the alley, a wall or paving | 3 | not counted alone, 2,971 ends of porches have no room | the other end, or for 276 under the porch |
| wooden porch before shop windows on all sides of a corner shop | 4 | 79 | 0, two of the four not looked at again |
| long bare walls of shops and halls | 14 | - | doors, meters, vents, glass blocks |
| open parking floor of a "four plus one" as a black hole | 5 | - | floor, ceiling with a tube, pillar, cars |

- `carDoors` in `look.ts` (called by `settle`): the car door is in the wall with the nearest paving, one to a garage up to 90 m², and the garden side gets a small door, sometimes with a window (`walls.ts`). `a.gates` lists the car doors for whoever puts something down there; it goes to the main thread as `raw.gates`.
- `service` in `render/backs.ts`: painted, no triangles. On walls with windows it only fills the columns that have none, without doors.
- `alleys.bin` and `alleys.json` are made again and are in the commit: 6,528 poles, `poles.mjs` finds none in the way.

## Counting
`node tests/tools/garages.mjs` (7 seconds; `--poles` writes the doors with a pole before them into `pipeline/alleys.json`), `node tests/tools/bare.mjs` (long high walls beside alleys by kind), `backs.mjs`. `fences.mjs` now takes the doors of `gates`; it has not been run since.

## Cost
Ten streets of `streets10.txt`: 1,309 instead of 1,308 thousand triangles.

## Not mended, sent to the owners
- eyes-nw: firs over the lane, trunks and pits before garage doors, lone fence panels.
- eyes-sw: torn paving at walls, the worst at -3081,429; -2420,1003; -393,-2852.
- eyes-se: railroad bank over the lane at -1873,1495; long gray railroad walls; columns of the L in the middle of the lane, ten places.
- Nobody: steps of a house at -2609,-2505 that end in the lane, not found out which rule makes them. 634 larger porches have no door, because no window lies behind their floor.
- Two views seemed to be inside something (401,-1899; 1607,2134): the alley of the map runs through a tower there, which is not a fault of the game.
