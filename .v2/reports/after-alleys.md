# Alleys: poles, wires and what stands at the back of the houses

Sheet: `after-alleys.jpg`, four places before and after: winter at noon, at dusk, in falling snow, summer.

## What is there now

- 6529 wooden poles along 234 km of alleys, one row to an alley, half of the spans 34 m or longer. In the photos and in the county's pictures from the air of 2025 they stand 30 to 35 m apart, on one side, and the arm reaches out over the alley. That is how they are drawn: an arm to one side; insulators; a gray transformer on every third or fourth; a light on an arm near the ends of a block; a pipe down the pole on three of ten.
- Between them two to six wires: up to three thin high ones, a thicker one for the houses, one or two black cables. They sag, they cross the side streets with the alley, and where one alley ends at another they are tied to its row. From up to six houses of its own block a pole gets a wire (none within 42 m of a track, so that none crosses the L), to the wall that is nearest, never through another house, over a street or low over an alley.
- At the garages: a readable "no parking" on one door in six, a hoop on one in twenty-five, some chairs and ladders. Behind flat-roofed houses a rain pipe. In the paving patches of tar and fresh concrete and a dark line down the middle, with a drain at every second pole.
- Already there and left alone: the carts of the city (`animals/carts.ts`), lamps and numbers on the garages, ruts in the snow, puddles.

## Where there are none

Within 15 m of any track above ground, in parks, within 14 m of a main street, at the edge of the map where the barricades stand, in 162 alleys that are too short or closed on both sides by garage doors, and along 11 km where four of five houses were built after 1985 (Clybourn among them): there the wires lie in the ground. That last rule rests on what is usual, not on a map of the lines.

## By rule, not by survey

Nobody publishes where the poles stand. Which side a row takes follows from where there is room. The alley west of Southport, north of the Brown Line, has its row on the east side in the picture of 2025, and so it is here; a single pole may be ten metres off. Only this row and a handful of others were held against the pictures from the air. For what a pole looks like: two photos of alleys on Wikimedia Commons (one of August 2006, one in Hyde Park).

## Nothing in the way

`tests/tools/poles.mjs` goes over the whole finished game and finds every pole in a wall, a fence, a trunk or a step, under something, in front of a narrow passage, or in a place somebody has cleared. `pipeline/build_alleys.py` then looks for another spot. It began with 368, then 334 more in front of passages; the last run found none. The tool has to run again when somebody builds in an alley. It does not look at trains: the first state had poles and wires in the way of the L, north of the border and where wires to houses crossed the tracks, and `trains-clear` found it. Now every mapped track and the six routes of the trains count, and the suite `alleys` checks it.

## Cost

Ten streets of `streets10.txt`, against the common branch just before the alleys went in: on average 1277 instead of 1264 thousand triangles (+1.0 %), the most +1.8 % (Bucktown). On a phone (`--near 320`) 789 instead of 785 thousand (+0.5 %). Draw calls are the same on average; in Wicker Park they differ by up to 7 between two runs of the same state, here +4. The brief wanted nothing more on a phone; half a percent is left. `alleys.bin` is 41 KB.

Wires are part of the street furniture and need no draw call of their own. The index of the furniture has parts that are only drawn close by: from afar wires have fewer bends, and letters on stop signs, parked bicycles, hydrants, bench legs and the feet of lamps are left out (from 190 m, on a phone from 45 m). That pays for most of the poles.

## Weak

- Houses drawn by hand get no wire, because the rule does not know where their walls end. In rows of them the poles look a little bare.
- Trees stand right in the wires. In the city they are cut back round them.
- Signs, hoops and chairs at garages follow dice, not records.
- Looked at in a browser that draws in software, not on a phone. How thin wires behave on a small screen is not known.
- The postcards of 1909 were not looked at. Poles stay there, which fits the time, but their transformers do not.

## Tests

On the last state: tsc, data (17), alleys (13, new), near, trains-clear, and shaders (74 compile) and walk one state earlier. On the state before the last merge and before the parts for afar and close by were split further: yards, traffic, fronts, near, free; earlier still curbs, route, plane, over-land. `street` has one red check, wheels 3 m over the ground at 1160,-2055; it is red at the same place on the common branch without the alleys. Not run: finder, and the browser suites but shaders.

The first hand-in had a fault that "animals" found: poles on odd eighths of a metre counted as cleared away, and up to two in five spans were not drawn. It is mended, and the suite now looks for every wire.
