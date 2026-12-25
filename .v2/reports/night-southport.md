# Southport Corridor and Roscoe Village, second night

615 houses are drawn whole on their lots: walls, roof, bays, porches on one to three floors, stairs on the side where they are, garden, fence with its gate. Each line in `southport-lots.ts` has outline, heights and the way to the sidewalk from the survey, the rest from the photo of its address. The same houses have pages (`southport-blocks.ts`, 648) for the view from afar.

Pictures: `night-southport-2.jpg` (second hand-in), `night-southport-3.jpg` (last one).

| Street | Whole houses | Pages |
|---|---|---|
| Southport Avenue, 3221 to 3345 | 29 | 36 |
| Southport Avenue, 3542, 3647, 3714 | 3, fronts guessed | 3 |
| Roscoe Street, 1300 to 1955 | 103 | 119 |
| Henderson Street, 1700 to 1959 | 82 | 84 |
| School Street, 1300 to 1549 and 1700 to 1956 | 144 | 150 |
| Seeley Avenue, 3300 to 3459 | 50 | 51 |
| Hoyne Avenue, 3300 to 3459 | 55 | 55 |
| Hamilton Avenue, 3300 to 3459 | 52 | 52 |
| Leavitt Street, 3300 to 3459 | 48 | 48 |
| Greenview Avenue, 3400 to 3459 | 20 | 20 |
| Janssen Avenue, 3400 to 3599 | 32 | 33 |
| Church at Damen and Newport | drawn whole | 1 |
| Academy on Newport, post office, bank, tires, chicken, late bar on Western, shops at 1254 W Addison | | 7 |

## Is it still so?

| Place | Now | Source |
|---|---|---|
| Bowling alley at 3325 N Southport | closed 2020, three restaurants since 2023: the signs say so | news of 2020 to 2023 |
| 3647 to 3649 N Southport | a building of four floors instead of a low restaurant and a house | permits of 2018, survey of 2022, photo from the air of 2025 |
| 3714 N Southport | four floors instead of a brick house, its red canopy is gone | permits of 2020 and 2021, survey of 2022 |
| 3542 N Southport | four floors, was drawn with two | permit of 2020, survey of 2022 |
| Grocery and cafe on Southport near Addison | closes at the end of 2026, left as it is | news of October 2026 |
| Coffee stand at 3612 N Southport | sources do not agree, left as it is | map listing without a date, a review of February 2026 |
| Beat Kitchen, the taverns on Roscoe Street, Liberty Lounge | nothing found that says they closed; not confirmed | two searches |

## Source of the houses

The house photos of the county assessor, fetched until 08:34 UTC of this night. They are closed to us since 08:38 and are not used any more; all stored copies are deleted. Houses and pages of Melrose Street and Newport Avenue that rested on photos fetched after that are taken out again, the older pages of these two streets are back.

## Weak

- The county's photos are mostly of May and June 2008. Where a page from a newer photo existed, its colors stay. Houses that the survey calls newer were left to the rules. Houses painted or rebuilt since without a permit are as they were in 2008.
- About ten houses keep their old page, because photo and page describe different buildings.
- All house rows were looked at on sheets from across the street, not each house up close. Most of these sheets were taken with the trees off, which also hides the fences and gardens of the rules; that doubled fences in front gardens was found late and is mended for all rows.
- Porch depth, number of steps, bushes and part of the door colors are chosen, not measured. Turrets, round towers and carved gables are left out.
- Not reached: Melrose, Newport, Ashland, Paulina, Hermitage, Marshfield, Bosworth, everything north of Cornelia, Oakley, Claremont, Bell, Belmont, Addison, and the blocks of Roscoe Street west of Damen, which belong to northwest.

## Tests

On commit 42757a7c: `book` 4/4, `yards` 7/7, `fronts` 9/9, `walk` 9/9, `stoops` 5/5, `visit` 12/12. `houses` 3/4 and `free` (seed 5) 11/12, both for places outside this part: the edge of the map at (349, -3863), and a yard at (611, -1881). A player walks from the sidewalk to all 613 doors. Sweep of the whole map with `gaps` on the state of 09:14 UTC, before Melrose and Newport were taken out: no closed place beside these houses, one at Roscoe and Hoyne (-2542, -2549).

## Lines for LOG.md

- Whole houses between Southport and Leavitt: material, color, bay, porch, stairs and side of the door after the county's photo of each address, mostly of 2008. Porch depth, steps, bushes and some door colors are guessed.
- 3542, 3647 and 3714 N Southport: outline and height are measured or in the permits, how the fronts look is guessed.
- The restaurants in the old bowling alley: last source of 2023.
- The church at Damen and Newport: photo of 2008; the back and the side to the south are guessed.
