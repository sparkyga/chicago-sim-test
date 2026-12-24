# W2: bags, skipping stones, mini golf, golf

For two builders, after the new body and walking engine are in: **A** bags and stones, **B** mini golf and golf. Read `.v2/README.md`, `docs/building.md`, `src/landmarks/lawn/*`, `src/game/{games,locals}.ts`. Copy `w2-lawn/` and `w2-courts/` (beside this file) to `.v2/briefs/` in your workspace, their imports expect that place. In `w2-lawn/`:

- `places.ts`, `places.jpg`: every place with coordinates, heights, what is special, the people and their lines
- `poses.ts`, `strips-*.jpg`: every move as key poses, corrected on the new body; t = 0 is the moment that counts
- `toss.ts` (bags), `artgolf.ts` (nine new holes), `bots.mts`, `ninth.mts`: the new rules, tried by made-up players; `run.mjs` starts them. Numbers missing here are there.

## V1

- **Bags, 5.5 of 10.** Stays: the physics, someone at every lane, marks in the snow. Weak: one arc is best for ever and the aim jumps to the middle before every throw, so one only times. The far board is 45 pixels wide, 30 on a phone. In a game of 159 s one holds a bag for 32.
- **Stones, 6.** Stays: piles, rings, rising tones. Weak: one best throw for ever, the rest is luck of the stone. Hard to see, black at night.
- **Mini golf, 7.5.** Stays: the holes, the physics, hold and let go. Weak: the dots say nothing about distance, unreadable names, no look at the hole, no card, no way to the next tee, Deep dish is an ace every time.
- **Range, 4.5.** Stays: flight, cart, greens. Weak: one timing for all clubs, ceiling and columns hide the greens, 8 s of watching per ball, points are lost. The record measures wind: a perfect drive makes 202 to 257 yards.

## Repair first

1. One round counts once. Bags report up to three (`record()` inside `tally`), stones two.
2. `P.yaw = lane() - straight(true)` in `bags.ts` goes: aim stays where it was left.
3. Within 3 m of a pile "Skip a stone" comes before "Fish here".
4. `drive`: no wind, distance as if there were no net.
5. Deep dish: flatter pan, cup off the middle (`deepDish` in `artgolf.ts`).
6. On phones minimap and round buttons cover boards and signs: hide them while `act.game` is one of these, hold unlock messages back (`progress.quiet`).

## The same everywhere

| | do it | aim | shot, club, lean | extra | leave, view |
|---|---|---|---|---|---|
| keyboard | Space | mouse, A D | W S | C | E, V |
| phone | big button | drag, stick | stick | its name | Leave, View |
| controller | A | left stick | left stick | B | X, Y |

- No dots in the air. Marks lie on grass, felt or board; gold means right, as in `courts/cue.ts`.
- A round ends with `src/ui/card.ts` (shared by all games; if nobody has built it, A does, first of all): big number, medal, what is missing to the next, old best, three lines at most. Space again, E leave, deaf for 0.6 s, never closes by itself.
- One record per game for the whole city, places as `spots`. Medals pay once, 30, 50, 80 XP, in `games.ts`; so does `top`, a dark fourth one nobody hears of before reaching it.
- Feet stay put, 0.25 s of blending into a move, the finish is held until the thing lies still, then now and then `yes` or `no`.
- In December it is dark at half past four: bulbs or a mast at every place, a soft glow on ball, bag and stone.

## Bags (A)

**Throw.** W and S choose. *Slide*, 32° up, lands on the lower board and slides in. *Airmail*, 56°, drops in over whatever lies in front. Hold Space: a ring runs from the grass up the board at 3 m/s, turns half a metre behind it and comes back (`ringAt`). Let go, and the bag comes down where the ring was (`throwTo`). A and D move it sideways; the hand sways 3.5 cm, more after 1.3 s. A faint gold band shows where this shot goes in on an empty board: 0.58 to 0.82 m up for a slide, 0.93 to 1.06 for an airmail. A bag in front blocks the slide; one hanging at the hole is pushed in by it, whoever owns it. Rain and snow change the slide (`K.slide`), the band moves along.

**View.** The board from above on a canvas at the right edge, 170 × 310 pixels (phone 110 × 200, below the score): bags, ring, band. Camera 2.6 m behind, 0.5 right, 1.7 up, lens 40°, in flight 30°; the count, 1.6 s, from low beside the board.

**Pace.** Their arm moves 0.35 s after your bag lies. Nobody walks, ends change with a cut, Space skips. A game takes 150 s at most, two fifths of it yours.

**Play** the regular to 21 (points cancel, after eight turns the leader wins) or **twenty bags** alone. Record `bags5`: best five turns in a row, also within a game, 60 at most; medals 24, 38, 48, top 56. The old `bags` is shown beside it as best turn. The first win over a regular brings 40 XP and their bags: that pattern is yours to throw. Quest `bags-all`: all nine.

| lane | regular, weakest first | of its own |
|---|---|---|
| beach, Hamlin, Wicker, Oz Park, as now | Ray, Minnie, Ezra, Pilar | |
| under the Brown Line | Leon | a passing train shakes hanging bags into the hole |
| Oak Street Beach | Faye | towers one way, lake the other; the only lane where wind counts |
| Salt Shed, by the river | Hector | rough boards of salt crates, lit holes, bulbs |
| Gallagher Way, as now | Rosie | |
| Walsh Park | Mavis, 81 | comes when the eight are beaten. She taught them |

## Stones (A)

Hold Space (full at 0.9 s), W and S lean, let go: the arm whips round in 0.2 s; tap as it comes through, that is the wrist. A good flick keeps the stone level, saves speed at every hop and ends in a patter (`skips` in `bots.mts`). Before each throw one crouches for the next stone (`pick`) and sees how flat it is; C throws it over the shoulder for another, three times a round. On the lake waves come in sets of 9 s, roughness ±50 %, and one sees the lull coming.
Camera 1.1 m over the water, follows, lens 45 to 22°. The stone is drawn 1.6 times its size, with a pale trail at night; rings stay 4 s, the count stands over the last one. Ten stones, card with ten rows of dots. `skips` keeps its best; medals 12, 20, 28, top 34.
New piles: **the hook** (open lake outside; inside calm water and the whole skyline), **Wild Mile** (flat canal, after 40 m a wall that clicks), **South Pond** (mind the ducks), **North Pond** when frozen: no count, every hop chirps. The ice comes from the fishing builder.

## Mini golf (B)

- While holding, a line grows on the felt, as long as the ball would roll on flat ground. Pale arrows on slopes over 2 %.
- First time at a tee: 1.6 s of flight from the cup back to you, with name and par; Space skips. Within 0.25 m of the cup the camera is down behind it and time runs at 0.35, for half a second at most.
- After each hole a small card with nine boxes: Space puts you on the next tee, E lets you walk.
- Letters 9 cm high on the signs. The first ace puts a star on a sign (`counts['ace:<id>']`), 21 in the city; all of them: a brass putter.
- **Flat Iron**, "Nine by nine artists" (`artgolf.ts`): third floor, by freight elevator behind the green arch at 1579 Milwaukee; 2.5 s of rumble hide the loading. `sixcorners.ts` (landmarks) fills the house with `c.block(R, -0.8, 12.6)`: make it walls. White room, after dark blacklight and glowing paint. Jokes about kinds of art, no real picture, no name.
- **Beach house**, lower deck: three lanes on a floor that rolls (`NINE.deck`), only for stars. "The building does not move. The ball disagrees."
- `minigolf` counts both nines, par 24 each; medals 24, 20, 16, top 12; the cap stays at 24.

## Golf (B)

**One swing** (`lawn/swing.ts`). Hold: the club goes back, an arc on the ground fills with this club's yards, 100 % at 0.95 s, 110 at 1.05. Let go: 0.34 s later the club is at the ball; tap as the closing ring touches it. Beyond 20 ms the ball loses length and bends. No tap is a poor hit.

**Pins** (`pins`): ten balls; a flag lights up and says its yards. 10 points within 2 % of the distance, 0 from 15 %; medals 40, 65, 85, top 95. Wind at most 4 m/s, seen on the flag. After 1.5 s of flight cut to 14 m behind the flag, looking back, 2 s before the ball lands (`fly` knows when; the middle is skipped). Then the distance in feet. Nobody waits longer than 6 s for the next ball, Space skips.
- Range, **upper tier**: no ceiling, greens in view. Camera 3.3 m behind the ball, 2.2 up, lens 38°. Lit numbers.
- Ballpark, platform on the **upper deck** behind home plate: five greens on the outfield, skyline behind. Ivy: "Ground rule double."

**Long drive** (`drive`): five balls, as now.
**The ninth** at the lakefront course (`ninth`, low): 323 real yards toward the clock tower. Rough costs 12 % and narrows the tap, bunkers allow only the wedge, the green is the real ground, putted with `putt.ts`. A cut to the ball after each stroke, nine at most. Medals 6, 5, 4, top 3.
The golf shot from home plate belongs to the secrets; it uses `swing.ts`.

## Sound

Bag: slap, hiss, drop. Putter by strength, cup, elevator. Three contacts: pure, thin, fat. One soft chord for a new best, no applause.

## Prove it

- The players of `bots.mts` on the real code (`lawn.sim.mjs`): medians within 10 %, wins within 10 points, no hole where 1 % get stuck, bags under 150 s, 30 and 144 frames alike. Adapt `lawnbots`, `golf`, `range`, `stones`, `lawnphone`.
- At every place: random keys for 60 s; E, teleport, bike, menu, phone call at every stage. Nothing stays behind, nobody is stuck, not in the elevator either.
- An old save with bags 12, minigolf 18, drive 257, skips 14 keeps all four.
- Pictures first at 6 pm in December with snow, then summer; phone upright and sideways; controller. Strips of every move, V1 beside it.
- Per place at most 10 draw calls and 30,000 triangles more; the Flat Iron room 25 and 90,000.

Order. A: repairs, throw, picture, regulars, lanes, stones, piles. B: repairs, card, mini golf, swing, pins, Flat Iron, ninth, deck. Leave out from the end rather than finish everything halfway.
