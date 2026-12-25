# Fences, second night

Branch `claude/v2-night-fences`. Pictures: `night-fences-before-after.jpg`, `night-fences-kinds.jpg`.

## What was done

- `pipeline/build_fences.py` writes `public/data/fences.bin` (23,500 pieces, 195 km, 287 KB). It reads the finished tiles, so it runs after the survey: **run it again when tiles have changed** (one minute). `--look out.png X Z R` draws a map, `--spots` prints places to look at.
- Of the map: 1,643 fences, walls, retaining walls and guard rails were read. Left out: about 18 km where a fence or wall built by hand stands already, and the walls along the expressways and at the water, which the game has.
- By rule: yards along alleys (48 km, one fence for each house), parking lots along sidewalks (14 km), railroads (14 km), building sites and lots where a house is gone (18 km, from the 340 lots of the survey), school yards (9 km), playgrounds, small parks, empty lots, building sites, industry, pools, gas stations, gardens, outdoor seating, churches, tennis courts.
- At the houses (`yards.ts`): a fence for 40 to 78 of 100 front gardens by neighborhood, whole rows alike. Gates beside the house, fences to the neighbors, fences on corner lots.
- Thirteen kinds, one material: iron with spears, plain iron, chain link with and without slats, boards, horizontal boards, brick with iron, pickets, guard rail, brick, stone, painted plywood, pipe rail.
- Gates stand open where ways cross, at every yard on an alley and every seventy metres in long iron. A flood from the streets looks for closed places: for the whole map in the pipeline (380 gates opened, none left closed), and in `raise` for every block together with the fences of the houses.
- `tests/tools/hands.mjs` finds where hand-built places have fences and railings (`pipeline/hands.json`, 90 seconds). **Run it, then `build_fences.py`, once the neighborhood builders are merged**, or some of theirs stand beside one by rule.
- `tests/tools/cost.mjs` left out trees, yards and small plants until now. It counts them.

## Routes

A full survey (`tests/tools/ways.mjs`, 13 minutes) was run here as a check. Its file is not committed: the conductor makes `ways.bin` at the end. The first one showed three faults that the old `ways.bin` hides, because it knows none of these fences: a parking lot fence on a walk, a fence on the path below the Damen Avenue Bridge, and a parking lot on Cleveland that routes cross to get round an alley. The rule for the first is mended. The other two fences are real, on the map, and left out by number (`LEAVE` in `build_fences.py`), since routes know squares of six metres only. With the survey brought up to date at these places `finder` passed 30 of 30. That was before the new tiles and the 340 lots: after `ways.bin` is made anew `finder` has to be run again.

At the edge of the map no fence stands within six metres of the line: the one of Graceland Cemetery kept people from the barricades on Irving Park.

After a change to fences `finder` says little until `ways.bin` is new.

## How the shares were found

32 photos of single houses, streets and alleys (Wicker Park, Ukrainian Village, Bucktown, Lincoln Park, Roscoe Village, North Center) and 12 street views on Webster. 18 front gardens in them have a fence: 14 black iron, one each chain link, pickets, a pipe rail and a light metal railing. That gives the kinds. It does not give the share of houses without a fence, because people photograph single houses and not whole blocks, and the 360-degree street camera has hardly any side streets. Those shares follow the brief (two of three in Lincoln Park, Wicker Park and Ukrainian Village) and are guessed for the rest.

## Numbers

- Ten streets of `.v2/streets10.txt`, both versions counted with the new `cost.mjs`: 1,254 k triangles before and 1,255 k after, phone 779 k and 779 k. Draw calls are the same in all ten, on the phone too.
- Last state, with the second step of the survey merged. Headless: `free` 12/12, `visit` 12/12, `finder` 30/30, `border` 15/15, `street` 10/10, `houses` 4/4. Browser: `walk` 7/7, `neighbors` 37/37, `phone` 59/59, `places` 5/5, `shaders` 3/3. Data 16/16. `fronts` 9/9 and `freed` 3/3 ran just before that merge, `over-gates`, `stoops` and `green` one step earlier.
- `traffic` is unsteady with and without the fences: of five runs each, the common branch passed three and this branch four ("nor stop dead", "do not touch"). Two of the failures here were at the same spot, -2312, -438.
- `houses` failed twice under load (hand-made things at the edge of the map) and passes when it runs with little beside it.
- The triangles above were counted before the survey was merged. After it: 1261 k triangles, phone 784 k, which includes the new houses.

## Weak

- Kinds and heights are guessed where the map has no tag, which is nearly everywhere.
- Fences are flat sheets. Seen exactly along their line they vanish, but for their posts.
- Retaining walls are a low stone edge of half a metre. The ground of the map is a slope there, not a step.
- Where a yard begins at the seam of two blocks a high fence may be missing, because a block does not know whether there is a way out on the other side.

## For LOG.md

- Fences, walls and gates: 195 km from the map and by rule, and more at the houses. The rule decides what stands where the map is silent, so a single fence may be of another kind than the real one. Kinds were counted on photographs of 18 front gardens, the share of gardens with a fence is an estimate.
