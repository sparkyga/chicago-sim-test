# Lake View west of Southport Avenue

Scores compare our building with its photograph, out of 10, by the builder's own eye. "Whole" means drawn completely by hand in `landmarks/hoods`, "on walls" means built on the walls of the map with a page in the book, "page" is a page alone.

| Building | Source | What was done | Before | After |
| --- | --- | --- | --- | --- |
| Burley School | seven photos of 2012, history of the school | whole: stone floor, arches, balcony with the name, copper cornice, bays with round windows, garden, sign, shelter of 1916 | 4 | 8 |
| Hamilton School | photo of 1912, facility report of 2023 | whole: scrolled gables, battlements, corner stones, low bays, yard with two playgrounds | 3 | 8 |
| St. Alphonsus School | postcard of about 1910, picture from the air of 2018 | whole: slate roof with dormers, window groups, bays with arched windows | 2 | 7 |
| House of the priests at St. Alphonsus | picture from the air of 2018 | on walls: slate roof, gable toward Wellington, portal | 2 | 7 |
| St. Andrew School | a description only | on walls: brick, portal, name, flag | 4 | 5 |
| St. Andrew Church | photos of 1913, 1961 and today | whole: two bell towers, bowed gable, stone wheel, saints on pillars | 3 | 8 |
| Church of St. Luke | two photos of the outside | whole: shield of stone, corner glass, tower with cross, aisle, lobby, old school | 1 | 8 |
| St. Alphonsus Church | picture from the air of 2018 | long sides changed from stone to red brick (in `exteriors/churches.ts`) | 7 | 8 |
| Covenant church, 3901 N Marshfield (Cuyler Covenant on the map, Resurrection Covenant on its sign) | eight photos | whole: gray clapboards on red brick, pointed windows, corner tower with an eight-sided belfry, red door, brick hall with two piers and a cross | 2 | 8 |
| Zen Buddhist Temple | description by Open House Chicago | page and portal | 4 | 6 |
| Cornelia Avenue Baptist Church | only a photo of 1893; the spire is gone, the laser sees 8 m | sign | 5 | 5 |
| Klein, Merryman, Wieboldt, Wang parks | photos of the playgrounds, Park District | ground, equipment in the right colors, rope dome, sail, animals, signs, fences | 2 | 7 |
| Lincoln Belmont Library | one photo | whole: bands, letters, pillar with the name in its bed | 3 | 7 |
| Marshfield Trust and Savings Bank | four photos | whole: arches, round nose, attic, fire escape; the sculpture before it | 1 | 8 |
| Monastery Hill Bindery | three photos | whole: gables of yellow brick, door of books | 2 | 8 |
| Belmont Theatre | photos of the 1920s to today | on walls: twisted columns, blind arches, urns; new house behind | 2 | 8 |
| Lincoln Theatre building | one photo | page, iron stairs, theater wall, new floors on the roof | 3 | 7 |
| Loft tower at Lincoln and Ashland | seen in the back of two photos | on walls: tower with blind arches, balconies | 0 | 7 |
| YMCA | postcard of 1928 | on walls: stone floor, columns, bands, sign | 3 | 7 |
| Whole Foods | one photo | on walls: corner of glass, doors, name | 2 | 7 |
| Paulina Market, Diner Grill | one photo each | whole | 3 | 8 |
| Burrito House, 3545 and 3547 N Lincoln | three photos | front whole, page for the walls: stepped gable, white bay, green roof with the name | 1 | 8 |
| Stores at 3008 to 3032 N Lincoln, corner house 3000 | one photo, picture from the air | on walls: round windows, curved gables | 3 | 8 |
| 1600 W Belmont | one photo | on walls: black tile with white ornament, the drawing is the one of the main streets' builder. The first version here was wrong: green and gold panels after a photo of another house (5551 W Belmont) | 2 | 7 |
| Dinkel's bakery | photo of the 1990s | page and sign | 3 | 7 |
| 3036 N Lincoln | one photo | page | 3 | 7 |
| Bank at 3335 N Ashland | part of one photo | page and glass drum | 2 | 6 |
| Artis Senior Living | one photo | page and corner block | 3 | 6 |
| Target, 3300 block and 3459 N Lincoln | photos of the 1990s, 2013 | pages | 4 | 6 |
| Stores at 3001 to 3017 N Lincoln | one photo | page: yellow brick, green frames, stepped edge | 3 | 7 |
| 3733 to 3745 N Marshfield, across from Merryman Park | one photo | pages: six wooden houses in their colors | 4 | 7 |
| 1,094 homes | records of the county assessor for 2025: material of the walls, year | pages: 668 of wood that the rules drew as brick or greystone, 70 of brick that were drawn as wood, 356 brick homes built since 1992 that were drawn as old ones | 3 | 5 |

Without a photo or a description, and so left to the rules: Parish of Reconciliation, Rissho Kosei-Kai, the old fire station on Byron Street, the post office, the other banks, and the stores with parking lots along Ashland Avenue.

Checked with the walking player over the whole part, narrow gaps included, in squares of 144 m: no place without a way out. That was before the Covenant church and the Burrito House, whose surroundings were checked again by themselves. It found one trap, a light shaft in the roof of the Lincoln Theatre building, which has a lid now.

## Lines for LOG.md

- Hamilton School, St. Alphonsus School and the YMCA follow pictures of 1910 to 1928. Later changes that no picture shows are missing.
- The colors of brick at Hamilton School, the YMCA and the 3300 block of Lincoln Avenue are guessed: the photos are black and white or tinted. So is the whole of St. Andrew School except that it is of brick.
- Guessed without a picture: the backs of all these buildings, the low hall behind St. Alphonsus School, the heights of the tower at Lincoln and Ashland between roof and top, where exactly the aisle of St. Luke ends, the south side of the library.
- Wood or brick for the homes here is what the county assessor's records of 2025 say, where the city's own records had no material. Colors and shapes of these homes are still by the rules. A house whose wood was covered with brick, or the other way round, can be wrong in the records. The six houses on Marshfield Avenue that a photo shows agree with them.
- `.v2/bin/homes.py` prints the same two lists for any rectangle of the map. In a test on the area west of Ravenswood Avenue, 144 of 406 homes had the wrong material.
- The sculptures of the yearly exhibit change. "Being There" stands where it stood in 2010 and still is on the map.
