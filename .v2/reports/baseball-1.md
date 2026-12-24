# baseball, part 1: the shared parts are usable

Branch `claude/v2-baseball`, folder `src/landmarks/baseball/`. No rule of any game is in there, nothing knows Wrigley Field. "ballhawk" can start.
The numbers of `model.ts`, `moves.ts` and `odds.sim.mjs` in the brief are taken over; use these files, not those.

## `flight.ts` (moved from `wrigley/game/`)

`Ball` has `make?: 'hard' | 'big' | 'rubber'` (baseball if left out), `launch(x, y, z, aim, v, up, side, spin, tilt, make)`, `step(ball, surroundings)` with `STEP` = 1/240 s, `carry`, `deflect`, `radius(ball)`, `STUFF[make]`.
New: `lob(ball, x, y, z, t)` throws it so that it is there after `t` seconds; `halved(wind, aim)` halves a headwind, the only help a batter gets.
`Surroundings` has two new fields for places without stands: `level` (height of the field) and `open: true` (wind down to the grass). `Park` in `wrigley/game/park.ts` works as before.

## `swing.ts` (numbers only)

- `contact(late, dx, dy, r, speed, rnd, make, side)` → `{ v mph, up°, side°, spin, flush }` or null. `dx`, `dy` are ball minus bat **after** the assist. `off(hit, x, y, z, aim, make)` makes the ball.
- `verdict(...)` → `{ when: 'A hair early', where: 'under it' }`, `say(v)` one line. `SWING` 0.11 s, `MEET` 0.75 m, `MARK`, `ASSIST`, `SPEED` 105.
- `PITCH[kind]`, `pitch(kind, rnd, w, from)`, `lobbed(top, y, r, from)`, `along(p, t, out)` → f, y, r; `breaks(p)` → which way it breaks, for the notch of the ring.
- Strikeout: take `Hitter`, `THROW`, `hang` from the brief into a file of your own.

## `moves.ts` (bodies)

```ts
const S = new Sketch();                                   // src/anim/modes.ts, one per figure
play(S, 'overhand', t, { left: false }); A.snap(S.p);      // the player's Avatar
person.pose = () => { play(S, 'catchHigh', t); return S.p; }; // somebody of People
const b = play(S, 'swing', t, { meet: { x, y, z }, left }); // b.knob, b.way: put the bat there (frame of the figure)
```

- t = 0 is contact, release, catch. `span(name)` gives begin and end. Names: swing watch overhand underhand catchHigh catchBig dive scoop. More will come (stretch, leap, stumble), old ones stay.
- Facing: whoever throws or catches faces +x. A batter faces the plate, the pitcher at -z.
- `meet` bends the swing so that the best place of the barrel is exactly there at t = 0 (tried from 0.50 to 1.12 m high and 0.28 m to both sides: 0.0 cm off).
- `overhand` lets go 1.2 m ahead, 1.6 m up, the hand at 18 m/s; the figure ends `AHEAD.overhand` = 1.16 m ahead. `dive`: move the figure `DIVE` metres along while it plays.
- `blend(a, b, k, lift)` goes from one sketch to another, `mirror(pose)` swaps sides. You can pass keys of your own instead of a name: `play(S, KEYS, t)`. A key may leave out any column; it then counts only for the others.
- No joint turns more than 48° in a sixtieth of a second in any of them; wrists roll and no longer flip. For that `solve.ts` got one rule: with a `bar`, `tips` says which way the fingers lie around it.

## `catch.ts` (get under a ball)

- `follow(ball, surroundings, ground, seconds)` → `Way`: `down` (first touch), `hands[]` (each time it falls past 1.7 m: on the fly first, then after each hop), `end`, `where(way, t, out)`. 0.2 ms for a home run in the open (measured in Node); `Park` costs more once the ball is out among the houses.
- `meet(way, runner, at?)`: first moment at which somebody who runs can have it; for the two regulars.
- `new Grab(spot)`: the player's try. Every frame `update(t, dt, x, z, speed, press, ago)` → null, or once `{ ok, how: 'stand' | 'stretch' | 'leap' | 'dive', far, dx, dz }`; `ring(t)` → `{ r, a, now }` for the ring on the ground. Rules in `GRAB` (1.1 m, 1.2 m more in the last 0.35 s, 0.8 s shut), your own as second argument.

## `cues.ts`, `radio.ts`

- `bat()`, `ball(make)` (radius 1: scale it), `glove()` (left hand, frame of the hand: `person.holds = [null, glove()]` or `A.hand(1).add(...)`), `dye(ball, gold)` makes white balls orange in snow.
- `new Trail(points)`: `add`, `draw(cameraPosition, wide, least, strength, stays)`; `stays` 0.4 keeps the whole arc.
- `new Signs(['shade', 'spot', 'ring', …])`: all signs of a game in one draw call; `put(i, x, y, z, size, alpha, rgb, a, b, thick)`. `GOLD` is the colour of the moment.
- `new Words(g)`: `at(slot, text, x, y, z, seconds)` in the world, `on(slot, text, u, v, seconds)` on the screen; `update(dt)` every frame.
- `new Radio(g)`: `update(dt, level, heat)` every frame is the murmur, `say('homer')`, `say('far', { ft })`, `line('A lefty up. Visitors.')`. Never two in 8 s; both return whether it was said. `audio.tone` takes a band as its last argument now.

## Not there yet

`field.ts` (the diamonds in the parks), the result card `src/ui/card.ts` (I build it with practice and derby; until then `g.hud.say`), the class `playing` on `body` that hides sign, minimap, XP, clock and hints. Both come with part 2.
Nobody has heard the radio.
