# Handover "race": state of branch `wt/race` (last commit 902449f, common branch merged, `tsc` clean)

## Built, and how far it is checked
- `src/game/race.ts` (types, `Races` = `g.races`, `Race`), `src/game/race/{ghost,marks,panel,stand}.ts`, `src/game/race.css`, `src/game/boats.ts`, `src/landmarks/races.ts`, `src/landmarks/races/water.ts` (one course, `oval`).
- Checked: headless only. `node .v2/tools/race/go.mjs .v2/tools/race/smoke.mjs oval 60` drives the course with a crude pilot: 95.39 s, 0 missed, 2 laps, 120 XP, ghost 6.1 KB, restart by R works with the ghost on.
  The suite `rides` passed (11/11) after boats moved to `boats.ts`, before the race code went in.
- NOT checked: nothing has been looked at in a picture yet (no browser was started): marks, arch, jetty, board, cards, ghost, camera flight. Not tried: phone, controller, penalties, wrong way, leaving with a lent boat, locked courses.
  Medal times of `oval` are guesses. Frame rate: 60 and 30 fps gave 95.39 and 95.25 s, but that pilot steers by state, so it proves nothing; the test with a fixed script of keys is still to be written.
- Missing: journal page, map pins and line, settings entry, maker's runs, bots, seven more courses, old quests as courses, suite `tests/sim/races.sim.mjs`, `reports/race-1.md` for "plane".

## The race system (interface; comments in `race.ts` lines 10-78 are the full text)
- `g.races.add(course)`, `open(id)` card, `visit(id)` go there and open it, `begin(id, fly?)` to the grid, `leave()`, `best(id)`, `medal(id)` 0..4, `locked(id)`, `pins()`, `pastimes()`, `gold[id]` = shipped fast run, `onFinish[]`, `on` = the running `Race`.
- Course: `id, name, line, kind (water|ground|air|foot), rides[] (first is lent), start {x,z,yaw,y?,v?}, gates[], laps, medals [bronze,silver,gold,Skyline], w, mark, miss, sea (wind for its waves), hour, after (gold there opens it), at {x,z,look}, scene(g, race), key (old save key), done(result)`.
  `hour` is only a field so far: `Game.outside()` has to use it (and put the time back).
- Gate: `x, z, yaw? (default halves the turn), w?, y? [lo,hi] above the surface, mark?, must?, rule?(vehicle) => text | null`. Marks: pair, left, right, arch, pylons, ring, line, none. `line` draws no posts or paint yet.
- Rule for all water courses: green can = keep on your left, red cone = keep on your right. The last gate is the finish (arch) and cannot be skipped.
- Clock: starts with the frame that turns green, `v.sync()` zeroes the step remainder; crossings are interpolated between frames. Miss: `3 s + 2 * metres missed by / top speed`, so cutting never pays. `must` gates have to be gone back for.
- Clean start: throttle pressed at most 0.32 s before or 0.16 s after green gives `v.kick(1)`. Buoys are soft: `v.slow(0.84)`, once per 0.5 s.
- Keys: R and E held 0.45 s (restart, leave), taps do nothing. After the finish R again, N next, E leave, locked for the first 0.5 s. Card: E start, 1/2/3 rival, Backspace closes, walking 5 m away closes.
- Ghosts: 8 Hz (4 Hz over 4 minutes), 6 bytes a sample, own localStorage key `chicago-sim.ghosts`, 600 KB, oldest go first. Time base includes penalties. `Replay(run, to)` stretches a run: one shipped run serves as gold pace and, once gold is won, as the maker's.
- XP: first finish 40, medals 30/50/80/100 once each, new record 10 at most 3 a day. Counters `race:<id>:n`, `race:<id>:m`; record `best['race:<id>']` or `course.key`.
- `Act.drives` (game.ts 68): vehicle, camera and distance go on as usual and `act.update` runs after them. `goTo(..., { then })` runs on arrival and keeps the boat from being called. `garage.board(id, x, z, yaw)` lends a vehicle. `Vehicle.hold / auto / push / kick / slow / sync`.
- Setting `raceAgainst: 'best' | 'gold' | 'off'` is in DEFAULTS.

## Agreed with others
- "free" (told, no answer yet): `Vehicle.glide(h)` in vehicles.ts 203 is theirs (shore, docks, walls, wedged hulls), `Hull.drive` and `Hull.float` in boats.ts are ours. Boats step at 1/120 s, no Math.random in there.
  Fairways I asked to be kept free: Belmont mouth x 1290..1420, z -2520..-2380; basin x 1100..1290, z -2560..-2280; Diversey channel x 1430..1600, z -1440..-1370; strip east of its docks x 1405..1460, z -1400..-700; river and canal.
- "hud" (agreed): `g.marks.push({ id: 'races', title: 'Races', pins, line })`, called up to 20 times a second, so return kept arrays; in `dots` the next gate comes first. `g.pages.add({ id: 'races', title: 'Races', build, count })`, parts in `src/ui/kit.ts` (`rows`, `medal(0..4)`, `stats`),
  `g.options.add(...)` for settings, `g.pages.open('races')` from a board. Medal 4 is called "Skyline" there. Their presets leave `.hud .race` alone; `body.racing` is set during a race.

## Findings
- Boats turned like barges: turn rate is 2.835 / v for the motorboat (grip * 4.5 * 0.42 / v in boats.ts `drive`), so the radius is 155 m at 21 m/s and 60 m at 13. That is the first thing to change; the present file is a straight port of V1.
- The old slalom (`jobs/buoys.ts`: gate (1388,-2437), ten buoys) was spaced for that. Faster boats keep old best times beatable, slower ones would not.
- `afloat` (vehicles.ts) wants 0.45 m of water and no deck between 1.5 m under and the height of the boat over the surface. Off the pier at (2318, 787): deck y 2.7, water from z 791, 0.45 m deep from z 793, 1 m from z 800.
- Moored boats exist only May to October (`warm()` in exteriors/harbors.ts); a course through the docks must work with and without them.
- Ponds have their own level (`W.waterLevel`), lake and river are 0. The water shader has no real waves, only shading: a wave field for the jet ski needs a mesh of its own, always a little above the flat lake, and the same height function in `Hull.float`.
- Aboard a boat E always means getting off, so the offer beside a jetty uses `key: 'Enter'`; a controller has no key for it yet.
- main.ts 117: title cards run out unseen during a race (css hides them). Add `&& !game.races.on`.
- Edge of play: keep gates 60 m inside it on the water, 250 m with turns in the air (`reports/border-1.md`).

## Plan
1. Look at the first course in pictures and film strips, fix what is ugly, write `race-1.md`, hand it to the lead for "plane". Put the board of a jetty at its shore end: today nothing is offered where `at` puts the player.
2. Boat feel in `boats.ts`. Targets: motorboat radius 35-40 m at 20 m/s, jet ski 22-28 m at 24 m/s, 0.6 rad/s on the spot, bow up before planing (about 8 m/s), then flat and faster; lean into turns; slide that throttle holds and lifting off catches; hops over waves and wakes, engine flares in the air.
   The one mechanic: hold a turn at speed and the hull loads up (0.6 to 1.6 s, seen in the outer spray and heard); straighten and it whips out with up to +6 m/s for about 1.5 s. Sawing at the wheel empties it. Must work with stick, keys and controller.
   Then wake as a ribbon mesh with the widening in the shader, spray by lean and load, engine loop by load, camera that falls back with speed.
3. Courses, sketched on the overview, to be measured with `.v2/tools/race/water.py` and driven: (1) `oval` x 2286..2412, z 868..1068; (2) Belmont sprint, from the north end of the docks (about 700,-3050) through the moorings to the mouth (1390,-2440); (3) lakefront run, Belmont mouth to Oak Street (about 2420,1850) round the hook pier (2480,560) and back,
   about 4.4 km each way; (4) river slalom, North Branch from about (-1500,-250) by (-900,420) into the turning basin x -700..-470, z 1040..1220, then down the canal from (-400,1080); (5) hairpins at Diversey, x 1500..1800, z -1500..-1300; (6) night course by buoy lamps in the bay x 2150..2900, z 1100..1800, `hour: 22`;
   (7) jet ski with ramps and a wave field off Theater on the Lake, x 1800..2300, z -900..-500; (8) swan derby on South Pond, about x 1420..1560, z 250..390, with swans in the way; (9) the old slalom as a course with `key: 'buoys'`. Reverse layouts by `after` for two or three. Then rings (`key: 'rings'`) and the bike sprint (`key: 'sprint'`) if clean; the quests stay.
4. Bot in `tests/sim`: pure pursuit on a racing line, optimised per course, plus versions with late reactions, wrong lines and misses. Skyline = best bot run, gold about 6 % slower, silver 15 %, bronze 35 %; adjust by the error runs. Record its runs as the shipped ghosts.
5. Suite `races`: all courses finish by bot; same keys at 30 and 144 fps within 0.02 s; penalties, `must`, restart, leave (own and lent boat), teleport, menu pause, old saves, ghost packing and size limit, nobody left on the water without a boat. Extend `jobs.cjs` if the slalom moves over.
6. Journal page, map pins and line, settings, two or three timekeepers as locals (Belmont, North Avenue, South Pond), pictures by day, night, winter and on a phone in both directions.

## Traps
- `Races.keys()` runs in `Game.frame` before digits and R are read; anything new on a card must eat its keys there, or it calls a vehicle.
- `panel.point()` (panel.ts 71) uses the camera's last matrix: call `updateMatrixWorld()` first, or the edge arrow lags one frame and is wrong in headless runs.
- `Race.again()` and `start()` build the ghost twice in the same words: make it one function. `marks.ts` creates geometry anew for every race; restarts reuse it.
- `.ask` rules in style.css hide the phone's round buttons while a card is open; the cards use that class on purpose.
- Tools: `.v2/tools/race/` has `water.py` (map picture with grid), `go.mjs` (runs any script inside the game), `probe.mjs` (depth and height grid), `smoke.mjs`.
