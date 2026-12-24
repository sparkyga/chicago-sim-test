# Builder "gap": The gap

**Owner's wish, in our words:** more fun things to do, spread across the map.

The bell on the Cortland Street bridge opens the bridge again, a duck swims through, and then one may jump it in a cab. One question: how long do you dare to wait? Start after `.v2/briefs/w3-kit.md` and `landmarks-west` (which rebuilt the bridge); `race` should be merged.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `w3-gap/gap.mts` beside this file (the model behind all numbers; run it with `node --experimental-strip-types`), `cortland` and `BELL` in `src/landmarks/exteriors/west.ts`, `acts.ts` (`ext:bell`), `src/game/vehicles.ts`, `src/game/garage.ts`, `src/ui/card.ts`, the river course in `src/game/race.ts` and `race/`.

**True.** Built in 1902, the first of its kind in the world. It no longer opens, and since September 2025 it is closed to cars for repairs. So there is no traffic, on our map either.

## Where, when, how found

Bridge (-1185, 337), bell (-1172, 320), on the edge of Bucktown and Lincoln Park. Any hour, weather, season. 40 seconds a try.
The bell can be rung in V1 already (5 XP). From now on, two seconds later, a lamp goes on in the bridge house and a window opens. Stosh, bridge tender: "Who rang. That bell means open." / "It has meant open since 1902."
Bells, red lamps (the signal posts are there), gates that shut, a groan from below, and the street in front of you breaks in the middle and stands up, both halves. When it is all the way up, a single duck swims through. It comes down again. Stosh: "Forty years I have waited for that. Ring any time."
After that a cab, orange with a checkered stripe, stands on the west side behind a painted line at (-1275, 365). "It was towed in 1987. Nobody came."
Quest pin at the bell. The quest is done with the first landing; the game has its own entry.

## How it plays

1. "Get in." You sit in the cab, 70 m from the bridge. On the truss a painted dial with a needle: feet of air. **Space: the bell, and the bridge begins to rise,** 1.8° a second, easing in over two seconds.
2. You wait. After 10 seconds it says 6 ft, after 18 seconds 22, after 26 seconds 47. The street ahead gets steeper all the time, and all of it goes on while you drive.
3. **Space again, and the cab goes,** foot down, by itself. No going back. You only keep it between the trusses. The tires sing on the steel grating, higher and higher.
4. The edge. The sound stops, there is only wind. Time slows down to a half, the camera swings out over the river. Forward and back tip the nose: match the slope on the other side.
5. Within 12° it is a landing. Up to 30° there are sparks, and a hubcap goes on without you. Anything else is the river. Stosh, with a boat hook: "That was 41 feet of river and 38 feet of cab."
6. Space, and the cab is back on its line, dripping, within a second.

A second more of waiting is four or five feet. Too late, and the cab does not get up the leaf: it stops, thinks, and rolls back down into the gate, backwards, with the horn stuck.

**Record.** Feet of air under the wheels, id `gap`, only landings count. Medals 30, 50 and 65 ft. The model says the cab can do 73, after a wait of 26 seconds. The result card: wait in seconds, slope, how clean, what Stosh says.
The best jump is painted on the truss in white, with a small line at the height of the leaf's tip.
**One's own vehicle** (after the first medal; it may stand on the line instead of the cab): Stosh only says what he saw: bike 17 ft, moped 33, city bus 41 ("That was a bus."), goat 42 ("That was a goat."), hot dog car 83 ("I am going inside."). They do not count for medals and stand on the truss below the line in smaller letters.

**Controls.** Space, light steering (A, D), W and S in the air. Controller: A, stick. Phones: one big button and the stick; it works with the button alone too, since the nose drops by itself so that a jump at 60 % of the best lands with sparks. E gets out while standing on the line.

## Rules of the bridge

It moves only when nobody stands on it (you, walkers, vehicles, people of other games): else "Get off the bridge first." Gates stop everybody else; walkers wait and look. `g.claims.take('cortland', 'gap')` from the bell until it is down.
No opening while a race is on whose course passes under it (`g.races.on`), and no race may start on that course while it is open; the notice says who comes first.
Leaving, teleport, menu restart: the leaves come down in three seconds, empty and safe. Never at rest in between.

## Rewards and journal

`{ id: 'gap', name: 'The gap', xp: 150, x: -1174, z: 321, look: [-1172, 320], what: 'There is a bell on the Cortland Street bridge. It means open.', steps: ['The bridge opens again. There is a cab at the line on the west side.'] }`. For 50 ft a cab driver's cap. For the bus a quest of its own, secret: `{ id: 'gapbus', name: 'That was a bus', secret: true, xp: 50, hint: 'Stosh has seen a cab do it.' }`.
News: ad "CAB, orange, free to whoever can stop it." head "CAB CROSSES RIVER. BRIDGE NOT INVOLVED."

## To build

- The deck as two halves on hinges at the banks (drop the mapped one with `clearing(…, { decks: true })`, floors as moving quads), with everything `cortland` draws on them: trusses, racks, portal, fence, lamps. The racks roll along their wheels, as the real one did. The two leaves are not equally long in the new drawing (racks end at 18.5 m in the east and 24.5 m in the west): measure, put both lengths into the model, and set the numbers of this brief again if they move by more than 10 %.
- Under the deck: counterweights that sink into the pits, two motors, the sound of 1902: motor, gears, groan, bell at 1.5 Hz.
- The drive as a path of its own with its own small physics (fixed steps of 1/120 s, gravity 14, see the model), not the physics of the vehicles. Suspension, dust, sparks, hubcap, splash, the cab floating nose down with its light on.
- Stosh in the window and on the bank: leans out, looks at his watch, writes, boat hook. The duck.
- With snow on it the leaves shed it in slabs as they rise; the road is slick: 10 m more of run-up, and the dial knows.

## Prove it

- Headless: the whole range of waits in steps of 0.1 s with and without steering and nose: heights, landings and medals as in the model, monotonous up to the best wait; 30, 60 and 144 frames give the same feet; every vehicle; ringing with somebody on the deck; race on, race start while open; E, teleport, menu at every moment; nobody left on a leaf or in a pit; old save.
- `exteriors`, `rides`, `ride`, `walk`, `terrain` still pass; walking and driving over the closed bridge is exactly as smooth as before.
- Pictures: open bridge from the river, from the deck of the cab, from the side at the top of the flight, landing, river; night, snow; phone both ways. A strip of the whole flight.
- At most 40,000 triangles with the bridge, 12 draw calls.

Order: hinged deck with rules, the drive and the flight with plain boxes until one wants one more try, Stosh and duck, sound, cab and water, sign, own vehicles. First to go: own vehicles.
