# Builder "pinball": Nobody told Sal

A barber shop that is very closed after eight, and behind its curtain a pinball machine whose table is our map. Start after `.v2/briefs/w3-kit.md`. **The table comes first and alone:** if the ball does not feel like steel after two hours, stop, and report. The shop is only worth building around a table that somebody cannot stop playing.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/ui/card.ts`, `src/game/games.ts`, `src/landmarks/shows/kit.ts`, `src/render/rooms.ts`, `src/core/audio.ts`.

**True.** Nine out of ten pinball machines in the world were built in this city, and for decades it was against the law to play one here. The ban fell in 1977.

## Where, when, how found

An empty shop on Division Street, `w209847837`, 8 by 38 m, front at (-1422, 1864) facing north, opposite the Polish Triangle, West Town. The map marks it vacant. From 20 to 3 h, all year; two to four minutes a game.
After eight the block is dark, the barber's too. But his pole is lit and turns all night, and its motor squeaks. On the door: CLOSED. VERY CLOSED. "Knock." By day Sal cuts hair: "Come back when it is dark," and `later()`.

1. A slot opens, two eyes. "We are closed." You may say "I saw the light" or "A haircut, please". Only the haircut works. "It is eleven at night." (the real hour) A pause. "Nobody gets a haircut at eleven at night." And the door opens. From the second visit he only opens.
2. Three chairs in the dark, a curtain, and behind it one lamp, four old men on milk crates, and one machine. Sal, barber: "Three balls. If you hear a whistle, you are here for a haircut."

## The table: NORTH SIDE, 1953

Wooden rails, reels that clack, three chimes, a knocker. Our map, north at the top, the lake on the right.
- **The Drive** is the lane up the right side. Hold and let go: whoever drops the ball into the lit one of four lanes (Oak, Fullerton, Belmont, Irving Park) gets 500.
- **Three water tanks** kick it around, 100 each, 300 when lit.
- **The L** is a wire ramp from the left flipper up to Addison and back over your head: 500, then 1,000, then 1,500, as long as the ball lives.
- **The ballpark** is a hole at the top left. The ball stays in, the little scoreboard turns one inning, 2,000. Nine innings are a game, 25,000.
- **Four stars** in the middle fall when hit. All four double the bonus.
- **The small green gate** is shut. The top lanes light G, O, A, T, then it is open. Through it: LET IN, 10,000 (and a second ball, if there is time to build it).
- Between the flippers is the river, on the right the lake, on the left the expressway.

**Physics.** Table 1.07 by 0.51 m, slope 6.5°, ball 27 mm and 80 g, flippers 76 mm that turn 50° in 55 ms and stay up while held. 960 steps a second against some 60 lines and arcs (they are cheap), independent of frames; restitution: rubber 0.75, wood 0.45, steel 0.6; rolling friction 0.02; spin counts at the flippers, or there is no aiming. A press moves the flipper in the same frame.
What must be possible, and tested: to stop the ball on a raised flipper, to aim at the ramp, the hole and each star with one flipper by timing alone (30 ms between two targets), to save a ball by a shove. If it lies still for six seconds, one of the old men kicks the leg.

**Shoving** (Space) helps. Twice in five seconds is free. The third time is a tilt, and **a tilt here is a raid**: Hubert whistles at the front door, the lamp goes out, the top of the machine flips over and is a table with a checkered cloth and a game of checkers half played. Four men look at it as if they had all night. A flashlight in the door. "Evening, Sal." "Evening." Then everything turns back, and that ball is gone. 9 s, from the third time on 4 s.

**Record** id `pinball`, medals 20,000, 60,000, 150,000. Initials in chalk on the barber's mirror. The middle bot must reach silver once in ten games.
On the fifth visit, or with gold, there is something new to say: "It has been legal since 1977." Nobody moves. The ball rolls away between the flippers. Sal, very quietly: "Not so loud. Hubert has been standing out there since '61." And Hubert, when you leave, looking down the street: "I know. I read the papers. Sal needs somebody who whistles."

**Controls.** Flippers A and D, arrows, LB and RB, left and right mouse button; Space pulls the plunger (hold) and later shoves; E leaves. On a phone the halves of the picture are the flippers (two fingers at once), a button for plunger and shove; held upright this fits better than anything else we have. Space starts the next game 0.6 s after the card.

## Journal

`{ id: 'haircut', name: 'A haircut', secret: true, xp: 200, hint: 'A barber who is very closed.', what: 'Got a haircut at eleven at night on Division Street.' }`, done with the first game played to its end. The game `pinball` appears in the list of games from then on. Hint after a look at the pole at night.
Sal insists, in case somebody asks: a 1953 flat top, new in Look. News: ad "BARBER, Division Street. Closed after six. Very closed." head "HAIRCUT TAKES FOUR MINUTES, SCORES 61,300."

## To build

- The table as geometry from one list (lines, arcs, lanes, targets) that physics and picture share; art in the manner of the fifties, screened in five colors: the lake, the L, the ballpark, a goat that looks in from the edge. Glass with a lamp in it, wooden rails, legs. A backglass with reels and small bulbs behind it.
- The camera: from above the lower edge, 0.95 m from the glass, 38° down, still; it may follow the ball by 3 cm. The whole table in the picture on every screen.
- Shop with three chairs, mirror, bottles, pole outside; back room of 8 by 9 m; the flip to checkers (0.7 s, sound of a wooden lid); four men who sit, sip, lean in at 20,000, stand up at 60,000; Sal with six poses, Hubert outside with a paper.
- Sound: solid. Steel on wood while it rolls (pitch by speed), chimes E5, G5, C6, knocker, reels, thump of the tanks, wire rattle of the L. No music but a radio, very low.

## Traps

- A table that feels like air hockey: too little gravity, too much bounce, no spin. Compare speeds with reality: a full shot crosses the table in 0.45 s, a free ball falls from the top to the flippers in 1.6 s.
- No ball may ever leave the table, stick, or pass through a flipper: sweep it, do not only test places.
- A shop with a real room in a mapped building: `neighbors`, `fit`. No name of a real shop.

## Prove it

- Headless: 20,000 simulated games with three bots: score spread, length (median 2:30), no stuck ball, no escape, no NaN; same game from the same presses at 30, 60, 144 frames; tilt at every moment; leave, teleport, menu, 3 h during a game; old save.
- Pictures: table on desktop and phone both ways, plain and lit; raid as a strip; shop at night from the triangle. Film strips of ten shots from each flipper.
- Table physics under 1 ms a frame on the test machine at 960 steps; room at most 60,000 triangles, 30 draw calls.

Order: table as plain lines, bots, shots, then art, lamps, reels, sound; back room, raid, shop, door talk, by-day Sal. First to go: the second ball.
