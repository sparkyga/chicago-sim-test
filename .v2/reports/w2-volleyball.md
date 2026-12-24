# Beach volleyball, two against two

Branch `claude/v2-volleyball`. New: `src/landmarks/volley.ts` and `src/landmarks/volley/`, `tests/sim/volley.sim.mjs`, `tests/sim/volleybot.mjs`, tools in `.v2/tools/volley/`.

"King of the beach": you and Joss stay on the court as long as you win. Games to five, the next pair is a little better each time, the record is how many pairs in a row.

![A dive at North Avenue Beach](w2-volleyball-summer.jpg)
![The same net on a winter evening](w2-volleyball-winter.jpg)
![Oak Street at night](w2-volleyball-oak.jpg)
![The player's moves, taken from the running game](w2-volleyball-moves.jpg)

## What is there

- Four places as planned: North Avenue Beach (all year; in winter bulbs, a fire in an oil drum, parkas, an orange ball), Oak Street Beach (two nets, floodlights, five people watching), South Field (14 × 8 m), the quiet end (four nets). Pairs play on the nets beside ours at North Avenue and Oak Street.
- E, "Join in": the friend goes to her towel, the view swings to the side, Joss throws three balls (lesson, once), then it is 0:0. Space held and let go when the rings meet, for pass, set, hit, serve and block. C the same but soft. V changes the view, E leaves. Phone and controller through the same four keys.
- Whoever is nearest picks the ball up after a point and throws it to the server, who catches it. Nothing appears in anybody's hands.
- Losers walk to the side and watch with their hands on their hips, two others get up from the bench, a new pair arrives and sits down.
- Score and a stroke per beaten pair in the sand, in the snow, or in chalk on the grass. Card at the end. Medals 2, 5, 8, the dark one at 12. Quest "Five in a row", 60 XP, and Joss wants a high five at every fifth pair.
- Joss is a Local while the four have a break (they play 75 s, then rest 34 s).

## Decisions that differ from the plan

- The camera stands 1.2 m from the net, not 2.5: from there the near post hid their setter. The near post is thin and has no pad.
- The ball is drawn 1.4 times its size (1.7 on touch screens), not 1.25. Smaller it got lost in front of the trees.
- A game takes about 80 s, not a minute. 4.7 s of every point are the way of the ball back to the server. I tried it faster and it looked like magic.
- Still holding when the ball arrives counts as very late, not as missed. A serve thrown up and not hit is caught again and costs nothing. Space at your own serve walks you to the line.
- Only the other pairs block, from the fifth on. Joss stays back, or you would stand there alone.
- Running: the walking engine does everything between the points and every run faster than 3 m/s. Getting ready, shuffling, starting and stopping in a rally are steps of my own, because the engine stands upright and holds one leg up for 0.4 s when it brakes. Both flow into each other.
- On an upright phone the score is not in the sand, only in the panel: the buttons lie there.

## How it was tested

- `volley.sim.mjs`, 26 checks, about 35 s, same result with several seeds. Pairs in a row, middle of 61 tries (planned): first-timer 3 (3), newcomer 5 (5), ordinary 8 (7), good 9 (8), very good 9 (9).
- Chance to beat a strong pair (level 0.65) at 24, 30, 60 and 144 pictures a second, 260 games each: newcomer 56, 56, 55, 55 %, ordinary 76, 76, 79, 80 %, very good 92, 95, 94, 95 %. Before the correction a slow machine cost two pairs.
- The best against the best: 26 times over the net at most, the longest game 431 s.
- Hands and ball at 1,600 touches: 16 to 24 cm from wrist to middle of the ball, in a dive up to 35.
- Feet that carry slide 0.3 cm a second.
- 69 sessions of somebody who presses everything with the final code (105 before it), no fault. Leaving by E, teleport, bicycle, menu, card and change of season leaves nothing behind.
- 11,000 to 16,000 triangles in 8 to 11 draw calls with everybody there. 0.3 ms a frame in Node.
- Looked at from the game's own view: noon, sunset, winter evening, Oak Street at night, phone upright and sideways, from behind, every moment from joining to the card. Every move as a strip.
- All 37 headless suites and the data test pass. `beachhouse`, `pad` and `phone` pass. `figures` fails one check that fails without my work too: 2,352 triangles for a near figure (limit 2,300) and 428 for a far one (limit 420).

## What is wrong or approximate (for `LOG.md`)

- The line "Volleyball courts stand only near the beach house" is no longer true: Oak Street, South Field and the quiet end have some of the mapped nets, not all.
- No person has played this yet. The five skills are numbers for reaction, timing and aim from the plan. If real beginners lose every game, `FIRST` in `volley.ts` is the first number to lower.
- The sounds were measured (level, length, brightness, against the game's own) and never heard.
- The ball touches only hands, net and sand. It flies through spectators and posts. Net faults, double touches and the setter's rules do not exist.
- At North Avenue the courts lie 1.9 m apart as in reality. Now and then somebody from the next net runs through a spectator.
- People who go home vanish 27 to 30 m from the court, outside the picture of the game. Somebody walking there can see it.
- From more than 60 m away those who play stand still.
- When somebody gets up from a dive a knee is 1 to 2 cm under the sand.

## What others must know

- **Oak Street and the parks branch.** `origin/claude/v2-landmarks-park` puts two crates and an umbrella onto the courts at Oak Street. The two branches merge without a conflict; then apply `git apply .v2/reports/w2-volleyball-oak.patch` (three small changes in `exteriors/oakbeach.ts`). Tested in a trial merge: 26 of 26 checks, both beaches looked at.
- `onCourt(x, z, more)` from `landmarks/volley/court.ts` says whether a place is on a court, beside it or under the camera. For whoever puts things onto a beach.
- From `beachhouse/sand.ts` I took the court at South Field with its ball to kick; `volley.ts` puts that net up now.
- `WEAR.shorts` and `WEAR.barefoot` in `render/people.ts`.
- A fault in `src/anim/mover.ts`: a new `Mover` whose very first frame goes backwards breaks (`Mix.foot`, no gait chosen yet: `moving` calls `release` before `gaits`). I run one frame ahead first. Two lines to see it: `const M = new Mover(3); M.go.vz = 2; M.update(1 / 60);`
- `Math.hypot` makes garbage in V8. In `src/anim` it is about 50 KB a picture for 13 figures, a quarter of all garbage beside the court. A plain square root there would help every place with many people.
- Strips: `scene:volleyserve`, `volleypass`, `volleyset`, `volleyhit`, `volleydig`. Tests get the game with `g.sites.live.get('volley:north').root.userData.volley`; `Hand` in `volleybot.mjs` plays it through the real keys.
- `.v2/tools/volley/`: `pic.cjs` (pictures of any moment, `--phone`, `--side`, `--when winter`), `film.mjs` (rallies without the game), `run.mjs` (running), `hear.cjs` (sounds as numbers and pictures).
