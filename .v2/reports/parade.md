# parade: "After you", the band that follows whoever goes first

Branch `claude/v2-parade`. Quest `parade` (250 XP), secret `perpetual` (50 XP), the drum major's hat.

![The corner](parade-corner.jpg)
![Under the Drive after dark](parade-lights.jpg)
![Three o'clock](parade-concert.jpg)
![Six moments of the walk](parade-walk.jpg)

## What there is

Eighteen musicians wait at the light at Fullerton and Stockton. At green all left feet come up, and nobody goes. Stand in front of them for two seconds, look away, walk: a roll, and they come along, three files in one's footsteps, playing. At a red light they stop and look left, right and left. Whoever stands still has a band that marks time, and after ten seconds somebody practices scales. They wade after a swimmer, wait at the foot of a wall and find a way round it, and wait at the next light when somebody rides off. A mail carrier, a dog and two geese join at the back. After dark everybody carries a paper lantern. At the lake Pearl has waited in her lawn chair; they play the piece once, 40 s, and go home in all directions, and the tuba is heard longest. Afterwards the hat brings them to any red light; clapping sends them away with a bow.

## Where it is

| File | What |
|---|---|
| `src/landmarks/parade.ts` | the quest: corner, walk, lights, ring, lake, hat |
| `parade/band.ts` | the eighteen: places on the path, hands, eyes, lanterns |
| `parade/trail.ts` | a recorded way, how much room there is beside it, ways round an obstacle |
| `parade/march.ts`, `score.ts`, `sound.ts` | one time for feet, hands and notes; the piece; the instruments' sound |
| `parade/brass.ts`, `holds.ts`, `parts.ts` | instruments, how they are held and played, all of them in one draw call |
| `parade/joiners.ts`, `pearl.ts`, `extras.ts`, `words.ts` | who joins, Pearl and her chair, hat and plate, the lines |

## New for others (also in `docs/building.md`)

- `Beat` in `src/anim/mover.ts`: feet land on a beat they are given, and `mark` marks time. For the player `g.beat`, for a `Person` `beat`. Without a beat nothing in the engine changes.
- `player.keeps = [walk, run]` holds the player to a speed. `rig.back` moves the view farther back.
- `street.guests`: lists of people of your own that cars stop for and passers-by walk around.
- `Person.unseen` (goes on, is not drawn) and `Person.silent` (no footsteps). A way of walking `parade` in `gait.ts`.
- `tests/sim/scenes.mjs` has `FREE`: scenes in which the player stays free. `meet.mjs` breaks those off too, and checks that nobody is left in front of a band.

## Decisions that differ from the brief

- They stand on the west side of Stockton (1153.6, -611.8), at the curb, looking east. At (1178, -620) they would already have crossed the street that lies in their way.
- 130 beats a minute at a walk instead of 104, 168 in a hurry instead of 176, and 1.75 m/s instead of 2. At 2 m/s and 104 a step would be 1.15 m long. At 1.9 m/s nearly every step still had a leg at its end, and the shin jerked.
- The piece is a whole march: two strains (the first is the draft), a trio, a break, the trio again with piccolo and a second tune below it. 90 bars, so that five minutes do not repeat eight bars twenty times.
- In third person the view goes back over the hats while one leads; the usual camera would stand in the middle of the band.
- The lantern stick is in the belt, because both hands are busy.
- The plate WAITED HERE is on a short post of its own at the curb.
- Instead of three gulls the audience is Pearl, the player, the mail carrier, the dog and the geese.
- The plume of the hat is fixed to it and nods only as the head does.

## Tested

- `parade`, 66 checks in fourteen parts, run in groups, all pass on the last code, and the five scenes in `meet-shows`. `PARADE=lake,hat` runs only some parts.
- Walking straight, 96.7 % of heels are within 40 ms of the beat; from Fullerton to the lake 98.1 %; back through the middle of the band and round tight corners 89.7 %; at a run round corners 91.4 %.
- The whole way takes 326 s in the suite, with the route the finder gives. Hat: ten lights of ten. Ramp: up to The 606.
- The full headless set ran once, before the last changes to steering and pace: 2,128 of 2,147 checks. It found two faults of mine, a musician who grazed a post and the jerk in the shin. Both are repaired, and `parade`, `steps` (96 of 96) and my scenes were repeated afterwards; the other suites were not.
- **Fail on the common branch (17e170c4) without my work, too:** `benches`, `bugs`, `free`, `green`, `hawk`, `music`, `pages`, `plane`, `stations`, `visit`, and the browser suite `gestures` (`m.e.pose is not a function`). `guests` and one more check of `stations` failed once by chance and passed when repeated.
- Browser: `walk` 7 of 7, `figures` 6 of 6, `phone` 49 of 49.
- They stop for a car that stands in their way, twelve seconds at most, or both would wait for ever. The suite found one on the crossing at Cannon Drive.
- Traffic, measured once and not in the suite: four crossings of Stockton, no moving car touched anybody.
- Sound, recorded in a browser for 33 s: at most 22 sounds at once (limits 40, on phones 24), peak 0.33 (it is 2.6 dB louder since), the sharpest edges are the crashes of the cymbals. Snare strokes are 6 ms off the beat on average, 46 ms at worst, on a machine that draws in software.
- Cost: 0.4 ms a frame in the median, 2.9 ms in the slowest hundredth, in that browser. Instruments, hats and lanterns 19,500 triangles in one draw call; together 56,000 by day and 50,000 by night in the usual view, up to 62,000 at night if all eighteen are within 8 m; five draw calls without shadows.
- Looked at: the walk and marking time from the side, every instrument from three sides, corner by day and in snow, lanterns under the Drive, the concert at sunset, phone upright and sideways.

## Weak spots

- Nobody has listened to it. Loudness, timing, clicks and the balance of the voices are measured; whether the march is good to hear is for a person to say.
- In very tight turns somebody takes an extra step and is off the beat for a moment.
- The first steps after a start can be up to 0.15 s off, more when they start at a run.
- Where there is no room for three files they walk behind each other at 40 cm.
- Lanterns glow but light nobody up.
- Where Fullerton ends at the theater a car sometimes stops in front of the player and waits for the player to step aside. One can always walk round it. The walker of the suite did not, about once in sixty times, and now does.
- The frozen trumpet in the snow and the tuba's echo under the bridge are in the code and were not checked on their own.
- Not tried: sitting down in a train while leading. The snow picture is only of the walk.
- The film strip shows the walk at the pace before the last change.
