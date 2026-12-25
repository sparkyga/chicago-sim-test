# Parks, second night

Pictures: `night-parks-1.jpg` (nine places from the sidewalk), `night-parks-2.jpg` (three playgrounds before and after).

Branch `claude/v2-night-parks`. Code: `src/landmarks/hoods/parks-kit.ts` (pieces), `parks-yards.ts`, `parks-yards2.ts` (playgrounds), `parks-diamonds.ts` (ball fields, turf), `parks-greens.ts` (squares, gardens, woods, dog parks). Suite `yards`.

## How it was checked

Every park of the lists was laid beside the county's photo from the air of spring 2025, those under trees beside the one of 2024 (no leaves yet), at the same scale (`pair`). Outlines were read off the photo in map coordinates and compared again afterwards. Other sources: list of facilities of the Park District and building permits (city data portal).

`air` was wrong twice while I worked: first up to 9 m off in the north, then squeezed by a third from north to south. Both are mended, and all of my own places were corrected and compared a second time. Anything another builder read off a photo between the first and the third version of the tool should be read again.

## What was done

| Kind | Places | What was wrong | Now |
|---|---|---|---|
| Playgrounds of the big park | Cummings, North Pond (Sunshine), Morrie Mages, Roscoe, Telcser, Diversey | one orange sheet, invented castles; three were several times too large | real outlines, paths, curbs, towers where they stand; the one at North Pond is a nature playground without a tower since 2019 |
| Playgrounds of the parks | Adams, Oz, Wicker, Walsh, Dean, Clybourn, Holstein, Ehrler, Jonquil, Weisman, Donahue, South Lakeview, Gill, Chi Che Wang, Bauler, Goudy, Seward, Stanton, Wrightwood, Supera, Schaefer, Hartland, Alcott, Privet, Wood, Klein, Clover, Filbert, Merryman, Wieboldt, Kenmore, Martin, Park 535 | the same stock piece on orange | the same way, 39 in all |
| Diamonds | Holstein, Jonquil, Gill, Wrightwood, Hamlin (4), Oz (3), Seward (2), Stanton (2), Pulaski, Churchill, Trebes, Wicker, South Field (2), clock tower (1) | infields as small polygons, no backstop in Oz and three corners of Hamlin, Wrightwood in the wrong corner of the track | the round bare infields of the city, plate, backstop, benches, chalk; masts where seen |
| Turf | Alcott, Trebes (2024), Newberry | lawn; at Alcott a red track and a court that are gone | turf with lines and goals, roofs for both teams at Trebes |
| Courts | 15 groups | all blue | colors of the photo: red on green, bare concrete, green on red, gray and pink |
| Squares and gardens | Mid-North, Lincoln Central, Armitage and Larrabee, Eugenie Triangle, Space Park, Park West, Dont Fret, Senior Citizens, Rosenbaum Garden | lawn or paving without anything | fountains, brick walks, beds, seats, rocks, a round pergola |
| Woods | Webster Wildlife Site, Park 536 | few trees; Park 536 had an invented playground | 85 and 15 trees, the playground is gone |
| Dog parks | Wicker Park, Churchill Field | lawn | crushed stone, frames of concrete, a tap |

The ground of the 27 playgrounds that still stand by the list `LOTS` (mostly schools): looked at one by one in the photo of 2025. There is no usual color: about a third green, a third blue to nearly black, a third tan or wood chips. Each has its own now (`COATS` in `playgrounds.ts`), and gray green in `classes.ts` is only what is left for places nobody looked at. Two of the 29 were no playgrounds: Drummond has a small turf field with a blue track, St. Andrew half blacktop and half turf. At Clemente the playground stood 30 m from its place. Infields are paler.

## For LOG.md

- Playgrounds, fields and small squares: outlines, colors of the ground and the places of towers, swings and nets are traced from aerial photos of 2024 and 2025. Heights of decks, colors of posts and the kind of small pieces are guessed. So are tiers and jets of the fountains in Mid-North and Lincoln Central Park.
- Plates of Holstein, Oz, Hamlin and Pulaski follow from the backstops in the photo; bases are 18.3 m apart everywhere.
- The city resurfaces its courts now and then: colors are those of spring 2025.
- The turning net of Walsh Park's quest place stands where the real climbing frame is; the quest itself is unchanged.

## Tests

`playgrounds` 2/2: two of its places had failed since before this night, because their steps began at a fence; one tower is turned, and at Burley the fence of before 2023 is gone.
`yards` 7/7 (new: 37 playgrounds, 49 towers up and down, 22 diamonds, a way out of each; until the second hand-in this check did not see fences and backstops, now it does, and all places still pass), `bigpark` 14/14, `courts` 5/5, `book` 4/4, `fronts` 9/9, `visit` 12/12, `both` 8/8, `parks` 30/30, `snowman` 36/36. In `bigpark` the towers of the six playgrounds moved to `yards`, which walks all of them; the one at North Pond is gone because the real place has none. `houses` and `free`: see the hand-in message.
Cost at eight park views: 1,127 k triangles before, 1,134 k after, with the common branch merged; draw calls of the parks alone at Donahue Park 123 before, 124 after.

## Weak

- Park 598: ground broken in October 2024 (Park District), a building site in the photo of spring 2025. No source was found that it has opened. What stands there follows the plan.
- Dad's Park (islands on Clark Street) is missing: there the map has roadway.
- Boulders and shrubs are plain; the pieces of the nature playground are hinted at.
- Zoo, conservatory, harbors, trail and South Pond were compared from above at 330 m a picture only. No differences found at that scale.
- Playgrounds of schools have the right ground, the towers on them are still the stock piece.

## Third hand-in: `benches`

Sheet `night-parks-3.jpg`, photo of 2025 on the left, the game on the right.

- South Pond: three benches of the map were taken away because they stood on the ground below the boards. The photo shows long pale slabs there. They stand on the boards now, and people can sit on them. The third stands about 2 m from its real place, because the bend of the boards lies a little farther out in the game than in the photo.
- The yard `sunshine`: what I had read as a raised water table is flat paving like a sun, with two curved walls to sit on round it. Both benches of the map there are these walls.
- Trebes Park was made anew in 2025: the round bed with the shelter is gone. A fan of concrete with walls, four tables and a bed of young plants lies there now, and a walk leads round the lawn. Chairs, pots, kinds of plants and the bench on the walk are read from above; heights are guessed.
- `benches` names every bench that is taken away, with its reason, and the three past the line. One that is missing without a reason fails, and so does a reason for a bench that still stands. The number of benches drawn by hand is checked place by place. Whoever walks by and stands in the way is waited for. `PART=0/3` takes a third.

Open:

- The infield of Trebes Park is dark red turf in the photo of 2025. The softball game draws tan dirt over it (`src/landmarks/fields`).
- The ice on the North Pond, 15 December to 5 March, lies higher than the boardwalk across it and hides it.
