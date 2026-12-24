# West Town

81 buildings by page in `src/world/book/westtown.ts`, 42 drawn whole in `src/landmarks/hoods/westtown-*.ts`, grounds in `westtown-grounds.ts`. Pictures: `hood-westtown-schools-park.jpg`, `hood-westtown-streets.jpg`. Scores are my own, from comparing with the photos.

| Building | Source | What was done | Before | After |
|---|---|---|---|---|
| Pulaski Park fieldhouse, 1419 W Blackhawk | seven photos, nomination for the National Register | drawn whole: roofs of green tile, veranda, dormers, tower, timbered east end, twin gables in the west, loggia, two gymnasiums | 1 | 9 |
| Pulaski Park | two photos, map | bath house, pool with deck, fence and chairs, spray pool, ball field with backstop, two light towers, posts and curb on Noble, garden, benches, picnic shelter, signs | 3 | 8 |
| Rowe Elementary, 1424 N Cleaver | one sharp photo of the front | drawn whole, yard with fence and hoops; sides follow the front | 3 | 9 |
| Holy Trinity High School, 1443 W Division | two photos | drawn whole: stone tower with pinnacles and cross | 3 | 8 |
| Peabody School, 1444 W Augusta | five photos | drawn whole: stone floor, portal, clay parapet | 3 | 9 |
| Near North Montessori, 1434 W Division | one colour photo, one old print | drawn whole: academy of 1892, corner of 1927; the hall beside them is plain and partly guessed | 2 | 8 |
| Rowe Middle, 1420 W Augusta | six photos of the architects | drawn whole: screen, hall, wing | 2 | 8 |
| St. Stanislaus Kostka School, 1255 N Noble | two photos | drawn whole, open below on red columns; north wings guessed | 2 | 8 |
| Northwestern settlement house, 1400 W Augusta | one photo from below | drawn whole; the hall at its left from another photo, the side on Noble guessed | 1 | 8 |
| Old Holy Trinity School, 1125 N Cleaver | one photo from the yard | drawn whole; the front on Cleaver follows the side that is seen | 3 | 7 |
| Lozano School, 1501 N Greenview | no photo found | page, name, flag | 3 | 4 |
| Union hall, 1010 N Noble (Vittum Theater, Noble Street College Prep) | no photo found | page | 2 | 4 |
| Holy Trinity parish hall and rectory, Noble | one photo each | drawn whole | 2 | 8 |
| Priory of St. Stanislaus Kostka | one black and white photo | drawn whole; the colour of the brick is guessed | 2 | 7 |
| Engine Company 30, 1125 N Ashland | one photo | drawn whole | 3 | 9 |
| Polish National Alliance, 1520 W Division | one photo | drawn whole | 2 | 8 |
| White corner, 1550 W Division | three photos | drawn whole | 2 | 8 |
| Glazed bank, tall bank hall, clothing shop of about 1940, Milwaukee at Division | photos from the street and the air | drawn whole, the hall by page with a front | 2 | 7 |
| Row on Division west of the Chopin, four houses | one photo from the air | drawn whole | 2 | 7 |
| Noble Square tower, 1165 N Milwaukee | four photos | page, blank ends by hand | 5 | 8 |
| Wicker Park Place, red house, Lewis Towers, 1521 W Haddon | a building-site photo, a drawing, one street photo | drawn whole; the painted wall of the towers is a picture of our own | 2 | 8 |
| 1110 N Milwaukee and the limestone front beside it | one photo each | drawn whole; which lot they stand on was worked out from the neighbors in the photos | 2 | 7 |
| 1500 W Division, Noble and Milwaukee, Cleaver and Potomac, Cleaver and Blackhawk, 1003 N Ashland | one photo each | drawn whole | 3 | 8 |
| Painted loft with the flag tank, 1735 N Ashland | one photo, text of the architects | drawn whole, murals of our own | 3 | 8 |
| Two showrooms on North Avenue | three photos | drawn whole, without names | 2 | 7 |
| Drive-in, 1333 W North | one photo at night | drawn whole | 2 | 7 |
| Houses on Bosworth, Greenview, Cleaver, Noble, Thomas, Cortez, Augusta, Haddon, Ashland, Elston, about fifty | one photo each, titled with its address, placed by the house numbers of the map | page: storeys, brick, lintels, roof edge, door | 3 | 6 |
| Corners at Thomas and Milwaukee, Haddon and Milwaukee, Blackhawk and Noble, three houses on Blackhawk | one photo each | page | 3 | 6 |
| Hamburger stand of 1937, 1141 N Ashland | one photo | drawn whole, round top with the price | 2 | 8 |
| Tiled hot-dog corner, Ashland and Wabansia | two photos | drawn whole, checks and blue band, without its name | 2 | 7 |
| The Frontier, tire shop and fish restaurant on Ashland | a detail or one photo each | page | 3 | 5 |
| Hotel at Ashland and North | a drawing of its architects | page | 4 | 5 |
| Playgrounds: Montessori, Cleaver, Park 536; Goose Island Overlook | map only | equipment, fence, benches, signs | 2 | 5 |

Were there already and untouched: Holy Trinity Church, St. Stanislaus Kostka Church, Chopin Theatre, Polish Triangle, Salt Shed, Hideout.

Left to the rules, no photo that surely shows them: Mott St, The Ace on Ashland, Home Depot, Ally, the car dealers and works on Elston, the stores on North Avenue and Willow Street, the filling stations. The Fairgrounds of the Salt Shed are a yard, not a building.

Checks: `book`, `fronts` and `parts` pass. `houses` names no building of this part; it fails on 16 places of other parts and on `edge:124`, the works at the edge of the map along Augusta. After the last merge `tsc` reports two unused names in `streetssouth.ts`, which is not part of this work. On foot (a test of our own with the parts of `free`, not `free` itself): 28 blocks of 160 m around everything new, every doubtful place tried, nobody stuck. Over the 6,000 triangles of the brief: Montessori (three mapped buildings) 11,800, Rowe Elementary 10,400, the fieldhouse 9,600, the settlement house 9,400, Holy Trinity High 8,700, the parish hall with the rectory 8,100.

## Lines for LOG.md

- West Town: the backs of most schools, the side of the settlement house on Noble Street, the north wings of the Kostka school and the hall of the Montessori school are guessed from their fronts.
- West Town: no photo was found of Lozano School and of the hall at 1010 N Noble; brick and windows are made up.
- West Town: the brick of the priory behind St. Stanislaus Kostka is brown because the only photo is black and white.
- West Town: the pictures on the walls of the loft at Ashland and of Lewis Towers are our own, others are there in reality.
