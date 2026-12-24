# baseball: batting at Wrigley Field, and ball fields in six parks

Branch `claude/v2-baseball`. The shared parts and their interface are in `baseball-1.md`, also a chapter "Ball games" in `docs/building.md`.

## What there is

**At Wrigley Field** (step up to the plate; the first time practice starts at once, later one is asked)

| game | record | medals |
| --- | --- | --- |
| Batting practice, ten pitches | `homer`, longest in feet, as before | 380, 420, 445 |
| Home run derby, ten outs, gold balls at the last one | `derby`, home runs | 4, 9, 18 |
| Nine at-bats, nine pitchers, balls and strikes | `nine`, bases | 6, 13, 20 |

**In the parks** (`src/landmarks/fields/`): 16-inch softball at the clock tower and the south field of Lincoln Park, Trebes Park and Wicker Park (record `sixteen`, runs, 3, 6, 11); practice and derby at Clemente field, a derby under lights at Hamlin Park with neighbors on folding chairs. One record per game over all places. The fields are drawn over the sand of the map: dirt, chalk, bags, backstop, benches, pennants, lamps; shoveled in snow.

Quests: "Home run" stays, "Short-handed" (16-inch in three parks), secret "Frozen rope" (one out of the park while it snows).

- One button is enough; the bat can also be put where the ball will be, with keys, stick, thumb or mouse. The ring closes there, turns gold at the moment, has the color of the pitch and a notch toward which it breaks.
- Every pitch begins in the pitcher's hand, every hit on the bat. Fielders run with the common walking engine, scoop, dive, leap, catch and throw; the batter strides, stumbles or sits down after a bad miss, drops the bat and trots after a good one.
- 16-inch: a lob that is seen for a long time, a pitcher who may fake twice, ghost runners, bare hands that drop some. The batter runs alone; at a bag one more press goes for the next.
- A ball out of the park is seen from the street: the camera looks for the best place for every ball, two ballhawks run for it. Full stands for derby and nine, rising where the ball comes down. A radio that murmurs and says something dry now and then.

## Decisions, and where I left the brief

- **No mattress as catcher.** It hid the batter's legs and home plate. A ball nobody hits flies on past the camera and thumps against the wall.
- Exit speeds 89, 84, 63, 68.5 mph in the four softball parks (brief 90, 87, 62, 72), tuned until a new player scores 1 to 3 runs and a very good one 6 to 11.
- Lens at bat 25° instead of 24°. In flight the camera keeps the ball and the place where it comes down in one picture instead of following a fixed plan.
- The street camera is searched for instead of the two fixed corners: at one of them a tree filled the picture. On a roof nobody sees the ball land, so there is no cut then.
- The pitcher fields as well. At Trebes Park two fielders are enough.
- After a round the other games are keys of the act (1 to 3; LB and B on a controller), not buttons on the card, so that they are there on a phone too.
- The four fielders at Wrigley of V1 became three outfielders and, for nine at-bats, four infielders.
- A strikeout and a walk get two seconds before the next pitcher.

## Changes to shared files

- `game/game.ts`: an act may return `'own'` from `view` (camera at the eyes, body without head drawn); numbers in `act.keys` do not call vehicles.
- `ui/card.ts`, `card.css`: `Result.art`, a small drawing on the card (every ball as a dot). `ui/hud.ts`: title cards wait while somebody plays.
- `render/people.ts`: `keen` (full detail and a pose in every picture, however far) and `simple` (the opposite).
- `anim/solve.ts`: with a bar in both hands, `tips` says which way the fingers lie. `core/audio.ts`: a band for `tone`.
- `tests/sim/scenes.mjs`: scenes `sixteen` and `hamlin`, also in the suite `meet`.
