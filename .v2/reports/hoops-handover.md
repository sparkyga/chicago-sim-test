# hoops: handover

State: finished. What is built, decided and tested is in `w2-hoops.md`; this is only what somebody needs who goes on. The game is in the common branch since `dce2796a`. Newer on `claude/v2-hoops`: the report, its pictures and repairs to three suites (`courts`, `courts-phone`, `meet`), no game code. Nothing is half done, there is no patch to keep.

## Open, the most important first

1. Merge the branch once more, for the report and the three suites.
2. The full headless set ran on `dce2796a` (62 of 63, `benches` fails without basketball too). After the merge at `0a5ae731` only the suites near basketball ran again. They should all run once more when the parts are together.
3. Nobody has heard the sounds: fence, crates, timer, chalk, crowd (`courts/sounds.ts`). No real phone and no real controller either.
4. A regular whose ball rolls behind the camera is out of the picture for up to 4 s. `goat.ts`, `room()` and `travel()`: the last two numbers of `fetch` say how far off the paving (2 m) and after how long (4 s) somebody throws the ball back. Smaller numbers shorten it.
5. The letters beside the key lie across for whoever stands on the far side (`write()` in `goat.ts`).
6. If people find Goat long: sudden death after ten calls was the critic's idea. It changes the odds, so tune them again.
7. Two people are called Lou, mine and the bus driver in `border/life.ts`.
8. Not mine: in `courts-phone` one tap on "Stop" now and then does not end tennis.

## How to

- Odds of Goat: `base` in `regulars.ts`. 0.05 more costs the player 4 to 10 wins in 100. `ONLY=lou GAMES=200 SIM_SEED=5 node tests/sim/run.mjs goat` measures one regular; with 60 games the result is off by 6 easily.
- Pictures: `.v2/tools/hoops/pic.cjs` with `help.js`. `arrive(21)`, `K.goat.begin(); hands(2)` plays two seconds of Goat like a person, `crates(7)` seven balls. Films run faster than the clock of the messages, so speech stays too long in them.
- Moves: `node tests/tools/strip.mjs out.png --sides side scene:dunk`, also `again`, `scoop`, `regularscoop`, `backwards`, `goat`.

## Traps

- The order of an act's keys is the order of the buttons on a phone. Never let the list get shorter in the middle of a game.
- A regular's script can be replaced at any moment (`run`). Whatever it had begun has to be cleared there, or the regular never makes room again.
- `cue.ts` has only the letters of `SIGNS`. A regular with another name may need more of them; the numbers in `CUE` count places in the list `SIGNS` of `hoops.ts`.
- `. .v2/setup` changes into the main folder. In a worktree go back afterwards, or the tests run on the wrong code.
- After a big merge restart the game server (`game-down`, `game-up`). It mixes old and new files and then says that something is not a function.
- In browser suites wait for `sim.input.active` after a menu. A key pressed before that is lost.
