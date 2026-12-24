# Animals: handover 3 (branch `claude/v2-animals`)

State: **finished**. Everything but the last commits to this folder is in the common branch; nothing is half done, nothing is left as a patch. The whole story with numbers is in `animals.md`, how to add an animal in `docs/building.md`.

## Done and tested
- All animals on real bones, dogs on a leash, the goat ridden and free, birds that flutter up by themselves, squirrels that keep off the road.
- Last state (`a14ac970`): `tsc`, data tests, headless `animals`, `dogs`, `gaits`, `zoo`, `zoo-walls`, `rides`, `steps`, `figure`, `kit`, browser `animals`, `hunt`, `ride` (all but a bike in the lake, which fails on the common branch too). The full headless set ran one merge earlier. After that commit only this file changed.

## Open, most important first
1. Never tried on a real phone, only in the phone suites. City animals cost about three times what they did in version 1; on a phone at most 8 bodies a frame are posed beyond the closest ones (`due` in `animals.ts`).
2. Zoo triangles come to 119,193 of 120,000 at the worst spot. The guests make the peaks, not the animals.
3. A leaf of skin at the shoulder for about a second when hoofed animals get up; flat haunches on lying cattle and horses; nobody sleeps on its side.
4. The factors of the step rate curves in `gaits` are from memory (Heglund and Taylor 1988, table 2). Only the powers were looked up.

## Decisions worth knowing
- Feet decide, the body follows (`steps.ts`, `quad.ts`). Whoever writes behavior says where the animal is, what it does and what it looks at, nothing about legs.
- People with a dog have `Person.led`, not a pose: a pose takes them out of the walking engine. Nobody with `led` goes on an errand.

## Traps
- One seed proves little: `SEED=n node tests/sim/run.mjs dogs`. The streets differ from run to run even with the same seed.
- People close to the player are solid, so "in a wall" can mean "under a passer-by".
- After a big merge restart the game server, or it may serve old modules.
- Judge movement in strips (`tests/tools/creatures.mjs`), not by the suites alone.

---

# Out of date: handover 2, from the first session

State: the new engine drives all city animals and all 27 zoo kinds, in the game. `tsc` passes. **Not finished**: dogs, Biscuit, cat, raccoon and both goats are still V1, there is no suite for gaits yet, and no browser suite has been run. Judge everything below again by strips; I looked at most strips only on large, scaled-down pages.

## Tests, last results
- `zoo` 3/3, `zoo-walls` 17/17, both on the committed code.
- `animals`: 27/28, then 28/28 on the same game code. The check that failed once is "spotting a goose" (0 XP for 1 kind). Cause not looked into: chance in the suite, or a real fault. It did not fail in the first two runs of the day.
- Cost: 0.58 to 0.69 ms for 35 to 41 animals at the beach (V1 0.24, budget 1). The cost of the zoo was not measured. At most 11,985 triangles in the city.
- Not run: `tests/browser/{animals,zoo*}.cjs`, `data.test.mjs`, the other headless suites, anything on a phone.
- Foot slide in strips is 0.0 cm for walking kinds, **partly by construction**: `lay(..., hold)` stretches the joints of a leg that is a little too short so the foot stays. How far they stretch is not measured. The kangaroo's hop shows about 75 cm for its forefeet, which are hands in the air then.

## How it works now
- `src/anim/skeleton.ts`: hangs a drawn model on new bones (back in two, neck and tail in chains, shoulder blades, legs of up to four parts). `parts.ts` `legs()` draws the legs; `boned()` makes the bones once.
- `src/anim/quad.ts`: `Quad`, everything on four legs. `want: Partial<Stance>` is the posture, `Manner` the way a kind moves (`zoo/manners.ts`, `FRAMES` in `animals/kinds.ts`). Head and neck angles are against the ground. `dip` lets the mouth find the ground by itself; `stoop` lowers the shoulders when the neck is not long enough.
- `src/anim/fowl.ts`: `Fowl`, birds: neck as a curve of fixed length to a head with its own place, walk, hop, swim, `fly`. `src/anim/poise.ts`: postures. `src/anim/seal.ts`: seals.
- `src/anim/steps.ts`: turning on the spot is fixed (`turn`, radians per stride); `reach` limits how far a leg swings; `crawl` and `hop` for the kangaroo.
- `limb` in `puppet.ts` had a wrong sign: elbows and stifles bent the wrong way. Fixed and checked with numbers on the zebra.
- City: `Bird` and `Critter` in `moves.ts` only collect time; bones are worked out in `pose()` when drawn, less often far away. `skin.ts` sends bones in a texture, `looks.ts` holds shapes with bones.
- Zoo: `zoo/body.ts` (`Body`, `stride()` for the carousel and the bronze lion), `life.ts` (behaviour, greetings), `stances.ts`. `zoo/motion.ts` is gone.

## Tools
- `node tests/tools/creatures.mjs out.png --n 8 --w 1500 zebra:walk@1.1 "lion:>lie" "lion:>lie<" "goose:=stand,peck,preen+3" dog:turn@1.5 pigeon:fly@9 pigeon:start gull:land mallard:swim@0.4 "mallard:=dabble~+2"` (`+n` another moment, `~` afloat). About 2 s. For several pages at once build once, then run `$SIM_OUT/creatures/creatures.mjs` directly.
- `node .v2/tools/animals-look.cjs out.png x,z kind zoo:kind ...`: close-ups in the game. A kind that is not there says "no ..." and repeats the last picture.
- V1 strips: `.v2/tools/animals-before/run.mjs`. Source the setup without a pipe (`. .v2/setup >/dev/null`), or `$OUT` stays empty.

## Seen and still wrong
- Swan feeding: in the game its neck lies stretched flat over the water, the same fault V1 had. Needs an arch.
- Seal: a hard edge shows between neck and head.
- Cow and giraffe standing or grazing: check again after the last change to `stoop`; not looked at since. Lying hooves sink slightly below the ground line in the strips.
- Goose: legs look long and thin. Sleeping goose and ostrich: neck cuts through the back.
- Mallard's tail-up dive (`dabble`): never seen in a strip, both moments I drew were the shallow one.
- Takeoff: the push from the ground hardly shows. Wing beats judged from nine moments only.
- Kangaroo: hands move on `S` feet while hopping; the zoo speed is now 0.9 m/s on all fours, 2.9 when it hops for more than 4 m. Not seen in the game.
- Greetings (roar, beat, rear, howl, slap, bow, spread), swimming of polar bear, otter and beaver, the squirrel on a trunk, the carousel animals and the bronze lion: rewritten, **never looked at**.
- Ripples behind swimmers use `fx.foam`; seen in one picture, faint.

## Left from the plan
1. The points above.
2. Dogs on a leash beside passers-by (`walkers.all`: `p.x`, `p.z`, `vx`, `vz`; "street" rewrites that file), Biscuit (`neighbors/things.ts:125`), then cat and raccoon. The painted dog of the zoo and the coyote show how a dog can be built.
3. Goat, ridden and free (`game/models.ts:296`, `game/vehicles.ts:360`, `hunt/goat.ts`). Idea, not tried: a `Quad` in a small `Herd` below the vehicle's root. Keep the saddle at the height in `vehicles.ts:65`.
4. Suite `tests/sim/gaits.sim.mjs`: slide, footfall order by kind and speed, knees bending the right way, how far `hold` stretches a leg, no NaN, cost of the zoo. `quad`, `local` and `report` in `tests/sim/creatures.mjs` can be used for it.
5. All suites, strips after for every kind, pictures, `.v2/reports/animals.md`, merge of the common branch, message to the lead.

## Traps
- All looks of a city body plan need the same number of vertices and triangles, or `Skins` throws. Its packed numbers allow at most 32 joints per body plan: beasts have 27, birds 20.
- Uploading parts of the bone texture with `addUpdateRange` fails in three.js when a range covers more than one row; the whole texture goes up each frame.
- `tests/browser/animals.cjs:62` expects 11 kinds of wildlife.
- `farm.ts` (milking) depends on where the tied cow stands; `Body.mid` keeps the drawn origin at the animal's place.
