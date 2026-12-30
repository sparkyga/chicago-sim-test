# Windows as the photos show them

Branch `claude/v2-finish-windows`. No list and no binary file has to be made again.

## What stands on Chicago fronts

About 180 houses looked at on straightened photos (North Center, Old Town, DePaul), then 132 of Southport and Lake View West measured by a helper, 123 of them usable. These arrangements cover nearly all:

1. slanted bay (narrow, wide, narrow sash) and one single window over the door
2. a group of two or three, and one single window over the door
3. three single windows in even steps, one of them over the door
4. two single windows, as far from both ends
5. three equal pairs, one of them over the door
6. a group in the middle, a single one on each side
7. one group in the middle under a gable, on the ground floor the door and a group beside it
8. four single windows, new houses
9. two groups with a narrow window of the stair between them, or group and single window on each side of it (six-flats)
10. a front that steps back: a single window over the door in the narrow part, the group on the wide one

Measured, in metres: single sash 0.90 to 0.95 wide, pair 1.6 old and 1.4 new, group of three 2.4 old and 2.7 new, 0.7 to 0.9 from the end of the wall. From 25 to 78 percent of the height of a storey. The nearest window is within 15 cm of the middle of the door on 51 of 82 fronts with one door. `triple 2` and `pair 2` with the door at one side are a group and a single window in 31 of 42, `tall 3` three in even steps in 17 of 21, `pair 3` three pairs in 6 of 10. `triple 3` is no one thing: six arrangements on eight fronts. New houses have the same row on the ground floor in 42 of 53, old ones in 26 of 50.

## What changed

- `rowOf` in `look.ts` makes the row from the number a page has (`row`, handed through by photo-factory). A home by rule draws its number by lot from 1,900 counted fronts, by age, kind of window and width. The shader lays it out in the lines it had for the window over the door.
- Heights and widths of sashes as measured; in a bay a wide one between two narrow ones; the window beside a bay is as wide as on photos.
- Fronts that step back (`partOf`), and bays that the survey has in the outline: one sash on each side, one window beside them.
- Gable: two or three joined windows are narrower than one alone and fit more often; `attic: 4` is a wide one with a round top. No page has it until `book.py` reads it from the notes, about 170 houses.
- Docs: "The row of openings" in `docs/building.md`.

## Measured

**Openings side by side on the second floor, as many as in the photo** (`node tests/tools/rows.mjs`, which copies the arithmetic of the shader): 58 % of 1,898 homes just before my first hand-in, 79 % when every wall followed the number, 73 to 74 % now, because walls no longer stay bare for the sake of a number. Fronts without a bay gained most: single sashes 46 to 81 %, pairs 54 to 78 %, groups of three 67 to 82 % (the pages changed in between, so these are not the very same houses).

**Side by side, blind**: photo and both states in an order drawn by lot, only my change between them, the 120 places of `judged.json`, a new helper each time.

| | mine better | before better | no difference | cannot tell |
|---|---|---|---|---|
| hand-in 2 | 10 | 12 | 92 | 6 |
| hand-in 3, repaired after the 12 | 13 | 7 | 95 | 5 |
| the same on 72 houses not used before, fronts without a bay, by lot from Lakeview East, Lake View West and Southport | 11 | 7 | 48 | 6 |

No proof of a gain: 13 against 7 can be chance (p = 0.26), and I had repaired after these same houses; 11 against 7 on the fresh ones can be chance as well (p = 0.48). Two of the 120 are pages I took out. After the seven losses of the fresh houses I changed two rules once more: on a front that steps the widest wall has the group, whether the door is in it or not, and a number too small for a wide front gives way earlier, because trees hide half of many. On 24 stepping fronts looked at after that five came closer to the photo and none got worse; that was my own eye, not a blind one. On four houses in five nobody sees a difference, because the chain had already chosen the kind of window that gave the right number.

**Grades of `judge.md`** (same, small, clearly different, another house), before and after hand-in 1 alone: North Center 2, 17, 17, 4 and 3, 17, 17, 3; Old Town 4, 17, 14, 5 and 3, 17, 16, 4; DePaul 1, 14, 20, 5 and 1, 15, 20, 4. No gain.
Of the whole common branch at 05:40, with the porches of "fronts" and new lines: North Center 4, 21, 12, 3; Old Town 6, 15, 15, 4; DePaul 1, 17, 19, 3. That is everybody's work, not mine alone. Windows are still named as wrong on 9, 8 and 16 of the 40; in North Center it was 9 before, in Old Town 11. In DePaul the lines of the first table that mention a window were 13, now 18; about six of the 18 are the row on Fullerton that is drawn by hand.

**Cost**: no new attribute, the same bytes a corner, 1,260 k triangles in five street views before and after. A picture full of fronts, drawn in software: 260 and 262 ms before, 262 and 263 after; with the settings of a phone 251 and 260, then 251 and 258. No real phone was tried.

## Two faults of mine, mended

After the first hand-in (04f5cf1f) 91 of 27,127 walls of 4 m and more toward a street had lost every window over the ground floor, such as 3933-3943 N Janssen: the number was dealt out over the walls of a front that steps back, and some got none. The lead saw it; neither the pairs nor the judges had shown one. Now 0 of 27,159, as in c04e2c71, and the suite `rows` watches it. It counts homes without shops only.

With the first two hand-ins 167 of 18,236 fronts of 5 to 13 m had no window beside their front door, nearly all under a bay that hangs from the second floor; it was 22 before. The blind comparison led to it. Now 24, 23 of them by the older rule. The same suite watches it and turns red at 2 in 1,000.

## Wrong house or wrong drawing

The eleven of 120 that a judge called "another house":
- Neighbour's photo, lines taken out: 600.3,217.3 (1954 N Mohawk), -133.6,-1098.5 (2626 N Mildred).
- In doubt, left in: 451.6,219.4 (621 W Armitage), flat front on the photo, a wide bay in the outline.
- Right house, drawn wrongly: -2558.1,-3727.3; -2231.7,-3166.8; -2249,-3166.4; 605.4,281.9; 562.5,174.7; -92.7,-1292.3; 10.3,-984.1.
- -154.7,-580.5 (917 W Fullerton): stairs before a blank wall, in a row drawn by hand. Not looked into.

## Weak or open

- One home in four still has one opening more or fewer than its photo. Mostly bays: where the helper counted three and a bay, one beside it is drawn all the same, because every photo I looked at has one.
- Whether the ground floor differs from the floor above is not read for single houses. Homes by rule have one wide group there in 8 (new) or 25 (old) of a hundred with three and more single windows.
- Fronts with shops, courts, big buildings and rows of more than seven are laid out by width as before.
- The places of Old Town and DePaul in `judged.json` leave out houses that their picture does not show, so they are no pure sample.
- A house of one floor with its door in the middle and a bay that the page knows and the game does not draw gets a group on both sides of the door (-2274.1,-1950.9).
- Pages where the chain had bent the kind of window to get the number right (464 of 5,342) show the wrong kind until `book.py` has run again without that rule.
- Homes by rule were never held against a photo one by one, only their shares.
- `houses` is red for two places with hand-made things that `hung.ts` does not know: -2923.3,-3803.9 and -2719.6,-3807.6.
