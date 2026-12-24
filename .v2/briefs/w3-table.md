# Builder "table": Back in ten minutes

A lit room on top of a tower, nobody in it, and on the table the whole city, small. Your hand over it is a hand over the real one. Start after `.v2/briefs/w3-kit.md`; before the pictures, `houses` and `beyond` should be merged.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `robey` in `src/landmarks/exteriors/west.ts` and its crown (drawn with the steeples), `src/world/world.ts` (far tiles, `mat.far`), `MapBase` in `src/ui/map.ts` (the picture of the ground), `src/landmarks/trains/fleet.ts`, `src/render/rooms.ts`.

## Where, when, how found

The lantern of The Robey at North, Milwaukee and Damen, (-2343, 1039.4): roof y 51.1, ledge y 55.8, lamp room up to y 59.1, 5.7 m across. Any hour, weather and season; best at dusk. Five minutes the first time, then for good.
Quest pin at the door of the tower, where a prompt "Elevator" leads to the roof (dark for two seconds, a ding); from there an iron ladder to the ledge. Or by jetpack. At night the lantern is the highest light for a kilometer. New: about once a minute the shadow of a hand passes over the panes from inside, as big as a car, puts something down and goes. By day one pane stands open and a curtain blows out.

## What happens

1. A glass door, ajar. The lantern gets solid walls (now one walks through them). Brass plate: "Department of Small Things". A card on a string: "Back in ten minutes. Please touch nothing." Inside a desk lamp, a cardigan over a chair, a mug that still steams. Nobody. There never is.
2. In the middle a table, 2.6 by 3 m. On it the city from Western to the lake at 1:2,500, cut from small blocks. The trains on it are threads of light, exactly where the real ones are. At night its windows glow. If it snows outside, it snows on the table. A red pin marks where you parked.
3. E "Reach over the table". Your own hand, in the sleeve you wear, moves above the roofs, and the note reads what is under it: "Fullerton and Halsted". The room gets darker. Pigeons go up outside. Once, by itself, the camera lifts for three seconds and looks out: over the real city, two kilometers away, hangs a hand as wide as a block, in your sleeve. It moves when you move.
4. On a shelf six wooden things: a duck, a hot dog, a baseball, a chess queen, an umbrella, a left boot. Put one on the table: a small tock. One second of nothing. Then a boom from outside, the panes rattle, car alarms in three directions, dogs. On Fullerton Avenue stands a duck, 60 m tall.
5. It stays, in rain and snow and in the save, until you come back and move it. It sits on the highest roof beneath it, so no street is blocked. One can land on its head. Three things at a time.
6. The card is a new one on every visit, and it knows: "Who put a duck on Fullerton Avenue?" (the real street) / "The duck can stay. People give directions by it." / after the hot dog "No ketchup near the model." / after the boot "So that is where the left one went." / after the lamp "It was noon when I left." / with three out "I am going to need a bigger ten minutes."
7. For those who try it: hold your hand over the tiny Robey. The light goes out, and all the panes are full of fingertip.

**The lamp.** A green desk lamp on a rail around the table. E, then left and right: it walks round, and the sun outside goes with it. It sets the hour as the settings do; the notice says that N goes back to Chicago time.

**Controls** (all in `keys`): WASD or the stick moves the hand, Space "Take" and "Put down", V "Window" (one looks out while the hand still moves, which is the best part), E "Step back". Controller A, Y, X. Phones: stick and three buttons.

## Rules

- The hand is 9 cm wide on the table, 225 m outside. 0.35 m/s on the table; the big one follows 0.3 s late, 120 m above the roofs, and comes down when something is put down.
- Things are 24 mm on the table, 60 m outside. Places in `counts` (`table.duck.x` …), rounded to 4 m; not within 150 m of the tower. Farther than 300 m out on the lake only the duck stays (it floats); everything else is back on the shelf next time, wet.
- Solid from 20 m above the street up, landing on top allowed. Hidden while a race runs (`g.races.on`). Traffic, trains and people ignore them.

## Journal

`{ id: 'table', name: 'Back in ten minutes', xp: 400, x: -2331, z: 1052, look: [-2343, 1039], what: 'Somebody works late in the lantern on top of The Robey. Go up and see.', steps: ['The Department of Small Things. The city is on the table. Touch nothing.', 'Something large now stands in the city. Go and look at it.'] }`. Done when you stand within 200 m and see it from below.
News: ad "DEPT. OF SMALL THINGS will be back in ten minutes." head by thing and street: "DUCK, 200 FEET, APPEARS ON FULLERTON. RESIDENTS CALM."

## To build

- **The model.** No new data: the seven far tiles hold every house as a block; draw them at 1:2,500 in light wood (roofs a little darker) on a board with the picture from `MapBase`, water as inlaid resin. If the tiles change with `houses`, follow. At most 60,000 triangles on the table, 25,000 on phones, eight draw calls.
- **The hand**: one mesh, 1,500 triangles, resting, reaching, pinching; sleeve in the color of the top, skin from the look. The same mesh 2,500 times as large outside, with a dark ellipse as its shadow on the roofs and only a third of the haze.
- Six things of carved wood whose grain is right at 60 m too: rings as thick as a truck. A red lamp on top at night, as tall things have.
- Room with lit walls, lamp, cardigan, mug, shelf, card. Sound: tock; the boom 0.9 s later, low, with rattling glass, alarms, dogs, pigeons; a clock that is ten minutes slow.

## Traps

- The small and the large scene meet in one frame: near plane, shadow box, depth. Look for flicker in the panes.
- From the ground the hand must be a hand within a second, from Belmont as well as from the lake. Look from ten places.
- In first person the player's arm and the hand are one arm.

## Prove it

- Headless: 200 random placements; reload; a fourth thing; a race that starts while a thing stands on its course; the hand at every edge; teleport, E, menu, a vehicle on the ledge; no way to fall into the lantern; old save.
- Pictures: the room at dusk, the table from above, the hand outside from Damen, from The 606, from the lake, from a train; every thing on a roof by day, by night, in snow; phone both ways. Build under 25 ms (tiles in slices of 4 ms).
- `exteriors`, `skyline`, `rides`, `ui` still pass.

Order: room and model, hand both ways, one thing with boom and place, card, the other five, lamp, fingertip. Leave out from the end; the trains on the table are worth more than the lamp.
