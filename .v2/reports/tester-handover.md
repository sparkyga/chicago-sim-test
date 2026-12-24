# Tester: handover

Work stopped in the middle of round 2, on the lead's request. The findings are in `tester.md`. This page is only what a session needs that goes on from here.

State: branch `claude/v2-tester`, everything pushed, `npx tsc --noEmit` clean, contains the common branch at `0da3ac7`. Nothing is half done, no patch is lying around. My servers and runs are stopped.

## Not merged by the lead yet

Ten commits since `b16e2cd`. What changes in the game:

- A vehicle lent for a race is not kept in the save (`travel()` in `game.ts`).
- The tutorial waits while an act has the player (`tutorial.ts`), and the card of a race is free of it and of the thumb stick on short phones (`race.css`).
- `g.garage.makeRoom(gap)` puts away what is parked on the ground of a game. The lawn games and volleyball use it.
- Skipping stones ends when the water freezes or thaws (`landmarks/lawn/stones.ts`).
- `Sites.update` makes no garbage, and builds one place per frame at least.
- The journal draws no bar for "Bronze at 50 of 100" (`share` in `ui/kit.ts`).

## Tested, and on which state

- `260164c` (common branch at 29bf27a and mine): types, data 8 of 8, headless 46 of 47, 23 of 62 browser suites with 19 passes. See the table in `tester.md`.
- `8c4aa28`: `both` 8 of 8, `flights` 5 of 5, `pages` 13 of 13, `steps` 91 of 91, and only the block of `stones` for the change of season (3 of 3).
- **The last merge (`0da3ac7`, with the new figure, the bug hunt, the gardens and music): only types, data 9 of 9 and `both` 8 of 8.** Three files clashed there (`docs/building.md`, `game.ts`, `data.test.mjs`); both sides were kept.

## Open, the most important first

1. The full round on the merged state: `round.sh` below. 39 browser suites have not run since round 1 (3baba82), or never on the common branch: `live`, `murmur`, `neighbors` and everything from `orders` on in the alphabet. The merge brought seven more.
2. `courts` and `fishing` alone on a quiet machine. Three faults of `courts` are new since round 1 and nobody knows why. `courts-phone` and `figures` after that; the new figure should have cured them.
3. When a branch comes in, look where it meets the others:
   - A new game, seat or ride: put its moment into `tests/sim/scenes.mjs` and its name into `meet.sim.mjs`, `flights.sim.mjs` or `seats.sim.mjs`. If it has a ground of its own, it needs `makeRoom` and a place in the list of `both.sim.mjs`. Waiting for this: hoops, tennis, softball, ballhawk, rush, pinball, dryer, bottle.
   - animals: run `animals` ten times with different `SIM_SEED`. Before the merge about 3 of 95 arrivals put an animal in a road or a wall.
   - free, fishing: `slip.cjs`, the boat in the frozen slip.
   - hud: `outing.sim.mjs`. The common branch has no route to nine pins, the hud branch has one to all 109.
   - houses, landmarks, park, street: `clash.sim.mjs`. So far 298 places and nothing solid inside another.
   - an old save with a best result from the old basketball, once the new one is in.
4. Never done: how much is downloaded until one can start, against version 1 (`load.cjs`). The tutorial beside a game on a desktop and on a phone held sideways (`tutgame.cjs desk` and `side`). Sound: nobody has measured or heard what two parts sound like together.
5. The races in the middle of other things. `meet` and `flights` break them off, `both` closes the page. Begun out of a seat, a ride or another game they have not been tried. I was reading `race.ts` for this and had found nothing yet.
6. In the pictures of `slip.cjs` trees and boats of the new season come later than the change. How long that takes in play has not been measured.

## Decisions

- A landing waits only for hand-made places within 160 m whose ground is still on its way. Waiting for all of them left the player without animals.
- A lent vehicle is not kept in the save. Since the bug hunt the place is not written down during an act either, so whoever closes the page in a race should come back where they were before it. I have read that in `mark()` and not played it: `quitrace.cjs` shows it.
- The tutorial hides during an act and goes on at the same step. It is not ended by it.
- Checks were changed only where the plans want the new behaviour, and the commit says so. None was loosened.

## Traps

- Browser suites read `src` live from the server. Never edit the tree that is being tested: one worktree for edits, one for the round.
- With more than three browsers at once `courts`, `kit` and others fail for want of time. While the browser part runs do nothing heavy beside it.
- `meet` begins at (-1880, -640), away from every game. At mini golf the putter stays in the hand and spoils the rest. Places are built within 200 m there, for the zoo farm it takes 320.
- A bot that holds Space "hovers", and a race is left by holding E, not by a tap.
- Before a new save is put into storage set `sim.store.over = true`, or the page writes the old one when it goes.
- Version 1 for comparison is `origin/main`: `git archive` it into a folder of its own, build it, serve `dist`.

## Tools, in `.v2/tools/tester/`

They were moved here from a scratch folder at the end. Their paths were changed and their syntax checked, but none has run from here yet. Pictures go to `/tmp/v2out/play`.

- `round.sh TAG [sim]`: types, data, headless, build, all browser suites three at a time. About 45 minutes. Before it: `git worktree add --detach /tmp/v2out/run HEAD && ln -s $PWD/node_modules /tmp/v2out/run/node_modules`, for the next round `git -C /tmp/v2out/run checkout --detach <commit>`. Results in `/tmp/v2out/log/TAG/summary.txt` and `browser.txt`.
- Players with a sheet of pictures each, `URL=… node`: `first`, `old early|mid|late|boat|slip [winter]` (saves made with version 1, in `saves/`), `phone`, `phone2`, `dipper`, `quitrace`, `season`, `slip`, `live`, `jet`, `pages desk|phone|side`, `tutgame desk|phone|side`.
- `budget.cjs out.json`: draw calls, triangles, time and garbage at 16 places. `alloc.cjs x,z,yaw seconds`: who makes the garbage. `load.cjs`: the download, not run yet.
- `outing.sim.mjs`, `clash.sim.mjs`: copy into `tests/sim/`, run, take out again. The bot of `outing` has learned to go round parked cars since its last run; that is untried.
- For an hour of play use `.v2/tools/bugs/hour.cjs`, for disturbing games at random the suite `tinker`. Both are from the bug hunt and better than what I had.
