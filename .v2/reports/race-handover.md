# Handover "race": state of branch `claude/v2-race`

Read `race-1.md` for the interface of the race system (it stays as it is). This note is about what is done, what is only half done, and what comes next.

## Done and checked
- **Race system** (commit 061b65a, handed to the lead for "plane"): suite `races` 51/51, all headless suites passed at that commit, looked at on desktop and phone. The same keys give the same time at 30, 60 and 144 frames per second.
  New there: gates that can be read from afar, `line` marks for land, `hour`, prompts off (`g.prompts.quiet`) and place names waiting during a race, only the Menu button on phones.
- **Boat feel** (`src/game/boats.ts`, table `FEEL`), measured with `feel.mjs`: motorboat 21 m/s, flat out it turns on a radius of 32 m; jet ski 28 m/s, 21 m; swan 5.2 m/s, 8 m. Space swings the stern round (boat, swan). Small hops over chop.
  The one mechanic: hold a turn at speed, the hull loads up (0.4 to 1.35 rad turned), straighten and it whips out by up to 7 m/s. Weaving on a straight gains nothing (best of 18 patterns equals straight).
- **Wake** (`src/render/wake.ts`), spray, slaps, engine tone, camera that falls back with speed: `garage.ts` (`wash`, `trail`), `game.ts` (`view`). Seen in pictures for the motorboat; good.
- **Bot** (`tests/sim/pilot.mjs`, tuned lines in `tests/sim/lines.json`). In the full game, without a miss:
  oval 59.17, oval-back 59.75, hairpins 75.64, hairpins-back 85.62, harbor 50.83, harbor-back 52.90, dipper 56.28, waves 83.50, swans 107.17, lakefront 330.20 s.

## Half done, not checked
- **NO suite has been run since the boats changed** (neither headless nor browser). Do that first: `races`, `rides`, `soak`, `slips`, `fishing`, and in the browser `jobs`, `rides`, `phone`, `pad`. `tests/sim/races.sim.mjs` has a crude pilot of its own with fixed numbers and may need `Pilot`.
- `river`: 107.01 s in the tuning tool, but in the game the bot got stuck under the Ashland bridge. Cause found: the next chunk had not loaded, and unloaded ground counts as land. Fix written, NOT RUN: `Race.wait()` holds the lights until the map is there (at most 10 s, `patience`), and the test driver lets the loader work. Run `.v2/tools/race/all.sh river`.
- Mist (`fx.ts`: thin particles have no edge now, which touches every effect with alpha under 0.45) and stronger light on the steep waves (`bumps.ts`): changed after the last pictures, not looked at.
- `swans`: the browser hung (3.7 GB) when filming it. The bot took a swan boat for stuck at full speed; that is fixed, but nobody has filmed it again, so the hang is unexplained until then. The swans themselves have never been seen.
- All `medals` in `src/landmarks/races/water.ts` are guesses. `people.mjs` drives each course with three kinds of simulated people to set them; its first run was interrupted, no results.
- `at` of every course except `oval` is unchecked, and only `oval` has a stand (`src/landmarks/races.ts`). Is the spot dry, is there a way to it?
- Courses other than `oval` and `waves` have not been seen in a picture.

## Decided
- The old quests (`jobs/buoys.ts`, `rings.ts`, `sprint.ts`) stay as they are: their clocks start flying, so old best times would not be comparable.
- Ramps and steep waves are data (`Course.over`, `race/bumps.ts`), only there during the race; the same formula moves the hull and draws the sheet. Wave time starts at green, so everybody gets the same waves. Swans go by the race clock for the same reason.
- `dipper` is at 22:00, laid out like the real stars, the last two pointing to Polaris, the finish. `lakefront` is for the jet ski: in the motorboat it would take seven minutes.
- Reverse layouts open with gold: oval, hairpins, harbor.
- Harbor: the bot found no room between the star moorings, so the course passes west of all three.

## Next
1. Suites (see above), then `river`, then film `swans`, `waves` and all others.
2. `people.mjs` for all courses, set medals: Skyline near the bot's time, gold about 6 % slower, silver 15 %, bronze 35 %, corrected by the simulated people.
3. Stands with boards for the other courses, one or two timekeepers as locals.
4. Ship bot runs as `g.races.gold` (dynamic import of a small JSON), suite `courses` in which the bot finishes everything.
5. Journal page, map pins and line, settings entry with the interface in `hud-1.md`, once hud is in the common branch.
6. Pictures by day, night, winter, phone both ways; sound has not been listened to by anybody. Then `reports/race.md` and hand in.

## Tools in `.v2/tools/race/` (first line of each explains it)
`all.sh [ids]` bot on courses, four at a time; `maps.sh` its lines on masks; `mask.mjs`, `mask.py` where a boat floats; `tune.sh seconds ids` searches faster lines; `people.mjs`; `feel.mjs`; `why.mjs` what stops the bot; `film.cjs` pictures of a race; `wake.cjs` pictures of a boat.
Run `mask.mjs` first on a new machine: the masks were in `$OUT` and are gone.

## Traps
- Actions for `film.cjs` that contain commas need `|` between them. A script that never reaches its gate runs for minutes: use `timeout`.
- In headless scripts yield to the event loop now and then, or no new chunk ever loads.
- `run.mjs` already runs three suites at a time: start it once, in the background, not three times.
- "free" owns `Vehicle.glide`, "race" owns `Hull`. Aboard a boat E means getting off, so a jetty offers Enter (A on a controller).
- `Races.keys()` runs before digits and R are read; anything new on a card must eat its keys there.
