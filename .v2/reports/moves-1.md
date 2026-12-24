# Moves, part 1: the movement library is usable

On the common branch. `public/data/moves.bin` is 227 KB: 80 clips, 195 s. (The branch contains `wt/figure` f39e8e3, for the strip tool.)

## How to use it

```ts
import { clip, clipNames, ready } from './anim/clips';   // loading starts with the import, `ready` settles when it is there
const c = clip('walk13');            // before loading, or with a wrong name: a figure standing still, nothing breaks
c.sample(t, body); body.solve();     // writes hips and q
c.length, c.loop, c.speed, c.runs    // speed: m/s over the ground, for gaits
c.root(t, [x, z, turn])              // travel since the start, for clips with c.travels
c.steps, c.on                        // footfalls [time, 0 right | 1 left]; when each foot carries
```
Gaits are one stride, right foot foremost at 0, left at half, so any two can be mixed at the same part of the stride.

- **Plain walk and run** (one person at every speed): walk06 walk10 walk13 walk16 walk20 jog (2.8) run (3.3) fast (4.0) sprint (8.6 m/s)
- **Styles**: stroll jaunty heavy tired old sad careful hurried; for fun: zombie sneak march kicks wild swagger strut rope crouch; carry (both arms hold something in front)
- **Standing** (loops): idle idle_look idle_hips idle_wait idle_crossed idle_cold
- **Gestures**: wave point clap cheer safe (the umpire's sign) traffic scratch watch drink pickup bow stretch yawn
- **Jumps and falls**: jump hop leap (one foot, long) leap_two (lands on both) roll duck getup_back getup_front
- **Starts, stops, turns**: start_run stop_run stop_run2 start_walk stop_walk turn_left turn_right (90 degrees on the spot) cut_left cut_right (90 degrees at speed)
- **Dances** (loops): twist cabbage egyptian pony salsa groove
- **Sport**: dribble shoot freethrow layup box_stance punches lunge_punch kick jacks squats toes

`pipeline/moves.py` makes all of it (`.venv/bin/python pipeline/moves.py name …` tries single clips without writing). How it works is at the top of `moves_fit.py`, `moves_gait.py`, `moves_piece.py`.

## What the recordings turned out to be

The published fit clips joints: a thigh never goes back more than 20 degrees, a knee never below 1, the right upper arm never hangs closer than 27 degrees from the body, and every actor got the same bones. Played as they are, feet slide and jerk 3 to 5 cm at every push-off. So trunk, head, arms and the flight of the feet come from the recording; what feet do on the ground is built anew (heel, flat, ball, toes) and the legs are solved again.

## Checked

`reports/moves/check.txt` has the numbers per clip. Slip of a standing foot: 0.0 cm in all 26 gaits. Knees never bend the wrong way (least 4 degrees), elbows neither. Hips rise and fall 2 to 3.5 cm walking, 4 to 7 cm running. Fastest joint 400 to 990 degrees a second (sprint 1,580), no spikes. Loops of standing and dancing meet within 0.6 to 9 cm per joint, blended over 0.25 to 0.6 s.
Strips: `reports/moves/walk-run.png`, `styles.png`, `standing-gestures.png`, `jumps-dances-sports.png`, `hands-corrected.png`.

## Not in the recordings

No sprint (made from the fastest run by hand, after what is known about sprinting), nobody sits down on a chair, climbs a step, shrugs, laughs or throws. Those will be hand-made moves with the tool of part 2. `idle_crossed`, `idle_cold`, `clap`, `drink` and `scratch` are recordings with the hands put where they belong.

## For the lead

`pipeline/requirements.txt` now has `h5py`; it is already in the shared `.venv`, but `pipeline/build.sh` will install a new one the next time it runs, because the list changed. The credit line is in `README.md` and in the settings page.
