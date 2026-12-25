# acts: gestures, idles, people of the street

Pictures: `night-acts-street.jpg` (first two rows the same sidewalk before, left, and after, right, in sun and rain; then close up; then a bench) and `night-acts-moves.jpg`.

## The ten worst things, and what became of them

1. Passers-by did nothing but walk. Now about half of them have something: a coffee, a phone in the hand or at the ear, one hand or both in the pockets, music, arms folded in the cold. The free arm goes on swinging.
2. Two who walked together did not know each other. They take turns talking, look at each other and nod; children and some couples go hand in hand; some pairs stand and talk.
3. Nobody ever stopped except at a light. Now: a shop window, the phone, a picture, a shoelace, patting the pockets and turning back, a look up, a word with somebody they know.
4. Nobody minded the weather. Umbrellas go up in the rain one after the other and down again after it; without one people walk faster.
5. Everybody walked at the same 1.15 to 1.55 m/s, and the walk for old people was never seen, because nobody was slow enough for it. Style and pace now go by age, build, shoes, weather and hour (with the new ways to walk by gait). A few run.
6. Everybody on a bench sat the same way and slid onto it. They sit down, read, doze, look at the phone, and get up.
7. At a red light and at bus stops people stood like posts. They look both ways, at the watch, up the street, warm their hands. In the last seconds of the light they run.
8. Whoever stood long enough and "looked around" did so for ever: that recording is a loop and never ended, so no other idle came after it, for the player too. One line in `mover.ts`.
9. Five idles for everybody. Ten more, and four for the cold.
10. The same wave and shrug every time. Two more waves, a shrug with one shoulder. Seven conversations instead of three.

Also: people glance at the player, start when somebody races past, and some look up when a train goes over them.

## Numbers

- Street life costs 0.43 ms a frame now against 0.33 before the night (middle of twelve headless `street` runs each, other programs running beside both): 0.1 ms more, which is a third of its own share. Not measured on a phone.
- Number of people and draw calls: see the second round below.

## Tests of the first round

After merging gait (f36e6497) and the common branch (117cb652), all green: headless `figure` 16, `moves` 8, `made` 32, `company` 9, `passersby` 9, `street` 10 (8 random spots instead of 25), `street-player` 6, `steps` 112, `walk` 9, `riders` 14, `guests` 8, `dogs` 10, `benches` 14, `saves` 12; browser `gestures` 26. `passersby` checks hands that hold each other only if enough couples come by, so it has 9 or 10 checks. Not run: the full headless set, browser `street`, `phone` and `shaders`.

## For the docs

- `src/anim/onway.ts`: what hands do while the legs walk (`habit`, `ASIDES`, `STOPS`). `Motion.arms: [right, left]` takes only the arms, trunk and head go on walking.
- `src/render/held.ts`: a new thing for hands is one entry in `THINGS`; all of a crowd are one call.
- `src/anim/fidgets.ts`: idles, by weather too (`weather()`), registered with `fidget()` of `gait.ts`.
- `src/landmarks/street/doings.ts`: who does what, and when. `Walkers` still decides where they go.
- `strip.mjs way:cup way:text@1.1 aside:sneeze stop:lace stop:neck`. New suite `passersby` (25 s) for `split.md`.

For `LOG.md`: People in the street have something to do: they drink coffee, read and talk on the phone, put up umbrellas, hold children by the hand, stop at shop windows, tie their shoes, meet somebody they know and sit down on benches properly. They walk differently by age, shoes and weather. The player has ten more idles, two more waves and another shrug.

## Second round, after the conductor's remarks

- **Draw calls.** Browser `street`: 10 calls and 41,000 triangles (limits 12 and 60,000). The limit was passed by luck before: measured eight times each in two places, the version from before the night drew 9 to 16. Now all that hands hold is one call with a kind for each instance (`held.ts`); the simple bodies throw the shadow of the people close by, as the cars do it (`people.ts`); people, cyclists and buses stay out of the far half of the sun's shadows, which begins at 107 m with 70 cm to a point; cars and buses share one mesh for the shade under them (`cars.ts`). Counted together by day: cars 4, buses 2, cyclists 1 (or buses 1, cyclists 2), shade 1, people 3, held things 1: twelve at most.
- **Stepping aside.** To the window for a window, to the curb for the phone, a lace, a picture or a talk, at most 1.55 m from the middle. No room there, no stop. Pairs who stop for a small thing stay where they are.
- **Feet off the ground at 1003,-2304.** Not from anybody who stops. z = -2304 is the seam between two map tiles; beyond the tiles that are loaded the ground is a sketch up to 80 cm off, and whoever walked over the seam, 150 m from the player, hung there for one to three frames. They now change height at once out there. One more of the kind was found and mended: somebody at a bus stop stood at the height of a point beside them.
- **Cars that touch.** Not from the people. The same twelve seeds (11 to 22, all 25 spots) on both versions: 8 touches and 2 failing runs before the night, 9 touches and 2 failing runs now. Seeds 1 to 9 before the night had one touch, which is why it looked new. They are nearly always a long vehicle beside or opposite another one: lanes 4088/4090 at -70,-2218, 5613/5615 at 62,-2194, 4436/4438 at -2276,1096, 2625/2626 at -3125,-758. Mostly nobody is crossing there. It is a matter for `traffic.ts`, how long vehicles turn past others; I have not touched that.
- **`sidewalk`.** People who hold something wave with the other hand. The number of people is the old one, and up to 30% more only where the streets are fullest (`local` above 1000 in `life.ts`; Milwaukee Avenue has 974, Belmont and Clark 1058). Those who walked into each other were pairs and people boarding a bus, not those who stop: nobody walks into anybody now, by the rule that kept them off the player, and nobody takes a step that ends closer to somebody than 48 cm.
- **From the brief.** Groups of three (about a quarter of the pairs), the third in the gap behind; they stand in a round to talk. Two who come to a bench sit down side by side and talk. Idles for rain and for cold, for the player and everybody near.

### Tests

On the final code: tsc; headless `street` with all 25 spots, seeds 1, 2 and 3: two green, seed 2 red (vehicles touch, lanes 5623, 5625 and 5626 at Belmont and Clark); `passersby` 15 (one check only if enough couples come by); browser `sidewalk` three times: 14, 12, 14 of 14; browser `street` 20 of 20 (30010 triangles for 60 vehicles and people, 9 draw calls at most, shadows included).

The 12 of 14 was one fault for two checks: within a minute the suite found nobody who had only just come into the street (`since < 4`) and walks straight on, so it had no one to stand in the way of. There are fewer newcomers when people walk more slowly. It is the check that came up empty, not somebody who did wrong, but I have not seen it with the old version in five runs.

Also green, on the state a few small changes of `walkers.ts` earlier: headless `company` 9, `moves` 8, `figure` 16, `riders` 14, `dogs` 10, `street-player` 6, `walk` 9, `bodies` 14; browser `shaders` 3, `gestures` 26, `phone` 59, `trains` 7, `neighbors` 37.

**Two suites are not steady, before the night or now.** Compared on the same machine, the version from before the night (7ce5f5f3) against tonight's:

| | before the night | tonight |
|---|---|---|
| headless `street`, seeds 11 to 22 | 5 of 12 green | 9 of 12 green |
| of these red: vehicles touch | 2 | 2 |
| wheels off the ground (430,-3772; 1166,-2054) | 4 | 2 |
| feet off the ground | 2 | none |
| in a wall (-1176,-3098) | none | 1 |
| browser `sidewalk` | 3 of 5 green | see above |

In `sidewalk` the old version, too, had 13 people on Milwaukee Avenue (twice), 4 in the side street and people touching. How many are about goes by a mood from 0.65 to 1.35, so the limits of 11 and 3 are now and then passed by luck. I left the limits alone; the mood now ends at 1.25 and there are 7% fewer walkers than one would count, for the third ones in groups.

The wall is the supermarket on the footway at -1176.7,-3103: the way of the sidewalk runs 14 cm into it, and people of both versions follow it there (seed 2, sent there on purpose: 78 places before, 61 now).

Mended on the way, and older than tonight: people crossed on red where one crossing with a light leads straight into the next. `passersby` now also watches for people who run into each other, leave the sidewalk, stand for a minute or cross on red, and says who and where. Its shares come from short samples; seeds 4, 5, 9, 14 and 15 are green, seed 8 saw only three kinds of stops.

Seen once in nine runs of `sidewalk` and not found: somebody more than 1.7 m from the middle of the walk at 50,-2228. The last change limits how far people step aside there, which may be it.


## Third round, after the lead's remarks

Pictures: `night-acts-third.jpg` (a red light at Belmont and Clark, 14 people made up for summer and 14 for the cold, and what they carry).

**Red lights.** Everybody has a place of their own: twelve places in a loose group behind the curb, taken by whoever comes, with room for the one they are with. They face the street each a little differently, look left and right, at the light, or at nothing. Some step off the curb after a while, look, and come back when a car is near. When the light changes one is quicker than the other, and they cross beside each other instead of on one line. People at bus stops, at shop windows and at the curb keep their distance in the same way. Lines, as before a counter, there are none in the street, so there was nothing to mend. The second and third of a group now also keep out of others; nobody had checked that before.

**Vehicles that touch.** The cause: the rules compared the lines that cars follow. But the rear axle runs along the line, so the nose of a car swings up to a metre outside it in a turn, and that of a bus three. In three runs of double traffic at twelve known corners (24 minutes) there were eleven touches before, up to 2.3 m deep, and none after the first repair. At eight corners chosen because something was left there, the last three runs had two, 24 and 8 cm deep. In `traffic.ts`:
- junctions compare where the bodies are, from tail to nose (`spine`, `clash`);
- cars wait as far behind the line as whoever turns into their street needs (`setback`, up to 9 m where buses turn; it was only made for buses that go straight on);
- lanes of the same street that run into each other are seen up to 42 m ahead, the farther the faster one drives, and not only bicycle lanes; who is behind falls back with ordinary brakes;
- a bus does not try to fit in beside somebody, also not past a car that stands in the next lane while it comes round the corner.

Two cars that go around something left in the lane, and bicycles beside cars where their lane begins, can still touch now and then. While driving it costs nothing one could measure (middle 0.49 ms, 99 of 100 frames under 1.8 ms, as before). In the first second at a new place one frame is 10 to 30 ms longer, because every junction is worked out once.

Also in `traffic.ts`: cars on the Drive at 430,-3771 no longer fly over a dip in the ground.

Headless `street`, seeds 11 to 22 with all 25 spots: no run with vehicles that touch, against 2 of 12 before; 12 of 12 green, against 5 of 12 before the night and 9 of 12 after the second round. Seed 12 first had one car on a red light, because it waited farther back than the light was asked for; mended, and run again.

**Braking harder than anyone can** (suite `traffic`, "nor stop dead"). Red in 2 of 4 seeds before this round, and in about half while I was at it. The causes, one by one: a delivery pulls out beside a car that comes across the junction; somebody in another street counts as ahead because both lead into one lane; somebody counts who has not come to where the lane begins; a car loses its leave just short of the place where it waits. Each is mended, and one rule covers the rest: a car stops on the spot only when a body is really right before its bumper, else it brakes as hard as brakes are. After it 17 of 18 runs of `traffic` are green; the one red was a car on a red light, from a first version of the last of these.

And a queue at a stop sign can wait a little longer for a gap, since bodies need more room than lines.

**What repeats.** Counted at six streets and two parks: 20 groups of people in eight minutes. By how much it shows:

| | before | now |
|---|---|---|
| 1. everybody has the same body | height 0.94 to 1.06, one build | 0.90 to 1.08, slim to stout |
| 2. black shoes and short sleeves for all, all year | | seven kinds of shoes, long and short sleeves, shorts, skirts, dresses |
| 3. the same cloth | 12 tops, 6 trousers, 8 coats | 22, 12 and 12, and nobody comes into the street in the top of somebody within 60 m |
| 4. two heads of hair, colours like cards | | long, short, bun, beard; by skin, gray for one in seven, who also walk like it |
| 5. half walk alike with empty hands | 43% nothing, half the plain walk | 27% nothing, fewer than a third the plain walk; now and then flowers, a pizza, ice cream when it is warm, a book, a case on wheels, never two with the same |

Fewer people rather than more: the mood of a street now goes from 0.72 to 1.02 instead of 0.65 to 1.25. Not one draw call more. Build, sleeves and shoes are numbers in the shader that `folk()` hands out, so riders of the L and audiences have them too. Named people who are written down by hand look as before.

### Tests of the third round

All on one state, 2174a3ef, the common branch of 10:44 UTC merged: tsc; headless `street` with all 25 spots, eight seeds (11 to 17 and 21), all green, no vehicle touches; `passersby` twice, `traffic`; browser `street` twice 20 of 20 (11 draw calls at most, 37,000 triangles), `sidewalk` three times 14 of 14, `phone` 59, `shaders` 3.
Earlier in the round, before the last changes to `traffic.ts` and `walkers.ts`: headless `figure`, `company`, `riders`, `guests`, `people`, `dogs`, `street-player`; browser `gestures`, `figures`.

Also mended: somebody who found the way from a front door blocked was given the nearest sidewalk from wherever they stood, up to twelve metres off. That is very likely the one more than 1.7 m from the walk that was open after the second round.

`passersby` now also checks that nobody stands closer than half a metre to somebody at a red light, that the second and third of a group keep clear as well, and that hardly anybody wears the top of somebody within 40 m. Its limit for empty hands moved from 180 to 360 of 600 to 100 to 300, because fewer are meant to have them.

### Three suites that were red after the merge

- `flatcar`, 13 draw calls in January with 12 allowed. The thirteenth was the mesh of simple bodies, there only for the shadow of one angler. One or two people alone now throw their own shadow (`render/people.ts`): 12.
- `dogs`, shoes that slide. Half of it was the check: people behind the camera move only every third frame, and it measured them as well. It now measures the shoes of people in view only, so slides behind the camera are no longer looked at. Behind that was a real fault: a leash up to 26 cm too long when the dog is caught behind something. Its person now waits, three seconds at most, and is no longer pushed aside into the dog.
- `stations`, pedestrians who do not get past the fronts. They were slow or had stopped, not stuck. The check gave everybody 45 seconds; now it gives 52 m of their own walking and at most 200 seconds. Who is stuck still fails.

No limit was changed. What `dogs` and `stations` look at was, as said here. `passersby` looks longer at people who stop (60 seconds at each place instead of 45, and they stop sooner).

On b5d8d74e: headless `street` (seeds 11 and 14), `stations`, `dogs`, `passersby`, `figure`, `flatcar`, `traffic`, all green; browser `street` 20 of 20, `sidewalk` 14, `shaders` 3. `dogs` six times more before the merge, all green. `stations` once failed on its limit for building time (27.7 ms) while another suite ran beside it, and not when it ran alone.

## What is weak

- Doings are seen within 21 m of the player only; farther off people just walk (umbrellas are seen from everywhere).
- Clap, cheer, bow and the other gestures still have one version each.
- Dog walkers stop for nothing but a caught leash.
- Hands of people who hold each other are 2 to 5 cm apart in the middle.
