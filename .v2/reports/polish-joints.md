# What hangs on a house and meets something it should not

Branch `claude/v2-polish-joints`. Files: `houseTrim.ts` (front part), `alleys.ts`, single lines in `facades.ts` (bays, the flag), `depaul.ts`, `pipeline/build_alleys.py`, new `tests/tools/joints.mjs` with `tests/sim/joints.mjs`. Picture `polish-joints.jpg`: rows 1, 3, 5 before, 2, 4, 6 after.

## The finder

`node tests/tools/joints.mjs` goes over the finished game tile by tile, hand-made places included, covers everything that sticks out of a house with points a hand apart and notes which of them lie in a wall, a trunk, a car, on pavement, or in one cell of 15 cm with street furniture, a wire, the house next door, a bay of their own or something made by hand; and what stands in the way out of a door. Whole map 4 minutes on four cores, a sixth of it (`--every 6`) one minute, `--near x,z,r` one place, `--list "bay > trunk"` the worst ones. Gardens, fences and the backs of houses are left out: they have owners and finders of their own.

## Count on the whole map

After is commit 21dde6f6, with `types-new`, `types-old`, `backs`, `fences` and `trees` merged; what others mended is in it.

| | Before | After |
|---|---|---|
| All pairs | 3,512 | 1,314 |
| of these with a trunk | 1,664 | 468 |
| without trunks | 1,848 | 846 |
| Wires through a house | 611 | 72 |
| Front walks that run into a house | 119 | 2 |
| Walks to a door with a trunk in them; trunks before a door | 431; 144 | 77; 0 |
| Flags in the roof, canopy, bay or porch beside them, or in the face of walkers | 264 | 19 |
| Bays on the sidewalk or in an alley, or in the house next door | 77 | 7 |
| Steps and thresholds in a house | 24 | 1 |
| Doors and walks behind stairs made by hand | 55 | 32 |

Most of the rest are porches that touch a bay or the porch next door, cornices that touch, and quays and other places made by hand with a trunk in them (163).
A sixth of the map with `walks` merged as well: 612 before, 226 now.

## What changed

- Wires: the pipeline does not join two poles if the cables or the end of the arm would go through a house (260 of 6,095 spans are gone; 224 had run more than 0.4 m deep through one; `alleys.bin` is new, no pole moved). The wire to a house looks at the highest part of the houses in its way, not the lowest, and stays in the block whose houses it knows.
- The walk to the door ends where another house begins: rear houses had one through the house in front.
- Porches on piers, stacked porches, roofs, awnings and slabs over doors end before a bay and before the corner of the house, on each side for itself. A porch along the whole front keeps its width, around the bays.
- A flag hangs beside the roof over the door, on the side that is free, or not at all; over a sidewalk 2.4 m up.
- A bay is lifted to the second floor when any of the bays of that front would stand on pavement, not only the first; none goes into the house next door.
- 13 houses on Kenmore and Belden near DePaul had the stairs of the rules inside the stairs made by hand, and a second walk beside them.
- `over` in `houseTrim.ts` collects what hangs out of the fronts and the whole walks to the doors, and `trunks.ts` keeps trees off it. In the sample 396 pairs became 208, those with trunks 259 became about 70, walks with a trunk in them 79 became 13, doors none. No tree is lost (11,267 in a sixteenth of the map); five of those stand worse than before, three of them at a house.

Ten streets: 1,294 k triangles, no view more than 1 k away from before, one draw call more in one view.

- A porch roof ends under the windows of the next floor. The balconies of houses whose page says nothing about them have a glass door now, those of brick blocks without one are gone. Three four-plus-ones with a page have their open floor.
- The room for front stairs is measured before the front as it is drawn. Houses without a number of floors on record were measured without their bay, and two flights along the wall ran into a round one.
- The free space for back porches is asked for every 35 cm instead of 70: 13 pieces fewer, and `houses` finds no steps or porch on pavement or a house any more (six before).
- 160 views from the opposite sidewalk, picked at random over all parts, looked at by a helper: twelve remarks, five of them about steps, porches and an awning (710,199; 44,-898; 446,-16; -311,0; -1684,2268), all small or unsure. The first four were looked at again and left as they are; the last one, a porch roof that seems to touch the house next door, was not.

## Weak

- 72 wires still go through a house: their house lies in the next tile, which the worker does not know.
- Where stairs by hand do not reach the sidewalk (Belden) there is a strip of lawn between them and the gate now.
- Which bays stand on pavement rests on the map of half a metre; a page that has seen a bay from the ground can be overruled by it.
- The lamps, racks, mailboxes and signs before 27 doors and in 32 walks and steps were moved by `walks`; in the sample nine are left at doors or steps, four of them on one street without sidewalks (-2024,-1563).

