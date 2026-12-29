# Southport, Roscoe Village and Wrigleyville: the polish round

State at 05:40 UTC, paused half way. "Open" is what the next person goes on with. Everything was looked at from across the street, 1,567 views, in winter at noon; nothing yet at dusk, in snow or along the sidewalks (`WALKS=1`).

## Done

- **The wall on the west sidewalk of Southport (-1177,-3105)** was the bowed middle of the grocery at 3630 N Southport (`market` in `southport-rows.ts`): 1.4 m out into the walk, and 15 m too far south. In the photo from the air it is an arc that only touches the line of the walls. It stands at its place now and comes out 0.45 m, less than the piers beside it. The front has doors and goods behind the glass.
- **160 large blocks of flats, stores and halls** have a page: `src/world/book/southport-flats.ts` (new, in `shelf.ts`). Year, flats and use from the records of the county, permits and licences; roofs and courts from the air. No photo of a front, except 3762 N Clark; colors are guessed, and the file says so.
- **110 corner houses** with a page have windows on both streets (`round: true` in `southport.ts`, `southport-blocks.ts`, `wrigleyville.ts`).
- **Offices at 1101 W Waveland**, brick side opposite the ballpark: sills, lintels, piers, a stone foot (`exteriors/wrigleyville.ts`).
- **Torn down since** (`southport-sites.ts`, new): 3600 N Southport at Addison is a building site (bank torn down spring 2026, foundation June 2026; how far it has come is guessed); 3347 N Southport is an empty lot (never built, stalled in October 2026); 1114 W Grace, three houses, torn down from April 2026; 736 W Addison, parking.
- Name boards of 3355 and 3608 N Southport hung on the wrong houses (`today.ts`).

## Not tested

After the last changes only `tsc` ran. `book` was green before 3347 and the houses at Grace lost their pages. Not run: `fronts`, `houses`, `free`, `walk`, `walklight`, `papers`. The new solid things at 3600 N Southport need `free` and `gaps`. `cost.mjs` not run. To be made again: `houses.bin`, `fences.bin`, `ways.bin` (near -1190,-3032, -1177,-3105, -610,-3530, -1130,-2555).

## First steps when it goes on

1. Merge the common branch (it had not been merged when this was written).
2. Run the mended `plain.py` (7b411639) again. The list used here was made with the old one. The suite `book` found one double page among the 160 (3401 N Janssen, taken out), so the others should be good; run it again.
3. Give the pages of buildings since about 1950 in `southport-flats.ts` (`LATE`, `NOW`, `SIXTIES`, `FIFTIES`) the new word `type`, see the end of `hoods.md`.

## Open, made by hand or single, worst first

| x,z | what |
|---|---|
| -612,-3530 | three white plates lie on the ground where the houses of 1114 W Grace stood; it was not `lowerFar` or roof things, source not found |
| -395,-3243 | 3700 N Sheffield at Waveland, opposite the ballpark: dark panes stand shifted beside their frames (drawn in `exteriors/rooftops.ts` or near it) |
| -2175,-2765 | church at 1901 W Cornelia: trim of its gable sticks out as a beam into the yellow house next door (`southport-churches.ts`) |
| -1140,-2573 | 3355 N Southport: awning of the rule covers the name board; `boards.py` has been run since, look again |
| -1177,-3050 | 3608 N Southport: the same, red awning with a made-up name beside DOGAHOLICS |
| -3084,-2191 | 2340 W Belmont: made-up name on the store; it is a meat market, WILD FORK FOODS by the licence |
| 372,-2745 | low box at Broadway and Stratford: bare wall to Stratford |
| 441,-2425 | corner of Aldine and Broadway: large red wall, almost no windows |
| -1330,-2783 / 1450 W Cornelia corner (-1280,-2770) | long yellow and orange walls to Cornelia, nearly blank |
| -694,-3270 | long brown wall on Clark, high slits only |
| -2872,-2760 | small white tower on the roof of a three-flat on Cornelia |
| 512,-2570 | two Gothic doorways of white stone on two plain flats on Roscoe; check their source |
| -1078,-3000 | white box on Addison at Wayne, no door |
| -455,-3275 | cream house on Kenmore: slabs and rods between the windows |
| -574,-3504 | backs of Alta Vista Terrace on Seminary: one flat brown wall, garages against it |
| -774,-3344 | arched blind windows at the sidewalk on Racine |
| -3130,-2551, -3130,-2519, -3130,-2288 | long low walls on Western, slits, no door |
| 12.5,-3106 (white wall), 37,-2863 (blank panels) | Halsted |
| -540,-2985 | 3550 and 3554 N Clark: permits to wreck of July 2026; the site of 3548 is drawn, 3554 not checked |
| -1340,-3077 / -2303,-3066 | 3621 N Greenview, 1939 W Patterson: permits to wreck of February and March 2026, houses still stand |

Left on purpose: 3768 and 3772 N Clark. The permits to wreck them are of November 2026 and nothing says that they are gone.

Not faults, though the list of views says so: 453 (a view from inside a bridge), 172 (a tree guard before the eye), white panes at Addison and Sheffield (reflection), leafless and green trees side by side (evergreens).

## For the owners of rules

| owner | what | where |
|---|---|---|
| backs, types-old | the side of a corner house toward the second street has four small windows, no foot, no cornice, often another brick. The most frequent fault of all side streets. Houses with a page are mended with `round`, those without need the rule | -2451,-2561 / -944,-2623 / -3071,-2551 / -2150,-2563 / -2780,-2785 / -2538,-2366 / -2580,-2788 / 176,-2352 |
| backs | an outline with a notch or bay in front cuts the gable: half gables, a step in the ridge, two peaks | -1122,-3607 / -1053,-3626 / -2104,-2676 / -1038,-3435 / 437,-2701 / -1303,-2505 / -2454,-2696 / -457,-3376 / -2558,-2050 |
| types-old | a front of two floors without any window upstairs | -2868,-2453 / -2950,-2419 / -2656,-2761 / -973,-3163 / -1256,-3157 / -1377,-3289 / 373,-2418 |
| types-old | the wall between the door and the top floor is blank where the entrance is in the middle | -577,-3708 / 304,-2536 / 177,-2334 |
| types-old | the same house four to six times in a row | -3173,-2824 / -3060,-2855 / -860,-3397 / -1073,-2915 / -1038,-2898 / -1479,-3388 |
| trees | trunks and pits beside the wall, not at the curb | -1176,-3063 to -1179,-3199, west walk of Southport; in reality they stand in beds at the curb |
| joints | a piece of fire stair hangs alone on a side wall | -1362,-3602 / -1038,-2898 |
| fences | a trunk in the line of a site fence | -1188,-3833 / -1170,-3833 |

## The large plain ones

All of `plain.py southport 100` and `plain.py wrigleyville 100` were looked at. Without a page on purpose, because the drawing by hand or by rule is right: Hotel Zachary, Addison and Clark, offices on Waveland, Metro, the stations, the rooftop houses on Waveland and Sheffield, 3658 N Clark, 3747 N Clark, 3485 N Clark, 3839 N Clark, 3637 N Southport, Catherwood Apartments, and houses built since 2024. Still to do: 368 m2 at (412,-2274), 24 m high with a swimming pool on its roof in the photo from the air, belongs to the athletic club at 3212 N Broadway; 3401 N Janssen and 2211 W Roscoe, where a page finds no house of its own; 3343 N Halsted, black brick, seen by the street camera, page missing; 3700 N Sheffield (above).

## For LOG.md

- Large blocks of flats in Southport, Roscoe Village and Wrigleyville: year, size and use from public records; brick, windows and roof edge are what such a house has here, not what this one has.
- 3600 N Southport is shown as a building site with one floor standing; how far it is in December 2026 is guessed.
