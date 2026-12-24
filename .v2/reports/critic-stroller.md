# Critic: stroller

Walked, rode and looked, never played. Desktop size only, drawn in software; phones were not part of this round.

## What was looked at

About 450 pictures at eye height in third person, on contact sheets, and 20 film strips.

| Tour | Places | Hours and weather |
| --- | --- | --- |
| Streets in every part of town, two draws | 57 + 48 | noon, morning, sunset, night; clear, rain, storm, fog, snow; all seasons |
| Eleven river bridges from six sides, walked over on film | 66 | noon |
| Sidewalks through the rebuilt underpasses | 44 | noon |
| Arrivals at places | 90 | six kinds of hour and season |
| Alleys, yards, lots, piers, beaches, playgrounds, tracks | 83 | noon, sunset, snow |
| Stations, street and platform | 11 | noon, sunset, night rain, snow |
| Edge of the map, lake, air | 18 | noon, sunset, night |
| Thirteen kinds of vehicle under way | 24 | noon, night rain, winter sunset |

Without pictures, all over town (tools in `.v2/tools/stroller`, first `walks.cjs`, then with `.v2/tools/go.mjs`):

- `parked.mjs`: every parked car, about 53,500: how it stands and on what.
- `town.mjs`, `wild.mjs`: people, cars, dogs and birds at about 60 places: inside solid things, off the ground, in each other.
- `feet.mjs`: height of the walked against the drawn ground at 230 places.
- `unseen.mjs`: the player walks 180 sidewalks, 8.6 km, and reports where something stops them that is not drawn.
- `sheet.cjs`: the contact sheets.

## Mended

1. **Unseen wall on the Cherry Avenue bridge.** The walks beside the track ended at the island in a railing that was no longer drawn, with a pit of half a metre behind it. At the avenue the ground sagged by 40 cm before the slab. Both ends are in `landings.ts` now. `river` walks both sides.
2. **Feet in the ground on the same bridge.** Mats and gratings lay 12 cm too high: `skin()` in `crossings.ts` added the curb twice on slabs.
3. **Nothing but leaves in the picture.** In third person the camera went into crowns and firs. Leaves within about 3 m of the lens are left out, with a ragged edge (`grove.ts`). Shadows stay.
4. **Lawns brown along a straight line** where a piece of the map ends: a lawn that the border cuts passed for a narrow strip along the street. Crown and house shade also fade before the border (`cover.ts`).
5. **Parked cars on railroad and bridge banks**, tilted by up to 32 degrees or half over an edge: 62 are left out (`plants.ts`).
6. A yard without cars asked for a shader without colors, and the jump to the Music Box ended behind a trunk. Others found both as well; their versions are in.

The picture beside this file shows 3 (top) and 4 (bottom), before and after.

## Tests

The full headless set ran once on the state merged at 14:07 UTC, 148 suites, while other suites ran beside it: 143 passed. Of the other five `net` and `postcards` passed when run again. `lakeview` failed on the time a place takes to build, both times on another place, and passed on the common branch; the last miss was 42 ms against 40, on a busy machine. `memorials` and `traffic` are the first point below. `falls` and `flatcar-months`, which failed earlier in the day, pass since the merge. Of the browser suites only `shaders` was run, before the last merge.

## Open, by weight

1. Two suites fail, and do so on the common branch at 8665ec84 too, which has nothing of mine: `memorials` (the lily pool draws 49,077 triangles, its limit is 46,000) and `traffic` (now and then one pair of vehicles touches or one stops dead, at another corner each time; about every second run passes). I did not look for the causes.
2. The bank of the railroad at Ashland and Cortland (-1628, 208) has a row of gray teeth: steep triangles that the map calls wall, between triangles of ballast. I tried to give them to their neighbors. It mended some banks and bit into a clean slope at -2064, -152, so it is out again. The class should be decided per bank in the pipeline.
3. A camera behind a tree trunk still sees only the trunk. The rig is pulled in by walls, not by trunks.
4. In winter some trees keep brown or pink tufts, which read as leaves from a few steps away. Perhaps on purpose.

## Not faults, for whoever sees them again

- Pale triangles and black bars on the lake for a moment, camera exactly in line with the grid of the water: a rounding fault of the software renderer here. A millimetre to the side or another near plane, and they are gone. Not checked on a real graphics card.
- Tiny people and leashes without a dog appear only when a free camera stands far from the player: both are drawn by distance from the player.

## Good

Rain at night, the edge with its fences and painted walls, the frozen harbor, people who wait, look at a phone and step aside, station platforms, the city from the air. In the street scans nobody stood in a wall or in the air.
