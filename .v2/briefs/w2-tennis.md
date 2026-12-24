# W2: tennis, and pickleball as its small brother

For one builder, after the new body and walking engine are in. Read `.v2/README.md`, `docs/building.md`, `src/landmarks/courts/*`, `src/game/{games,locals}.ts`. `w2-courts/` beside this file holds every move as key poses (with strips) and a model of a match (`match.mts`, `ladder.mts`); copy it to `.v2/briefs/w2-courts/` in your workspace, its imports expect that place.
Yours: `rally.ts`, `tennis.ts`, `figure.ts`, nets and clay in `look.ts`. The basketball builder has `ball.ts`, `hoops.ts`, `hands.ts`, `cue.ts`, fences and swept lines under snow.

## V1: 5.5 of 10

**Stays:** someone to play with at every court, E at the net. The count chalked on the court. The ring that closes on the ball. Marks in the snow, two others playing farther along, the sweater at 20, the view from behind.
**Weak:** one tap and nothing to decide. The ball goes left or right because one was early or late, and nobody says so. The hint misleads: the ring turns gold 0.08 s before the moment, so whoever waits for the colour is always late (10 strokes with a reaction of 0.22 s, 4 with 0.27). Standing still gives 10 as well. The partner never misses, and nothing gets harder after stroke 28: a very good player hits 98, two and a half minutes of the same. Both bodies stand with parallel feet through every stroke. 41 pickleball courts are scenery. On an upright phone unlock messages cover player and ring (hold them back: `progress.quiet`).

## The stroke

**Hold Space:** feet set (35 % speed), racket back, and the stick now aims; a faint chalk cross shows where. **Let go when the rings meet:** hit. A thin gold ring stands around the ball from the start; the white one closes onto it and lights up 0.2 s before they meet. That suits those who see it coming and those who wait for the colour. It is the gesture of the basketball shot. A short tap at that moment still plays the friendly ball to the middle.

- The ring closes over 0.75 s; the strings meet the ball 0.15 s after letting go. With e the error in seconds, q = 1 - (|e|/0.17)^1.5; up to 0.035 is perfect (crisp sound, flash), past 0.17 a miss. Early and late no longer steer.
- Load is full after holding 0.45 s.
- Lands left or right at ±3.0 m; 9.3 m beyond the net, with forward 10.7 (the baseline is at 11.9), with back 6.2. Scatter sideways 0.16 + 0.75(1-q) + 0.28 load, in depth 0.25 + 0.95(1-q) + 0.3 load. Flight 1.42 - 0.47·load·q s; `send()` in `match.mts` finds the arc. In the net 10 %·(1-q).
- Soft (`KeyC`), same gesture: a lob (top 5.5 m, lands at 10.5); with back held a drop shot (top 1.7, lands at 2.6).
- Above 1.9 m it is an overhead, before the bounce a volley (flight ×0.85, half the time window). One may go to the net now, up to 1.5 m from it. The last half step comes by itself, as before.

| | swing, serve | soft | run, aim | stop |
|---|---|---|---|---|
| keyboard | Space | C | WASD, arrows | E |
| phone | Swing (big) | Soft | stick | Stop |
| controller | A | B | left stick | X |

## Two ways to play

A regular waves the racket when you come near. E at the net, then "Just hitting" or "Points"; the last answer comes first. Where no regular is, only hitting.

**Just hitting**, as now. After stroke 28 both flights get 1 % shorter per stroke and the time window goes on shrinking, from 0.5 to 0.3 of its size at stroke 60, so it ends for everybody. Send your partner more than 4 m and they net it one time in eight; the card then says whose fault it was.

**Points.** First to 7, two ahead; at 8:8 the next one decides. The serve changes after the first point, then every two. Serve: Space throws the ball up, Space again when the rings meet, 0.65 s after it has left the hand; the stick picks wide, body or middle. Flight to the box 1.02 - 0.32q s, fault 3 % + 55 %·(1-q)^1.6, second serve soft. The score is chalked as "3 : 5" where the count is. The other one lifts a finger for out; a ball within 10 cm of a line shows its mark.
Strength s of the other: runs 2.5 + 1.7s m/s, reacts in 0.38 - 0.14s s, flight 1.5 - 0.375s s, aims away from you in 8 % + 60 %·s, errs per stroke with (0.5 - 0.38s)·(0.35 + 1.9 hurry² + what your ball is faster than 16 m/s, per 26). Each win in a row makes whoever comes next 0.12 stronger. Leave while behind and the row ends.
Model: points of 4 to 8 strokes, 1 to 3 minutes; wins in a row 0, 4, 8, 11, 23 (median) for a first-timer, newcomer, ordinary, good, very good player. Hit these within a third.

## Pickleball

On the 41 mapped courts, last of all. 13.4 × 6.1 m, net 0.86 m, paddles, hollow knock. Flight 1.0 - 0.35·load·q s, bounce 0.62 up and 0.70 on. Underhand serve across; the first ball on each side must bounce; the feet stop at the line 2.13 m from the net unless the ball has bounced. To 7, everything else as above.

## Records

One best each for the whole city, all with `spots`: `tennis` (strokes, as now, medals 12, 25, 50), `tennis-points` ("4 wins in a row", 2, 5, 9), `pickle` (the same). First win over each regular 40 XP. Result card (the shared one if somebody has built it, else `src/ui/card.ts`): score, medal, longest point, a line from the regular; Space again, E leave.

## Places

| court | x, z | of its own | regular, s |
|---|---|---|---|
| `courts:29` Waveland, as now | 595.4, -3379.7 | ten courts by the lake under lights, an umpire's chair | Irene, retired judge, steady, calls lines against herself, 0.1 |
| `courts:5` Hamlin Park | -2506.8, -1807.9 | fence, basket and coach are there. The first time Dana throws three balls: hold, aim, let go | Dana, 0.3 |
| `courts:36` Diversey | 1403.4, -1570.7 | green clay, as in reality: bounce 0.74 up, 0.62 on, feet slide half a metre, every ball leaves a mark | Oskar, piano tuner, lobs and drops, 0.45 |
| hall, 2445 N Elston | -2350, -698 | three indoor courts, for the winter: no weather, echo, lamps, curtains, fast floor (0.80 on) | Dev, night nurse, serves hard, 0.6 |
| `courts:34` roof at Clark and Germania | 1558.6, 1114.0 | two courts on a flat roof between towers, y 9.8. The real wind moves the ball up to 0.8 m, a flag shows it; over the edge is gone | Etta, window cleaner, 0.75 |
| `courts:19` roof by the ballpark | -695.5, -3136.7 | one pickleball court 16 m up | nobody, another partner each day |

The pins end at the net post beside the regular. The 24 pickleball courts at Throop Street (`courts:12`, -802.6, 1287.6, and `courts:13`, -941, 759) get a few pairs that play. At Hamlin Park the ball basket belongs to the treasure hunt (`hunt/hamlin.ts`): leave it as it is, give Dana a `then`.
The hall is `w654849739` (`look.py ring`): `clearing(ring, { buildings: true })`, then draw it yourself with `r: 'chunk'`: brick base, gable to 11.7 m, door on Damen Avenue; courts lie across, 17.5 m apart. The roof at Clark needs a stair, 3.2 m, along the south wall by the service lane (about 1560, 1126.3); the one by the ballpark an iron stair on Patterson Avenue.
Every court with a regular: 3 m fence with wind screens and gates, bench, ball basket, bottle. In the snow the ball is orange.

## Bodies

Numbers in `w2-courts/poses.ts`; seconds from contact, hips in metres. Hands follow the ball by IK in the last 0.1 s.

- `ready`: split step, off the ground at 0.14, landing wide as the other one hits.
- `forehand`: -0.52 shoulders turned 60°, right foot out; -0.32 racket back, 92°, hips 0.78; -0.15 racket head drops, left foot plants; 0 hips 12° open, ball 0.46 ahead and 0.8 aside, back heel up; +0.2 racket over the left shoulder; +0.72 ready.
- `backhand`, two hands: the same to the other side, 104°, right foot plants.
- `serve`: -1.12 both hands down, -0.8 ball leaves the hand, -0.45 hips 0.77, chest back, racket up; -0.22 racket falls behind the back; 0 contact at 2.56, feet off the ground; +0.22 lands on the left foot, right leg behind. `smash`: the same from -0.45.
- `volley`: no backswing, long step, stop at +0.12. `soft`: under the ball, slow and high to the end.
- Running: shoulders stay with the ball, side steps up to 1.5 m, crossover beyond, a slide on clay. Between points: bounce the ball, pull the strings straight, fist or shrug, pick a ball up with racket and foot.

## View and sound

Camera as now; it comes along to the net, and drifts toward the player's side for 0.8 s after a point, never cuts. Strings in three qualities, net cord, soles, clay, echo in the hall, two claps from the bench.

## Prove it

- `courts.sim.mjs` and a new `tennis.sim.mjs`: tap only, hold and aim, serve from both sides, tie-break to the end at every place, all 41 pickleball courts; model players hit the medians, one who waits for the light and needs 0.27 s still gets past 10; 30 and 144 frames alike; nobody and no ball stuck; E, teleport, bike, menu at every stage leave nothing behind; the old best of an old save stays.
- `tennis.cjs`, `courts-phone.cjs` adapted. Pictures first at 8 pm in December with snow, then summer; phone upright and sideways; controller. Strips of every stroke, V1 beside it.
- Hall: at most 60,000 triangles, 20 draw calls.

Order: stroke and bodies, points, places, pickleball. Leave out from the end rather than finish everything halfway.
