# Builder "rush": The two o'clock rush

**Owner's wish, in our words:** more fun things to do, spread across the map.

A night shift behind the counter of The Wieners Circle: hot dogs slide past seven tubs on the beat, and "everything" is a tune of seven notes. Start after `.v2/briefs/w3-kit.md`; hands and faces after `acting`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, all of `src/landmarks/wieners/` (`food.ts`: the hot dog in its parts, `signs.ts`: chart and pole sign, Ro and Vern), `src/ui/card.ts` (the result card), `src/core/audio.ts`, `.v2/briefs/w2-hoops.md` for how a game of V2 is judged and ends.

## Where, when, how found

Behind the order window, 2622 N Clark, Lincoln Park, (516, -1131). From 22 to 4 h six people in coats stand at the window, steam comes out of it, and nobody is behind it. A paper hat lies on the sill. At other hours the hat lies there once the quest `hotdog` is done. "Put on the paper hat." Ro, from inside: "Finally. Wash your hands."
Any season; one to three minutes; made for winter: snow behind the window, coats, steam. A pin in the list of games.

## How it plays

1. The camera stands behind the counter and looks down at the steel, the window and the line of customers at the top of the picture. Seven tubs, left to right, in the order in which a hot dog is dressed here: mustard, relish, onion, tomato, pickle, sport peppers, celery salt. The chart EVERYTHING hangs on the wall already.
2. Ro calls "Everything" and beats it out on the window frame with her tongs, seven knocks and a slap. Then the dog slides along the counter, one tub per beat. **Press when it is at a tub that was ordered.** On the eighth beat the paper closes by itself and it is gone.
3. Every topping has its own noise (squirt, plop, crunch, thump, snap, pop, shake) and its own note. So "everything" is a tune, and "no onion" is the same tune with a hole in it. After ten dogs one plays by ear.
4. "Everything, no onion." / "Everything, hold the pickle, hold the peppers." / "Just mustard. They are from out of town." Twenty-four patterns, written by hand, in order of difficulty, then again in groups. The first round ever begins with everything three times. From dog 7 on Ro calls the next one while you are still dressing this one. From dog 13 on the slip with the seven little pictures is turned over as soon as the dog moves.
5. **The bottle.** Red, on a chain, half a beat after the tomato. When somebody says "and ketchup", the whole stand goes quiet and the bottle swings. Do not touch it. If you do, the music stops with a scratch, the line says "Ohhh", and it counts double. One exception, and nobody explains it: when all you see over the sill is the top of a wool hat, it is a child, and then you have to hit it, on the half beat. Ro: "Under ten. It is legal."
6. The beat goes from 92 a minute to 168 (1.75 more with every dog). After 10 dogs Vern's scraper takes the offbeat, after 20 the line outside claps on two and four, after 30 the sign blinks in time and a bus honks on the one.
7. A dog with a mistake is sent back (it comes back through the window, with a hand). Three dogs sent back, and the shift is over.

**Judging.** A press counts from its own time stamp (event time, as batting does) and belongs to the nearest tub if it is within 38 % of a beat, at most 160 ms. The first eight presses of a session measure the delay of the device and shift the judge by up to 80 ms, without a word. The picture is the judge, not the sound: wireless earphones are 0.1 to 0.25 s late.
**Record.** Dogs served, id `rush`, `best` highest. Medals 12 (about one minute), 24 (1:45), 40 (2:40).
Ro at the end, on the result card: under 12 "You dress a hot dog like it owes you money." At 12 "I have seen worse. He owns a restaurant now." At 24 "Do not smile. You are on the clock." At 40 she says nothing and puts a dog with everything in front of you. Facts: ketchup touched, longest row without a mistake, "By ear: 9".

**Controls.** One button: Space, A, left click, on phones a tap anywhere. E leaves. Space starts the next shift 0.6 s after the card. Nothing else.

## What it leaves

- The pole sign on Clark Street shows it for good: BEST SHIFT 26 DOGS. KETCHUP 0.
- 150 XP for the first shift of 12 (a quest `rush`, name "The two o'clock rush", open, what: "Nobody is behind the window at The Wieners Circle, and there is a line."), the paper hat for 24.
- News: ad "NIGHT HELP wanted. Seven tubs. One bottle you do not touch." head "26 DOGS IN ONE SHIFT. NOBODY SENT TO HOSPITAL."

## To build

- The view behind the counter: steel with scratches and reflections, tubs with things in them that get less, tongs, paper, bulbs, steam that curls into the light; outside coats, breath, faces that lean in and react (six people: nod, wait, wrong dog, "Ohhh", clap). In first person two hands in the sleeves you wear do the work.
- Seven toppings that drop from the hand onto the bun with weight: mustard as a line, relish glows green, onions scatter, two tomato halves, one long pickle, two peppers, a shake of salt. A dog with everything must look as good as the chart. **Each has a shape and a place of its own**, for small phones and for people who do not see red and green.
- The beat: notes planned 0.12 s ahead on the audio clock; the dog's place follows from the same clock; a hidden tab or a lost clock pauses the shift ("Ro: 'Wait.'").
- Ro's calls as short lines and as knocks; the patterns as a list of 7 bits with text; difficulty: how many holes, how close together.
- The music: upright-bass thump and brushes made of the kitchen itself (scraper, lid, drawer), in F; no soundtrack meanwhile (`music: 'none'`).

## Traps

- Random patterns kill it: write the 24 by hand and play them.
- Late sound: see judging. Try with 200 ms of delay added.
- While somebody plays, the ordinary "Order" prompt and the fries of V1 stay away, and come back after.
- Portrait phones: seven tubs in 360 pixels; the dog may move while tubs stand still, or the counter slides under the dog. Try both, keep the one that reads better.
- No swearing: the stand is known for its tone; ours is dry, never mean.

## Prove it

- Headless: a bot that is perfect, one with 40 ms of scatter, one with 90, one that presses at random: medals must come out at about gold, silver, bronze, none; every pattern reachable; child and bottle; three sent back; leave at any beat; tab hidden; 60, 30 and 144 frames give the same result; old save.
- `wieners` and `sound` still pass.
- A contact sheet: every topping landing in five pictures, day and night, desktop and both ways of a phone. The dog at the end of a beat stands exactly at its tub in the picture: measure it.
- Play 30 shifts through the bot's eyes at full speed (film strips), and change what is not fun. At most 60,000 triangles more, no frame over budget.

Order: beat, judge and dogs with plain boxes, until the bot and the numbers feel right; then food, hands, calls, line, sign, bottle, child. First to go: the child.
