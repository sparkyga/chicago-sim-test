# People one meets on the street

Branch `claude/v2-after-people`. Sheet: `after-people.jpg`, the same people before and now.
Filmed in the browser: walkers, pairs, children, somebody with a dog, somebody at a bus stop, at 5 to 25 m, winter noon, dusk, night, snow and summer. Strips of two to four seconds each, not a minute each as the brief wanted; the minutes were counted without pictures by a new suite, `bystanders`.

## What gave them away, by how often one sees it

| | What was wrong | Now |
|---|---|---|
| 1 | Everybody in a coat had the puffed short sleeve of a T-shirt over a thin forearm | one sleeve, gathered at the wrist |
| 2 | One cut of coat for the whole city | five: quilted jacket, quilted coat, short jacket, coat, long coat |
| 3 | Bare hands and necks in winter, a pompom on every hat | gloves for about half, scarves for four in ten, hats with and without |
| 4 | Hands in the pockets lay on the hips, elbows out | the hand is not seen, elbows go back |
| 5 | They stopped dead and set off at full speed | they speed up and brake |
| 6 | They whirled round | at most half a turn a second |
| 7 | They flickered between walking and standing when somebody was in the way | they go at the pace of whoever is ahead, or brake in time |
| 8 | Pairs moved as if screwed together | they drift; one falls in behind when somebody comes toward them; a child that nobody holds runs ahead and waits |
| 9 | A child was a grown-up made smaller, some with a beard or gray hair | larger head, no beard, no gray hair, bright and quilted in winter |
| 10 | Snow flashed white on every leg that swung back | only on heads and shoulders |

Also: shorts faded into the leg in a blur and end in a line now (an old fault); a few jog in winter; a horn or a siren makes people look over, one after the other; heights differ a little more; hats of one color are avoided within 60 m.

## Counted

`bystanders`, everybody within 60 m, three places, 80 s each, seeds 4, 6 (winter) and 8 (summer), 134 minutes of people now, 148 before. A minute of one person:

| | Before | Now |
|---|---|---|
| Whirls round (over 240° a second) | 0.93 | 0.00 |
| Stops dead | 1.94 | 0.59 |
| Sets off like a shot | 2.19 | 0.30 |
| Flickers between walking and standing | 3.27 | 0.08 |
| Turns back for no reason | 0.21 | 0.04 |
| Walks one way and faces another, share of the time | 2.1 % | 1.4 % |

The last row has not improved much: 1.0 to 1.9 % by seed now, 1.6 to 2.5 % before. Most stops that are left are at doors.

## Numbers

- A figure near by has 2,298 triangles with everything it could wear (2,294 before, limit 2,300), far away 408 as before. No draw call more. The shader does a little more for each corner; not measured on a phone.
- The street without drawing, `passersby` seeds 4, 5 and 9: 0.71 ms a frame, 0.72 with the old code, beside other work.

## For others

- Something loud: `g.street.walkers?.doings.notice(x, y, z, far)`, in every frame while it lasts, and people within `far` metres look over. Horns and the sirens of `service` do it (`life.ts`).
- `src/render/people.ts` is not on the list of files of this job. The clothes are drawn there, so it was changed; so was `tests/sim/draw.mjs` (one line, the turn of a figure now also says which hands are in pockets).
- `WEAR` has six new entries: `short`, `long`, `puffy`, `gloves`, `scarf`, `snug` for coats and hats of other crowds. Whoever is made up with `cold: true` gets them by themselves, so crowds elsewhere in winter look different, too.

## Suites

Headless, on the last state, green: `bystanders` 6 (new, 40 s; seeds 4, 6, 8), `passersby` 17 (seed 9), `dogs` 11 (seeds 1, 5, 6, 7, 8), `figure` 16, `people` 5, `company` 9, `made` 32, `benches` 14, `seats` 5, `riders` 14, `guests` 8, `crossing` 5, `street-player` 6, `walk` 9, `service` 17. (`figure`, `people` and `benches` ran before the line that ties the siren to the heads.) Browser: `street` 20 on the last state; `sidewalk` 14, `figures` 6, `shaders` 3 before that line, `phone` 59 on the last state.

Red once or more on the way, by seed:
- `passersby`: seed 4 "they stop for 3 different things" (4 wanted), seed 5 "7 different things on the way" (8 wanted). The old code is red with seed 4, too, on another line, and green with 5 and 9. What is wanted there is a number of different things seen by chance.
- `dogs`: "dogs stop where dogs stop", 2 times where 3 are wanted, in 3 of the first 11 runs, and a leash 23 and 28 cm too long in two early ones; the person stops at once for it now. After that, side by side with the common branch (64a8f17e), seeds 1, 5, 6, 7, 8: green five times here, three times there.
- Stops of passers-by (window, phone, lace): `passersby` counted 5, 7 and 13 with seeds 4, 5 and 9 here, 17, 23 and 13 with the state this branch began from. Counted by themselves beside the common branch, with people who want to stop all the time, four seeds: 53 in 27 minutes of people here, 47 in 23 there, so no fewer. The state this branch began from was not counted that way.
- `street`, headless: "wheels are on the ground" once, green when repeated and with the old code.
- Browser `sidewalk`: red once, it found nobody to step around; green twice since.

## Weak

- Who dodges somebody still walks a little sideways.
- A jogger at a red light only stands there and looks at the watch.
- People at a station and in a train were looked at only for their clothes. Whoever plays or works was not looked at, nor what people do about a ball or a jetpack: that is as it was.
- A child's gray hair and beard are gone from the sidewalks only; children in other crowds are made up elsewhere.

## For LOG.md

- People on the street: in winter they wear quilted jackets, long coats, scarves and gloves, and hands go into pockets. They speed up, brake and turn like bodies with weight, fall in behind each other where it gets narrow, and look over when a horn sounds. Children have the size of a child's head and run ahead.
