# Stairs, porches, garden floors

Branch `claude/v2-morning-stoops`. Files: `houseTrim.ts`, `STOOP` and `stoop` in `collision.ts`, the end of `lookOf` in `look.ts`, the front door in `walls.ts`, single lines in `yards.ts`, `plants.ts`, `green.ts`, `world.ts`, `worker.ts`, `facades.ts`, `walkers.ts`, three lines in `hung.ts`. Picture: `morning-stoops.jpg`.

## Front stairs

- **How high.** The rules take the heights from 1,500 pages whose photos show them, by kind and time. Mean with a front yard: old brick 1.07 m, brick of 1903 to 1934 1.05, greystone 1.18, wood 1.09, brick after 1980 1.01; the range is 0.15 to 1.8 m. Only pages of parts without photos of listings or of the assessor were counted; with all 4,262 the means differ by 0.1 m at most. The 1.3 to 1.9 m named for West Town hold for about a third of the houses there and elsewhere, not for most.
- **Room for them.** Steps get steeper and the landing shorter as the yard gets smaller, down to risers of 21.5 cm, treads of 23 cm and a landing of 55 cm. The last step may lie at the edge of the sidewalk, none lies on it. 1.5 m of yard carry 1.05 m of stairs, 2 m carry 1.5 m.
- **A flight along the wall** with a landing before the door, for yards of 1.1 to 1.7 m, where the front has the length for it: 262 houses.
- **Steps inside the house** where there is no room at all: the opening of the door goes down to the ground, the steps lie within. 4,019 houses. The shader draws them, nobody can walk in.
- **Beside the steps:** walls of stone or brick with a block at the foot (greystones 50 %, brick before 1903 20 %, to 1934 30 %), else iron, or wood with wooden stairs.
- **Garden floor:** windows wherever an old house stands 1.05 m high or more. A door of the flat below under some landings from 1.55 m on.

| | Before | After |
|---|---|---|
| Old houses (24,792), ground floor on average | 0.80 m | 0.93 m |
| of these 1.3 m or higher | 3,081 | 5,661 |
| of these with the door at the ground | 5,481 | 2,347 |
| Pages with a height, within 0.1 m of it | 3,591 of 4,262 | 4,301 of 4,344 |
| Flights with risers over 25 cm | 162 | 120 |

## Backs

| | Before | After |
|---|---|---|
| Houses' back porches, from two storeys | 14,011 | 17,954 |
| of these closed, or closed on one side | about 15 % | 2,696 and 1,321 |
| Steps behind cottages | 0 | 2,492 |

- New: behind wooden houses with a gable, several behind a wide house, to one side where a garage is in the way, stairs that turn from floor to floor, some without a roof, most of them gray. Closed ones stand on the ground and are solid; one could walk through them before. They are built only where one can walk around them, and never in a place made by hand.
- **The shares are not counted.** From the street cameras no back porch could be seen (84 backs tried, 9 looked at), Wikimedia has none among the first eight pictures of alleys and then answered 429. How they are built comes from two photos in a blog about alleys; how many houses have one, and the colours, are a guess.

## Checks

`tsc` clean. `houses` 4/4, `book` 5/5, `stoops` 5/5, `steps` 119/119, `walk` 9/9, `fronts` 9/9, `yards` 7/7, `visit` 12/12, `papers` 33/33, `shaders` 3/3, `free` 12/12 on FREEN seeds.
Ten streets: 1,267 k triangles on average against 1,258 k (+0.7 %, at most +1.9 %), draw calls as before.

## For others

- `steps` of a chunk now has ten numbers a flight (`STOOP.n`): then come the length of the landing, the depth of a step, the width, and whether the flight runs along the wall. `doors` has 0 as its fourth number for such a house: people do not use that door.
- `ways.bin` should be made anew: closed back porches are solid.
- `backPorch` draws lots for closed ones (`d(23)`). If the records say which house has a closed porch, that is the line to ask it.

## Weak

- The shares of the back porches, see above. Behind the open ones there is no back door, only the windows of the wall.
- Houses with the steps inside stand in whole rows on some streets where the map has the sidewalk right at the wall. On a street picture of one of them (Halsted Street, 2022) there is a fenced strip of about a meter before the wall, so the map has the sidewalk too wide there.
- The solid base under a flight along the wall looks heavy; many real ones are open iron.
- 120 flights on slopes have risers over 25 cm.

## Lines for LOG.md

- Front stairs: heights of houses without a photo follow the share of heights on 1,500 pages with one. Where the map leaves no yard the steps are drawn inside the house; in reality some of these houses have a narrow yard.
- Back porches: how many houses have one, which are closed and their colours are guessed.
