# Builder "benches": Nine benches

**Owner's wish, in our words:** more fun things to do, spread across the map, like the treasure hunt but easier.

Nine of the city's 281 benches have a brass plate. Sit down, read it, stay, and after five seconds something comes by that was made for this bench. One sits down and is given a present: that is the whole rule. Start after `.v2/briefs/w3-kit.md` (it makes every bench a seat and has `Cues`, `talk`, `sitting(g)`), the new bodies, `animals` and `street`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/landmarks/halls/sit.ts`, `src/render/people.ts`, the geese in `src/landmarks/animals/`, `src/landmarks/street/life.ts` (how to keep the real traffic away for a while).

## How found

The plate catches the light: a small glint every five seconds, seen from 35 m, also at night from the next lamp. Nothing else. Any hour, any season. 25 to 45 s each, Martha 90. As often as one likes.
E sits, reads (the plate fills the lower third, two lines) and gets up; V looks from beside the bench. Turn these nine so that they face what comes by.

## The nine

1. **Geese.** North Pond, (965.8, -1024.7), facing east, the water. Plate: FOR WENDELL, WHO WOULD HAVE FOUND THIS BENCH UNCOMFORTABLE. Seven geese in single file, in winter on the ice. The first one stops and counts: honk, honk, up to seven. One is missing. All look back. Number eight comes running, slips, and takes down the whole row like pins. They get up. She counts again. (May to July: goslings, and the last one is carried.)
2. **The race.** Lakefront at Fullerton, (1653.7, -604.6), facing east, the path 4 to 8 m away. FOR COACH. STILL TIMING YOU. Runners: mustard, relish, onion, tomato, a pickle, two peppers and a salt shaker, in step. A long gap. Then, alone and at full speed, a bottle of ketchup. The others look round and run faster. At night with headlamps.
3. **The bus.** Klein Park, Lincoln Avenue, (-1947, -2925), facing north-east, the street 7 m away. MILDRED WAITED FOR THE BUS HERE FOR NINE YEARS. THE STOP IS ACROSS THE STREET. A bus stops in front of you, opens its door and waits. You are not going anywhere. It closes, sighs, drives off. It comes back in reverse and opens the door again. Then it leaves, hurt.
4. **The train.** The 606, east end, (-1505.2, 633.4), facing west. AL SAID THE TRAIN WOULD COME BACK. The ground hums. Leaves begin to hop. A bell, a light around the bend, and a freight train goes past and over you, all noise and wind and sparks, and there is no train. At the end a red lamp swings once and goes out.
5. **Moving day.** Riverwalk at Elston, (-712, 1716), facing east, the river 8 m away. TO MY WIFE. SHE IS FINE. SHE JUST LIKES BENCHES. On the river, one after the other: an armchair. A floor lamp, lit. A rug with a cat on it. A bathtub with somebody who rows with a broom. "Morning." And, much later, the front door.
6. **The hat.** Broadway at Barry, (464.2, -1969.2), facing west, the sidewalk and the houses. RESERVED. A hat blows down the sidewalk. A man runs after it. A while later the man comes back, running. Behind him, the hat.
7. **The leash.** Lakefront park at Oak Street, (2237.2, 2088.6), facing west, a path 7 to 12 m away. RITA AND NORM SAT HERE AND DISAGREED, 1961 TO 2004. SHE WAS RIGHT. A small dog walks past on a leash. The leash goes on. And on, for twenty seconds; somebody steps over it, twice. At the other end: another small dog.
8. **The basket.** Division Street, East Village, (-2074.4, 1871.9), facing south, a house 5 m away. SIT UP STRAIGHT. YOUR MOTHER. Your figure sits up straight. From a window on the second floor comes a broomstick, and on a string a basket sinks down in front of your face, and waits. In it something warm in wax paper and a note: YOU LOOK THIN. When it is cold and you wear no hat: WHERE IS YOUR HAT. If you do not take it, it knocks on your head. In July lemonade.
9. **Martha.** The Memorial to Extinct Birds beside the Nature Museum, (1319, -709), a new bench beside a bronze passenger pigeon on a stone, facing east. MARTHA. 1914.
   No joke this time. A single bird lands beside it, and calls. Far out over the lake there is a smudge. Then they come: a river of birds, 400 m wide, from the horizon in the east to the horizon in the west, thousands and thousands, with a sound like far-off sleigh bells and surf. It gets dark, as under a cloud; their shadows run over the lawn. The gulls on the path stand still and look up. It takes 75 seconds. Then it is light again and very quiet, and there is one feather. One line, no more: "The sky used to do this."
   True: there were once billions of them, and it took them hours to pass. Martha was the last and died in 1914.

## The set

`{ id: 'benches', name: 'Nine benches', xp: 150, what: 'Some benches have a brass plate. Sit down and wait a little.', count: '4 of 9' }`, appears in the journal with the first one (no pin; the page shows a pencil rubbing of each plate and the neighborhoods of those that are left). 10 XP each.
For all nine **a bench of your own**: any bench of the city offers "Put up a plate" once, with one of eight texts, and it stays there for good (and is a pin on the map): I WAS HERE. IT WAS FINE. / NOT DEAD. JUST SITTING. / FOR THE PIGEONS, WHO WERE HERE FIRST. / DONATED BY SOMEBODY WITH SORE FEET. / BEST VIEW IN THE CITY IF YOU TURN AROUND. / RESERVED FOR RAIN. / TAKEN. BACK SOON. / IT TOOK NINE BENCHES TO FIND THIS ONE.
News: ad "BENCH, city, 281 to choose from. Nine are better." head "LOCAL SITS DOWN. CITY PUTS UP PLATE."

## To build

- Plate, glint, rubbing (pencil strokes over raised letters), the common frame, `music: 'none'`.
- Nine shows of 40 to 90 lines each. The timing is the joke: hold every pause one beat longer than feels right, and try each one at 0.8 and 1.2 of its speed.
- The flock: one instanced draw call, 9,000 birds of four triangles, 3,500 on phones, moved in the shader along a stream that waves; the sun dimmed to 55 % by it; a running shadow pattern on the ground (one uniform on the light, no shadow map).
- The train without a train: wind on grass and hair, leaves that hop along the trail, sparks at rail height, a lens that shakes by 2 cm, a sweep of light; loud, but under the volume limit.
- Runners as costumes: feet and arms stick out of a big soft body that swings with every step.

## Traps

- Shows that need the street or the path bring their own bus and people and keep the real ones out for that half minute.
- Somebody gets up in the middle: everything finishes its way out of sight, nothing pops.
- Walkers who sit there stand up and go when one comes within 6 m. Snow is brushed off when one sits down.

## Prove it

- Headless: each show to the end, left at every second, ten times in a row, at night, in snow and storm, with a race going on; menu, teleport; a plate of one's own, twice; old save.
- `animals`, `street`, `sidewalk`, `trains` still pass.
- A contact sheet per show (a picture every 3 s) from the seat, by day and by night; the flock also from the air; phone both ways for all nine.
- Each show at most 20,000 triangles and 8 draw calls; nothing exists until somebody sits or comes within 60 m.

Order: frame, 1, 6, 9, 3, 8, 5, 4, 2, 7, own bench. Leave out from the end, but not the own bench.
