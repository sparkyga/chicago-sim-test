# Courts, blocks of flats, four-plus-ones

Branch `claude/v2-after-courtyards`. Files: `src/world/build/court.ts` (new), lines in `look.ts`, `houseTrim.ts`, `facades.ts`, `yards.ts`, `fences.ts`. Picture: `after-courtyards.jpg`, before and after.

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
- **Garden.** Narrow courts have one walk in the middle with ways to the doors, wide ones (17) a walk along each side with a lawn between them and by lot a hedge, a round bed with an urn, or the basin of an old fountain with flowers in it. Shrubs stand along the walls. Walks are shoveled when it snows. A trunk of the map that stood on the walk moves beside it by about a meter, a walk goes round a shed.
- **Gate.** Two pillars in the brick of the house, tall with an iron fence or short with a low wall, and on them a lamp, an urn or a ball. Some of the tall ones carry an iron arch. The fence, wall or hedge of the front yard ends at them; where there is no front yard, it stands between the wings (in three of four courts). The way in is always open.
- **Blocks of 1903 to 1945**, with or without a court: stone around the entrance in four forms, windows, bays, edges of the roof and trims by the shares of 69 pages of that time, brown trim on 7 of 100 for brick in two colors. Blocks before 1903 and after 1980 follow the shares of other brick houses.
- **Tiles**, green or red, before the parapet and over the bays: a third of the flat edges of 1913 to 1935.
- **Four-plus-ones**: brick or courtyard kind, built 1960 to 1979, 12.6 to 15.2 m high, twelve flats or more on record. Four floors stand over a low stone floor with dark bays for the cars, some behind a grille, and a lobby of glass with a slab over it. Those with a page keep it.

## What it rests on

- Photos on Wikimedia Commons of 24 apartment houses in Evanston that are on the National Register, twelve of them with a court or half of one, and the text of the register about them (National Park Service).
- The county's pictures from the air of twelve courts on our map: walks, lawns, hedges.
- The pages of the book for the shares. For four-plus-ones what the search itself showed: four floors over a low one with cars and lobby, first built in 1961, then all over Lake View and north of it.
- The street camera does not help: the nearest court is 45 m from a street that somebody rode.
- The register document "Chicago Courtyard Apartments" of the state office (dnrhistoric.illinois.gov), one request, allowed by the conductor. It says: entrances at the level of the ground, one stair for each tier of flats; stone around the doors; low walls with short pillars and planters as the simplest way in, iron fences between tall pillars as the next; paths, lawn and beds in every court; fountains now and then, some of them planters today. It gives no shares.

## Checks

On commit 66dc49c7, merged with the common branch at 760bbfeb (cars, winter, shops): `tsc` clean, `stoops` 5/5, `yards` 7/7, `fronts` 9/9, `visit` 12/12, `papers` 33/33, `steps` 122/122, `book` 8/8. One merge earlier (6967f7d2): `free` 12/12, `passersby` 17/17. Two merges earlier (48e585a9): `houses` 4/4; it runs again on the last state.
- `walk` is 8/9: at 3035 north on Southport Avenue a third front stands out farther than the route says. The common branch at 7df39ed7 has the same red line without this work.

The numbers below are from 6967f7d2 against the common branch at 7df39ed7.
Ten streets: 1,264 k triangles on average against 1,262 k, at most +0.6 % in a view and one draw call more. In the run over all ten the view on Pierce Avenue had three more, measured alone 159 against 159.

## Weak

- How many courts have a wall, a fence, an arch, urns or tiles is a guess. On the pages 13 of 110 name a gate and 8 name tiles.
- 13 courts lie across the edge of a block of the map. They have walls and entrances, but hardly any garden, because the ground beyond the edge is not known there.
- From far away the walls of a court still have the colour of the sides.
- U-shaped houses that the map has as two or three buildings are not found. Half courts on narrow lots are left out: about twenty houses have the outline, but on the county's pictures of eight of them the gap was mostly a plain gangway.
- Bays in wide courts are drawn, but one walks through them, as everywhere.
- On the ground nobody parks under a four-plus-one: the bays are dark sheets on the wall.

## Lines for LOG.md

- Courts of apartment houses: outline, walls and doors follow the map, the garden, the gate and the lamps are by rule.
- Four-plus-ones are recognized by year, height and number of flats.
