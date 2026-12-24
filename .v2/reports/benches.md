# benches: nine benches

Branch `claude/v2-benches`. Nine benches of the city have a brass plate. One sits down, reads it, stays, and after five seconds something comes by that was made for this bench.

![All nine from the seat](benches-nine.jpg)
![By night, in snow, on phones](benches-night-phone.jpg)
![Close: runners, the river, Martha](benches-close.jpg)

## What there is

| bench | what comes by | seconds |
| --- | --- | --- |
| North Pond | Seven geese in single file. The first one counts. Number eight comes running, slips, and takes down the row. They get up, he counts again. | 53 |
| Lakefront at Fullerton | Mustard, relish, onion, tomato, pickle, two peppers, salt, in step. A gap. Then a bottle of ketchup, and the others run faster. | 33 |
| Klein Park, Lincoln Avenue | A bus stops, opens its door, waits, sighs, leaves, comes back in reverse, opens again, leaves for good. | 60 |
| The 606, east end | A freight train without a train: bell, horn, a light, leaves, sparks, and the shadow of the cars on the trail with nothing above it. At the end a red lamp swings once. | 39 |
| Riverwalk near Goose Island | Armchair, lit floor lamp, a cat on a rug that looks at one, a bathtub rowed with a broom ("Morning."), and much later the front door. | 68 |
| Broadway at Barry | A hat, a man after it. Later the man, running, and behind him the hat. It stops, tips itself and goes on. | 40 |
| Oak Street | A small dog on a leash. The leash goes on for 25 m. Somebody with a bag clears it in one great leap, and again on the way back. At the other end a small dog. | 45 |
| Division Street | Three broomsticks taped together come out of a window, a basket sinks down on a string. F takes what is in it, with a note. Whoever does not take it is knocked on the head. | 29 |
| Beside the Nature Museum | A new bench, a pigeon of bronze on a stone. A single bird, then 22,000 of them over the park, their shadows on the ground. One feather, one line. | 97 |

- **Found** by a glint on the plate every five seconds, seen from 36 m, from 14 m once it has been seen. No pin. The quest is on the list only after the first one. The journal has a pencil rubbing of each plate and the neighborhoods of those that are left.
- **10 XP** each, 150 for all nine, small ad and headline.
- **A plate of one's own**: after all nine any other bench offers F "Put up a plate", eight texts, once. It stays, is a dot on the map and is read again when one sits there.

## Where

`src/landmarks/plates.ts` registers and runs everything. In `src/landmarks/plates/`: `list.ts` places and texts, `stage.ts` what a show has at hand, `plate.ts` brass, glint, plate on the screen, rubbing, `own.ts`, and a file for each show. `flock.ts` is the flock, `lathe.ts` round things. How to add a tenth is in `docs/building.md`, "Shows and secrets".

## Decisions

- A show is tied to the bench and not to whoever sits there. When they get up it runs on to its end. It is taken away at once only after a teleport or 170 m off. It counts only for somebody who sat there at the moment that matters.
- The interface fades while something is to be seen. XP is announced when it is back.
- While the player does not turn the view, it is led a little: up the pole and down with the basket, up to the flock, to the hat. On a phone held upright it follows whoever matters. One touch of the view ends that for 1.2 s.
- Three benches are new. The one on Broadway is no longer in the map data. The one at the river stood 8 m from the water behind the edge, from where an armchair was 20 pixels high; a new one stands at the edge. Martha's was planned as new.
- The race runs from behind the right shoulder away to the left, so that one still sees the others when the ketchup comes.
- In winter the geese stay on the snow before the reeds and not on the ice, because the reeds hide them there. No goslings in early summer: a small goose of that shape is a small goose and not a gosling. No gulls that look up at Martha's.
- 22,000 birds in place of 9,000, 6,000 on phones. With 9,000 it was a flock and not a river. One draw call, four triangles each, moved on the graphics card.
- V while sitting changes the view as on every other bench. The plate is read on sitting down and stands on the back rest for whoever comes up to it.
- Passers-by never sit down on these nine, instead of getting up when somebody comes.

## How it was tested

On the last state, `d3189849` (common branch at `bb6c5ee8`): types clean, headless `plates` 20 of 20, `meet-shows` with the nine benches 5 of 5, browser `plates` 7 of 7. One merge earlier, at `4cc4cce7` (common branch at `6ad540fb`): types clean; headless `plates` 20 of 20, `meet-shows` with all scenes in five parts, 5 of 5 each; browser `plates` 7 of 7, `animals` 12, `sidewalk` 14, `phone` 49, all passed.

- `tests/sim/plates.sim.mjs` (new): every show to its end, nobody appears or vanishes in view (people within 80 m; animals and things are not checked, they start out of the picture by their distances), nothing left behind, left in the middle on foot and by the map, a snowy night, a storm, the basket, the quest, the plate of one's own and that there is only one. `SIM_FULL=1` leaves every show at every second in both ways: passed before the last merge, but for one check that expected the basket not to count at 21 s, when it had already knocked. The check was corrected and repeated for the basket only.
- `tests/browser/plates.cjs` (new): shaders, plate, interface, rubbings, one's own plate.
- The full headless set ran once, 123 suites, at `768f9349`, one merge earlier. Red were `benches`, `free`, `green` and `visit` (the same on the common branch without my changes; in `free` one more, a moped at (-1962, -2566), which comes by chance) and `traffic`, which passed 9 of 9 three times when repeated, once on the common branch and twice here.
- Two runs of `meet-shows` failed in their first check now and then: the scene looked for the seat while hopping on every 0.05 s, and a bench looks round only twice a second. The scene stands still now. 40 visits of 40 to the bus bench offer the seat within a second.
- Browser `trains` 6 of 7 (gap at the doors), the same on the common branch. `street` 19 of 20: 14 draw calls for traffic and people, 12 allowed; measured alone at the same three places the common branch has up to 17.
- A frame of the whole game in Node takes at most 2.1 ms on average in any show. At most 20,000 triangles each without the flock, which has 88,000 on a desktop and 24,000 on a phone.
- Looked at from the seat as contact sheets by day, and by night or in snow (geese, race, bus, train, river, basket, Martha), on phones (geese, race, river, leash, Martha upright; the hat sideways), the flock also from the air.

## Wrong or approximate (for `LOG.md`)

- Nobody has heard the sounds. Their levels were set by comparison with those of the game. The train is the loudest.
- No person has played this yet. The timing of the jokes was judged from contact sheets, not by somebody who sat there for a minute.
- The race has 9 costumes, each a draw call of its own, 11 in all. The brief wanted 8.
- Passers-by on Broadway and Division Street walk on during the show and may cross it.
- On Lincoln Avenue real cars wait up the street until the bus is gone. A car that turns in from a side street in between is waited for, and then the show takes longer.
- The bus has an open door without steps behind it: the inside of the city's buses is painted there.
- The shadow of the train lies in the middle of the trail wherever the sun stands, and is there on cloudy days too.
- Passenger pigeons flew at about 27 m/s; these do 34, so that it takes 60 seconds and not hours.
- The plate of one's own keeps its place by its position. If the map data move that bench by more than 60 cm, the plate is gone from the world, but not from the save.

## What others must know

- Small additions to shared files: `benchAt` and `manner` in `landmarks/benches.ts`, `HALTS` and `KEPT` in `street/closed.ts`, `visitors` in `street/life.ts` (a vehicle that somebody else drives), `wear` in `game/locals.ts`, `quiet` in `game/game.ts`, `U.uFlock` in `render/materials.ts` and `glsl.ts`.
- `.v2/tools/benches-film.cjs` makes a contact sheet of any of them from the seat: `node .v2/tools/benches-film.cjs out.png hat --time night --every 3`, with `--phone`, `--third`, `--hud`, `--life 1`.
