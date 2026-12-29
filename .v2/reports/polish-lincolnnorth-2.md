# Lincoln Park north of Fullerton, the second part of the polish round

Picture: [before and after](polish-lincolnnorth-2.jpg), twelve places, before on the left.

| Place | What was wrong | What was done |
|---|---|---|
| 311 larger houses without a page (`plain.py`) | grids of windows, one front beside the next in the same dress, dark roofs | 272 pages in `book/lincolnnorth-sides.ts`; the other 39 are drawn whole by hand already, `plain.py` does not see that |
| 54 smaller houses, most of them on corners, seen from two streets | a long side without windows, a box | pages with `round`: windows, courses and cornice on both streets |
| 37 of the largest | no door, no balconies | doors, bays, balconies, rows of houses in `hoods/lincolnnorth-sides.ts`, one line a front |
| 2731 to 2737 and 2724 N Janssen, Altgeld at Janssen, 1641 W Diversey | drawn as blocks of flats with a flat roof | rows of small houses with a gable each, as the picture from the air shows them |
| 2333 N Cambridge | a low wall, the old house of the survey | the four floors of the permit of 2025 |
| Houses of "four plus one" on Deming, Wrightwood, Hampden, Saint James, Pine Grove, Fullerton | two red ones side by side, dark roofs | pages that keep the open floor with the cars |
| Shops on Clark, Diversey, Ashland, Southport, Halsted, Wrightwood | made-up names, the same hairdresser and restaurant again and again | 46 names from the licences of December 2026, each over the window that the rule draws (`hoods/today.ts`, `build/boards.ts`) |
| 2548 to 2558 N Clark, 2756 N Southport, 711 W Wrightwood, 2655 N Southport | flats where the licences have shops | shops |
| Roofs | dark | 293 in the colour of the picture from the air of 2025 |
| Bays of the kit in `lincolnnorth-flats.ts` | one dark plate for a window | with `frame`: windows side by side with wall between them. Fronts of the first part have no `frame` and are as they were |

Every street was photographed from both sidewalks (1,014 views); helpers looked at all of them.

## Sources

The street camera shows four of these houses, on Halsted, and those were drawn by hand before. **For all others there is no open photograph.** Place, outline and height are from the survey, the year from the county, new buildings from the permits, shops from the licences, roofs, terraces and courts from the air. Brick, windows, bays, porches, balconies and doors are guessed after year, size and use. The head of the page file says so.

## Checks

On the merged branch: `book` 8/8, `fronts` 9/9, `papers` 33/33, `data` 17/17, `stoops` 5/5 before the merge. `visit` 12/12, `free` 12/12.

Triangles on six streets of this part: 1,267 k before, 1,268 k after, draw calls at most two more.

## Weak

- `houses` 3/4: `hung.ts` lacks spots of hand-made things, one of them from here (619.5,-524.9); its next making adds them. The other three checks pass.
- Made-up names are still there between the real ones where no licence is on record, and still repeat (a restaurant, a hairdresser).
- The names on Clark follow the order of the house numbers; which window is whose is not known.
- Houses that the survey has in two heights have a cornice in two pieces (2467 N Clybourn, 2420 N Geneva).
- 2726 N Ashland is the narrow end of a longer block and looks like a tower.
- The garage of 28 m2 before the shops at Wolcott Avenue and Diversey (-2092, -1353) stands in their way. It is on the map; whether it is still there was not found out.
- Pairs of new houses that were built as one still look alike on purpose; three pairs were told apart. Two green houses at 1245 and 1249 W Lill are the same.
- By rule still: about 800 houses under 250 m2.

## For LOG.md

- Guessed: the fronts of 326 houses in Lincoln Park north of Fullerton.
