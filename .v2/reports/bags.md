# bags: bags and skipping stones

Part A of `w2-lawn.md`, on `claude/v2-bags`. The shared pieces are in `bags-1.md` (key poses in the game, medals, a quiet screen); this is the rest. Pictures: `bags-moves.jpg`, `stones-moves.jpg` (first version on top), `stones-moments.jpg`, `december.jpg`.

## What is there

**Bags.** Slide and airmail, a ring that runs up the board while Space is held, gold where the bag really goes in, the board from above at the edge of the screen, nobody walks. Nine lanes with nine regulars, their bags to win, `bags-all` (400 XP), Mavis in Walsh Park after the other eight. A train on the Brown Line shakes hanging bags in, wind counts at Oak Street Beach, rain and snow move the gold. "Twenty bags" alone, the regular sits down and watches. Code: `toss.ts` (rules, no drawing), `bags.ts`, `lanes.ts`, `bagart.ts`, `sight.ts`, `thrower.ts`.

**Stones.** One crouches for a stone, holds it up beside the shoulder to see how flat it is, C throws it over the shoulder for another (three times a round). Hold: a ring runs out over the water. Let go: a wide ring closes around it in 0.2 s, tap when they meet, that is the flick. Hops with rising notes, rings that stay 4 s, the count over the last ring, a patter at the end. The camera follows 1.1 m over the water, lens 45 to 22°. Ten stones, card with every skip as a dot. Nine piles:

| pile | of its own |
|---|---|
| North Avenue Beach, Belmont Rocks, pier on the lake side | rollers come in sets of 9 s, between them the gold is brightest |
| pier on the harbor side | calm, the whole skyline |
| South Lagoon, river by Hamlin Park | calm; where the medals were measured |
| Wild Mile | flattest water, a wall after 40 m that clicks and counts 3 |
| South Pond | five ducks; a skip closer than 1.5 m ends the throw and they all turn and look |
| North Pond | in summer an ordinary pond; when frozen nobody counts, every hop chirps, the last ten stones stay on the ice |

Code: `skip.ts` (the stone, no drawing), `stones.ts`, `piles.ts`, `skipper.ts` (the figure), `water.ts` (rings, trail, rollers, ducks), `marks.ts`, moves for both games in `moves.ts`.

## Decided differently from the brief, and why

- Camera of bags: 3.1 m behind and between the two people instead of 0.5 m to the right of one. Otherwise either the other person or the far board is hidden.
- Gold is worked out from the physics for the weather of the moment, also sideways: slides go in best 4.5 cm right of the middle, because the player stands on the left. Whoever aims at it does better than the players of `bots.mts`, who aim at the middle.
- Bags leave the hand at the same height above the board at every lane. With the real height uneven ground moved the gold, and every lane played differently.
- A tie after eight turns is settled with one bag each; when that is a tie too, the bag closer to the hole wins. The regular's arm goes back while the player's bag is still sliding. Both keep a game under 150 s.
- New in `src/core/input.ts`: `late(code)`, how long before this frame a key or button really went down or up. Without it a good player at 30 frames a second won 47 % against Hector instead of 60 %, because a frame is 10 cm of ring. `Hold` in `lawn/kit.ts` uses it, so mini golf and golf get it too.
- Two old piles moved to level ground (rocks 4 m, river 40 m); on the old slopes the front foot of the new throw had no ground.
- North Pond is also there without ice. A heap of stones with nothing to do in summer looked broken.
- The stones begin with a lean that is nearly right, so that a newcomer sees gold at once.

## Measured

Players of `bots.mts` on the real game, in brackets the model alone:

| | beginner | casual | good | expert |
|---|---|---|---|---|
| bags, five turns, at 30 / 60 / 144 frames | 27 / 29 / 28 (27) | 37 / 38 / 37 (37) | 46 / 45 / 45 (45) | 52 / 52 / 52 (52) |
| stones in the lagoon, one throw, median | 3 / 3 / 3 (3) | 10 / 10 / 10 (10) | 20 / 20 / 18 (19) | 24 / 23 / 23 (24) |
| the same on average | 4.7 / 4.0 / 4.7 (4.5) | 11.7 / 11.3 / 11.5 (11.2) | 19.2 / 18.7 / 18.1 (18.7) | 23.3 / 23.3 / 23.3 (23.2) |
| best of ten stones, typical (model) | 15 | 23 | 28 | 30 |

- Wins, in brackets the same players in the model: beginner against Ray 64 % (64), casual against Pilar 58 % (63), good against Hector 56 % (58).
- A game of bags takes 142 s, 145 at most, 36 % of it one's own. Ten stones take about 80 s.
- Waiting for the lull at the beach: 18 skips instead of 14.
- Medals of stones at the lagoon: a typical beginner gets bronze in the first round, a good player gold in every second one.
- Drawing at most: a lane 10,600 triangles in 9 calls, a pile with a stone in flight 11,800 in 7 (beach) and 10,200 in 8 (ducks). Rules and marks take under 0.05 ms a frame.
- Feet slide at most 1.2 cm/s while one turns with the aim; they take small steps.
- Every place got a minute of random keys. E, teleport, bike, menu and a question over the game were tried at seven stages of bags, eight of stones, six on the ice: 105 times, nothing stayed behind, nobody was stuck.
- An old save with bags 12, mini golf 18, drive 257, skips 14 keeps all four. The old `bags` shows as "best turn 12" beside the new record.

Suites: headless `bags`, `bagsladder`, `stones`, `lawn`, `moves`; browser `lawn`, `stones`, `lawnphone` (fingers and controller). `.v2/bin/simlive 100 stones 1,5` runs single blocks.

## Wrong or approximate, for LOG.md

- How rough the water is counts once, at the ring when one lets go, for the whole throw. The stone does not meet the single rollers that are drawn.
- Inside the pier the map draws the lake as rough as outside. The game counts it as calm there and draws no rollers.
- The rollers exist only while somebody plays.
- The wind does nothing to stones.
- The five ducks are only at the pile, in every season, and never fly up.
- All sounds are made by numbers and have not been heard: there is no loudspeaker here. The chirp on the ice and the quack need an ear.
- No real phone and no graphics card: phones were emulated, frame rates on real devices are unknown.
- "Phone call" was tried with a question that pops up in the middle of the game, since calls do not exist yet.

## For others

- **Everybody with something to time:** subtract `g.input.late('Space')` (see `docs/building.md`). Batting, the tennis serve and the golf swing would gain from it on slow phones; I did not touch them.
- **Golf:** `tests/sim/lawn.sim.mjs` is now only about bags and stones. In a conflict take the version of this branch; your parts are in `golf.sim`. `lawnbots.cjs` and `lawnphone.cjs` still have the first version of mini golf and range in them.
- `Keyed.feet` keeps feet on the ground while a figure turns; `Stance` in `skipper.ts` is a small engine for it.
- `Rings`, `Trail` and `Ducks` in `water.ts` know nothing about the game and can be used elsewhere.
- The card draws eight rows of dots and more with small dots by itself, up to forty in a row.
- `.v2/tools/lawn/pic.cjs` takes several pictures of these games in one browser, with helpers such as `pile('beach')`, `skip(0.88)`, `lane('oz')`, `throwAt(0.7)`.
