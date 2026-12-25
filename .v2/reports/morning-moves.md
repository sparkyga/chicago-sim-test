# Movement, looked at with fresh eyes

Branch `claude/v2-morning-moves`. Sheet: `morning-moves.jpg`, from the game itself, the same moments before and after: standing, getting off a bike that heads west, a landing.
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

## Decided

- Walking down stairs one tread at a time stays as it was: the player and the people at stations take stairs at 0.7 to 1.1 m/s, so nobody takes two at a time any more.
- Tripping slows the player only through `Player.unsteady`; keys answer as before.
- People beyond 18 m: `src/anim/sway.ts` has what their recordings lack. The one line that uses it belongs into `render/people.ts` and is with `gestures`.

## Numbers

Cost of a figure against d314fe30, middle of three runs taken in turns: standing +5 %, walking, jogging, sprinting and stop and go within 1 %.

New check in `riding`: on and off three vehicles on four headings and five climbs, nobody turns more than 20 to 25° in a picture. The old code fails it (173°). No check was changed or weakened.

## Suites

Green: `steps` 119, `figure` 16, `moves` 8, `made` 32, `bodies` 17, `landings` 6, `company` 9, `people` 5, `walk` 9, `seats` 5, `benches` 14, `rides` 11, `riders` 14, `passersby` 17, `strokes` 11, `street-player` 6, `swing` 20, `guests` 8, `echo` 30, `volley` 27, `crossing` 5, `over-land` 3, `over-wet` 3. Browser: `figures` 6, `gestures` 26, `ride` 21, `walk` 7, `phone` 59.
- `riding`: 18 of 18 with all vehicles, alone on the machine and after the last merge. Beside other work its time per frame goes over the limit.
- `passersby` failed once, "they stop for 3 different things", and the old code failed the same way in one run of one. `riders` failed once in three runs, "nobody jumps", one person on a train; the old code passed its one run. I did not find out why.

## Weak

- Down the stairs at a jog (3.6 m/s, twelve treads a second) knees still bend to 125°: the feet are under the body now, but it is faster than people run down stairs.
- Getting on and off boats, jet skis, the swan and the hovercraft has arms and thighs that move by 40 to 80° in a picture. It lasts half a second and is half hidden by the hull.
- After a sprint both knees still bend alike for a quarter of a second.

## For LOG.md

- Figures: whoever stands carries the weight on one leg and no longer leans past it, stops and landings give in the knees, the first step is lifted, a sprint turns in the shoulders. Nobody whirls round any more when they get off a vehicle or climb a wall from the side.
