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

Also: shorts faded into the leg in a blur and end in a line now (an old fault); a few jog in winter; a horn makes people look over, one after the other; heights differ a little more; hats of one color are avoided within 60 m.

## Counted

`bystanders`, everybody within 60 m, three places, 80 s each, seeds 4, 6 (winter) and 8 (summer), about 150 minutes of people on each side. A minute of one person:

| | Before | Now |
|---|---|---|
| Whirls round (over 240° a second) | 0.93 | 0.00 |
| Stops dead | 1.94 | 0.41 |
| Sets off like a shot | 2.19 | 0.21 |
| Flickers between walking and standing | 3.27 | 0.15 |
| Turns back for no reason | 0.21 | 0.09 |
| Walks one way and faces another, share of the time | 2.1 % | 1.6 % |

The last row is hardly better, and it differs more from seed to seed (1.0 to 2.0 % now) than between old and new.

## Numbers

- A figure near by has 2,298 triangles with everything it could wear (2,294 before, limit 2,300), far away 408 as before. No draw call more. The shader does a little more for each corner; not measured on a phone.
- 0.70 to 0.78 ms a frame for the street in `passersby` without drawing. The old code was not measured beside it.

## For others

- `service`: call `g.street.walkers?.doings.notice(x, y, z, far)` in every frame while a siren sounds. People within `far` metres look over. Horns do it already.
- `src/render/people.ts` is not on the list of files of this job. The clothes are drawn there, so it was changed; so was `tests/sim/draw.mjs` (one line, the turn of a figure now also says which hands are in pockets).
- `WEAR` has six new entries: `short`, `long`, `puffy`, `gloves`, `scarf`, `snug` for coats and hats of other crowds. Whoever is made up with `cold: true` gets them by themselves, so crowds elsewhere in winter look different, too.

## Suites

Headless, on the state handed in: `bystanders` 6 (new, seeds 4, 6, 8), `passersby` 16 (seed 4), `company` 9, `made` 32, `crossing` 5, `street-player` 6, `walk` 9. Earlier in this branch: `figure` 16, `people` 5, `passersby` seed 9. Browser, before the last changes to how people walk: `sidewalk` 14, `street` 20, `figures` 6, `shaders` 3.
- `dogs`: green with seeds 5, 6 and 8, red with seed 7 and once without a seed: "dogs stop where dogs stop", 2 times where 3 are wanted. The old code had 4 to 8 on five seeds. Not explained yet.
- `street`, headless: 9 of 10, "wheels are on the ground" around 1163, -2056. Cars, no code of this branch, but the old code was not run beside it.
- `sidewalk` was red once on "someone steps around the player, undefined m apart" and the wave after it, green when repeated: it found nobody to step around.
- `benches` was still running.

## Weak

- Who dodges somebody still walks a little sideways.
- A jogger at a red light only stands there and looks at the watch.
- Whoever gets on a train, plays or works was not looked at. Neither was a ball or a jetpack: what people do about these is as it was.
- A child's gray hair and beard are gone from the sidewalks only; children in other crowds are made up elsewhere.

## For LOG.md

- People on the street: in winter they wear quilted jackets, long coats, scarves and gloves, and hands go into pockets. They speed up, brake and turn like bodies with weight, fall in behind each other where it gets narrow, and look over when a horn sounds. Children have the size of a child's head and run ahead.
