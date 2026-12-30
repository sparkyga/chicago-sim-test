# Houses after street photos

**What there is now.** A chain of tools in `.v2/photos/` that finds the best street picture of every house, makes it straight, puts twelve on a sheet, has them read by helpers and turns the lines into pages. The guide is `.v2/briefs/photos.md`. Eighteen parts have pages from it, 5,642 in all. The lines of the helpers are kept as text in `.v2/photos/lines`, so `.v2/photos/all.sh` builds every page again in three minutes, without a picture, when the book learns a word or a rule changes.

| part | houses with a line | pages | drawn by hand, stay | left alone |
|---|---|---|---|---|
| broadway | 50 | 25 | 21 | 4 |
| bucktown | 55 | 36 | 11 | 8 |
| depaul | 163 | 136 | 5 | 22 |
| goldcoast | 11 | 6 | 1 | 4 |
| gooseisland | 38 | 32 | 4 | 2 |
| lakevieweast | 1154 | 1047 | 53 | 54 |
| lakeviewwest | 925 | 878 | 19 | 28 |
| lincolneast | 102 | 78 | 9 | 15 |
| lincolnnorth | 214 | 162 | 41 | 11 |
| lincolnwest | 152 | 138 | 7 | 7 |
| nearnorth | 26 | 9 | 9 | 8 |
| northcenter | 1242 | 1087 | 143 | 12 |
| oldtown | 269 | 216 | 18 | 35 |
| southport | 1015 | 897 | 93 | 25 |
| ukrainian | 233 | 202 | 1 | 30 |
| westtown | 87 | 56 | 2 | 29 |
| wickerpark | 406 | 318 | 11 | 77 |
| wrigleyville | 346 | 319 | 1 | 26 |
| all | 6,488 | 5,642 | 449 | 397 |

A house is left alone where picture and survey cannot both be right: floors against height, a church, a school, a tower, a house still being built in the picture. `doubt.txt` lists them.

**Did it help?** The photo, the game before this round (c04e2c71) and the game now (65db58e4), the last two in an order drawn by lot, forty fixed places a part, one fresh helper each who was asked which of the two follows the photo more closely:

| part | now closer | before closer | no difference |
|---|---|---|---|
| northcenter | 40 | 0 | 0 |
| oldtown | 37 | 2 | 1 |
| depaul | 28 | 3 | 7 |

The same forty of North Center once more, the state of 04:42 (287fd6ae) against 05:50 (0f0ec33b), so the reading is the same and only the drawing and the rules differ: 27 closer now, 8 before, 5 no difference.

What this does not say:
- The places are drawn from houses that have a page after a photo. Houses that no picture shows are as they were.
- The pages were read from the same kind of picture that the judge saw, mostly from the same one. So it shows that the drawing follows its photo, not that every detail is true today.
- Closer is not right. When the forty houses of North Center were graded at 04:55, before the wider porches and the counted windows, 29 of them were still clearly different (2) or worse (3).
- Seven of the eight without a difference are the McCormick row on Fullerton, built by hand, the same in both states.

Grades from 0 to 3 turned out to be of little use: two helpers gave the same forty houses 0, 11, 20, 9 and 2, 17, 17, 4 within ten minutes. How to judge side by side is in `.v2/photos/judge.md`.

**How right the reading is.** 60 houses and then 36 more were read at full size before a helper saw them. The table is in the guide: floors, door and roof are right in more than nine of ten, colour in nine of ten, bays in eight to nine. The edge of the roof (72 of 100) and the porch (77) are the weakest.

**Decided here.**
- Opus with low effort reads the sheets. Sonnet was wrong too often about doors and colours, haiku about nearly every door.
- A page that somebody wrote after looking at a photo stays, even where the new picture says something else.
- The reds of the palette are quieter than on older pages. On 22 fronts called "brick red" the photos have 1.22 times as much red as green and the game now 1.38; before the change it was 1.57, measured on seven fronts of North Center. Not all the way: the pictures are flat and often in the shade.
- Mansards end at the height the survey measured, with as many dormers as the photo has.
- A door has the colour the helper named. Until 05:55 the shader knew five steps of red, green and blue, and red and wood came out the same, as did brown, black, dark blue and dark green. The seventeen named colours have numbers of their own now (`doorCode` in `look.ts`).

**Still open.**
- A gable over a part of the front, two gables side by side, and a front of brick with deep balconies over its whole width cannot be said yet. Such houses come out as a plain gable, a flat roof or a small stack.
- A house whose line says nothing of a porch or a door gets one by lot, and since porches are wide that shows: 3915 N Wolcott is a bare gable wall in the photo. Porches of houses built since about 1990 are drawn wider than they are.
- The wide window in the middle of a bay is a single one where the helper counted a pair and two sides as four: 1907 W Waveland.
- A picture can show the neighbour. The rides are up to 5 m off, and where trees hide the line of the roofs that is not found out. 2648 and 2627 N Seminary are such doubtful ones.
- `pipeline/build_houses.py` has to run once after all parts are merged.
