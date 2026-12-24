# tennis: hand-over

Branch `claude/v2-tennis`. The job (`briefs/w2-tennis.md`) is done; this is for whoever takes remarks about it. The report with decisions, numbers and weak spots is `tennis.md`. No patch: nothing is left uncommitted. Helpers, servers and test runs are stopped.

## Done

Everything in the brief: the stroke, just hitting, points, pickleball, records, the eight places, bodies as key poses, first minutes for beginners. One independent critic found 25 things; 23 are fixed, two are answered otherwise (see the report).

## Tested, and on which state

- On the state with the common branch up to `ae4a658`: headless `tennis`, `strokes`, `rackets`, `nets`, `courts`, `grounds`, `hall`, `pins`, `people`, `figure`, `steps`, `moves`, `gaits`, `soak`; browser `tennis`, `hunt`, `courts-phone`; data. All green.
- All 64 headless suites ran once before that merge. `hall` and `tinker` failed on their own players and names, were changed and run again.
- Not run again after that merge: the other headless suites, and `courts`, `pad`, `figures`, `ui`, `phone`, `places` in the browser.

## Open, most important first

1. Merging basketball (`claude/v2-hoops`): five conflicts in a trial merge. How to solve them is the last point of `tennis.md`. It also brings the swept lines; without them the player's half has no lines in the snow.
2. Pickleball: very low balls at the end of the reach miss the paddle by up to 25 cm. `stretch()` in `figure.ts` decides that; `floor` there is how low the hips may go, and lower than 0.61 m looks like kneeling.
3. The first build of Waveland and Diversey, 25 to 86 ms on a loaded machine, and 14,480 triangles at Diversey with shadows.
4. A game takes about three minutes. Shorter would mean higher `err0` and `floor` in `ODDS`, and then the wins in a row have to be tuned again.
5. Nobody has listened to the sounds (`strings.ts`) or played on a real phone.

## Traps

- Any change to speed, reach or the time window moves the medians. `rackets` checks them in under a minute; the numbers to turn are `ODDS` and `PICKLE.odds` in `rally.ts`.
- A new key pose whose fist comes closer than 0.25 m to its shoulder, or whose elbow direction lies along the arm, makes the arm flip. `strokes` finds it.
- Signs on the court are found by their kind: `S` in `tennis.ts` and `KINDS` have to stay in the same order.
- `Rally.hints` works out where to stand and uses up random numbers; the model players leave it off.
- The act's title has to stay "Tennis": the hall knows a game by it.

## To go on

`game-up`, then `.v2/tools/tennis/`: `strip.sh` and `close.sh` for single strokes, `film.mjs` for figures in a rally, `moods.mjs` for gestures, `pic.cjs` for pictures from the player's camera (`help.js` has the words for it).
