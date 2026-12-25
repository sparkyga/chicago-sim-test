# Movement, looked at by a critic

Branch `claude/v2-night-motion`. Sheet: `night-motion.jpg` (from the game itself, with keys, before and after at the same moments). Filmed from the usual camera, the side and the front: jog, sprint, walk on the stick, starts, stops, turns, jumps, stairs, curb, slope, sand, a minute of standing, a minute of jogging, bench, bike, jetpack, swimming, ladder, vaults, batting, basketball, stones, and people on Clark Street.

## The twenty worst things, by how often one sees them

| | What was wrong | Measured before | Now |
|---|---|---|---|
| 1 | Jogging from behind, the back is a board | shoulders dip 2° | 7°; they turn 18° instead of 11° |
| 2 | Every stop ends in a straddle and stays there | feet 35 cm apart | 25 cm |
| 3 | Hands on hips after nearly every stop once one has jogged for a while | a plain jog was enough | only after a long sprint, and then not every time |
| 4 | Fists are carried before the chest, elbows stuck to the ribs | elbow 95 to 129° | 78 to 118°, the arm swings 40 % farther |
| 5 | Whoever stands on sand, snow or ice crouches | knees 33° | 20° |
| 6 | Hands hang in front of the thighs | | at the sides |
| 7 | A turned head tips over to the shoulder | tilt 3 to 6°, up to 11° | 1 to 1.5°, up to 4° |
| 8 | A start, above all backwards, folds the body in half | | leans by speed |
| 9 | Everybody stands with both feet exactly in line | 2 cm | each their own way, 0 to 13 cm, one foot turned out |
| 10 | Walking: stiff trunk, low over the leg that stands | shoulders turn 5° | 9°, hips half a centimetre higher |
| 11 | A minute of jogging is one loop | | strides differ, and every 14 to 38 s something small: brow, watch, neck, arms shaken out, a look back, a sneeze |
| 12 | Arms crossed or hands on hips twice within half a minute | the same pose under two names | nothing like the last five; four new ways to stand |
| 13 | A leap hangs in the air like a statue | | legs and arms change in flight |
| 14 | Jumps on the spot with arms like a scarecrow | | one arm leads, elbows bent |
| 15 | Down the stairs the heel flies up behind | knee 124° | 112°, still much |
| 16 | Whoever sits down sits like for a photograph | | a little lower, one foot ahead, the first change sooner |
| 17 | Under the jetpack nothing moves | | legs and trunk sway, a leg is drawn up now and then |
| 18 | Riders of bike and scooter are stiff above the hips | | shoulders answer the pedals, weight shifts on the deck |
| 19 | Whoever throws a stone stands frozen in the lunge for a second | | not mended |
| 20 | People at a red light stand inside each other | 0.15 % of all moments, up to 5 s | not mended |

## Decided

- The recordings stay. The livelier trunk lies on top of the plain walk and the jog; walks with a recording of their own get less of it, a sprint nothing.
- Small things on the way are only for the player (`Mover.idles`). People of the street have theirs from `doings.ts`.
- See them with `strip.mjs pass:brow pass:shake pass:back`.

## Numbers

Cost of a figure, best of six runs, against the first commit of this branch, with everything that others merged in between: standing +6 %, walking +9 %, jogging +8 %, sprinting +6 %, stop and go +8 %. On a machine with other work the numbers swing by far more than that. Keys answer as before: nothing that moves the player was touched.

Suites on the merged state: `steps` 114/114, `figure` 16/16, `made` 32/32, `moves` 8/8, `landings` 6/6, `walk` 9/9, `bodies` 14/14, `company` 9/9, `people` 5/5, `passersby` 10/10, `strokes` 11/11, `gaits` 12/12, `seats` 5/5, `riding` 17/17, `rides` 11/11, `benches` 14/14. In the browser `figures` 6/6, `phone` 59/59, `gestures` 26/26. No check was changed.

Two failures that are not from here, both seen without my changes as well:
- browser `walk` 6/7, "nobody gets far past the edge": in the east the runner stays 835 m short of it. The same numbers at the first commit of this branch.
- `street` now and then, "vehicles do not touch": two cars at -2593, 814 (Milwaukee side), also on the common branch at c9b437cc. The suite draws other traffic each time; I saw it in 4 of 6 runs with my branch and in 1 of 5 without. No code of traffic or of where people walk was touched here and I found no way from a figure to a car, but the counts are lopsided enough to say so: whoever owns the traffic should look at that corner.

## Weak

- Down the stairs people take two steps at a time at a walk, so knees stay very bent.
- 19 and 20 above.
- The street is quiet: at most places I tried, none or one person within 40 m. That is the setting for speed, not movement, but it is why one sees so little of what people can do.

## For LOG.md

- Figures: shoulders turn and dip while jogging and walking, stops end with the feet under the hips, heads stay level when they turn, nobody crouches on sand. Everybody has a stance of their own, there are four new ways to stand, and the player does small things on a long run.

# Second look, on the common branch at 9ed61462

Sheet: `night-motion-2.jpg`. The same scenes as before, and stairs at a walk, a throw to its end, a group at a red light, scooter, jetpack landing, a wave on the run; and every small thing on the way together with a stop, a jump, a turn, a sprint, a corner and a look to either side (231 combinations, by numbers), and every idle broken off by a start or a jump.

What the others did since holds: one foot on every tread at a walk, throws that end, a red light where five people stand in five places and none looks like the other. Side by side with my last commit I found nothing that had become worse.

Of the twenty from above, 15 (heels down the stairs, at the speed of the game), 19 and 20 are done now, by others.

## The five worst, mended

| | What was wrong | Measured before | Now |
|---|---|---|---|
| 1 | Up the stairs one seems to float. The feet were right: the soft dark under the player lay level, stuck in the step ahead and hung in the air behind the heels | | it lies under the foot that carries, along the slope on a hill, and is gone while both feet are in the air |
| 2 | Turning round, the body folds to the side: the back bent about the hips, and those are turned by up to 70° | chest 39° over | 27° |
| 3 | A look back while the camera is turned to the same side: an owl | head 118° against the chest | under 82°, the measure of `faults.mjs` |
| 4 | Walking, the hand that comes forward passes in front of the belly at every step | | beside the thigh |
| 5 | Whoever waves on the run does it with a dead second arm and a stiff back, for a gesture took all of the upper body | | an arm the gesture does not need goes on running, the back goes on turning |

2, 3 and 5 are what two movements on top of each other had spoiled.

## Cost of a figure against d0c2adcb, all of the night

**+5 %** (all five ways of moving together, middle of twelve rounds each, taken in turns on a quiet machine; +6 % on the best round of each). One by one: standing +1 %, walking +7 %, jogging +10 %, sprinting +1 %, stop and go +7 %. Single rows swing by about five points from one measurement to the next: walking was between +1 and +11 % on its best round. My first hand-in alone was at +16 to +20 %; the gait builder has won most of that back since. Only the movement engine is measured (`Mover`), not drawing.

## Suites

Green with these changes: `steps` 119/119, `figure` 16/16, `moves` 8/8, `made` 32/32, `people` 5/5, `landings` 6/6, `walk` 9/9, `bodies` 17/17, `company` 9/9, `passersby` 17/17, `strokes` 11/11, `gaits` 12/12, `rides` 11/11, `riding` 17/17, `seats` 5/5, `street` 10/10. Browser: `figures` 6/6, `phone` 59/59, `gestures` 26/26. No check was changed. `riding` had failed once on its time measurement while a dozen programs ran, and passed alone.

After the last merge (common branch at b20da193) again `steps` 119/119, `figure` 16/16, `people` 5/5, `company` 9/9, `passersby` 16/16 (the suite has one line less now, from the others), `moves` 8/8, `bodies` 17/17, `street` 10/10, `benches` 14/14. On 9ed61462 `benches` had been 11/14, with and without my changes; that was the map and is mended there.

## Weak

- Whoever begins to run out of "hands behind the back" pulls a hand through the hip, four pictures long, 5 cm deep.
- In the first quarter of a second of a start backwards the body still leans a good deal.
- The scene of the light is one corner, Belmont and Clark. Rain, night and snow I did not film again.
