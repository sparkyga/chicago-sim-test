# Goose Island, the river and the Clybourn corridor

Pictures: `hood-gooseisland-1.jpg` (streets), `hood-gooseisland-2.jpg` (river and island). Scores are my own, 0 to 10, against the photo named. "Before" is what the rules drew.

| Building | Source | What was done | Before | After |
|---|---|---|---|---|
| Saint Josaphat, Southport and Belden | eight photos on Wikimedia, 1913 and 2021 | front, two towers with copper spires, rose window, porch, red roof, side walls by hand | 1 | 9 |
| Saint Josaphat School and its newer wing | one photo on Wikimedia, from the side | front by hand, canopy between the two, page for the wing | 4 | 7 |
| Priests' house beside the church | none, only its place | page, brick like the church | 4 | 5 |
| Theatre School, Fullerton and Racine | one photo of the architects | drawn whole: overhanging box with the blue window, glass corner | 2 | 8 |
| 1237 W Fullerton | the same photo, and one at street level | drawn whole: glass between black slabs, free steel frame, wooden shade | 2 | 8 |
| 1515 W Webster | six photos of the owner | drawn whole: two bars of glass with waving fins, hall with crossed bars, grass on the roof | 1 | 9 |
| Webster Place | two photos of a news site, one aerial | low floor, upper storey with the cut corner, cinema entrance; parking deck by page | 3 | 7 |
| The Ludlow, 2032 N Clybourn (landmark) | two pictures | all walls by hand | 4 | 8 |
| Southport Lofts, 2061 N Southport | one picture (a rendering) | all walls by hand | 4 | 7 |
| Horween Leather, 2015 N Elston | one photo of the sign and the brick | page, sign | 4 | 6 |
| Facets, 1517 W Fullerton | one photo of the front, seen steeply | grey front, marquee, posters of our own | 1 | 7 |
| Fullerton Lofts beside it | the same photo, cut off | page | 5 | 6 |
| Liars Club, 1665 W Fullerton | one photo and a written description | page, yellow brick ground floor, glass blocks, door | 3 | 7 |
| Clover Park | three small photos, page of the Park District | play frame with fir trees, gaga pit, two baskets, fence, sign | 3 | 7 |
| Wrigley Global Innovation Center | four photos on Wikimedia | page, lantern by hand | 3 | 7 |
| 1315 N North Branch | one photo of the entrance | page, canopy, garden walls, painted wall of our own | 4 | 7 |
| 900 N North Branch | two photos on Wikimedia | page | 5 | 7 |
| Storehouse, 1015 N Halsted | one photo of the owner | page, painted south wall with a picture of our own | 4 | 7 |
| Stone yard south of the island ("Yard 32") | photo from a boat, 2024; belts and walls on the map | heaps, belts, steel wall, two barges, tug | 1 | 8 |
| Yard for sand upstream of it | map; a corner of one photo | bins, belts, mixing tower | 1 | 6 |
| 1229 N North Branch, nursery school at 2230 N Dominick | written descriptions, no photo | pages | 3 | 5 |
| 1111 N Cherry, 908 and 909 W Bliss | one aerial photo of a television station, 2024 | pages | 3 | 6 |
| Power station, 1110 N North Branch | map (every busbar and transformer), one aerial photo of a television station | lattice portals, bars, three transformers by hand; the grove that the survey saw there is gone | 0 | 7 |
| 900 W Division, 1111 W Division | no photo, only their use | pages: no flats, no shops | 2 | 4 |

## Second round: pages in bulk

About 50 more pages for shops, banks, stores, workshops and homes with a name. For none of them was a photo found. What they say comes from the map (storeys, year, height), city pages and sales listings: Thomas School, 1445 W Belden (1889), Fullerton Court Apartments (1981), the bank house at 1640 W Fullerton (2004, two storeys), Clybourn Center and Clybourn Commons, St. Mary's Home (two storeys), the city drop-off for household chemicals (a city page calls it the blue building). **All other colours and kinds of brick are guesses in the manner of the year.** They are there so that a bank from 2004 does not look like a tavern from 1900, not because they look like their photographs. My score for them: before 3 to 4, after 4 to 5, and none can be checked against a picture. The one exception is the hall of the Wrigley laboratory at [-489, 1275], which is in a photo on Wikimedia: 7.

I looked at 42 more large halls without a name on Goose Island, Mendell, Clybourn and Halsted. Most of them already look like workshops under the rules, so they got no page. Three did: 1200 N North Branch, and two workshops on Shakespeare Avenue that were drawn as homes.

## Guessed (lines for LOG.md)

- Goose Island and Clybourn: about 50 shops, banks and workshops have the right number of storeys and the right age, but guessed colours.

- 909 W Bliss: six storeys are estimated from its height; the photo shows only a corner of its walls.
- Goose Island: the colours of 900 and 1111 W Division and 1229 N North Branch are guesses; only use, year or number of storeys are known.
- Saint Josaphat: heights are measured in a photo of 1913 against the mapped width of the front (towers 31 m, spires 40 m). The figure in the niche and the glass of the rose are simplified.
- The Theatre School and 1515 W Webster: floors are taken from photos, the back sides are invented.
- 1237 W Fullerton: the south side is invented.
- The Ludlow: the photo shows the wall to the southeast; the other walls repeat it. A fourth storey in the middle of the Clybourn front is missing.
- Webster Place looks as it did before the clinic moved in; no photo of the finished rebuilding was found.
- The map had a tower at [82, 2492] and a shed at [-88, 2374] in the stone yards. The 2024 photo shows no tower, so both are taken out. If the tower is real and newer than the photo, take out the loop with `lowerFar` in `hoods/gooseisland.ts`.
- Barges, tug and heaps lie where similar ones lie in photos of 2014 and 2024, not where they lie today.

## Left to the rules

The city fuel station and the large halls without a name.

## Checks

- `book`, `fronts` and `river` pass on the last state. `houses` fails, on places of other parts only.
- Triangles from close by: Saint Josaphat about 10,000, 1515 W Webster 7,300, the power station 7,200, the stone yard with its boats 6,700, Southport Lofts 6,300, the Ludlow 6,000, everything else measured under 5,500.
- Nobody gets stuck: in the first round walkers sent from doubtful spots around thirteen of these places got back to the street, except one spot south of Webster Place (the same with these buildings switched off) and one in the garden of St. Mary's Home, which is untouched. The power station was built later and was not walked; its legs, transformers and walls stand at least two metres apart and there is no fence.
- The whole `free` suite was not run.
