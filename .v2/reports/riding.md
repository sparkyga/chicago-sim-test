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

RESULTS

## Weak spots, for LOG.md

- Into the seaplane out of the water: 3.3 m up in 0.93 s with the way to it. The hips rise with up to 7.2 m/s. That is quicker than a person; slower would break the limit of the brief.
- A climb is made for the still vehicle. If one drives off at once, the hands stay with the vehicle and the figure is carried along while it still climbs.
- People in the traffic are drawn by the shader and only within 30 to 46 m; farther away the glass is dark. They do not get in or out.
- Moped and bike lean about the middle of the wheels, so in a hard bend the edge of a tyre goes 1 to 2 cm into the ground.
- `strip.mjs` draws the goat turned by a quarter, because its body is an instanced mesh on a mount. In the game it is right; look at it with `pic.cjs`.
- All timings come from software rendering and a desktop CPU. Nothing was measured on a real phone.
