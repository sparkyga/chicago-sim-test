# Builder "thirteen": Thirteen

**Owner's wish, in our words:** a few secret quests that show ??? and are found by just playing.

At night the clock by the golf course strikes once too often, and the whole city stands still except you. Start after `.v2/briefs/w3-kit.md` and `.v2/briefs/w3-switches.md` (`g.hold` is half of this), and after `light`. Read `.v2/README.md`, `docs/building.md`, both of those briefs, `src/landmarks/exteriors/lincolnpark.ts` (`clockTower`), `src/game/ambience.ts` (`BELLS`), the geese and gulls in `src/landmarks/animals/`.

## Where and when

Waveland Clock Tower (730, -3547), 1931, built with a set of chimes. Two benches west of it, (711.1, -3533.4) and (712.5, -3528.5), look over open lawn without trees. After dark (sun below -6°), any season, any weather. Three minutes the first time.

## Found by

- The tower gets a bell of its own in `BELLS` (pitch 185 Hz), to be heard 400 m away on the hour from eight to nine like the others. That is honest, and it makes one look up.
- Sit down on one of the two benches after dark. After three seconds something in the tower clears its throat and begins, whatever the hour is: ten, eleven, twelve. One counts along. And one more.
- At midnight it does the same for anybody on foot within 100 m.

## What happens

1. **The thirteenth stroke** has no echo. `g.hold(true)`. Snow hangs in the air, gulls hang over the lake, cars stand on the Drive with their lights on. No wind, no waves, no hum: only your own steps.
2. **Everything one walks into rings**, one short glass note each, out of D E G A B over two octaves, higher for smaller flakes: a tune, and one's own. At our snowfall that is one or two a second at a walk. Rain drops do it, leaves in October, cottonwood fluff in June, and on a clear night bits of frost that catch the lamplight. The same formula that places the 5,000 flakes tells which one is touched; it falls to dust.
3. A small door opens at the foot of the tower, light falls out. Ansel, clock winder, oil can, sleeves rolled up. He is the only other thing that moves.
   "Oh. You heard that one. Nobody is supposed to hear that one."
   Again: "You cannot wind a clock that is running. So once a night I stop it. And the rest, to be on the safe side."
   Again: "My key is up there."
4. A gull has it in its beak, ten metres above the lawn, in the middle of a wingbeat.
5. **The stairs.** Eighteen geese had just taken off. They hang in a rising line from (684, -3507) to (703, -3521), each half a metre higher and 1.25 m farther than the one before. One walks up over their backs. The floor on each back reaches to the next one and is 0.8 m wide, so one simply walks; only between the tenth and the eleventh is a gap to jump. Each goose says something when stepped on, very low and very slow (its honk at a fifth of the speed, with a caption now and then: "Hooooo."). Whoever falls lands in the grass. There is no hurry. Nothing is going anywhere.
6. At the top one looks a gull in the eye from ten centimetres. "Take the key."
7. Down again, or jump: it is only grass. Give it to Ansel. He winds, eight turns, the only sound in Chicago. "Go and sit where you sat. People get confused otherwise."
8. Sit down. Tick. The gull closes its beak on nothing. Eighteen geese notice that they have footprints, turn around in the air and look at you. Then all goes on. The clock on the screen shows the same minute as before.
9. Ansel, the door already closing: "That was a minute. You may have one of your own."

**Your own minute** is a gesture, "Hold it": the figure snaps its fingers and the world stands still for sixty seconds, for everybody but you. Once in ten minutes (the wheel says how long to wait), never in a game, a race or on a train. It is the best thing that can happen to people who take pictures; flakes ring here too. The last ten seconds a soft tick, then a snap.
From then on the tower runs one minute behind the clock on the screen. For good.

**Controls.** Walk, Space, E. No timer, nothing to fail. E on the bench stands up; before the thirteenth stroke nothing has happened yet. Whoever calls a vehicle may fly up to the key: Ansel: "I had a system."
A teleport, or walking more than 250 m away, starts the world again; the key is back in the beak for next time. The journal keeps the step.

## Sound

Bell: the partials of the churches, lower and longer. The strokes come every 2.2 s so that one can count. During the standstill nothing but steps, glass, Ansel's oil can, wood of the stairs. The first sound afterwards is the wind.

## Journal

`{ id: 'thirteen', name: 'Thirteen', secret: true, xp: 300, hint: 'The clock tower counts wrong after dark.', what: 'Heard the clock strike thirteen and helped to wind it.', steps: ['The clock struck thirteen, and everything stopped.', "The winder's key is in the beak of a gull."] }`. The hint shows after the bell was heard from less than 60 m, or after sitting there by day.
Gesture `hold`, `need: { quest: 'thirteen', hush: true }`. News: ad "WANTED: tall person, for a minute." head "NIGHT ONE MINUTE LONGER THAN USUAL. NOBODY NOTICES."

## There already / to build

There: benches, bell partials, goose and gull bodies, `Floors.quad`, `g.hold`, `seen`, the wheel. To build: Ansel with four poses (surprised, points up, winds, tips his cap; hand-made on the new body), a door that opens in the west side, eighteen geese and one gull frozen in different phases of the wingbeat, hanging things that ring, the gesture, the key.

## Traps

- A module that reads the real clock moves on. Look for them in a strip of two pictures five seconds apart (people, animals, trains, lake, flags, smoke, signals, the plane, other builders' new things).
- Looping sounds must fade to nothing at once, or the standstill is no standstill.
- The way up on a phone: soft side rails that hold the player on the backs unless they push for more than 0.4 s.
- With "People and animals: none" in the settings the geese are still there: they belong to the show.
- Geese in the air at night need light: a cool rim from the tower's lamp, never glowing by themselves.
- The course next door ("The ninth", 16-inch field at (560, -3422)) ends 60 m away: nobody plays while the world stands.

## Prove it

- Headless: count the strokes; go up and down with 200 random walks and none gets stuck; fall from every goose; E, teleport, vehicle, menu, midnight, season and weather change at every step; the gesture in game, race, train, water, air; no error in any module after 20 holds; an old save.
- Two pictures five seconds apart during the hold, at the tower, at Belmont station and on the beach.
- Pictures: the hanging snow from the bench; the row of geese from below, from the top, with the figure on it; Ansel in his door; rain, October, June; phone both ways. Strips of Ansel and of eighteen geese turning their heads.
- At most 14 people and animals, 20,000 triangles, 8 draw calls more than the place has.

Order: hold and hanging flakes that ring, strokes, stairs, Ansel, ending, gesture, seasons.
