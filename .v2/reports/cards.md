# cards: Think of a card

Branch `claude/v2-cards`. The corner house at Halsted and Willow, a room with nine tables, and Leopold, who finds the card somebody has thought of. New: `src/landmarks/cards.ts` and `src/landmarks/cards/`, the suites `cards` and `cardsout` (headless) and `cards` (browser), the scenes `cards`, `cardscount`, `cardsnote`, `cardsthrow`.

![The trick](cards-trick.jpg)
![Deal, napkin, throw](cards-moves.jpg)
![On phones](cards-phone.jpg)
![House and room by day, night and snow](cards-house.jpg)

## What there is

| part | file |
| --- | --- |
| registers house, room, quest, game, visor, news, the card on the brick | `../cards.ts` |
| plan of the house, places of tables and cards | `plan.ts` |
| house from outside, room with guests | `house.ts`, `room.ts` |
| the nine orders and why it cannot fail | `orders.ts` |
| drawn faces, cards that bend, their shadows | `deck.ts` |
| hands with five fingers, Leopold, his napkin | `hand.ts`, `leopold.ts`, `napkin.ts` |
| the trick from beginning to end, without the game around it | `trick.ts`, `script.ts` |
| cameras, what is read out of the palm, sounds | `shots.ts`, `palm.ts`, `sounds.ts` |
| the throw in numbers | `wall.ts` |
| sitting down, notes, three cards on the wall, visits | `act.ts`, `table.css` |

- **First visit**, about two minutes and as long as one wants to count: the seven of hearts, the palm (up to three true things, 14 in all), 28 cards dealt one by one, his finger shows how to spell, a napkin over his head, the cards swept up, weighed and thrown over the shoulder. One stays. "That is not mine" gets no answer: he fetches the card, turns it round, COUNT AGAIN, and the next order already lies on the table.
- **Second visit**: sit anywhere, I KNEW YOU WOULD SIT HERE, and something else under the other tables. **From the third on**: the pack at the wall (`g.games`, id `cards`), and the trick with another order.
- The card hangs on the ceiling with the date and outside beside the old one.
- Nothing asks, stores or looks which card somebody has taken. The code says so where it matters.

## Decisions

- He keeps the napkin on while he sweeps, weighs and throws, and throws over his shoulder without looking. One card lands on his head.
- A card takes 0.16 s and not 0.11: quicker than that no hand could be seen to do it.
- The rows lie 5 cm nearer to him than the middle of the table, or his finger would not reach the lower ones. In the air and on the wall, three metres away, cards are drawn up to 1.8 times as large.
- 1024 pixels for the faces on a phone, 2048 elsewhere: one looks at a single card from 30 cm.
- E leaves at any moment, except while he waits (there E is "Got it") . X leaves always.
- At his table the map, clock and XP are off the screen, and only his last line stands there, at the side or, upright, below the cards.
- In the game Space throws and E leaves, as in every other game. The brief had E for both.
- Gold and the top medal: a good throw gives 2.4 cards on average, 92 % at least one, 42 % three, 8 % five. At random it is 0.5.
- Looking under a fifth table was not in the brief: NOBODY LOOKS THIS FAR.
- A mapped street tree in front of the side door is gone.

## How it was tested

- `cards.sim.mjs`, 28 checks: all nine orders from all seven cards, against `decks.json`; 400 palms with full, empty and mixed saves; the way in with the keys, 72 walks against walls and tables; the whole first visit; COUNT AGAIN three times running; all nine orders played.
- `cardsout.sim.mjs`, 18 checks: left at 38 different moments, X under the napkin, notes under every free table, 10,000 random and 4,000 good throws, six rounds with the keys, left with the arm up and with cards in the air. The four scenes are in `meet-shows`.
- `cards.cjs`, 16 checks: at 360 and 412 upright, 740 by 360 sideways, 1280 by 720 and 800 by 450 all 28 cards are in the picture, nothing of the interface lies over them, and the card on the wall stands beside the question.
- The full headless set ran once, on the common branch as of 09:10 UTC with this work: 107 of 122 suites passed, 14 failed, and `tennis` was stopped after 82 minutes without an end. After the last merge (common branch `0559b0a0`) only these 15, `cards`, `cardsout` and `meet-shows` ran again, not the whole set. The 15 also ran on the common branch without this work.
- Of the 15, thirteen pass now with this work: `animals`, `benches`, `bugs`, `green`, `hawk`, `music`, `pages`, `plane`, `soak`, `stations`, `stones` and `traffic`. So does `street`, but only on its second run: on the first, vehicles touched at two places (100, -2224 and -339, -1027). On the common branch it failed its one run on another check.
- `visit` (somebody walks through Maxine, Dez and Nils by 1 to 2 cm) and `tennis` (a lob on a phone sideways: no game offered) fail in the same way without this work. `tennis` ended after two minutes this time; why it hung is not known.
- `meet-shows` with all its scenes: 4 of 5. `doubleboot` found "nobody there: Climb" when begun again. It passed in five short runs, two with this work and three without it. The whole list was not run on the common branch, so the cause is open. The four scenes of this work pass, 5/5.
- After the last merge: `cards` 28/28, `cardsout` 18/18, browser `cards` 16/16, data 15/15, types clean. `fit` 23/23 and `neighbors` 37/37 in the browser are from before it. The other browser suites were not run.
- 46,600 triangles in 19 calls inside, 10,700 in 4 outside. Leopold costs 0.5 ms a picture in Node, napkin included.
- Looked at as strips: wiping, deal, finger, napkin on and off, sweep, throw, card turned round; the house by day, night and in snow.

## What is wrong or approximate (for `LOG.md`)

- Nobody but its builder has played it. Whether it fools somebody twice is a guess. Whoever tries two cards of the first row in the same order finds out how it works: it is a real trick.
- Nobody has heard the sounds.
- What the house really looks like is not known here. Its outline and height are those of the map, the front, the turret and the cornice are made up in the manner of such corners.
- Leopold's apron is stiff and does not follow his knees when he walks.
- His hands have joints but no soft flesh: a fist shows small gaps at the base of the thumb.
- On a phone held sideways the value on the smallest card is 16 pixels high.
- The clock of the device tells him that it is late.

## For others

- `WEAR.own` in `People` folds away head, forearms and hands of somebody whose own ones are drawn elsewhere. Hands, cloth, cards and the script of generators can be used by anybody, see "Bodies and movement" in `docs/building.md`.
- `.v2/tools/cards/look.cjs` pictures parts without the city in three seconds, `film.cjs` the game as a player goes through it.
- `w210315814` is drawn here and no longer comes from the map. `houses` is merged here, the house still stands as it should.
