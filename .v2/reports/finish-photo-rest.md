# Houses left without a photo: ordinary pictures and second pictures

Branch `claude/v2-finish-photo-rest`. 157 houses have a new page after a photo. That is few beside the 4,000 on the list. The easy ones had been done; what is left has pictures that show little, or that do not say which house they show.

## What came of it

| part | second 360-degree pictures: read, told, kept | ordinary pictures: read, sure, kept | pages |
|---|---|---|---|
| lakeviewwest | 121, 37, 18 | 45, 17, 16 | 31 |
| northcenter | 60, 10, 8 | 84, 9, 9 | 16 |
| southport | 58, 14, 14 | 5, 2, 2 | 15 |
| lincolnnorth | 44, 14, 12 | 43, 6, 5 | 14 |
| broadway | 3, 1, 0 | 7, 0, 0 | 0 |
| wickerpark | 19, 5, 0 | 184, 21, 18 | 16 |
| ukrainian | 0, 0, 0 | 14, 2, 2 | 2 |
| westtown | 2, 0, 0 | 0, 0, 0 | 0 |
| lakevieweast | 89, 23, 22 | 18, 7, 6 | 26 |
| depaul | 4, 1, 1 | 15, 4, 3 | 4 |
| lincolneast | 12, 2, 2 | 5, 1, 1 | 3 |
| bucktown | 6, 1, 0 | 24, 7, 7 | 5 |
| lincolnwest | 14, 0, 0 | 0, 0, 0 | 0 |
| gooseisland | 3, 0, 0 | 3, 0, 0 | 0 |
| oldtown | 123, 15, 7 | 32, 7, 5 | 11 |
| goldcoast | 0, 0, 0 | 5, 3, 2 | 1 |
| nearnorth | 0, 0, 0 | 8, 4, 4 | 2 |
| wrigleyville | 20, 11, 11 | 0, 0, 0 | 11 |
| **all** | 578, 134, 95 | 492, 90, 80 | 157 |

"Told": the helper could read the house. "Sure": the helper was sure it is this house and no neighbor. "Kept": height and roof of the survey do not speak against it. A house in both columns or left alone by `book.py` is counted once or not at all under pages.

Not read: the drive of 2019-12-12 outside Wicker Park (West Town and Bucktown for the most part), pictures under the limits of `walls()`, and houses whose 360-degree picture failed and that have an ordinary one as well (tried in Southport, Lakeview west and North Center: 7 such houses were left after the limits, 2 of them could be kept). In Wicker Park it gave 18 houses of 184 for 400,000 tokens.

## Ordinary pictures

- **The turn** that Mapillary stores for them is off, up to 15 degrees. `turn.py` mends it: lintels, sills and corners must be level and upright, and the way of the street is known from the map. After that a wall is flat. Half a second a picture.
- **The place** is off by up to a lot. Two ways to mend it failed. The line of roofs (`register.py`) needs the whole horizon; with 70 degrees of it and trees in front, two halves of the same drive gave answers up to 9 m apart. Joining the pictures of a drive to one long row failed too: of about 50 pairs of pictures two could be linked, the rest showed mostly branches. That tool is gone.
- So **`strips.py`** puts the flat row over a drawing of the same row from the survey, seen from the same spot: heights, widths, gables, gaps, and the colours of neighbors that are known. The helper finds the house by that and writes how sure it is (`strip.md`).
- **The test** (`strips.py PART TEST=1`, `proof.py PART`): 51 houses of Lakeview west that had been read off 360-degree pictures. 13 came back with "sure 3", and all 13 were the right house; the wall was right in 12, the material in 12, the roof in 12, the bay in 9 of 11, the door in 5 of 5, the floors in 9 (in most of the other four they could not be counted). Of 6 with "sure 2" at least two were a neighbor. Only "sure 3" becomes a page. 13 is a small number: 100 % there means "seldom wrong", not "never".
- Most strips showed branches. `walls()` in `base.py` measures the share of level and upright edges. Of 276 strips the lowest quarter gave 4 houses, the highest 23. Strips under 0.09 are not made any more.

## Second pictures

`sheets.py PART REST=1`: houses without a page in any branch, up to five other 360-degree pictures of each, not the one that was read first. The one with the most wall and the least leaves is taken; cells that show hardly any wall are left out.

Of 134 houses that the helpers could read, 39 did not fit the survey, for the most part because the marks stood on a neighbor. `fits()` in `lines.py` throws these out. Before it was there, photo beside game showed two neighbors among nine houses. After it: 21 of 21 the right house. It also throws out some that were right (a top floor set back, a raised basement).

**Permits and years**: `rebuilt()` in `pick.py` finds the last permit for a new building at the address. A picture from before it, or from the ten months after it, is not used, nor one from before the year of the house.

## Photo beside game

I looked at 42 houses, small, six or twelve on a sheet: 21 second pictures (Lakeview East 12, Southport 6, Lincoln Park north 3) and 21 from ordinary ones, as a whole row (North Center 9, Bucktown 6, Lakeview East 6).

- All 42 stand where the photo has them, as far as the row shows it.
- 2313 W Lyndale showed that the older page of 2315 beside it was its neighbor's: it is a red gabled house with a porch across the front. Mended (`lines/bucktown-own.txt`).
- Two have a line but no page, because the floors could not be counted (1747 N Honore, 910-918 W Dakin). 2947 N Clark is drawn by hand in the game, the line does nothing.
- Four blank walls have a door in the game (three garages and the back of 2616 N Lakewood). 2914 N Seminary has one tall floor instead of two. The side of 2653 N Clark is ochre, in the photo brown like the front.

The sheets stay on this machine, since no photo goes into the repository. `pairs.py SET` and `rows.py SET` make them again.

## For others

- **Taller than the survey says.** Two pictures agree on more floors than the building has room for in the game: 3406-3408 N Ashland (4 floors, survey 4.6 m), 3939-3941 N Ashland (3, 6.0 m), 1446 W Barry (3, 7.0 m), 1651-1653 W North (3, 6.9 m), 2033 W North (3 at the west end, 6.9 m). No page can mend that; the height has to be changed. Not looked at any closer.
- `blank` as ground floor still gets a door and a window in the game (garages at the back of lots on Seminary). A rule for photo-factory.
- `book.py`: floors of houses with brick below and boards above came out under 2.6 m, and an upper floor named in the other order ("upper floor of white boards") stopped the run. Both mended.
- Two runs side by side need `HAND=2` each, so that Mapillary gets no more than four requests at once.

## Go on

```
.venv/bin/python .v2/photos/sheets.py PART REST=1            # second 360-degree pictures: the set PART-rest, helpers as in photos.md
.venv/bin/python .v2/photos/strips.py PART NOT=2019-12-12    # ordinary ones: the set PART-strip, about four houses on a sheet
.venv/bin/python .v2/photos/lines.py PART-strip --jobs       # messages for helpers; both kinds
.venv/bin/python .v2/photos/lines.py PART-rest --keep        # both sets into .v2/photos/lines/PART-rest.txt
KEPT=1 .venv/bin/python .v2/photos/book.py PART
```

I would not go on with ordinary pictures: it costs 8,000 to 24,000 tokens of a helper a house, and a new drive with a 360-degree camera would do in one day what these cannot.

## Checks

`tsc` clean, `tests/data.test.mjs` 18 of 18, `sim/run.mjs book near` 10 of 10 and 8 of 8, `doubles.py` 0. Not run: the full headless set and the suites with pictures. No tiles, packs or `houses.bin` made.
