# hud: handover

Branch `wt/hud`, common branch merged up to `5a36bfc`. Brief: `.v2/briefs/hud.md` if it is there. Point 4 is built and described in `hud-1.md` beside this file; points 1, 2, 3, 5 are not begun.

## First, before anything else (I never got a browser here)
1. Look at the new pages: `node .v2/tools/bundle.mjs && node .v2/tools/site.mjs &`, then `look.cjs` (example at its top, `fake.js` adds pretend modules), 1280x720 and 1920x1080, `--phone --notch`, `--side --notch`.
   Unseen so far: every page, all new CSS (`src/ui/style.css`, block "journal and settings"), the flag and the course line on the maps, `medal()`.
2. Run `tests/browser/{ui,pad,phone,animals,fishing-gear,tennis,lawn,fit}.cjs`. I rewrote the journal checks in `ui`, `animals`, `fishing-gear`; the others should pass unchanged but were not run.
   In `phone.cjs` add `.sections button` to the size check (skip the off-screen check for it, as for `.tabrow`).

## Built
- `src/ui/pages.ts` registry without DOM (`g.pages`, `g.options`); `binder.ts` the component: names at the side or in a row above, one section open; `kit.ts` rows, medals, bars; `journal.ts` and `options.ts` the game's own sections (moved out of `menu.ts`).
- `src/ui/map.ts`: `Mark`, `Trace`, `Layer`, drawn by `mark()`, `flag()`, `trace()` on both maps; card with a button of the module's own. The race builder asked for this shape and builds against it: do not change it.
- `quests.ts`: `hint`, `hint(id)`, `hinted`, `begun`. `game.ts`: `onSettings`, `marks`, `Act.game`. `pad.ts`: LT and RT turn the sections.
- `tests/sim/pages.sim.mjs` 11 of 11 and `npx tsc --noEmit` clean, both after the merge. `docs/building.md` has a new part.

## Found
- `atlas.numbers()` (`src/game/atlas.ts:121`) is one linear formula from `names.json` (`addr`). Against 72 streets with a known number: median 4 address units off (8 m), worst 39 (Wells). `node .v2/tools/grid.mjs` prints it. My numbers for small side streets are from memory: check them before calibrating on them.
- 800 units are a mile, so one unit is 2.01 m; block = 100 units = 201 m. State Street is x = about 1730; the lake side is E.
- `Atlas.search` (`:187`) already knows places, corners ("a and b"), "1060 w addison", stations, hoods. Missing: "3733 N Southport" with the half block to the right side, "2400 N 800 W", games, marks, quests, locals.
- The street sign is set in `Game.guide()` (`src/game/game.ts:482`), the waypoint ends within 14 m (`:491`), the panel for keys in `status()` (`:581`), `K` and `P` at `:385`.
- `hud.setWhere/setWay/setXp` write DOM only through `text()` and `show()`, so they cost nothing when nothing changed. Keep that.
- Routes: `src/landmarks/street/net.ts` `Net` has links with class and vertices, junctions at both ends (`:148`), and a separate walking network with corners (`:165`). It is loaded by the street module; the map must not load it twice.
- Trains: `src/landmarks/trains/line.ts`: a train every `HEADWAY` = 150 s per line and direction, `halts[].from/to` seconds after departure, `phase` per line (`src/landmarks/trains.ts`), clock in `fleet.clock`. Next train at a stop = `(from + phase - clock) mod 150`; check the sign against `Fleet`.
- Overlaps are handled by CSS alone (`style.css`, from "phones and tablets" on): the rules hide or move parts with `:has()`. `tests/browser/fit.cjs` checks eight phone sizes for overlaps.
- The race block is `.hud .race`, top centre, at most 300 px, `body.racing` while a race is on.

## Decided
- One section at a time, not one long page: 40 quests, 78 places and 29 fish pictures would be slow and long on a phone. The journal opens at what one is doing (`now`), else at the last section.
- Live preview for the screen options: a box at the top of "On screen" with a clone of the real HUD (`hud.root.cloneNode(true)`, minimap drawn over it) at full window size, scaled down, over a still of the world taken like in `src/ui/photo.ts` (render and read in the same task). So it is right for every window and phone. Parts that are hidden right now get sample text in the clone.
- Presets only set the switches; changing a switch afterwards shows "Your own". Size through a CSS variable on `.hud` (`zoom` or font size; test which keeps the safe areas), strength of the background through one variable for all `#17252fd9` boxes.
- Settings fields planned: `hud` preset as text, one boolean per part (`showSign`, `showGrid`, `showCompass`, `showClock`, `showXp`, `showWay`, `showNotes`, `showPrompt`, `showRide`, `showDot`, `showTalk`), `uiScale`, `uiBack`, `mapSize`, `mapZoom`, `mapTurn`, `mapRound`. `minimap` and `hints` exist and keep their names.

## Plan
1. Checks above, fix what looks wrong, commit, tell the lead that point 4 is seen and tested.
2. `src/game/grid.ts`: `gridAt`, `fromGrid`; start from the linear formula, then a correction table along each axis made from the big streets, straight lines between them, monotone, inverse by the same table. Line under the street sign, live. Suite `tests/sim/grid.sim.mjs`: twenty landmarks within half a block (50 units), there and back within 1 m.
3. Map: grid lines with numbers, search with addresses and grid pairs, several pins with names and colours (save: a new list field in `FRESH`; `check()` in `src/core/save.ts` keeps only strings in arrays, so use a dictionary or extend it), last places, parked bike, ruler, layer switches from `g.marks`.
4. Route on `Net` (A*, in slices of at most 2 ms a frame, again when 40 m off the line), water by a coarse grid of `world.classAt`, straight for flyers; on both maps, dots on the ground as an option; "6 blocks north, 3 west, 4 min by bike".
5. HUD parts and "On screen" as above, compass, next L train, sun times, lake to the east.
6. Codes for a spot (`#2436N-912W`): read from `location.hash` in `main.ts` before the spawn is chosen, "Copy this spot" on the card and in the photo.
7. Photo mode, list of recent messages, contrast, phone in both directions with a notch. Suites `ui`, `phone`, `pad`, `start`, `fit`; pictures at the four sizes of the brief.

## Traps
- `main.ts` replaces `menu.open` with a wrapper: pass new arguments through it.
- `Menu` does not exist in the headless tests, `g.pages` does. The pretend DOM there has no `closest` or `matches`.
- `.is-touch .pane` comes late in `style.css` and wins over `.pane.binder`; paddings for phones are set again there.
- The browser suites need the dev server (`import('/src/...')` in the page); only `look.cjs` runs on the bundle.
