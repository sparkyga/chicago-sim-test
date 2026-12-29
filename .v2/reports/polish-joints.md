# What hangs on a house and meets something it should not

Branch `claude/v2-polish-joints`. Files: `houseTrim.ts` (front part), `alleys.ts`, single lines in `facades.ts` (bays, the flag), `depaul.ts`, `pipeline/build_alleys.py`, new `tests/tools/joints.mjs` with `tests/sim/joints.mjs`. Picture `polish-joints.jpg`: rows 1, 3, 5 before, 2, 4, 6 after.

## The finder

`node tests/tools/joints.mjs` goes over the finished game tile by tile, hand-made places included, covers everything that sticks out of a house with points a hand apart and notes which of them lie in a wall, a trunk, a car, on pavement, or in one cell of 15 cm with street furniture, a wire, the house next door, a bay of their own or something made by hand; and what stands in the way out of a door. Whole map 4 minutes on four cores, a sixth of it (`--every 6`) one minute, `--near x,z,r` one place, `--list "bay > trunk"` the worst ones. Gardens, fences and the backs of houses are left out: they have owners and finders of their own.

## Count on the whole map

After is the state before a porch along the whole front got its width back and bays were judged a little more mildly; the sample below has both.

| | Before | After |
|---|---|---|
| All pairs | 3,512 | 2,212 |
| of these with a trunk | 1,664 | 1,521 |
| without trunks | 1,848 | 691 |
| Wires through a house | 611 | 74 |
| Front walks that run into a house | 119 | 2 |
| Flags in the roof, canopy, bay or porch beside them, or in the face of walkers | 264 | 17 |
| Bays on the sidewalk or in an alley, or in the house next door | 77 | 3 |
| Steps and thresholds in a house | 24 | 1 |
| Doors and walks behind stairs made by hand | 55 | 28 |

After the merge with the houses since 1945 only the sample was counted again: 396 against 612 in a sixth of the map, 380 before that merge.

## What changed

- Wires: the pipeline does not join two poles if the cables or the end of the arm would go through a house (260 of 6,095 spans are gone; 224 had run more than 0.4 m deep through one; `alleys.bin` is new, no pole moved). The wire to a house looks at the highest part of the houses in its way, not the lowest, and stays in the block whose houses it knows.
- The walk to the door ends where another house begins: rear houses had one through the house in front.
- Porches on piers, stacked porches, roofs, awnings and slabs over doors end before a bay and before the corner of the house, on each side for itself. A porch along the whole front keeps its width, around the bays.
- A flag hangs beside the roof over the door, on the side that is free, or not at all; over a sidewalk 2.4 m up.
- A bay is lifted to the second floor when any of the bays of that front would stand on pavement, not only the first; none goes into the house next door.
- 13 houses on Kenmore and Belden near DePaul had the stairs of the rules inside the stairs made by hand, and a second walk beside them.
- `over` in `houseTrim.ts`: what hangs out of the fronts and the walks to the doors, for whoever plants trees. With the branch `trees` and ten lines in `trunks.ts` the pairs with trunks in the sample fall from 254 to 108, doors from 27 to 0. The patch is at the end of this page.

Ten streets: 1,294 k triangles, no view more than 1 k away from before, one draw call more in one view.

## Weak

- 74 wires still go through a house: their house lies in the next tile, which the worker does not know.
- Where stairs by hand do not reach the sidewalk (Belden) there is a strip of lawn between them and the gate now.
- Which bays stand on pavement rests on the map of half a metre; a page that has seen a bay from the ground can be overruled by it.
- Lamps, racks, mailboxes and stop signs before 27 doors and in 32 walks and steps belong to `walks`.

## The patch for `trunks.ts`

```diff
--- a/src/world/build/trunks.ts
+++ b/src/world/build/trunks.ts
+  private over: number[];
+    this.over = (a as unknown as { over?: number[] }).over ?? [];
+    for (let k = 0, O = this.over; k < O.length; k += 7) { const dx = x - O[k], dz = z - O[k + 1]; if (Math.abs(dx) + Math.abs(dz) > 14) continue; const c = Math.cos(O[k + 2]), s = Math.sin(O[k + 2]), u = dx * c - dz * s, w = dx * s + dz * c; if (u > O[k + 3] - r && u < O[k + 4] + r && w > O[k + 5] - r && w < O[k + 6] + r) return true; } // bays, roofs over doors, canopies, balconies
```
