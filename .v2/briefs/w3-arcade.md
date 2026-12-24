# Builder "arcade": two small games with one button or four

**Owner's wish, in our words:** more fun things to do, spread across the map.

A game of snake on the windows of a tower, against somebody who cannot sleep, and a jump rope that teaches the street numbers. Start after `.v2/briefs/w3-kit.md`; the rope also after the new bodies and `acting`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/ui/card.ts`, `src/game/games.ts`, `src/landmarks/musicbox/show.ts` (lens), `src/render/people.ts`, `fromGrid` and `toGrid` of `hud`.

# A. Act like a building

**Where, when.** The north wall of the tower at the south end of the view from North Avenue Beach, `w210686603`, x 1903 to 1946, z 981.2, 103 m, 34 storeys. Seen from anywhere between (2060, 600) and (2100, 700); a new game starts at (2067, 655), looking that way. After dark (sun below -6°), any season, not in fog. Three minutes a visit.
**Found by.** On the 14th floor one window blinks: at 0, 0.5, 0.75, 1 and 1.5 seconds. Then nothing. After six seconds again. Everybody knows that there are two knocks missing. (Only while `g.claims.calls('beach', 'fourteen')`; by day the window just has a paper in it: "AWAKE LATER".)

1. Answer with two: flashlight (F), horn (H) or the gesture Clap; or look at the window for two seconds: "Blink back" (E, phones too). The two may be 0.2 to 1.2 s apart, at any moment.
2. The building goes dark, floor by floor, from the top. One second of black. Then letters, five windows high, run across the wall: HI. YOU SAW IT. / I AM ON 14. I CANT SLEEP. / PLAY.
3. **The Loop.** You are an L train: one white window in front, amber cars behind it. Blue windows are passengers, and each one adds a car. Whatever leaves on one side comes in on the other: that is why it is called the Loop. Hitting your own train ends it. 14 by 22 windows, 5 windows a second, a quarter more for every five cars, at most 10. A soft click per window, a door chime per passenger.
4. 23 CARS. MY BEST IS 19. AGAIN.
5. When 19 is beaten, or after three rounds: MOM IS UP. ACT LIKE A BUILDING. Within a fifth of a second everything is ordinary: lamps, curtains, somebody's television. On 14 the light goes out.

Later evenings: HI AGAIN. Once, after a win: I TOLD THEM AT SCHOOL. NOBODY BELIEVES ME. Their best grows with yours, always two below, and once two above.
**Controls.** Arrows, WASD or stick, on phones swipe or stick; E "Go on" / "Leave". The lens leans in to about 17°; a window is then 22 pixels wide on an upright phone.
**Record** id `loop`, cars, medals 10, 19, 30. **Journal** `{ id: 'fourteen', name: 'Act like a building', secret: true, xp: 300, hint: 'Five blinks. Two are missing.', what: 'Played trains with somebody on the 14th floor.' }`, done when 19 is beaten or after the third evening. News: ad "TO WHOEVER BLINKS BACK: same time tomorrow." head "TOWER DARK FOR THREE MINUTES. 'NOTHING,' SAYS FLOOR 14."
**To build.** 308 quads in one instanced mesh 5 cm in front of whatever relief "houses" gave the wall, letters of 3 by 5 windows, the game (inputs are buffered, two turns in one step both count), the dark and the return to ordinary; the reflection in wet sand.
**Traps.** Never more than three changes a second over a large area except for the train itself. Not while a boat race starts or a match runs on the courts. Trees hide the lowest 20 m: rows start above.

# B. How far north can you jump?

**Where, when.** Stanton Park, on the paving beside the basketball court, (404, 1583), Near North Side; floodlit, shoveled in winter, any hour. 15 to 70 seconds.
**Found by** the sound: two ropes slap the ground in turn, to be heard 40 m away. Two girls turn them, and nobody is jumping. They do not call. One of them nods at the gap. After 20 h two grown women in winter coats: "The girls are in bed. Who do you think taught them?"

1. "Jump in." The figure stands in front of the ropes and rocks, as everybody does. The ropes open like a door every 1.2 seconds. Press then and you are in. Else a rope hangs around your ankle, and all three of you look at it. "That's the rope."
2. One hop for each slap, 97 a minute at first, 4 % quicker with every line. A line is eight hops, and eight hops are half a mile: every hop takes you 50 numbers north, and a green street sign over the ropes counts along: 1250 N, 1300 N.
3. They say a rhyme, one line at a time, in murmurs and captions:

> Madison, Madison, nothing at all, / Kinzie's four hundred, keep off the wall, / Chicago is eight, and the rope's on the ground, / Division is twelve, and here Clybourn comes round. / North is sixteen, now tie up your shoe, / Armitage, twenty, and I'm after you. / Fullerton, twenty-four, Lincoln cuts in, / Diversey, twenty-eight, Clark, and we spin. / Belmont is thirty-two, change for the L, / Addison, thirty-six, Broadway as well. / Irving Park, forty, the map has an end, / Montrose is forty-four, don't stop now, friend. / Lawrence is forty-eight, way past our bedtime, / Foster is fifty-two. That was the rhyme.

4. Where a diagonal street really crosses Halsted there is an extra slap between two beats: Clybourn at 1550, Lincoln at 2400, Clark at 3100, Broadway at 3800 (measured on the map). The word comes one beat earlier.
5. After Foster only the ropes. The first miss ends it. At 7600 N, Howard Street, after 68 seconds, the ropes drop: "That's Evanston. We're not allowed to cross that street."

**Record** id `rope`, an address: "3350 North". Medals 1600, 2800, 4000. A chalk arrow and YOU appear on the sidewalk of Halsted Street at that very number (`fromGrid`, 202 m for every 100; our map begins at 1000 N), and next time they have moved. Under 800: "You did not get out of downtown." Above 4000: "You are off the map. Really. Look it up."
**Controls.** One button, Space or a tap anywhere. E leaves.
**Journal** open quest `{ id: 'rope', name: 'How far north can you jump?', xp: 100, x: 404, z: 1583, what: 'Two ropes are turning in Stanton Park, and nobody is in them.' }`, done past North Avenue. Gold: a tee with your own best address. News: ad "THIRD for double Dutch. Must know the street numbers." head "JUMPER REACHES 3350 NORTH WITHOUT LEAVING PARK."
**To build.** Two ropes (24 pieces each, moved, not rebuilt), four arms, hops that get lower as it gets faster, steps in the rhythm, breath, snow flicked off the ropes, chalk.
**Traps.** A rope through the body looks awful: lock the rope to the hop. The judge reads the time stamp of the press: within 110 ms of the slap, first eight presses measure the delay of the device. The basketball court next door is another game's (hoops): its people do not walk through.

# Prove it

- Headless: bots for both (perfect, 30, 60, 90 ms of scatter; for the train: random, greedy, a full wall of 308), same result at 30, 60 and 144 frames; leave, teleport, menu, daylight at every step; old save; medals reachable by the middle bot.
- `lawn`, `courts`, `phone`, `skyline` still pass.
- Pictures: the wall blinking from the start, letters, game, ordinary again; the rope from three sides at each phase; both on phones both ways, in snow. Strips of entering, hopping, tripping.

Order: A first (it stands in everybody's first evening), then B. First to go: the tee.
