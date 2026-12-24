# Landmarks: Lake View south, the park and the lakefront, Wellington and Diversey

Every landmark of the group was put beside photos of the real place, from the same spot and with the same lens. Whatever fell short was built again. The first session's work was judged the same way; much of it had been drawn without a photo and did not hold.

Pictures: `landmarks-lakeview.jpg` (each place before V2 and now, same camera), `landmarks-lakeview-day.jpg`, `landmarks-lakeview-night.jpg`.

## Scores

0 to 10 against photos, my own judgement. V1 is the score the first session gave to version 1. "Found" is what I gave to the state I took over.

| Place | V1 | Found | Now | Now it is | Still wrong |
|---|---|---|---|---|---|
| vic | 4 | 8.5 | 8.5 | cream arches, black canopy with red lines | |
| briar | 4 | 2 | 8 | the low brick theater, plain and dark | the poster text is ours |
| schubas | 5 | 3 | 8.5 | tied house of 1903 with its globe and stripes, music hall next door | |
| alphonsus | 7 | 6.5 | 8.5 | terrace with steps, clock tower, four gables a side | |
| athenaeum | 3 | 2 | 9 | red brick and stone, glass porch, vertical sign | |
| terracotta | 6 | 3 | 9 | all four houses, 1048 Oakdale with porch and wall | |
| brewster | 3 | 7 | 8 | rough brown granite, black top floor | |
| lathrop | 3 | 5.5 | 8.5 | arcades, banded brick on every block, lawn, playground | the board on the arcade is ours |
| wieners | 5 | 7.5 | 8.5 | brown roof, round sign, pole sign | |
| birds | 6 | 6 | 8 | fence, undergrowth, platform, board between timbers | |
| totem | 4 | 7.5 | 8.5 | colors and wings of the present pole | |
| signal | 6 | 6 | 8.5 | modelled, right size, dark granite | |
| aidsgarden | 6 | 3 | 9 | the cut-out figure traced from a photo, ginkgo grove | |
| alarm | 5 | 5 | 8 | modelled, right way round, four stone pictures | faces are simple up close |
| dogbeach | 5 | 4.5 | 8 | sand that slides into the water, wall with bars, dogs | |
| belmontharbor | 6 | 4 | 8 | the yacht club's two floating houses, where they float | |
| diverseyharbor | 6 | 5 | 7.5 | white clubhouse, blue awning, mast | drive side guessed |
| elks, outside | 7 | 4 | 8.5 | block base, carved bands, pavilions, fence, elks at the gate | the back is guessed |
| elks, hall | 7 | 3 | 8.5 | arches, 24 columns, mosaics, leaded windows, coffers | paintings are our own |
| goethe | 4 | 5.5 | 8.5 | the giant with the eagle, modelled | |
| hamilton | 5 | 5.5 | 8 | gold, right pose, yew and flower beds | |
| dewes | 3 | 6.5 | 9 | two stone porters, mansard, corner tower | |
| northpond | 5 | 5 | 8.5 | the restaurant with its amber doors, Oglesby on the hill | its back is guessed |
| notebaert | 3 | 4 | 9 | entrance on Cannon Drive, butterfly house, ravine, birdwalk | lobby is closed |
| totl | 5 | 3 | 8.5 | 1920 pavilion with veranda and patio | |
| Diversey | 7 | 4 | 8 | station house, lift shafts, platform furniture | |
| Wellington | 7 | 4 | 7.5 | glass hall with art glass, white canopy | stairs to Nelson Street missing |

## What was built, and where

- `src/landmarks/exteriors/`: `schubas.ts`, `row.ts` (Terra Cotta Row), `lathrop.ts`, `garden.ts` (AIDS Garden, benches, globe lamps, rocks, beds, flowers), `totl.ts`, `notebaert.ts`, `bronzes.ts` (Goethe, Hamilton, The Alarm, A Signal of Peace), `dewes.ts`, `lakeside.ts` (dog beach, bird sanctuary, both yacht clubs), `northpond.ts` (restaurant, Oglesby), `clay.ts`. Changed: `facades.ts`, `churches.ts`, `houses.ts`, `statues.ts`, `shore.ts`, `fronts.ts`, `kit.ts` (only additions).
- `src/landmarks/elks/`: rotunda and outside rebuilt; `pen.ts` draws, `eye.ts` leaves out what cannot be seen.
- `src/landmarks/trains/`: `lakeview.ts`, `diversey.ts`, `wellington.ts`. Other stations, tracks and trains were not touched.
- `src/game/places.ts`: new texts for `notebaert`, `dewes`, `northpond`; North Pond is counted from 135 m, not 112 m.

## Good to know for others

- `Clay` (`clay.ts`) models figures: rounded pieces that flow together under one skin. `Kit.slow(key, place, function* …)` runs such work a little per frame while the player is on the way, and keeps the result.
- New surface codes in `src/game/art.ts`: `METAL` 16 (gold, bronze), `MESH` 41, `PLANKS` 42. Three branches had picked the same numbers, and the merge does not notice when they stand in different lines. Free are 17 to 19, then 43 and up.
- A jump to a landmark now waits until it is built on all of its ground (`waits` in `group()`, `kit.ts`). Before, four places vanished for a moment after landing, Theater on the Lake among them. This holds for every group of every builder; landings take no longer.
- `flowers(k, ring, leaf, bloom)` in `garden.ts` makes a flower bed. `g.world.clearing(ring, { earth: true })` turns bare earth into lawn, and keeps yards and their fences out.
- `work(run)` in `tests/sim/boot.mjs` measures work instead of the clock. Suites that measured milliseconds went red on a busy machine.
- The elks lie at the sidewalk now, 15.3 m to either side of the axis. Both can be patted, the southern one has the shiny nose. `tests/sim/halls.sim.mjs` and `tests/browser/halls.cjs` walk there; what they check is the same.

## Decisions

- Outlines and heights are the measured ones. Where a photo and the map disagree about a direction, the photo wins (Oglesby stands about 35° off the mapped base).
- Arrivals moved for 17 places, so that one sees the front and not a tree or a parked car. Both harbors have one now.
- No logos. Names are in plain lettering. Paintings, mosaics and carved bands at the Elks are our own.
- Statues have the size of the originals. Two were 1.3 and 1.4 times too big.
- Signs we added say only what is true. The museum's reads: "Founded in 1857. Burned down in 1871. Here since 1999. So far, so good."

## Tests

Full round on `d8a9080`, the state that has been taken into the common branch: type check clean, data tests 9 of 9, headless 61 of 62 suites without a fault, browser 15 of 16 (halls 18, exteriors 20, places 5, trains 7, trains-way 9, trains-clear 3, trains-cost 3 with both stations added, trains-brown 5, neighbors 37, fit 23, wieners 18, walls 2, stream 4, gpu 3, phone 47).

- `benches` failed then, on the common branch alone as well (a bench at the DePaul student center). It passes now, 14 of 14.
- `sidewalk` passes 14 of 14 or 13 of 14 by chance. It is the open item of the tester, always at (-51, -2226).

After that the common branch was merged twice more. On the state handed in I ran what is near my work: headless `lakeview` 22, `stations` 6, `halls` 36, `fronts` 7, `benches` 14, `visit` 12, `pins` 5 (the last two one merge earlier), browser `halls` 18, `neighbors` 37, `trains-cost` 3 (one merge earlier), all passed.

- `exteriors` fails 1 of 22: "boats: 779 in summer, 559 in winter". It counts every repeated part of the harbor, and the new docks stay in winter. The check has to count boats only. I left it to whoever drew the docks.

New suites:

- `lakeview`: thirteen ways over porches, terraces, bridge, birdwalk and beach, up and back; three modelled statues are finished more than 60 m before one gets there; nothing vanishes after ten jumps; cost of 30 groups. In the browser the heaviest has 66,000 triangles, the slowest (a part of Lathrop) builds in 17 ms at best and 27 ms in the middle of 14 tries on this busy machine, none needs more than 5 draw calls.
- `stations`: nothing drawn in the way of trains or people, every platform reached on foot, pedestrians get past both fronts.

Changed checks: `halls` pats the elk at its new place. `halls` and `neighbors` wait until a person has finished speaking, which is a rule now. `neighbors` also empties the queue of messages before each line: it talked faster than the interface can show, and the tenth message was dropped.

Not tested: a real graphics card, a real phone.

## Wrong or approximate, for LOG.md

- The steel of the L is grey-brown here and ochre in the photos.
- Wellington has no exit stairs to Nelson Street. Lettering at both stations is Overpass, not the real typeface.
- Elks: the back, the text on the pedestals and the end of the inscription outside are guessed. After a jump the hall takes about 85 frames to appear.
- North Pond restaurant: the front follows one photo, the back is guessed. Diversey Yacht Club: known from a small photo from the air and from its bar.
- Museum: a bay window from the architect's drawings is left out, because no photo shows it built. The sunken yard on the east side is approximate.
- Sources disagree whether the Athenaeum opened in 1910 or 1911.
- Faces of the statues are simple from less than two metres.
- Lathrop: every block follows the photos of a few; the play set and the board on the arcade are ours.

## For the lead to decide

1. Steel of the L: ochre as in the photos, or as it is. It concerns the whole network, so I left it. It is the largest difference left at Wellington.
2. At Halsted and Briar the real marker is a gold ring gateway. Ours is a rainbow pylon and belongs to another group.

## Ideas for things to do (nothing built)

- Get warm: from December to March, skate across North Pond to the restaurant. It was built in 1912 for exactly that.
- Birdwalk: up the museum's outside stairs, three birds to find from three spots.
- Who has turned his back on the pond? Oglesby, on the hill.
- The Alarm: find all four stone pictures.
- Terra Cotta Row: match each house with its near twin across the street.
- A stick for the swimmers at the dog beach.
- The museum's lobby as a way through, with the butterfly house at the end.
