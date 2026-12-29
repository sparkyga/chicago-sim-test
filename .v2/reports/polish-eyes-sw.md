# eyes-sw: sidewalks, and the southwest quarter

Bucktown, Wicker Park, Ukrainian Village, West Town, Goose Island; for the whole map the sidewalks, front walks, what stands on them and the ground.

## Sidewalks less than a metre wide, whole map

`tests/tools/narrow.mjs` now goes over every metre (642,269 points) in seven and a half minutes, in stripes, and says what is in the way. It gives two numbers: the free width within 1.5 m of the line of the map, and the free width on paving within 4.5 m of it. The second one tells whether somebody gets past: the line of the map is often a metre or two off.

| places (closer than 3 m are one) | d9de10c0 | common branch fe6b4b9d |
|---|---|---|
| under 1.05 m within 1.5 m of the line | 270 | 243 |
| of them with no way round on the paving either | 155 | 78 |

Both columns with the same tool; the old state only around the 278 places that its first run had found there. The 78 lie at 57 spots, and the work of the other eyes is in them. Not near zero: about half stand by houses, posts and fences made by hand, the rest are walks a metre wide between a surveyed house and the curb, often with a trunk, a lamp or a parked car.

`polish-eyes-sw.jpg`: ten places, before above, after below.

## Rules

- **A house stands on the walk.** The survey's house reaches over the line of the sidewalk, and toward the street there was lawn: the walk ended at a wall. `pipeline/build_rounds.py` paves the lawn beside the house, 1.8 m or up to the curb, on the side of the street. 463 places. The game's own ways leave such pieces out, so the list `pipeline/rounds.json` comes from the map (`--find`, needs `data/work`).
- **Crumbs of lawn in the paving.** Pieces under a square metre (three without a tree) or narrower than 25 cm with paving all around, left between two outlines that nearly fit: 1,853, gone.
- Together 4,557 m2 in 444 tiles, 8,658 triangles more. A second run changes nothing. Runs after `build_walks.py`, one minute.

## By hand

- Metra over Ashland (-1567,110) and over Webster (-2061,-153): the bank lay on the walk, or its wall stood across it. Two entries in `underpasses.data.ts`, marked or longer than the tool made them.
- Temple at Augusta and Hoyne: hedge and flagpoles at the wall, the walk is free.

## Looked at

- 1,899 views along the walks of the quarter (every third) by helpers, 51 of the worst again at a larger size. About half were no fault: a trunk right before the camera, a yard of chain link on paving, the barriers at the edge of the map.
- 60 large new buildings, 20 each at sunset, in snow, at night, and 20 from 25 m up: no black boxes, windows partly lit, no floating roofs.
- `walks.mjs`: as after the first round (30 over the sidewalk, 41 without a walk, 26 gaps). `joints.mjs`: 1,299 pairs.

## Sent on

- Narrow places made by hand, with their sites: to eyes-nw, eyes-ne, eyes-se. Trunks beside walls, loose chain link and trunks in steps: to eyes-nw.

## Suites

With the new tiles, before the last merge: data 17/17, free 12/12, visit 12/12, green 14/14, walk 9/9, seams 15/15, crossing, curbs and stoops green. On a busy machine green was red once (2 of 45 people did not reach the sidewalk from their door, 1121.5,469 and 284.5,-2615.3) and walk once (a speed check); both passed when run again. After the last merge: near 8/8, aprons 4/4; houses was still running at the last hand-in.

## Weak, not mended

- Houses of the survey that stand right at the curb leave nothing to pave: -763,-1421 (even reaches into the roadway); 960,653; 1076,649; 1132,656; -2330,-3709; -551,-3418; -3071,391; -1263,-233.
- A pier of The 606 stands on the walk at -1889,642.
- Steps of 1432 and 1434 N Greenview reach half a metre over the walk (-1269,1328): the rule asks a raster of half metres.
- Thin dark wedges, about a metre long, lie on the walk where a surveyed wall sinks into the ground: -3163,-955; -1523,220; -1968,-2273; -1995,-3387.
- The car park at -2972,1420 is brighter at night than what stands around it.
- A small white hole in the ground at the foot of the house beside the alley, seen from -394,-2848; the paving there is wavy because the lot lies lower than the alley. A hump in the paving before blue doors under the L, -2420,1003.
- Looked at and no fault: 1648 W Division, -1598,1792 (the hole is only seen from inside the building's outline); green at alley mouths, 453,-2289 and others (moss of the alley rule); -3081,429.
- Reported by eyes-ne from the finders, not looked at: bike rack before a door 449,-1344; planter before a door 611,-999; mailbox in a walk 191,-620; bench in steps -394,-3972; lamps in awnings -322,-2641, -276,-3824, -100,-1920.
