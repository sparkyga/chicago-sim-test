# Riding: how it is built (work notes of the builder "riding")

Rules of thumb
- Vehicles obey at once. The figure catches up: getting on and off is only drawn, it never holds up the player.
- Everything a rider touches is exact (`exact`, no easing): grips, pedals, wheel rim. What is loose hangs on springs.
- Shared files get hooks only. Other builders change vehicles.ts, garage.ts, game.ts: plane + race (Hull, Flight), free (exit spots, boats), animals (Billy the goat, `saddle`), street (traffic, car bodies), figure (avatar, tread).

Files
- `src/game/ride/feel.ts`   Spring, Feel: what a rider feels of the vehicle, once a frame, from how it moved and what the driver wants.
- `src/game/ride/craft.ts`  Craft: one per vehicle. Moves its parts (`move`), fills the pose of whoever rides (`sit`). Helpers for bars, pedals, steering wheels.
- `src/game/ride/<id>.ts`   model, parts and rider of one vehicle.
- `src/game/ride/rider.ts`  Rider: the player's figure on a vehicle, getting on, getting off, the eyes.
- `tests/sim/riding.mjs`    moments of every ride for strips: `strip.mjs out.png ride:bike:start`.
- `tests/sim/riding.sim.mjs` numbers.
- `.v2/tools/ride/pic.cjs`  pictures and films from the browser; SITE=http://localhost:5174/ for version 1 (worktree of origin/main in $OUT/v1tree, served on 5174).

Decisions
- `hover` is a hovercraft with seats and a wheel, not a hoverboard. The brief asks for a surf stance; the pilot sits instead and leans.
- Left foot goes to the ground at a stop, the right one if the last lean was to the right.
