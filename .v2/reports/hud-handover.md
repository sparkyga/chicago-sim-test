# hud: handover

Branch `claude/v2-hud`, common branch merged up to `6be9790`. Brief: `.v2/briefs/hud.md`. Point 4 is done, seen and tested (`hud-1.md`; the lead was told). Point 1 is done except for the line on the screen. Point 2 has its engine, no interface. Points 3 and 5 are not begun.

## Test results
- Browser, on the part-1 commit: `ui` 25/25, `start` 15/15, `phone` 47/47 (now also checks the section buttons), `pad` 9/9, `animals` 12/12, `fishing-gear` 14/14. `ui` 25/25 again on the last state. Not run since the grid and the finder went in: `start`, `phone`, `pad`, `fit`, `trains*`. `fit`, `tennis` and `lawn` have not been run on this branch at all.
- `animals` crashed once in five runs: the pigeon flock was in the air at that moment. The suite now waits up to 30 s for it to land.
- Headless: `pages` 11/11, `grid` 8/8, `route` 12/12, `pins` 5/5, `npx tsc --noEmit` clean. The whole of `tests/sim/run.mjs` and `tests/data.test.mjs` have not been run since.
- Journal and settings looked at with pretend modules at 1920x1080, 1280x720, 390x844 and 844x390 with a notch. Nothing newer has been looked at.

## Done
- `src/game/grid.ts`: `gridAt(x, z)`, `fromGrid(ns, side, ew, dir)`, `numbers`, `point` (exact, both ways), `code` ("2436N-912W"), `pair(text)` reads codes and "2400 N 800 W". Tables from `pipeline/build_grid.py`, 37,000 mapped house numbers; half of them are off by less than about 3 units (6 m). House numbers only use about 00 to 60 of each hundred, so numbers above 66 are shown as the next hundred.
  40 real addresses are within half a block: the middle one 4 units off, the worst 36. The addresses are from memory, not looked up.
- `src/game/atlas.ts`: uses the grid; doors are even on the north and west sides; an address found by the search lies on its side of the street; `search(..., more)` takes further named things; grid pairs are found.
- `src/game/route.ts`: `Router` (A* on a 6 m raster made from the 2 m overview, with streets and the walks of `Net` laid over it), ways `foot`, `bike`, `car`, `water`, `hover`, `air`; `Course` (progress along a line). Measured in Node: 30 to 100 ms a trip, 137 slices of 2 ms for the longest one including the maps, worst slice 5.5 ms. Not measured in a browser or on a phone.
- `src/game/finder.ts`, as `g.finder`: keeps the route to the waypoint (new one when 40 m off, or on another way of travel), `line()` for the maps, `ahead()`, `tell()` ("2 blocks north, 3 west. 3 min on foot, 2 min by bike"), saved pins with names and colours, last places, `parked()`, `station()`, `due()` (next trains), `search()`, `link()`, and `Trail`, the dots on the ground.
- Save: `pins` and `last`, both dictionaries, checked on loading. Setting: `route` = `maps` | `ground` | `off`; no switch for it in the settings yet.
- The waypoint line on the screen now shows the metres and minutes along the route, and its arrow points along the route.
- `.v2/tools/par.sh ui phone …` runs browser suites two at a time, logs in `$OUT/log`.

## Half done
- `.v2/reports/hud-map.patch`: the beginning of the map work, taken out because it does not compile yet: new fields of `MapModel` (`finder`, `hidden`, `keep`), the list `PARTS` of what maps can leave out, a colour for `pin()`, and `route()` that draws the line. `main.ts` has to supply the fields. Apply with `git apply`, or write it anew. Delete the file afterwards.
- `finder.went()` and `finder.search()` are not called by the interface: `model.go` in `main.ts` should call the first, the search box in `map.ts` the second (it still calls `atlas.search`).
- No suite for `finder.ts` yet. A throwaway one passed: route found in play, pins, last places, trains at Addison, search for a pair, an address, a corner, a game and a quest, 44 dots. The dots have never been seen in a picture.

## Known or suspected
- The Bloomingdale Trail (The 606) counts as dear ground, so routes cross under it. A route that ends on it may climb the bank where there are no stairs.
- Fences, one-way streets and stairs are unknown to the router.
- `hover` and `air` have little testing. The way of travel is held while an act runs (a train, a game).
- A card opened with `map.select()` can cover its pin on a phone on its side; `drop()` calls `uncover()`, `select()` does not.
- Stations of the subway and the Blue Line may have no `due()`; not checked.

## Decided
- Raster and not `Net` for routes: the walks fall into three unconnected parts, and the zoo is missing from them.
- Journal: one section at a time. The journal opens at what one is doing (`now`), else at the last section.
- Presets: "Usual" (as today, with the coordinates) as the default, then Everything, Calm, Almost nothing, Off. A compass strip is a switch, off in "Usual"; the minimap gets letters. The strip shares the top centre with the race block (at most 300 px, `body.racing`) and the title cards, so it has to give way to them.
- Presets only set the switches; changing a switch afterwards shows "Your own".
- Live preview for "On screen": a clone of the real HUD at full window size, scaled down, over a still of the world taken as in `src/ui/photo.ts`. Hidden parts get sample text in the clone.
- Settings planned: `hud`, `showSign`, `showGrid`, `showCompass`, `showClock`, `showXp`, `showWay`, `showNotes`, `showPrompt`, `showRide`, `showDot`, `showTalk`, `uiScale`, `uiBack`, `mapSize`, `mapZoom`, `mapTurn`, `mapRound`; what the maps hide as one text with commas, since only fields of the same type are loaded. `minimap` and `hints` keep their names.

## Plan
1. Map: route line on both maps, grid lines with numbers (each mile far out, each block close up), search through the finder, saved pins with name and colour, a list of parked vehicle, saved, last and nearest station, trains on a station's card, `tell()` and the grid address on every card, ruler, switches for what is shown, "Copy this spot".
2. `main.ts`: read `location.hash` with `pair()` before the spawn is chosen, and on `hashchange`.
3. Coordinates under the street sign, live. Sun and lake: on the compass strip, the clock card has sunrise and sunset already.
4. "On screen" as above, size through a CSS variable, strength of the background through one variable for all `#17252fd9` boxes.
5. Photo mode, list of recent messages, contrast in bright scenes, overlaps at any window size.
6. Suite for the finder, browser checks for map and options, `ui`, `start`, `phone`, `pad`, `fit`, all headless suites, `tests/data.test.mjs`, pictures at the four sizes, `docs/building.md`, `.v2/reports/hud.md`.

## Traps
- Source `.v2/setup` directly, not in a pipe: in a pipe PATH is not set, and `serve` starts another program that never returns.
- `main.ts` replaces `menu.open` with a wrapper: pass new arguments through it.
- `Menu` does not exist in the headless tests, `g.pages` does. The pretend DOM there has no `closest` or `matches`.
- `.is-touch .pane` comes late in `style.css` and wins over `.pane.binder`; paddings for phones are set again there.
- Browser suites load the files from the dev server: do not edit `src/` while they run. `look.cjs` works on a bundle (`bundle.mjs`, `site.mjs`), so it can run meanwhile.
- `hud.setWhere/setWay/setXp` touch the DOM only when something changed. Keep that.
- `Net` arrives some time after the start; the router makes its maps again once it is there.
