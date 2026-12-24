# Tennis, and pickleball as its small brother

Branch `claude/v2-tennis`. Pictures beside this file: `tennis-strokes.jpg` (version 1 on top, below it the new strokes with the same camera), `tennis-places.jpg`, `tennis-snow-phone.jpg` (the first one, in the snow, is from a trial merge with the branch of basketball: the swept lines are theirs).

## What there is now

- **The stroke.** Hold Space: racket back, the stick aims and a chalk cross shows where. Let go when the white ring meets the gold one. A tap plays the friendly ball to the middle. C is the soft one: a lob, with back held a drop shot. Overhead above 1.9 m, volley before the bounce, one may go to the net. Controller A, B, left stick, X. Phone: Swing, Soft, Stop, always in the same three places.
- **Just hitting** and **Points** (to 7, two ahead, 9 : 8 at the latest), chosen at the net or after a word with a regular; the last answer comes first.
- **The first minutes.** Whichever regular one meets first offers three balls to learn it, Dana always. The words stand at the upper edge. Two soles in chalk show where to stand and turn gold when one is there, until five balls in a row have come back. The one hint that matters stays until three balls have been hit, the one for the serve for three serves.
- **The others** come to the net behind a good ball, attack an easy one, remember to which side the last three shots went, and play a low ball at the net back softly.
- **Bodies.** Every stroke is a line of key poses bent to this ball: height, side, how far away. Hands and elbows remember where they were, so nothing flips. Own feet for steps, the walking engine for runs. Eyes on the ball, weight in every start and stop, split step, slides on clay. Between points: bouncing the ball, a fist, a nod, the racket turned in the hand, a shrug, a clap on the strings, a finger for out. Whoever waits for a game lifts a ball with racket and foot and keeps it up on the strings.
- **Pickleball** with strokes, serve and numbers of its own on every court that lies whole inside the map (35 of 41). Two at the net at once, a rule that is said out loud: the first ball on each side has to bounce.
- **Places.** See the table.

| place | with | of its own |
|---|---|---|
| Waveland, `courts:29` | Irene | fence with screens, umpire's chair, benches |
| Hamlin Park, `courts:5` | Dana | first lesson; the basket of the hunt is as it was |
| Diversey, `courts:36` | Oskar | green clay: higher and slower bounce, slides, every ball leaves a mark |
| hall on Elston, `courts:hall` | Dev | three indoor courts, fast floor, echo, no weather |
| roof at Clark and Germania, `courts:34` | Etta | real wind on the ball, a flag, gone over the edge |
| roof by the ballpark, `courts:19` | somebody else every day | pickleball 16 m up |
| Throop Street, `courts:12`, `courts:13` | anybody | pairs that play |

## Decisions

- **The opponents are tuned anew.** In the model of the brief the serve lands in the wrong half now and then (a sign), which gave a fifth of the points away as aces. Without that everybody won far too often. The numbers in `rally.ts` (`ODDS`, `PICKLE.odds`) come from searches with the model players of `tests/sim/rackets.mjs`. New against the brief: long points cost nerves (after about five strokes the window closes a little with each one), a badly timed full swing scatters more, and what is listed under "the others" above.
- **Holding early is not punished.** The feet are set (35 % speed) only for the last 0.6 s before the ball. In the brief they are as soon as the button is down, and whoever followed the hint word for word lost nearly everything. A button that is already down when the ball turns round counts.
- **Short presses.** Under 0.2 s nobody can say whether pressing or letting go was meant. What was nearer to the right moment counts, in a window of 78 %.
- **Starting and braking** take their time (17 and 22 m/s²). The last step to the ball is 0.6 m in return, and small steps to the right distance come by themselves while the button is held.
- **Not left by accident.** Stop does nothing for 0.6 s after a point, walking off ends only hitting, and before a run of wins is lost there is a question.
- **Strength** goes by wins in a row, as asked. An ordinary player has a few easy games first; a regular who has lost clearly names a stronger one and where to find them.
- **No points against strangers**, as asked, only hitting. On pickleball courts there is somebody else every day for both.
- **No game on courts that the edge of the map runs across** (eight at Wells Street): a wide ball led out of it, in version 1 too.
- **Balls stay where they roll**, up to three. Pins end where a game can begin; for the roofs at the foot of the stair, for the hall at its door.

## How it was tested

- **All headless suites once** (64), before the last merge of the common branch: green but for two checks, both since put right and run again. After that merge, `ae4a658` included, 14 headless suites near the change, three in the browser and the data test, all green. The hall's check brought a player of its own along who could not handle a body with weight; it plays through the real keys now (21/21). `tinker` looked for "Take the racket" at Hamlin Park, where Dana is; it presses every key in the middle of her lesson now, and of a game of pickleball (3/3).
- **In the browser**: tennis 22/22, courts-phone 27/27, hunt 19/19 (the key at Hamlin Park), courts 29/29, pad 14/14, figures 6/6. Earlier in the job also ui, phone, places and sound.
- **Model players** (first time, newcomer, ordinary, good, very good). Wins in a row, median: 0, 3, 8, 11, 23, wanted 0, 4, 8, 11, 23. Pickleball 2, 5, 7, 12, 25. Just hitting: 10, 17, 24, 28, 39 strokes. Whoever waits for the light and needs 0.27 s gets past ten in 93 % of rallies. It ends for everybody: 64 strokes at most. The same at 30, 60 and 144 pictures a second.
- **What pays** (ordinary player against strength 0.75 and 1.0, 60 games each, in %): the open side 93 and 95, always the same side 58 and 45, always the middle 55 and 40, only lobs 43 and 37, only drop shots 33 and 12, a drop shot and then a lob over them 90 and 55.
- **Knowing where to stand** is worth more than timing: a model beginner wins 45 instead of 5 % against Irene, a newcomer 100 instead of 50. That is what the soles are for.
- **Bodies** (`strokes.sim.mjs`): strings and ball meet to under 1 cm at the median and 1 cm in the worst tenth, with a paddle 6 cm; strings face the ball to 12 degrees; no stroke runs backwards; feet that stand do not move; eyes 2 degrees off the ball. A body takes 8 to 25 µs a frame.
- **Drawing**: playing costs about 3,100 triangles in 8 calls. In the hall 21,007 triangles in 15 calls on a court, 33,281 in 21 from the street.
- **Places**: a tie-break to the end at all eight, every net from both ends, stopping at 13 moments by E, teleport, bike and menu, nothing left behind.
- **Rounds of criticism**: my own with strips and pictures, one by an independent critic (25 findings; 23 fixed, two answered otherwise: lines under snow come with basketball, long easy stretches with a pointer to somebody stronger), and my own again on the result with their measuring scripts and a film of a whole point. No second independent one, to save usage.

## Wrong or approximate, for `LOG.md`

- A game takes about three minutes, the upper end of what was asked (one to three).
- Fences, screens, benches, court numbers, everything on both roofs and everything inside the hall are invented; fence lines and gates come from the map. The hall is a guess in the shape of its outline.
- The first visit to Waveland or Diversey builds for 25 to 86 ms on a loaded machine; later ones take 14 to 21 ms. Diversey draws 14,480 triangles with shadows.
- With a paddle, balls just above the ground at the end of the reach miss it by up to 25 cm (one in ten by more than 6).
- Only drop shots have spin. The wind on the roof moves balls, not people.
- Lines under snow need the sweeping of the branch of basketball. Without it the player's half has none.
- Sounds are measured, not listened to. No real phone, no real graphics card, no people: "beginner" and "ordinary" are models.

## What others must know

- `Locals.lend(l)` hands out the figure of a regular, `back(l)` returns it. `Act.game` clears a phone's screen and holds messages back.
- `Athlete` (`courts/figure.ts`) with `strokes.ts` is a body with a racket for anybody: a row of 42 numbers per pose, own feet, engine for runs. `Rally` knows nothing of graphics.
- One line in `src/anim/mover.ts` (`inherit`): somebody who is moving when the engine takes over goes on with the foot in the air from where it is. Without it a shin whips by up to half a metre.
- `src/ui/style.css`: the class `coached` on the body puts speech at the upper edge.
- Tests: `Keys` plays through the real keys, `Hand` the rules alone (`tests/sim/rackets.mjs`). `courts.sim` no longer plays at every net; `nets.sim` does, from both ends. New: `rackets` (rules), `tennis` (places, stopping, first minutes), `strokes` (bodies), `nets`, `grounds`, `hall`.
- Changed checks in `tests/browser/tennis.cjs`: turning round takes a moment now; the score is found by its kind, not by its place in the list.
- **When basketball is merged** there are five conflicts. `docs/building.md`, `tests/tools/strip.mjs`: theirs. `tests/sim/scenes.mjs`: theirs with the `tennis` line of this branch. `courts.ts`: both blocks, `const own = placeOf(q)`, `furnish(q, place?.draw, own.floor === 'clay')`, `tennis.open(q, own)`. `look.ts`: their sweeping and my marks of balls one after the other, `furnish(g, more?, clay = false)`.
