# Stairs, porches, garden floors

Branch `claude/v2-morning-stoops`. Files: `houseTrim.ts`, `STOOP` and `stoop` in `collision.ts`, the end of `lookOf` in `look.ts`, the front door in `walls.ts`, single lines in `yards.ts`, `plants.ts`, `green.ts`, `world.ts`, `worker.ts`, `facades.ts`, `walkers.ts`, three lines in `hung.ts`. Picture: `morning-stoops.jpg`.

## Front stairs

- **How high.** The rules take the heights from 1,500 pages whose photos show them, by kind and time. Mean with a front yard: old brick 1.07 m, brick of 1903 to 1934 1.05, greystone 1.18, wood 1.09, brick after 1980 1.01; the range is 0.15 to 1.8 m. Only pages of parts without photos of listings or of the assessor were counted; with all 4,262 the means differ by 0.1 m at most. The 1.3 to 1.9 m named for West Town hold for about a third of the houses there and elsewhere, not for most. The record of the county (`records`) shifts the lot: a house with a flat in its cellar gets a height from the upper half, one without a cellar from the lower part.
- **Room for them.** Steps get steeper and the landing shorter as the yard gets smaller, down to risers of 21.5 cm, treads of 23 cm and a landing of 55 cm. The last step may lie at the edge of the sidewalk, none lies on it. 1.5 m of yard carry 1.05 m of stairs, 2 m carry 1.5 m.
- **A flight along the wall** with a landing before the door, for yards of 1.1 to 1.7 m, where the front has the length for it: 288 houses.
- **Steps inside the house** where there is no room at all: the opening of the door goes down to the ground, the steps lie within. 4,042 houses. The shader draws them, nobody can walk in.
- **Beside the steps:** walls of stone or brick with a block at the foot (greystones 50 %, brick before 1903 20 %, to 1934 30 %), else iron, or wood with wooden stairs.
- **Two doors side by side** (`records`) have steps, landing and roof as wide as both.
- **Garden floor:** windows from 1.05 m on, where the record has a flat there or by the share of the pages. 530 houses have the door of the flat below under the landing: 427 where the record has a flat there and the steps are high enough (1.3 m), the others by lot where it says nothing. Of the other cellar flats on record nothing but the windows is seen.

| | Before | After |
|---|---|---|
| Old houses (21,676), ground floor on average | 0.80 m | 0.95 m |
| of these 1.3 m or higher | 2,679 | 4,981 |
| of these with the door at the ground | 4,943 | 1,792 |
| Pages with a height (4,458), within 0.1 m of it | 3,703 | 4,413 |
| Flights with risers over 25 cm | 162 | 126 |

## Backs

| | Before | After |
|---|---|---|
| Back porches, from two storeys | 14,011 | 15,846 |
| of these closed all around, closed on one side | about 15 % | 3,916 and 412 |
| Steps behind cottages | 0 | 2,382 |

- Closed or open is what the record says, by lot only where it says nothing. 333 closed ones on record are drawn open, because nobody could get around them.
- New: behind wooden houses with a gable, several behind a wide house, to one side where a garage is in the way, stairs that turn from floor to floor, some without a roof, most of them gray. Closed ones stand on the ground and are solid; one could walk through them before. They are built only where one can walk around them, and never in a place made by hand.
- **The shares are not counted.** From the street cameras no back porch could be seen (84 backs tried, 9 looked at), Wikimedia has none among the first eight pictures of alleys and then answered 429. How they are built comes from two photos in a blog about alleys; how many houses have one, and the colours, are a guess. Closed or open is not, where there is a record.

## Checks

On commit a5d2f6f3, merged with everything up to `faults` and the second hand-in of `racine`: `tsc` clean, `book` 5/5, `stoops` 5/5, `steps` 119/119, `walk` 9/9, `fronts` 9/9, `yards` 7/7, `visit` 12/12, `papers` 33/33, `free` 12/12. `shaders` 3/3 one merge earlier.
- After that only the doors below and the 0.95 came in: `book`, `stoops`, `fronts`, `visit`, `papers` green again on them.
- `houses` 3/4: 24,322 stoops keep off sidewalks but for 2 spots at the north edge. Red is the list of walls with something made by hand on them (`hung.ts`): twelve are missing, eight of them from the new pages of `racine`, one of `western`, three beside the fence at the edge of the map, which moves with the stoops. `HUNG=1` writes them.
- `passersby` is red now and then on the common branch as well (1 of 4 runs there, 2 of 3 here, each time another person).
- Mended on the way: a door of the paper round that moved 1.8 m with `records` (`papers`), and the four visitors at Addison Street, who came back if one jumped away in the very moment they were counted (`walk`).
Ten streets: 1,263 k triangles on average against 1,258 k, at most +1.5 % in a view; as a phone 785 k against 784 k. Draw calls at most two more.

## After the release

- 3706 N Kenmore, 164 and 166 W Eugenie: houses with something made by hand on them keep the height of their door whatever the yard, so two or three steps of 37 to 59 cm led up to it. Where there is no room for a flight such houses have their steps inside now, 224 in all.
- 1620 and 1624 N LaSalle: one climbed the flight along the wall, walked on through the railing at the end of its landing and fell. The railing holds now, at the end and toward the street, on all 297 of these flights. Gardens and fences leave the stretch beyond the foot free.
- Another house right before a front door counts as no room, as a sidewalk does. Before, the height was chosen without seeing it.
- Flights with risers over 25 cm: 66 (125 at the release), over 30 cm: 23. What is left stands on slopes and before three churches.
- On commit 45a85c00, merged with the common branch of 16:01 UTC: `city` 6/6 (302 of 303 front steps climbed, none failed), `green` 12/12, `book` 5/5, `stoops` 5/5, `fronts` 9/9, `free` 12/12. One merge earlier with the same changes: `houses` 4/4, `visit` 12/12, `yards` 7/7, `papers` 33/33, `walk` 9/9. Ten streets 1,261 k triangles.

## For others

- `steps` of a chunk now has ten numbers a flight (`STOOP.n`): then come the length of the landing, the depth of a step, the width, and whether the flight runs along the wall. `doors` has 0 as its fourth number for such a house: people do not use that door. Front doors of homes and big buildings at the level of the ground have 0.95 there, shops keep 0.9 (asked for by `gestures`).
- `ways.bin` should be made anew: closed back porches are solid.
- On fronts the lowest bit of the door's position (`lk.w`) says that the steps are inside; the bit 64 of the marks stays with the two doors.

## Weak

- The shares of the back porches, see above. Behind the open ones there is no back door, only the windows of the wall.
- Steps inside are more often a gap in the map than a fact: 2,281 of these 4,042 houses have the sidewalk of the map within a meter of the wall, 1,014 stand at the edge of a tile, where nothing is known of the ground beyond. On a street picture of one of the first (Halsted Street, 2022) there is a fenced strip of about a meter. 2,107 stand alone in their row, 1,517 in twos and threes, 418 in rows of four and more.
- The solid base under a flight along the wall looks heavy; many real ones are open iron.
- 66 flights have risers over 25 cm, nearly all of them on slopes.

## Lines for LOG.md

- Front stairs: heights of houses without a photo follow the share of heights on 1,500 pages with one. Where the map leaves no yard the steps are drawn inside the house; in reality some of these houses have a narrow yard.
- Back porches: how many houses have one, and their colours are guessed; which are closed is on record for most.
