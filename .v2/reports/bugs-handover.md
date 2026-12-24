# Bugs: handover

Work stopped at a finished point, on the lead's request. The report is `bugs.md`: what was found, fixed and passed on, with steps, numbers and decisions. This page is only what
a session needs that goes on from here. It replaces the first handover, whose list is in the report.

State: branch `claude/v2-bugs`, everything pushed, `tsc` clean, contains the common branch up to `8027a30`. No patch is lying around, nothing is half done.

## Tested

- Full headless set, data test and twelve browser suites on the merge with `8027a30`: all passed but `freed`.
- After that one line changed, in `free()` in `src/game/sites.ts`: points and lines are freed like meshes. Since then only `freed` (3 of 3) and, in the browser, `courts`, `fishing`
  and `figures` ran again. **The full headless set has not been run since that line.**
- Red for reasons outside this branch: `courts` 28 of 29, `fishing` 32 of 33, `figures` 5 of 6. The report says why.

## Open, the most important first

1. `node tests/sim/run.mjs` once, for the line above.
2. Nobody has played what came in with the last merges as the five players do: seaplane, races, volleyball, the new batting, bags and stones. They have only been through suites (`tinker`
   disturbs volleyball, stones and batting; not the races and not the seaplane). The new faults of this night all sat where two builders' work met, so this is where to look first.
3. When `v2-hud` is merged it will clash with `input.ts`, `tutorial.ts`, `main.ts`, `hud.ts`, `menu.ts` and `pad.cjs`. What must survive: `hud.how` with key names, `codeOf` in `input.ts`, `hud.loading` and
   `#boot`, the step before in the tutorial when the bike or the jetpack is gone, `stage.gone` in `hud.message`, digits eaten while a question is open, `pickGesture`. `keys`, `pad`, `load`, `after` and `bugs` tell.
4. After the street builder's new data: `ends.py` and `ends.mjs` in `.v2/tools/bugs/` for the 17 sidewalk ends in the report, then `landings`, `curbs`, `terrain`. If the ground at Diversey Harbor is right in the data,
   the lines in `src/world/landings.ts` do nothing any more and can go.
5. After `v2-hoops` and `v2-fishing`: `courts`, `courts-phone`, `fishing`.
6. The hour in the browser again near the end of V2: `hour.cjs 2 60`, then `hour.cjs 5 24 8 same`, which tells a leak from a cache.
7. Known and left alone: controllers without the standard mapping are ignored without a word; the gesture wheel opens during games and then says "Not right now"; only nine messages wait in line.
8. A real phone, a Mac, a French keyboard and a controller have never been tried.

## Traps

- The game writes the save once more when its page goes away. A test that puts another save into storage and reloads has to set `sim.store.over = true` first (`tests/tools/bot.cjs` does).
- The dev server does not reload the page, but every page that is opened gets the files as they are at that moment. For long runs use a checkout of their own: `git worktree add --detach DIR HEAD`,
  link `node_modules`, `npx vite --port 5191 --strictPort`, and run the suites from there with `URL`.
- The ground is drawn in pieces of up to 4 m and walked on a grid of 2 m. Whoever changes heights has to look at both; `landings` measures the drawn one.
- The zoo and other large places are built over several real frames. In a headless test wait with `await pause()` in the loop; `s.run()` alone never gets there.
- `saves.sim.mjs` swaps the storage for a full one and then for a forbidden one: new checks go before that.
- `kit` measures microseconds and fails beside other heavy work. Alone it passes.
- `Sites` leaves materials alone on purpose, or the compiled shader would go. Only own shader materials (`userData.own`) are let go, all but one of each kind.
- A new setting that is a word or a number needs its line in `ONE_OF` or `RANGE` in `src/core/settings.ts`. The compiler says so.
- To see whether a fault is one's own: a second checkout of the common branch, the same suite there. Three of last night's red suites were not.

## How to go on

`. .v2/setup`, `game-up`, merge the common branch, point 1, then point 2 with `.v2/tools/monkey.cjs` and by hand, looking at pictures all along. Every fix gets a check that was seen to fail without it.
