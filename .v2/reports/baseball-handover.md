# baseball: handover

Finished. Branch `claude/v2-baseball`; all game code is in the common branch. Nothing is half done, so there is no patch.
What there is, decisions and numbers: `baseball.md`. Interface of the shared parts: `baseball-1.md`.

## Tested

All 62 headless suites ran once on the common branch of about 07:00 UTC, 61 passed. After the later merges only the suites near the ball games, headless and in the browser: `batting`, `atbat`, `derby`, `softball`, `diamonds`, `ballpark`, `odds`, `meet`, `batting-phone`, `wrigley`, `ui`. All passed.

## Open, the most important first

1. Somebody has to listen. Radio, crack of the bat and crowd are only measured.
2. Three failing suites that are not from here: `benches` 12 of 14 (one bench of the map is gone; the same on 227cec2 without this work), `hawk` 39 of 40 (15.9 s before an obstacle at -349.8, -3146.6; the same on 7687272), `grounds` 12 of 13 (over the railing of the tennis roof on Clark Street; one run at 3bc07806, passed before the climbing was merged).
3. In first person the moment of contact is just outside the picture. `glance` in `baseball/shots.ts` turns the eyes 0.42 of the way to the bat; more would show it, but the view then turns very fast. Not tried.
4. A runner and a fielder can stand in one another at a bag: `crew.cover` puts the fielder half a metre from its middle.
5. Clemente field and the four softball fields have no lights. `LAMPS` in `fields/plan.ts` is used in Hamlin Park only.
6. The team benches are not seats. `landmarks/benches.ts` draws its own benches; it would need a way to take one that is already drawn.
7. `trailer/shots/play.cjs` is changed for the new at-bat and has never run.

## Traps

- With the player at bat the picture has 219,427 of at most 220,000 triangles. Whoever adds something near home plate has to save it elsewhere; `Person.simple` helps.
- `plate.press(ago)` comes after `plate.update`. Timing is measured from the press, not from the picture; `button.fake` sets that in tests.
- A swing goes on after the round has moved to the next pitch. What the body still has to do is in `reels` in `plate.ts`, not in the pitch.
- A long ball is worked out twice: over the bare field for the fielders (`way`), and through the real park for home runs (`air`), which the street camera needs.
- Two runs of `tests/sim/run.mjs` at the same time need different `SIM_OUT`: each one empties its folder first.
- `animals` and `rides` do not fix their random numbers. Each failed once here and passed every time after that.

## Tools

`.v2/tools/baseball/`: `run.sh nine` or `run.sh softball --phone up` makes one sheet of moments from the player's camera (`--time night`, `--weather snow --season winter`). `film.cjs` films one person in play from close by. `node lab.mjs lab/moves.mjs` measures snapping joints and slipping feet in all movements, `lab/smooth.mjs` searches keys without a snap.
Their paths were changed for this folder. `lab.mjs` with `lab/moves.mjs` has run since; `run.sh`, `look.cjs`, `film.cjs` and `lab/smooth.mjs` have not.
