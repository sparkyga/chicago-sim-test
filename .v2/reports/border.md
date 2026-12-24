# border: the edge of the map

The invisible wall and the red line are gone. The map ends at road works. One can pass them on foot, goes on for 60 to 90 m on the real street, and is led back.

## What stands there (`src/landmarks/border.ts`, `src/landmarks/border/`)

- **142 ways out of the map**, found from the map data by `line.ts`: 95 streets, 30 alleys, the rest expressways, tracks, river and trails. 80 streets are closed, 15 stay open to cars.
- **Closed streets** (`zones.ts`): 15 designs for side streets (trench, market, steel, paint, office trailer, block party, burst main, pothole, sewer, film set, gas, fallen tree, repaving, chalk, salt), 3 for wide ones, a rope line for Rush St. In front of them one of nine kinds of rows (`fronts.ts`): boards, a bowed row, jersey barriers, plastic barriers, a gate in a chain link fence, frames, police horses, stakes with tape, and a mix. Neighbours never share a design or a row, and no design comes back within 800 m.
- **Big gates** (`gates.ts`), one each: Irving Park (bus in a sinkhole), Clark at Montrose's end (a streetcar dug up), Western (tube men), Clarendon (duck), Marine Dr (marina on dry land), Belmont (tunnel drill), Ashland (the second excavator), Wells (wishing well), LaSalle (money pit), Milwaukee (being straightened), Fullerton (full), North Branch St (cone reserve).
- **Open streets**: a lane narrowed by drums, a flagger, a board of lights with its own words. Traffic runs through. Halsted has the hut of a bridge tender.
- **Alleys**: 7 designs (dibs, a barricade, couch, carts, hoop, removal van, garage sale), each of the 30 with words of its own.
- **Expressways, tracks, river, trails**: a gantry and an arrow truck, a slow-zone sign, a work barge and floats, a barricade with a detour.
- **Between the streets**: fences and hoardings with 12 murals, chosen by what they close off. 13 ways to say that a sidewalk is closed.
- **Lake** (`lake.ts`): a line of buoys, lit at night, and a current.
- **Life** (`life.ts`): the crew waves back when one waves. Roz, the flagger at Michigan and Oak, and Lou, the driver of the bus in the hole, talk. Works sounds by day, few of them.
- **Night** (`glow.ts`): lamps on the barricades with halos (one draw call), masts that light the pavement.

Every sign has its own words: 80 streets and 30 alleys, checked by a suite.

## Going past it (`src/game/edge.ts`)

- On land: past 55 m the way out gets slower, then the player turns round by the side with more room and is led back along the way they came. Steering takes over at once. Cars brake first and come home in the other lane. Long vehicles back up.
- Whoever gets stuck out there is brought back after a few seconds with what they ride. R does the same at any time.
- In the air: wind from 150 m before the line, seen as white ribbons and heard, with one line of text. It turns the nose. On the lake: a current past the buoys.
- Maps: what lies outside is faded, the line is dashed orange and white. A pin outside falls on the nearest spot inside and the card says why. The search says when a name lies outside.

## Decisions

- Works are passable on foot everywhere (a gap of 1.45 m on one side) and by no car. A closed look that can be passed is better than a wall.
- Open streets stay open so that traffic has somewhere to come from. AI cars still shrink away 95 to 125 m outside; this becomes invisible or unnecessary when "beyond" is merged.
- The train ending stays: last stop announced, then "End of the ride. The next train back is along in a minute or two."
- Harbor walls and lights at the mouth of the river are solid while somebody is near, and one can climb out on them.
- Downtown's raised sheet of water begins 130 m outside the line now, so nobody floats below or above it.

## Tests

RESULTS

Tests changed to the new behaviour, none weakened: `soak` and `walls` allow 100.5 m past the line where they allowed none; `walk` checks that nobody gets more than 91 m past; `border` is rewritten.

## Wrong or approximate (for `LOG.md`)

- The crew stands still apart from waving and small movements. No digging that gets anywhere, which is in character.
- Flaggers do not hold traffic. Tape does not stop anyone.
- AI cars fade in and out 95 to 125 m outside the open streets (see above).
- Racine Ave and the ends of Ravenswood Ave run into the railroad bank and are closed by it and a fence, without works.
- The survey takes streets from the 2 m overview: widths are right to about a metre, and four names that lead nowhere behind the line are left out ("Jones St" among them).
- Jokes on signs are jokes: the deep tunnel is not less deep at Belmont.
- The ribbons of wind are quiet by day against a bright sky.
- "animals" fails now and then in January ("squirrel in the road", "pigeon in a wall"), about one run in three, on the common branch as well. Not touched.

## For others

- A street that is closed carries `opening.plan`; `game.border = { openings, stretches, crew }` is there for tests and the console. `tests/sim/rim.mjs` has `rim(W)` (points along the line), `visit(s, opening)` and `trip(...)`.
- To give a street something of its own: an entry in `GATES` (`gates.ts`) under `'<name> <w|n|s>'`, and a line in `LOCAL` (`art.ts`). See "The edge of the map" in `docs/building.md`.
- `Vehicle.edge = 1` tells the wind that a craft turns back by itself (the seaplane does). Keep it, and keep `W.fence` in `vehicles.ts` and `player.ts`.
- `World.lamp(x, z, r, level)` adds lamplight to the ground at start.
- "beyond" can move the skyline data: the rim of the lake sheet is set in `skyline.ts` and does not depend on it.
- The chain-link pattern (`k == 27` in `glsl.ts`) is shared with Wrigley, the zoo and the hamlin nets. It fades into an even veil now instead of flickering.
