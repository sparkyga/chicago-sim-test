# weight: what the page loads before it starts

Branch `claude/v2-morning-weight`. **Not online.** The conductor left it out at 14:53: the last hand-ins of the others came in while its tests were running, and there was no time to run them again on the state that goes live.

## Where it stands, for whoever goes on

- 36df5fe9, with the common branch up to 985ffe11: everything that was asked for is green, see "Checked".
- 0ad05587, with the common branch up to 69e73495 (faults and moves as well): merged without conflicts, types and the suite `near` are fine. A second run was cut short at 15:04, when the tests of the release began: load 7/7 and places 5/5 were through, **the others were not, so this state is not proven.**
- To go on: merge the common branch, a line each in `shelf.ts` and `hoods.ts` for parts that are new since, `NEAR=1 node tests/sim/run.mjs near`, then `saves oldsaves fronts book visit free` with `SIM_LATE=1` and `load places phone exteriors` in the browser. About 8 minutes when nothing else runs.
- Two things want time of their own before it goes online (conductor): nobody has tried it in Safari, and a page that is open while the new version goes online cannot load neighborhoods it has not been to. It says so, but the player has to load the page again.
- The houses on Lincoln Park West (below) do not depend on the rest: in `src/landmarks/hoods/oldtown.ts` the line `lincolnParkWest(g);` goes before `settled(g)`, and `src/world/hung.ts` gets `[1156.8, 570.3], // ext:ot-10.5`.

**The goal was missed.** Under 2.5 MB compressed at the start was asked for. The main script alone is now 2.78 MB, and with what the first place needs it is 3.5 to 3.8 MB.

## Numbers

gzip, the build as it goes online. "To read" is what the browser has to unpack and read.

| | before | now |
| --- | --- | --- |
| Main script | 4.86 MB, 13.9 MB to read | 2.78 MB, 7.1 MB to read |
| Worker of the map (two to four of them run) | 0.31 MB, 2.0 MB to read | 0.09 MB, 0.22 MB to read |
| All scripts until "Start", beach | 5.18 MB, 16.0 to read | 3.54 MB, 9.7 to read |
| The same at Clark and Belmont | 5.18 MB | 3.83 MB, 11.0 to read |
| The same at Milwaukee and Damen | 5.18 MB | 3.63 MB, 10.4 to read |

The three totals until "Start" were taken at 14:16, before records, faults, stoops and gestures came in; the main script and the worker at 14:50. About 75 small files come before the start instead of 4. Seconds on a real phone were not measured, there is none here. The main script hardly grows any more when houses are added.

What lay in the script: hoods 1.66 MB, exteriors 0.67, the book 0.26 (and again in the worker), trains 0.21, courts 0.20, three.js 0.19, lawn 0.17, wrigley and zoo 0.15 each, fishing 0.11, some thirty more with 0.02 to 0.08.

## How it works

`docs/building.md`, "What comes when somebody is near". A block of the map is only ordered once the files that touch it are there and have registered, in the order they would have had at the start. So nothing appears later. What shows from afar is there from the start.

- 30 parts of the hoods (5 of them, the ones with towers, before the start), 25 of the book, 15 outsides, 63 files with drawings of single places, and conservatory, Elks memorial, ballpark, Music Box, beach house, ball fields, the hen, the monthly scenes of the flatcar.
- `src/landmarks/near.json` says which blocks each part touches. `NEAR=1 node tests/sim/run.mjs near` writes it (10 s), after every change in `hoods` or `exteriors`. A part that has changed since then is loaded before the start, and the build names it: heavier, never wrong.
- A new part is two lines, one in `PARTS` in `src/world/book/shelf.ts` and one in `HOODS` in `src/landmarks/hoods.ts`: `diversey: part(() => import('./diversey'), (m) => m.diversey),` and `diversey: part(() => import('./hoods/diversey'), (m) => m.diversey),`. Then `NEAR=1`.
- While working (`npm start`, `game-up`) and in the tests everything is there at once, as before.
- A file that does not come is asked for four times, then every few seconds; the block waits. If a newer version has gone online meanwhile, the player reads that the page has to be loaded again. Before, the map went on loading in such a case; that is the price.

## Checked

- 715 blocks of the map out of the worker: the same to the byte as without this change, but for the one with the corner house at 1801 N Lincoln Park West, whose walls stay flat now. Taken before the last three merges (gestures, racine, stoops).
- 3,762 places made by hand, built in both versions before anything of the morning was merged: the same corners, walls and floors, but for the three groups named below.
- New suite `near`: parts come in random order, every block hears the same as if all had been there.
- 14 pictures of the built game against the common branch: only leaves in the wind and the light under them differ, as between two runs of one version.
- `SIM_LATE=1` runs any headless suite with parts that come late. Results on commit 36df5fe9: saves 12/12, oldsaves 45/45, fronts 9/9, book 5/5, visit 12/12, free 12/12; near 8/8.
- Browser, same commit, working server: load 7/7, places 5/5, phone 59/59, exteriors 23/23. The built game, earlier in the day: phone 59/59, start 15/15, continue 9/9, links 11/11.
- Every file failing once, one hood failing twice, files 1.5 s late, jumps, a link, an old position: the game starts and lands.
- Not tested: Safari and Firefox. Some browsers remember that a file did not come; there is a way round it (another address), which was only tried in Chromium.

## A fault that was there before

`lincolnParkWest(g)` in `hoods/oldtown.ts` ran after `settled(g)`. So 17 drawings of houses, 1806 to 1842 and 1803 to 1835 N Lincoln Park West, were never built in the game; their houses stood there bare. The line is moved. This is the only place where the picture changes: `morning-weight.jpg`, above before, below after.

## Seen, not mine, left alone

`free` with `SIM_SEED=990960`: who drops into the narrow gap at -1033, -3631 from the roof is caught in it. The same on the common branch without this change.

## What is left to get under 2.5 MB

About 0.25 MB in ten places of 15 to 35 KB: the ends of the streets (`border/zones`), station houses, street life, zoo pens, Flat Iron golf, bags, stones, the film lot, the table, the paper round. In each of them drawing and rules are in one file and would have to be taken apart first. For much more, quests and pins would need a list of their own, so that courts, lawn, fishing and trains (0.7 MB) can stay away until somebody is near. I looked at loading those right after the first picture and left it: on a slow line journal and map would lack quests for a while.

## Lines for LOG.md, once it is merged

- The page loads 3.5 to 3.8 MB of program before it starts, it was 5.2. Neighborhoods, the pages of single buildings and most drawings come when somebody is near, before the ground under them. The goal was 2.5.
- Hand-made houses on Lincoln Park West that had never been built stand now.
- Wrong or approximate: a page that stays open while a newer version goes online cannot load new neighborhoods; it says so. Not tried in Safari and Firefox.
