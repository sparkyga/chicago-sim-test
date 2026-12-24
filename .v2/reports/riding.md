# riding: people on vehicles, and vehicles in motion

Branch `claude/v2-riding`. Pictures beside this file: `riding-strips.jpg` (bike, scooter and moped in strips), `riding-before-after.jpg` (version 1 and version 2 from the same place), `riding-eyes-water-snow.jpg` (first person, out of the water, snow).

## What is there

| File | What it does |
|---|---|
| `src/game/ride/feel.ts` | `Feel`: what a rider feels of the vehicle, once a frame; `Spring` |
| `src/game/ride/craft.ts` | `Craft`: one per vehicle. `move` turns its parts, `sit` fills the pose of whoever rides |
| `src/game/ride/<id>.ts` | model, moving parts, rider and the way on and off, for bike, scooter, moped, cab, bus, hotdog, boat, jetski, swan, hover, heli, lcar, goat; `cockpit.ts` for the seaplane |
| `src/game/ride/rider.ts`, `transit.ts` | the player's figure: running up, getting on, riding, getting off, first person |
| `src/game/ride/flair.ts` | vehicles that appear out of nothing, tyre tracks, rubber on the street, warm exhausts |
| `src/render/cabin.ts` | who sits in the cars of the traffic, worked out in the glass by the shader: no triangles, no draw calls |
| `tests/sim/riding.sim.mjs` | the suite `riding` |
| `tests/sim/riding.mjs` | moments for strips: `node tests/tools/strip.mjs out.png ride:bike:sprint`; names in `WHATS` |
| `.v2/tools/ride/` | `pic.cjs` pictures and films from the game, `first.sh` first person on every vehicle, `cost.cjs` what the people in the traffic cost, `notes.md` how it is built |

## To know when you use it

- A vehicle obeys from the first moment. Getting on and off is only drawn; nothing waits for it.
- A new vehicle: a class that extends `Craft`, with `plan` (the way on and off), `hop` (what one does when it appears under one; `null` for being in it at once), `half` (if one has to walk round it), `wet` and `swim` if it floats. `gaze` and `brow` settle the eyes in first person.
- `swim` is new: the way in for somebody who comes swimming. From a dock `plan` is used as before.

## New in this last part

- Out of the water one climbs aboard: hands on the edge, a pull, the belly over it, the legs last. Before, one shot up 1.5 m in 0.12 s and stood on the rim. Boat, swan, jet ski, seaplane.
- The kick stand of the bike ends at the ground; it went about 3 cm into it.
- The strips `left`, `right`, `hard` and `swing` are ridden on open ground. On the street the vehicle ran into something after a second, and the strip showed that instead of the bend.

## Decisions

- `hover` is a hovercraft with a seat and a wheel, not a hoverboard. The brief asks for a surf stance; the pilot sits and leans. A board would be a new vehicle.
- The scooter is an e-scooter, as in version 1: one kick to start, then the motor takes over and both feet stand on the deck.
- The rider looks where the vehicle goes, not where the camera looks.
- Climbing out of the water takes 0.78 to 0.88 s, near the upper end of the brief's 0.4 to 0.9.

## Tested

Suite `riding`, 17 checks, all pass, on d81a9afd in one run and on the final merge a1566f32 in two halves at the same time. Browser suite `ride` again on the final merge: 21/21. Numbers from the final one, except the last row:

| | |
|---|---|
| Hands from what they hold, feet from what they stand on, at most, over start, bends, sprint, hop, braking and backing | 1.7 cm (helicopter), 1.9 cm (goat; the moped had 1.9 in an earlier run) |
| Pedals of the bike | 66 to 91 turns a minute |
| Wheels against the way covered | off by 0.0 % |
| A foot on the ground at a stop | moves 0.0 cm |
| On / off, with the few steps to it | 0.48 to 0.93 s / 0.35 to 0.72 s; the plans themselves take 0.4 to 0.9 s |
| Out of the water: fastest rise of the hips | boat 5.3, jet ski 4.3, swan 5.5, seaplane 7.2 m/s |
| Own eyes from the own body / the vehicle | at least 13 cm / 21 cm |
| Rider and moving parts | 0.14 to 0.38 ms a frame with three suites running at once, 0.08 to 0.23 with less going on; the limit of the check is 0.6 |
| People in the traffic, same picture with and without them, 844 x 390, software rendering | street 0.3 %, a car close by 1.9 %, a car that fills the picture 4.8 % |

New checks: out of the water one pulls oneself up with a hand on the vehicle and does not leap; the kick stand rests on the ground (within 1.5 cm).

Browser: `ride` 21/21, `rides` 10/10, `phone` 47/47, `walk` and `hands` without a failure, `street` 18/20 (below). In `ride` the check of the bike in the lake began on a five metre strip out in the water; it begins on the beach again. What it checks is the same.

The full headless set ran once, 98 suites, in two parts because it takes about an hour now, on the state after 28687dc4; the common branch moved on meanwhile and was merged again, and after that I ran `riding` and the suites named below, not the whole set. 79 passed, 19 had a failure. What my branch changed in `src` against the common branch was `src/game/ride/*` only. Compared with the common branch before my part (e14062df):

- Fail there the same way: `airraces` (Gold Coast slalom: "Go there" ends where only fishing is offered), `bloomingdale` (Leavitt blocked at -2695, 673), `green`, `grounds`, `halls`, `hawk`, `hall` (one of its two failures), `over-gates`, `meet-shows`, `plane` (3 m of air under a bridge at -1697), `traffic`. The other failure of `hall` (a way out of court 1) I saw only here, once; it is on foot.
- By chance: `dogs` failed 2 of 3 times here and 2 of 5 times there. `street` in the browser misses 18/20 on both, with one check the same (vehicles left behind after 14 jumps) and one that changes.
- `over-gates`, `meet-shows`, `meet`, `seats` and `soak` pass on the merged state d81a9afd.
- Not compared, and nothing in them rides: `odds`, `river`, `stations`, `stones`. Their builders should look.

## Weak spots, for LOG.md

- Into the seaplane out of the water: 3.3 m up in 0.93 s with the way to it. The hips rise with up to 7.2 m/s. That is quicker than a person; slower would break the limit of the brief.
- A climb is made for the still vehicle. If one drives off at once, the hands stay with the vehicle and the figure is carried along while it still climbs.
- People in the traffic are drawn by the shader and only within 30 to 46 m; farther away the glass is dark. They do not get in or out.
- Moped and bike lean about the middle of the wheels, so in a hard bend the edge of a tyre goes a little into the ground (seen in strips, not measured).
- `strip.mjs` draws the goat turned by a quarter, because its body is an instanced mesh on a mount. In the game it is right; look at it with `pic.cjs`.
- All timings come from software rendering and a desktop CPU. Nothing was measured on a real phone.
