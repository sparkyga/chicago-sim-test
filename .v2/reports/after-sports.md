# The games, played for minutes

Branch `claude/v2-after-sports`. Sheet: `after-sports.jpg`, from the game itself: a jump shot, a drive and a ball hit back at the pitcher, the same moments before and after, and the four ways to miss a pitch.

A bot now plays every game for as long as one likes (`tests/sim/plays.mjs`), and the new suite `games` counts what no body does: feet that slide while they stand, joints that jump from one picture to the next, arms in the trunk, people inside each other. See a moment with `strip.mjs scene:playhoops --from 12 --to 14`.

## The ten that gave it away

| | What was wrong | Before | Now |
|---|---|---|---|
| 1 | Who sets off at a run in another direction than they look drags the first foot. This was the walking engine, so it happened in the whole city | 65 cm | 13 cm (patch, already in the common branch) |
| 2 | Basketball: hands jump to the ball when it is caught, and back | 32 times in 50 s, up to 156° | once |
| 3 | After a jump shot the arm folds up in front of the face and stays there | | long and high until one knows |
| 4 | Pitching at the wall, ballhawk, range, plate: the body moves on, the pose holds on to the feet | 38 to 89 cm | none to 23 cm |
| 5 | Every miss at the plate ends in the same stumble or fall; getting up, both feet slide | | four ways, one foot after the other |
| 6 | The finish of a golf swing goes through the head, hands before the eyes | 1.3 s at every ball | hands beside the ear, club behind the neck |
| 7 | The pitcher runs with folded arms | | arms run along, both hands in front only when the ball comes |
| 8 | Volleyball: hands turn over between two touches | 17 | 3 |
| 9 | Ballhawk: the six at the rail run to one spot and stand inside each other for three seconds; the regulars glide aside and catch with still feet at a run | | side by side in the order they stood; they step, run on while they catch, and give way to each other |
| 10 | Fishing: the wrist flips when the rod goes over the top | up to 98° | none |

The player in 50 seconds, old code (42f4c12b) and new, the same bot and dice:

| | slides over 12 cm (worst) | joints over 45° in a picture |
|---|---|---|
| basketball | 5 (56) → 1 (15) | 32 → 1 |
| tennis | 1 (34) → 0 | 26 → 24 |
| volleyball | 11 (46) → 7 (46) | 17 → 3 |
| pitching | 6 (89) → 0 | 15 → 4 |
| ballhawk, Waveland | 10 (53) → 0 | 3 → 0 |
| ballhawk, park | 9 (59) → 0 | 13 → 0 |
| batting practice | 7 (38) → 1 (23) | 8 → 8 |
| nine innings | 6 (38) → 1 (23) | 9 → 7 |
| 16-inch | 6 (40) → 0 | 9 → 10 |
| range, flags | 10 (58) → 0 | 6 → 3 |
| range, long drive | 0 → 0 | 3 → 0 |
| bags, stones, fishing | 0 → 0 | 0 → 0 |

All games together, 30 seconds each, as the suite `games` measures it (82 s): slides 50 → 11, the worst 76 → 47 cm, jumps 71 → 35, two people standing in one place 1 → 0. The old code fails it.

## Variation

- Basketball: three kinds of legs in a jump shot and three ends of the arm (up until one knows, down soon, leaning along with the ball), never the same pair twice in a row; whoever comes to a ball reaches for it; four ways to wait, hands on the knees only after a run. The regulars take the same shots and are glad now and then.
- Plate: stumble, knee, seat of the trousers, or only a look at the bat.
- Pitcher at the wall: three ways to be glad, three to be sorry, not about every pitch. Ballhawk is sorry when the ball is somebody else's.
- Volleyball, tennis and bags had such things already and keep them. Pinball: hands on the box.

## Decided

- What the ball does, when it leaves the hand, what counts, all timing windows and odds are untouched. Records stay valid.
- Tennis stays as it is: I found nothing there that a player would see.
- There is no skating and no bowling in the game, so nothing to better.
- Runners and fielders: in 110 seconds of softball nobody was inside anybody. The place where it happened was the rail.

## For the conductor

- Ballhawk's first ball: balls that meet a roof or a tree are no longer followed to the gutter, which was most of the work. In 900 rounds on Sheffield Avenue 2.8 s at worst, 3 to 4.9 before. The same balls come out.
- `hawk`, "five minutes of running about": red in about 3 of 100 runs, because time was up in the middle of a jump over a hood. The test lets the jump end now. `tennis`, "Stopping": runs of wins are cleared before.
- `hoops`, "never shoots across the court", was red now and then, with the old code as well: a regular's walk ended after 14 seconds, too short to stroll to the other basket of Clybourn Park, and they threw from where they were. The time goes by the way now: 0 of 180 rounds instead of 5.
- `atbat`: the check that a miss takes the body along knows the new ways and also wants no way twice in a row.

## Weak

- Volleyball: seven slides in 50 s are left, mostly low steps in the sand and the foot that comes under the body after a dive.
- 16-inch: when the batter drops the bat and runs, the back leg still comes round in one or two pictures.
- After a hit the batter watches the ball for four to six seconds without moving at all; the camera is with the ball then.
- The strips and the bot know no snow, no night and no phone. I looked at figures, not at the whole picture.

## Suites

Green on the state merged with the common branch: `hawk` 53, `hoops` 12, `courts` 5, `goat` 5, `crates` 3, `volley` 27, `swing` 20, `atbat` 19, `batting` 25, `nine` 11, `derby` 17, `softball` 23, `strokes` 11, `tennis` 9, `golf` 20, `pins` 5, `bags` 9, `stones` 19, `fishing` 18, `fishing-winter` 30, `pinball` 17, `barber` 45, `games` 18. Browser: `hoops` 17, `softball` 18.
Changed checks: `atbat` (above), `hawk` and `tennis` (their beginning and end, not what they ask for).

## For LOG.md

- Games: hands reach for a ball instead of jumping to it, feet stay where they stand until they step, a shot, a miss, a wait and a good or bad end have several ways each.
- Known, instead of the line about feet that slide by 40 to 58 cm: in volleyball a foot slides now and then after a dive.
