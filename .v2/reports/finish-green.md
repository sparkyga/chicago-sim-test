# Green: trees, firs, plants on walls, fences

Sheet: `finish-green.jpg`, twelve places, above before, below after. The white areas in it are the insides of houses the camera stands in.

## Rules

- **Two feet of lawn between a trunk and a path** (`Stands.shy` in `trunks.ts`). The edges of paths come from the ground itself, to the centimetre (`rims.ts`, new); the raster knows them to half a metre only, which is why trunks stood on the edge. Not nearer to a house than before.
- **Nobody has to bend under a fir** (`back` and `free`). A spruce whose skirt hangs over a path, a walk, a lane or a lot steps back into the lawn by up to 2.6 m, then it gets as narrow as the room allows, and without 1.1 m of room it goes. The workers now get the 2 m map around their block (`crop` in `world.ts`), so near and far agree about which tree is a fir.
- **Trees and gardens know the ground that places made by hand have laid** (`world.laid`, filled by `lay`, `repave`, `flood`). A fir stood in the middle of a path in Seward Park because the worker saw lawn there.
- **No trunk goes through a bridge or the L**, and crowns keep half a metre from them, because trains run there.
- **Crowns beside a house** get lower, down to 48 % of the height instead of 66 %, where they would still stand deep in the wall.
- **Fences at the water run through** (`quays` in `yards.ts`): pieces of the map that end less than 18 m apart are joined along the edge of the land.
- **Scraps of fence** under five metres that touch no wall, no steps and no other fence are gone. A tree or a pole holds no fence.
- **Ivy on the wall of the trail** hangs in strands with a dark band behind pointed leaves, longest in the middle of a clump, instead of squares in a chain.
- **Artificial turf is green from afar** all winter (`tint` in `world.ts`).
- `trunks.mjs --list` now also takes what the rule has looked at and left: 1,648 places became 2,065.

## Counted on the whole map

Trunks, `node tests/tools/trunks.mjs`. The finder has new lines; before is the common branch counted with the new finder.

| | before | after |
|---|---|---|
| trees | 126,709 | 126,638 |
| closer than 0.3 m to the edge of a path | 5,606 | 2,539 |
| fir over a path, walk or lane | 34 | 3 |
| through a bridge or the L | 37 | 0 |
| through something made by hand above | 16 | 5 |
| walk shut (less than 1.5 m) | 160 | 16 |
| middle of the walk | 62 | 30 |
| in a fence | 76 | 6 |
| in a post | 20 | 1 |
| in a house | 12 | 6 |
| crown more than 0.5 m in a house | 17,025 | 13,536 |
| more than 1.5 m | 3,697 | 1,938 |

In a fifth of the map, on the grass of parks alone, 99 trunks at the edge of a path became 31.

Fences, `node tests/tools/fences.mjs`, against the state at the start of this job:

| | before | after |
|---|---|---|
| lone scraps from the map, 1,100 m around (-500,-500) | 365 | 11 |
| lone scraps by rule, same circle | 362 | 273 |
| boards before a front | 13 | 3 |
| trunk in a fence | 16 | 6 |
| double, map and yard | 161 | 150 |
| on the public walk | 8 | 26 |

The last line went up because the railings at the harbor stand at the edge of the path on purpose.

`--slots`: 9,737 gaps beside trunks, one kept somebody in (-3062.3,-3821.3), outside the area; it is on the list now.

Cost: the ten streets have the same triangles (1,308 thousand on average) and draw calls. Ten blocks take 0.79 s to build, 0.82 s before.

## Looked at

The 144 places that `open.md` gives for trees and fences, from 17 m up in summer; about 30 of them or their neighbors again from close up; about 150 views along paths and walks in summer, 24 in winter without snow, 24 in snow.

- From above, about fifteen of the 144 views show only a roof or a crown and prove nothing, among them (-181,-2611), (600,1008), (-1271,1943), (465,-2798), (278,-965), (286,-2116) and (-1302,-1392). For these only the counts speak: no trunk before a door, one in steps, six in a house, six in a fence on the whole map.
- No fault seen any more, can be crossed out: pits on alleys; (950,773), a pit whose tree is missing on purpose; the green patch at alleys; the fence before the ICE & COLD STORAGE building; firs in fronts at (-2460,-1500) and (-2151,-3096); fences across steps at (-443,-1895), (-543,-1890), (-728,-1982) and (-1102,-1479); the crown in the parking sign; Christmas trees at fronts; Belmont Harbor; the trunk in the deck of the L; the plants on the trail; turf from afar.
- Looked at after the first hand-in, no fault of a fence or a tree: (-3114,620); the ramp at (-2873,-605), a clean wall with trees behind it; the long fence at (-385,1922), which is open at both ends, so the docks can be reached; the railing of Belmont Harbor from the water, dark and even. The other two fences near the docks showed no closed door from the two views taken.
- (-3086,457): the chain link stands between the sidewalk and the gravel yard of the station, as it should. What is odd is that the building has shop fronts toward that yard. That is for `fronts` or the neighborhood.

## Suites

On the final state: green 14/14, yards 7/7, fronts 9/9, parks 30/30, bloomingdale 38/38, free 12/12, lens 5/5, data 17/17, browser green 14/14, tsc. Seams 15/15 before the last places went onto the trunk list.

## Weak, and left

- 2,539 trunks are still close to the edge of a path or paving, nearly all in yards: the strip is too narrow, or the house is on the other side.
- 273 scraps by rule in that circle: 203 are iron, railings or pickets, most of them front fences beside a gate or steps, which the finder does not see as held; about 60 are short pieces of chain link, boards, pipe or low wall. Leaving out short stubs beside a cut gate changed nothing in the count and was taken back.
- A fir and four trees stand in the gravel of the two dog areas (Churchill Field, New York and the lake) as their pages have planted them.
- Apartment courts with lawn and no walk: the rule stops at 30 m of width, and only seven on the whole map are wider. Letting it go to 56 m did not change the one at (1113,-371), so I took it back; that one and (1000,-479), which lies across the edge of a block, are better drawn by hand in the neighborhood.
- Far trees stand where the survey has them, as before.

## For LOG.md

- Trunks keep two feet from paths, firs step back from them, nothing grows through the L; the railing at Belmont Harbor is whole; scraps of fence are gone.
