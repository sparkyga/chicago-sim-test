# W2: basketball

For one builder, after the new body and walking engine are in. Read `.v2/README.md`, `docs/building.md`, `src/landmarks/courts/*`, `src/game/{games,locals}.ts`. `w2-courts/` beside this file holds every move as key poses (with strips) and the simulations behind the numbers;
copy it to `.v2/briefs/w2-courts/` in your workspace, its imports expect that place. Yours: `hoops.ts`, `ball.ts`, `hands.ts`, `cue.ts`, baskets, fences and snow in `look.ts`. The tennis builder has `rally.ts`, `tennis.ts`, `figure.ts`, nets and clay.

## V1: 6 of 10

**Stays:** a ball at every court, E picks it up, one walks about freely with it. Hold Space, let go in the gold. Honest ring, board, spin, chain nets. Own hands in first person, the number over the board, marks in the snow, the ball that comes home, the headband at 10.
**Weak:** one move and no round, so nothing to come back for. The record is farmed 2 m from the ring (timing spread 45 ms: median 48 in a row, 2 at the line). The shooter is a post that gets lifted: straight knees, both hands up, then hands on hips. The bounce has nothing to do with the steps.

## Repair first

1. The gold lies. From 6 m its early half goes in 62 %, its late half 94 %; from 6.9 m 47 and 89 %. From afar `shoot()` aims up to 3 cm short of the centre. Aim 4.5 cm past it at every distance: 90/84 and 75/81 %.
2. Third person: ball and head cover the ring at the top of the shot. From the press until the ball is down the camera slides 0.7 m left and 0.3 m up.
3. "Rattled in" stands in the corner while everyone looks at the ring. One word at the ring for 0.9 s (Swish, Glass, Rattled in, Short, Long, Wide); the corner keeps the count.
4. Ring wire 0.011 to 0.018, nets never below 0.6 opaque.
5. Under snow all lines are gone. Keep lines (12 cm to both sides) and the key swept in the paving shader; tennis needs it too.
6. On an upright phone unlock messages cover the game: hold them back while an act runs (`progress.quiet`).

## The shot

Rise 0.68 s, gold ±0.21/d s, as now. More from the same button:

- Space while the ball is still flying to the hands: catch and shoot, rise 0.52 s, gold ×0.85.
- Running at the ring faster than 2.5 m/s inside 3.2 m: layup. Two steps come by themselves, gold ±0.11 s, off the glass. Faster than 4 m/s at a low ring: dunk, ±0.14 s, a short hang.
- Style (`KeyC`): Jump shot; Underhand, rise 0.95, gold ×1.25 up to 5 m; Hook, 0.50, ×0.8 up to 5 m; Backwards, 0.80, ×0.6, facing away, always seen from outside.
- Dribbling: a bounce per step at a walk, per two steps at a run; the hand changes to the side away from a turn (low cross, 0.3 s).

| | shoot | style | put down, leave | view |
|---|---|---|---|---|
| keyboard | Space | C | E | V |
| phone | Shoot (big) | its name | Put down | View |
| controller | A | B | X | Y |

## Three ways to play

**Shoot around**, at every court, no start and no end. Only from 4 m out does a basket add to the run; closer ones keep it alive. Each one makes the gold 4 % smaller, down to 40 %. Old bests stay.

**Five crates.** Beside the court stand milk crates, balls and a folding board (`jobs/signs.ts`): "Five crates. 45 seconds. Best 17." E sets them out: 0.3 s of black, then five crates of five balls stand on chalk numbers 6.0 m from the ring at -75, -38, 0, 38, 75 degrees, the same everywhere, so one record is fair. Three tones. Hold and let go; the next ball comes up in 0.3 s, Space may be down already. After the fifth the feet jog to the next crate and the view turns along (1 s). The last ball of a crate has the city's colours and counts two: 30 at most. The clock is a kitchen timer on the first crate; it ticks the last five seconds and rings. A ball in the air still counts.

**Goat.** Talk to the regular of the court. One calls spot and style, both shoot. If only one scores, the other gets a letter, chalked beside the key; G-O-A-T and you are out. Calls alternate, the regular begins, the gold shrinks 4 % per call, down to half. The regular walks to the spot, chalks an X, says one dry line and shoots; then you get the ball, stand within 0.8 m of the X, the style is set. Your call is whatever you shoot from beyond 1.8 m. Space skips the walking.
A regular's chance: base (table) at 3.5 m, less 0.07 per metre for the weakest to 0.05 for the best, ×0.95 underhand, ×0.85 hook, ×0.7 backwards, ×1.1 for their own style, less 2 % per call. Decide first, then search a release that does it, so the picture is true. A game takes 8 to 14 calls, a minute and a half; a player with a spread of 60 ms beats bases of 0.42, 0.54, 0.65, 0.75, 0.85 in 93, 81, 58, 43, 26 %.

No one-on-one: a defender who is not excellent would spoil the rest.

## Records

Three pastimes with the same `spots`, one best each for the whole city: `hoops` ("6 in a row", medals 4, 8, 14), `crates` ("17 of 30", 10, 16, 22; medians for spreads of 120, 85, 60, 42, 30 ms: 7, 10, 13, 17, 21), `goat` ("3 of 6 regulars beaten", 1, 3, 6). First win over a regular: 40 XP.
Result card (the shared one if somebody has built it, else `src/ui/card.ts`): big number, medal, difference to the best, five rows of dots for the crates, a line from the regular. Space again, E leave, gone after 8 s.
Two secret quests: `heave`, a basket from 12 m or more; `shaken`, a basket while a train passes at Clybourn Park.

## Places

| court | x, z | of its own | regular, base |
|---|---|---|---|
| `courts:21` Oz Park, as now | 225.6, -168.8 | two courts under floodlights | Curtis, mail carrier, underhand, 0.42 |
| `courts:35` South Field | 1651.6, 447.9 | four rings on one slab, the whole skyline behind the south one: crates go there | Noor, medical student, hook, 0.54 |
| `courts:33` Seward Park | 951.4, 1959.2 | five courts in a row below the towers, people shooting on two of them | Theresa, school nurse, off the glass, 0.65 |
| `courts:7` Audubon School | -2648.3, -2836.9 | half court, ring at 2.44 m: dunks, also in Goat. No crates, that would not be fair | Milo, crossing guard, layups, 0.48 |
| `courts:20` Clybourn Park | -175.2, 766.1 | the L runs across the picture behind the north-east ring. A train shakes ring and gold while it passes (`Fleet.around()` in `trains/fleet.ts`, hand it out) | Lou, signal inspector, backwards, 0.75 |
| `courts:22` Inter-American School | -69.2, -3125.4 | the only court of full size, 28.7 m; the ballpark crowd in the distance on game days | Arlene, retired PE teacher, long shots, 0.85 |

The pins end 2 m from the ball, facing ring and board. Each place gets a bench, crates, board, bottle, a jacket over the rail, chain-link on the street sides, and light: 7, 20, 22 and 35 have none, so add two masts each. Regulars are `Locals` in plain clothes who shoot by themselves while you come closer, seldom perfectly.

## Bodies

Numbers in `w2-courts/poses.ts`; seconds from letting go, heights of hips and wrist in metres. Use recordings (subject 06) where they are better, then bring hands to the ball by IK.

- `jumpshot`: -0.68 ball in the pocket, right foot half a shoe ahead; -0.46 dip, hips 0.76; -0.28 ball at the chin, heels up; -0.12 off the ground; 0 wrist 1.98, hips 1.20; +0.07 wrist over; +0.36 landed, knees give. The arm stays up until the ball is down; a miss drops the shoulders.
- `crate`, 0.42 s: down to the right and back into the pocket. `layup`: right step, -0.44 left step, -0.24 knee up, 0 wrist 2.03. `dunk`: off the left foot at -0.34, hips 1.46, hang to +0.14.
- `granny`: -0.5 ball between the knees, trunk 44° down; 0 on the toes, arms on up. `hook`: -0.3 long side step, 0 one straight arm over the head. `backwards`: back arched 26° at 0, then a look over the shoulder.
- `dribble`: hips 0.80, trunk 22° forward; the hand rides the ball for 0.12 s and meets it again at 0.40 of 0.56 s.
- Also: catch (hands out 0.25 s before, give 15 cm), jump for a rebound, ball on the hip, toe tap, wiping hands.

First person stays, with the arms of the new body if it has them.

## Sound

Soles that squeak on a hard stop, the slap of a catch, a knock of the crate, three different swishes, chains, the timer, one soft chord for a new best. Nobody shouts.

## Prove it

- `courts.sim.mjs`, extended: both halves of the gold above 75 % and within 15 points up to 6 m; at all six places pin, board, crates and Goat can be played to the end by a bot; bot players hit the medians within 2 points and the odds within 8 %; 30 and 144 frames per second give the same; E, teleport, bike, menu and phone call at every stage leave nothing behind; an old save with 48 in a row loads and keeps it.
- Pictures first at 8 pm in December with snow, then summer noon; both views; phone upright and sideways; controller. Strips of every move, V1 beside it.
- At most 8 draw calls and 25,000 triangles more while playing.

Order: repairs, bodies, crates, Goat, places. Leave out from the end rather than finish everything halfway.
