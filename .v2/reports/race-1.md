# race, part 1: the race system, ready for other builders

Branch `claude/v2-race`. Type `Course` and class `Races` in `src/game/race.ts` (comments there are the full text). Checked by `tests/sim/races.sim.mjs` on water, in the air, on wheels and on foot, and by eye in the browser: jetty, card, flight over the start, lights, gates, result, phone both ways, helicopter course with pylons, ring and arch.

## Adding a course

```ts
import { stand } from '../game/race/stand';
g.races.add({
  id: 'pylons', name: 'Pylon laps', line: 'One sentence for the card.',
  kind: 'air',                       // 'water' | 'ground' | 'air' | 'foot'
  rides: ['plane'],                  // may enter; the first is lent to whoever is not on one of them, unlocked or not
  start: { x, z, yaw, y: 14, v: 40 },// grid. y metres above the surface and v the speed at green, both for the air. In the air the vehicle hangs still until green
  gates: [{ x, z, w: 26, y: [6, 26], mark: 'pylons' }, …],   // the last one is the finish, with several laps also the start line
  laps: 2, medals: [90, 70, 60, 55], // seconds: bronze, silver, gold, Skyline (hidden until gold)
  at: { x, z, look: [x, z] },        // on dry ground: map pin, "Go there", and where leaving ends in the air or with a lent vehicle
  // also: w, mark (defaults for gates), miss, sea, hour (Chicago hour it is always raced at), after (gold there opens it), scene(g, race), key, done(result)
});
stand(g, 'pylons', { x, z, a, jetty: 9.5 });   // board with sketch, best time and flag; with `jetty` also a gangway, a float and the vehicle tied up. Leave out `jetty` for only the board
```

Gate: `x, z, yaw?` (left out it halves the turn), `w?`, `y? [lo, hi]` metres above the ground or water under it, `mark?` (`pair`, `left`, `right`, `arch`, `pylons`, `ring`, `line`, `none`), `must?` (no penalty, one has to go back), `rule?(v) => text | null` for things like "Wings level": a text counts as a miss.
A ring is as wide as `w` and hangs in the middle of `y`. Pylons are as tall as `y[1]`, at most 30 m. Green stays on the left, red on the right.

## What a vehicle has to do

`Garage.board(id, x, z, yaw)` lends it. `Race` then uses these members of `Vehicle`. For everything but boats they are plain and set `vx, vz, speed`; **a vehicle with a model of its own (`Flight`) needs its branch in each of them**:
- `place(x, y, z, yaw)`: at rest there. The race sets `grounded = !start.y` right after it.
- `hold`: while true it must not move, whatever the keys say.
- `push(dv)`: a shove forward in m/s. At green it gets `start.v`.
- `kick(k)`: reward for a clean start (4 m/s times k by default).
- `slow(k)`: speed times k, after touching a buoy or a pylon.
- `sync()`: called with the green light; drop any rest of a fixed step.
- `auto: Drive | null`: when set, use it in place of the player's keys. After the finish it is `{ fwd: 0, side: 0.35, … }`: ease off in a gentle turn.
- `x, y, z, yaw, pitch, roll` are read for the ghost; pitch and roll are kept to 1/40 rad and at most ±π. `def.fast` prices a missed gate, `def.off` and `def.r` are what touches pylons (only below 26 m).
- Step the model at a fixed step, or times depend on the frame rate. The clock itself does not: a crossing is measured between frames.

## The rest of `g.races`

`open(id)` card, `visit(id)` go there and open it, `begin(id, fly?)` straight to the grid, `leave()`, `on` the running `Race` or null, `best(id)`, `medal(id)` 0..4, `runs(id)`, `locked(id)` text or null, `onFinish[]`, `gold[id]` a shipped fast run (`Run` from `race/ghost.ts`), `pins()`.
In a `Race`: `state` (`fly`, `lights`, `run`, `over`), `t`, `time`, `next`, `total`, `plan` (gates worked out), `v`, `spot`, `course`, `result`.
Records: `best['race:<id>']`, `counts['race:<id>:n']` runs, `counts['race:<id>:m']` best medal paid. Ghosts have their own key in localStorage.
`body.racing` is set during a race, `body.raced` with the result card. Prompts are off (`g.prompts.quiet`) and place names wait.
Penalty for a miss: 3 s (or `miss`) plus twice the metres it was missed by over top speed.

## Trying one out

`node .v2/tools/race/film.cjs out.png <course> "stand,card,fly,lights,3,gate:2,over"` takes pictures in the real game with a simple pilot (boats; for others `--pre` can add a course and `js:` run code). `--phone portrait|landscape`.
`node .v2/tools/race/go.mjs script.mjs` runs a script in the headless game; `.v2/tools/race/water.py` draws the map with a grid.

## New since part 1

Nothing above has changed. Added:

- `Gate`: `name` (shown with the split time), `tint` (one colour for both pylons).
- `Course`: `fly { x, y, z, look, s? }` (where the flight over the start begins, and how long it takes), `over { ramps, booms, swell }` for boats: `swell` is one field of waves, no longer a list.
- `Scene`: `view(cam, race)` may place the camera.
- `Races`: `pace(id)` seconds the pace boat takes, `other(course)` the same marks the other way round, `gold[id]` drives at the pace of the next medal.
- `Race`: `left` seconds until green, `pale` where the ghost is. `Marks`: `pass(line, ok)` for the flash, `lift(x, z)` for buoys on waves.
- `Vehicle.flat`: full throttle is full speed without Shift. The race sets it on water and on wheels.
- `Act.run`: the word on the phone button that goes faster, or an empty text for none.
- `race/ribbon.ts`: the light behind every ghost, on the water, on the ground and in the air. Nothing to do for it.
