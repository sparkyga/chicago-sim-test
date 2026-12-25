# Alleys: poles, wires and what stands at the back of the houses

Sheet: `after-alleys.jpg`, four places before and after: winter at noon, at dusk, in falling snow, summer.

## What is there now

- 6567 wooden poles along 235 km of alleys, one row to an alley, half of the spans 34 m or longer. In the photos and in the county's pictures from the air of 2025 they stand 30 to 35 m apart, on one side, and the arm reaches out over the alley. That is how they are drawn: an arm to one side, on some rows to both, on narrow ones none; insulators; a gray transformer on every third or fourth; a light on an arm near the ends of a block; a pipe down the pole on three of ten.
- Between them two to six wires: up to three thin high ones, a thicker one for the houses, one or two black cables. They sag, they cross the side streets with the alley, and where one alley ends at another they are tied to its row. From up to six houses a pole gets a wire, to the wall that is nearest, never through another house, over a street or low over an alley.
- At the garages: a readable "no parking" on one door in six, a hoop on one in twenty-five, some chairs and ladders. Behind flat-roofed houses a rain pipe. In the paving patches of tar and fresh concrete and a dark line down the middle, with a drain at every second pole.
- Already there and left alone: the carts of the city (`animals/carts.ts`), lamps and numbers on the garages, ruts in the snow, puddles.

## Where there are none

Beside the L (11 m), in parks, within 14 m of a main street, at the edge of the map where the barricades stand, in 156 alleys that are too short or closed on both sides by garage doors, and along 11 km where four of five houses were built after 1985 (Clybourn among them): there the wires lie in the ground. That last rule rests on what is usual, not on a map of the lines.

## By rule, not by survey

Nobody publishes where the poles stand. Which side a row takes follows from where there is room. The alley west of Southport, north of the Brown Line, has its row on the east side in the picture of 2025, and so it is here; a single pole may be ten metres off. Only this row and a handful of others were held against the pictures from the air. For what a pole looks like: two photos of alleys on Wikimedia Commons (one of August 2006, one in Hyde Park).

## Nothing in the way

`tests/tools/poles.mjs` goes over the whole finished game and finds every pole in a wall, a fence, a trunk or a step, under something, in front of a narrow passage, or in a place somebody has cleared. `pipeline/build_alleys.py` then looks for another spot. It began with 368, then 334 more in front of passages; the last run found none. The tool has to run again when somebody builds in an alley.

## Cost

Ten streets of `streets10.txt`, against the common branch of 16:41: on average 1279 instead of 1263 thousand triangles (+1.3 %), the most +2.3 % (Southport), draw calls +0.3 on average, at most +2. On a phone (`--near 320`) 792 instead of 786 thousand (+0.7 %), no draw call more. The brief wanted nothing more on a phone; it is not quite nothing. `alleys.bin` is 41 KB.

Wires are part of the street furniture and need no draw call of their own. The index of the furniture has a part that is only drawn close by: wires with fewer bends from afar, no letters on stop signs, no spokes of parked bicycles.

## Weak

- Houses drawn by hand get no wire, because the rule does not know where their walls end. In rows of them the poles look a little bare.
- Trees stand right in the wires. In the city they are cut back round them.
- Signs, hoops and chairs at garages follow dice, not records.
- Looked at in a browser that draws in software, not on a phone. How thin wires behave on a small screen is not known.
- The postcards of 1909 were not looked at. Poles stay there, which fits the time, but their transformers do not.

## Tests

On the merged state: tsc, data (17), alleys (11, new), curbs, route, shaders (74 compile). Before the merge: walk, street, traffic, plane, over-land. Not run: finder and the browser suites but shaders.
