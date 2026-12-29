# Lakeview East and Lincoln Park north of Fullerton, the polish round

Picture: [before and after](polish-broadway-1.jpg), twelve places, before on the left.

| Place | What was wrong | What was done |
|---|---|---|
| Large plain buildings, both parts | some 220 without a page, blank side walls where they stand free, one front repeated over 50 to 100 m | a page each: storeys and court from the survey and the picture from the air, year from the records, use from the permits; `round` where no neighbor hides the sides, `type` for what was built since 1950 |
| Substation on Clybourn Avenue at Wrightwood | a lawn and a house of flats: the tiles do not have the building | drawn whole after the picture from the air: brick house with coolers, wall, yard with steel frames and transformers |
| Costco, Menards, Jewel, Trader Joe's, the storage house on Clybourn | walls of 100 m without a door, names of invented shops | canopies, entrances and piers where the picture from the air shows them, one name each; cars on the roof at Diversey |
| 2401 to 2447 N Clark | one cream wall over eight shops | eight fronts with an edge of the roof of their own |
| Deming Place at the gardens, Hermitage, Greenview, Wayne, Ashland, Surf | town houses drawn as one long block of flats | rows of houses: door, step, bay, parapet for each |
| 20 blocks of flats from Bosworth to Pine Grove | grids of windows | balconies, bays, doors, canopies from one table (`hoods/lincolnnorth-flats.ts`, one line a front) |
| Home improvement store on Halsted | bands of plain teal | red band with departments, posters, white doors, after the street camera |
| Everbrook Academy, No. 508 Diversey | grey plates for windows | something to see behind the glass |
| Barry Avenue at Broadway | a garage on the sidewalk | tables behind a low rail, as in the picture from the air |
| Garages on Clark, Orchard and of the hospital | no way in | fins, a stair of glass, an entrance |
| 3000 N Lake Shore Drive, Saint Joseph Hospital | a slanting shed; shops under a ward | flat roofs; no shops |
| 2737 N Hoyne, the new house of Lathrop Homes | drawn like the houses of 1938 | a page of its own |
| 2345 to 2375 N Lincoln toward Fullerton; 2437 N Southport; the foot of 3150 N Lake Shore Drive on Sheridan; 2746 N Clybourn | a warehouse wall with an old advertisement; 100 to 150 m without a door; one nail salon as large as a block | shops behind black frames; doors; a row of shops |
| 615 W Wellington | the steps covered the public walk | two low steps, the walk is free |
| Roofs | dark on every page that did not say otherwise | 680 roofs in the colour that the picture from the air of 2025 shows: most are white. `.v2/bin/roofs.py <book file>` does the same for any other part |

## Sources

No photograph of nearly all of these buildings is open to us. The pages say so: outline, height, year, use, roof and court are known, brick, windows, doors and balconies are guessed after the year. Seen on a street camera of October 2022: the store on Halsted, 1300 W Schubert, 2636 N Lakewood. Trader Joe's follows the page of the works that cast its slabs. The parks were held against the pictures from the air and left as they are.

## Checks

Triangles on six streets of these parts: 1,094 k before, 1,097 k after, draw calls one or two more. On 8e2479f5: `book` 8/8, `near` 8/8, `fronts` 9/9, `papers` 33/33, `visit` 12/12, `free` 11/12 (one player on foot at 1245.7, 935.5, Old Town, not from here). `houses` 3/4 on 245ea631: `hung.ts` lacks three spots (-2269.4,-1252.8; -1088.2,-690.4; 881.3,-2174.1), which its next making adds.

## Weak

- The low open floor of the "four plus ones" belongs to houses without a page. A dozen of them therefore have none and keep dark roofs.
- Invented shop names repeat across these parts (a hairdresser seven times); that comes from the rule.
- Side streets and side walls of houses by rule: long fronts without a door (Racine at 2450 and 2620, Orchard at 2533 and 2845), blank walls above lower neighbors (Ashland at 2420).
- St. Peter's on Belmont: the landing before its red door stands a little into the walk; one can pass.
- 524 W Briar has a red roof where only its rim is red.
- Still by rule: 313 larger houses in Lincoln Park north (a dozen of them on stilts, most of the others old houses of three flats) and 35 in Lakeview East, by `plain.py`.

## For LOG.md

- Guessed: all walls of the substation on Clybourn, everything but the plan of Costco, Menards and Jewel, where the balconies and doors of the flats in `lincolnnorth-flats.ts` are.
