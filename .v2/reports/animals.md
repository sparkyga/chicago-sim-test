# Animals (branch `claude/v2-animals`)

State: every animal of the game moves on real bones with feet that stay where they land. City animals, dogs on a leash (new), the 27 zoo kinds and the farm, seals, swans, penguins, the carved animals of the carousel, Biscuit and the goat, ridden and free. There are no cats and no raccoons in the game, and I added none.

Pictures: `animals-city.jpg` and `animals-zoo.jpg` (one stride of every kind, version 1 above, now below), `animals-scene.jpg` (in the game), `animals-street.jpg` (a dog on its leash comes up to a pigeon, which flutters up by itself).

## What was built and where

- `src/anim/steps.ts`: feet. A foot that carries weight does not move. It is lifted, swings to where the body will need it, and lands on its beat. Gait, stride and step rate follow from the real speed.
- `src/anim/quad.ts` four legs, `fowl.ts` birds, `seal.ts` seals; `skeleton.ts` hangs a drawn model on its bones, `puppet.ts` solves legs, `rope.ts` is a neck of fixed length that bends and does not fold.
- `src/anim/view.ts`: how often an animal is posed. All the time close by, less often farther off, every eighth frame out of the picture, and in the city at most 16 a frame beyond the closest ones (8 on a phone).
- Postures: `zoo/stances.ts`, `anim/poise.ts`. How a kind moves: `zoo/manners.ts`, `animals/kinds.ts`.
- Dogs: `animals/breeds.ts` (labrador in three colors, shepherd, beagle, terrier in two), `animals/dogs.ts` (`Dogs`, and `Leads` for leash and collar). `Dogs.post()` gives one to a local; Biscuit is one of them. Their people walk with the engine like everybody else: `Person.led` in `render/people.ts` is new, a hand that something outside has hold of.
- Birds in somebody's way: `flock.ts` sends a single one up at the last moment, a few steps far, while its flock goes on. Before, people walked over pigeons that were too slow.
- Goat: `hunt/billy.ts`. Saddle, stirrups and reins ride on its back, the rider follows the saddle (`Going.saddle` in `game/riders.ts`).
- Suites `tests/sim/gaits.sim.mjs` and `dogs.sim.mjs`; the squirrel's tree and more lawns in `animals.sim.mjs`. `docs/building.md` says how to add an animal and how to draw strips.
- Tools: `tests/tools/creatures.mjs` (strips, no browser), `.v2/tools/animals-look.cjs`, `animals-film.cjs`, `goat-film.cjs`, `squirrel-climb.cjs` (pictures in the game), `.v2/tools/animals-before/run.mjs pairs outdir` (before and now for every kind).

## What was wrong in version 1

Shows: 3 at first sight, 2 on a second look, 1 only in a strip. Seen: 3 on every walk, 2 in parks and at the lake, 1 in one place or at one hour.

| kind | behavior | what was wrong | shows | seen |
|---|---|---|---|---|
| people's dogs | walk | there were none | 3 | 3 |
| pigeon | walk | feet slide 10 cm a step, legs like scissors, head does not stand still | 3 | 3 |
| pigeon, sparrow | peck, preen | body tips like a plank, neck breaks into balls | 3 | 3 |
| sparrow, cardinal | hop | floats, feet never stand | 2 | 3 |
| all birds | takeoff, landing | no jump, wings are boards, legs hang | 2 | 3 |
| gull | walk | slides 14 cm a step | 3 | 2 |
| goose | walk, graze | slides 36 cm a step, neck a stiff pipe that folds at the breast | 3 | 2 |
| mallard | walk, dabble | slides 19 cm a step, no tail-up dive | 3 | 2 |
| squirrel | sit, climb | sits like a person, clings to the bark without touching it | 2 | 2 |
| rabbit | run | slides 11 cm, hind feet do not reach past the front feet | 2 | 1 |
| coyote | walk, run | slides 61 cm a step | 3 | 1 |
| every hoofed animal, cat, dog and bear of the zoo | walk | feet land in the order of an ape (left hind, then right fore), each stands for only 20 to 40 % of a stride and slides 2 to 6 cm | 2 | 1 |
| giraffe, zebra, cow, deer, camel, goat, pony | graze | neck folds at the withers, muzzle hangs above the grass | 3 | 1 |
| lion, wolf, bear | lie down, get up | blends from one posture into the other, feet slide | 2 | 1 |
| gorilla, chimp, macaque | sit, eat | hands hang in the air, slide 9 cm (gorilla) | 2 | 1 |
| kangaroo | everything | hops for every step, slides 9 to 24 cm, never on its hands | 3 | 1 |
| ostrich, flamingo | feed, preen | bill stays far above the ground, neck bends backward like a hook | 3 | 1 |
| penguin | walk | rolls from side to side and slides, no real steps | 3 | 1 |
| seal | swim | only the end of its tail wags | 2 | 1 |
| swan | feed | neck lies flat on the water | 3 | 1 |
| polar bear, otter, beaver | swim | float on the water instead of in it | 3 | 1 |
| goat | ride | four sticks that swing, stiff in the air | 3 | 1 |

Faults of my own and of the session before me that strips and tests brought up, all corrected: hocks bent past straight; tails, chins and folding hooves in the ground; hooves drawn on edge; too few steps at a run (15 to 35 % fewer than real animals of that weight); the kangaroo's thigh through its back; open eyes in sleep; ears turned the wrong way at a gallop; squirrels with legs a yard long when they took hold of a tree, and belly outward on the way down; small dogs with legs stretched by a third at a high curb; carved carousel animals that were not drawn at all.

## Numbers

- Slide of a foot while it stands, median per step, version 1 and now at the same speed: pigeon 10.2, gull 14.1, goose 36.1, mallard 19.0, rabbit 11.4, coyote 61.1, kangaroo 8.8, gorilla 9.1, camel 6.1, polar bear 6.1, cow 5.0 cm; now 0.0 cm for all kinds, the worst single step 1.3 mm (a rat). To hold a foot the joints of a leg give by at most 1.3 % of the height of the hips on level ground (`gaits`).
- Steps a second at a trot and a gallop, counted as the feet land: the city's animals and the dogs are at most 5 % off the curves for real animals of their weight (after Heglund and Taylor 1988). A check in `gaits` allows 10 %. I could confirm the powers of the weight in the abstract of that paper. The factors are from memory, the table is not freely available. The zoo's animals only walk; made to run, giraffe, pig and rhino would be 11 to 26 % off. The goat one rides is faster than any goat and not part of this.
- Cost, processor time a frame on this machine: city 0.25 to 0.35 ms for 35 to 55 animals once it has run for a few seconds (version 1: 0.08 to 0.1), 0.45 to 0.8 ms right after arriving at the beach (limit 1); zoo 0.2 to 0.45 ms for 12 to 39 animals (version 1: 0.24 to 0.5). So the city's animals cost about three times what they did, the zoo's the same.
- Triangles, zoo: at most 113,265 of 120,000 in `zoo-budget` (farm). On a grid of 616 places over the whole grounds at most 119,193, on the common branch 118,492 with the old animals. The peaks come from the zoo's guests: 17,000 to 50,000 near the macaques, depending on who is there. The animals add about 2,000 to that. City: at most 13,785 of 25,000.

## Tests

Last state (common branch up to `e14062df`), only what is near the change: `tsc` clean, `data.test.mjs` 14/14. Headless `animals` 28/28, `dogs` 10/10, `gaits` 12/12, `zoo` 3/3, `zoo-walls` 17/17, `rides` 11/11, `steps` 95/95, `figure` 14/14, `kit` 66/66. Browser `animals` 12/12, `hunt` 19/19. These fail the same way on the common branch without my changes: browser `ride` 20/21 (a bike in the lake), `street` 19/20 (vehicles left behind after 14 jumps), `neighbors` (lines of four of them). Headless `street` shows one to three odd moments a run on both branches, different ones each time.

Full round one merge earlier, at `7dcaa84`, with the common branch at `444f462`:

- `npx tsc --noEmit` clean, `data.test.mjs` 9/9. Headless 76 of 82 suites in one run, among them `animals` 28/28, `dogs` 10/10, `gaits` 12/12, `zoo` 3/3, `zoo-walls` 17/17, `rides` 11/11, `steps` 94/94, `kit` 66/66.
- The other six: `goat` and `tennis` (games) failed beside other suites and pass alone. `benches`, `hall`, `hawk` and `tinker` fail on the common branch without my changes too, with the same numbers.
- Browser: `animals` 12/12, `ride` 21/21, `hunt` 19/19, `zoo` 14/14, `zoo-budget` 5/5, `zoo-phone` 4/4, `zoo-rides` 18/18, `street` 20/20, `neighbors` 37/37, `figures` 6/6, `sound` 8/8, `murmur` 7/7.
- `animals`, `sound` and `murmur` broke off in their sound part: the new music player asks for something that sound drawn offline does not have. One line in each suite puts silence in its place.
- After a big merge the running game server can go on serving an old module. `street` and `sound` showed an error in a station that way, until `game-down; game-up`.
- `street` counts triangles, limit 60,000, and that depends on the traffic: ten measurements each gave one above the limit here (62,108) and one on the common branch (62,912, at `8027a30`).
- `kit` missed a time limit of 50 µs in two earlier full runs. Alone it takes 19 to 29. This branch does not touch what it measures.
- `animals` failed once in a full run: a pigeon at 22.2 m/s, limit 22, when it joined its flock from far off. Corrected in `flight.ts`: birds now join no faster than they can fly sideways.
- `dogs` passes with ten different seeds on the last state (18 before the last merges), `gaits` with five (`SEED=2 node tests/sim/run.mjs gaits`). The streets differ from run to run, so one seed proves little; the many seeds brought up the curbs, corners, turns and companions.
- `animals` failed by chance now and then, others saw it too. Four causes, all dealt with: another flock came down in view while the player looked away from the goose (the check now has only one flock); no rabbit was out (the check looks up to ten times); a squirrel stood on the road for a moment (it now keeps to the sidewalk, also when it swings wide, and takes no trees at the curb); "a pigeon in a wall" was a pigeon under a passer-by, because people close to the player are solid (it now flutters up). Counted at the two places where it had been seen: before, 1 squirrel in 60 arrivals in the park, 4 pigeons in 810 and 1 squirrel in 270 at the station. Now nothing in 840 arrivals.
- Changes to checks in `animals.sim.mjs`, besides goose and rabbit: "Animals stand on the ground as it is drawn" wants to see more than 15 of them; once there were only 6, so it now visits its three lawns twice. The limit of 2 cm is the same. The squirrel's check also looks at its legs now.

## Decisions

- Poses are worked out on the processor and sent as bones. The old shader poses are gone.
- Feet decide, the body follows. Whoever writes behavior only says where the animal is, what it does and what it looks at.
- One person in five walks a dog in the streets, two in five in the parks, at most 7 dogs at a time (3 on a phone). People with bags or trays have none. Two who walk together have it on their free side. Nobody takes one into a shop, to a bench or onto a bus (one condition in `street/walkers.ts`); before, the dog vanished at the shop door.
- Who has a dog keeps walking with the engine of `mover.ts`. A pose of their own would have left them out of it, and their feet would have been the only ones to slide. So only the hand with the leash is solved on top.
- Horses, deer and camels rest a hind foot now and then. Grazers move on by a step or two with the nose down.
- Large zoo animals get their fine shape from farther off than small ones. That pays for the new bones.

## For LOG.md: still wrong or only approximate

- A small leaf of skin shows at the shoulder for about a second when hoofed animals get up.
- Haunches of lying cattle and horses are flatter than real ones.
- No animal sleeps on its side.
- Down from a curb of 16 cm the leading paw of a small dog hangs in the air for about three frames, until its body has followed. A real one hops.
- When a house corner or a passer-by holds a dog up, its leash can be too long for a moment: 7 cm at most in the last ten runs. The suite allows 15.
- At a dead run the joints of a squirrel's legs give by about a centimeter for single frames.
- A kangaroo leaves the ground with its knees still bent; a real one stretches its legs further.
- Beyond about 15 m the bones are worked out every second frame. Seen from there a walking foot trembles by about one pixel.
- Nothing of this has been tried on a real phone, only in the phone suites.

## What others must know

- "street": the leash hangs on `walkers.all` (`p`, `vx`, `vz`, `scale`, `mate`, `way`) and on `people.hand(p, i)`. A dog's person has `Person.led` set as long as the dog is there, and nobody with `led` goes on an errand.
- Whoever changes the size of people far away: dogs shrink with their person through `p.scale / who.scale`.
- `Model.legs` for vehicles is gone; a vehicle that is an animal has `Model.beast`.
- The two new suites take about 35 s together.
- Animals out of the picture are still drawn, as before: the check on the beach counts them.
