# Animals: handover (branch `wt/animals`, commit dd5fc6c)

State: V1 is judged, tools stand, the core of a new engine is begun. **The game itself is unchanged**: nothing uses `src/anim/puppet.ts` or `steps.ts` yet.
Baseline: `node tests/sim/run.mjs animals zoo` 28/28 and 3/3; 0.24 ms for 43 animals at the beach; at most 12,537 triangles. `tsc` passes. No browser suite was run.

## How V1 works
- City (`src/landmarks/animals/*`): `Bird`/`Critter` in `moves.ts` write 28 angles per animal, `shader.ts` bends the skin on the graphics card, `skin.ts` draws all looks of a body plan instanced (near 24 + far 150 birds, 7 + 40 beasts). `band.ts`, `flock.ts`, `pond.ts`, `wild.ts`, `garden.ts`, `flight.ts` decide what they do.
- Zoo (`src/landmarks/zoo/*`): `Beast` in `rig.ts` has joints on the CPU, matrices in one texture per zone (`Herd`); `motion.ts` poses, `stances.ts` postures, `life.ts` behaviour, `furred/hoofed/feathered.ts` shapes, `kinds.ts` habits.
- Goat: stiff parts, `game/models.ts:296`, `game/vehicles.ts:360` (ridden), `hunt/goat.ts:48` (standing free). Biscuit, the one dog on a leash: `neighbors/things.ts:125`, a statue whose head and tail turn.
- There are no cats, raccoons or dog walkers in the game, although the brief names them. Swans are a zoo kind (`feathered.ts:45`).

## Faults (from V1 strips; slide is the median per stance)
City contact is guessed from foot height (below 10 to 12 % of the hip), so those numbers are upper bounds and include some swing. Zoo: below 2 %.

| Kind | Fault | Where | Shows / seen |
|---|---|---|---|
| pigeon | feet run on a sine, slide 10 cm; steps of 6.7 cm instead of about 10; head bob is a shift of the whole head, not held in space; neck breaks with a sharp edge when preening and sleeping | `moves.ts:82, 95, 74, 75` | strong / always |
| gull, goose, mallard | slide 14, 36, 19 cm; goose neck kinks into a zigzag when preening and asleep; no weight shift | same | strong / often |
| sparrow, cardinal | hop without crouch or landing, feet leave the ground line | `moves.ts:85` | medium / often |
| all birds in the air | wing is a plate that swings up and down: no fold on the way up, no jump at takeoff, legs only swing at landing, body bobs with the head | `moves.ts:110` | strong / often |
| ducks, geese afloat | glide, no paddling, no wake, tail-up without feet | `moves.ts:98`, `pond.ts` | medium / often |
| squirrel, rabbit | bound floats too high (3 to 6 cm; real flight of 0.1 s gives 1 to 2 cm), slide 2 to 6 cm, worst 17 | `moves.ts:195` | strong / often |
| rat | same formula, fore and hind out of order | same | small / rare |
| coyote | slide about 60 cm at walk and trot, 13 at run; hind leg has no stifle | same, `beasts.ts` | strong / rare |
| all zoo quadrupeds | legs have two parts: hoofed ones lack elbow and stifle, cats, dogs and bears lack wrist and stifle; back is one stiff piece; heads of thighs show as lumps | `parts.ts:30`, `motion.ts:85` | strong / often |
| giraffe, camel | walk like the horse (lag 0.25) instead of nearly pacing; slide 4.5 and 6.1; no neck swing; giraffe grazes without spreading its forelegs | `motion.ts:29, 115` | strong / often |
| gorilla, chimp, macaque | same order as a horse; apes use the diagonal one; flat hands, no knuckles; gorilla slides 9.1 | same, `furred.ts:85` | strong / often |
| zebra, rhino, cow, deer | slide 4.3 to 5.0; neck joint makes a step at the withers when grazing | `hoofed.ts` | medium / often |
| polar and black bear, lion | polar slides 6.1; no roll, no shoulder blades; lion's head looks like a dog's | `furred.ts:5, 38` | medium / often |
| kangaroo | slides 23.8 cm per hop; no five-legged walk | `motion.ts:85` | strong / some |
| ostrich, flamingo, chicken | slide 3.9, 2.4, 1.1; chicken's head is not held still | `motion.ts` | medium / some |
| penguin | feet and roll have nothing to do with the way (no step found) | `motion.ts:151` | strong / some |
| swan, seal | swan's neck lies flat on the water when feeding; seal is a stiff body with a waving tail | `stances.ts`, `life.ts:294` | medium / some |
| goats | hip joints only, no knees, gallop from a phase table | see above | strong when ridden |
| all | turn on the spot by spinning (`life.ts:251`), lie down in one ease, no gait but the walk in the zoo | | medium |

## Decided
- One engine on the CPU for all animals; matrices go to a texture, as in `Herd`. The city keeps instancing and its folded/open wing shapes, but its shader reads two matrices per vertex instead of bending. All 28 posture numbers go.
- Feet are locked in the world while they carry; body height, roll and spine follow from where the feet are and how much each carries (`load`, `ahead`), so starts, stops and turns come out right by themselves.
- Legs: shoulder blade, upper, lower, cannon, foot. Hind legs fold like a pantograph. Apes, bears, squirrel, rabbit, raccoon walk on the whole foot; birds bend at the ankle.
- Necks as a curve of fixed length from the breast to the head, one joint per ring. The head has a goal in space: held still (pigeon, chicken), muzzle to the ground, bill to a feather.
- One skin from rump to poll instead of body plus neck. Tail and ears on lazy springs. Breathing swells the chest.
- Far animals update every 2nd to 4th frame. Budgets stay (under 1 ms, 25,000 triangles in the city; 120,000 and 35 calls in the zoo).

## Built
- `tests/sim/film.mjs` (drawing board, PNG, letters), `tests/sim/strips.mjs`: `sheet(file, rows)` side and three-quarter rows, foot paths, bars of who carries; `steps(frames)` gives slide, share on the ground, order of landing.
- `.v2/tools/animals-before/run.mjs city1|zoo1 outdir`: all V1 strips again (takes V1 from commit 91ce124), `montage.py` puts several on a page.
- `src/anim/puppet.ts`: bones, `turn`, `aim`, `limb` (reaches with 2 or 3 segments). Compiles, **never run**.
- `src/anim/steps.ts`: feet for 2 or 4 legs, gaits by speed. Smoke test with a dog of 0.5 m: slide 0.00 cm; walk LH LF RH RF, trot in diagonals, gallop LH RH RF LF; 1.5, 2.0, 2.7 strides a second at 1.2, 3 and 7 m/s. **Fault: turning on the spot** goes wrong (0.5 strides a second, hind feet 0.43 m from home, on the ground only 13 to 29 %): `arm` uses only the forefoot and the stride for turning is too long.

## Plan
1. Fix the turn. `src/anim/quad.ts`: hips and chest from the feet, legs, neck curve, tail, ears, postures. Try it on the coyote with strips.
2. `src/anim/fowl.ts`: walk with held head, hop, waddle, swim, wing cycle with folding, takeoff, landing. Longer hidden legs in `birds.ts:102` ff. (pigeon reaches 5 cm of step now, needs 10).
3. City: `skin.ts`/`shader.ts` to matrices, then pigeon, gull, goose, duck, squirrel, rabbit, sparrow, rat, coyote; wakes; behaviour in `band.ts`, `flock.ts`, `pond.ts`, `wild.ts`.
4. Dogs on a leash beside passers-by (only read `walkers.all`: `p.x`, `p.z`, `vx`, `vz`; "street" is rewriting that file), Biscuit, then cat and raccoon.
5. Zoo: new legs and necks for all 27 kinds, gaits by kind (lag: horse 0.25, dog 0.18, bear 0.17, giraffe and camel 0.1, apes 0.7), lying down and getting up (cattle rise hind end first, horses front first).
6. Goat ridden and free, carousel poses (`carousel.ts` `carve` uses `apply`, `rest`, `freeze` and joint names `fr1` … `hl3`).
7. Suites with slide under 1 cm and footfall order, strips after, browser pictures, report.

## Traps
- `film.mjs` cuts heads off when `high` is too small; give each row its own.
- Turned models: `a = yaw + π/2`; pitch is front up, yaw to the left, roll right side down.
- All looks of a city body plan must have the same number of vertices and triangles, or `Skins` throws.
- `tests/browser/animals.cjs:62` expects 11 kinds of wildlife; new kinds change that and the journal.
- `farm.ts` (milking) and `carousel.ts` depend on fixed poses of cow and mounts. `zoo.ts` finds the lion with a mane by `triangles > 2000`.
- `figure` replaces `render/people.ts`, `free` may touch pens and climbing, `riding` later poses the rider on the goat: keep the saddle at the height in `vehicles.ts:65`.
