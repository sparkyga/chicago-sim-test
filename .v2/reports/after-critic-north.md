# North of Fullerton Avenue, seen by somebody who built nothing of it

Branch `claude/v2-after-critic-north`. Picture: `after-critic-north.jpg`, before and after.

About 130 views in third person on December 25: noon, a quarter past five, night, snow by day and in the evening, and a summer noon; four on an emulated phone, upright and on its side. Main streets, the new courts, all kinds of shop fronts, alleys, and Racine, Wellington, Barry, Seminary and Wayne.

## Found, by how often one sees it, and mended

| | What was wrong | Now |
|---|---|---|
| 1 | 1,872 walls of shops on the whole map stood behind a strip of lawn, because the map knows only the sidewalk itself. North of Fullerton that were 398 of 2,565 shops on a main front, on Western and Ashland Avenue every third to fourth. Some had an iron fence and a flower bed before their door | The sidewalk goes on up to the window: ground, light of the window, snow, fences and gardens all follow (`src/world/build/apron.ts`). 288 strips reach into the next block of the map, they stand in `aprons.ts` |
| 2 | Guests in restaurants and bars were black pins | People at tables in profile, with clothes, skin and hair of their own. Not on phones, where the tables stay empty as before |
| 3 | Of 601 large blocks of flats, 213 had a second long side on a street without any entrance | Those without a page that says otherwise, built before 1946, have entrances there too |
| 4 | About one of ten open gates in the alleys hung on nothing (65 of 655 in three parts), and short fences had two or three gates | A gate needs a fence or a wall. A fence of less than about six metres that would need two gates is left out |
| 5 | The third-person view went behind fences of boards: one saw boards and nobody | It stays on the player's side of a high fence one cannot look through |
| 6 | A tree trunk stood between the view from behind and the player: in 28 of 1,200 views from sidewalks it hid them | 0 of 1,200. After a quarter of a second the view comes smoothly to this side of the tree, or leans past it when it stands right behind the back. It stays quiet while one only walks past (`lens`, new) |
| 7 | The door to the flats beside a shop was a bright blank pane at night | Behind the pane the stairs go up |

## Weak

- Whoever stands with their back close to a wall is not seen in third person at all: the view is pulled in so far that the figure fades out. That was so before.
- A lean of the view was looked at in pictures and measured in numbers, not played with a mouse or a stick.
- From far away, where the ground comes from the baked tiles, the strips before shops are still lawn.
- Where the grass lies between curb and sidewalk before a shop, it stays grass. That is so in about one of thirty shops.
- Brick three-flats on corners keep a long side without a door. On most of them that is right.

## Checks

On 82be7ecb, merged with the common branch: `tsc` clean, `lens` 5/5 and `aprons` 4/4 (both new), `stoops` 5/5, `yards` 7/7, `fronts` 9/9, `softball` 23/23, `derby` 17/17, in the browser `walk` 7/7 and `phone` 59/59.
On 774ea5e0, before the last change of the view: `houses` 4/4. Earlier still, before the last change to the gates: `free` 12/12, `visit` 12/12, the headless `walk` 9/9, `book` 8/8. These were not repeated.

Ten streets, measured before the last change of the view, which draws nothing: at most 3,000 triangles more in a view (0.2 %), no draw call more. The paving of a block takes about 6 ms, at most 52.

When houses, shops or their pages change, `APRONS=1 node tests/sim/run.mjs aprons` writes the strips again; the suite says when the list is out of date.
