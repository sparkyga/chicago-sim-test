# wrigley: Nothing to nothing, and a lever

Branch `claude/v2-wrigley`. A love story between two numbers, told after dark by the hand-turned scoreboard to one folding chair in center field; and a lever at the firehouse behind left field that wakes the North Side.

## A. Nothing to nothing

| part | file (`src/landmarks/wrigley/`) |
| --- | --- |
| chair, quest, news, tee, prompts, cameras, what ends when somebody gets up | `zero.ts` |
| the story: who stands where at every second, lamps, small plates, hands. Worked out from the time alone | `zero/story.ts` |
| the painter: paints only what has changed, 240 small plates, at most 60 in a picture | `zero/plates.ts` |
| hands 6.4 times as large as life, umbrella, the W flag | `zero/cast.ts` |
| chair, blanket, thermos, tag | `zero/chair.ts` |
| clacks, squeaks, belt, organ, rain on tin, halyard, claps | `zero/sound.ts` |

- 113.6 seconds. Ten large slots, under them the lamps for ball, strike and out, under those 30 by 8 small plates. The zero is golden, as the number of an inning that is not over.
- E sits down and stands up, Space claps (it echoes; after THE END somebody in the upper deck claps back, once), V looks from behind the chair.
- By day a tag hangs on the chair, and `later()` asks. While anybody else has the claim `wrigley` the chair is folded at the wall. From the street one hears plates clack at night.
- While it runs: floodlights down to 14 %, both video boards dark, nobody in the seats or on the field, the interface faded out. The seats stay empty until the player has left the park or bats.

## B. It is only the South Side

`src/landmarks/siren.ts`: lever and sign on the stone beside the red gate of Engine Co. 78, the siren on its roof, seven people in bathrobes who come out of five real doors, 23 barks in the order of the ring, three lines, `g.lamps.wake(…, 90)` and `sleep(12)`. 22 to 4 h, one long breath a night (10 hours by the clock of the device); the second pull lights the one dark window over the gate: "We know."

## Decisions

- **The rain.** The brief has every plate blank. The zero stays, and a hand holds an umbrella over it: seventeen seconds of an empty board were dull, and this is the one time somebody is kind to it. RAIN DELAY, 17 MINUTES stands below.
- **Two strikes.** The lamps count: one for the 7, one for the 9. In the rain all seven lamps come on and fall.
- **1945.** The one plate with a G could not be read by anybody. For the same beat a goat now looks out of 32 plates below it.
- **The wave** turns over the whole board as 30 by 8 plates, not only the small ones, or the ten could not be as large as the board.
- Hands come from below, out of the dark part of every slot, not out of the two real openings: those lie in the lower right corner. At most two at once were needed.
- The W flag of the story is larger than the real one and blows toward the chair whatever the wind does. A flag of a real day steps aside for it.
- `win` panes of hand-built houses that are always dark (glass 0x2c353b) light up behind the ring of `g.lamps.wake` as well: one line in `propMaterial`. Without it the houses next to the siren slept on.
- Whoever pulls the lever has their nose to a wall. The view turns to the street by itself in two seconds, unless the player already looks around or walks.
- An open menu holds the siren. Without a claim of its own the talk would run on behind it.
- "Not now": while the siren howls the chair does not begin. The two cannot run at once.
- The trophy is left out, as the brief says.

## Tests

TESTS

## Limits

- Nobody has heard the sounds. They were played into memory and measured: nothing clips, the loudest scene is as loud as an engine nearby, the siren -23 dB where a cheering crowd has -19.
- Phones were an emulated iPhone 13, upright and sideways. On an upright one the 107 zeros are only a pattern; the large plates carry the story.
- The doors on Waveland are drawn over closed ones: a lit frame and a leaf that is suddenly open, with a sound but without swinging.
- While the lights go out again (`sleep`), the dark panes of hand-built houses go by storey and 13 m of front, not one by one.
- The robes are the knee-length coat of `WEAR`, in seven colors.
- 1959, half past ten and five minutes of sirens are in the comments and not told in the game. The people only know what they say.

## For others

- `touch(face, draw)`, `GLOW` in `wrigley/faces.ts`, `DOWN` in `wrigley/light.ts`, `Crowd.away`, `hand.lamp`, the body classes `story` and `still`: described in `docs/building.md` under "Shows and secrets".
- `decalMaterial` takes `lit` as an object too, to be changed later.
