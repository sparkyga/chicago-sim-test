# weight, afternoon: ready to go online

Branch `claude/v2-morning-weight`. How it works, what was measured and what was checked in the morning: `morning-weight.md`.

## New since the morning

- **A page that is open while a newer version goes online.** Its files are gone then. A part that has not come after the second try and whose version is no longer there is given up: the blocks are built without it, with houses by the rules, after 2 to 4 seconds instead of never. The game asks once, when nothing else is going on: "There is a new version. Load the page again? You come back to this spot." Load it now, or Later. After Later it asks again in 15 minutes, after walking away in one. The place is kept, as always when somebody leaves the page.
- A file that does not come twice four times although there is a connection gets the same offer, with other words.
- **What Safari lacks**, by taking it away from Chromium: programs of the graphics chip in the background, preloads of modules, idle time; and a browser that never asks twice for the same address. The game starts, and one lands. **This is not a test in Safari.** There is none on this machine.
- Suite `late` (browser, 90 s, needs no server): it builds the game and plays all of this, files that fail once as well. It fails when more than 4.2 MB of program come before the start or the main script is over 3.1.

## Numbers

gzip, commit 1ae769fc: main script 2.76 MB, 3.66 MB in 86 files until "Start" at the beach with the smallest view (320 m). Before: 4.86 and 5.18. The goal of 2.5 MB is still missed.

## Checked on this commit

1ae769fc, with the common branch as it was at 15:52 (9bbdf647 and what followed). Types clean.

- Headless, parts coming late: saves 12/12, oldsaves 45/45, fronts 9/9, book 5/5, visit 12/12, free 12/12 (seed 492451); near 8/8.
- Browser: load 7/7, places 5/5, phone 59/59, exteriors 23/23, late 13/13.
- `houses` was not run again on this commit.

## What is weak

- Whoever goes on after "Later" finds mapped houses where something was built by hand, and empty ground in the few places where the map leaves out a house because a drawing takes its place.
- If a file that several parts share fails once in Safari or Firefox, they may not ask for it again until the page is loaded again. Then the offer comes, after about half a minute.
