# Builder "company": two secrets that come along

**Owner's wish, in our words:** a few secret quests that show ??? and are found by just playing.

Somebody who plays tic-tac-toe on a fogged window, and a snowman who would like to see the beach. Both go with the player wherever they go, and neither is ever seen moving. Start after `.v2/briefs/w3-kit.md` (`seen`, `days`), the new bodies and `riding`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/landmarks/trains/{ride,car,crowd}.ts`, `src/game/garage.ts` and the seats of the vehicles, `src/world/build/drift.ts` (snow), `src/game/looks.ts`.

# A. Window seat

**Where, when.** Any window seat on any train, below 48 °F or in rain (in summer too: "It is January in here", the air conditioning does it above 86 °F). The end is on the platform of Belmont (-276.5, -2192). About eighteen stops in all, over four rides or twenty; the state is in the save.
**Found by** sitting down at a window: between two stations the glass fogs up, and something is on it already: four lines, and an X in the middle.

1. A new button: "Breathe on it" (F). One puts an O into a square: with the pointer or a finger, with the right stick and A, or with the digits 1 to 9.
2. At the next station the doors open, the draught clears the glass. As the train pulls out, the fog comes back, and what was drawn on it comes back too, as it really does on windows, with **one more X**. Nobody is ever there. One answer per stop, on any train, today or next week.
3. *First game.* They play badly. You win. Next time below it: AGAIN?
   *Second.* They play well. A draw. A small face with a straight mouth.
   *Third.* You are one move from winning. At the next stop the field has a **fourth column**, in it a fourth X, and a line through all four. NEW RULE. From now on you can do that, too: draw at the edge, and the field grows.
   *Fourth.* Escalates until it covers both windows and one square is a small house.
4. Then a portrait: your own hat, glasses and hair, seen from the next car. NICE HAT. (Without a hat: COLD EARS?)
5. GETTING OFF AT BELMONT. THANK YOU. And at Belmont (or the next time one passes it), as the train pulls out, somebody on the platform with a yellow umbrella raises one hand. Three seconds, and gone.
6. The next time one takes a window seat, the yellow umbrella leans in the corner. On the glass: IT IS GOING TO RAIN.

Nobody can lose: a lost game only means NEW RULE one game earlier. One may also just draw on the glass, on any train, for ever.
**Journal.** `{ id: 'window', name: 'Window seat', secret: true, xp: 200, hint: 'The window had been drawn on already.', what: 'Played four games against somebody who was never there.', steps }`. Reward: the umbrella as a gesture; it keeps the rain off (no drops under it) and turns inside out in wind over 25 mph.
**To build.** One picture (canvas 512 by 256) on the pane next to the seat that fades and comes back; drops that run through the lines; at night the city's lights run through the drawing; a very simple opponent (minimax with a dice for games 1 and 2, the third is fixed); the portrait in seven strokes from the look; one figure; the umbrella.
**Traps.** The pane sits in the frame of the car and sways with it. While drawing, the view rests on the window; two seconds without drawing and it is free again. "flatcar" works on trains too: keep yours in `trains/window.ts`.

# B. Wish you were here

**Where, when.** Whenever snow lies (`snowCover` over 0.35, also with the setting Snow), day and night. Six to ten minutes, on the way to somewhere. It begins on the lawn beside a path, at whichever of these pairs one first walks past; each pair is 80 to 100 m apart and in line with the path:

| | first | second |
| --- | --- | --- |
| Stockton Drive | (1265, 117) | (1239, 31) |
| Oz Park | (399, -128) | (447, -198) |
| Belmont Harbor | (828, -2669) | (866, -2600) |
| Diversey, by the golf course | (1115, -1708) | (1122, -1798) |
| Gold Coast, by the lake | (2035, 1105) | (2069, 1023) |
| The 606, west | (-2579, 654) | (-2667, 663) |
| Holstein Park | (-2884, -159) | (-2888, -247) |

1. A snowman. An ordinary one, with a dented hat. "Say hello." "It says nothing. It is a snowman." Eighty meters on there is a snowman beside the path. With a dented hat.
2. Walk on, and something behind you goes krrsh, krrsh, and stops half a second after you do. Turn round: it stands 12 m behind you. It never moves while you can see it (`seen`). It never does anything else either.
3. At the third look it is three meters away and holds something out: a postcard, North Avenue Beach in July, the ship-shaped house and blue water. On the back, in twig writing: "Wish I was here."
4. So take it there. It only follows while it is not watched. If you look back, it stands; nothing is lost.
5. It keeps up with everything, in its own way. Look back on the bike: it sits on the rack. In the cab: in the passenger seat, hat against the roof. In the bus: third row, alone. In the boat: in the bow, like a figurehead. On the L it sits across from you. It has a ticket. On the goat: the carrot is gone, and the goat looks elsewhere.
6. At the quiet end of the beach, z 240 to 500 (near (1868, 262), (1935, 340) or (2018, 480), whichever is closest), the krrsh goes past you for the first time. When it is quiet, it stands in front of you at the edge of the water and looks at the lake. Now you may look. It does not mind any more.
7. Look away once more, at the skyline, at a gull. Then back: a towel, sunglasses, a paper umbrella in a cup of slush. It is lying down.

It lies there whenever there is snow. When the snow is gone: a towel, sunglasses, a carrot, and a second postcard. "Had a wonderful time."
**Journal.** `{ id: 'snowman', name: 'Wish you were here', secret: true, xp: 200, hint: 'That was not there before.', what: 'Took somebody to the beach.', steps: ['It would like to see North Avenue Beach.'] }`. Reward: "Dented hat", two postcards on the quest's page.
**To build.** One snowman (small, round, slightly tilted, two coal eyes that are never quite level), a trail in the snow behind it that is there when one looks, a place to sit in each vehicle, a shuffle, towel, postcards on canvas.
**Traps.** Funny, not frightening: never nearer than 9 m before the postcard, always an apologetic distance, never behind a corner. In third person the camera stands 4 m behind the player: `seen` measures from the camera. After a teleport it needs 10 s and then stands beside a lamp there, a little melted. In a thaw on the way it gets smaller, sits down and waits for the next snow at the same place. In races, small games and shows it stays outside and waits.

News (both): ad "TO THE PERSON IN THE NEXT CAR: your move." / "SNOWMAN seeks lift to lake." heads "GAME ENDS AT BELMONT. BOTH SIDES CLAIM FUN." / "SWIMSUIT SEASON OPENS EARLY FOR ONE."

# Prove it

- Headless: 500 games against a random player (never a loss without NEW RULE, never a jam), leaving at every stop, changing trains, warm weather in the middle; the snowman over 100 random routes with turning camera: it never moves while `seen`, never stands in a wall, street or water; all vehicles; teleport, menu, thaw, night, a week later; old saves.
- `trains-ride`, `trains-phone`, `rides`, `ride` still pass.
- Pictures: the window by day, at night and in rain; the portrait of eight looks; the figure at Belmont; the snowman at 12 and 3 m, in every vehicle, at the water, on its towel; phone both ways.

Order: window with games 1 to 3 and Belmont, snowman on foot to the towel, vehicles, portrait, umbrella, fourth game. First to go: the fourth game.
