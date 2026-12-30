# Ballpark, Grace, Halsted, Irving Park, Sheridan, Milwaukee, Division: fronts after four unused drives

Pictures: drive 6191465 (October 7, 2022), 563569 (September 2017), 3194 (April 2016) of KartaView. 293 buildings of these streets are in a picture; 304 fronts with the second street of corner houses. Not 430: the rest is behind trees, vans or other houses.
Files: `src/landmarks/hoods/wrigleyville-photos.ts`, `halsted-photos.ts`, `milwaukee-photos.ts`, `grace-photos.ts`; `src/world/book/ballpark-photos.ts`, `milwaukee-photos.ts`; pages changed where they stood; `taverns.ts`, `exteriors/wrigleyville.ts`, `halsted.ts`, `altavista.ts`, `wrigleyville-clark37.ts`, `-clark38.ts`, `-irving.ts`, `westtown-schools.ts`. Picture: `finish-photo-wrigley.jpg`, before and after in turn.

## What was done

| | how many |
|---|---|
| Fronts held against a photo | 304 |
| Pages that say what the photo shows | 121 |
| of these drawn from their outline by hand | 53 |
| Fits already, left as it was | about 70 (nearly all of Clark between Waveland and Grace) |
| Not to be seen in any picture of these drives, left as it was | about 45 |

Worst mistakes that are gone: Graceland's gate houses were red boxes with flat roofs, they are brown under red tiles. 950 W Addison beside the station was a block of four floors, it is a gabled brownstone. 907 and 909 W Addison were each other's page, 911 had none. 3836 N Clark was a tower of brick, it is a drive with a low garage. Rizzo's was red with bays, it is painted cream. 3839 N Clark had balconies on the street. Town Hall Apartments was blue glass, it is a chessboard of panels. 3712 N Halsted, the bicycle shop, hung 25 m too far south on a house of two floors.

## Tools for whoever goes on

- `.v2/bin/rows.py` and `flat.py`: every front that a drive with an ordinary camera saw, laid flat and to scale, over the game from the same place, with the ends of the house and its neighbors marked. See the head of `rows.py`.
- **Drive 6191465 runs 7 to 8 m ahead of its pictures** (counted off at 3827 N Clark by its number, at the alley beside 915 W Addison, at the corner of Grace) and one compass in five points backward. `flat.py` corrects both. A page written from this drive without that can be a house off.
- **Drive 3194: the compass is turned round** nearly everywhere; the house named over a picture stands behind the camera.
- Suites that run side by side need a `SIM_OUT` each. With one folder they empty it for each other and hang without a word.
- `Block` (`lakeviewwest-flats.ts`) knows two more things: `clad`, a ground floor of another material, and `bit`, what stands in the sides of a bay.

## Open

| x,z | what |
|---|---|
| -112.5,-3011.8 | 847 W Addison: the iron lattice over the door is not drawn |
| -832.6,-3552.7; -819.1,-3527.3 | 3833 and 3823 N Clark: the gable over the bay stands only as a dormer in a mansard |
| -655.3,-3426.5 | 1123 W Grace: fans of glass over the top doors |
| -527.5,-3431.6; -535.3,-3430.3 | 1049 and 1051 W Grace: pointed roof of the turret, white porch |
| -2073.8,-3837.4 | Irving Park station: the steel stair on its north side (2017) |
| 1.7,-3852.5 | 4000 N Clarendon: stone front with a round bay to Clarendon; the game has the brick of the long side on both |
| -109,-3490 | a red brown house of four floors between 844 W Grace and the tower: the map has it in the outline of the tower |
| -2341,-3790 | 2422 or 2424 W Irving Park: one photo, two houses it could be |

## Weak

- The light in the pictures of 2022 is the low sun of the evening: colors are a judgement, taken darker and greyer than they look.
- Milwaukee and Division rest on pictures ten years old. Walls and windows last, paint and signs may not; signs there follow licences or the rules.
- The second floor of a corner house toward the street that was not driven is a guess that goes with the front that was seen.
- Looked at in winter at noon; at dusk and in snow only four places. Not looked at: summer, a phone.
- Kincade's: the photo of 2022 shows another bar behind that front, the licence in force says Kincade's. The name stays, the house over it follows the photo.

## Checks

After the last merge: `near` 8/8, `book` 10/10, `ballpark` 18/18, `fronts` 9/9. Before it: `papers` 33/33, `walk` 9/9, `free` 12/12, `visit` 12/12, `stoops` 5/5, `yards` 7/7, `green` 14/14. `houses` 3/4: the new buildings by hand that `hung.ts` does not know yet; it was started before the last twenty were drawn.
Five views on Clark, Addison, Milwaukee and Halsted with `cost.mjs --near 320`: 684 k triangles on average before and after, two to five calls more a view (measured before the twenty corner houses of `grace-photos.ts`).
To be made again: `hung.ts`, `houses.bin`, `fences.bin`; `ways.bin` near (-877,-3547), where a drive is open now, (-1017,-3862), (-326,-3043) and (10,-3280).
