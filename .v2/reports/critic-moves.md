# Critic "moves": everything that moves, with one pair of eyes

What I did, on 24 December 2026 from 14:30 to 15:55 UTC, desktop only: about 270 moments of the game measured picture by picture, about 60 film strips looked at, five short films from the real game in third person (jogging, sprinting on sand, off a bike, a jump, sitting down on a bench in snow). `critic-moves/before-after.jpg` shows four of the repairs.

## A tool that stays: faults by numbers

`node tests/tools/strip.mjs x --faults [--crowd] scene:hawkfar emote:clap ride:bike:off …` draws nothing and prints a line for each: joints that jump from one picture to the next, elbows and knees folded too far or the wrong way, arms in the trunk or the head, heads turned too far, feet that slide or sink into the ground, the rest pose, frozen figures. `--crowd` measures everybody within 9 m of the player as well. `--who x,z[,seconds]` films one person out of a crowd. The meter itself is `tests/sim/faults.mjs`.

A fault it prints is worth a look, not always wrong. Known false alarms: feet of people in a moving train or on a vehicle; the hips of riders when a train sets off; knees while jumping; the first two pictures of a jog.

## Mended, by weight

| What | Before | After |
|---|---|---|
| Hands flashed back for one picture to what they had been told on an earlier walk, whenever somebody walked on after a pose of a game (`avatar.ts`; seen in basketball and at the crates) | 98 cm in a picture | 5 cm |
| One glided to a thing in a crouch with still feet: bottle, records, drum, record table, newspaper, the end of the record hunt, two ladders. New `Avatar.arrive(dt, pose)`: real steps while `root` is on the way, then the pose | bottle 56 cm, record 42 | 8, 7 |
| Ballhawk: free hand across the face while running for a fly ball, glove arm that flipped, both arms flipping after a catch, the ball shown through the face | upper arm 150 degrees in a picture | 15 in the last run of `hawkfar`; other balls below |
| Climbing over a wall: the thigh snapped as the foot came up under the hips. The foot now goes round the side, and hands take longer to let go | 92 degrees in a picture | 26 to 35 |
| Rebound in basketball and at the crates: arms down from overhead in one picture | 125 degrees | 28 |
| The swing: hands beside the shoulders and not at the chains, elbows flipped | 127 degrees | no fault |
| The sweeper: left forearm inside the chest | 9 cm deep | under 3 |
| Hands from behind the back to the front went through the body (two ways of waiting) | 8 cm deep | no fault |
| Clapping: knees gave way within one picture at every clap | 21 degrees | no fault |
| Sitting down in the ballpark and the halls took 0.15 s | | about 0.5 s |

New checks: two in `figure`, one in `made`. The one for hands that flash back and the one in `made` fail on the code from before; the one for steps compares with and without them. The other repairs have no check of their own, only the numbers above.

## Open, by weight, with proposals

1. **Ballhawk, dives and stops.** After a dive the feet slide up to 58 cm while getting up, and a hand still jumps by 80 to 114 degrees in a picture. When one runs on after a catch the feet slide 27 to 47 cm. Proposal: let the way of the body in `hawk/legs.ts` follow from the recorded movement, not from a curve of its own.
2. **Strikeout, ground balls.** One bends down to the ball while still running at 5 m/s, and the feet slide (45 cm in one strip, 1.15 m in another). I tried bending later (029ec7b7) and took it out again: then the hands are not down when the ball comes. Proposal: real steps under the bent trunk, or brake earlier for balls that leave the time.
3. **Crates and basketball, after a shot on the run.** The player still rolls while the figure stands for the shot; when both meet again the feet slide 40 to 58 cm within 0.2 s. Proposal: `arrive` in `courts/doll.ts`.
4. **Getting on and off** the hovercraft, helicopter, plane and goat: a forearm passes 5 to 9 cm deep through the trunk for about 0.15 s, mostly hidden by the vehicle. Proposal: one more key for the hands in the plans of `game/ride`.
5. **Out of the water:** the first 0.2 s from swimming to hanging at the edge are abrupt (75 degrees at the thigh in a picture).
6. **Volleyball:** under a high ball the face points up to 79 degrees upward, trunk and neck together. In the strips it looks right from the side, a little far from the front.
7. **Golf:** at the end of a drive the hands lie against the ear, 3 cm too deep. I tried other places, which was no better, and left it.
8. The scenes `parade` and `parademark` of the strip tool do not start ("they do not follow"), on the common branch as well. I have therefore not seen the band march, only standing at the lake.

## Good

Normal walking, jogging, sprinting, starts, stops, turns, stairs and curbs; all 19 ways of walking; the gestures, also when one walks off in the middle; volleyball; benches. By numbers only: tennis, and steady riding on ten vehicles. Of the passers-by, neighbors, audience and riders of the L within 9 m, few had any fault, and those were small.

## Not looked at

The rats and other animals (the suite `gaits` passes), fishing beyond the numbers for the people around it, first person, touch, phones, and whether several people move in step.

## Tests

No full headless run: 50 suites in all, chosen near the changes.

- On this branch with the common branch of 15:21 in it: gaits, steps, made (32/32), people, kit, company, moves, figure (16/16), bags, lawn, riding, rides, volley, tennis, swing, strokes, benches, cards, booth, parade, fishing, extra, dryer, thirteen, batting, atbat, softball, slips, stones, meet, zero, street-player, wedding, derby, both, odds: all pass. For most of them `strikeout.ts` still had the change I have since taken out; the file is now that of the common branch.
- Before that merge: seats, halls, hawk, bottle, records, hoops, ballpark, falls, walk, over-land, crates, echo: all pass. Not run again after it.
- **july 34/35:** "Eddie says nine things in their order" fails. It fails the same way on the common branch at 36ffd2ff without my work. I have not looked for the cause.
- **lakeview:** 22/22 on the last run. Three runs before it on this branch failed one check each, every time another one, and always one that measures time; two of them had other suites beside them, one ran alone. The common branch passed both times I ran it. I touched nothing it builds, but the limits are close on a machine like this.
- `tsc` clean. In the browser: `gestures` 26/26. `shaders.cjs` was not run, because nothing about rendering changed.
