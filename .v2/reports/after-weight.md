# weight, afternoon: ready to go online

Branch `claude/v2-morning-weight`. How it works, what was measured and what was checked in the morning: `morning-weight.md`.

## New since the morning

- **A page that is open while a newer version goes online.** Its files are gone then. A part that has not come after the second try and whose version is no longer there is given up: the blocks are built without it, with houses by the rules, after 2 to 4 seconds instead of never. The game asks once, when nothing else is going on: "There is a new version. Load the page again? You come back to this spot." Load it now, or Later. After Later it asks again in 15 minutes, after walking away in one. The place is kept, as always when somebody leaves the page.
- A file that does not come although there is a connection gets the same offer, with other words (how long that takes: below).
- **What Safari lacks**, by taking it away from Chromium: programs of the graphics chip in the background, preloads of modules, idle time; and a browser that never asks twice for the same address. The game starts, and one lands. **This is not a test in Safari.** There is none on this machine.
- Suite `late` (browser, 90 s, needs no server): it builds the game and plays all of this, files that fail once as well. It fails when more than 4.2 MB of program come before the start or the main script is over 3.1.

## Numbers

gzip, commit 1ae769fc: main script 2.76 MB, 3.66 MB in 86 files until "Start" at the beach with the smallest view (320 m). Before: 4.86 and 5.18. The goal of 2.5 MB is still missed.

## Checked on this commit

1ae769fc, with the common branch up to 7fb17cda. Types clean.

- Headless, parts coming late: saves 12/12, oldsaves 45/45, fronts 9/9, book 5/5, visit 12/12, free 12/12 (seed 492451); near 8/8.
- Browser: load 7/7, places 5/5, phone 59/59, exteriors 23/23, late 13/13.
- `houses` was not run again on this commit.

## Found by the conductor after the merge, mended

`late` went red on the conductor's machine: North Center never came. It was no matter of speed. 53 files are shared by several parts, `facade` by 38 of them. A browser that remembers a failed import never runs such a file again until the page is loaded anew, so one lost answer would have taken along every part that needs it, and the blocks would have waited for ever. The way round only covered the file of the part itself; on my machine the shared ones happened to be there already.

- Which browsers do that: the standard asked for it until lately (whatwg/html 6768) and was changed (10327); Mozilla (bug 2055211), WebKit (319492) and Chromium have it on their lists. So older versions do, the newest perhaps not. The Chromium here does not.
- A file is now fetched together with all it needs, and only run when it is known to come. So a failure happens while fetching, which every browser repeats.
- What never comes is given up when the server answers otherwise: after about 12 seconds of errors, 45 without any answer. Then houses by the rules, and the offer to load the page again. Without a connection it waits, like the map.
- The price: with hosts that let the browser ask every time whether a file is still good, about 80 short questions more before the start. Nothing is loaded twice (measured with a real browser cache: 3.58 MB in 84 files, under both usual settings of hosts).
- `late` now plays a browser that remembers every first failure, shared files included, an error that stays, and a file without any answer. It is red on the state before (5b6695e9).

Checked on 552fc96f (the common branch up to 5b6695e9): `late` five times out of five 15/15, twice alone, twice beside another `late`, once beside `phone`. Headless, parts coming late: saves 12/12, oldsaves 45/45, fronts 9/9, book 5/5, visit 12/12, free 12/12, near 8/8. Browser: load 7/7, places 5/5, phone 59/59, exteriors 23/23.

## What is weak

- Whoever goes on after "Later" finds mapped houses where something was built by hand, and empty ground in the few places where the map leaves out a house because a drawing takes its place.
- Still nobody has tried it in Safari or Firefox themselves. How the versions that players have treat a failed import was looked up, not measured.
