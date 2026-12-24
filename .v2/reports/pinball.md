# pinball: Nobody told Sal

A barber on Division Street, across from the Polish Triangle, who is very closed after eight. Behind his curtain stands NORTH SIDE, 1953. Brief: `.v2/briefs/w3-pinball.md`. Pictures: `pinball-table.jpg`, `pinball-shop.jpg`, `pinball-raid.jpg`, `pinball-phone.jpg`.

## Where things are

| File | What |
|---|---|
| `src/landmarks/pinball/table.ts` | The table as one list in millimetres: walls, lanes, targets, track, lamps. Physics and picture read the same list |
| `ball.ts`, `rules.ts` | A steel ball in steps of 1/960 s, swept, with spin; three balls, points, bonus, shoves, tilt. No graphics |
| `cabinet.ts`, `art.ts` | The machine: cabinet, glass, drums, lamps, ball, the other side of the table with the checkers. `Machine.frame(aspect)` fits it into any picture |
| `play.ts`, `sounds.ts`, `play.css` | Somebody plays: buttons, camera, words, raid, card, sounds |
| `plan.ts`, `front.ts`, `room.ts`, `crew.ts` | House front, shop, back room, Sal, four men, Hubert |
| `src/landmarks/pinball.ts` | Door, hours, talk, quest, game, news, hair |

The mapped building w209847837 is left out and drawn by hand, with both rooms in it.

## How it goes

- **Finding it.** From 20 to 3 h the pole is lit and squeaks. Coming within 13 m of the door gives the hint in the journal. Knock: a slot, two eyes. "I saw the light" does not work, "A haircut, please" does. From the second visit he only opens.
- **By day** the shop is open, Sal cuts hair, the curtain stays shut. From 3 to 8 h nobody answers. Whoever is inside at 3 h may stay, and gets out at any hour.
- **Playing.** Flippers: A and D, arrows, both mouse buttons, shoulder buttons and triggers, or the two halves of a phone's screen. Space pulls the plunger and later shoves. Space after the card starts the next game.
- **The raid** comes with the third shove in five seconds: 9 s, from the third time on 4 s.
- **Rewards.** Secret quest `haircut` (200 XP) with the first game played to its end; from then on `pinball` is in the list of games. Medals at 20,000, 60,000 and 150,000, the dark one at 250,000. The hair "Flat top, 1953". The best score stands on the mirror. News: ad and headline.
- **The fifth visit, or gold:** "It has been legal since 1977."

## Decisions

- Sal does not offer to make it night by day. The brief asks for `later()`, but the rule in `kit` says that secrets never use it. He only says "Come back when it is dark."
- The second ball is in: through the green gate it comes by itself.
- The camera stands still. The 3 cm of following were left out.
- Nobody has a speech mark. Sal and Hubert are not in the list of people met.
- While somebody plays, the city behind the walls is not drawn (`world.root.visible`): 807,000 triangles became 107,000. It is switched on again however the game ends.

## Changes to shared files

- `Act.halves` (`game.ts`, `input.ts`, `touch.ts`): the halves of a phone's screen are two keys. In `docs/building.md`.
- `input.ts`: `Mouse0` and `Mouse2` can be held and know their moment. Before, only the press of the left button was seen. Ice fishing already asked for `held('Mouse0')`, which never came true; it does now.
- `glsl.ts` line 352: a name that a merge had left undeclared (reported earlier).

## Tests

On 17e170c4, the tip of the common branch, which already has this work in it:

- `pinball` 17 of 17 (speeds, aim, 1,945 thrown balls, 36 raids), `pinballgames` 6 of 6, `barber` 45 of 45 (door, hours, every button, the same presses at 30, 60 and 144 pictures a second, every way to break off), `fronts`, `pins`, `people`, `saves`, `kit` complete.
- In the browser: `pinball` 26 of 26 (desktop, phone in both directions, sounds), `phone` 49 of 49, `pad` 15 of 15. `keys`, `ui` and `fishing-ice` passed before the last two merges and were not repeated.
- Three suites fail there: `pages` (2 checks: a section "messages" that the suite does not expect), `visit` (one walks through Maxine by 33 cm), `hawk` (5 checks). None of these places or pages belongs to this job, but I did not look for the causes. `pages` and `visit` passed on a9fbba7a.

All 111 headless suites, one merge earlier (e804456d): 13 failed, bloomingdale, green, guests, grounds, hawk, hall, music, plane, river, soak, stations, stones, traffic. The same 13 fail on the common branch of then (a9fbba7a) without this work. The browser suite `gestures` stops at the same check on both. `hawk` has a check about cars that fails now and then, there as well.

Numbers of the table: flipper up in 25 ms without a ball, fastest shot 2.7 m/s, 60 cm up the table after 0.32 s, free roll from the flag to the flippers 1.07 s. Moments that hit, from a ball let go from a raised flipper: the L 36 ms, ballpark 52 ms, green gate 60 ms, stars 56 to 190 ms, the Drive 20 ms.

Whole games by made-up players, 150 each (`pin stats.mjs 150`), all 450 come to an end:

| | median score | bronze | silver | gold | median minutes |
|---|---|---|---|---|---|
| beginner | 19,950 | 49% | 3% | 0% | 1.5 |
| a few evenings | 45,680 | 77% | 34% | 1% | 2.3 |
| good | 76,900 | 96% | 58% | 7% | 2.8 |

Tools: `. .v2/setup`, then `pin stats.mjs [games]`, `pin feel.mjs`, `node .v2/tools/pinball/in.cjs` for pictures inside the game.

## Wrong or approximate (for `LOG.md`)

- **No person has played it.** Feel, difficulty and jokes are judged by bots, numbers and pictures. A quarter of an hour by the owner is worth more than all of that.
- The brief asks for 20,000 simulated games. It was 450 whole games and about 10,000 thrown balls.
- The flipper is quicker than in the brief (55 ms) as long as no ball lies on it; the ball slows it down.
- The Drive is hard from a flipper: 20 ms.
- An old man has to kick the leg about once in 2,000 thrown balls, and four times in the 450 games.
- The front, the shop and its depth are made up; only outline and height are from the map.
- Hubert reads a book, not a newspaper.
- The sounds were measured, not heard.
- The machine and the room take about 60 ms to build together on the test machine while other programs ran; they are made in two different pictures now. That was not measured again.
- Controller and mouse were tested with pretended events, the phone with pretended fingers.
