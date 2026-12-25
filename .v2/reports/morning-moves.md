# Movement, looked at with fresh eyes

Branch `claude/v2-morning-moves`. Sheet: `morning-moves.jpg`, from the game itself, the same moments before and after: standing, getting off a bike that heads west, hopping along with Space held.
Filmed first, without reading code: starts, stops, turns, sprint, jumps, stairs up and down, stick of a phone up, down and round, bike, scooter, moped, boat, jetpack, swimming, bench, climbs.

## What gave it away, by how often one sees it

| | What was wrong | Before | Now |
|---|---|---|---|
| 1 | Whoever stands leans over like a post about to fall: the hips swing past the foot, both legs straight and parallel. The actor stood with the feet 34 cm apart, here it is 24, and the swing of the hips had stayed | hips up to 18 cm to the side | 7 cm at most, over the foot that carries; its hip is up, the other knee soft, the shoulders level out |
| 2 | Getting off a vehicle, the body turns round from one picture to the next | 21 to 65°, heading west 126 to 173° | 5 to 12°, on every heading |
| 3 | After a stop both knees come up alike and slowly, like something that melts | | a spring: up, a little too far, settled; the weight goes to one leg |
| 4 | Landing on straight legs, which then fold in one picture | 1,600°/s in one picture after a fall of 7 m | 840; knees are at 25 to 30° when the feet touch |
| 5 | Climbing a wall or a railing that one comes to at an angle, the body jumps round to face it | up to 90° in a picture | up to 13° |
| 6 | Jogging down stairs the heels fly up to the seat | ankle 89 cm up | 74 cm, under the body |
| 7 | A sprint seen from behind is a board | shoulders against hips 5°, uneven | 10°, one even swing |
| 8 | The first step out of standing drags the foot over the ground | | lifted, heel first |
| 9 | A thumb that lets the stick come back slowly leaves somebody jogging on the spot, one leg in the air | | jog, walk, stand |
| 10 | Hands from behind the back go through the hip when one sets off | 5 cm deep | round it (2 cm at a sprint) |

Also: in a jump on the spot the arm goes up in 0.2 s instead of 0.06; setting off backwards the body leans 21° instead of 27; tripping costs a quarter of the speed for a moment; whoever steps off an edge brings the back foot over it (15 cm through it at most, 28 before); wrists and ankles no longer flip over while one gets on or off.

## Second look: keys pressed at random

Strips of chosen moments do not find what nobody thinks of. So random keys, 70 seconds each on open ground beside walls and water, old and new code with the same keys, and every joint that moves much more in one picture than in those before and after. On three such runs:

| | Before | Now |
|---|---|---|
| Worst jump of a joint in one picture | 136, 119, 118° | 50, 73, 84° |
| Jumps over 40° | 64 | 11 |
| Jumps over 14° | 1,189 | 511 |

(Turns of the hips on a wall are left out of the first two rows: they are counted in the frame of the figure, which turns with it.) What was found and mended:

- **Space held**: the player is off again in the picture in which they land, and the engine never heard of the landing. The body jumped back to the start of the jump (118°) and then stood in the air like a statue for 0.4 s, at every hop.
- **Every jump** had a jerk and a halt near its top: the second half of the movement began as soon as the way up was slow enough.
- **A leap off the other foot** landed on the wrong one: left and right were swapped twice, and the leg behind reached back for the ground, straight as a stick.
- **Landing higher or lower than one took off**, while changing between walking and running, threw a foot up by the difference in height for one picture.
- **Keys let go in the middle of a leap**: the leg behind was on the ground at once. It steps down now.
- **Swimming**: between breaststroke and crawl an arm flipped over (up to 142°), and who turned round did so like a propeller, 36° in a picture. Now 5° (0.6 s for half a turn).

- **Another way to stand** (arms folded, hands on hips, and back): the hands jumped by up to 56 cm in one picture, 60 times in half an hour of twelve people standing about. The new way was blended in one picture too early. Found by `gestures`; at most 8 cm now, and their suite `pastime` is green.

New in `steps`: `hops` and `skips`, Space held on the spot and on the way. The old code fails both.

## Decided

- Walking down stairs one tread at a time stays as it was: the player and the people at stations take stairs at 0.7 to 1.1 m/s, so nobody takes two at a time any more.
- Tripping slows the player only through `Player.unsteady`; keys answer as before.
- People beyond 18 m: `src/anim/sway.ts` has what their recordings lack. The one line that uses it belongs into `render/people.ts` and is with `gestures`.

## Numbers

Cost of a figure against d314fe30, middle of three runs taken in turns: standing +5 %, walking and jogging +1 %, sprinting and stop and go +2 %.

New check in `riding`: on and off three vehicles on four headings and five climbs, nobody turns more than 20 to 25° in a picture. The old code fails it (173°). No check was changed or weakened.

## Suites

On the last state, green: `steps` 121 (two new), `figure` 16, `moves` 8, `made` 32, `bodies` 17, `landings` 6, `company` 9, `people` 5, `walk` 9, `seats` 5, `benches` 14, `rides` 11, `riders` 14, `riding` 18 (one new), `strokes` 11, `street-player` 6, `swing` 20, `guests` 8, `echo` 30, `volley` 27, `crossing` 5, `over-land` 3, `over-wet` 3. Browser: `figures` 6, `gestures` 26, `ride` 21, `walk` 7, `phone` 59. All but `steps`, `figure`, `riding`, `over-land` and the browser ran before the very last change (arms in a jump, 9° farther out).

Red once and green when repeated, all with places or people drawn by lot, none of them in code of this branch:
- `free`: "nobody climbs in with the animals", the polar bears from 1374.4, -434.0 on foot. Green when repeated, once here and once with the old code. **Somebody who owns the zoo's fences should look at that place**: the suite tries others each time.
- `over-land`: a bus at -330, -3837 stayed out at 50 m, beside other heavy work.
- `passersby`: "they stop for 3 different things" (the old code does that, too) and "nobody runs into anybody ... wait + walks".
- `riders`: "nobody jumps". It is the place of one person on a train that jumps by 3.3 m, not a pose.

## Weak

- Down the stairs at a jog (3.6 m/s, twelve treads a second) knees still bend to 125°: the feet are under the body now, but it is faster than people run down stairs.
- Getting on and off boats, jet skis, the swan and the hovercraft has arms and thighs that move by 40 to 80° in a picture. It lasts half a second and is half hidden by the hull.
- One kind of vault ends with a leg that swings wide and moves up to 80° in a picture; a foot beside a ledge can hang in the air for a few pictures and then jump under the body. Both are rare.
- After a sprint both knees still bend alike for a quarter of a second.

## For LOG.md

- Figures: whoever stands carries the weight on one leg and no longer leans past it, stops and landings give in the knees, the first step is lifted, a sprint turns in the shoulders. Nobody whirls round any more when they get off a vehicle or climb a wall from the side, and with Space held one hops instead of standing in the air.
