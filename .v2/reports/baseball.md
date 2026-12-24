# baseball: batting at Wrigley Field, and ball fields in six parks

Branch `claude/v2-baseball`. The shared parts and their interface are in `baseball-1.md`, in short also under "Ball games" in `docs/building.md`.
Pictures: `baseball-wrigley.jpg`, `baseball-parks.jpg`, `baseball-phone.jpg`, `baseball-moves.jpg` (films from the game: swing, bad miss, pitch, diving stop and throw, catch with bare hands).

## What there is

**At Wrigley Field** (step up to the plate; the first time practice starts at once, later one is asked)

| game | record | medals |
| --- | --- | --- |
| Batting practice, ten pitches | `homer`, longest in feet, as before | 380, 420, 445 |
| Home run derby, ten outs, gold balls at the last one | `derby`, home runs | 4, 9, 18 |
| Nine at-bats, nine pitchers, balls and strikes | `nine`, bases | 6, 13, 20 |

**In the parks** (`src/landmarks/fields/`): 16-inch softball at the clock tower and the south field of Lincoln Park, in Trebes Park and Wicker Park (record `sixteen`, runs: 3, 6, 11); practice and derby at Clemente field; a derby under lights in Hamlin Park, with neighbors on folding chairs. One record per game over all places. The fields lie over the sand of the map: dirt, chalk, bags, backstop, benches, pennants, lamps; in snow the infield is shoveled.

Quests: "Home run" stays, "Short-handed" (16-inch in three parks), secret "Frozen rope" (one out of Wrigley Field while it snows).

- One button is enough. Who wants more puts the bat where the ball will be, with keys, stick, thumb or mouse. The ring closes there, turns gold at the moment, has the color of the pitch and a notch toward which it breaks.
- Every pitch begins in the pitcher's hand, every hit on the bat. Fielders run with the common walking engine, scoop, dive, leap, catch, throw. The batter strides, stumbles, sits down after a bad miss, drops the bat and trots after a good one. F changes sides.
- 16-inch: a lob that hangs, a pitcher who may fake twice, ghosts on the bases, bare hands that drop some. The batter runs alone; at a bag one more press goes for the next one.
- A ball out of the park is seen from the street: the camera looks for the best place for every ball, two ballhawks run for it. For derby and nine the stands are full and rise where the ball comes down. A radio murmurs and says something dry now and then.

## Decisions, and where I left the brief

- **No mattress as catcher.** It hid the batter's legs and home plate. A ball nobody hits flies on past the camera and thumps against the wall.
- Exit speeds 89, 84, 63, 68.5 mph in the four softball parks (brief: 90, 87, 62, 72), tuned until new players score 2 to 4 runs and very good ones 6 to 11.
- At bat a lens of 25° instead of 24°. In flight the camera keeps the ball and the place where it comes down in one picture instead of following a fixed plan.
- The street camera is searched for instead of taken from the two corners in the brief: at one of them a tree filled the picture. When a ball lands on a roof there is no cut, because nobody in the street sees it.
- The pitcher fields as well. In Trebes Park two fielders are enough.
- After a round the other games are keys of the act (1 to 3, on a controller LB and B), not buttons on the card.
- A strikeout and a walk get two seconds before the next pitcher.
- On upright phones messages stand at the top while one bats. In first person the panel steps aside while a pitch is on its way.

## Numbers

- Home runs by timing: 0 to 12 ms 100 %, 22 ms 69 %, 35 ms 36 %, 50 ms none. By height: from 1 to 5 cm under the ball always, at 8 cm never.
- Somebody new hits one out within two rounds of practice in 97 % of all cases and misses 3 % of the pitches. A good player hits 49 % of the pitches out in still air, 39 % against 15 mph of wind, 61 % with it.
- Derby, made-up players (new, okay, good, very good): 2, 3, 8, 17 home runs (wished: 1, 3, 8, 18; the brief's own model also gives 2). Longest of ten: 406, 413, 440, 441 ft.
- 16-inch, middle of 41 innings: clock tower 2/2/7/7, south 4/4/7/11, Trebes 2/1/3/6, Wicker 3/5/6/9. An inning takes about 95 s.
- Ball in the hand at release within 1 cm, on the bat within 8 cm, in a glove within 14 cm. No bone turns by more than 53° in a picture in any of 17 movements, on either side.
- The camera turns by at most 90° a second in third person. It finds a place in the street for 34 of 34 balls that land there, in at most 4 ms.
- 400 random hits on each of the six fields come to rest. The same round at 30, 60 and 144 pictures a second and with mouse, controller and touch.
- Cost at bat: 219,427 triangles in all (before my work: 220,157), 48 draw calls, 8 of them the game. A derby in front of 1,800 people: 269,683 in 49; phones get 600 people. A park game: 10,000 to 29,000 triangles in 8 to 10 calls. Computing time as when standing around (about 1 ms here).

## Tests

- New headless suites: `atbat`, `derby`, `softball`, `diamonds` (Clemente field and Hamlin Park). `batting.sim.mjs` is rewritten, because it measured the old swing. Every old check is still there or has a successor: the direction keys now move the bat instead of the aim, and "Right on it" became the table of home runs by timing.
- `batting.cjs` and `batting-phone.cjs` are rewritten for the new game, `softball.cjs` is new (desktop, upright, sideways).
- `scenes.mjs` has `sixteen` and `hamlin`, and the suite `meet` breaks them off in every way.
- Results: on the state merged with the common branch of 07:00 UTC all 62 headless suites ran once, 61 passed; `benches` missed one bench, and does so on the common branch without my work. On the state after the next merge (ballhawk, golf, fishing, climbing): `batting` 25, `atbat` 18, `derby` 16, `softball` 23, `diamonds` 8, `ballpark` 18, `odds` 31 checks, all passed; in the browser `batting` 15, `batting-phone` 19, `softball` 8, 6 and 6, `wrigley` 23, `ui` 25, all passed.
- `meet.mjs`: it counts only things that belong to no place around. Its home corner stands at the edge of the range of a piece of the river bank, so it failed in about half of my runs; now 13 of 13 pass. It also names what it finds.

## Changes to shared files

- `game/game.ts`: an act may return `'own'` from `view` (camera at the eyes, body without its head); numbers in `act.keys` do not call vehicles.
- `ui/card.ts`, `card.css`: `Result.art`, a small drawing on the card. `ui/hud.ts`: title cards wait while somebody plays.
- `render/people.ts`: `keen` (full detail and a pose in every picture, however far) and `simple` (the opposite).
- `anim/solve.ts`: with a bar in both hands, `tips` says which way the fingers lie. `core/audio.ts`: a band for `tone`.
- `g.news`: ads and headlines for `shorthanded`, `derby` and `nine`.
- `trailer/shots/play.cjs` uses the new at-bat; I have not run the trailer.

## What is wrong or approximate, for LOG.md

- Nobody has heard the radio, the crack of the bat or the crowd. Only their loudness is measured.
- In first person one sees bat and arms only from a tenth to a third of a second after contact. While one waits, the bat is behind the head, and contact itself is just outside the picture.
- In the derby up to three balls are in the air; the camera leans after the last one and is back for the next pitch.
- Runners and fielders do not avoid each other: at a bag they may stand in one another.
- The four infielders of nine at-bats throw to first only; what a hit is worth is worked out from where it was picked up.
- At night only Hamlin Park and Wrigley Field have lights; the other fields are playable, but dark.
- The team benches in the parks are not seats.
- Fields with several diamonds show the others as plain dirt.
