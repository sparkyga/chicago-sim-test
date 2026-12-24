# Builder "switches": snow, season, lamps and time that a show can turn

Several shows of `w3-*.md` reach into the same few places that decide snow, leaves, lamps and time. You make these switches once, so that nobody breaks the others' work. Everything ordinary must look exactly as before while no switch is on.
Start when `green`, `houses` and `street` are in the common branch; `light` may be at work at the same time: tell it which lines are yours. New shader code goes into `src/render/patch.ts`; `glsl.ts` and `materials.ts` get calls, not code. Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`,
`src/render/{glsl,materials,atmosphere,stage}.ts`, the snow, turf and trees of "green" (`drift.ts`, `turf.ts`, `grove.ts`, `species.ts`), `src/core/{clock,live}.ts`, `Game.frame` and `Game.outside`.

## 1. A spell: another hour, weather or season for a while

```ts
g.spell.cast({ id: 'july', hour: 20.17, weather: 'clear', season: 'summer' }, { seconds?: 120, fade?: 4 });
g.spell.end('july', 4);            // fade back
g.truth                            // the conditions without any spell
```
Laid over the result of `conditions()` in `outside()`. Fades: sun and sky move to the new hour in `fade` seconds the short way round (a time lapse, not a cut), snow, wet, cloud and leaves blend. While it fades it runs every frame, otherwise once a second as now.
Everything sees the spell (birds, crickets, lamps, soundtrack); saves, the clock on the screen, shop hours and church bells use `g.truth`. A teleport, `N` or a change in the settings ends it. The latest one wins.
Users: one car length of July, the flag, 1909.

## 2. A patch of another season

```ts
g.patch.set({ x, z, r: 0.8, to: 'summer' });   // may be called every frame: it may grow and move
g.patch.clear(4);                              // closes from its edge to its middle
```
Inside the circle it is July 1 or January 20, whatever lies outside: snow off (or on) roofs, cars, streets, lawns, trees and the thick snow of `drift.ts`; grass, leaves by species, flowers, dry asphalt; no falling snow or rain inside. One at a time, 0.5 m to 120 m, the edge wavy by 0.6 m, the first metre inside dark and wet.
One uniform (x, z, radius, which) in `LIB`; all who read `uSnow`, `uWet`, `uLeaf`, tints and the calendar of the trees ask one function, `seasonAt(w)`. Bare and leafy trees near the edge: both are there, each pixel decides. Cost when nothing is set: one comparison.
`g.patch.at(x, z)` gives 0 to 1 for code (animals, sounds, steps).

## 3. Everything stands still

`g.hold(true | false)`: from the next frame on `U.uTime`, sites, `g.each`, particles, water, trains, traffic, people, animals, the spell and the sky get 0 seconds; the player, vehicles the player rides, camera, prompts, the running act and the interface go on. Loops of `audio` are silent within 0.15 s and come back in 0.5.
Falling snow and rain follow from `uTime` and stay where they are in the world: they must hang still while one walks through them, also at the edge of the box they are drawn in. A thing that must go on says so: `g.each.push(always((dt) => …))`, a site with `always: true`.
Find whoever reads the real clock (`Date.now`, `performance.now`, `setTimeout`) and moves something by it; list them in your report. Races, small games and a train ride refuse (`g.hold` gives false).

## 4. Lamps

- **Colour:** `g.lamps.paint(tex, k)`: a texture of 832 by 832 points (8 m each, over the grid of `uAux`; 0 as always, 1 white, 2 light blue, 3 red) gives street lamps, their heads and their light on the ground another colour, `k` 0 to 1. `g.lamps.from(points, reach)` limits it to what lies within `reach` metres of one of up to five points, so that it can run outward. For water of colour 2 the surface itself glows a little. **The fourth channel of `uAux` is taken** (depth of the lake).
  Only lamplight changes. In a trial everything below turned red, walls, snow and trees (`w3-flag/trial.jpg`, picture 4): a red lamp must light a red pool like a lamp, dark in between. No flat term.
- **Windows:** `g.lamps.wake(x, z, speed)`: a ring runs outward at `speed` m/s, and behind it every window is lit, near and far houses alike; `g.lamps.sleep(seconds)`: they go out one by one, each by its own dice, back to what the hour says.
- **Out:** `g.lamps.dark(x, z, r, k)`: lamps and windows within `r` dimmed by `k`. For whoever wants stars.

## 5. In print

Ten lines in `docs/building.md` under "Doing things", with the names above.

## Seen and measured

Each switch has a small key in the debug view (`F3`), so that others can try it. Take pictures with `tests/tools/shot.cjs`:

- the patch at Newport Avenue (-1041, -2708), r 3, 20 and 60, in snow at noon and at night, from the chair, from a roof and from the air; a winter patch in July in the park; one that moves with a walker through Old Town
- the spell from noon in January to ten past eight in July as a strip of eight pictures; no flash, no black sky, shadows do not jump
- hold in a snowfall, in rain, at a crossing with traffic, under a flock of pigeons, on the beach with waves: two pictures five seconds apart are the same but for the player
- the ring from the firehouse on Waveland (-541, -3238) at 90 m/s: from the street and from 150 m up; red, blue and white lamps from the ground, from 100 m and from 300 m

## Prove it

- `tests/sim/switches.sim.mjs`: cast, end, teleport, settings, menu and restart in the middle leave nothing behind; hold for 60 s, then every module goes on (no `dt` of 60, no error, trains where they should be); refusals; two spells at once.
- `live`, `terrain`, `exteriors`, `stream`, `phone`, `gpu`, `animals`, `street`, `trains` as before. Pictures of twelve places without any switch are the same pixel for pixel before and after your change.
- Cost: shader instructions before and after; no extra pass; phones (`world.lite`) may draw the edge of the patch straight and without the dark rim.

Order: patch, spell, hold, lamps colour, windows, out. Leave out "out" first.
