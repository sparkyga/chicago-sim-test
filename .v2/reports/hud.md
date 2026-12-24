# hud: coordinates, finding one's way, and an interface one can adjust

Branch `claude/v2-hud`. All five points of the brief are built. How modules add pages, options and marks is in `hud-1.md` and `docs/building.md`; new there: "On the screen" and "Addresses and routes".

![street](hud-street.jpg) ![map](hud-map.jpg) ![phone](hud-phone.jpg) ![photo mode and settings](hud-photo.jpg)

## What there is now

**1. The grid** (`src/game/grid.ts`). "2436 N, 912 W" under the street sign, live, in parks and on the lake too. Exact both ways. Search, map, cards, links and pictures use the same numbers.

**2. Finding one's way**
- Routes (`src/game/route.ts`): along streets, sidewalks and paths, for whatever the player travels with; by water in a boat, straight in the air. Line on both maps, and if wanted as dashes on the ground (Settings, Maps). The arrow and the distance follow the route, not the straight line. On foot the arrow prefers a spot with a clear way, and whoever has run into a notch between a wall and a post is sent a step back first. The first line is there about half a second after the waypoint is set, because its map is made while nobody needs it.
- `src/game/scout.ts` and `public/data/ways.bin` (153 KB): where one can stand and where a fence, a bank or a wall is in the way, felt out for the whole map with the player's own steps and collisions. Each square has one level, streets first; what passes below a bridge or over a street on a deck of its own is kept as a link. While a waypoint is set the game feels out the next steps again, so a wall that was moved since makes no difference. On wheels it knows that a bike does not get up a bank of 45 degrees and does not turn into the gap between two parked cars.
- Big map (`src/ui/mapview.ts`, new file): grid lines with numbers, stronger when closer; address under the mouse; a card with blocks, minutes on foot and by bike, address, next trains; a dotted preview of the way; saved pins with names and five colors; a ruler; switches for what both maps show; the list behind the ribbon (waypoint, parked bike, nearest station, pins, last eight places).
- Search takes names, addresses, "2400 N 800 W", corners, own pins, quests, games, people one has met, the parked bike.
- "Copy this spot" gives a link such as `…/#2436N-912W`. It works on the website: a start card offers the spot and "Continue in …", a link opened while playing jumps there.
- Beside a station the line below the neighborhood names the next train. The compass strip has the lake, sun or moon, waypoint and pins. Sunrise and sunset are on the clock card as before. The page with the controls says that the lake is east and how the numbers count.

**3. On the screen** (`src/ui/screen.ts`, `compass.ts`, `preview.ts`, blocks "On screen" and "Maps" in `options.ts`). Five sets (Usual, Everything, Calm, Almost nothing, Off), 15 switches, size 80 to 140 %, how solid the boxes are, five accent colors. Small map: size, zoom, north or view up, square or round, contents. A small copy of the real screen shows every change at once.
- Nothing lies on anything else, in any window at any size: the style sheet places, and what still collides steps back, the less important part first (`ORDER` in `screen.ts`). What one has to press never steps back.

**4. Menu growth**: in the common branch since part 1.

**5. Small things**
- Photo mode (`src/ui/photo.ts`), K or the button on the page with the controls: the world stands still; camera within 6 m that stays out of walls, field of view, hour, weather, figure on or off. The picture is saved with at least 2560 pixels (2048 on phones), with a white edge, address, date and four stars if wanted. Mouse and keys, touch, controller.
- Journal, Messages: the last 60 things that were said or shown. Letters on the picture have a dark outline that grows as the boxes get weaker.
- On a busy computer the menu with the keys opened by itself: the browser's notice that a menu had let go of the mouse came seconds late, when the menu was closed again. That was also why `pad` failed now and then.
- Bug of V1 fixed on the way: phones hid every round button with a word of nine letters, so nobody could steer to starboard at the wheel of the beach house.

## Decisions

- "Usual" is the default and looks as before, with the coordinates added. The compass strip is off in it. Presets only move the switches.
- K used to take a picture at once. Now it opens photo mode, and K again takes it.
- Escape on the map closes list, switches and ruler first. With a card open it goes back to the street, because that is what one wants after "Set waypoint".
- Routes run on squares of 6 m and not on the street network: its sidewalks fall into three parts that do not touch, and the zoo is missing.
- `card.css` (the card at the end of a round) and the rules for `body.playing` got new positions: clear of clock and buttons, following size and strength. The panels of races, flights, bags, softball, ballhawk, strikeout, the hot dog window, the bridge jump, pinball and the hay bale follow size and strength too; at 100 % they stand where their builders put them.
- Where no way leads out, as from a closed yard, the route goes over the nearest fence. At a harbor, whose pin lies in the water, one has arrived where the ground ends. "Go there" for South Pond used to end in the water; now one stands before it (`fronts.ts`).

## Tested

On the state handed in, with the common branch merged up to `ede657b1`. The survey was made at `034b2e9c`; no block of the map has changed since, some hand-built places have.

- `npx tsc --noEmit` clean, data tests 15 of 15.
- Headless: `finder` 30 of 30, `grid` 8, `fronts` 8, `bugs` 10. `finder` follows every street and sidewalk of the map through the survey: 2,561 of 2,562 streets and 8,350 of 8,351 sidewalks from end to end, the other two are named in the suite with the reason. Twenty random ways across the river are at most 1.5 times the straight line.
- Browser: `screens` 51, `phone` 57, `ui` 27 and `map` 21 checks, all passed.

One merge earlier (up to `81d6cde1`, my own code the same):

- 96 random trips between places, 48 on foot and 48 by bike, by made-up people who go where the arrow points and look where they are going: all 96 arrive. On foot nobody is held up, by bike 16 of 48 are at least once, by a post or a parked car.
- Browser: `start` 15, `links` 11, `pad` 15, `photo` 18.

On the state up to `034b2e9c`:

- Headless, 21 suites that a time limit had cut off before: all passed except `tennis` (8 of 9 in about every second run, on the common branch too) and `visit` (11 of 12, known: Maxine).
- Browser, suites whose layout I touched: `gap` 9, `pinball` 26, `rush` 11, `lawnphone` 18, `races` 26, `batting-phone` 19, `softball` 18, `hawk-phone` 25, `live` 13, `fit` 23. `courts-phone` 25 of 27, the same without my work: right after a point tennis ignores Stop for 0.6 seconds, on purpose, and the suite presses it just then.

On the state before (merged up to `e14062df`):

- Headless, 103 suites: 1,613 of 1,635 checks. `bugs` and `fronts` failed because of this branch and are repaired. `bloomingdale`, `green`, `grounds`, `hall`, `halls`, `hawk`, `plane`, `river`, `soak`, `stations`, `stones` and `street` failed in the same places on the common branch without this work; I ran them there in a second copy. `free` picks new places every time, one bus of 20 did not get loose.
- Browser, suites of others that touch the interface: `fit` 23, `races` 26, `tennis` 22, `courts-phone` 27, `batting-phone` 19, `lawnphone` 18, `live` 13, `trains-phone` 7, `orders` 7, `fishing-gear` 16, `beachhouse` 17, `hunt` 19 and `zoo-phone` 4 checks, all passed. `neighbors` 25 of 37, `jobs` 13 of 15 and `gestures` failed exactly so on the common branch too.
- Looked at every page and state in nine windows from 700 by 500 to 2560 by 1080 and on nine phones and tablets, with and without a notch, at three sizes of the interface.

Old checks that were changed, and why:

- `ui`: K opens photo mode now, a second K takes the picture. `pad`: a new block for the page "On screen". `phone`: long words on round buttons.
- `neighbors`: reads what was said and not what is on the screen; more than nine waiting messages are dropped, as before.
- `bugs`: the first step of the tutorial says "Walk a little" and not "Walk down the path", because whoever begins from a link may stand anywhere.
- `grid.sim`: only a comment.
- `screens`: the games in it have their real keys and their real `game` name now. Before that it looked at a layout that nobody ever sees, and missed that buttons disappeared on phones held sideways. Three rules more: every button stays, no text runs out of its box, and at the usual size what a player needs is there.
- `finder`: walkers wait until the ground is loaded, since in the suite they are thirty times faster than anybody. The longest slice of work may not be longer than a frame more than four times in the whole run. Before that a single pause of the garbage collector made the check fail.

New: `finder`, `screens`, `photo`, `links`, `map`, and a check of `ways.bin` among the data tests.

## Wrong or approximate (for LOG.md)

- House numbers come from 37,000 mapped addresses. Half of them are off by less than 6 m. Numbers above 66 in a block are rounded up to the next hundred for display, since houses only use about 00 to 60.
- The forty test addresses are written from memory; 34 of them are also tagged so in OpenStreetMap.
- Routes know no one-way streets, no traffic, no stairs as such, and nothing about ice. A pedestrian is led across the Drive itself only where there is no other way within half a mile. From an enclosed spot, such as a roof, the first metres can be wrong.
- Somebody who does what the arrow says and looks where they are going gets there (numbers above). Parked cars, posts and banks are not on the squares of 6 m: the line on the map can run through a parked car, and by bike the route changes when one comes near such a place.
- The arrow looks for its way five times a second: 0.3 ms in the middle, 99 of 100 times under 4 ms, now and then 10. The first line comes 15 to 30 frames after the waypoint is set, if the game has had some seconds of rest since the start. Right after the start it takes 157 frames here, and 416 when the scout is made four times slower. I have no weak phone to try it on.
- Minutes start from a guess for each way of travel and then learn how fast this player really is.
- Photo mode freezes water, flags and rain as well. The dates on the pictures are those of the game: with another season set, that is a day of that season.
- In windows under about 1000 pixels, or at 140 %, parts such as the clock, coordinates or XP step back while a card, a title or three messages are up.
- Settings and pins are per browser, as before.

## What others must know

- **After the last merge of anything that changes ground, buildings, bridges, fences or hand-built places: `node tests/tools/ways.mjs`** (about 15 minutes, four processes; it needs the machine to itself), then `node tests/sim/run.mjs finder`, and commit `public/data/ways.bin`. For a single place `node tests/tools/ways.mjs --near x z 200` does it in one or two minutes. The suite follows every street and sidewalk from end to end and names those with a wall across them. Without a new survey routes may lead against new walls until the player is near; if the size of the map changes, the old file is not used at all.
- A new box over the picture: see "On the screen" in `docs/building.md`. In short: `rgb(23 37 47 / calc(.9 * var(--back, 1)))`, `scale: var(--ui, 1)`, its class in `ORDER` of `screen.ts` and in `tests/browser/screens.cjs`. `position: fixed` inside `.mid` no longer works, because `.mid` is scaled; `hawk.css` shows what to do.
- `game.photo()` opens photo mode. While it is on, `game.frame` does not run; `game.frozen` keeps lamps and rooms right.
- New settings need a line in `RANGE` or `ONE_OF` (`src/core/settings.ts`).
- `sim.booth` and `game.mirror` are for tests and the settings preview.
- A stray copy of `src/game/route.ts` lies at `/route.keep` on my machine, outside the repository. It is of no use and goes away with the machine.
