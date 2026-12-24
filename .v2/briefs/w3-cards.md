# Builder "cards": Think of a card

A man in an apron finds out what you are thinking, and the game does not know it either. Real magic, on a screen. Start after `.v2/briefs/w3-kit.md`, the new bodies and `acting`: hands that deal are half of it.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `w3-cards/decks.json` beside this file, `.v2/reports/figure-2.md` and the hands of `src/anim/`, `src/landmarks/musicbox/hall.ts` (a warm room), `src/core/save.ts` (what the save knows), `src/game/games.ts`.

**True.** On this corner a German family ran a saloon, and the son did card tricks at the tables for the guests. He threw the pack at the wall, and the card somebody had thought of stuck to it. Magicians came from everywhere to see how: that is how "Chicago style" magic began, not on a stage but between the plates. The place moved away in 1948. There is a restaurant today: name nobody and nothing, the sign says only FOOD.

## Where, when, how found

The corner house at Halsted and Willow, `w210315814`, x 97.4 to 125.5, z 666.5 to 675.9. Side door on Willow, (119, 676). Any hour, best after dark, all year. Four minutes, every visit something else.
Quest pin at the side door. Four metres up on the brick by the corner sticks a playing card. It has been raining on it for years. Under it a door, a small lamp. Whoever flies up can pull at it. It does not come off.

## First visit

1. Nine tables, dark wood, a ceiling full of cards with names and dates. Leopold, in an apron, wipes his hands. "Sit. You look like somebody who thinks of the seven of hearts." Then: "Everybody does. Think of another one."
2. He reads your past from your palm, and it is really yours, taken from the save. Three of these, never the same three (write six more):

| if | he says |
| --- | --- |
| `fish.junk.boot` | "I see water. I see patience. I see … a boot. The left one." |
| `best.homer` | "Four hundred and twelve feet. You have told people." (your number) |
| `door` | "You smell a little of goat. I am not asking." |
| `far.water` under 50 | "You have never been out on the lake. It has noticed." |
| `places` | "Thirty-one places. You walked past the thirty-second twice." |
| a hot dog on your head | "I see a hat." *(looks up)* "I am sorry. I see a hat." |
| nothing yet | "You arrived today. That is not magic. You are looking at the ceiling." |

3. **The trick.** He deals 28 cards, four rows of seven, face up, all in view, also on a phone held upright. First he does it himself, moving a finger: "Say I take the three. T, H, R, E, E. Five cards on. Like reading a book." Then: "Now you. Any card in the top row. With your eyes. Do not tell me." / "Spell it, land on a new one, spell that. Go on until a word does not fit any more. Remember where you stand." He puts a napkin over his own head. "Take your time. I like it in here."
   Only the value is spelled (ace, two … ten, jack, queen, king).
4. "Got it": he sweeps the cards together, weighs the pack in his hand and throws it at the wall. Twenty-seven cards come down like leaves. One stays. It is yours.
5. (That is mine / That is not mine.) To the second he says nothing, gets up, peels the card off and turns it round. On the back, in old ink: COUNT AGAIN. And the next order is on the table.

**Why it cannot fail.** Names have three to five letters, so the ways run into each other; in the orders of `decks.json` all seven ends are the same card (checked for every start). Nine orders, nine different cards, picked in turn. The program never asks and never knows which one you took: say so in a comment, it is the beauty of it.

## Later visits

- **Second:** "Sit wherever you like." Under the table you choose lies a note: I KNEW YOU WOULD SIT HERE. Look under the others: NOT HERE. / COLD. / COLDER. / WHY ARE YOU LOOKING HERE.
- **Third:** he gives you the pack. **Three cards on the wall**, a small game (`g.games`, id `cards`): hold E or Space, let go; the arc is as in `lawn/stones.ts`, the pack fans out in the air. A card sticks when it meets the wall flat, within 12° and between 7 and 9 m/s: with a good throw one to three of 52. Record: most cards on the wall in one throw, medals 1, 2 and 3; and a fourth nobody mentions, 5. Three throws a round, 40 s.
- **Any other:** the trick with another order, or he asks: "Again? You know how it is done. You read about it." (He looks at you for two seconds.) "It still works."

**Controls.** E sits, E "Got it", E or Space throws, V the view over the table (camera 1.15 m up, 0.5 m back, tilted down) or across the room. Nothing lights up when one looks at a card or points at it, or people think the game is watching.

## Journal

`{ id: 'cards', name: 'Think of a card', xp: 200, x: 119, z: 678, look: [119, 674], what: 'There is a card on the brick at Halsted and Willow. Somebody inside knows why.' }`. Done with "That is mine".
Your card stays on the ceiling with the real date, a second one appears outside on the brick beside the old one. Medal "three on the wall": a green visor.
News: ad "MIND READER wanted. You know where." head "DINER THINKS OF CARD. COOK NOT SURPRISED."

## To build

- The house: its two street fronts of brick with a wooden corner storefront, warm windows, the side door; inside one room of 12 by 8 m with walls of wood, nine tables, a short bar, the ceiling of cards (one canvas of 1024, real names no, first names and years yes).
- 52 cards: one atlas of 1024 by 1024, drawn large and plain (index 40 % of the height, one large pip; pictures as simple figures), one instanced mesh with a bend per card. Each must be readable at 375 pixels of screen width with seven in a row: test that first.
- Leopold: sixty, round, sleeves up. Moves: wipes his hands, deals (one card each 0.11 s, from the left hand, the wrist turns), points along a row, napkin over the head, weighs the pack, throws, peels. By hand on the new body, cards fixed to finger and thumb.
- The pack in flight: 28 cards on arcs of their own with flutter, 0.6 s to the wall, then leaves for 4 s; they lie where they fall until the next deal.
- Three quiet guests who eat and do not look up. One of them does, at the throw.
- Sound: cards on wood, the riffle, the slap on the wall, forks, a room.

## Traps

- Cards in rows need one light that does not shine on them; faces must be matt.
- The hands are seen from 60 cm. If a move does not convince after three rounds, let the camera look at the cards while the hands leave the picture.
- Reading time: he waits for as long as you like under his napkin (he hums after a minute).
- Doors: inside is a room in a mapped building; run `neighbors` and `fit`.

## Prove it

- Headless: all nine orders, all starts (the data checks itself on load in the test); the wrong answer three times; leave, teleport, menu at every step; save lines with an empty, a full and an old save; 10,000 random throws for the odds of the wall.
- Pictures: the 28 cards on phones of 360 and 412 pixels, upright and sideways, and at 1280; the room; the wall after the throw; the corner by day, night, snow. Strips: deal, throw, napkin, peel.
- Let somebody who has not read this do it (you, with a card you really chose). At most 90,000 triangles, 30 draw calls.

Order: cards on the table and readable, trick with throw, Leopold's hands, palm, room, game, second visit, guests. Leave out from the end.
