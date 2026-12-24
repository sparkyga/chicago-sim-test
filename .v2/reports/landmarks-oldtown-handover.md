# landmarks-oldtown: hand-over

Branch `claude/v2-landmarks-oldtown`; the code is up to `acb88f6`, which passes `tsc`. Commit 25e5b5d does not compile (Playboy mansion), the next one repairs it.
The common branch was merged only at the start. Scores are my own, from pictures; "after" is provisional, one or two rounds instead of three.

| Place | Before | After | Reference | Faults left |
|---|---|---|---|---|
| stmichael | 5 | 8.5 | photos | archangel looks rough; seen before the last colour change only |
| secondcity | 5 | 8.5 | photos | corner building and red block are freer than the club itself |
| zanies | 5 | 8 | one night photo | upper wall, door side guessed |
| steppenwolf | 3 | 8 | photos | back and sides plain |
| playboy | 5.5 | 8 | no photo | architecture guessed; ground floor windows flickered, moved 4 cm, not looked at again |
| archbishop | 5 | 8.5 | photo from the north-east | west and south sides guessed; 19 chimneys kept, a few moved |
| surgical | 6 | 8 | partial photo | houses on both sides got a stone ground floor only |
| charnley | 4 | 8 | photo | trees hide the loggia; I cleared one spot, result not seen |
| ambassador | 5 | 8 | photos | real top steps back, ours is a plain box |
| esquire | 6.5 | 6.5 | text only | untouched. One source calls the front brick, ours is limestone |
| biograph | 3 | 8.5 | photos | bulbs glow white at night, real neon is red |
| lincolnhall | 5 | 7 | no photo | front invented |
| kingston | 4.5 | 7.5 | text: orange front, lit orange awnings | rest invented |
| oldtownschool | 4.5 | 8 | text: "The Aldine", 1896, turret | layout invented |
| pequods | 4.5 | 7.5 | text: brick, blue awning | whale and layout invented |
| depaul | 3 | 8 | photos of the student center only | Cortelyou Commons is from memory; notch of the student center not seen after the last change |
| orchardoz | 6.5 | ? | photo of Dorothy | all four now on pale blocks with plates: NOT LOOKED AT YET |
| massacre | 5 | 7 | facts only | gate and plate not seen close up |
| Sedgwick, Armitage | 5 | 7 | photos (Sedgwick) | blocks over the sign removed since, not seen again |
| Fullerton | 6.5 | 6.5 | photos | untouched |
| Clark/Division, North/Clybourn | none | 8 | photos | new, scenery only, no trains |

## Where things are (`src/landmarks/exteriors/`)
- `arches.ts` helpers: ring, fill, lancet, corbels, quoins, planks, lantern, arcade, opening. `stages.ts` theatres and clubs, also `skin()` (new material over a mapped wall).
- `stmichael.ts`, `wells.ts` (Second City block, Zanies, tobacco shop, OLD TOWN gate), `goldcoast.ts`, `depaul.ts`, `subway.ts`. Oz is in `parks.ts`.
- `trains/station.ts`: `classic()` dresses ALL houses with look 'brick' or 'old', so also Diversey, Wellington, Southport, Irving Park and others.
- Registered in `exteriors.ts`. `fronts.ts`: new arrival points for biograph, secondcity, depaul.
- Trap: `k.wall()` and `k.at()` move the shared drawing frame. Call `.frame()` on the first place again before drawing on it.

## Measurements worth keeping
- Biograph: the front is 46 m long and 9.1 m high, the theatre is its south-east end (z -14.3 in the frame of the wall), alley to the right.
- Second City block, in the frame of `k.wall(1253.6, 946.4, 1253.1, 910)`: turret house 20 to 10.5, club 10.5 to -1, red brick -1 to -18.2. +z is the reader's left.
- Steppenwolf: the mean of its corners is 104.4, 832.7 (needed for `clear` with buildings). Mansion lowered with `cut(1730, 1431, 20.2)`.
- Stairs at Clark/Division come from the map: 1531,1805 / 1548,1805 / 1547,1769 / 1530,1770.

## Photos
`ref` keeps them in /tmp/v2out/ref, which goes with this machine. Good ones: `cat:Saint_Michael's_Church,_Old_Town,_Chicago` 1 4 5 6; `cat:Old Town, Chicago` 153 154 158; `cat:Steppenwolf_Theatre_Company` 1 5; `cat:Biograph_Theater_(Chicago)` 2 6 10 11; `cat:Archbishop's_Residence_(Chicago)` 1; `wiki:James_Charnley_House` 1; `cat:Ambassador_Chicago` 2 7; `cat:Sedgwick_(CTA)` 10 12; `cat:Clark/Division_(CTA)` 1; `cat:North/Clybourn_(CTA)` 1 4; `cat:DePaul_University,_Lincoln_Park_Student_Center` 3 4; `cat:Oz_Park` 2.
None found for Lincoln Hall, Kingston Mines, Pequod's, the Playboy mansion in Chicago, the school on Armitage (the one on Wikipedia is Lincoln Avenue), Esquire.

## Tests, on the code of `acb88f6`
- Passed: fronts 7/7, visit 11/11, pins 5/5, city 6/6, people 5/5, seams 15/15.
- FAILED: street 9/10, "feet are on the ground 1: -1792,-557". Far from my places, but not compared with the common branch.
- `exteriors.cjs`: first 10 checks ok, then the browser was closed by the interruption. The fronts that hold, roofs and signs are unchecked.
- Not run: data.test, the other headless suites, fit, walls, trains-*, and triangles, draw calls and build time. St. Michael and the Ambassador have the most geometry.

## Plan
1. Look at everything marked "not seen", by day and night and from the arrival points. 2. Finish `exteriors.cjs`, run the rest, measure the budgets.
3. Esquire, Fullerton, stepped top of the Ambassador, red neon at the Biograph. 4. Merge the common branch, write the report with one sheet before and after (the V1 pictures have to be taken again from 96b2a0b), hand in.
Proposals: map entries for the two subway stations and the Old Town gate; something to do at the Biograph (follow Dillinger's way to the alley).
