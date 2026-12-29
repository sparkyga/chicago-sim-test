# passages: the tunnels for walkers

Twelve tunnels are built (before and after: `polish-passages.jpg`): North Avenue, Division Street, Oak Street, LaSalle Drive (two), Fullerton, Addison, Stockton Drive at the zoo, Stockton Drive at North Pond (932,-1089) and north of the zoo (1180,-379), and the two at the Metra station at Clybourn. Before, each of these paths climbed the bank and ended at the road.

## How
- `World.bore` (`src/world/bores.ts`) is new: the drawn ground, its curbs and the blanket of snow are cut open to the centimetre where the way goes down, and stay whole above the passage with lanes, lines and lamps. The height grid of 2 m does not matter for the cut. `surface` is the floor of the way there, `top` what lies above.
- `passages.data.ts` has a line for each tunnel (points of the way, width, ceiling, stairs), `passages.ts` builds everything from that. `pipeline/build_passages.py` looks up how high the ground lies behind the walls and where the map had bent it for a street; it reads the tiles and changes none.
- Traffic, walkers and signs of the streets ask for `top`, or cars would have driven into the tunnels.

## Numbers
- Paths that end at a road although a tunnel is there: 12 before, 0 after.
- Suite `passages` (new, two minutes): all green. 50 ways on foot between free ends, the 26 without steps also by bicycle, a clear view from end to end, 2.26 to 2.94 m of room, the ground above whole, nothing in the cut, the camera in third person below the ceiling in eight directions. Each way begins and ends two metres outside of the mouth. Around every tunnel all levels one can stand on were searched: from everywhere there is a way back.
- `lanes` 12 of 12, now with all these places in every run. `curbs` 4, `ramps` 4, `near` 8, data 17, tsc clean. Not run: `free` and the sweep over the whole map, the full set, a phone.
- Ten streets: 1294 k triangles before and after, at most 0.5 % on one of them (Astor Street), up to 2 draw calls more. Measured before the last mending of walls and edges.
- What stood in the cuts and is gone: 5 trees, 1 lamp, 2 bus stops.

## What it rests on
Places, widths, walls and stairs: OpenStreetMap, the survey and the county's pictures from the air of 2025, which agree to about half a metre. Division Street has stairs only (study of North Lake Shore Drive, 2014, as quoted by a search). Inside: one photo on Wikimedia Commons, "Tunnel (2835193015)": cream paint above a damp foot, flat ceiling, round lamps high on one side, a pipe on the other. All twelve look like that one. No photo of any single one of them was found in the sources that are open.
The path below LaSalle Drive to the beach has two murals in the city, one of a day and one of a night. The two here have the same subjects and are our own drawings. Which of the two tunnels has them is a guess.

## Decided
- The two bus stops at Division Street (2062.6,1762.8 and 2078.6,1747.7) stood where the stairs go down. They are left out (`GONE` in `street/net.ts`), no bus stops there.
- The terrace wall along the lagoon north and south of Fullerton and the parapet of the Oak Street path are built too, because the walls of the ramps would have ended in the air.
- No line in the game says that these are flooded after rain, and no water stands on the floor: there is a grating at each end.

## Weak
- Height of floors and ceilings below the road is worked out from the ground at both ends, not measured.
- Walkers of the game do not go through them on their own: they keep to the sidewalks of the streets everywhere, also in the parks. The player can, on foot and on wheels. Dogs and balls ask for the same floor, but nobody has tried them in there.
- Thin dark lines show here and there where a strip of lawn before a wall meets the lawn of the map.
- At Clybourn the cable of the lamps runs across the opening to the stair.

- Oak Street: beside the ramp of the path the road goes into a tunnel of its own, two lanes, 74 m, (2181,2008) to (2186,1934). It is not built: the road climbs into a grey spike at its mouth, seen from (2174.7,2020.1). `World.bore` with a road for a floor could do it.
- LaSalle Drive: a flake of paving a hand high at (1720.5,839.5), at the edge of the way.
- Fullerton: a few loose ends of low mapped walls stay in the lawn beside the way.

## A critic looked
Twenty-four remarks on 96 views in summer and in snow. Mended: slits beside the portals, road and grass that came through ceilings and walls, low walls across the crossing path at Clybourn, the road that climbed the wall at Oak Street, stubs of rail and wall, thresholds that stayed white in snow. Left: the cable at Clybourn, bare slabs at the upper exits there, paving at LaSalle Drive that is wider than the path it meets.

## To be made again
`public/data/ways.bin` (all of it, or `ways.mjs --near` at the twelve places). Until then most routes go around. The survey knows the tunnels now (`tunnels()` in `tests/sim/survey.mjs`) and the line follows their bends. With a file made that way for a trial, routes from end to end led below ground at ten of the twelve. At Fullerton the router still goes over the street, by the stair and the crossing, and the east platform at Clybourn is ballast on the map, where no route goes. `near.json` is made again and has to be made once more when other parts change.
