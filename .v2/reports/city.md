# The neighborhoods: hand-ins and remarks

Pages: lines in `src/world/book`. By hand: buildings and places with something built in `src/landmarks/hoods`.

| Part | Pages written singly | Pages with something by hand | Groups by hand |
| --- | --- | --- | --- |
| broadway | 215 | 64 | 37 |
| bucktown | 69 | 22 | 29 |
| depaul | 54 | 48 | 16 |
| goldcoast | 278 | 7 | 11 |
| gooseisland | 80 | 21 | 16 |
| lakevieweast | 603 | 23 | 29 |
| lakeviewwest | 36 | 16 | 34 |
| lincolneast | 26 | 14 | 24 |
| lincolnnorth | 8 | 5 | 29 |
| lincolnwest | 526 | 2 | 43 |
| nearnorth | 53 | 8 | 33 |
| northcenter | 43 | 29 | 34 |
| oldtown | 358 | 83 | 49 |
| parks | 8 | 8 | 33 |
| southport | 1415 | 86 | 24 |
| streetsnorth | 75 | 34 | 25 |
| streetssouth | 214 | 72 | 8 |
| towersnorth | 95 | 39 | 4 |
| towerssouth | 41 | 18 | 0 |
| ukrainian | 787 | 19 | 15 |
| westtown | 81 | 14 | 46 |
| wickerpark | 241 | 41 | 28 |
| wrigleyville | 40 | 4 | 20 |
| total | 5346 | 677 | 587 |

Pages from lists (lakeviewwest, lincolneast, southport) come on top: the suite `book` counts about 6,180 in all. What each part did and what is weak: `hood-<part>.md`.

## The end

- Online: first update by 21:33, second 21:58 UTC, the last one waits for the lead. Last commit of the common branch with code: 8d095181.
- Whole headless set on e21d9b07: green but for `hawk` (the hedge check has nothing to test) and `traffic` (by chance, the state before the round fails the same way). Browser: nine suites green.
- Faults of this round that had been online for a while: the barber's shop built over (never online, found before), a bench at the arrival spot of North Avenue Beach (from the first update to the last).
- Cost: twelve dense streets in a browser, before the last pages: 230 draw calls against 228. Animals at the beach 0.94 ms a frame against 0.56, a whole frame 2.57 against 2.49 (one run each, same machine).

## Baseline, 17:55 UTC, before the first neighborhood

- Headless: `book` `houses` `fronts` `visit` `free` `river` green. Browser: `exteriors` `neighbors` `places` green.
- Ten dense streets, `tests/tools/cost.mjs`: 1,132 k triangles on average, the same on `main`. Draw calls 101 to 174.
