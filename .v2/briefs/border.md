# Builder "border": the edge as a place, not a wall

The edge of the map is needed, but in V1 it is ugly; a middle ground has to be found. Today the player runs into an invisible wall on an empty street, in the air and on the lake. Another builder ("beyond") makes the real city continue to the horizon. You decide what
happens at the line and what stands there. `World.play`, `inPlay`, `clampToPlay` (`src/world/world.ts`) and the users of them in `src/player/player.ts`, `src/game/vehicles.ts`, `src/game/garage.ts`, `src/ui/map.ts`, `src/main.ts` are the place to start; `PLAY` in `pipeline/common.py` is the outline.

What I have in mind, improve on it:

- **On the ground** the edge is explained by the most Chicago thing there is: construction. Every street, alley and sidewalk that leaves the map is closed a few metres before the line by a believable work zone: striped barricades with amber flashers, orange cones and drums, plates over a trench, a parked roller or
  excavator here and there, a trailer, a small crew that leans on its shovels, "Road closed" and detour signs with dry jokes (estimated completion dates that recede, "Your patience is appreciated. Again."). It should look like the city stops there because somebody dug it up, and each of the big gates (Western, Irving Park, Oak Street,
  Clark, Halsted, the expressway, the lakefront trail, the river, the L tracks) gets something of its own. Between the streets the houses, fences, hedges and walls that are there anyway close the line; fill the holes with construction fence or hoarding with painted plywood. Variation is important: maybe ten designs, chosen by street width and kind, not one copied 200 times.
  Moving traffic must have a reason too: cars turn before the work zone or come out from behind it through a flagger's gap; check how `street/traffic.ts` lets them appear and vanish.
- **Going through anyway**: one can climb or fly over a barricade. Behind it one may walk or ride perhaps 60 to 100 m more on real street, while a short dry notice says where the map ends, and then the figure or vehicle is turned around gently, never stopped dead by nothing.
- **In the air**: no wall. A steady push and a turn of the nose back toward the city that starts 150 m before the line and gets stronger, readable as wind, with a hint once.
- **On the lake**: a line of buoys with a rope or lights far enough out, a lazy current behind them that brings the boat back, a sign on a buoy. Room to race: check that there is enough water inside (the race builder wants long courses off the shore from Irving Park to Oak Street). If the lake side of `PLAY` should move out by a few hundred metres to give room, do it: water costs nothing.
- **On the maps**: outside dimmed, the line readable but quiet. Pins, teleports and searches outside the line explain themselves in plain words.
- Trains keep running through, the player who rides past the end of the line gets a neat ending (there is one; look at it and make it nicer if needed).

No soft locks: whoever gets behind the line on foot, by falling, swimming, riding or teleporting can always come back. Test with a headless suite that pushes a walker, swimmer, bike, cab, boat and jetpack over the line at 300 random spots all around, and with pictures of 20 spots by day and night.
The construction zones are placed by code from the street data (`public/data/streets.bin`, `atlas`), so they stay right when the map data is rebuilt. Budgets: each zone one or two draw calls, only built near the player (`Sites`).
