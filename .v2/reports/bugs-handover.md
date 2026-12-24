# Bugs: handover

Work stopped in the middle, on the lead's request. Nothing here has been through the full suites since the changes.
The common branch was last merged at the start (`96b2a0b`).

## Suites on the unchanged code

- Headless: all passed, about 6 minutes beside the browser suites.
- Browser: 59 run, three failed. None of them has been looked into or run again alone; the machine was overloaded (load 15).
  - `lawnphone`: "stones: 0 skips with two thumbs".
  - `walk`: "boundary holds on all sides", east "not reached". Perhaps the check is out of date: the lake now reaches further.
  - `wrigley`: "a bike rides in through the service gate onto the field (x -382)".

## Fixed, with steps to repeat on the old code

- French, German and similar keyboards: letters now go by what is printed, WASD by place, and names on the screen follow
  (`src/core/keys.ts`). Before: on AZERTY press M, no map. Tried in the browser with AZERTY events only.
- Mac: hold W, press Cmd, let go of both: the player walked on. Now Cmd lets go of all keys.
- One failed request at the start ended in "Could not load". Now three more tries (`src/core/get.ts`), "Try again", and a
  missing far tile no longer stops the game.
- A block that does not load, or no connection, is now said instead of "Loading this block" for ever.
- Damaged saves: words in `best`, `counts`, `far`, `quests` are dropped. Settings outside their range are put right.
- Full or forbidden storage: the player is told once, and it is written as soon as there is room. A code from another device
  is not taken over when it cannot be kept.
- "Continue" on an L platform, a roof, a bridge or a floor indoors: `at.y` in the save, optional. Old saves have none.
  The position is also written when the page goes away.

## Tests

- `tests/sim/saves.sim.mjs`: 9 of 9.
- `tests/browser/continue.cjs`: 8 of 8. Indoors has no check yet.
- `tests/sim/tinker.sim.mjs`: begins 21 things and disturbs each. 2 of 3: "Ride the deer: not offered again". I think that is
  the test (the carousel has moved on), not the game, but I have not shown it.
- No test yet for: keyboards, Cmd, retries and missing blocks. The checks were made with the scripts below.
- `tsc` passes. The data test, the full headless set and the browser suites have not been run on the changed code.

## Suspected

- Dvorak: every key stays in its place and labels follow, but texts such as "R takes you to open ground" name the wrong key.
- Two tabs: the later one to write wins, up to a second of progress is lost. Read in the code, not tried.

## Not looked at

- Phone player, small and large phones, calls; a controller; left-handed layout; page zoom; slow connection as such.
- An hour of mixed play: memory, objects, sounds that stay on.
- First-time player and explorer in the browser; pictures were not looked at.
- Curbs with a hole, the railing where stairs meet a footbridge.
- Nothing to pass on to the other builders yet.

## Scripts in `.v2/tools`

- `monkey.cjs SEED SECONDS`: real keys, clicks, resizes, lost pointer in the browser. Seeds 1 and 2: no errors, nothing stuck.
- `net.cjs flaky|far|dead|chunk`: broken connections. `keys.cjs`: AZERTY and Cmd.
- `harvest.sim.mjs`: finds everything that is offered in the city. Copy it into `tests/sim` first; `PART` and `OF` split it.
- `build.sh OUT suite…`: builds headless suites without running them.
- Run them from the repository root with `URL` set.
