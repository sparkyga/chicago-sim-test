# The two o'clock rush

Branch `claude/v2-rush`. The common branch is merged in up to `676f1309`. Type check clean, tree clean.
Nobody has played it and nobody has heard it. The skills of the players are assumed numbers, the sounds are measured.

![Night](w3-rush-night.jpg) ![Phone](w3-rush-phone.jpg) ![Toppings](w3-rush-toppings.jpg) ![Window](w3-rush-window.jpg)

## What there is

- **Found:** from 22 to 4 h six people wait at the order window of The Wieners Circle and nobody is behind it. A paper hat lies on the shelf at the right end. At other hours the hat lies there once `hotdog` is done. Pin in the list of games, quest `rush`, ad in the paper.
- **Move:** a hot dog hops from tub to tub, one tub a beat. Press when it lands at a tub that was ordered. Seven tubs, seven noises, seven notes: "everything" is a tune, "no onion" is the tune with a hole.
- **Harder:** 92 beats a minute, 1.75 more with every dog. 24 orders written by hand. From dog 13 the cards turn over when the dog moves. From dog 10 somebody may say "and ketchup": hands off. From dog 16 it may be a child, who gets it.
- **End:** three dogs sent back; ketchup counts double. Card with Ro's line, Space for the next shift.
- **Left behind:** record and medals (12, 24, 40), 150 XP for the quest, the paper hat for 24, the best shift on the pole sign, a headline. For 40, one with everything.

## Where it is

- `src/landmarks/wieners/rush.ts`: the act. `rush/shift.ts` and `rush/orders.ts`: rules only, no picture and no sound.
- `rush/scene.ts` works the picture out from the bars and the time. `kitchen`, `fare`, `arms`, `crowd`, `art`, `light`, `model`: what is seen. `rush/band.ts`: what is heard. `rush/leaves.ts`: what stays.
- `src/landmarks/wieners.ts`: opening hours, hat, site `wieners:night`.
- Suites: `tests/sim/rush.sim.mjs` (37 checks), players in `tests/sim/rushbot.mjs`, `tests/browser/rush.cjs` (11).

## Decisions

- Cards behind the tubs instead of a slip. They turn to the next order half a beat behind the dog, together with the knocks. So calls overlap from the second dog on, not from dog 7; they are softer for the first six.
- Ro stands outside on a milk crate and calls from the line. Inside she would have covered the counter.
- The dog hops instead of sliding. The landing is the beat, and one sees it.
- On an upright phone the tubs run past a dog that stays in the middle. Seven tubs side by side were too small.
- The judge gets stricter faster than the brief says: 235 ms at dog 1, 190 at 12, 113 at 24, 63 at 40. With 38 % of a beat, at most 160 ms, whoever keeps time would never have stopped.
- After the first eight presses the judge goes on following slowly, up to 80 ms.
- Half a bar of rest after 10, 20 and 30 dogs. After a menu the dog comes again with another order, or a menu would be a way to read the card.
- Whoever waits for a dog that will not come leaves the line. Leaving in the middle counts what was served.
- Dogs are 1.3 times life size.

## Tested

Simulated players, medians of 120 shifts:

| Player | Dogs |
|---|---|
| no scatter (stops at 60) | 60 |
| 40 ms scatter | 37 |
| 90 ms scatter | 15 |
| presses by chance; hammers | 0 (2 at most); 1 |
| first time, casual, regular, good, expert (they also forget) | 13, 18, 25, 36, 53 |
| 70 ms late; 60 ms early | 37; 37 |
| follows earphones that are 0.2 s late | 13 |

- 30, 60 and 144 pictures a second give the same shifts.
- On every beat the dog lies in front of its tub, at most 0.4 points off. Real key events, always 60 ms late: 0.22 of the window off at first, 0.00 once the judge knows the machine.
- Cost: 47,168 triangles and 45 draw calls with the whole line there, 0.16 to 0.3 ms a picture. The scene is built in 14 steps. The longest took 15.6 to 27.4 ms the first time and 10 to 15 later; the guide says 25.
- Sound: toppings -34 dB, groove -30 to -32, scratch -32, everything together -25 (the game's fanfare is -23), peak 0.56. Ro's knocks fall between the beats, where the groove is 30 dB quieter.
- Final state, headless: rush 37/37, kit 67/67, wardrobe 11/11, people 5/5, fronts 7/7, figure 14/14, lakeview 22/22, pins 5/5, meet-shows 5/5, data 15/15.
- Final state, browser: rush 11/11, wieners 18/18, sound 8/8, wardrobe 4/4, pad 15/15, phone 49/49, ui 25/25.
- Pictures: night and noon, snow, storm, fog, clear; desktop, phone upright and sideways; every topping landing in five pictures; random moments of two shifts.

Rereading my own code found five faults that no suite had seen. All are fixed and have a check: Ro was silent after a shift with ketchup; somebody from the last shift jumped into the line; pressing on skipped the card; a sound clock that never runs stopped the shift for ever; after ketchup the child stood at the window one dog too late.

## Red suites that are not from here

On the common branch alone (`676f1309`) the same suites are red: `pages` 11/13 (a section `messages`, and Finds), `visit` 11/12 (one walks through Maxine), `benches` 13/14, `hawk` 38/43, and in the browser `figures` 5/6 (a distant figure has 422 triangles since the soles in `d9d72c25`).

The full headless set ran once, on an earlier merge (`60d75461`): 87 of 94 suites green. I ran the seven red ones again on the final state: `meet`, `meetfishing`, `hall`, `halls` and `tinker` are green now, `benches` and `hawk` are not. Suites that others have added since then I have not run.

## Checks and shared files I changed

- `tests/sim/kit.sim.mjs`: the check on small ads no longer assumes that nobody else has written any.
- `tests/browser/sound.cjs`: leaves out the songs. They are files and cannot be played into memory; the suite crashed.
- `src/core/audio.ts`: a gain starts at 0. A gain node is 1 until its first event, and noise that starts on a whole sample clicked: 97 of 280 before, 0 after.
- `src/render/people.ts`: `people.bone(p, 'chest', m)` gives the frame of a bone, for something somebody wears. In `docs/building.md`.
- `src/anim/folk.ts`: the wool hat is 6 to 9 mm wider; eyebrows came through.
- `src/landmarks/baseball/button.ts`: a third argument lets a tap anywhere count. `src/landmarks/lawn/kit.ts` exports `TINT`.
- `src/landmarks/wieners/stand.ts`: the sliding pane is a group called `hatch`; buns lie where a second row of toppings was.

## Weak spots, for LOG.md

- Never played by a person. If it is too hard or too easy, the numbers are `reach`, `bpm` and `JOIN` in `shift.ts` and `BLIND` in `orders.ts`.
- Never heard. If Ro's knocks get lost, `knock` in `band.ts`.
- Rumble and vibration have never been felt. No real phone, so its speed is unknown.
- A hidden tab takes the same way as the menu; only the menu is tested.
- Resting hands stand with the elbows out, because the shoulders are below the picture.
- On an upright phone one sees one and a half tubs ahead. Before dog 13 the cards help less there than on a desktop.
- Six people share few poses. When they clap they all look alike.
- The first long calls take three lines on an upright phone and cover the faces at the back.
