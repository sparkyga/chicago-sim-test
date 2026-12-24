# moves: recorded human movement, the engine that walks, hand-made moves

Branch `wt/moves`, last commit `8a87859`. Part 1 (the library) has its own report, `reports/moves-1.md`.

## What is there

| File | What it does |
|---|---|
| `public/data/moves.bin`, `src/anim/clips.ts` | 80 recordings, 195 s, 228 KB. Built by `pipeline/moves.py` from `data/raw/moves` |
| `src/anim/mover.ts` (with `gait.ts`, `foot.ts`, `quat.ts`) | `Mover`: walks, runs, stops, turns, jumps, lands, stands around |
| `src/anim/moves.ts` | `move([...])`: a movement from a few key poses. All that a key can hold is explained at the top of the file |
| `src/anim/keys.ts` | `Keyed`, the same code under the name the games use |
| `src/anim/made.ts` | `sitDown(h)`, `standUp(h)`, `getUp()`, `climb(h)`, `laugh()`, made with that tool |
| `tests/sim/steps.sim.mjs`, `walker.mjs`, `made.sim.mjs` | the suites `steps` and `made`, and the paths that a test figure walks |

`docs/building.md` has it for builders: "People" (which kind of movement to take) and "The movement engine".

## How to use it

**A recording.** `clip('salsa')` gives a movement. On a passer-by: `person.motion = clip('bow')`; one that does not loop is taken away when it is over. On the player: `avatar.update(dt, 'ride', 0, { motion: { motion: clip('bow'), t } })`.

**Moves made by hand.** `new Keyed(keys)` for a game that decides itself how time passes (`THROW.at(T)`, and `THROW.ball`, `.tool`, `.grips` after it). `move(keys)` for anything else; a key there only says what changes. `yours.faults()` names what no body can do.

**The engine.** The player and people close by have it already. For a figure of your own:

    const M = new Mover(seed);
    Object.assign(M.go, { x, y, z, yaw, vx, vz, ground: true, floor, style: 'stroll' });   // every frame
    M.update(dt);                                                                          // M.body is the pose

Give it the speed the figure really has. It finds starts, turns and stops by itself. `STYLES[style].pace` is the speed at which a way of walking looks natural. `M.play(motion, { upper: true })` puts a gesture on top, `M.adopt(body)` goes on from any pose.

**Look at it** before the browser: `node tests/tools/strip.mjs out.png --sides side,quarter clip:salsa path:stairs scene:stop`.

## For "acting" and "riding"

Ways to stand (loops): `idle` shifts the weight, `idle_look` turns slowly to look at something beside it, `idle_hips` has the hands on the hips, `idle_crossed` the arms crossed, `idle_cold` draws them in and shivers, `idle_wait` brings the hands together in front of the body and swings the arms. `idle_wait` is the nearest there is to talking with hands.

Once: `wave`, `point`, `cheer` (arms up), `safe` (an umpire's sign, both arms out), `scratch` (hand to the head, turns away), `watch` (looks at the wrist), `drink`, `pickup` (from the ground), `bow`, `stretch`, `yawn`. Loops: `clap`, `traffic` (one arm up, the other waves cars on; also good for somebody who explains with big gestures).

Dances (loops): `groove` bounces easily from side to side, the one for a crowd at a concert; `salsa` small steps to and fro; `twist` low, with much hip; `cabbage` circles both arms in front; `egyptian` angled arms; `pony` from foot to foot.

Down and up again:
- On a chair: `sitDown(h)` and `standUp(h)`, `h` is the height of the seat. The hips end 0.35 m behind the place where the figure stood. The mode `sit` has them above the place itself, so move the person back by that much when you change to it; height and posture are the same.
- On the ground: the gesture `sit` ("Sit down") goes down, `getUp()` begins in its last pose and comes up in 1.7 s. `getup_back` and `getup_front` are recordings of somebody who gets up from lying on the back or the front, 5 to 6 s.
- `climb(h)` goes up on something 0.5 to 1.1 m high. Its `root` says how far the figure has got; whoever plays it has to move the figure.

Not recorded: leaning on something (mode `lean`), telephoning (mode `phone`), talking with hands, sitting, anything on a vehicle. Those are key poses or a `Pose`.

Ways of walking: stroll, jaunty, heavy, tired, old, sad, careful, hurried, cold, carry (a box), and for fun zombie, sneak, march, kicks, wild, swagger, strut, rope (arms out, as on a tightrope), crouch.

## Decisions

- Hips, trunk and arms come from the recordings, mixed by speed at the same moment of the stride. Feet are kept apart: one that lands is nailed to the ground of the world and the leg is solved to it.
- A stride goes on with the way that is covered. When somebody stops there is no more way, and the free foot hung in the air for up to 0.4 s. Now the engine sees from two pictures where a speed leads (the game lets it run out with 14 a second) and stands at once, with steps that take their own time.
- `Keyed` and `move` were two tools for the same thing. They are one now. The old suite of `Keyed` runs unchanged.
- The speeds of the player stay. Limits of 28 to 60 m/s² for speeding up and braking made nothing reliably calmer, and stopping from a sprint took up to 0.40 s instead of 0.26.
- `rig.ts`: one line of `Body.solve` reads by index and not by destructuring, which made an iterator for every bone. Same numbers.

## Tested

- On the last commit, 8a87859: `steps` 94/94, tsc clean. The run of the other suites on it was stopped before it had printed a result, to save usage.
- On 960fa7a, before the last merge of the common branch: `steps` 94/94, `made` 31/31, `moves` 8/8. After that only the header comment of `mover.ts` changed on my side.
- On 8027a30: also `people` 5/5, `figure` 12/12, `volley` 26/26, `lawn` 11/11. One merge earlier: stones, bags, meet, seats, both, falls, slips, rides, street, street-player, visit, derby, batting, atbat, fishing, courts, halls, all passed.

- Stopping, at 24 moments of the stride each: from a jog, a run and a sprint the free foot stands after 0.15 s at most (before: 0.62 to 0.68), from a walk after 0.33 (0.55). Both feet stand after 0.47 to 0.66 s, for somebody who is led and stops dead after 1.03.
- Feet that carry slide 0.0 to 0.3 cm on all paths at 60 pictures a second.
- 5,760 ways to begin (every way of walking, direction, speed, on the ground and in the air).
- The checks for stopping, for a key that is tapped, for all ways to begin and for tools in the hand fail on the code from before or on code broken on purpose. Those for circles and for getting up were not tried that way.
- Cost: about 4 to 6 µs for a walking figure and picture, 10 to 20 µs for a hand-made pose. Garbage of a walking figure: 1.3 KB a picture, before 2.3.
- In a browser: gestures 8/8, walk 7/7, start 15/15, figures 5/6, on commit 8027a30. The one that fails counts triangles: a passer-by with everything they could wear has 2,352, the limit is 2,300. I changed no shapes; figure has a commit with leaner people (cbb4469).

## Weak spots, for LOG.md

- The brief asked for no garbage at all. 1.3 KB a picture are left, single numbers that the browser wraps when they go from one function to another. Neither speed nor garbage of the whole was measured in a browser.
- A key let go for only 2 to 5 pictures is rougher at some moments of the stride than it was before the new stopping.
- At the take-off of a jump a leg stretches by about 30 degrees within one picture, because the game lifts off within one.
- At 15 pictures a second a foot can slip up to 3.7 cm for one picture in a sprint, at 20 up to 1.5.
- Turning round at full speed is hard on the joints (up to 2,250 degrees a second): the game changes the speed by 1.5 m/s from one picture to the next.
- Stairs: toes dip up to 5 cm into the edge of a step for a few pictures. Whoever walks off a roof has the rear foot up to 22 cm in the edge at first.
- Hips rise and fall 5.5 to 6.6 cm in a jog. The brief wanted 4 to 5, meant for walking, where it is 1.7 to 4.5.
- The sprint is not recorded; it is made from the fastest run. In `idle_hips`, `idle_crossed`, `idle_cold`, `clap`, `drink` and `scratch` the hands were put in place afterwards.
- Nothing in the game uses `made.ts` or the recording `roll` yet. The laugh is quiet.

## Pictures (`reports/moves/`)

`stopping.png` (from the game, from behind and from the side), `starts-turns-stairs.png`, `circles.png`, `hand-made.png` (chair down and up, up from the ground, climbing, laughing), `library-for-acting.png`.
