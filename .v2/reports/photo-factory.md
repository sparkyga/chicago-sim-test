# Houses after street photos

**What there is now.** A chain of tools in `.v2/photos/` that finds the best street picture of every house, makes it straight, puts twelve on a sheet, has them read by helpers and turns the lines into pages. The guide is `.v2/briefs/photos.md`. Three parts are done with it:

| part | houses without a page after a photo | with a picture | pages after photos | guessed pages gone | left alone |
|---|---|---|---|---|---|
| lakeviewwest | 2,015 | 1,036 | 850 | 145 | 31 |
| northcenter | 2,605 | 1,361 | 1,186 | 153 | 18 |
| southport | 1,737 | 1,123 | 970 | 153 | 30 |

The named streets Hoyne, Damen, Leavitt, Oakley, Claremont, Barry, Wellington, Nelson, George, Belmont and Roscoe lie in these three. What is missing has no picture that shows it: no ride went through, or trees and trucks stand before it.

**How right it is.** 60 houses and then 36 more were read at full size before a helper saw them. The table is in the guide: floors, door and roof are right in more than nine of ten, colour in nine of ten, bays in eight to nine. The edge of the roof (72 of 100) and the porch (77) are the weakest. Then 40 houses of Lake View West, 36 of North Center and 24 of Southport were held against their photos in the game, each seen from the spot of the photo.

**New words for pages**, made because the pairs showed that they were missing: `gable`, `hip`, `attic`, `over`, `oriel`, `wing`, `doors`, `foot`. They stand in `src/world/book/index.ts` with what they mean.

**Decided here.**
- Opus with low effort reads the sheets. Sonnet was wrong too often about doors and colours, haiku about nearly every door.
- A page that somebody wrote after looking at a photo stays, even where the new picture says something else.
- Where picture and survey cannot both be right (floors against height, a church, a tower, a house still being built), nothing is changed. `doubt.txt` lists them.
- The reds of the palette are quieter than on older pages: in photos the red of brick is about 1.25 times its green, in the game it was 1.66.

**Still open.**
- A door set back in the wall (one house in five), the colour of the door, a bay that ends below the top floor, and a front of two materials cannot be said yet.
- `pipeline/build_houses.py` has to run once after all parts are merged.
