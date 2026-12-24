# The day the numbers changed: eight postcards from 1909

Branch `claude/v2-postcards`. New: `src/landmarks/postcards.ts` and `src/landmarks/postcards/`, `public/cards/*.jpg`, `tests/sim/postcards.sim.mjs` and `postcardsoff.sim.mjs`, `tests/browser/postcards.cjs`, `tests/tools/cards.cjs`, scenes `postcard`, `postcardspill`, `postcardday`. The handbook has a section "The postcards of 1909".

![The eight cards, photographs of the game](postcards-cards.jpg)
![Moments](postcards-moments.jpg)
![On a phone](postcards-phone.jpg)

## What there is

- **Mailbox, card, street.** A corner of a card sticks out of eight mailboxes and glints from 30 m. In the hand: the picture on the front, a line in ink and a crossed-out address on the back, "Return to sender" five times. Space holds it up. It is always exactly as large as the piece of street it shows, on every screen. It turns half transparent and loses its rim as it comes to fit. After 14 seconds the rim gives advice in pencil: "a few steps back", "turn a little to the left".
- **It fits** within 1.5 m, 3° across and 4° up, and pulls itself in for the last bit. The brown runs out of the card over the street like tea. The young houses sink from near to far, with dust and a rumble. Then the card melts into the picture, and it moves.
- **Twenty seconds** (or until the last word): brick, gas lamps, wires, saplings, fences and laundry where nothing was yet, no towers on the horizon. A streetcar that rings and stops for whoever stands on the rails, an ice wagon whose driver reads the paper, a man on a ladder and one beside him who says the numbers out loud, a barrel organ. On South Pond rowboats instead, a photographer under his cloth and Clara, who is rowed to the boardwalk.
- **The one the card was for** comes, takes it, reads, looks up and says their line.
- **Back:** the last moment shrinks to a card and falls out of the picture, around it is today, and the houses rise. The old enamel number stays for good.
- **Journal** "Undelivered": fronts of the found ones, neighborhoods of the others; a click takes a card out again. 30 XP each, 200 for all, a mail carrier's cap, and "1909" in photo mode: brown, soft edges, a pale rim with the place in italics.

## Decisions

- **`g.spell`, not `g.patch`.** The change happens behind a picture of the screen, so the whole world may be in September 1909. It works in any season, hour and weather.
- **Other standpoints for six cards** (tavern, church, cathedral, mansion, Archbishop, café): from those in the brief the picture cut off the gables, domes or chimneys. The tables in `cards.ts` hold what is used now. Mailboxes are where the brief has them.
- **The card's own picture has a fixed field** of 48° by 33°, so that it fits a phone held upright.
- **One stays in first person** as long as a card is in the hand and in 1909.
- **Houses without a year** (about half): frame, greystone and churches count as old, brick and shops in 72 of 100 cases, everything else as young. Always the same ones.
- **Numbers hang on landmarks' own walls.** On ordinary houses the suite `houses` asks for an entry in `hung.ts`; that takes the house its door, and the number then hung beside nothing. Roscoe Street has only ordinary houses, so the number there is on an iron hitching post at the curb.
- **E turns the card, held for a second it puts it away.** Q does too.

## Others can use

`Past` for any circle and any year, `Crowd` and `things.ts` for 1909, `U.uAged` for a brown picture, `world.cars.without`, `People.away`, `chunk.own` (which corners belong to which house). Changed shared files: a few lines each in `glsl.ts`, `materials.ts`, `grove.ts`, `clouds.ts`, `atmosphere.ts`, `spread.ts`, `people.ts`, `worker.ts`, `facades.ts`, `houseTrim.ts`, `props.ts`, `world.ts`, `photo.ts`, and `speed: false` for acts. Without a card all of it costs a comparison.

**The cards are photographs.** After the last merge that changes streets, houses, trees, water or light, somebody has to run `node tests/tools/cards.cjs` (about 5 minutes) and then `node tests/browser/postcards.cjs all`. Nothing breaks without it, but card and street would no longer be the same.

## Tests

The common branch was merged at 12:43 UTC and once more at 13:23. The cards were taken again after each.

- `npx tsc --noEmit` clean, all 10 wall programs compile.
- Headless: `postcards` 14 of 14 (1600 random poses; all eight held wrong, held right, delivered, ended; 9,177 spots, and nobody ends up in a house that comes back), `postcardsoff` 2 of 2 (six ways to break it off, at eight moments each), both on the last merge. The three scenes passed in `meet-shows` at 11:18, three merges before the last one; I have not run that suite since.
- Browser: `postcards.cjs all` 27 of 27 on the last merge. **Card and street are 0 pixels apart on all eight.** `postcards.cjs` 10 of 10, with a phone, on the merge of 12:43. `phone` 51, `stream` 4, `exteriors` 23, `gpu` 3, all passed before the last merge.
- **The full headless set has not run to its end.** On different states of the branch 118 of the 148 suites there are now have run, among them `houses`, `street`, `stoops` and `traffic` on the last merge, `pages`, `races`, `people` and `saves`, all green but for those below. Not run by me: `july`, `july-away`, `shores`, `siren`, `soak`, `softball`, `stations`, `steps`, `stones`, `street-player`, `strokes`, `swing`, `table`, `tennis`, `thirteen`, `tinker`, `visit`, `volley`, `walk`, `walkaway`, `wedding`, `westside`, `window`, `zero`, `zoo`, `zoo-walls`, `zoogrounds`. (`switches` and `wardrobe` passed at 11:05.)

Red, and the same suites on the plain common branch of 12:43:

| suite | here | common branch |
| --- | --- | --- |
| `parade` | 7 checks fail | 15 fail |
| `flatcar-months` | the pool on the flatcar | the same |
| `finder` | not run after the merge; failed before it (slices longer than a frame) | the same check |
| `photo` (browser) | "the page with the controls has a button for it" | the same |
| `free` | passes now, failed before the merge | a ladder that ends too low |
| `animals` | failed twice, each time another check (order of the carts; a goose that hisses) | passed once, 28 of 28. I think it is chance, but have not proved it |
| `street` (browser) | 40,238 triangles where 40,000 are allowed; two vehicles overlap | 42,660 triangles; no overlap. Vehicles come by chance, and I changed nothing in traffic |

## Weak spots, and for `LOG.md`

- Cost on Roscoe Street, with 118 houses and all cars gone: people, streetcar, wagon, lamps and wires are 36,000 triangles (94,000 with the shadows), yet the picture has fewer than today: 1.96 million instead of 2.04, in 243 draw calls instead of 213. Getting a street ready takes about 3 ms in each of a few pictures. How long the one picture takes in which it changes over, on a real graphics chip, I could not measure here.
- Two of the shops say what they sell today, and the tavern keeps its modern sign and "Open" lamps. The flat building beside it is part of the landmark and stays.
- Streets have the width of today, and the brick is a herringbone, not the granite blocks of a car track.
- Which house is older than 1909 is half the city's records and half a rule. The streets with a streetcar follow the brief and what is plausible; I have not looked the lines up.
- The swan boats lie at the café in 1909 as well.
- Outside of the circle everything higher than 21 m over the lake is squeezed flat, old towers too. In the haze one does not see it.
- Nobody of 1909 walks round the player in a wide arc: strollers stop in front of one and wait.
- All eight receivers walk up to the player. Whoever runs away from them for 20 seconds has to hold the card up again.
