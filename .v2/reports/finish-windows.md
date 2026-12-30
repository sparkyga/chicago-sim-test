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

@@MEASURED@@

## A fault of mine, mended

After the first hand-in (04f5cf1f) 91 of 27,127 walls of 4 m and more toward a street had lost every window over the ground floor, such as 3933-3943 N Janssen: the number was dealt out over the walls of a front that steps back, and some got none. The lead saw it; neither the pairs nor the judges had shown one. Now 0 of 27,159, as in c04e2c71, and the suite `rows` watches it. It counts homes without shops only.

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
- @@OPEN@@
