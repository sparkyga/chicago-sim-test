# Builder "dryer": Dryer No. 7

An animated film seen through the round window of a dryer, in an empty laundry at night. No words needed. Start after `.v2/briefs/w3-kit.md`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/landmarks/musicbox/{show,film}.ts` (a canvas film at 12 pictures a second with noises on cue, the lens that leans in), `src/landmarks/shows/kit.ts` (`Tune`, `line`), `src/landmarks/wieners/` as an example of a small lit shop.

## Where, when, how found

The one-storey shop row at 3469 to 3475 N Broadway, Lakeview East, building `w210329591`, 61 by 15 m, 4.8 m high (`clearing` with `buildings: true`; also clear the trees at its doors, (343.7, -2795.8), (341.6, -2800.9), (347.4, -2788.4)). Door at (347.6, -2793.6), facing Broadway. The map has a laundry in this very unit; it gets no name but LAUNDRY.
Open around the clock, all year. Two minutes, as often as one likes. Quest pin at the door. From outside: the only lit shop on Broadway after midnight, cold white light on the sidewalk, steam from a vent at ankle height, and from 25 m the thump of one sneaker in a dryer, 90 to the minute.

## What happens

1. One walks in. Nobody there. A hum in G, twelve top-loaders, ten dryers at the back in two rows, five orange shell chairs bolted to one rail. Single socks on a line under a sign: SOCKS WITHOUT A PARTNER. BE PATIENT. The change machine: OUT OF CHANGE. OUT OF PATIENCE. A board with three cards, others every real day (write nine): PIANO LESSONS. BRING PIANO. / FOUND: 23 SOCKS. NONE OF THEM YOURS. / BAND SEEKS DRUMMER. LAST ONE WENT INTO DRYER 4.
2. No. 7 is running, though the place is empty. The chair in front of it offers "Sit down". `lean` until the round window fills the view; on an upright phone it fits the width.
3. The tube on the ceiling flickers twice and goes out. Only No. 7 glows. The clothes slow down and spread, and a needle with white thread sews around the rim: THE OTHER SOCK.
4. The film: 17 turns of the drum, 5.33 s each, 91 s. The drum has one fin, and every time it sweeps past, that is the cut. The sneaker is the bass drum, so picture and music cannot drift apart. Everything on the screen is laundry.

| turn | picture | sound |
| --- | --- | --- |
| 1 | The title is sewn. | needle ticks |
| 2, 3 | Two red-striped socks on a line, toes touching. The fin passes. One sock, one empty peg, still swinging. | a peg squeaks |
| 4 | He looks down: a sea of blue shirts. | |
| 5, 6 | He puts to sea in a flat cap, a handkerchief for a sail. The waves are shirts, so they wave: cuffs on the left, cuffs on the right. He waves back to every single one. | cloth |
| 7, 8 | A black umbrella opens over the whole sky. A zipper runs across it: lightning. It rains buttons until the cap goes under. | zip, buttons on tin |
| 9 | Down, past mittens swimming in pairs. He looks at the pairs. | |
| 10, 11 | Long johns the size of a whale. The flap at the back comes open, button, button, and swallows him. | pop, pop, gulp |
| 12, 13 | Inside, somebody strikes a match. Forty single socks around a fire, playing cards. Cross-stitch on the wall: WE LIKE IT HERE. They deal him in. He shows them his stripe. An old gray sock with a hole points up, at a grid of light. | match, cards |
| 14 | Up the drawstring and through the lint trap. White. It is snowing lint. | the thump stops, for the only time |
| 15 | Far off, two red stripes. They run in slow motion, miss each other, run on, stop, look round. | the thump, double time |
| 16 | They meet and do the one thing a pair of socks can do: fold into each other, one turn, into a ball. | fwip |
| 17 | The ball bounces three times. The needle comes back to sew THE END, pricks it, and it squeaks. | DING |

5. The light flutters on. The door of No. 7 swings open by itself, warm air comes out, and in the drum lies a rolled pair of red-striped socks. "Take them." From the next visit a card on the board: FOUND: ONE PAIR. THANK YOU.

**Controls.** Walk in, E sits, E leaves, V from behind the chair (4.5 m, the row of machines in view). Buttons on phones, X and Y on a controller. Nothing to press during the film.

## How the film is drawn

- One canvas, 512 by 512, 12 pictures a second, clipped to a circle and bulged a little by the glass; in dark scenes the player's own outline is reflected in it.
- **Cloth must read as cloth at once:** thick outlines whose wobble changes every second picture, few strong patterns (stripe, check, dot, plain blue), never gray on gray, a weave over everything, stitches as motion lines.
- The actors are socks: no arms, no mouth. All feeling is in the bend of the heel, the tilt of the toe and two sewn-on button eyes, one a little loose. Squash and stretch, poses held for 3 to 5 pictures, a small movement back before every jump.
- The last picture before a fin and the first after it share a shape (sail and umbrella, zipper and flap, fire and snowlight).
- Music at 90 beats a minute, 8 beats a turn: reed, plucked bass, brushes that are really the dryer. His theme is in G; its second voice comes only from turn 16 on. `music: 'none'`.

## Journal

`{ id: 'dryer', name: 'Dryer No. 7', xp: 150, x: 345.5, z: -2793.6, look: [349, -2793.6], what: 'The laundry on Broadway is open all night, and nobody is there. Dryer number 7 is running.' }`.
Reward: a gesture, "Sock" (`need: { quest: 'dryer' }`): the figure pulls the striped sock over one hand; the sock talks, looks around, looks at you and squeaks twice. News: ad "LOST: one sock, red stripe. Has a family." head "PAIR REUNITED ON BROADWAY. BOTH WASHED."

## To build, and traps

The row with four fronts: the laundry as a real room of 9 by 14 m behind glass, a shoe repair, a key shop, an empty one with a hand-written FOR RENT. Machines as instances. By day the blinds are half down (SUN FADES COLORS), so it still gets dark for the film.
- The row leaves the map data: run `neighbors` and `fit`, look at the alley side and at the roof from the air.
- The drums turn before anybody goes in; that is what one sees from across the street.
- Film time is the angle of the drum, never a clock of its own; a slow phone skips pictures, not sound.

## Prove it

- Headless: sit, watch, leave at every second, teleport, menu, twice in a row; the pair is taken once; the board on ten days; old save.
- A contact sheet of all 17 turns, twelve pictures each, looked at three times as a critic of animated films would, and corrected each time; the two sides of every cut next to each other.
- Pictures: the shop at 1 am in snow and rain, by day, from across the street, inside, phone both ways. A picture of the film costs less than 3 ms.
- At most 60,000 triangles, 25 draw calls, build under 25 ms.

Order: room, drum and fin, turns 1 to 6 with music, look hard, 7 to 17, gesture, cards. First to go: the three other shops become closed shutters.
