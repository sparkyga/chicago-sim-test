# Builder "wedding": The wedding on Roscoe Street

**Owner's wish, in our words:** a few secret quests that show ??? and are found by just playing.

A coin left in the rat-shaped print in the sidewalk is answered by a very small invitation. Two minutes, no words, the best set of small actors on the map. Start after `.v2/briefs/w3-kit.md` and `animals`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/landmarks/animals/{beasts,kinds,wild}.ts` (how animals are built and move; take the newest from `animals`), `src/landmarks/exteriors/{acts,parks}.ts` (`rathole`, `ext:coin`), `src/landmarks/musicbox/show.ts` (lens), `src/landmarks/shows/kit.ts` (`Tune`, `organ`).

**True.** People really left coins in the print, and in 2024 a couple really got married beside it.

## Where, when, how found

The print in the sidewalk of Roscoe Street, (-2229, -2590.4). Guests come out of the gangway between the two houses behind it (x -2229.8, z -2593 to -2616), which ends right at the print. After dark (sun below -6°), any season; the print and the coin at any hour.
**Found by** the coin. "Leave a coin" is there already. Ten minutes of play or more after that, by night, a tiny envelope stands in the print, sealed with a drop of candle wax: "Open the tiny envelope." The card fills the screen: YOU ARE INVITED. TONIGHT, AS SOON AS YOU SIT DOWN. BLACK TIE. NO CATS. On the back: PLEASE DO NOT STEP ON THE GUESTS.
Old saves with `ext:coin` have mail at once.

## What happens

"Sit down on the steps" of the house beside the gangway, two metres from the print. The view sinks to 50 cm above the ground and looks closely (lens 38°, 1.6 m away). The street lamp dims a little.

| second | seen | heard |
| --- | --- | --- |
| 0 | Two rows of birthday candles come down the gangway, carried by fourteen rats on their hind legs. | small feet |
| 10 | Two ushers unroll a red ribbon and hold it down with bottle caps. | |
| 18 | The organist: one rat who runs left and right along a harmonica, because the tune needs it. At the high notes he has to jump. | a slow march, out of breath |
| 34 | The groom lies down in the print to try it. It fits. He points at himself, then at the print: Grandfather. All bow. | |
| 44 | The bride, under a paper napkin. Three pups carry the train. The last one trips and is rolled up in it. | |
| 58 | The officiant, very old, a bottle cap on his head, makes a speech. | Squeak. *Squeak?* Squeak. (everybody cries) |
| 72 | The ring: your coin, polished, rolled in by two. Far too big. They think. They lay it flat, and the couple dances on it while it spins. | a coin turning, like a music box |
| 88 | At the end of the gangway, two green eyes. Fourteen candles go out at once. | silence |
| 94 | A cat walks slowly down the ribbon, stops in front of them, and puts down a parcel with a bow. It nods. It leaves. | one step at a time |
| 104 | Candles on. Each guest throws rice: one grain each. | |
| 114 | They go. The smallest pup comes back and puts something down by your shoe. | |

If one gets up, everybody freezes; three seconds later the street is empty. Sit down again, and it goes on at the last scene: "They will wait."
Whoever wears a dark top hears one more squeak of approval at the door. (The invitation said so.)

**Afterwards.** The coin in the print has tiny scratches. In snow there are shoveled paths ten centimetres wide from the gangway to the print, by day too, **also before the wedding**: a good reason to look twice. On some nights the couple comes by with a pram made of half a walnut, and nods.

**Controls.** E sits, E gets up, V is not offered (there is one right view). On phones "Get up".

## Journal

`{ id: 'wedding', name: 'The wedding on Roscoe Street', secret: true, xp: 200, hint: 'There is mail. Very small mail.', what: 'Best guest at a wedding you cannot mention.', steps: ['You are invited. Sit down on the steps after dark.'] }`. Hint after the coin.
Reward: a bottle cap to wear as a hat, slightly too small. News: ad "HARMONICA wanted, any size, will be played on foot." head "WEDDING ON ROSCOE. GROOM RESEMBLES GRANDFATHER."

## To build

- **One rat that stands on its hind legs**, about 350 triangles, with arms, a tail that balances, ears and whiskers that move, and a face for candlelight; sixteen of them as instances or one skinned mesh each, sizes 0.55 to 1.1, ten clothes: bow tie, napkin veil, cap, apron, two medals on a ribbon. Moves by hand: walk upright (short, busy, bodies swing), carry, unroll, run along, jump, lie down, bow, trip, speak, weep into the tail, roll a coin, dance, throw, freeze. The dance (16 s) and the organist carry the show: twelve pictures a second drawn out by hand would be right, not smooth sliding.
- Candles: small flames that flicker, one soft light that moves with their middle, warm rims on fur and faces; the walls of the gangway glow. When they go out: only the lamp far away and two eyes.
- Props at true size: harmonica 10 cm, bottle caps, ribbon, coin 24 mm, rice, napkin, parcel (a cheese rind, seen when the bow comes off).
- The march: original, for a harmonica that is played by running: two notes at once, small gaps where he turns, 72 beats a minute, one wrong note on the highest place that he goes back to correct. The dance: music box, thirds, slows down as the coin does.
- The cat: from `animals` if there is one, else one of 900 triangles with a slow, heavy walk. It is the only big thing in the scene.
- Steps of the house: a seat; the parked cars in front of the print stay out (`clearing` with `cars`, 9 m), so that the lamp reaches it.

## Traps

- Sixteen small dark animals at night: light on the faces first. If a still picture of second 40 does not make one smile, nothing else matters.
- Ordinary rats, squirrels and pigeons stay 15 m away; nobody walks through (walkers wait at the corner or cross over; `street` has a way to hold them).
- Snow and leaves: the ribbon lies on top, the shoveled path is a dip in the drift, 10 cm wide.
- At 50 cm above the ground one sees the sidewalk from very near: its slab, joints and the print need detail for that view only.
- The street outside is real: no house numbers in the picture.

## Prove it

- Headless: coin, ten minutes, envelope, sit, up at every second and on again, teleport, menu, daylight in the middle, season change; it runs once, afterwards the pram on one night in five; old save with and without coin.
- `animals`, `zoo`, `exteriors`, `street` still pass.
- A contact sheet with a picture for every four seconds, three rounds of strict corrections; strips of walk, organist, trip, dance, cat. In dry weather, snow and rain; phone both ways (upright: the middle of the action stays within the width).
- At most 30,000 triangles and 14 draw calls during the show, nothing by day but the print.

Order: rat and light, procession, organist, couple, dance, cat, props, envelope, shoveled path, cap, pram. Leave out from the end.
