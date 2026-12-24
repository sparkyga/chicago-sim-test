# echo: the paper, and the round

Pictures: `echo-pages.jpg` (eight front pages), `echo-boxes.jpg` (day, corner, night in snow), `echo-round.jpg` (the ride, the note, the card), `echo-doors.jpg` (doors, chalk, ice; October morning and January dusk).

| File | What it does |
| --- | --- |
| `src/landmarks/echo.ts` | sixteen boxes, taking and reading a paper |
| `echo/lines.ts` | every headline, story and small ad, and what has to be true for it |
| `echo/edition.ts` | which of them are on the page today |
| `echo/draw.ts`, `prints.ts`, `sheet.ts` | the page as a sheet, a column or the window of a box; 47 small prints; the page on the screen |
| `echo/paper.ts` | the lists of the game, and the dates of best results |
| `echo/box.ts` | the tin, its window, the paper in two hands |
| `echo/rules.ts` | the way, the choice of doors, where a paper lands, the till. No graphics |
| `echo/street.ts`, `round.ts` | mats, lamps, halls, chalk, papers in the air; the ride, the notes, the cap |

## What is different from the brief

- **The way.** The line in the brief leads through houses twice: Orleans ends at Willow (z 646), and there is no street at x 1138 between Menomonee and Willow. The new way uses streets that are there: Eugenie, Orleans, Willow, Sedgwick, Menomonee, North Park, St. Paul, Crilly Court, Eugenie. 1,108 m instead of 970. The last door is at 853 m, so hot coffee asks for 21 miles an hour on average.
- **The same page all day** holds as long as nothing happens. If the player makes news in between, the box has a late edition and says so. Otherwise somebody who reads NOTHING HAPPENED and then hits a home run would have to wait until tomorrow.
- **No picture of the broken window.** The walls are drawn by rule, and a module cannot know where the windows are; a painted one looked like a poster. Glass flies, it sounds like it, and the voice complains. The light behind it does not go on either.
- **Boxes** are not one instanced mesh. They stand 800 m and more apart, so one or two are in the picture. They share one geometry and one texture: 354 triangles, 4 draw calls with shadows. Three were moved by about 1.3 m because something stood there.
- **Added:** chalk arrows by Theo before the corners and at every door, because lamps alone are hard to see behind parked cars by day. Cars and people keep out of the streets of the round while it is on. On phones Left and Right lie side by side.
- `HOLD`: a tap reaches 11 m to the side, holding for 0.2 s reaches 10 to 19 m. Too hard at a near house meets the front: on the door it falls on the steps, beside it a window goes.
- No slippers on the three who wait: folk have only their shoes.
- The bundle can be made an evening one from the note (`g.outdoors`), as `later` does for the dark.

## Changes in shared files

`core/days.ts` (`dayOf`), `game/garage.ts` (`hands`), `booth/save.ts` (name of the file and what is said), `docs/building.md`. In `tests/sim/meet.mjs` the check "busy and on a bike at once" now lets an act go on that is ridden on a bike of its own, if it is still the very same bike.

## Numbers

- `echo` (headless, 20 s): 200 made-up saves, each on five days: no empty field, no line too long, three different ads, none for what is done or missing, ads from within 1.5 km first, one for a secret as long as there is one left. 157 different headlines turned up. One edition takes 0.9 ms to work out.
- `papers` (headless, 60 s): every mat can be hit from three lanes at 5, 8 and 12 m/s; the right moment lasts 0.13 to 0.32 s. Bots: a perfect hand $7.50, 60 ms of scatter $4.35 and $6.35, 120 ms $4.45 and $4.10. So gold, silver to gold, bronze to just below silver.
- `echo` (browser, 90 s): the longest headline is 85 points high on a sheet and 24 on a phone of 360. A page takes 5.5 ms, a column 4.5, a window 1.0, in software and with nothing else running; three to eight times as long on a busy machine. Pages at 1280 by 720, 360 by 740, 412 by 860 and 800 by 360 can be read to the last line.
- `meet-shows` has five moments: taking a paper, reading, and the start, the middle and the card of the round.
- `sidewalk` 14/14, `booth` 8/8. `street` 19/20, `rides` 8/10 and `phone` 54/55 fail in the same checks on the common branch at 66438f9f without this work: triangles of the traffic, the time of the lakefront sprint, and the tap on the clock upright.
- The headless set, in two parts because one run hit its time limit (84 suites, then the others after another merge). Not run in full: `meet-shows`, only its five moments of this job. Still failing, and in the same checks on the common branch at b1652d3b without this work: `falls`, `flatcar-months`, `memorials` (Lily Pool, 49,077 triangles), `parade`; `light` on an earlier one. Failed once on the busy machine and passed when run again: `city`, `hawk`, `net` (on the common branch), `tennis`. `freed` found that the boxes kept their picture; now they give it back, and it passes.
- After the last merge: `echo` 30/30, `papers` 33/33, `tennis` 9/9, the five moments 5/5, `echo` in the browser 14/14.

## Which jobs are in the paper

In, with a line of their own in `g.news`, a story and a picture: flatcar, cards, benches, window and snowman (company), walk, july, thirteen, zero and siren (wrigley), postcards. **Not in yet: flag.** Its story and picture wait in `lines.ts` and show up by themselves once it is merged.

## Weak spots, for `LOG.md`

- Nobody has ridden the round with hands. The medals (3, 4.50, 6 dollars) are from the brief and fit the bots.
- Sounds were not heard: the glass, the dog, the kettle, the newsprint.
- Which door is chosen follows from the houses. If they are built anew, the suite `papers` names those that moved, and the list `DOORS` in `street.ts` has to be made again (the round finds a door within 7 m by itself).
- The dates on the bottom line are eleven well-known ones. The three in the brief were not in `LOG.md`.
- Best results from before this version have no date and count as old news.
- The font of the text is the serif of the device.
