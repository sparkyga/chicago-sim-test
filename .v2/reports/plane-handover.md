# Plane: handover

Out of date. What is built now is in `plane.md` beside this file.

State: the flight model flies in a headless bench; nothing of it can be seen or called up in the game yet. Branch `wt/plane`, commit 4ebd1e5, brief `plane.md`. Not merged with anything since 91ce124.

## Built
- `src/game/flight.ts` (410 lines): class `Flight`, one per seaplane. Position, heading, pitch, roll stay in `Vehicle`; `Vehicle.update` hands over to it (`vehicles.ts:162`). Constants `V` (speeds), `FEEL` (response).
- `vehicles.ts`: kind `plane`, entry at 4,800 XP between hovercraft and helicopter (:64), `Drive.look` (how far the mouse turned the view this frame) and `Drive.trick` (key held). `progress.ts:11`: a 15th key (`\`) or the garage page would break, because keys go by place in the list.
- `models.ts:328` `plane()` is only a few boxes. `sound: 'prop'` exists as a type, not as a sound. No `public/thumbs/plane.png` yet.
- `.v2/tools/plane/`: `run.mjs` runs a scratch script; `fly.mjs` prints a flight (basic, land, tricks, stall, edge) in a second without the map; `schemes.mjs` compares ways of steering; `tune.mjs` tries `FEEL` values; `towers.txt` lists everything over 55 m near the lake.

## Decided
- **Flight model**: steered by where it should go (turn, climb, or a direction), bank and nose follow. Height is kept when nothing is pressed. Speeds in m/s: sag below 25, throttle back 29, cruise 46, W 56, Shift 68. Hardest turn 1.35 rad/s, limited by 58 m/s² sideways, so 43 m/s is best for corners. Pulling costs up to 8.5 m/s². Under 6 m over water drag falls by up to 13 %: low is fast.
- **Steering**: mouse: it flies where one looks. Keys, thumb and stick: turn and climb, it levels itself. Per device, not a choice in the menu; only a switch "mouse steers the seaplane" is worth having. W/S throttle, A/D turn, Space/C up/down as in the helicopter, Shift fast, Q trick, H smoke.
  Thumb or left stick up and down: throttle on the water, climb in the air (flip with `invertY`). Controller: RT fast, LT slow (`input.trigger(7)`, `(6)`), A trick; `input.ts:8` maps triggers and A/B to the same codes, so ask for the levels. Phone and controller look around freely with the right side.
- **Tricks on one key**: tap rolls to the side of the turn, hold stays on edge, with up a loop, with down on its back; a second press at the top of a loop rolls out the other way.
- **Water**: W alone lifts off at about 25 m/s and climbs to 15 m by itself. C or S near the water throttles back, flares and lands. With W or Shift held it skims at about 1.3 m instead. Steep into the water: splash, hop, flies on. On land it slides on small wheels in the floats, so it can always leave again.
- **Camera** (not built): looks along the path, so the middle of the screen is where it goes; behind by about 11° in the hardest turn, a quarter of the bank, at most 17°; heading stays put in rolls and loops; wider with speed. In the cockpit it follows the plane fully.
- **Place** (not checked on the map): jetty on the shore just north of North Avenue Beach, roughly x 1750 to 2000, z -400 to 450.
- Look: a red biplane, two open cockpits, white floats, sunburst on top of the wings and stripes below, so one sees which way is up.

## Measured (simulated people on a flat lake, 14 gates of 11 m radius, 60 courses each)
| steering | beginner: gates hit, median miss | practiced |
| --- | --- | --- |
| look (mouse) | 100 %, 0.9 m | 100 %, 0.4 m |
| assisted, keys | 94 %, 7.3 m | 100 %, 4.1 m |
| assisted, thumb | 100 %, 2.5 m | 100 %, 2.7 m |
| mouse as a stick | 100 %, 3.3 m, but about 120 corrections a minute | 100 %, 2.3 m |
| classic roll and pull | 6 %, 34 m | 10 %, 21 m |

The classic row is a rough model that nobody tuned; the order is meaningful, the size of the gap is not. With the first response values keys gave a beginner 68 %. A set that did a little better for keys and a little worse for thumbs, not adopted: `soft .25, climb .5, dive .55, press 2.8, out 12, release 12`.
Takeoff with W: 4.0 s, 57 m. Landing from 14 m with C held: down after about 6 s, stopped 4 s later. Loop from 46 m/s: 4 s, 45 m high, 27 m/s at the top. Throttle back and climbing it ends up hanging level at 24 m/s: the stall is too faint to notice, give it more.

## Never run
Walls, roofs, ground, docks, bridges, stall from a loop, the way back at 200 tower headings, frame rates (it steps at most 1/119 s, so 30 and 144 frames should agree; unproven). In the real map it flew once, at (2400, 1400) on the open lake: takeoff, a turn, a climb. In the bench keys take 6 s per gate against 3.5 s with the mouse; I did not find out why.

## Next, in this order
1. `garage.ts`: `flying` (:50), `air` (:58), water spawn as for boats (:75, `findWater` :121), `exit` (:176), `drive` (:253): build `Drive`, `look` from the change of `P.yaw`/`P.pitch` since last frame, then set both from the camera. `game.ts`: `travel` :460, `view` :519, `status` :569. Also `main.ts:99`, `menu.ts:99`.
2. Suite `tests/sim/plane.sim.mjs`: takeoff, climb, turn rates, stall, landing, 200 headings at towers without getting inside, getting off on the water and at the jetty, frame rates.
3. Model with rudders, propeller disc, instruments, hands on the stick (`flight.stick`, `riderPose`), smoke, wing-tip streaks, spray, sounds; `flight.news` holds what just happened.
4. Camera, phone buttons, streaming at 70 m/s: chunks of 256 m, so a new row every 3.6 s; load ahead of the flight (`world.ts:190`). Landmark sites build in one frame: measure hitches over the city.
5. Jetty, hut, sock, a local with a first lesson; show days in August; landing game; stunt game with a crowd.
6. Five or more air courses once the race system is there: pylons, tower slalom, shoreline, river, night, perhaps a tour of the landmarks. Medal times by bots, ghosts.

## Traps
- `VEHICLES` must stay sorted by XP (`progress.ts:24`).
- `flight.ts` must not import values from `vehicles.ts` (circle at start-up); the ceiling is passed in.
- Pitch is the angle of the path and runs past 90° in a loop; roll runs past 180°. `nose` and `slip` are extra angles for the picture; `Vehicle.pose` does not use them yet.
- `border-1.md` (branch `wt/border`) widens the lake to about 1,700 m off North Avenue. Merge it before placing courses. `Flight.border` turns back at `World.play` by itself; the border builder plans a wind there too: keep one of them.
- Water is flat for the eye, waves are only shading.
