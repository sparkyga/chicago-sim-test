# Hand-over: landmarks-lakeview

State when the first session stopped. Everything is on this branch and `npx tsc --noEmit` is clean. "Before" and "now" are my own scores, 0 to 10, from single looks at pictures. The strict last round against the photos has not been done.

| id | before | now | what it is now, what is still wrong |
|---|---|---|---|
| vic | 4 | 8.5 | after two photos: cream arches, paired columns, black canopy with red lines, square sign |
| briar | 4 | 6.5 | **guess**: brick stable with carriage arches; no photo found; hay door and arches are invented |
| schubas | 5 | 7.5 | from text: 1903, German Renaissance, two-tone zigzag brick, two globes, pink neon; gable shape guessed |
| alphonsus | 7 | 7.5 | green copper spire in two stages; photos also show a balustrade and stairs in front, not built |
| athenaeum | 3 | 6.5 | **guess**: 1911, buff brick, stone porch; no photo found, colour and windows unknown |
| terracotta | 6 | 7 | 1048 now buff with stepped gables (text), 1054 red; low walls; 1057 and 1059 across the street not built |
| brewster | 3 | 8 | whole building redrawn: brown granite, turrets, three bays, black top floor |
| lathrop | 3 | 7 | brick skins on 3 of the blocks, arcades instead of a colonnade, lawn over the bare earth in the map; other blocks still in map style, orange strip partly visible |
| wieners | 5 | 8 | brown metal roof edge, brick, round sign, pole sign with bulbs; the arrival spot is still half hidden by the house next door |
| birds | 6 | 7 | fence, reeds, boxes, log; new arrival spot not looked at |
| totem | 4 | 8.5 | redrawn after the photo, iron fence |
| signal | 6 | 7.5 | dark granite block, arm raised; new arrival spot not looked at |
| aidsgarden | 6 | 7.5 | rays in the paving, boulders; ginkgo grove missing; figure itself only recoloured |
| alarm | 5 | 7.5 | green bronze, flared pedestal, four incised panels |
| dogbeach | 5 | 7.5 | mapped fence with two gates standing open |
| belmontharbor, diverseyharbor | 6 | 7.5 | cruiser as fourth kind of boat, club houses, comfort station; docks untouched; club house looks are guesses |
| elks | 7 | 8 | dark and rose marble, white niches with pediments, olive coffers; real coffers are octagons, spandrel mosaics missing |
| goethe | 4 | 8 | dark bronze, foot on a rock, eagle on the knee, inscription |
| hamilton | 5 | 8 | plain red-brown block, open coat, hat in hand, hedge |
| dewes | 3 | 8 | grey stone instead of red brick, mansard inside the measured 14.5 m, iron balcony |
| northpond | 5 | 7 | reeds, prairie, landing, turtles, rustic shelter, warming house |
| notebaert | 3 | 8 | redrawn after photos: glass hall, limestone stack, butterfly house, green roofs; birdwalk bridge missing |
| totl | 5 | 7.5 | brown brick piers all round, windows along the ridge; no photo found |
| Diversey, Wellington | 7 | 7.5 | light blue strip, street numbers on the name boards; **station houses at street level unchanged, no photo found** |

## Files
- `exteriors/facades.ts` Vic, Schubas, Briar, Athenaeum: skins in front of the mapped walls. Helpers `arch`, `pane`, `quoins`, `dentils`.
- `exteriors/houses.ts` Brewster, Dewes, Terra Cotta Row, Nature Museum, Theater on the Lake, Lathrop. Helpers `edges`, `mass`, `spread`.
- `exteriors/shore.ts` dog beach, birds, North Pond, shelter, warming house, club houses, comfort station.
- Changed in place: `statues.ts`, `harbors.ts`, `churches.ts` (spire), `wieners/stand.ts`, `wieners/signs.ts`, `elks/inside.ts`, `elks/stone.ts`, `trains/plans.ts`, `trains/station.ts`.

## Traps
- All places of a group share one drawing frame. After making a second place, call `.frame()` on the first before drawing on it again.
- `kit.wall(a, b)` faces the side (-(bz-az), bx-ax). Outlines from `look.py ring` ("outline") run the right way round.
- `clear(… buildings)` only drops a building whose corner average is inside. `g.world.cut(x, z)` drops whatever stands on the spot.
- `pipeline/look.py` also needs `pyproj`, which `.v2/setup` does not install.
- Brick reds come out much stronger in the game than their hex value.

## Measurements (metres above the ground, probed in the game)
Vic 16, Briar 10.5, Schubas 8.25 (x -1133 to -1118) then 5, Athenaeum 17.25, Brewster 36, Dewes 14.5.

## Photos
`ref`: cat:The Vic Theatre, cat:Brewster Apartments, cat:The Wieners Circle, wiki:Kwanusila, wiki:A Signal of Peace, cat:Goethe Monument (Chicago), cat:Alexander Hamilton Statue (Chicago, Il), wiki:The Alarm (Boyle), wiki:Francis J. Dewes House, cat:Chicago Nature Museum, cat:Exterior / Interior of Elks National Veterans Memorial, cat:St. Alphonsus Church, Chicago, wiki:Diversey station, wiki:Wellington station (CTA).

## Tests
- Passed: sim `fronts` 7/7, `visit` 11/11, `pins` 5/5, `falls` 12/12, `slips` 5/5, `halls` 36/36; browser `exteriors` 18/18, `neighbors` 37/37.
- These ran **before** the last commit (new spots for `birds` and `signal`, colours, lawn, trees). Run `fronts`, `visit` and `exteriors` again.
- `wieners` 17/18: "a teleport in the middle of a bite leaves nothing behind" fails. It failed in both runs on this branch and passed in the one run on the old code (96b2a0b), so this branch probably broke it. Cause not found; the only changes there are in `wieners/stand.ts` and `signs.ts`.
- Not run: the full headless set, `data.test.mjs`, `trains*`, `fit`, `halls` in the browser. No new suite written.
- Cost: each group builds in at most 11 ms in Node, at most 32,000 triangles and 4 meshes.

## Next
1. Look at the last commit: birds, signal, aidsgarden, notebaert at night, lathrop lawn. 2. Fix the `wieners` failure. 3. Raise what is below 7.5. 4. Merge the common branch, all suites. 5. Final report with one before/after sheet.
