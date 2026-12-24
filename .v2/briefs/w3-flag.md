# Builder "flag": It was never a flag

**Owner's wish, in our words:** a few secret quests that show ??? and are found by just playing.

The best idea of the round, and the last one to be built: start when `light`, `houses`, `beyond` and `.v2/briefs/w3-switches.md` are merged, because all of them change this view. It has to be perfect. Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `.v2/briefs/w3-switches.md`, and `w3-flag/` beside this file (`trial.jpg` shows that it holds, `paint.md` how the picture was painted).

Four red neon stars lie on four roofs. Whoever lights them is lifted up at night and sees that the whole North Side is the flag of the city: lake, houses, river, and four stars in a row.

## The four, and an empty one

Flat roofs in one line, 1.4 km apart, halfway between river and lake. On each lies a six-pointed star 12 m across, dead red tubes on a steel frame 0.5 m high, flat like the H for a helicopter, one point due north. Keep what "houses" puts on roofs off a circle of 8 m.

| | x, z | corner | roof y | plate on the switch box |
| --- | --- | --- | --- | --- |
| I | -766, -1917 | Nelson and Racine | 18.6 | 1812. THE FORT. BURNED DOWN. |
| II | -121, -626 | Fullerton and Fremont | 19.5 | 1871. THE FIRE. BURNED DOWN. |
| III | 611, 641 | Menomonee and Mohawk | 19.1 | 1893. THE FAIR. BURNED DOWN. |
| IV | 1318, 1875 | Elm and Wells | 21.8 | 1933. THE OTHER FAIR. MADE MONEY. |
| V | -1547, -3219 | Ashland and Waveland | 20.7 | NUMBER FIVE. TO BE ANNOUNCED. (an empty frame) |

**Found by flying.** Everybody has the jetpack from the first minute. By day the red paint of the tubes reads from 300 m; lit ones show at night from the L and as a red glow in the trees below.

## What happens

1. A gray box with a lever at the edge of the star. "Switch on." The tubes stutter (under three flashes a second), hum and stand. Snow on the roof turns red in a circle of 15 m, as from a lamp.
2. After three seconds light runs across the star once a second, always from one side to the other, like the lights of a runway. It runs toward the nearest star that is still dark. No marker, no text. Whoever flies that way has the next roof under them after half a minute.
3. A lit star stays lit, every night, for good. By day it burns too, only paler.
4. The fourth does not run. It pulses from its points to its middle, like something that wants somebody to stand there. By day: "It hums. It is waiting for the dark." At night (sun below -8°): "Stand in the middle."
5. **The ride**, 40 s, wordless but for one line.
   - 0 to 12 s: the roof drops away. No engine, only wind that gets thinner. Straight up, slow, fast, slow, to 4.3 km (phones with weak graphics 2.6), turning until the lake lies on top of the picture; on an upright phone the row hangs from top to bottom. The lens narrows to about 50° at the end, so that the flag fills the picture and the edge of the map stays out of it. Haze closes in on whatever is not city.
   - On the way the lamps turn, running outward from the four stars at 500 m/s: white first, block by block. Then the river, bend after bend, from Goose Island up to Belmont, light blue. Then the lake along the whole shore. Then, all four at once, the lamps around the roofs: red, each group in the shape of a star 860 m wide.
   - 20 s: a wind goes through it. All the lamps of the North Side swell and sink once, from Irving Park down to Oak Street, like cloth.
   - 24 s: one line, alone, for four seconds: **It was never a flag. It is a map.** Then twelve seconds of nothing. The player may look about by 8° and take a picture (K).
   - Down in six seconds. Everything is orange as always, except for four stars.
6. **The fifth.** On the empty frame a clipboard on a string: "Applications." All crossed out, each in another hand: The atom. / The 2016 Olympics. / The 2016 Olympics. / Deep dish. / My brother-in-law. When ten other ??? of the journal are found (`g.quests` knows which are `secret`) the tubes are there and burn, and the plate says "2026. SOMEBODY LOOKED." with the real year. From then on the flag in the ride has five.

The ride can be repeated at any lit star, at night, as often as one likes.

**Controls.** E at the lever and in the middle; during the ride E "Down" (`keys`, so phones have the button). Jetpack, plane and helicopter may land beside the star. The player's figure stays on the roof; only the camera flies.

## Lamps, not paint

In the trial the red lay on walls, snow and trees, and from above one saw the hard cut in the south. Now: only lamps, lamp heads and their pools change (`g.lamps.paint`). From 4.3 km a lamp is smaller than a pixel: draw all street lamps as points of light of at least 1.6 pixels while the camera is above 400 m, white, blue and red as the map says; the sum of them is the flag. If 200 red points do not read as a star, brighten them before you colour anything else. The river and the first 300 m of the lake may glow softly.
Make the map once, in slices of 4 ms, when the player comes near the fourth star with three lit.

## Journal

`{ id: 'flag', name: 'It was never a flag', secret: true, xp: 400, hint: 'Four red stars on four roofs. All in a row.', what: 'Lit the four stars at night and saw it from above.', steps, count: '2 of 4' }`. The hint shows once a star was seen from closer than 60 m. After the fifth: a tee with five stars (`need: { quest: 'five' }`, a second secret, 200 XP, no hint).
News: ad "STARS, red, four, used once. Will not deliver. Roof access required." head "CITY HAD MAP ALL ALONG."
On the big map the four stars are drawn from then on, small, where they are.

## True, for `LOG.md`

The four dates and what became of them, the long argument about a fifth star. Officially the upper blue stripe stands for the lake and the North Branch together, the lower one for the South Branch and the canal: the reading with our river is ours.

## Prove it

- Headless: any order of the four; the light runs to the nearest dark one; day, night, a spell or a setting that turns night into day during the ride; E, teleport and menu at every second; two sessions; an old save; the fifth with and without every other secret.
- Pictures at 1920 and on a phone both ways, in snow and in July, clear and in haze: the ride at 6, 12, 20 and 30 s; each roof by day from the air, at night from the street, from the L; the city from the ground while the ride is on (nothing red but lamps). A film strip of the ride at 12 pictures.
- Compare the ride with a picture of the flag. Somebody who has not read this must say "flag" within two seconds.
- Cost of the lamps as points; no hitch when the map is made; the ride on a phone.

Order: painting and lamps from above, the ride, the roofs, the running light, the fifth.
