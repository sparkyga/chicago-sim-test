# Building places

How to add a hand-built place, a person, a quest or a game. Read `src/landmarks/`, `src/game/game.ts`, `src/game/builder.ts` and `src/render/people.ts` alongside this.

## Ground rules

- Everything runs in the browser on the player's own computer or phone. No server part, no online features, no accounts. Nothing is fetched except live weather and scores, which `src/core/live.ts` handles.
- No downloaded models, textures, sounds or fonts. Geometry and sound are made in code. Artwork is drawn on a canvas.
- No logos. A name in plain lettering is fine. Do not copy lyrics, scripts or long quotes.
- Real positions, sizes and heights wherever the map data has them. Write down whatever is guessed, for `LOG.md`.
- Interface text is short and plain. Sentence case. No exclamation marks in a row, no sales talk. American English: `you`, never `one`. People of the city talk with contractions, the interface does without. The L, the Drive, around and not round.
- A module may add to a shared file, but only small additions that leave existing behaviour alone.

## Coordinates

x is metres east, z metres south, y metres up. y = 0 is the surface of Lake Michigan; streets are at about 4 to 7. North is -z. The centre is 41.92 N, 87.65 W.

- Player and people: yaw 0 looks north, positive turns left. Forward is `(-sin yaw, -cos yaw)` in (x, z).
- Models (`Shape`, `Builder`): +x forward, +y up, +z right. Turn `a`: 0 points east, a quarter turn (`Math.PI / 2`) points north. So `a = yaw + Math.PI / 2`.
- OpenStreetMap ids carry their kind: `w209908896`, `r17238872`, `n123`.

Look up real shapes with the map tool (Python in `.venv`, data in `data/work`, which is not in git):

```bash
.venv/bin/python pipeline/look.py near -1135 -3309 40
```

```bash
.venv/bin/python pipeline/look.py ring w209908896 0.4
```

`name REGEX` finds by name, `ground X Z` gives the bare ground height.

## Past the edge

The city goes on past the line, to be seen and not reached:

- The first 370 m are the map itself, in full detail: streets, houses, trees, parked cars, traffic (`CONTENT_MARGIN` in `pipeline/common.py`).
- Then comes `World.beyond` (`src/world/beyond.ts`, data in `public/data/beyond`, made by `pipeline/build_beyond.py`): single houses near the map, rows of houses and clumps of trees farther out, and in the distance only what is tall. How far each goes depends on the height of the eye, see `FULL` and `LITE` at the top of the file. It loads after the first picture and nothing in it is solid. The ground and all that is tall come at once, rows of houses and clumps of trees when the eye is close enough or high enough to see them, lamps and cars when it gets dark, the fine picture of the ground beyond five kilometres in the air or on the large map (`pipeline/split_beyond.py`). The map draws its own far side with the same rows, clumps and lamps, so both sides of the line look alike.
- Downtown towers are in `skyline.bin`. The ones with a shape of their own are listed in `HAND` (`pipeline/common.py`), so that nothing else draws them.
- When the map grows, chunks and streets get other numbers and tracks begin elsewhere. Give places in world metres, or in metres from a station, never as a number of a chunk or a street or as metres from the start of a track.
- The order of the steps is in `pipeline/build.sh`. After a change to ground, houses or trees near the edge: `beyond_houses.py`, `build_skyline.py`, `build_beyond.py`, `write_chunks.py`. For ground alone `build_beyond.py plan` and `write_chunks.py` will do.

## Custom buildings

These eight have no drawn walls near the player, so a module has to draw them completely, roof included: `r17238872` Wrigley Field, `w209908896` Music Box, `r2826708` Elks Memorial, `w23986733` Conservatory, `w210686223` Kovler Lion House, `w417380833` North Avenue Beach House, `w210321765` The Wieners Circle, `w186667195` the Honeycomb. The list is `CUSTOM` in `pipeline/common.py`. All other buildings are drawn from data; give them signs and details on top, and keep additions at least 3 cm off the wall.

Far away the same eight are shown as plain boxes. Those go when the detailed chunk loads, so the outside of a custom building needs `r: 'chunk'` to appear at the same moment.

## Ordinary houses

All other buildings are dressed by rule, and a module that puts something on one of them has to say so.

- `pipeline/build_houses.py` decides once for every building what it is: style, colours, which neighbours match, trade, number on the door. It writes `public/data/houses.bin` in a few seconds and leaves the chunks alone. Run it after every change of the chunks, or houses swap their clothes. `src/world/build/look.ts` turns that into windows, doors, bays, the edge of the roof and the porch.
- Walls (`facades.ts`), steps, porches and roofs (`houseTrim.ts`) and the shader (`src/render/walls.ts`) share the measures of `floors()` and `frontOf()` in `look.ts`. Change them in all places at once, or a stair leads to a window.
- Homes without a page have a `plan` (`PLAN` in `look.ts`): the window over the door and the others beside it, low stair windows, what a wooden house stands on, a ground floor of stone. It reaches the shader in the fourth byte of `color` (255 less the plan) and comes out in `inf.z` over 256. A page never has one, so whatever a plan does cannot change a page. `oriel`, `tower`, `crest` and `back` are shapes that only such houses get. Fronts over 40 m are divided into houses of about 28 m, each with its own brick (`joints` in `facades.ts`).
- **The row of openings** (`rowOf` in `look.ts`): a page says how many windows stand side by side on the second floor, the sides of a bay among them (`row`), and `rowOf` turns that into the row for the wall at hand: a wide group and one single window over the door, three or four in even steps, a group with a single one on each side, one beside a bay, single groups on the walls of a front that steps back (`partOf`). A home by rule gets its number by lot from `ROWS`, counted on 1,900 photos by age, kind of window and width. It goes to the shader in the byte of the plan: bit 128 (`PLAN.TOLD`) says that the bits 1 to 8 and 64 mean the row; 16 and 32 keep their meaning. That is why glass block in the basement is told by a wall length below zero. Schools, courts, shops, big buildings and rows of more than seven are laid out by width as before.
- `node tests/tools/rows.mjs` counts how many homes have as many openings as their photo (`--list 20` names some that do not), `--bare` lists walls toward a street without a window over the ground floor and fronts without one beside the door. The windows of the shader are copied there (`windows` in `tests/sim/openings.mjs`): change them together. The suite `rows` watches both.
- How often a house has what is counted: `SHARES` in `look.ts` says it by decade from the pages, and `STREET` beside it corrects that by 493 fronts that were noted from street photos, by eye and by lot (`tests/tools/fronts.json`). `node tests/tools/shares.mjs` prints photos and rules side by side in five seconds; with `--fit`, three or four times in a row, it moves `STREET` toward the photos. For the colours of the walls the same factors stand under `street` in `pipeline/colors.json`, fitted by hand. Judge a new rule by this table, not by a few houses.
- Two neighbours are of one build (and look alike) when height, size, width and line of the front are as good as equal: `rows` in `build_houses.py`, measured on pairs that both have a page.
- The long wall of a corner house on its side street is no front (`flankOf` in `look.ts`): uneven columns, a stair, a plain door near the back. A new house that no alley, drive or lot reaches has a garage door in its front and a drive (`bdrive`, `driveOf`). The shader has the measures of both. `node tests/tools/walls.mjs` counts long walls without a door and fronts with one hole a floor.
- `node tests/tools/oldhouses.mjs` counts what the rules make of them, takes samples to look at, and says with `--save` and `--check` whether a house with a page has changed.
- Whoever hangs a sign, a door or a clock on a mapped building needs its walls to stay as they are. `src/world/hung.ts` lists these buildings: nothing sticks out of their walls, and they keep their colours and windows. The suite `houses` fails and names the place when one is missing. Then:

```bash
HUNG=1 node tests/sim/run.mjs houses && .venv/bin/python -I pipeline/build_houses.py
```

- Words on houses come from one picture, `src/render/signs.ts`: `ROWS` rows of lines, words, digits and single letters, and below them (`SPELLED`) how every name over a shop is put together from the letters. The numbers in the shader (`letters`, `word`, `digits`, `spell`) count its cells. The names are in `src/render/shopnames.ts`, a list for every trade and one for factories, all made up, none that of a business with a license. `nameId` in `look.ts` gives each its number. `src/world/build/spread.ts` says where in the lists a block of the map begins, so that no name hangs twice within 600 m; it is made: `WRITE=1 node tests/tools/names.mjs` after a change of the names or of many shops, without `WRITE` it counts.
- `src/world/build/shops.ts` decides for every shop along a front what kind of front it has (`FRONT`: painted wood, tile, metal, bricked up, dark paint, new, a door that rolls up; by the year of the house and by street), what it sells, its name, whether it stands empty, what hangs over it, and at which end the door to the flats is. `facades.ts` draws one piece of wall for each and builds awnings, slabs, lamps and signs. The shader has the measures of each kind in `GLASS` and `PANES`, and in `HOURS` when each trade opens and closes (`uHour`). A house with things made by hand on it (`made`, or in `hung.ts`) keeps the front it always had, `FRONT.MADE`. The door of the shop stays where `shopDoors` in `look.ts` says.
- The names of today (`landmarks/hoods/today.ts`) hang in front of those walls. `src/world/build/boards.ts` tells the rules where, so that no awning covers a name, no shop with one stands empty and the window shows what the name says. Run `python3 -I pipeline/boards.py` after every change of `today.ts`; the suite `book` notices when somebody forgot.
- `Chunk.doors` lists every front door, of shops too, with four numbers each: x and z in chunk metres, the angle out, and how far one walks straight on. The gardens (`yards.ts`) keep clear of them, and begin before the porches, whose floors `buildProps` gives as `pads`.
- Nothing that hangs on a house or stands before it may meet something else: `node tests/tools/joints.mjs --every 6` lists in a minute, for a sixth of the map, which steps, porches, bays, awnings, flags, wires and things made by hand run into walls, sidewalks, trunks, poles, cars, each other or a door; without `--every` it takes the whole map, with `--near x,z,r` one place. In `houseTrim.ts`, `reach` says how far a porch or a roof over a door may go to each side before a bay or the corner of the house, and `over` collects what hangs out of the fronts, for the trees. A front with stairs made by hand needs a clearing with `doors: true` round the middle of its wall, or the rules put a second flight behind them.
- `STOOP`, porches and walks look for the sidewalk in the ground classes of the chunk. Where there is no room, the door is at the level of the sidewalk. Before a house that looks over the edge of its block, the ground of the next one comes from a list (`src/world/build/borders.ts`, read by `border.ts`): run `BORDERS=1 node tests/sim/run.mjs borders` and then `node tests/tools/walks.mjs --edges --fresh` when the tiles or the front walls of houses have changed. The suite `borders` says when it is out of date.
- The shader for walls comes in two programs: one for homes, garages, roofs and trim, and with `BIG` one for buildings with shops and for the big ones. Long programs take some computers seconds to get ready, so keep them short: draw brick, stone or a line of letters once and decide before that where it goes, read soft noise from `nz`, and put a new feature into the program that needs it. `world.warm` has them made while the map loads.
- Phones (`world.lite`) get `LITE`, with less behind the windows, and cornices, awnings and porches only close by. `DECO` adds wreaths and lights around Christmas (`uDeco`; the lights in the gardens have `uFest`, pumpkins stand on the steps, see `yards.ts`).
- Porches, balconies and fire escapes keep clear of rails and platforms. `houses.bin` marks the houses beside them, because a chunk does not know what lies in the next one.
- After a change in the shader `PORT=5181 node tests/tools/shaders.cjs` says in a few seconds whether everything still compiles, also the walls for phones.

## The map brought up to date

The outlines are from 2015 and the heights from April 2017. `pipeline/today.json` says what changed since, and `pipeline/renew.py` puts it into the finished chunks, the far tiles and the overview; all other tiles stay as they are, to the byte.

- `fetch_2022.py` gets the surface of spring 2022 (and that of 2017 on the same grid), `fetch_now.py` the outlines of 2022, photos from the air of 2022 and 2025, lots with addresses, permits of the city, years of the assessor. About 1 GB, all public.
- `renew_find.py` compares and decides. A house goes when the survey of 2022 has nothing there, or when a permit and the photo of 2025, or a permit to tear down and one to build on the very same lot, say so. A permit alone takes nothing away. Houses later than the survey stand by rule: 0.9 of the lot wide, in line with the neighbors, 23 m deep, 3.05 m a floor and 3.1 m for foot and roof edge (medians of 764 that were measured).
- What was seen by eye is in `looked.json` and `drawn.json`. In the first: `new`, `empty`, `paved`, `keep` are lots; `stay` a house that stands in spite of its permit; `hold` one to leave alone; `left` one that stood in 2022 and is gone; `down` one that is gone although the code of the game stands on it, with what the lot is now; `build` a lot that gets a house by rule; `afar` a house drawn by hand whose height the distant view needs; `sites` building sites. In the second: outlines with floors and year, `over` takes away what the code stands on too, `wait` leaves the entry out for now. Change it there, then:

```bash
.venv/bin/python -I pipeline/renew_find.py && .venv/bin/python -I pipeline/raised.py --from d0c2adcb && .venv/bin/python -I pipeline/renew.py --from d0c2adcb && .venv/bin/python -I pipeline/build_houses.py
```

- **What the code of the game stands on stays as it is.** `renew_find.py` looks for places in `src/landmarks` and leaves every house alone that it finds there. Numbers that only look like places are in its list `FREE`. It reads the code as it was when the map was made (`CODE`): what was built by hand since stands on the new houses.
- `raised.json` has houses that were left alone for that reason and looked at one by one since: height, floors, year, and an outline if the old one does not fit. `raised.py` puts them into `today.json`; it needs none of the downloads, so for a single house it is enough to run it and the two steps after it.
- `today.json` has the empty lots too, with an outline and a kind: `site` (being built), `bare`, `green`, `paved`.
- `pits.json` (made by `pits.py`, which only ever adds to it) has the houses whose lot was an open pit on the day of the survey of 2017. They would stand on the floor of the pit. `renew.py` fills the height grid there with the ground of 2022 and puts the house on it. Old houses that stand a metre below the street are not in it: in West Town that is so in reality.
- `look.py` knows the new houses. Their ids begin with `t`.

## The book of single buildings

`src/world/book/` says what photographs show of a building that the rules cannot know: how many storeys, which brick, which windows, how the roof ends. One page is one line, one file is one part of the city, and `shelf.ts` lists the files:

```ts
{ at: [-2613, -2826], what: 'Audubon Elementary School, 3500 N Hoyne, 1893', kind: 'civic', is: 'school', floors: 3, base: 1.5, high: 17.4, wall: 0x8c4a3a, round: true, win: 'class', top: 'metal', metal: 'green', edge: 'frieze', marks: ['belt', 'rough'] },
```

- `Page` in `src/world/book/index.ts` lists everything one can say. What is left out follows the rules. Nothing has to be made again: change the file, reload the page. The distant view of the city takes its colours and heights from there too.
- `at` is a point well inside the outline, `pipeline/look.py near X Z 40` finds it. Count the storeys in a photograph and compare the height that `look.py` gives. The survey measures the highest thing on the roof, so walls often end lower: say where with `high`.
- `round` is for buildings that stand free. Every wall then has the windows and the cornice of the front. Public buildings without neighbors have it by rule, and schools get rows of classroom windows.
- `win: 'class'` exists for kind `civic` only.
- What a page cannot say, such as a tower, a portal, a name over the door or a fence, is built in `src/landmarks/hoods/` with the parts of `exteriors/kit.ts`, on top of the walls that the page gives. Then the page says `made: true`, and the rules leave these walls flat. (`src/world/hung.ts` is the older list for the same purpose. A page counts for its buildings too.)
- Ready-made portals, steeples, school and park signs, fences, playgrounds, field houses and more: [parts.md](parts.md), one call each.
- Before you draw a house, look for its place in `src/world/book/*.ts` and `src/landmarks/hoods/*.ts`. A house can have one page, and two hand-made fronts on one wall flicker.
- Places need names (ids) that are unique in the whole city. Two with the same name throw each other out in every frame: holes in the street, and jumps that take ten seconds. Every part has a prefix, such as `gc-` or `ss:`. The suite `fronts` names doubles.
- A page can move the front door. `papers` looks doors up, so run it too, and `free` after anything solid.
- What a page says in `what` is for readers of the code. The build leaves it out (`vite.config.ts`).
- What the county knows of a home (walls, year, flats, cellar, closed back porch, garage) comes from its open records: `pipeline/homes.py` fetches them into `pipeline/homes.json`, `build_houses.py` puts them into `houses.bin` (`year`, `home`), `lookOf` reads them.
- Homes without a page follow their decade: `SHARES` in `look.ts` says how many of a hundred have which windows, bays, porches and roof edges, `pipeline/colors.json` which colours, both counted on the pages of the book and corrected by street photos (`STREET`). `build_houses.py` picks colour and lots so that houses side by side differ, except rows of one build. A new page keeps what its house had before anybody knew the records: run `build_houses.py` after adding pages.
- The workers fetch a file when they build a block or a far tile that it has pages for (`shelf.ts`). The build reads out of the text where that is.
- `…-photos.ts` hold fronts that were read off street photos by the thousand, one short line a house: a place and a row of letters, each of which stands for a word of `Page` (`src/world/book/photo.ts` says which). They are written by a program and stand first in `shelf.ts`. The end of each line says what somebody noticed about the house. A house that needs more than letters can say gets a page of its own in the file of its part, and its line goes. `WALL` in `photo.ts` is the palette, and two houses of one word never have quite the same colour.
- Where the survey has a flat roof and a photo a gable, `gable: [eave, ridge, way]` puts a pitched one on the whole house: both heights over the ground, and the way the ridge runs in degrees from east to north. `attic` counts the windows in it (4 is one wide window with a round top), `over` says how the window over the door goes with the others, `oriel` lets the bay begin on the second floor, `foot: 'stone'` gives a brick house a ground floor of stone and a wooden one a base of it, `doors: 2` is for two front doors side by side.
- The suite `book` checks that every page finds its house and that its storeys have a height people can live with.
- A page gets what it asks for as far as there is room: `base` as high as steps fit before the sidewalk, `bay` also under a pitched roof, where it ends at the eave (not on a house with one floor). `flat: true` needs no `high`. `head: 'none'` is a plain row of bricks over the windows, `head: 'fifties'` the front of that time with glass blocks over the door. `sells: 'hair'` says what the shop sells, or the first of several: its sign and what stands in the window (the names are in `TRADES`, `src/world/book/index.ts`).

## What comes when somebody is near

The page does not load the whole program at the start. A file that only matters at one place is fetched before the first block of the map is built that it touches, so clearings, floors, doors and drawings are there from the first moment. In `npm start` and in the tests everything is there from the start; only the build (`npm run build`) fetches piece by piece. Three ways, all with `part(() => import('./file'), (m) => …)` from `src/core/part.ts`:

- **Modules that register late**: the neighborhoods (`HOODS` in `src/landmarks/hoods.ts`) and the outsides (`OUTSIDE` in `src/landmarks/exteriors.ts`). A new one is one line in the list. They may ask things of the map and add groups, nothing else: no quests, people, pins or meshes in the scene. What shows from beyond the blocks, such as a `Standins`, goes into a part of its own, which is then loaded before the start. After a change:

```bash
NEAR=1 node tests/sim/run.mjs near
```

  It writes `src/landmarks/near.json`: the blocks each part touches, and its `lowerFar`, `greenFar` (artificial turf, which `lay` and `repave` report themselves) and `lamps`, which count from the start. A part that has changed since then is loaded before the start; the build names it. That is never wrong, only heavier.
- **Drawings of a group**: `const { biograph } = later(() => import('./exteriors/biograph'))` in place of the import, then `group(g, id, x, z, r, biograph)` as always. `X.by((m) => m.pylons(1, 2))` is for drawings that have to be told something first.
- **Drawings of a site**: `files: [HOUSE]` in `g.sites.add({ … })`, and `HOUSE.it!.house(g)` in its `build`. Anywhere else `HOUSE.it` may be null: ask first, and call `HOUSE.come()` if it is wanted early.

The build also packs every map file once more (`tools/tight.mjs`, read by `src/world/tight.ts`), about a fifth smaller and with the same in it; the suite `tight` compares them. The files in `public/data` stay plain, so scripts in `pipeline/` read and write them as they are.
`node tests/tools/weigh.cjs dist phone|desk` says what the start of a finished build fetches, before the button and until it is quiet.

`SIM_LATE=1 node tests/sim/run.mjs …` runs any suite with parts that come late. To see the real thing: `npm run build && npx vite preview`, then the browser suites with its `URL`. A part is fetched first, with everything it needs, and only then run (`src/core/part.ts`): some browsers remember a failed `import()` for as long as the page is open, and many parts share files. One that does not arrive is asked for again and again while the block waits. It is given up, and the block built with houses by the rules, when a newer version has gone online and the files of this one are gone, or when it keeps failing although the server answers: after about 12 seconds of errors, or 45 without any answer. Then the game asks once whether to load the page again. `node tests/browser/late.cjs` builds the game and plays all of that on a server of its own, in about four minutes; it also fails when more than 4.2 MB of program come before the start.

### A new part of the city

Its pages go into `src/world/book/<part>.ts`, what is built by hand into `src/landmarks/hoods/<part>.ts` (and `<part>-*.ts` beside it). Two lines make them known, one in `PARTS` in `src/world/book/shelf.ts`, one in `HOODS` in `src/landmarks/hoods.ts`:

```ts
  diversey: part(() => import('./diversey'), (m) => m.diversey),
  diversey: part(() => import('./hoods/diversey'), (m) => m.diversey),
```

If two pages are about one building, the part that stands first in `shelf.ts` counts. Then `NEAR=1 node tests/sim/run.mjs near` (10 seconds), also after every merge that touches `src/landmarks/hoods` or `src/landmarks/exteriors`. Pages alone need nothing.

## A module

```ts
import { Builder } from '../game/builder';
import { M, PANE, sign } from '../game/art';
import type { Game } from '../game/game';

export function kiosk(g: Game) {
  g.sites.add({ id: 'kiosk', x: 1500, z: -200, r: 260, build() {
    const y = g.world.surface(1500, -200).y, B = new Builder(1500, y, -200, 0);
    B.floor(-2, -1.5, 2, 1.5, 0.15, 0xb9b3a4, M.TILE);
    B.wall(-2, 1.5, 2, 1.5, 0.15, 2.8, 0.2, 0xa4533c, M.BRICK, [[1.4, 2.6, 0, 2.1]]); // a door from 1.4 to 2.6 m along it
    return B.built({ extra: [], rooms: [], update: (dt, dist) => {} });
  } });
}
```

- `Sites` builds a site when the player comes within `r` metres and removes it 90 m beyond. `build()` runs in one frame: keep it under 25 ms on a desktop, and split big places into several sites (outside, inside, seats).
- `r: 'chunk'` keeps the site for as long as the detailed ground under it is loaded.
- `Builder` works in its own turned frame and keeps drawing, collision and walkable floors together: `box`, `wall` (with gaps for doors and windows), `floor`, `stairs`, `rail`, `column`, `block` (solid, not drawn), `fence` and `post` (invisible barriers), `draw` and `thin` for things nobody bumps into (`thin` is drawn from both sides). `world()` and `local()` convert, `yaw()` turns a local direction into a yaw. Pass extra meshes, such as signs and glass, through `extra`; they are in the local frame.
- `Floors` (`src/world/walk.ts`) has `flat`, `quad`, `poly` and `ramp` in world coordinates for free shapes such as a seating bowl. Stairs are walked as a slope: give `ramp` the number of steps as its last argument and feet are put on them. Steps up to 0.55 m are climbed, so a seating bowl can be one sloped floor per section.
- `Shape` (`src/world/build/shape.ts`): `box`, `quad`, `cyl`, `tube`, `ball`, `beam`, `disc`, `wheel`, and so on. Quad corners run counter-clockwise seen from outside. The last two arguments are colour and surface code.
- `Clay` (`src/landmarks/exteriors/clay.ts`) models statues: `bar`, `egg`, `limb`, `stone` and `cloth` flow into each other and get one smooth skin, darker in its hollows; `body` and `face` give a figure to dress. It takes 50 to 150 ms, so run it with `Kit.slow(key, place, function* …)`, which works a little at a time while the player is on the way and keeps the result.
- Draw everything still in as few meshes as possible. For repeated objects (seats, trees, lamps) use one merged `Shape` or an `InstancedMesh`.
- Free what you make: meshes under `root` are disposed by `Sites`. Give materials of your own `userData.own = true`; never dispose a shared one. Remove anything added to the scene directly in `dispose`.
- A phone's browser throws a page away that holds too much, so nothing is kept that nobody needs. A `Shape` that a closure still knows lets its numbers go with `let()`. A big picture made of data can be painted again when it is asked for (`setPlan` in `src/render/beyond.ts`). What is made ahead on the way to a place is let go when the player goes elsewhere: `forget` in `halls/ahead.ts` and `trains/station.ts`. Whatever lies on the graphics chip has to come back after the browser has taken the chip away: suite `gpu`. The suite `forgets` checks the rest.

- Trees, street furniture and parked cars come from the map data and may stand in the way. `g.world.clearing(ring, { trees, furniture, cars })` leaves them out inside a ring of `[x, z]` corners. `roofs` keeps chimneys, vents and coolers off the roofs in it. With `buildings` or `decks` set it also drops mapped buildings (you draw them then) or platforms and footbridges. `g.world.cut(x, z, top)` lowers a building with a wrong height, `g.world.lower(box, top)` the ground: `top(x, z)` gives its greatest height, for walls and bridges that the survey took for hills; `g.world.raise(box, low)` is the opposite. The ground is drawn in pieces of some metres, so cut a few metres wider than you need where something hides it, and never behind a wall that stays: that leaves a hollow. `g.world.hang(x, z, under, top)` lifts a mapped house over a street, for walkways between two buildings. Call these when the module registers, not in `build()`.
- A bridge on the map is a slab with railings, on posts. To give one a shape of its own, take the slab over with `claim()` from `src/landmarks/exteriors/crossings.ts`: `g.world.level` gives it an even height along a line, and `clearing` with `rails` hides its railings, which still hold people. The slab stays the floor of traffic and walkers, and the streets before it, their curbs and their lines stay those of the map. `seams()` closes the pits between slab and street, `guard()` sets a parapet where a walk before the bridge ends above the water, `patch()` and `stripes()` mend a piece of road or sidewalk and add lines. A bridge that is wider or narrower than its slab, such as Cortland Street with its opening leaves, has `was` (cross-sections of the slab, which is pulled into shape) and `ends` (cross-sections of the street): then `pave()` draws the approaches. Their last section has to meet the curbs of the map to the centimetre, or strips of sidewalk are left in the road. `tests/sim/river.sim.mjs` drives and walks over all of them, the tools in `tests/tools/making/join` and `tests/tools/making/crossings.mjs` measure them after new street data.
- A way below the ground: `g.world.bore(pieces)`. Each piece is a quadrangle with the height of its floor. Without `roof` the drawn ground, its curbs and its snow are cut open over it to the centimetre, whatever the 2 m of the height grid say; with one the ground stays as it is, with its lanes and lamps, and is a deck for whoever is below. `surface` gives the floor of the way there, `top` what lies above it: traffic, signs and walkers of the streets ask for `top`. The tunnels for walkers below the Drive, the park roads and at Clybourn are a line each in `src/landmarks/exteriors/passages.data.ts`: points of the way, half its width, ceiling, stairs. `passages.ts` builds floor, walls, portals, rails and lamps from that and from the ground beside it. After a change of the data run `pipeline/build_passages.py`, which looks up how high the ground lies behind the walls, then the suite `passages`: it walks and rides through all of them.
- A trail or a path that leaves a bridge in a step or at a railing gets a line in `src/world/landings.ts`: the ground then rises to the deck, and the railing across the way is left out.
- `g.world.enclose(ring, [x, z, yaw])` marks a yard or a pond nobody is to be put into, and where people are let out of it. Teleports, R, vehicles that are called and getting off them keep to it. Only for places without a gate. Call it when the module registers.
- `src/landmarks/ice.ts` freezes the harbor beside the old angler and North Pond from December 15 to March 5. The ice is a floor like any other (class `C.ICE`). `iceAt(x, z)` gives its height, or null where there is none now; `sweep(x, z, r)` keeps a round spot free of snow; `onIce` hears when a sheet forms or melts. Another sheet is one more outline in `SHEETS`.
- Fishing is in `src/landmarks/fishing.ts` and `src/landmarks/fishing/`. A place that is known for certain fish is a line in `KNOWN` (`odds.ts`) and in `spotAt` (`places.ts`); another derby board is a line in `BOARDS` (`derby.ts`), another open hole in the ice one in `OPEN` (`icefield.ts`). The rules (`angler.ts`, `lure.ts`, `hole.ts`, `derby.ts`) know nothing about graphics: `tests/sim/anglers.mjs` plays them with made-up people. After a change of any number run `tests/sim/angling.sim.mjs` and `tests/browser/fishing-odds.cjs`.
- Positions that two modules share are in `src/landmarks/spots.ts`.
- A place on the map goes into `src/game/places.ts`. Where a jump to it ends, and what the player looks at from there, goes into `FRONTS` in `src/landmarks/exteriors/fronts.ts`. The suite `fronts` checks that nothing stands in the way. For the pin of a quest or a game, `look: [x, z]` is what the player faces on arrival; the suite `visit` checks it.

### Ground, plants, lamps outdoors

- `repave(g, ring, { [C.LAWN]: C.PAVED }, looks)` in `src/landmarks/ground.ts` gives the ground inside an outline another class, cut along the outline. With `looks` only the picture changes, while steps and routes go on as before. `C.REDBRICK` and `C.YELLOWBRICK` (herringbone) exist only for that. `flood(…)` turns low ground into open water, for piers and breakwaters that the map fills in. Both are called while the module registers.
- `g.world.lamps([[x, z], …], k)` makes lamps that a module puts up light the ground at night, as the mapped ones do.
- `src/landmarks/exteriors/meadow.ts`: `new Meadow(x, y, z, seed, coarse)` collects reeds, grass, flowers, bedding plants (`mound`) and evergreens in one mesh. They sway, follow the seasons, and `coarse` is the version for further away. `g.world.plant(x, z, height, radius)` adds a tree where the map has none; its species follows from place and measures as for all others (`speciesAt` in `src/render/species.ts`).
- `Kit.cast` says how near the player has to be for a group in `exteriors/` to throw shadows. Each caster is drawn twice more, so lamps, curbs and signs set it to 0.
- `bronze(place, breed, x, y, z, { act, a, pose })` in `src/landmarks/zoo/bronze.ts` casts an animal of the zoo as a statue.

### Surfaces

`M` in `src/game/art.ts` is the last argument of drawing calls: BRICK, STONE, BOARDS (PLANKS run along z), CONCRETE, TILE, IVY (follows the season), FABRIC, CHAINLINK, MESH and WIRE (use `solid(S, true)`), METAL (gold and bronze: what it mirrors takes its colour), CORRUGATED, LOUVER, CHECKER, POOL, FOLIAGE, SHINGLE, ROCK, MOWN; LAMP and SIGN glow at night, LIT is bright at any hour, GLASS is dark reflecting glass (it mirrors the sky; below about 13 m above the lake it mirrors the houses across the street instead, see `open_` in `src/render/glsl.ts`), GLOSS is shiny, SHOW is shiny too and stays readable at night, for what has to be seen from far away. `PANE` is the shared see-through glass material. `sign()`, `paint()` and `panel()` make lettering and artwork.

### Light indoors

A closed interior needs a `Room`: `{ x, z, a, hx, hz, y0, y1, color, level, keep }`, a turned box. `level` 0.9 is a bright shop, 0.35 a dim theatre. `keep` is the share of daylight that gets in: 0 for a closed room, 0.5 for a glasshouse, 1 for floodlights in the open. Without it the room takes the light of the street outside and rain falls in it. At most three rooms are lit at a time, the nearest ones. Floodlights look better with `soft`: the light then fades out over that many metres inside the sides and the top of the box.

## Doing things

- `g.prompts.offer({ label, dist, act, hold? })` every frame while something can be used. The nearest offer wins and shows as "E  Label". `hold` is seconds. Offer only within about 2.5 m, and only when `!g.act`.
- `g.ask(who, line, ['One', 'Two'])` shows a small choice and gives the index, or null if the player walks away. Keep it to four answers. `g.unask()` takes it back.
- `g.hud.line(who, text)` for speech, `g.hud.say(text)` for a short notice, `g.hud.announce(big, small, xp)` for a title card (rare). Title cards wait while a small game is played; `g.hud.entitle(big, small)` is one that belongs to the game itself, such as the name of a hole.
- `g.act = { title, keys, note, why, update, view, pose, cancel }` takes over the player: a seat, a batter's box, a train. `update` replaces walking. `keys` lists the controls; **on phones each key in it becomes a button**, so everything an act needs must be in that list and nothing may depend on a mouse click alone. Always give a way out with E, and clean up in `cancel`, which also runs on teleport.
- On a phone the button for getting off a vehicle has its own code, `Leave`, so that it never triggers what a prompt offers. A key that was taken away (a locked phone, a call, a menu) is not a key that was let go: ask `g.input.slipped(code)` before acting on a release.
- Input: `g.input.hit('Space')`, `held`, `eat`, `move()` for the direction keys or thumb stick, `key(code, name, label)` for the list. Left and right arrow turn the view and are not in `move()`: an act steered with A and D asks for them too. A press is seen in the next frame. Whatever goes by time subtracts `g.input.late(code)`, the seconds between the press or the release and that frame: at 30 frames a second it is up to 33 ms.
- A sentence that names a key goes through `g.hud.how('E gets you off', 'Tap Off', 'X gets you off')`: keys, fingers, and a controller if its sentence is a different one. It puts in the letters printed on the player's keyboard and the buttons of a controller.
- `g.quests.complete(id)`, `has(id)`; `g.progress.gain(n, 'why')`; `g.store.data.counts[k]` and `best[k]` for anything to remember, then `g.store.touch()`.
- An act with `easy: true` ends by itself when the player calls a vehicle. In first person the player sees their own body without its head, also on a seat of an act that leaves the camera alone. An act that poses the figure itself and puts the camera where its eyes are ends its `view` with `return g.under(dt, cam.position)`: that brings the body under the camera and leaves out the head. An act that draws arms of its own (`landmarks/courts/hands.ts`) says `arms: true`, then the figure only throws its shadow. `own: 'own'` (without the head) or `own: 'legs'` (without head and arms) settles it by hand; the neck then belongs 13 cm behind the camera and 17 cm below. Whoever places something in the hands of the figure in world coordinates during `pose` needs that: otherwise the game moves the figure a few centimetres afterwards, and the thing hangs beside the hand.
- For two thumbs at once an act says `halves: ['KeyA', 'KeyD']`: on a phone the left and the right half of the picture are these two keys, and they get no buttons. Both mouse buttons are keys too: `Mouse0` and `Mouse2`.
- An act with `game: '<id>'` is a small game: unlock messages wait until it is over, and on a phone the small map, the street sign and the buttons at the top make room for it.
- When a game begins call `g.garage.makeRoom((x, z) => metres to its ground)`: a car parked there is put away. Otherwise people play through it.
- A small game with a best result: `g.games.add({ id, name, say, low?, x, z, look?, spots?, medals?, top? })` when the module registers, `g.games.result(id, value)` at the end of a round. It handles records, XP (20 for the first round, 10 for a new best, three times a day at most; 30, 50 and 80 for each medal, once) and the journal. `top` is a fourth medal, 100 XP, that nobody hears of before reaching it.
- At the end of a round every small game shows the same card: `card(g).show({ title, big: '17', unit: 'of 30', ...judge(g, id, 17), dots, facts, who, says })` from `src/ui/card.ts`. `judge` hands the result to `g.games` and gives the medal, the difference to the best and what the next medal asks for. The card goes away after 8 seconds or with `close()`; its keys (Space "Again", E "Leave") belong into the `keys` of the act. `art` draws a little picture of the round. A number in the `keys` of an act belongs to the act, not to the vehicles.
- The bridge at Cortland Street opens. `span(g)` in `src/landmarks/gap/span.ts` is the machine: `set(angle)` turns both leaves with everything on them, `bars` moves the gates, `aboard()` says who stands on it, and its floors and walls follow by themselves. Never set an angle without the claim `cortland`. `BARS` in `street/closed.ts` makes cars stop at a spot for as long as it is in the list, `g.races.closed` gives a reason why a course cannot begin now. `k.part(place)` in `exteriors/kit.ts` is a piece of a building that moves or comes and goes, with shapes, signs, walls and floors of its own.
- A car that is flown by a table of numbers and not by the driving physics: `gap/model.ts` works it out in fixed steps, `gap/drive.ts` puts the vehicle there, on its springs, with its driver in it.
- Mini golf can stand anywhere: `rounds(g, kit).add({ id, site, holes, … })` in `src/landmarks/lawn/golf.ts` gives tees, putter, the line on the felt, a look at each hole, card and stars; holes are made like those in `artgolf.ts` or `deckgolf.ts`. A full swing with any club: `pins(g, kit, stand)` in `pins.ts` is the whole game from any tee at any flags, `teeOf(g, kit)` only the swing with its camera.
- `g.fx.burst(...)`, `g.fx.add(...)` for particles. `audio.play(name, level)`, `audio.loop(name, level)`, `audio.tone(...)`, `audio.hiss(...)`; multiply by `audio.near(x, z, range)` for sounds that belong to a place. Set a loop in every frame in which it should be heard: one that nobody has set for a quarter of a second fades out.
- Time and weather: `g.stage.conditions` (time, cloud, rain, snow, wind, wet), `U.uNight.value` from 0 to 1, `g.live.data.cubs`.
- Switches for shows, one owner at a time. A teleport takes all of them back; whoever turns one also turns it back in `cancel`. In the debug view (`F3`) `[ ] \ ; ' /` try them anywhere; the names are in `src/game/{spell,patch,lamps}.ts`.
  - Another hour, weather or season: `g.spell.cast({ id, hour, weather, season }, { seconds, fade })`, `g.spell.end(id, fade)`. Everything that asks `g.stage.conditions` sees it. `land: false` changes the sky only. `N`, a change in the settings and a race end it.
  - `g.truth` is the same without a spell: for opening hours, bells and whatever goes into the save.
  - A round patch of July or January: `g.patch.set({ x, z, r, to: 'summer' })`, every frame if you like, up to 120 m; `g.patch.clear(4)`; `g.patch.at(x, z)` from 0 to 1. Code asks `snowAt(x, z)` and `wetAt(x, z)` from `materials.ts`, not `U.uSnow`.
  - Shaders made with `lambert` need nothing for that: `uSnow`, `uWet`, `uLeaf`, `uDay`, `uPal[k]` and the like already are those of the spot. In `vBegin` they are those of the corner; call `seasonNow(p)` first if a whole plant or tree should decide at one place `p`.
  - Everything stands still: `g.hold(true)`, `g.hold(false)`. The player, their vehicle, the running act and the prompts go on. False comes back in a race, a small game and on a train. What must go on says so: `g.each.push(always((dt) => …))`, a site with `always: true`. Move things by `dt` or `U.uTime`, never by `performance.now()`.
  - Street lamps of another color: `g.lamps.paint(tex, k)`, a `Uint8Array` of 832 by 832 points of 8 m (0 as always, 1 white, 2 light blue, 3 red), `g.lamps.from([[x, z]], reach)` to let it run outward.
  - For an eye high above the city: a picture with four bytes a point has soft edges, and its fourth byte says when blue and red come (25 to the second on `g.lamps.clock(t)`, white until then). `g.lamps.show(white, blue, red, wide, rest)` makes painted lamps brighter, their points wider and all others darker, `g.lamps.gust(at, k, x, z)` sends a wave through them. `landmarks/flag/map.ts` paints such a picture in small steps. A point is 8.6 m now that the map has grown, so go by `world.man`, not by 8.
  - Windows: `g.lamps.wake(x, z, speed)` lights every one behind a ring, `g.lamps.sleep(seconds)` puts them out one by one. `g.lamps.dark(x, z, r, k)` dims lamps and windows, `g.lamps.off()` ends it all. `LAMP` in a shader is the color of the street lamps at that spot; for a lamp on a house write its color out.
- `g.each.push((dt) => …)` runs every frame, everywhere, also behind the start screen and while loading. Return early when the player is far away.

### Ball games

`src/landmarks/baseball/` has the parts of every game with a bat, a glove or a ball that flies. Nothing in there knows a place.

- `flight.ts` moves a ball (`hard`, `big`, `rubber`) through whatever stops it, `catch.ts` follows it ahead of time and says who can have it where, `swing.ts` has the six pitches and what a swing makes of them. All of it is plain numbers and runs in a suite.
- `plate.ts` is somebody at bat: the mark, the ring, the button to the millisecond, the swing and its body. `crew.ts` is everybody on the field: a pitcher whose hand holds the ball that comes out of it, fielders who run, scoop, dive, catch and throw. `moves.ts` has their movements as tables of keys; look at them with `tests/tools/strip.mjs`.
- `cues.ts` (bat, ball, glove, trails, signs, words), `eye.ts` (a camera on springs; `both` keeps a fly ball and the place where it comes down in one picture), `button.ts`, `radio.ts`, `sounds.ts`, `picture.ts` (a field from above for the card), `frame.ts` (clears the screen).
- `batting.ts` is practice, derby and nine at-bats for any place that `venue.ts` can describe: Wrigley Field, Clemente field, Hamlin Park. Another field is one more entry in `src/landmarks/fields/plan.ts`; `fields/field.ts` draws it, `fields/yard.ts` is what a ball bounces off there.
- `src/landmarks/hawk/` catches home runs outside the wall, `src/landmarks/strikeout/` pitches to a box on a school wall. Another street or yard is one more entry in their `places.ts`, and their suites play it. `hawk/block.ts` is what a ball meets in a real street (house fronts, car roofs, crowns, lamp posts), `hawk/legs.ts` a figure that runs after it and goes over cars and round trunks.
- `Person.keen` in `People` gives somebody full detail and a pose in every picture however far away, for a camera with a long lens; `simple` the opposite.

## Shows and secrets

Parts that shows, quests and small games share. The program says who builds what; these keep it from getting in each other's way.

- `show(g, seat)` from `landmarks/shows/cues.ts` sits the player down and runs `cues`, `[second, what]`, as long as they stay. `done(full)` runs once, whatever ends it: E, a teleport, starting over, another act. Put everything away there. The soundtrack is silent. `lean(g, cam, to, w, h, k)`, called from `view`, brings the lens in until a picture fills the screen.
- `talk(g, who, line, voice, [x, z])` from `core/murmur.ts` shows a line and murmurs it, one soft tone a syllable, never a word. It gives the seconds the line stays. At most two short sentences, two lines at a time, then something to see.
- The brass band (`landmarks/parade.ts`): `Trail` records a way and says how much room there is beside it, `March` keeps one time for feet, hands and notes, `Sound` takes any sound engine, so a test can listen to it. `Parts` (`parade/parts.ts`) draws any number of stiff things that all move by themselves in one draw call. `player.keeps` holds somebody back who leads others, `rig.back` and `rig.up` pull the view behind the player away. All of these have to be put back at the end.
- `utter(text, voice, level, pan)` from `core/murmur.ts` is a voice without a caption, from one side, and gives `stop` to break it off in mid-word. The barn at the zoo farm (`landmarks/moo/`) speaks with it in the dark, on eyelids of its own.
- `g.claims.take(place, who)` in the moment the act begins: one show at a time in the ballpark, on Waveland Avenue, at the Cortland bridge, the zoo farm, on Newport Avenue, in the Music Box. Ask `free` before offering anything there. It is given back when the act ends. `g.claims.calls('beach', id)` says whether something may blink or ring near the start.
- Whoever cannot call at the moment, such as a lamp by day, says so with `g.claims.passes(id, true)`, and those behind them do not wait. `g.hud.unsay()` takes the lines of whoever was speaking off the screen when a game needs the room.
- `later(g, who, line, { night: true })` from `game/news.ts` for what is open but needs the dark, snow or a clear sky: it asks and changes the settings. Secrets never use it. `g.news.add({ id, ad, head })` gives the paper a small ad and a headline. Hints are there and in the journal, nowhere else.
- **The paper** (`landmarks/echo/`) prints what the player has done. A quest, secret or game gets into it with its line in `g.news`; a story of two lines and a picture for it are one entry in `QUEST` or `BEST` (`echo/lines.ts`), and without them it still gets a plain sentence. For a secret put the area it is in into `NEAR`, then its ad lies in the boxes close by. The ad never names place and thing together. Best results get the time at which they fell by themselves (`echo:at:<id>` in `counts`). Pictures are in `prints.ts`, a few cut shapes in ink and four grays. The suite `echo` prints pages for 200 made-up saves and complains about empty fields, long lines and ads for things that are not there.
- `g.garage.hands = true` leaves the arrow keys, H and F on a bike to somebody who throws with them. Whoever sets it sets it back. An act with `drives: true` runs beside the driving, as in the paper round (`echo/round.ts`).
- `day()`, `stamp` and `since` from `core/days.ts` count real days and hours by the clock of the device. The clock of the world can stand at noon for good.
- `seen(g, x, y, z, r)` from `game/seen.ts`: does any part of that ball show on the screen right now? Things move, come and go while it says no.
- Clothes come with their quest: `hat`, `hair`, `tee` and `bottom` from `anim/wardrobe.ts`. Gestures: push one into `EMOTES`. Both take `need: { quest, text }`, or clothes `{ count, text }` for something that is handed over before a quest is done: `count` is a key in `counts` of the save. `text: '???'` hides the name, `hush: true` keeps a gesture off the wheel until it is earned. `g.quests.complete` announces them.
- For a moment that needs quiet and dark: `g.ambience.hush` at 1 leaves nothing but the surf, and `U.uStill` from `render/materials.ts` at 1 puts out the amber lamps that blink along the edge of the map and on the buoys. Whoever sets them sets them back, also when the act is cut short. `g.garage.lamp(true)` turns the flashlight on, as F does.
- Somebody at the fuse box: `Wall` in `landmarks/arcade/wall.ts` switches every half window of the tower at North Avenue Beach, over a copy of the real wall (`switchboardMaterial`), and `write(lines, …)` in `letters.ts` puts words on it, 24 half windows wide. Another tower with double windows needs its walls in a table like `WALLS`.
- **Small actors, very close.** `src/landmarks/wedding/` is a show at the height of a rat. `plot.ts` says where everybody is and what they do at any second and remembers nothing, so one can come in anywhere, a tool can draw any moment, and feet stay where they stand by construction (`Track` in `walk.ts`). `flesh.ts` puts the whole cast, their clothes and everything they hold into one mesh on bones, which is one draw call; `skin.ts` lights it with candles, which reach only what the show has drawn itself. `tests/tools/making/wedding/look.cjs` takes pictures at any second.
- `HUSHED.at = [x, z, r]` in `landmarks/animals/land.ts` keeps the animals of the city away from a place for as long as it is set, and `CLOSED.box` people and cars. `SHRINE` in `exteriors/parks.ts` puts out the candles beside the print on Roscoe Street. A `Room` may change its size, color and `keep` in every frame: the small warm light of the show and its darkness are the same room.
- Every bench is a seat. `sitting(g)` from `landmarks/benches.ts` tells which one and for how long, `g.world.face(x, z, yaw)` turns one of the map, `bench(g, id, [[x, z, yaw]])` puts up another. A place where somebody already is, is not offered: `People.at(x, y, z, r)` finds whoever stands or sits at a spot. Whoever takes a bench of the map away puts it into `TAKEN` of `tests/sim/benches.sim.mjs` with the reason, and one drawn instead into `PLACES`.
- Nine benches have a brass plate and something that comes by (`landmarks/plates.ts`, `plates/`). A tenth is one entry in `NOOKS` (`list.ts`) and one function that gets a `Stage` and gives a `Play`: `step(t, dt, sits)`, `length`, and `gift`, the second at which one has seen it. A play is not tied to whoever sits there: when they get up it runs on to its end, so nothing vanishes. `Stage` measures from the bench: `at(f, w)` is metres ahead and to the right, `side` the side where nobody looks, `person` somebody who takes part, `beasts` animals, `glance` leads the eye while the player does not turn the view, `narrow` a phone held upright. `track` is a way by time, `Once` runs a cue once.
- `benchAt(x, z)` from `landmarks/benches.ts` is the bench at a spot with its height, `manner.upright` makes whoever sits there sit up straight. `KEPT` in `street/closed.ts` keeps passers-by off a bench, `HALTS` stops cars at a spot until it is taken out of the list, and `street.visitors` draws a `Car` that somebody else drives (`track` -1), such as a bus.
- `U.uFlock` is the shadow of a great flock over everything that is lit: how much of the sun it takes, and the metres it has flown. `body.benched` lets the interface stand aside for as long as something is to be seen.
- A secret has `secret: true`, no pin, and a `hint` that the journal shows after `g.quests.hint(id)`, once somebody has come close.
- Many small things that move, come and go: `Things` in `landmarks/july/things.ts` is one mesh and one draw call for all of them. `put(k, x, y, z, a)`, `set(k, matrix)` and `hide(k)` as often as you like, `flush()` once a frame; only what has moved is worked out and sent. `people.bone(p, 'handR', m)` gives the matrix for what somebody holds.
- `Habit` in `landmarks/july/sits.ts` is somebody's own quiet loop for `person.motion`, with what a group does together on top: `swat`, `wave`, `laugh`, `up` (eyes to the sky), `stop` (in the middle of whatever it is), `give` and `say` for hands while talking. The twelve ways to sit there are flows of `anim/flow.ts`; `strip.mjs --with src/landmarks/july/sits.ts move:FANSH` films them.
- A film on a canvas: every scene is a function of the beat that draws one picture and remembers nothing. So a slow phone leaves out pictures and not sound, and a tool can draw any of them. `landmarks/dryer/film.ts` has 17 of them and a pen for cloth, thread and buttons (`cloth.ts`); what stays the same is drawn once (`kept`) or three times (`stamp`) and then laid down. Set `act.game` for as long as it runs: a phone then has its screen for the picture, and news waits.

- A train with a car of its own: `line.flat(run, t)` says which car of a run is a flatcar (`trains/flatcar.ts`), `ride.deck` what one can do on it: where feet can be, seats, what E does between stops, a pose. What rides on it is a `Month` (`trains/flat/month.ts`), one file for each; put it into `MONTHS`. Everything in it is in the frame of the car: x ahead, z to the right, y up from the rails, planks at `FLOOR`. A `Scene` tells it in every frame how hard the curve throws (`curve`), the stops, the seconds since and until, and where the player is. What has to be the same when the train comes back into sight follows from `tr.t`, not from memory. `rides(S)` is the material for things on it, `Worn` puts clothes and instruments on bones and `Loose` moves small things, each in one draw call. `flatcar-months.sim.mjs` plays them.
- A film made by the player: `landmarks/extra/` keeps only the keys that were down in every sixtieth of a second (`takes.ts`), and plays the take again on a stage of its own (`studio.ts`, `cinema.ts`) whenever it is shown. A scene there is a `Reel`: `step(keys)` decides everything and never looks at the picture, `pose` only shows it. After a change to the timing of a scene raise `VERSION`, or old films play wrong.
- `g.stage.instead` draws the picture in place of the city, for a camera one looks through. Take it away in `cancel`.
- `house` from `landmarks/musicbox.ts` is the theatre for another film: `house.guest` brings a `Bill` (length, picture, music, when to laugh, what happens when the lights come on), `house.board.say([title, left, right])` changes the letters over the door.
- The hand-turned scoreboard at Wrigley Field is a stage: `PAINT_FACE.board` in `wrigley/faces.ts` paints all of it, `touch('board', (c) => …)` only a part, and says to the graphics card whether anything has changed. `Plates` in `wrigley/zero/plates.ts` hangs ten large plates and 240 small ones; `story.ts` beside it says what hangs there at each second and remembers nothing. `DOWN` in `wrigley/light.ts` turns the floodlights down, `GLOW` in `faces.ts` turns the board up. Whoever sets them sets them back.
- A show that needs the whole picture puts the class `story` on `document.body`: everything of the interface but the keys fades out. With `still` as well the keys go too. Take both off in `done`.
- `Hand` from `table/hand.ts` can be put up anywhere: `hand.big` is the mesh, `hand.lamp` its own light at night. Those of the scoreboard are 6.4 times as large as life.

A whole one, with a goose. `tests/sim/kit.sim.mjs` plays it:

```ts
import * as THREE from 'three';
import { talk, type Voice } from '../core/murmur';
import { M, solid } from '../game/art';
import type { Game } from '../game/game';
import { later } from '../game/news';
import { lean, show } from './shows/cues';
import { ease } from './shows/kit';
import { Shape } from '../world/build/shape';

const SEAT = { x: 1290, z: -2380, yaw: 0.4 }, AT = [SEAT.x - Math.sin(SEAT.yaw) * 7, 0, SEAT.z - Math.cos(SEAT.yaw) * 7], VERA: Voice = { hz: 190, quick: 0.9 };

/** A bed sheet between two poles, a lantern behind it, and a goose. */
export function lantern(g: Game) {
  let goose: THREE.Object3D, lit = false, y = 0;
  g.quests.add({ id: 'lantern', name: 'Light on a sheet', what: 'Vera shows something on a bed sheet, once it is dark.', xp: 100, x: SEAT.x, z: SEAT.z });
  g.news.add({ id: 'lantern', ad: 'Bring nothing. I bring the sheet. After dark at the harbor. V.', head: 'GOOSE BRINGS DOWN THE HOUSE' });
  g.sites.add({ id: 'lantern', x: SEAT.x, z: SEAT.z, r: 120, build() {
    const S = new Shape(), B = new Shape(), root = new THREE.Group();
    y = g.world.surface(SEAT.x, SEAT.z).y; AT[1] = y + 1.6;
    for (const s of [-1.6, 1.6]) S.box(s, -0.3, 0, 0.05, 2.6, 0.05, 0x5a4a3a);
    S.box(0, 0, 0, 3.2, 2, 0.01, 0xf4efe2, M.FABRIC); B.ball(0, 0, 0.03, 0.35, 0.2, 0.01, 12, 0x2a2622);
    root.add(solid(S), (goose = solid(B))); root.position.set(AT[0], AT[1], AT[2]); root.rotation.y = SEAT.yaw;
    return { root, update: () => { goose.visible = lit; } };
  } });
  const say = (line: string) => talk(g, 'Vera', line, VERA, [AT[0], AT[2]]), start = async () => {
    if (!(await later(g, 'Vera', 'It needs the dark. Most good things do.', { night: true })) || g.act || !g.claims.take('sheet', 'vera')) return;
    show(g, {
      ...SEAT, y, title: 'Light on a sheet', length: 16,
      cues: [[0.5, () => say('Sit down. It starts when the moth is gone.')], [5, () => { lit = true; }], [11, () => say('That was the goose. Did you like the goose?')]],
      update: (_dt, t) => { goose.position.x = (ease(t, 5, 11) - 0.5) * 2.4; },
      view: (_dt, cam, t) => { lean(g, cam, AT, 3.2, 2, ease(t, 4, 6)); return false; },
      done: (full) => { lit = false; if (full) g.quests.complete('lantern'); },
    });
  };
  g.each.push(() => {
    const d = Math.hypot(g.player.x - SEAT.x, g.player.z - SEAT.z);
    if (d < 2 && !g.act && g.garage.walking && g.claims.free('sheet', 'vera')) g.prompts.offer({ label: 'Sit down', dist: d, act: () => { void start(); } });
  });
}
```

- `src/landmarks/thirteen/` is the clock tower that strikes thirteen. `Hang` (`hang.ts`) makes everything in the air ring while the world stands still: `begin()` after `g.hold(true)`, `update(dt)` every frame with the time of the player, `end()`. In snow and rain it finds the drops of `render/atmosphere.ts` by the same formula (`air.falling`), so who changes that formula changes both. People who go on in a still world need a crowd of their own with `people.clocked = () => seconds`, particles an `Fx` of their own. The clocks of the city, `present()` in `core/clock.ts`, go on after a hold where they stopped and catch up slowly. A gesture with `wait: () => 'In 4 minutes'` says on the wheel why not now.
- Somebody who comes along but is never seen moving: `landmarks/snowman/follow.ts`. `Crumbs` remembers where the player has walked, `behind(g, metres)` gives a place on that way where one can stand, that has a clear view of the player, and at which nobody looks; `around`, `shows` and `plain` do the rest. `snowman/along.ts` has a seat for a small passenger on every vehicle and on the L.
- Something at the player's seat in a train is a `Guest` of the ride (`landmarks/trains/ride.ts`): its keys come after those of the ride, it may use the keys first, move the eyes and give the hands something to do. There is one, the fogged window (`trains/window.ts`). `words(text, x, y, size)` in `trains/window/hand.ts` writes in finger capitals, as strokes; only the letters that are needed so far are in it.
- `g.roof` in metres keeps rain and snow off the eyes, for an umbrella. `act.takes(code)` keeps digits from calling a vehicle without listing nine keys.

### Red stars on four roofs

`src/landmarks/flag.ts` and `flag/`: `map.ts` has the places and the painted map, `roofs.ts` the frames, tubes and their light, `ride.ts` the flight of the lens. `above(aspect, stars)` says where it ends so that stars, river and lake fill any screen. Looking straight down, pitch is -90 degrees and yaw turns the picture, so photo mode goes on from there. Above 2,400 m (`HIGH` in `world/beyond.ts`) rows stand in for all single houses, and street furniture is not drawn.

### The postcards of 1909

`src/landmarks/postcards.ts` and `postcards/` hold up a picture until it fits, and turn a circle of 130 m around it back to September 1, 1909. What others can use, and have to know:

- **The pictures are photographs of the game.** After a change to anything on them (streets, houses, trees, the eight landmarks) run `node tests/tools/cards.cjs`, or `… cards.cjs tavern` for one of them. It writes `public/cards/<id>.jpg`. `node tests/browser/postcards.cjs all` measures whether card and street still lie on each other.
- `Past` (`past.ts`) takes a chunk apart: houses younger than the card, the street furniture of today, and the rest. `prepare()` does that in small steps, `open()` changes over within a frame, `fall()` and `rise()` move the young houses. Which corners of the walls and props of a chunk belong to which house is in `chunk.own`. `ageless` says which houses are old; a card can name exceptions in `old` and `young`.
- `U.uPast` (x, z, radius, size of the trees) lays brick, dirt and grass where the map has asphalt, and lowers every tower outside of the circle. `U.uAged` at 1 is the brown photograph over everything that ends its shader with `fogged`; a material of its own calls `aged(colour, uAged)` from `LIB`.
- `g.world.cars.without([x, z, r])` leaves out parked cars, `People.away` hides people of today. Whoever sets them sets them back.
- `Crowd` (`crowd.ts`) has the wardrobe of 1909, `things.ts` a streetcar on its rails, an ice wagon with a horse, rowboats, gas lamps and a photographer.

### The lantern of The Robey

`src/landmarks/table.ts` and `table/` are a room in a lantern of 1.2 m, and the city on a table in it. What others can use:

- **Smaller outside than inside.** The room is one group in metres of its own, drawn at `TINY` for whoever stands outside. While the lens goes in, its panes fill the picture; in that moment the scale jumps to 1 and the lens steps back by as much. Walls and floor of the room exist only while somebody is in it. `cosy()` in `table/light.ts` makes materials whose light counts in metres of the room, so both look the same; `moves()` is for what is carried about.
- **The whole city as small blocks.** The worker job `model` (`src/world/build/model.ts`) cuts a far tile into rows of houses. `Blocks.roof(x, z, r)` is the highest roof around a point anywhere on the map, also where no streets are loaded.
- **Something as large as a block.** `U.uOver` and `U.uOverD` lay the soft shadow of a hand on every surface. Whoever sets them sets `w` back to 0.
- `Hand` (`table/hand.ts`) is a hand on sixteen bones that looks right at 9 cm and at 225 m. `Out` keeps what stands in the city: on roofs, solid from 20 m above the street, away while a race runs, in the save.
- `g.ladders.put(l)` puts up a ladder that the module draws itself. An act that lists the key V with another label than `View` has it for itself.

### The man from the walk light

`src/landmarks/walk.ts` and `walk/` are a figure without thickness that walks along real walls. What others can use:

- **Flat figures.** `figure(ink, body, turn)` in `walk/ink.ts` presses any body of the skeleton flat into about twenty strokes, with a dark line where one limb lies over another, so a hand in front of the chest can be read. `Flat` (`walk/flat.ts`) is the sheet on which a shader draws them, sharp from any distance; `lay` puts it on a wall, over the ground or anywhere. `Man` (`walk/man.ts`) walks with the engine of everybody else and has a head on a spring: `peek` moves it to where he looks. `node tests/tools/flat.mjs out.png walk hush offer` draws strips in two seconds.
- **The walk lights.** The lamp under every traffic light is one sheet whose man and hand the shader draws. `U.uWalk` is how many figures there are, and x, z and radius of a corner where the lamp is lit and empty. The times of the lights are the ones in `street/net.ts`, as before.
- **A story without an act.** `walk/tale.ts` is written as generators, one step a frame: `yield* this.along(S)`, `yield* this.play(COME())`. The player keeps every key; the figure waits, sits down or hurries. What has been reached is one number in `counts`.
- The way along the fronts is a table (`FRONTS` in `walk/route.ts`). After a change to the houses between 3600 and 3740 N on the east side of Southport Avenue run the suite `walk`: it holds the table against the solid walls. No car parks and no tree stands where he needs the wall.

## Journal, settings and maps

A module brings its own section of the journal, its own block of settings and its own marks on the maps. None of that needs a change in `src/ui/`.

```ts
g.pages.add({ id: 'races', title: 'Races', count: () => `${won} of ${all}`, build: (d) => rows({ name: 'Harbor sprint', lead: medal(2), text: 'Best: 0:48.90', acts: [['Show', () => d.show(x, z, 'Harbor sprint')]] }) });
g.options.add({ id: 'races', title: 'Races', build: (k) => el('div', '', k.toggle('raceGhost', 'Ghost', 'Your best run drives along'), k.slide('raceVolume', 'Countdown', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`)) });
g.marks.push({ id: 'races', title: 'Races', pins: () => list, line: () => course });
```

- Only the open section is built, each time it is opened. The heading comes from `title` and `count`. `into: 'finds'` puts it into another section, `when` leaves it out, `now` opens the journal there, `leave` runs when the player goes on. An act with `game: '<id>'` opens the journal at the games.
- `d.again()` builds the section again and keeps the place, `d.show()` opens the map at a spot, `d.close()` goes back to the street. `g.pages.open(id)` and `g.options.open(id)` open the menu there from the world, `g.pages.refresh(id)` builds it again if it is open.
- `src/ui/kit.ts` has the parts that make pages look alike: `rows`, `row`, `part`, `medal`, `meter`, `stats`, `empty`, `far`. Buttons take the class `plain`, small ones `chip`.
- A new setting needs a field in `Settings` and `DEFAULTS` (`src/core/settings.ts`). `k.pick`, `k.toggle` and `k.slide` read, change and save it. `g.onSettings.push((s) => …)` hears about every change.
- `pins` and `line` are asked up to 20 times a second: return lists that are kept. A pin has `name`, `sub`, `what`, `icon: 'flag'` or a dot with `color`, `medal` and one button `act`. In a line, `dots` are gates, the next one first.
- A secret quest shows ??? in the journal. `g.quests.hint(id)` shows its `hint` from then on: call it when the player has come close.

## On the screen

Everything over the picture belongs to `src/ui/hud.ts` and stands in one of five groups: `.tl` (sign, coordinates, neighborhood, waypoint), `.tr` (clock), `.bl` (XP, small map), `.br` (vehicle or game panel, key hints), `.mid` (messages, questions, prompt). `src/ui/screen.ts` puts the player's choices on it: switches, size, how solid the boxes are.

- A new box over the picture: background `rgb(23 37 47 / calc(.9 * var(--back, 1)))` so that it follows the setting, `scale: var(--ui, 1)` with a `transform-origin` at the edge it hangs on. Sizes in `vw` have to be divided by `var(--ui)`. Words without a box take `text-shadow: var(--glow)`: snow and sand are bright.
- Nothing may lie on anything else, in any window and at any size. The style sheet does the placing. It knows how high the groups are (`--tl`, `--tr`, `--bl`, `--br`, `--mid`, `--title`, in pixels before scaling) and how much room there is (classes `w1360`, `w820`, `h640`, `h560`, `h480` on `.hud`, measured in the size things have now). What still collides after that steps back, the less important part first: add the class of a new box to `ORDER` in `screen.ts` and to `watch()` beside it, which notices when it grows.
  A box that is only transparent while it is not needed pushes others away all the same: name the class that makes it visible, as `.pinsay.on`.
- `tests/browser/screens.cjs` goes through 18 windows at three sizes and wants four things: nothing lies on anything else, nothing sticks out, no text runs out of its box, and nothing one has to press is gone. A new game gets a state there with its real keys and its real `game` name, or the suite looks at a layout that nobody ever sees. What has to stay at the usual size is named with it. `SAY=1` tells what stepped back and what for, `SHOT=bad` takes pictures of what is wrong, `SHOT='bags.*1366'` of what fits. **Look at the pictures too**: a suite does not miss what it was not told about.
- A part that players may want to switch off is one line in `SHOWN` (`screen.ts`), one field in `Settings` and one selector `.no-<key>` in `style.css`. The ready-made sets follow by themselves.
- On touch screens a button over the picture uses `press()` or `noClick()` from `src/ui/dom.ts`, never `onclick`: a second finger gets no click, and neither does the first tap after a drag on the picture.
- Photo mode (`src/ui/photo.ts`) stops the world: `game.frame` does not run, only `game.frozen`. Something that glows by the hour should read `U.uNight` in its `update`, then it follows the slider.

## Addresses and routes

- `src/game/grid.ts`: `gridAt(x, z).text` is "2436 N, 912 W", `fromGrid(2436, 'N', 912, 'W')` goes back, `code(x, z)` is what stands behind the `#` of a link.
- `g.finder` knows the way. Set `g.waypoint = { x, z, label }` and the route, the arrow, the line on both maps and the dashes on the ground follow, for whatever the player travels with. `probe(spot, done)` looks for a way without setting anything, `tell(x, z)` gives "6 blocks north, 3 west" and "9 min on foot, 4 min by bike", `save()` keeps a pin, `due(station)` the next trains.
- Routes (`src/game/route.ts`) run on squares of 6 m. Which of them one can stand on, and between which there is a fence or a wall, has been felt out for the whole map in advance and lies in `public/data/ways.bin`. **After a change to ground, buildings, bridges, fences or hand-built places run `node tests/tools/ways.mjs`** (a quarter of an hour, four processes; with `--near x z 200` only around one place, in a minute or two), then the suite `finder`: it follows every street and sidewalk from end to end and names those that a wall stands across. Without the survey routes still work, but may lead against a new wall until the player comes near.
- A square has one level in the survey. Streets are walked first, then trails, then the rest, so a bridge belongs to its street. What passes below it, or over a street on a deck of its own, is kept as a link between two squares.
- A place whose door is not where its pin is needs a line in `FRONTS` (`src/landmarks/exteriors/fronts.ts`): routes end on the ground in front of it.

## Music

`g.music` (`src/game/soundtrack.ts`) plays songs from `public/music` by itself, chosen by place, hour, weather and what the player does. How songs are written: `music/README.md`. What a module can tell it:

- An act says what kind of moment it is with `music: 'fish' | 'game' | 'race' | 'ride' | 'walk'`, or `'none'` for silence. Without it `game` or the title of the act decides. A race of `g.races` is noticed by itself: it cuts in with a song that has a beat. Whoever runs something that is not an act pushes a question to `g.music.ask`, which gives one of these words or nothing.
- A place with music of its own calls `audio.own()` every frame while that music can be heard. The song that plays fades out, and the next one waits.
- A record lying around: `g.music.discs` lists the songs that have to be found, `g.music.unlock(id)` puts one into the journal and plays it. It gives false if it was known already. With `false` as a second argument it does not play: something in the world does.
- A loudspeaker in the world that plays songs: `Speaker` in `src/landmarks/records/speaker.ts`. `new Deck(base, wanted, through)` takes filters for the way out.
- `g.hud.line` and the sounds `fanfare`, `level`, `found`, `organ`, `cheer` and `thunder` make the music step back by themselves. Anybody else calls `g.music.deck.duck?.(seconds)`: 5 dB lower for that long.
- In the tests `sim.game.music.box` is the chooser (`now`, `wait`, `play(id)`, `next`, `stop`) and `deck.state` says what is heard. Without a browser nothing is played: `new Soundtrack(game, deck, random)` takes a stand-in.

## Races

Racing against one's own time, on the water, in the air, on wheels or on foot. A course is data; grid, lights, clock, penalties, ghosts, medals, records, journal page, pins and the line on the maps come with it.

```ts
g.races.add({
  id: 'oval', name: 'First laps', line: 'One or two sentences for the card.', kind: 'water', rides: ['boat'], // the first is lent to whoever is on something else
  start: { x: 2288, z: 868, yaw: Math.PI }, laps: 2, w: 24,
  gates: [{ x: 2286, z: 990 }, { x: 2322, z: 1068, mark: 'left', yaw: 3.7 }, { x: 2286, z: 890, w: 26, name: 'Home' }],
  medals: [84, 70, 62, 57.5], // seconds for bronze, silver, gold and the fourth, which nobody hears about before gold
  at: { x: 2317.6, z: 786, look: [2318, 800] },
});
stand(g, 'oval', { x: 2318, z: 789, a: -Math.PI / 2, jetty: 9.5 }); // src/game/race/stand.ts: board, flag, and a jetty with the boat
```

- The comments in `src/game/race.ts` are the full text. Ids are unique over all kinds: adding one again replaces it. The last gate is the finish. `left` and `right` are single buoys that stay on that side: green cans left, red cones right, always.
- Ramps, floating booms and one field of steep waves are `over`. Anything else on a course is a `scene`: it gets the running race every frame and may place the camera with `view`. Let it go by `race.t`, so that everybody meets the same thing at the same second. `race.say(text)` puts a line below the clock.
- Weather never decides: races use `sea`, not the wind. `hour` fixes the time of day.
- Everything that moves a racer has to run on a fixed step (`STEP` in `vehicles.ts`), or times differ between screens. `tests/sim/races.sim.mjs` plays the same keys at 30, 60 and 144 frames a second and compares.
- Boats: `src/game/boats.ts`. The table `FEEL` says how each one answers. `node tests/tools/race.mjs feel` puts that into numbers.
- After a change to a boat or a course the recorded runs and the medals are wrong. In this order: `node tests/tools/race.mjs tune 60 <ids>` searches fast lines for the bot, `people 6 <ids>` sends a beginner, someone with practice and a good driver round, the medals go into the course, `ghosts <ids>` records the runs that ship with the game, and the suites `races` and `courses` check all of it. Medals: the fourth just above the bot's best line, gold for a good run without mistakes, silver for some practice, bronze for whoever gets round.
- `g.races.gold[id]` takes a fast run that ships with the game. It drives at the pace of the next medal, and as it was recorded once gold is won. A ghost has a colour of its own and draws its line behind it, 1.6 seconds long (`race/ghost.ts`, `race/ribbon.ts`). `tests/browser/races.cjs` checks that one can see it, and races by touch and by controller.
- In the air (`src/landmarks/races/air.ts`): `y: [lowest, highest]` above the water or ground under a gate; `pylons`, `left`, `right` and the finish are as tall as the highest one may fly. `line: [right of the middle, height]` is where the dotted line goes through: near the inner pylon, over a bridge. It must be clear of everything, the suite `airraces` flies along it. A `rule` with its own `tint` asks for something on the way through, such as flying on edge.
- After a change to an air course or to `src/game/flight.ts`: `tests/tools/making/plane/bot.mjs` searches the best line, `ghosts.mjs` records the fast run from it, `people.mjs` lets simulated people with mouse, keys and thumb fly the course and says who misses which gate. Then set the medals.

## Flights

`new Sortie(g, title, from, { update, board, again, news, view, end, game })` in `src/landmarks/seaplanes/sortie.ts` puts the player into a lent seaplane, on the water or in the air, and brings them back to the jetty. `board` is a clock or a score at the top, `news` hears what happens to the plane (`loop`, `roll`, `down`, `splash` and so on), `over = true` ends a round and leaves only the keys that are still needed. `controls()` in `src/game/pilot.ts` gives the keys of the plane for keyboard, phone and controller.

Spray, wakes and smoke can be used by anything: `Spray` (whole sheets of water, up to as many as asked for), `Wake` (a ribbon behind something that floats), `Smoke` (a trail that hangs in the air), all in `src/render/`.

## People

There are two kinds, and neither may be mistaken for a player's avatar. The game is for one player now, but avatars should stay recognisable.

- `People` (`src/render/people.ts`) draws many plain figures in two draw calls: fans, passengers, visitors, staff. Moving them is up to the caller. `folk(rnd)` makes up someone in dull, single-colour clothes. No prints, no names. `WEAR.shorts` and `WEAR.barefoot` are for the beach.
- `Locals` (`src/game/locals.ts`) are people the player can talk to: `g.locals.add({ id, name, job, x, z, yaw, mode, folk, lines })`. They stand still, carry a small speech mark, say one line per visit and give 20 XP the first time, 5 for each new line and 5 for waving back. They never call out, follow or block the way. Nobody can walk through them; that comes by itself.
- A local who moves about has `led: (person, dt, doing) => …`. It runs every frame while they are around and has the last word about place, direction, mode, pose and clothes; `doing` is `'talk'`, `'wave'` or null. Keep `x` and `z` of the local where the figure is, and keep the player from walking through. `then` runs after they have spoken: a prompt that begins something, such as a game. People who only belong to the picture come with `g.locals.extra({ x, y, z, folk })` and go with `dismiss`; they cost no draw call of their own. `landmarks/courts/shooter.ts` is an example of both.
- Close up everybody walks, turns and stops with the same engine as the player. A `Person` can also get a `seat` height, a `pose` of its own (one, or one for the time), a `move` with the time in it or a `motion` that plays by itself, `bones` worked out by a game, a `style` of walking, a hand that something outside has hold of (`led`, such as by a leash) while the rest of them walks and stands as ever, a point to `look` at, things it `holds`, and `on` for a floor that moves. `people.hand(p, 0)` is the palm of the right hand in the world, `people.bone(p, 'chest', m)` the frame of a bone, for something they wear.

A move made by hand is a few key poses and a smooth way through them: `const THROW = new Keyed([{ t: -1, hip, R, L, rf, lf, … }, …])`, with 0 as the moment that counts (`src/anim/keys.ts`, examples in `src/landmarks/lawn/moves.ts`). The player and people play the same one: `avatar.update(dt, 'ride', 0, { motion: { motion: THROW, t: THROW.at(T) } })`, `person.move = { motion: THROW, t: THROW.at(T) }`. Whoever plays it decides how `T` runs: held back while a button is down, fast on the way through. Feet with the same place in neighbouring keys do not slide, and `THROW.feet` keeps them on the ground while the figure turns. `node tests/tools/strip.mjs out.png --with src/landmarks/lawn/moves.ts move:STONE` films it, and the suite `moves` checks joints and feet.

Which one to take for a movement:

- **A recording**, if there is one: `clip('cheer')` in `src/anim/clips.ts` is played the same way. There are 80, among them walks, waves, dances, jumps, punches, squats and shots at a basket; `clipNames()` lists them, `node tests/tools/strip.mjs out.png --sheet clips` draws them. People have moved like that, so it nearly always looks better than what one makes by hand.
- **`Keyed`** for the moves of a game. Every key says where the hips and both feet are, and the game decides how time passes.
- **`move([...])`** (`src/anim/moves.ts`) for everything else. A key there only says what changes. `mirror` makes a left-hander, `wish` and `put` let a hand follow a ball on the way. `src/anim/made.ts` has a chair, climbing up and a laugh as examples.

`Keyed` and `move` are the same code, and the top of `moves.ts` says all that a key can hold. A foot that gets a new place takes a step by itself, `late` makes a whip, `stop` holds a pose, `snap` goes straight through the moment of contact, `turn` bends single joints. `yours.faults()` names what the keys ask for and no body can do.

People who only belong to the place should not stand like posts, and should not ask for attention either:

- `does: 'coffee'` gives a local work and what they hold for it (`src/game/trades.ts`). `src/game/manners.ts` does the rest: eyes first, then the feet, a line with the hands, back to work.
- `src/anim/company.ts` has quiet loops for everybody else. `sitting('book', 0.45, phase)` is a whole body for `person.motion`; `STANDS.wrist()` lies on top of standing legs as `person.over`, together with `lives: true`; `chatting(n, 0)` and `chatting(n, 1)` are two who take turns, given to both in the same frame. `popcorn`, `applause` and `chuckle` are for audiences.
- `person.prop = 'phone'` puts a phone, a `book`, a `paper` or popcorn (`corn`) into the hand that belongs to it, all of one kind in a crowd in one draw call (`src/render/held.ts`). The mode `phone` has one by itself.
- `person.led = { hand, at, bar }` holds a hand at a place, such as a pole. `person.on` with `fore` and `side` tips people who stand on a floor that brakes or turns.
- `g.passing.mind(person, dt, sits)`, called every frame, gives what somebody looks at and does because of the player: a glance, a start, a look up, a wave back. It returns null nearly all the time.
- `strip.mjs idle:doze idle:chat1 scene:riderup scene:audiencejoke` films them; the suites `company`, `riders` and `guests` check them.

Keep both few. One or two locals per landmark, about fifteen in the whole city. Lines are one or two short sentences: something true about the place, a hint, a bit of dry humour. First names only, never a real person.

## Nobody gets stuck

From every place a player can get to, on foot, swimming or with a vehicle, there is a way back by ordinary means. That is checked, so a new place has to keep to it.

- **Climbing** (`src/player/climb.ts`) needs no marks. With Space, pushed against something: over railings and walls up to 1.2 m in one swing, up onto edges up to 2.4 m above the feet if a body fits there, and across thin walls of that height. Out of the water it goes by itself against any edge up to 2.7 m above it. On phones the button for jumping does it. It looks at what is solid (`solids`, buildings, the ground, floors), so anything built with `Builder` works at once.
- What must not be climbed: a wall higher than 2.4 m, an enclosure (`enclose`: nobody climbs into one or onto its wall), or a barrier with `shut: true` in its `Seg`. An invisible barrier should be `shut`, or people climb thin air.
- `player.climb` is what a figure needs: `kind`, `t` from 0 to 1, `from`, `to`, `edge`, `dir`, the places of `hands` and `feet` and how firmly each holds. `style` is which way of doing it and `side` which leg goes first, both only for the eye. `src/player/pose.ts` makes the pose. Look at it with `strip.mjs scene:vault`, `kong`, `hurdle`, `astride`, `step`, `pull`, `pullknee`, `over`, `out` and `ladder`; the suite `bodies` checks them all.
- **Ladders and doors** (`src/world/ladders.ts`). Along the river, the canal and the harbors ladders stand by rule wherever the wall is too high, 40 m apart. Courts and light wells whose walls nobody gets over have theirs in `public/data/ladders.bin`, and where a wall is higher than 16 m a door to the stairs, which leads to the street. A tool finds them and a player has climbed every one. A ladder whose wall is gone is left out by itself, and so is one on a bank when a quay is built in front of it: then the quay has to bring its own way up, at least every 40 m.
- **Gaps.** Nobody falls into a crack narrower than they are, as there are between many houses: the edges on both sides carry them. A trunk or post that closes a gap or the corner of a yard is not solid, one squeezes past it (`closes` in `src/world/collision.ts`); this needs nothing from whoever puts up the post.
- **Edges at the water.** If a line stops swimmers in front of a wall or a bank (`fence`), the floor on top has to reach a little beyond that line. Otherwise whoever steps off slowly comes down between the two and is under the pavement.
- **Water.** `g.world.float(line, r, y)` lifts a mapped pier to one level (the docks lie at 0.55 m), `g.world.abut(line, r, y)` gives a path level ground up to the wall. Call both when the module registers.
- **Enclosures** let people out: a keeper does it after four seconds. Boats, cars and aircraft that are wedged look for room by themselves after two seconds of throttle.

After a change to buildings, ground, fences or a hand-built place:

```bash
node tests/sim/run.mjs free
```

It sends walkers, swimmers, boats, cars and aircraft to random places, others each time; `SIM_SEED=5` repeats a run. The whole map takes about 16 minutes on four cores and has to end with 0 places outside enclosures. It writes a list and a map picture:

```bash
node tests/tools/sweep.mjs /tmp/sweep/a --phases scan,flood,try,gaps,sum
```

It looks at every level one can stand on in cells of half a metre, and then (`gaps`) at the spots between the middles of the cells, such as a gap that is hardly wider than a person. A second run with `--shift 0.25,0.25` moves the cells and has to come to the same result.

If places are left that a ladder can solve, the first line adds them to the list, then run the sweep again:

```bash
node tests/tools/sweep.mjs /tmp/sweep/a --phases ladders,keep --add
```

## Bodies and movement

Every human figure has the skeleton of `src/anim/rig.ts`: +x ahead, +y up, +z to its right, 21 bones. One skin lies over it (`body.ts` for the player, `folk.ts` for everybody else), bent on the graphics card with two bones a corner, so a skeleton only has to be put into a pose.

- **Walking, running, jumping, stairs** come by themselves from `mover.ts`: put `g.avatar.root` in its place, then call `g.avatar.update(dt, 'stand', 0)`. The steps follow from how `root` moves. Feet stay where they stand, on steps as they are drawn (`world.footing`).
- **A pose** (`Pose` in `solve.ts`) says where hips, hands and feet are; everything else is filled in. `bar` closes a fist around something and turns the wrist to it, `palm` and `tips` turn an open hand, `seat` keeps the hips where they are. Give it with `g.avatar.update(dt, 'ride', 0, { pose })`, and with `exact: true` when it is worked out for every frame together with a bat or a club.
- **On a seat** nobody holds one pose for minutes. `new Rest()` (`src/anim/rest.ts`) takes the pose somebody sits down in and gives one for every frame: elbows on the knees, folded arms, a leg over the other, a long back. `room` says what fits there: `free`, `tight` with knees against something, `still` where hands or feet belong somewhere. `sit` in `landmarks/shows/kit.ts` does it by itself.
- **On a vehicle** a craft has `plan` and may have `also`, other ways to get on and off; one of them is taken each time. `src/game/ride/habit.ts` is what riders do while nobody steers, `sway.ts` what braking, starting and curves do to them.
- **After a throw** nobody stays in the finish until the thing has landed: let it run out into standing and looking (`Skipper`, `Thrower` in `src/landmarks/lawn` show how), then one of several ways to take it, by how it went, and not the same twice in a row.
- **A movement** is a recording (`clip('cheer')` in `clips.ts`) or made by hand from key poses (`move([...])` in `moves.ts`, `Keyed` in `keys.ts`): `{ motion: { motion, t } }`.
- **On top of walking**: `g.avatar.carrying` for things in one or both hands, `g.avatar.adjust((p) => …)` after `update` for hands that follow a ball, `extra.look` and `extra.face` for the eyes. All of it fades in and out by itself. A gesture in `emotes.ts` with `walks: true` goes on with the upper body when the player starts to walk.
- `g.avatar.hand(0)` is the frame of the right hand: things hang along -y, the thumb is toward +x, the palm lies at (0, -0.064, -0.017).
- Look at everything as a film strip before the browser (`tests/tools/strip.mjs`, below). The suites `figure` (joints, feet, jumps between any two things, slow frames, own eyes) and `steps` (the engine) run in half a minute.

**Hands close up.** `Hand` in `src/landmarks/cards/hand.ts` is an arm from the shoulder down with five jointed fingers and nails, for whoever is looked at from half a metre. `Leopold` (`leopold.ts`) shows how to put two of them on somebody: `WEAR.own` folds away head, forearms and hands of a `Person`, the legs go on with a `Mover`, `reach` brings the wrists where the hands are wanted. `script.ts` runs moves as generators that get the seconds of every picture from `yield`. `Napkin` is a cloth of 15 by 15 points that hangs from hands and lies over round things; `Cards` in `deck.ts` draws many playing cards that bend, with their shadows, in two calls.

## The movement engine

`Mover` (`src/anim/mover.ts`) walks, runs, stops, turns, jumps and lands for the player and for people close by. It can do that for figures of your own as well:

```ts
const M = new Mover(seed);                                                              // the seed makes people differ a little
M.onstep = (foot, force, x, z) => { … };                                                // every footfall
Object.assign(M.go, { x, y, z, yaw, vx, vz, ground: true, floor, style: 'stroll' });     // every frame: where it is and how fast it really moves
M.update(dt);                                                                           // M.body is the pose, in the frame of the figure
```

- Give it the speed with which the figure is moving now, not the one it is meant to reach. It sees by itself when somebody starts, turns round or comes to a stop, and puts the feet where they belong. Never move feet or the stride yourself.
- `floor(x, z)` is the height of the ground, for steps and slopes. `style` is a way of walking (`STYLES` in `src/anim/gait.ts`), and `STYLES[style].pace` the speed in m/s at which it looks natural: let people walk that fast.
- `STYLES` has recorded ways to walk (`stroll`, `tired`, `swagger`) and others that are the plain walk with numbers of its own (`brisk`, `amble`, `slouch`, `broad`, `limp`, `heels`, `boots`, `elder`, `ice` and more). The numbers are explained in `src/anim/ways.ts`: length of the stride, how far the trunk leans, sway, swing of the arms, toes out. `own(pace, { … })` makes another one in one line. On top of it everybody has a few of their own from the seed.
- `M.go.feel` is what the day does to somebody, each from 0 to 1: `soft` ground, `slick` ground, `cold`, `tired`, `load` on the back, `wind` from ahead, `pockets` for both hands. `src/game/underfoot.ts` fills it in from ground and weather for the player and for all `People`; `person.feel = { tired: 1 }` says more about one of them. Whoever has sprinted for a while gets tired by themselves.
- Stairs need nothing but `floor` with real steps in it: the engine finds the treads and fits the strides to them, one foot on each up to four steps a second, so let people go up and down at 0.6 to 1.1 m/s. Strides that are shorter for a while, on stairs or to music, find back by themselves. A hand goes to a railing that stands beside the flight as `Builder.rail` or the stations make them (`railing` in `src/game/underfoot.ts`).
- Feet lie on slopes lengthwise and across, and on what is highest under the sole.
- `M.led = true` is for figures that get their full speed at once, as most do that are moved along a path. Without it a sudden start is taken for the beginning of a run.
- What runs for every figure in every frame: `frac(x)` instead of `x % 1`, no division by a constant, and what depends only on the length of the frame is in `DIE` (`mover.ts`), once for everybody.
- Starts, stops, sharp turns and landings show work by themselves, from the speeds you give. `M.trip(0.8)` is a toe caught on something, `M.trip(-0.6)` a slip; both happen now and then on steps and on ice without being asked.
- Whoever stands shifts their hips from leg to leg, sets a foot anew, crosses the arms, puts hands on the hips or into the pockets, and does something small every 8 to 25 seconds, none of the last three things again. `fidget('name', motion, ['cold'])` from `gait.ts` adds to these; the motion takes the whole body and ends standing.
- `M.play(motion, { upper: true })` puts a gesture on top of walking. Without `upper` the whole body takes part, which needs somebody who stands. `M.adopt(body)` goes on from a pose that something else has made, such as sitting on a chair or a bicycle.
- The recordings are cut by `pipeline/moves.py`, one line for each in `LOOPS` or `PIECES`; that needs `data/raw/moves`, which is not in git. They may be used freely but not sold as data, and they have to be credited, as in the README and in the settings.
- What runs for every figure in every frame should make no objects: `hypot` from `src/anim/quat.ts` instead of `Math.hypot`, `r[0]` instead of `const [x] = r`.

- `go.beat` (`Beat`) is music to walk to: `at` counts strides, two beats each, and the right foot lands at whole numbers. Strides get as long as the pace asks for, so whoever sets the beat should move the figure at a speed that fits it: 1.75 m/s at 130 beats a minute, 3.6 at 168. `mark` lifts the feet of somebody who stands. The player takes it from `g.beat`, a `Person` from `beat`.

The suite `steps` measures what one would see: feet that slide, sink in or hang in the air, joints that bend the wrong way, twitches, slow machines. Every path is walked by a dozen people: the one in the middle has to keep to the limits, and nobody may be twice as bad. One alone can have a lucky stride. `WHY=1` prints who passes which limit. `PATHS_ONLY=stairs,corner node tests/sim/run.mjs steps` measures single paths of `tests/sim/walker.mjs`, and `strip.mjs path:stairs` draws them; `gait:stand@1.2@slouch+cold=1+pockets=1,1` shows a style and a `feel`. The limits have their reasons next to them; if one is passed, look at the strip first. `made` does the same for moves made by hand.

## The edge of the map

`World.play` is the outline. There is no wall on it: road works stand 4 m outside, and past them one gets up to 90 m farther before being led home.

- `src/game/edge.ts` runs after every step of the player, on foot or in any vehicle. On land it slows the way out from 55 m on, turns people around on the side with more room and leads them back along the way they came, cars in the lane for it, until they steer themselves. A bus backs out. Whoever is wedged, or keeps pushing for 18 seconds without getting anywhere, is fetched with a veil, vehicle and all. On the lake a current runs home from the buoys, in the air the wind turns the nose from 150 m before the line on.
- `World.past(x, z)` gives the metres outside, negative inside, and the direction that leads out. `within(x, z, m)` is the test to use where a thing may lie a little outside, `inPlay` where it may not. Nobody passes `FENCE`, 100 m.
- A craft that turns back by itself sets `vehicle.edge = 1` every frame while it does. It then gets the wind, but nobody turns it a second time.
- `src/landmarks/border/line.ts` finds every street, alley, track, river and trail that leads out, from the map's own data, so it stays right when the map is rebuilt. A street stays open only if a lane of the traffic leads through it. `zones.ts` decides what closes the others: `plan()` deals out the rows of `fronts.ts` and the designs so that neighbours differ, and the alleys theirs. A big street gets something of its own by an entry in `GATES` (`gates.ts`), named after the street and the side it leaves by: `n`, `s` or `w`.
- A design is a function `(Z, h, m)` that draws behind the row with the parts of `parts.ts`: +x points into the city, `h` is half the width of the street, `m` is 1 or -1 for the way round. Keep the first two metres behind the row free, one gets past it on the side of `m`.
- Words are in `art.ts`. `LOCAL` has the line for each street by name, and a second one for its other end; `ALLEY` has those of the alleys. No sign says what another one says. Two short lines, dry, no exclamation marks.
- `close()` in `line.ts` tells the traffic: `net.shut` marks closed roadways, `net.dead` single lanes from which every move leads into one. Nobody takes either, so check both when choosing a way for a car. A turn into a dead lane goes into the lane beside it. Outside the line cars may turn into a closed street, and are gone 30 m behind the corner.
- `Zone.lamp` and `Zone.flasher` blink by themselves and glow at night. `g.world.lamp(x, z, r, level)` puts one more pool of lamplight on the ground, for every surface; call it while the game starts.

The suites `border` (what stands there, who gets past), `over-land`, `over-gates` and `over-wet` (trips over the line) cover all of it. `SPOTS=300 WHY=1` makes the trips more and talkative.

## Animals and traffic

- City animals place themselves by ground, hour, season and weather. An outline in `SHUT` (`src/landmarks/animals/land.ts`) keeps them out of a place. A spot in `HAUNTS` (`census.ts`) makes sure a kind is found there.
- `pipeline/network.py` is the one place that knows the streets: how wide they are, how lanes divide them, which junction has lights or stop signs, and which light belongs to which program. Paint (`paint_streets.py`), signs, lamps and parked cars (`build_curbs.py`) and traffic (`build_streets.py`) all ask it, so they cannot disagree. Lights are one byte: program and start. `light()` in `src/landmarks/street/net.ts`, code 14 in `src/render/materials.ts` and `tests/tools/streets.mjs` read it with the same table.
- Two suites belong to every change of streets, bridges or houses beside them: `lanes` drives a point along the lanes (`SIM_ALL=1` for the whole map) and says where there is no road below, something solid in the way or no room for a bus, and walks through the underpasses; `ramps` watches whether anybody stands on an expressway ramp. Single faults of the map are mended in `src/landmarks/exteriors/mends.ts`, sidewalks under the railroad in `underpasses.ts`.
- Tunnels are not in the network. The one cars take, the ramp from Oak Street below the Drive, is added to `streets.bin` by `build_oakramp.py`, with its heights as a bridge has them; run it after `build_streets.py`.
- After a change to ground, bridges or street furniture, run `build_curbs.py`, `build_streets.py` and `write_chunks.py` again, in this order. `grade_streets.py` lays streets anew that would climb a bank; it reads `dem0.npy`, the ground as surveyed, and writes `dem.npy`, which everything after it uses.
- Links of the network end 125 m past the line on both sides of it: `L["cars"]` says where traffic goes. Paint, signs and parked cars go on to the end of the map.
- Bridges and landmarks are fitted to the ground by hand. After a run of the pipeline `.venv/bin/python -I tests/tools/moved.py COMMIT` lists what moved since a commit. Rules that came late hold only where they are needed: `PLACES` in `grade_streets.py`, `G["hand"]` in `build_ground.py`.
- `node tests/tools/streets.mjs --max 20` looks for things that stand where they should not, over the whole map, in ten seconds: parked cars on ramps, crosswalks or in walls, signs in the roadway, streets without lamps, lights that give two streets green. `npm test` runs it too.
- `node tests/tools/tour.cjs spots.json outdir` takes pictures from a list of places, on contact sheets, to compare before and after.
- `node tests/tools/flicker.cjs spots.json outdir --every 8` takes the same list and finds surfaces that lie in one plane and flicker: the place, the meshes, and a crop with the pixels that fight. Less than 2 mm apart they fight at 12 m already.
- `SIM_SECS=600 SIM_SPOTS=20 node tests/sim/run.mjs traffic` watches the traffic for ten minutes at each of twenty places: nothing may touch, slide sideways, turn on the spot, vanish in view or stand still for ever.
- Someone or something that stands in a street stops the traffic there. A vehicle that shall be driven around goes into `street.traffic.obstacles` as `left`.
- Every animal moves on bones from `src/anim`. `Steps` puts the feet down and leaves them there, `Quad` (four legs), `Fowl` (birds) and `Seal` carry the body over them. Nothing is played back: you say where the animal is, what it does and what it looks at, and the body follows. A new kind needs a drawn `Model` with named joints (`zoo/furred.ts`, `hoofed.ts`, `feathered.ts`), a line in `zoo/kinds.ts` and, if it does not walk like a horse of its size, one in `zoo/manners.ts`. City animals have theirs in `animals/kinds.ts`.
- What an animal holds is a `Stance` (four legs) or a `Bearing` (birds): a few named numbers, 0 is standing as drawn. Postures for the zoo are in `zoo/stances.ts`, for birds in `anim/poise.ts`.
- Bones are worked out every frame close by, less often farther off, and now and then out of the picture (`src/anim/view.ts`). Keep it that way: a phone cannot pose forty animals sixty times a second.
- An animal that belongs to a quest goes into `g.animals.guests`: `{ draw: (d, land) => d.bird(bird, 'sparrow', ground, 0.8) }`. Whoever puts it there moves it, and takes it away in `dispose`. Guests are drawn at every setting of life. `critter.also` adds a posture to its mood, such as a bow (`src/landmarks/records/dog.ts`).
- A dog belongs to somebody who walks by (`animals/dogs.ts`). `Dogs.post()` gives one to a local who stands in a place.
- `CLOSED.box = [x0, x1, z0, z1]` (`src/landmarks/street/closed.ts`) closes a piece of street for a game or a party. Cars and strollers in it are gone at once, so do it behind a cut of the camera; nobody turns into it until the box is `null` again.
- A crowd of your own that walks about in the streets goes into `street.guests` as a list of `{ x, y, z, vx, vz, r }` that you keep up to date: cars stop for all of them, passers-by go around.
- The sea lions of `src/landmarks/seventeen/` have a body of their own (`src/anim/sealion.ts`): a posture says how steep each piece of the spine is, the body sinks until it lies on the ground, the flippers step. Where each of the seventeen is, what it sings and how it goes home is one table, `seventeen/plan.ts`; `tests/tools/making/ways-home.mjs` finds a way round the next corner after a spot has moved. `tests/tools/sealions.mjs` draws strips.
- What stands on a walk for a while goes into `IN_THE_WAY` (`src/landmarks/street/walkers.ts`), and out of it again: strollers go round it.
- Things that move and are solid go into `g.world.collision.moving`. Add and remove only your own.

## Trees, yards and snow

- Front gardens, fences, back yards, tree pits and small plants (`src/world/build/yards.ts`, `sprigs.ts`) grow by rule on every lawn, bed, meadow and pond of the map, and mapped gardens come from `public/data/green.bin` (`pipeline/build_green.py`). They keep out of every ring that `clearing` empties of trees, furniture, buildings or doors, out of every `enclose`d yard and off the way to front doors, and small plants do not grow under a floor of `Floors`. So give a hand-made place on a lawn its `clearing`, or a hedge may run through it.
- Playgrounds of the parks are traced from aerial photos: `src/landmarks/hoods/parks-yards.ts` and `parks-yards2.ts` have the outline of every sheet of rubber, wood chips or concrete and what stands on it, made of the pieces in `parks-kit.ts`. `lay(g, ring, look, feel)` in `src/landmarks/ground.ts` puts such a sheet on the ground: it looks like one class and feels like another, and costs no triangles to speak of. Ball fields are in `parks-diamonds.ts`, small squares and gardens in `parks-greens.ts`. The suite `yards` walks up every tower, down every slide and out of every place.
- Fences come from two places. `public/data/fences.bin` (`pipeline/build_fences.py`) has those of the map, about a third, and by rule those around school yards, playgrounds, dog parks, ball courts, parking lots along sidewalks, empty lots, railroads, yards of industry, gas stations and small parks, with a gate wherever a way crosses. `yards.ts` makes those of the houses: what share of the front gardens has one says `FENCED`, by neighborhood. The kinds are in `src/world/build/fences.ts`; each is a flat sheet that the shader in `src/render/yard.ts` cuts out, two triangles for three metres.
- A fence built by hand counts first. `node tests/tools/hands.mjs` (90 seconds) looks where all of them stand and writes `pipeline/hands.json`, then `build_fences.py` (half a minute) leaves those places alone. Until that has run, a ring with `clearing(ring, { plants: true })` keeps the others out. `build_fences.py --look out.png X Z R` draws a map of what stands where, pink is built by hand.
- What a fence ends at is known to the centimetre (`src/world/build/stops.ts`): houses, steps, porches front and back, trunks, poles, lamps, sheds, the way from a door to the next walk and the way out of a garage. `fit` in `yards.ts` cuts every fence there, also those of the map, keeps it off the public walk and out of passages under 1.9 m, lets its end reach a wall, steps or the neighbor's fence within 0.7 m, and turns a front fence to the house where the neighbor has none. `hang` finds the angle at which a gate stands open, or leaves it out. A new thing in a yard that is solid needs nothing but its entry in `posts`; a porch or steps by rule go into `pads` or `feet`. `node tests/tools/fences.mjs` counts on the whole map in a minute what fences stand in (`--near x,z,r` around one place, `--out list.json` with the places).
- Nobody gets locked in: `build_fences.py` floods the city from the streets and opens a gate where a fence has closed a place, and `raise` in `yards.ts` does the same for every block together with the fences of the houses. A gate is 1.5 m wide and stands open. What is no higher than 2.4 m one can also climb.
- The wooden poles of the alleys stand in `public/data/alleys.bin` (`pipeline/build_alleys.py`, `--look out.png X Z R` draws a map): one row along every alley, 34 m apart, not before garages, doors, drives and paths, not beside the L, in parks or between new houses. In the game a pole is a piece of street furniture, so `clearing` takes it away, but the wires of its neighbors would then end in the air: after building something in an alley run `node tests/tools/poles.mjs`, which finds the poles that stand in something, then `build_alleys.py` again, until it finds nothing new. `src/world/build/alleys.ts` draws poles, wires and what hangs at garages; `world.lines` knows all poles and wires, for birds and whoever else asks.
- The index of the street furniture of a block has five parts: only for afar, always, only from close by, tiny things (`Layers` in `alleys.ts`), and words, which a phone never draws (`Worded` in `street.ts`). What nobody sees from 200 m, or on a phone from 45 m, belongs into `near`; what is smaller still, or behind the houses, into `tiny`, which a phone draws only a few steps from the block.
- What stands along the streets by rule is in `public/data/street.bin` (`pipeline/build_street.py`, `--look out.png X Z R` draws a map), and `src/world/build/street.ts` draws it: pay boxes, signs on poles, baskets, planters, newspaper boxes, boards before cafes, speed humps, the curbs with posts beside bikeways that are kept apart, green bars at their crossings. All of it is street furniture, so `clearing` takes it away. After something was built by hand beside a street: `node tests/tools/things.mjs`, then `build_street.py`, until the first finds nothing new.
- Two codes of `propMaterial` come from there: 7 for what lies on the roadway, where the snow does not stay, and 19 for what is carried inside when it snows.
- Yards, small plants and the blanket of snow come to a block when the player gets within 300 m of it (190 on phones), snow within 200 m and only when it lies. `chunk.has` says what is there (`WANT` in `src/world/build/grow.ts`). `world.isReady` waits for them close by.
- The map has the middle of each crown, seen from the air, not the trunk. `src/world/build/trunks.ts` decides where the trunk stands: on the strip between walk and curb, or on a paved walk within 0.6 m of the curb with 1.5 m left to pass, and clear of walls, porches, steps, doors, garages at alleys, parked cars, street furniture and the fences of the map. A tree without such a place within a few metres is left out. This happens in the worker, not in the tiles, because only there the poles, signs, steps and clearings of a block are all known; everybody (collisions, pits, gardens, shadows, squirrels) reads the same list, `chunk.trees`. `chunk.homes` keeps the place on the map, and a tree's species and size come from there. Trees of `world.plant` stay where they were put.
- What is built by hand and solid the worker cannot see, nor a house that reaches over from the next block. `node tests/tools/trunks.mjs --list` (two minutes) looks at every trunk of the finished game and adds those that stand in such things, or wrong on a walk whose curb lies in the next block, to `src/world/trunks.json`; then they step aside there too. Run it again, twice, after building beside trees. `--slots` finds trunks that keep somebody in a gap between two walls. `--every 5` counts what trunks stand in on a fifth of the map in 45 seconds.
- Trees: `g.world.grove.kinds(key)` has the species of the trees of a block (`T` in `src/render/species.ts`), `tones(key)` a number of each tree's own; both come from the place and the measures of the tree and are the same for its distant stand-in. `boughs(kind, tone, n)` gives places on its limbs for lights or birds. Leaves, blossoms, fall colours and bare weeks of every tree and herb are rows of one table in `species.ts`: a date and what it looks like then.
- Snow lies as a blanket over soft ground: `g.world.snow(x, z)` is how deep one stands in it. What you build flat on a lawn, such as a lane or a mat, gets buried: `clearing(ring, { trees: false, furniture: false, cars: false, swept: true })` keeps the blanket off a convex ring, `plants: true` instead of `swept` keeps yards and small plants off any ring. `U.uSnow` says how much is covered, `U.uDeep` how deep it is in metres, `U.uIce` how far the shore is frozen.

## Budgets

It has to run on a phone. For one landmark, with the player inside:

- at most 150,000 triangles and 40 draw calls, less if it can look the same
- no per-frame allocation in loops over many objects, no per-frame geometry rebuilds
- update work under 1 ms

For the outsides in `src/landmarks/exteriors`, everything around one place taken together: at most 150,000 triangles and 40 draw calls in the picture (suite `skyline`, which counts what is drawn in a picture 720 pixels high).

- The kit helps: the pieces of a group are sorted by width when it is built, and what would be narrower than one and a half pixels is not drawn. Free bars (`beam`, thin `cyl` and `tube`) stay three times as far, because a railing without its posts looks broken. Signs go below four pixels. Nothing has to be done for that. Faces without area, and what lies inside a closed `volume`, are left out for good.
- So detail is cheap from afar and costs only near by. What helps there: flat strips instead of boxes for bars in front of glass, and no `ball` or `cyl` for the smallest things (the smallest `ball` has 16 triangles, `bud` in `townhouses.ts` has 4).
- The solid parts of all groups are drawn in one call, shadows included (`exteriors/bulk.ts`), so many small groups cost no more than a large one. A mesh of your own that never moves joins in with `mesh.userData.still = true` before it goes into `k.extra`. Plants do so with `k.patch(mesh, from, to)`, which also says from where to where one sees them: a fine patch close by, a plain one from there on. Material and attributes have to be the same as those of the others with that material.
- Groups that stand close together go into one `quarter`: their signs share one sheet and one draw call. A group should not be longer than about 100 m, because its nearest part decides how much of all of it is drawn.

## Testing

Start a dev server on your own port, then take pictures and run the suites against it.

```bash
PORT=5181 npx vite
```

```bash
PORT=5181 node tests/tools/shot.cjs /tmp/out.png --cols 2 free:-462,-3128,40,0,-0.4 me:-520,-3040,0.4,0
```

The top of `tests/tools/shot.cjs` lists the kinds of view and the options for time, weather and season. Look at the pictures at full size: from the street, from inside, at night, in winter, from the air.

Every module has its own suite, `tests/browser/<name>.cjs`, using `tests/browser/lib.cjs`. Drive it the way a player would: hold keys with `hold(['KeyW'], 2)`, press with `tap('KeyE')`, read messages with `said()`. The loop is paused in tests; `sim.advance(seconds)` steps it and `sim.teleport(x, z, yaw)` waits for the ground to load. A suite should finish within a minute.

```bash
URL=http://localhost:5181/ node tests/browser/walk.cjs
```

Rules, walls, floors, prompts and XP can be checked without a browser, about twenty times faster. `tests/sim/*.sim.mjs` run the whole game in Node without drawing it. `boot()` gives the game and a few helpers: `go(x, z)` teleports, `put(x, z, yaw, y)` stands at an exact spot, `hold`, `tap` and `run` play, `said` is everything the game has told the player. The suites `pins` and `people` cover new places, quests and locals by themselves.

```bash
npm run test:sim
```

```bash
node tests/sim/run.mjs pins people
```

`tests/sim/finder.sim.mjs` has a walker who only does what the arrow says. Whoever changes streets, paths or entrances finds out there whether one still gets through.

`tests/tools/sketch.mjs` draws shapes without a browser, about a second a picture: flat colours, no textures, weather or windows. With `--holes` it paints magenta where one looks through a wall from behind. Use it to check shapes, gaps, heights and stray objects, and `shot.cjs` for how things really look.

```bash
node tests/tools/sketch.mjs /tmp/out.png --holes --cols 3 look:-590,10,-3010,-545,16,-3075 me:2067,655,-2.95,0
```

`tests/tools/same.cjs` compares twelve pictures of two versions pixel by pixel, for changes to shaders that must not show. It needs two servers, one on a checkout of the older version. From the air a few hundred pixels differ even between two runs of the same version.

`tests/tools/cost.mjs` counts what a view costs, also without a browser: triangles and draw calls, with `--by` for each material, with `--near 320` as on a phone. Compare a few views before and after a change to anything that is drawn everywhere.

```bash
node tests/tools/cost.mjs --by free:-566,-3230,1.7,1.57,0 cam:0,324,1033,3.14,-0.15
```

`tests/tools/measure.cjs` compares two versions of the whole game: 30 views at noon, some of them at night, in snow and with the settings of a phone, then loading, new places after a jump, and the longest frames on foot, on a bicycle and in the air. `--table` prints the results side by side. Give it a quiet computer.

```bash
URL=http://localhost:5181/ node tests/tools/measure.cjs /tmp/now.json noon phone
```

`tests/tools/blocks.mjs` times how long the blocks of the map take to build in the workers, without a browser. Whoever makes that faster can check that every block comes out as before, to the last byte: `--save` before, `--check` after.

```bash
node tests/tools/blocks.mjs --jobs /tmp/jobs.bin --save /tmp/before.json --parts 1
```

`tests/tools/strip.mjs` draws film strips of people the same way, also in a few seconds: gestures, walking at any speed, the modes of `People`, riders, recorded movement, a `Pose` or bones turned by your own code, and moments from the game (`tests/sim/scenes.mjs`, add yours). Movement cannot be judged from one picture: look at a strip from the side and from three quarters, with `--trail` and `--curves`, before you call a move finished. Its first lines explain everything.

```bash
node tests/tools/strip.mjs /tmp/out.png --trail --curves knee,elbow gait:stand@1.4 emote:wave "pose:(t) => ({ ...stand(), lean: 0.2 * t })"
```

`tests/tools/creatures.mjs` does the same for animals, in every gait and posture, with the slide of each foot and the order in which they land. The suite `gaits` holds every kind to that: feet stay where they land, land in the order of the gait, joints bend the right way, nothing goes into the ground. `dogs` looks after the leash.

```bash
node tests/tools/creatures.mjs /tmp/out.png zebra:walk@1.05 "lion:>lie" "goose:=stand,peck,sleep" squirrel:climb@2.3
```

`tests/tools/reel.cjs` draws contact sheets of a film on a canvas, without the game around it: every picture of a scene, both sides of every cut, or whatever `--js` puts on the sheet. It needs the dev server. Errors of movement hide between samples, so look at all pictures of a scene once.

```bash
node tests/tools/reel.cjs /tmp/out.png --turns 13 --per 64 --cols 11 --size 180
node tests/tools/reel.cjs /tmp/out.png --cuts 1-16
```

```bash
npm run typecheck
```

## The trailer

`trailer/` makes the film. Its pictures and sounds land in `trailer/out`, which is not part of the repository. The shots are in `trailer/shots`, their order and length in `trailer/cut.json`. It needs a dev server, the Python environment of the pipeline (`pipeline/build.sh` makes it) and ffmpeg.

Film shots picture by picture. With `--every 6 --sheet` it takes every sixth and puts them on one page:

```bash
node trailer/rig.cjs lake bike
```

Music, sounds of the shots, both together, and the film:

```bash
.venv/bin/python trailer/music.py
```

```bash
node trailer/sound.cjs
```

```bash
.venv/bin/python trailer/mix.py
```

```bash
node trailer/cut.cjs
```

## Traps

- A frame may have dt = 0. Return early.
- The ground class under a custom building is PLAZA, and its height follows the ground outside. Read `g.world.surface(x, z).y`.
- A program that is needed at once stops the page until it is made. `stage.ask()` asks for those of everything in the picture without drawing, `world.warm(object)` and `g.sites.warm(object)` say when they are done. Three.js makes another program for a mesh without normals, so whatever is asked for early, such as an empty `BatchedMesh`, needs a triangle with the right attributes.
- Before the start only the far tiles within 1500 m are there. Whoever changes far houses while registering uses `world.lowerFar`, or also puts the change into `world.onFar`, which hears of every tile that comes later.
- `quad` with a wrong winding is invisible from outside. Check both sides.
- Shadows begin about 30 cm above the ground, so something low that lies there seems to hover. `shade()` from `landmarks/bottle/glass.ts` is a soft dark spot to put under it.
- Snow settles on everything made with `solid`, also on what somebody holds in their hands. `SWEPT` from `landmarks/lawn/kit.ts` is the same material without it. The figure itself has none.
- Two surfaces in the same plane flicker. Keep 2 to 3 cm between them, more when seen from far away.
- In shader strings `#include` must stand on its own line. Materials that differ need different cache keys (`name`).
- Never delete or rebuild `public/data` while a dev server is running.
- A landmark that comes into range is in `g.sites.live` at once, but in the picture only when its shaders are compiled. After a teleport `g.settled` waits for that.
