# wedding: The wedding on Roscoe Street

Branch `claude/v2-wedding`. A secret: whoever leaves a coin in the print gets very small mail, and after dark a seat on the step of the brown house. 136 seconds, no words, 21 rats, one cat.

![Every four seconds](wedding-sheet.jpg)
![The groom tries the print, the dance, the cat, the last one](wedding-moments.jpg)
![Upright on a phone; snow and rain; the shoveled path](wedding-phone-weather.jpg)

## What there is, and where (`src/landmarks/wedding/`)

| part | file |
| --- | --- |
| quest, mail, seat, getting up, lights, news, hat | `../wedding.ts` |
| who is where and does what at any second | `plot.ts`, `walk.ts` (feet), `score.ts` (march and waltz) |
| the rat: 25 bones, sixteen kinds of clothes, legs and arms that reach | `rat.ts`, `flesh.ts`, `skin.ts` (fur, paper, metal, wax by candlelight) |
| candles, harmonica, coin, parcel, ribbon, train, the slab with a real hollow | `props.ts` |
| all of it together, and the cat | `stage.ts` |
| the lens, the sound, the card, the envelope | `camera.ts`, `sound.ts`, `card.ts`, `envelope.ts` |
| shoveled path, scratches on the coin; the pram | `path.ts`, `pram.ts` |

The cat is a new kind of city animal (`cat` in `animals/beasts.ts` and `kinds.ts`), in black tie: white shirt front, white gloves. It walks with the common engine and is in no list of animals to spot.

## How it plays

Coin, ten minutes of play, an envelope of 4.4 cm in the print after dark. The card is held before one's eyes, Space turns it over. Then "Sit down on the step". Procession, ribbon, organist, the groom and his grandfather, the bride and three pups, the speech, the ring, the dance, the cat, cheese, rice, and the smallest pup with a bottle cap. Whoever gets up is stared at for three seconds, then the street is empty: "They will wait." The next time it goes on with the scene one left.

## Decisions

- **Sizes.** Rats of 9 to 20 cm, so that a coin of 52 mm can be a ring far too big and a floor just big enough. The harmonica is a bass harmonica of 26 cm; on one of 10 cm nobody has to run.
- **The print is 30 percent smaller than before** (`exteriors/parks.ts`), by day too. It was 48 cm long, and the groom has to fit.
- 21 rats and not 16: fourteen carry candles, and seven have something else to do.
- Cuts between places instead of one view. From the step alone the row in front hides everything behind it. All places are on the side of the step or in the aisle.
- Movement is smooth and not twelve pictures a second: beside a moving lens and a cat that walks smoothly, twelve looked like a slow computer. The organist and the dance go from pose to pose by the beat.
- The bride turns once beside the coin, under a raised arm. On the coin her napkin went through the groom.
- He plays it twice. The second time the high note is right.
- The parcel is opened after the cat has gone.
- Old saves with the coin have mail at once. The wedding is held once; the pram comes on one night in five.
- The door of the house has its number on it, as all houses here have. It is not in any picture of the show.

## How it was tested

- `tests/sim/wedding.sim.mjs`, 40 checks, 18 s. The plot by itself, 8,160 moments: a foot on the ground moves at most 0.44 mm a frame, nobody walks through anybody (this found that all guests left in one heap), for each of 37 notes the organist stands on the key, both dance on the coin, fourteen candles go out in one moment. Then the way there from coin to seat, getting up at 23 different seconds and going on, teleport, sunrise, another act and walking away at two seconds each, a menu, a change of season, all of it to the end, the pram, the cost.
- `meet-shows` has `weddingcard`, `wedding` and `weddingcat`: 5 of 5 for these three.
- With the common branch at `ed4bba0a`: headless `animals` 28, `zoo` 3, `gaits` 12 (with the cat), `parks` 30, `kit` 67, `wardrobe` 11, `pins` 5, `fronts` 7, `visit` 12, `people` 5, `houses` 4, `seats` 5, `saves` 10, `pages` 13, `art` 15, `memorials` 21, all pass. Browser `animals` 12 and `wardrobe` 4 pass; `exteriors` was cut off by my limit of 400 s after 16 checks, all of them passed (the coin at the print among them); the rest of it I have not seen.
- Three suites are red. `green` (10 of 12) and `benches` (13 of 14) fail on the common branch without this work too, with the same numbers. `street` is 9 of 10: vehicles touch at three places in one run and at two others in the next, all of them more than 2 km from here. I did not run it on the common branch; the report on animals says the same of this check.
- After the last merge: types, data 15, `wedding` 40, `meet-shows` 5 for these three, and three pictures in the browser. The other suites were not repeated on it, and the full headless set was not run.
- 28,355 triangles and the cat (about 1,200), 7 draw calls and one of the animals. 0.23 ms a frame in Node. By day only the print, the scratches and, in snow, the path.
- Looked at: five rounds of contact sheets, strips of organist, dance and cat, clear, rain and snow, phone upright and sideways with its buttons.

## What is wrong or approximate (for `LOG.md`)

- **Nobody has heard it.** Sounds were rendered and measured only: harmonica about -35 dB, music box -34, the game's own step -39.
- Rain and snow stop while the candles are out: the darkness is a room, and it does not rain in rooms.
- The veil and the train are two pieces of paper. Where they meet one sees it when the bride stands close to the lens.
- Paws hold what they hold by place, not by fingers.
- In the dark a rat that runs away reaches 1 cm too far with a leg for a moment.
- Strollers and cars within 17 m are gone 0.9 s after one has sat down, when the lens looks the other way.
- On an upright phone the lower third of the picture is mostly sidewalk.
- Not tried on a real phone.

## What others must know

- `HUSHED` (`animals/land.ts`), `SHRINE` (`exteriors/parks.ts`): see `docs/building.md`, "Shows and secrets".
- Parked cars are kept out of 12 m of curb in front of the print, small plants out of the way from the gangway.
- `houses`: the show needs the gangway at x -2229.8 between the two houses, and the step of the brown one. If walls or doors there move, look at `STEP` in `wedding.ts` and at seconds 2, 45 and 130 with `.v2/tools/wedding/look.cjs`.
- Tools in `.v2/tools/wedding/`: `look.cjs` (the show at any second, in any weather and size), `studio.cjs` (one rat without the game), `hear.cjs` (the sound as a file).
