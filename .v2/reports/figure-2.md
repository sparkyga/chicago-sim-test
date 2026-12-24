# figure, part 2: how to pose the player and a Person now

State (`wt/figure` at `b17b0ab`): the new body draws the player and everybody else, and both walk, run, jump and stop with the engine of "moves" (`src/anim/mover.ts`). All old poses run on it unchanged; all gestures and all of People's modes are new.
What is tested and what is open: `reports/figure-handover.md`.

## The player (`src/game/avatar.ts`, `src/anim/solve.ts`)

`Avatar` has its old interface: `update`, `adjust`, `snap`, `hold`, `wear`, `carrying`, `hand(i)`, `part(name)`, `root`. A `Pose` with only the old fields already looks natural: legs nearly straight, back bent along the spine, collar bones, relaxed hands.
Everything new is optional; the comments in `solve.ts` explain each field. What helps most:

- `bar: [dir, dir]`: the hand grips something that runs this way **from the little finger to the thumb**; it closes the fist, turns the wrist and half of the forearm. With a bar, `hands` is the middle of the grip itself, not the wrist.
- `palm`, `tips`: where the palm faces and the fingers point (one is enough), `grip` 0 flat, 0.25 relaxed, 1 fist, `point` 1 for a pointing finger.
- `seat: true`: the hips stay exactly at `hip` (joint about 10 cm above the seat). Without it a standing figure straightens up by itself.
- `hips`, `spine`, `chest` as [turn left, forward, to the right] on top of `lean` and `twist`; `shrug`, `tilt`, `face`; `elbow`, `knee` swivel; `out`, `edge` for feet. A foot with its heel up (`toe` below 0) keeps its toes on the ground.

```ts
// Holding a club with both hands, address
A.update(dt, 'ride', 0, { pose: { hip: [-0.06, 0.88, 0], lean: 0.5, hands: [[0.36, 0.78, 0.02], [0.37, 0.85, -0.03]], bar: [shaft, shaft], feet: [[0, ANKLE, 0.2], [0, ANKLE, -0.2]], look: 0.3 } });
// A recorded clip, or a hand-made move with the same sample(t, body)
A.update(dt, 'ride', 0, { motion: { motion: clip('drink'), t, grip: 0.8 } });
```

When the kind of pose changes, the body fades over about 0.2 s and the feet stay on the ground. `snap` jumps, for whoever works out every frame. Hang things on `A.hand(0)`: -y is down the hand, +x the thumb side, the palm of the right hand is at (0, -0.064, -0.017).

## Somebody else (`src/render/people.ts`)

New optional fields of `Person` (and `pose`, `seat` of a `Local`): `pose` (a Pose or a function of the time, in place of the mode), `seat` (height for `sit`), `look` (a point in the world; head and neck follow), `holds: [right, left]` (objects that follow the hands).
`people.hand(p, i, out)` gives the palm in the world. Hand-made poses that move: `src/anim/modes.ts`, a `Sketch` is a pose that is filled again without new objects.

```ts
const S = new Sketch();
local.pose = (t) => { S.rest(); DOING.stand(S, t, 0.02, 0); S.hand(1, 0.13, 0.93, -0.25); S.p.grip[1] = 0.95; return S.p; };   // stands about and holds a leash
```

## Looking at it

`node tests/tools/strip.mjs $OUT/a.png --sides side,quarter --trail scene:bat` and so on: names in `tests/sim/scenes.mjs`; add your own moment there (a few lines: bring the player there with `take(s, 'Prompt', x, z)`, return the length). `clip:drink`, `mode:stand>wave>walk@1.4`,
`emote:wave`, `"pose:(t) => ({ ...stand(), lean: 0.2 * t })"`, `--focus wristR --zoom 5` for a close look at a hand. Before and after strips of every pose of V1 are in `run/figure/before` and `run/figure/after`.

## Part 3 of this note: running figures (since commit "Passers-by keep their way of walking until they stop")

- `A.update(dt, 'stand', …)` is everything with ground under the feet. The figure takes its speed from how `A.root` moves, so **put `root` in its place first** and never move it afterwards in the same frame. `'air'` with `vy` is a jump or a fall; pass `P.grounded`, not a guess from `vy`.
- New in `Extra`: `exact` (a pose worked out for every frame that goes with a bat, a club, a ball: no easing), `look` and `face` (where the eyes go), `style` (a way to walk from `anim/gait.ts`), `on` (a floor that moves, such as a train), `high` (metres down, for the jetpack).
- `A.carrying` may name one hand only and say how it holds: `{ hands: [[0.33, 1.1, 0.2], null], bar: [[0, 1, 0], null] }`. The other one swings.
- `A.adjust(p => …)` after `update` moves hands, trunk and hips on top of the walk; only what you change counts, it fades in and out by itself. `A.snap(p, dt)`: with `dt` hands that let go do so within a moment.
- `A.joint('neck')`, `A.hand(i)`, `A.onstep = (foot, force, x, z)`.
- First person: the player's own body without its head is drawn on foot and on vehicles. An act that leaves the camera alone (a seat, a ladder, a wheel) gets it too, by itself: the eyes go to where the head of the posed figure is. An act that draws arms of its own says `arms: true`. An act that puts the camera at the eyes ends its `view` with `return g.under(dt, cam.position)`: that moves the posed figure so that its neck is 13 cm behind and 18 cm below the camera, and leaves out the head. Its third argument is for somebody who takes steps.
- People: `bones: { body, grip }` for players of a game that run an engine of their own (a `Mover`, your `Keyed`), `move: { motion, t }`, `motion` (plays by itself), `style`, `on`. Moving is up to you, the steps follow from it.
- Strips: `--near 1.2` draws what is around the figure too (club, bench, wheel), `--sides camera` is what the player sees, `path:leap` leads the figure along a way (names in tests/sim/walker.mjs).
- A gesture in `src/game/emotes.ts` with `walks: true` goes on with the upper body when the player starts to walk; the others end with the first step.
- `People.onstep` is called for every step of somebody close by; the game makes it heard.
