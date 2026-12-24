# border: the edge of the map

The invisible wall and the red line are gone. The map ends at road works. One can pass them on foot, goes on for 60 to 90 m on the real street, and is led back.

Pictures: `border-streets.jpg`, `border-gates.jpg`, `border-night-snow-lake-map.jpg`.

## What stands there (`src/landmarks/border.ts`, `src/landmarks/border/`)

- **141 ways out of the map**, found from the map data by `line.ts`: 96 streets, 30 alleys, the rest expressways, tracks, river and trails. 85 streets are closed by road works, 10 stay open to cars, 1 (Racine) runs into the railroad bank.
- **Closed streets** (`zones.ts`): 15 designs for side streets (trench, market, steel, paint, office trailer, block party, burst main, pothole, sewer, film set, gas, fallen tree, repaving, chalk, salt), 3 for wide ones, a rope line for Rush St. In front of them one of nine kinds of rows (`fronts.ts`). Neighbours never share a design or a row, and no design comes back within 800 m.
- **Big gates** (`gates.ts`), one each: Irving Park (bus in a sinkhole), Western (tube men, grand re-closing), Belmont (tunnel drill), Addison (the crew plays ball in front of the infield tarp), Logan (a traffic circle around a model of the column), Fullerton (full), Milwaukee (being straightened), Clark (a streetcar dug up), Ashland (the second excavator), Clarendon (duck), Marine Dr (marina), Wells (wishing well), LaSalle (money pit), North Branch St (cone reserve).
- **Open streets**: a lane narrowed by drums, a flagger, a board of lights with its own words, traffic. Halsted has the hut of a bridge tender.
- **Alleys**: 7 designs (dibs, barricade, couch, carts, hoop, removal van, garage sale).
- **The rest**: gantry and arrow truck, slow-zone signs, a work barge with floats, a barricade with a detour. Between the streets fences and hoardings with 12 murals, chosen by what they close off.
- **Lake** (`lake.ts`): a line of buoys, lit at night, and a current. Harbor walls and lights that a boat can reach are solid.
- **Life** (`life.ts`): the crew waves back. Roz, the flagger at Michigan and Oak, and Lou, the driver of the bus in the hole, talk. A few works sounds by day.
- **Night** (`glow.ts`): halos on the lamps (one draw call), masts that light the pavement. The crew goes home.

Every sign on the 85 streets and 30 alleys has words of its own.

## Going past it (`src/game/edge.ts`)

- On land: past 55 m the way out gets slower, then the player turns round on the side with more room and is led back along the way they came. Steering takes over at once. Cars brake first and come home in the other lane. Buses back out, beeping.
- Whoever is stuck out there is brought back with what they ride: after 7 to 9 seconds beyond the turn or on the way home, after 18 seconds of pushing anywhere else. R does it at any time.
- In the air: wind from 150 m before the line, seen as white ribbons and heard, with one line of text. It turns the nose. On the lake: a current past the buoys.
- Maps: what lies outside is faded, the line is dashed orange and white. A pin outside falls on the nearest spot inside and the card says why. The search says when a name lies outside.

## Decisions

- Works can be passed on foot everywhere (a gap of 1.45 m on one side) and by no car.
- A street is open only if a lane of the traffic leads through it. Traffic treats works as closed: `net.shut` for roadways, `net.dead` for single lanes that lead only into closed ones. Outside, cars that have nowhere to go turn the corner and are gone 30 m behind it.
- The train ending stays as it was: last stop announced, then "End of the ride. The next train back is along in a minute or two."
- The raised sheet of water of downtown begins 130 m outside the line, so nobody floats on two lakes.

## Tests

On the last state, with the common branch merged:

- `npx tsc --noEmit` clean, data test 7 of 7, all 33 headless suites passed (5 min 18 s).
- `border`: 141 ways out, 115 signs without a repeat, nobody drives into the works, on foot one gets past all 85 streets and 30 alleys and no car past any.
- `over-land`: 90 random spots on land by foot, bike, cab and bus; 2 of them led out past the fences, nobody was left outside. R works from 151 places outside. `over-gates`: out through all 10 open streets and home again, a bus with a wall behind it is fetched. `over-wet`: 60 trips past the buoys by boat, jet ski, hovercraft and swimming, 48 flights, all came back.
- 90 seconds beside each open street: 2 to 15 cars over the line, nobody hops sideways.
- `street` with 60 places and four other seeds, compared with the common branch: no difference.
- Browser: walk 7, walls 2, ui 25, phone 47, skyline 8, stream 4, street 20 and trains-ride 10 checks, all passed.
- Cost at ten places: 10 to 20 draw calls of 83 to 120, 23,000 to 74,000 triangles of 0.8 to 1.2 million (out on the lake 13 calls of 21). A whole step of the game takes 0.4 to 1.3 ms.
- Looked at: all closed streets, gates and alleys by day, more than 20 places at night, 26 in snow.

Checks that were changed, and why:

- `soak`, `walls` and `walk` expected a wall on the line. They now allow the way out and check that nobody gets past 100.5 m, 91 m on foot.
- `border` is rewritten (15 checks), `over-land`, `over-gates` and `over-wet` are new, with `rim.mjs` shared.
- `street-player`: the check of plates over holes skips a place where something stands on the plate (2 of 360, a barrier on Milwaukee), at most 3 in 100.
- `stream` is unchanged; harbor walls come and go with the player for it.

## Wrong or approximate (for `LOG.md`)

- The crew stands still apart from small movements and waving. Flaggers do not hold traffic. Tape stops nobody.
- Traffic uses only the lanes the street data has. Six of the ten open streets have it in one direction only (both on North, Lincoln, State and Halsted).
- AI cars fade in and out 50 to 125 m outside the open streets. With "beyond" merged this should be looked at again.
- One lane stays empty on a few blocks of Irving Park, one of Western and one of Michigan, because it leads only into closed streets.
- Widths are right to about a metre, from the overview map. "Jones St" and three more names that lead nowhere behind the line are left out.
- The ribbons of wind are faint by day against a bright sky.
- Jokes on signs are not facts. The tunnel at Belmont is as deep as anywhere.
- `animals` failed in January in one of three runs before ("squirrel in the road", "pigeon in a wall"), on the common branch as well. `street` with 60 instead of 25 places shows one odd moment in about six runs, on both branches. Not touched.

## For others

- `game.border = { openings, stretches, crew }`; a closed street or alley carries `opening.plan`. `tests/sim/rim.mjs` has `rim(W)` (points along the line), `visit(s, opening)` and `trip(...)`.
- To give a street something of its own: an entry in `GATES` under `'<name> <w|n|s>'` and a line in `LOCAL` (`art.ts`). See "The edge of the map" in `docs/building.md`.
- plane: `Vehicle.edge = 1` tells the wind that a craft turns back by itself. Keep `W.fence` in `vehicles.ts` and `player.ts`.
- beyond: the rim of the lake sheet is set in `skyline.ts` and does not depend on the data. `quays()` there registers a site for each harbor wall within 110 m of the line. Houses that reach into the first 5 m behind the line could close the gap for walkers: run `border`.
- hud: mine in `map.ts` is `MapBase.draw` (faded outside, dashed line), the `note` of a dropped pin, `outside()` for the search, and no street names outside.
- `World.lamp(x, z, r, level)` adds lamplight to the ground at start.
- The chain-link pattern (`k == 27` in `glsl.ts`) is shared with Wrigley, the zoo and the hamlin nets. It fades into an even veil instead of flickering.
