# Lakeview East (Broadway, Sheridan Road, Pine Grove, Diversey to Irving Park)

120 pages in `src/world/book/broadway.ts`, 53 of these buildings also carry something made by hand (`src/landmarks/hoods/broadway-*.ts`). Pictures: `hood-broadway-landmarks.jpg`, `hood-broadway-houses.jpg`. Scores are my own, from comparing with the photos.

| Building | Source | What was done | Before | After |
|---|---|---|---|---|
| Chicago City Day School, 541 W Hawthorne | two photos of the lawn side | grey stone front over the brick school of 1970, name, zinc clock tower, pavilion, eave, walk with lights | 2 | 8 |
| Everbrook Academy, 538 W Diversey | two drawings made before the rebuilding of 2019 | wood panels, cream band, tall corner, canopy, name | 2 | 7 |
| Mary Meyer School, 2817 N Pine Grove, and the row to 2831 | no photo; landmark report as quoted in a search: eight greystone houses of 1891 | pages, name plate | 4 | 5 |
| Bel Air Hotel, 420 W Diversey, and 430-432 | two postcards, a street photo | stone floors, rail with urns, pavilion on the roof; page | 3 | 7, 5 |
| Temple Sholom, 3480 N Lake Shore Dr | five photos of 1930, one postcard, survey for the outline | drawn whole over the mapped walls: ring, octagon, upper octagon, roof, doors, forecourt | 1 | 8 |
| Anshe Sholom, 540 W Melrose | one photo in black and white | entrance frame, doors, steps, name, right wing | 2 | 7 |
| St. Peter's, 621 W Belmont, with parish house | postcard, two photos of the doors, landmark report quoted in a search | tower with battlements, porch, two red doors, parish door, sign | 3 | 7 |
| Evergreen Park | Park District text and two photos | playground, fence with two gates, sign, benches | 3 | 6 |
| Pine Grove Apartments, 2828 N Pine Grove | eight photos | ground floor, four turrets, gables, domed hall, paved court | 3 | 9 |
| Willows, Surf Shore, Sheridan Surf, Majestic, Hotel Versey | one to three photos each | fronts or ground floors, canopies, roof sign of the Versey | 3 | 7 to 8 |
| Commodore and Green Brier, Surf St | six photos | pages, fence and gate posts, doorways with names, walks | 4 | 8 |
| Century (Diversey Theatre), 2828 N Clark | six photos of 1928 to 1970, none of today's street level | whole front: arches, columns, finials, south bay | 2 | 7 |
| Laugh Factory block, 3165-3179 N Broadway | one photo of about 1990 | frame, marquee | 4 | 7 |
| 2817 N Clark, 3030 N Broadway, 3531 N Broadway | photos or a drawing | corner of glass; panels and ribbons; arcade and arch | 2 | 7 |
| 3160 N Broadway | five photos of 2025 | five storeys built over the old two of the map | 2 | 8 |
| Chesterfield, 434 W Diversey, 3300 N Broadway | one photo each | tile roof, gables, bay roofs, awnings; the last one page only | 3 | 7, 6, 5 |
| Hawthorne Place, 14 houses | photos of 2014, one each | pages; roofs, porches, dormers, towers of nine houses | 3 | 7 to 8 |
| Meekerville, 8 town houses on Barry, Wellington, Oakdale | text and photos of the National Register nomination (2005), three colour photos | eight fronts drawn whole | 3 | 8 |
| Daniel O. Hill House, 448 W Barry | one photo | roof, porch, carved dormer, chimneys | 3 | 8 |
| Delano house, 510 W Wellington | three photos | bays, porch, name, ivy | 3 | 8 |
| 500 W Barry, Sheridan and Briar, 610 W Surf, 506 W Oakdale, 537 W Roscoe, 523 W Belmont, 649 W Wellington | one photo each | page and the one or two things that make them known | 3 | 7 |
| 44 more apartment houses and town houses | one photo each | page only | 3 | 5 to 7 |

Not touched for lack of a photo: Chabad on Wellington, CVS, Walgreens at Belmont, Wilde, 508 W Diversey, the medical building and garage of Saint Joseph, 3161 N Cambridge. Brewster and Britton Budd belong to towersnorth, Nettelhorst was there.

## For LOG.md: what is guessed

- Temple Sholom: colours (the photos have none), the lamps, and the side toward the alley, which is plain.
- Chicago City Day School: the west wing beyond the photo, and the height of the clock tower.
- Anshe Sholom: the colour of its brick. St. Peter's: the upper windows of the tower; its old pyramid roof is left off because later descriptions only mention battlements.
- Century: what the street level looks like today; the plain north half of the front.
- Everbrook is drawn after pictures from before the work, not after the finished building.
- Meekerville: brick colours of 303 W Barry, 333, 335 and 341 W Wellington (the pictures are black and white).
- Backs and sides everywhere, plants, which windows are lit at night.
- The number of storeys of 510-520 W Wellington's taller part and of 540 W Oakdale, counted in photos that trees half cover.

## Checks

- On the last merge (19:50) `tsc`, `book`, `parts` and `fronts` pass; `skyline` passed at 19:00. `houses` (state of 19:25, before the greystone row) names no spot in this part.
- Two sweeps over the whole map with `gaps`. The second, on the state of 19:25, holds everything but the greystone row, which is pages only: no place without a way out in this part.
- Triangles: Temple Sholom 6,600, Pine Grove Apartments 6,100, Century 4,800, four houses on Wellington Avenue 9,600 together, all others under 5,000.
- `head: 'none'` on the kinds brick, courtyard, greystone and store gives a building coolers under its windows and a stair behind glass blocks. For houses before 1950 take `'brick'`.
