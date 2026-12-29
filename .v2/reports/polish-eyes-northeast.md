# Eyes, northeast: what hangs on houses, walls, windows and shop fronts

Branch `claude/v2-polish-eyes-ne`. Parts lakevieweast, wrigleyville, broadway, lincolnnorth; the rules on the whole map. Picture `polish-eyes-northeast.jpg`, six places in winter, before above after.

## Counts on the whole map

Before is d9de10c0. The two finders ran on this branch before the common branch of 09:07 was merged into it.

| | Before | After | Counted by |
|---|---|---|---|
| Pieces of railing without a rail on top | 6,600 on 362 houses | 0 | `tests/tools/rails.mjs`, new, two minutes |
| Railings without a floor, houses by rule and with a page | 0 | 0 | the same |
| Posts of a canopy in the middle of the sidewalk | 23 | 1 (799.7,-2346.1) | the same |
| Shop awnings in the house next door | 23 | 2 | `joints.mjs` |
| Shop awnings low over the sidewalk | 20 | 4 | `joints.mjs` |
| All pairs of things that meet | 1,307 | 1,258 | `joints.mjs` |

## What changed

- **Railings in the air.** They had their floor. Balconies that stand out (`late.ts`) had no rail on their two sides, only bars, which look like loose spikes from below. The two large houses on Diversey, made by hand, had none at all. All have one now.
- **Single balconies over the shops of a tower.** The balconies that stand out were drawn on the lowest block only. Where that is a low base, they hung alone over the shops, before the open ones in the wall (2800 N Orchard). Such a base now has open ones like the floors above it: 13 buildings (`based` in `late.ts`). `rails.mjs` still lists 72 buildings with rails on one or two floors of a lower block. One was looked at, a back porch that is right; the others were not.
- **Canopies** go on over the sidewalk to the strip at the curb, up to 9.5 m, or end before the sidewalk.
- **Awnings** end where the house next door begins, or are left out with the signs. Where the street rises along the front their lower edge is higher, and the sign over them stays free.
- **The block at Addison and Clark** ended above the ground where Clark falls to the east, and the sky showed under it. Its walls go down 2 m further. The same colour was looked for by a program on all 1,560 views below: nowhere else, except from inside of houses.

## What was looked at

- 1,560 views along the sidewalks of the four parts, every third, in summer: six helpers, one for 10 to 16 of the 78 sheets. 47 places were looked at again at 800 by 500. About half were no fault, among them all pictures that were white or black: there the camera stood inside a house or close to a wall.
- 60 large new houses, twenty each at sunset, in snow, at night, and twenty places from the air: one helper, 24 remarks. I looked at the sunset sheet myself, not at the others. Nothing was mended from it.
- `narrow.mjs` over the four parts: 148 points at 64 places, 11 of them seen. Those are walls as surveyed, with paving around them, or steps made by hand. Three made by hand were changed after that, and measured again: the glass box of the clinic at 3245 N Halsted is 0.56 m deep instead of 1.4 (0.3 m free before, now over 1 m); the round glass corner at 2633 N Halsted stands a metre further back (0.3 m, now 1.2 m); 610 W Surf has its door on the level of the walk, without the steps and the two columns that stood on it. No photo was looked at for these three.
- Not run here: `fences.mjs`, `trunks.mjs`, `walks.mjs`, `flicker.cjs`.

What belongs to others went to eyes-nw, eyes-sw and eyes-se in one message each. What is left here stands in `polish-faults.md`.

## Checked, with the common branch of 09:07 merged

`near` 8/8, `fronts` 9/9, `book` 8/8, `stoops` 5/5, `visit` 12/12. `free` 12/12 with one seed (68192) and 11/12 with another (303763): one gap between two roofs on Hamilton (-2677.25,-2705.85), the same on the common branch without this one. `green` 14/14, `data` 17/17. `houses` and `aprons` not run, as told. Ten streets: 1,308 k triangles on average, the same as the common branch; one view 5 k and four draw calls more. Not looked at in a browser on a phone.

No tiles and no `.bin` have to be made again.
