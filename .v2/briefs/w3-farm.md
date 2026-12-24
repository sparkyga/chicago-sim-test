# Builder "farm": Nobody beats Ruth, and They say moo

**Owner's wish, in our words:** more fun things to do, spread across the map.

By day a hen who has never lost a game of tic-tac-toe, by night the barn, where the animals talk as soon as one shuts one's eyes. The hen is the same hen. Start after `.v2/briefs/w3-kit.md` and `animals`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `w3-farm/hen.mts` beside this file (all games of tic-tac-toe worked out; run it with `node --experimental-strip-types`), `src/landmarks/zoo/{farm,barns,life,zones}.ts` in their newest version, `src/landmarks/zoo.ts` (Otto), `src/ui/card.ts`.

# A. Nobody beats Ruth

**Where, when.** Farm-in-the-Zoo, a booth beside the gate of the hen yard, (1339, 308), Lincoln Park. From sunrise to sunset, all year; she has a heat lamp. 20 seconds a game. At night she sleeps on one leg: BACK AT SUNRISE. STILL UNDEFEATED.
**True.** Such machines stood in arcades and at fairs around 1980. One is in the Smithsonian.
**Found by** bulbs around a painted board, RUTH 41,218. VISITORS 0. Under it a lit glass booth, and in it a hen that looks at you with one eye, then with the other.

1. "Challenge Ruth." Nine lamps in glass, an organ plays four bars. Ruth always goes first. She pecks, tock, an X lights up. Your turn. There is no clock.
2. She makes no mistakes. Whoever only blocks loses three games out of four. BIRD WINS, the organ, she gets one grain, and the board turns: RUTH 41,219. It never turns back (`counts`). Whoever knows the game gets a draw.
3. Otto (1352.6, 266.2) has three new lines: "She has not lost since 1994." / "She practices at night. I hear the lamps." / "She only ever looks up for the cow." After ten losses he says the third without being asked twice.
4. **The way.** The cow moos about every forty seconds, after a deep breath that one can hear. For a second and a half Ruth looks over her shoulder, and if it is her turn right then she pecks without looking: always the lamp at the top right, beside the window. So: build a position in which the top right lamp is the wrong one for her, and hold your move back until the cow breathes in.
   She opens on another lamp every game, all nine in turn. After two openings the trap can always be forced: top middle, then take the top left; right middle, then take the bottom right. Do it as the cow breathes in, and she has lost. After the others it needs a little luck. If the top right lamp is taken already she looks back in time.
5. THE VISITOR WINS. Half of those bulbs have never been used and do not work. The organ begins a tune it has never played, and stops. The board: VISITORS 1. Ruth turns her back on you. Otto takes off his hat. "What do we tell the children?" She lays an egg. "That has nothing to do with it."

**Record** id `ruth`: games in a row without losing, medals 3, 6, 10.
**Controls.** WASD, arrows or stick move the lamp, Space sets it; on phones and with a mouse tap the lamp; E leaves.
**Journal** `{ id: 'ruth', name: 'Nobody beats Ruth', xp: 200, x: 1339, z: 309.5, look: [1339, 308], what: 'There is a hen at the zoo farm who plays tic-tac-toe. She has not lost since 1994.' }`. Tee: I BEAT A CHICKEN. News: ad "HEN seeks challenger. Bring patience." head "HEN WINS." every day until she loses, then "HEN LOSES. INQUIRY OPENED."

**To build.** Booth, lamps, board with rolling numbers, organ, and Ruth, who needs acting: peck with aim (one eye first), think (one foot up), triumph (a short run in place), grain, the look over the shoulder, the back, the egg. The cow's breath, heard as if beside one, and seen.

# B. They say moo

**Where, when.** The dairy barn, (1358, 254), inside, on the bales. Every night from 22 to 5 h; at its best when it snows. Two minutes, another talk each time.
In the old story the animals can speak on Christmas Eve, and one is not supposed to listen. Here they do it every night.
**Found by.** The barn door is open a hand's breadth, light falls on the snow (or the grass), and inside there is talk: four or five voices, low, as at a card table. A laugh. One steps in. Silence. A cow, a pig, a goat, a pony and, on a bale, Ruth. They stand in a row and look past you with great innocence. "Moo," says the pig.
By day a note on the door: "CLOSED AT NIGHT. NOTHING HAPPENS." and `later()`.

1. Sit down on the bale. "Close your eyes" (hold Space, or a button that stays). Black. Straw rustles. Two and a half seconds, then subtitles, one line at a time, and every voice has a murmur of its own.
   - "Is it looking?" / "It has its eyes shut." / "They never keep them shut." / "Give it a moment."
   - "All day they come and say moo to me. To my face." / "What do you say?" / "I say moo. What would you say?" / "Do they know what it means?" / "No."
   - "The one in the red shirt said hello to ten of us and wrote it down." / "Like a policeman." / "It called the camel a funny horse." / "The camel heard that." (the color you wear)
   - "One of us went to a ball game once." / "Here we go." / "They did not let her in. That is the whole story."
   - "Whose move is it?" / "The hen's." / "It is always the hen's."
   Write four more; after the last "It is you again."
2. **And everybody opens their eyes.** The sentence breaks off in the middle. For one second one sees them as they were just now. Then they line up. In this order: the pig says "Moo", and the cow turns her head and looks at the pig. / The goat has the last ace in her mouth; she chews faster. / The pony wears reading glasses, the newspaper in front of it is upside down. / The cow is standing on her hind legs at the window; she comes down one hoof at a time. / The pig hangs up a telephone. There is no telephone in this barn. / The barn is empty. Four seconds. Then they come back in from the left, one after the other, and line up. "Moo."
3. **The end**, after three talks heard: "You know it can hear us." / "Since when?" / "Since the red shirt." A long silence. "Moo," says somebody, without hope. / "That is not going to help now." Then, close to your ear, the cow: "You can open your eyes. But then we have to stop." Whoever keeps them shut hears them hum, four registers, forty seconds, no words, and outside it snows.
   On December 24 at midnight the dark behind your lids turns orange. A candle. "Merry Christmas," says the cow. "We are not supposed to say that either."

**Controls.** E sits and gets up, Space eyes. **Journal** `{ id: 'moo', name: 'They say moo', xp: 200, x: 1358, z: 268, look: [1358, 254], what: 'There is light in the barn at the zoo farm after ten, and somebody is telling a joke.' }`. From then on the pig says "Moo" whenever one greets it, by day too, for good. News: ad "FOURTH FOR CARDS wanted, must be able to hold cards." head "BARN DENIES EVERYTHING."
**To build.** Four guests for the barn at night (their pens are empty meanwhile), six sights of one second each, black with words, the hum. No speech marks over the animals.

# Prove it

- Headless: Ruth against a perfect player (never loses), a blocker (loses about 3 of 4), and the trick at every opening; the count survives restarts; the barn with every way of blinking, 200 times; leave, teleport, menu; sunset during a game; old save.
- `zoo`, `zoo-walls`, `zoo-budget`, `zoo-phone`, `animals` still pass.
- Pictures: booth by day and night, in snow; Ruth's six moods as a strip; the six sights in the barn; phone both ways.

Order: Ruth's game, her acting, the win; barn with two talks and three sights, the rest, the hum, Christmas Eve.
