# Courts, blocks of flats, four-plus-ones

Branch `claude/v2-after-courtyards`. Files: `src/world/build/court.ts` (new), single lines in `look.ts`, `houseTrim.ts`, `facades.ts`, `yards.ts`. Picture: `after-courtyards.jpg`, before and after.

## What there is now

| | Count |
|---|---|
| Large blocks of flats on the map (kind "courtyard") | 914 |
| of these with a court that opens to a street | 146 houses, 158 courts |
| of these 146 with a page | 53 |
| Blocks of 1903 to 1945 without a court | 431 |
| Four-plus-ones by rule | 31 |
| Blocks with tiles at the edge of the roof | 75 |

Only 146 of the 914 have a court. The others are corner houses, six-flats side by side and blocks along the sidewalk. So the job had two halves.

- **Courts.** The outline of the house says where its court is. Its walls are now of the good brick of the front with bands and pairs of windows; before they were common brick with a few windows, some had a wooden porch in them. The entrances lie in the court, on the ground, with the steps inside: one at least on every side and at the end, one more for about every 13 m of wall. The end of a wing has no door any more, but by lot its sun room in the middle. A house can have several courts, one has six.
- **Garden.** Narrow courts have one walk in the middle with ways to the doors, wide ones (17) a walk along each side with a lawn between them and by lot a hedge, a round bed and an urn. Shrubs stand along the walls. Walks are shoveled when it snows. A trunk of the map that stood on the walk moves beside it by about a meter, a walk goes round a shed.
- **Gate.** Two pillars in the brick of the house with a lamp, an urn or a ball on them, some under an iron arch, and the fence of the yard ends at them. Where there is no front yard, the fence stands between the wings (six of ten). It always stands open.
- **Blocks of 1903 to 1945**, with or without a court: stone around the entrance in four forms, windows, bays, edges of the roof and trims by the shares of 69 pages of that time, brown trim on 7 of 100 for brick in two colors. Blocks before 1903 and after 1980 follow the shares of other brick houses.
- **Tiles**, green or red, before the parapet and over the bays: a third of the flat edges of 1913 to 1935.
- **Four-plus-ones**: brick or courtyard kind, built 1960 to 1979, 12.6 to 15.2 m high, twelve flats or more on record. Four floors stand over a low stone floor with dark bays for the cars, some behind a grille, and a lobby of glass with a slab over it. Those with a page keep it.

## What it rests on

- Photos on Wikimedia Commons of 24 apartment houses in Evanston that are on the National Register, twelve of them with a court or half of one, and the text of the register about them (National Park Service).
- The county's pictures from the air of twelve courts on our map: walks, lawns, hedges.
- The pages of the book for the shares. For four-plus-ones what the search itself showed: four floors over a low one with cars and lobby, first built in 1961, then all over Lake View and north of it.
- The street camera does not help: the nearest court is 45 m from a street that somebody rode.
- The best source, the document of the state about courtyard apartments in Chicago (dnrhistoric.illinois.gov), is not on the list. I asked the conductor and have not read it.

## Checks

The suites on the merged state are still running; results follow with the hand-in.

Ten streets: 1,264 k triangles on average against 1,263 k, at most +0.4 % in a view, one draw call more in one of them.

## Weak

- How many courts have a gate, an arch, urns or tiles is a guess. On the pages 13 of 110 name a gate and 8 name tiles.
- 13 courts lie across the edge of a block of the map. They have walls and entrances, but hardly any garden, because the ground beyond the edge is not known there.
- From far away the walls of a court still have the colour of the sides.
- U-shaped houses that the map has as two or three buildings are not found.
- Bays in wide courts are drawn, but one walks through them, as everywhere.
- On the ground nobody parks under a four-plus-one: the bays are dark sheets on the wall.

## Lines for LOG.md

- Courts of apartment houses: outline, walls and doors follow the map, the garden, the gate and the lamps are by rule.
- Four-plus-ones are recognized by year, height and number of flats.
