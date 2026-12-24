# Lincoln Park south of Fullerton, west of Halsted

269 pages in `src/world/book/lincolnwest.ts`; made by hand in `src/landmarks/hoods/lincolnwest-church.ts`, `-park.ts`, `-corners.ts` (turrets and bays of pressed metal in `-parts.ts`).
Pictures: `hood-lincolnwest-1.jpg`, `hood-lincolnwest-2.jpg`. Scores are mine, 0 to 10, against photographs.

| Building | Seen in | What was done | Before | After |
|---|---|---|---|---|
| Saint James Church, 2048 N Fremont | parish website, Flickr | drawn whole: portal, tracery, two towers, arms, name board. Height of the tower estimated from a photo | 2 | 8 |
| Saint James School, 2101 N Fremont | one photo of a corner | limestone floor, arched windows, name, doorway; the upper floors are guessed from the heights | 3 | 7 |
| Former Headley School, 2107 N Magnolia | 7 photos | whole street front, cornice, doors, fence | 3 | 9 |
| Saint Teresa, 1033 W Armitage | one photo | drawn whole: concrete porch, cross, sloping church wall | 1 | 8 |
| Rectory of Saint Teresa | the same photo | page and curved gable | 4 | 7 |
| Saint Teresa school wing and parish house | no photo, only the map | pages | 3 | 4 |
| Adams Playground Park | Park District, 8 photos | fieldhouse, water garden, pump house, sand pit, playground, paths, fence, old name board | 2 | 8 |
| Clybourn Park, Privet Park | Park District, few photos | playground in its colours, paths, fence, sign | 2 | 6 |
| The green between Bissell and Sheffield | no photo | three benches | 4 | 4 |
| 1024 W Armitage | 5 photos | turret with dome, bays, pediments | 4 | 8 |
| 1170, 1134, 1130, 1112, 1101 W Armitage | 2 to 5 photos each | turrets, bays, gable, stone door | 4 | 8 |
| 2000-2010 N Clifton | 5 photos | two turrets, bays, arches, white corner | 3 | 8 |
| 907 to 939 W Armitage and 1967 N Bissell | 6 photos | green, blue, grey and mint fronts, mansard, stone tower beside the L | 4 | 8 |
| 901, 924, 934, 948 W Armitage | 1 to 3 photos | turrets and oriels; colours of 948 guessed (one picture from the 1960s) | 4 | 7 |
| 814-816 W Armitage | 4 photos | both houses, the veranda, the canopy, planters | 4 | 8 |
| 808, 850, 852, 856, 825 W Armitage, 2006 N Sheffield, 1008 | 1 to 2 photos | bays, turrets, scrolls | 4 | 7 |
| 1125 W Belden, 1920 N Seminary, 922 W Webster, 962 W Dickens, Willow and Bissell | 1 to 3 photos | turrets, bays | 4 | 8 |
| Armitage Tower of the CTA | one photo | glass cabin under a flat roof | 2 | 7 |
| Schnitzius cottage, 1925 N Fremont | 2 photos | whole front | 3 | 8 |
| Bissell Street landmark district, 2100 block | 9 photos, most without a house number | eight double houses on the west side with their stone, steps and slate towers; pages for the single houses. Which front belongs to which number is guessed except 2116-2118 and, by its height, 2110 | 4 | 8 |
| 2226 N Dayton | 4 photos | whole front with the horseshoe windows | 4 | 8 |
| 954 W Webster, 2149-2159 N Seminary | 1 to 3 photos | gable; white doors | 4 | 7 |
| 850 W North Avenue | 2 photos | drawn whole, no name on it | 2 | 7 |
| 1834-1854 N Clybourn | 5 photos | page, two towers | 3 | 7 |
| Halsted, west side, 1910 to 2206 | street camera 2022, 1 photo | 52 pages, bank at Armitage, cornice of 2002, bays | 4 | 7 |
| Webster, 814 to 1005 | street camera 2022, 10 photos | 44 pages | 4 | 7 |
| Fremont, Dayton, Dickens, Clifton, Kenmore, Bissell | one photo each | single pages; 2102-2144 N Fremont in part after one photo of the whole block | 4 | 6 to 7 |

Not done: Mount Olive Church on Willow (no photograph found; one listing even gives another address), the shops at North and Sheffield, the south side of Armitage west of Kenmore. They follow the rules.

Checks: `book` 4/4, `fronts` 8/8. `houses` 3/4: Saint James School has two outlines and a page reaches one of them, so `src/world/hung.ts` needs the spot [-53.4, -24.1] (`HUNG=1 node tests/sim/run.mjs houses` writes it).
Cost at the most crowded spot (Armitage and Clifton): 52,000 triangles and 12 draw calls of everything by hand in the picture, 21,000 of them from here.
The full sweep with this branch and the common branch of 19:24 UTC finds no place without a way out in this part. It finds four on the Gold Coast side that are not from here: (1855.25, 1619.25), (1802.75, 1281.25), (1189.75, 323.25), (1696.75, 1187.25).

## Lines for LOG.md

- Lincoln Park west of Halsted: the tower of Saint James is 26 m high, 33 m with its spirelet, by estimate from a photograph, the survey only gives the roof. The map draws the church with a block before its front that no photograph shows; it is left out.
- The upper floors of Saint James School are guessed: the only photograph shows its corner on the ground.
- The fronts of the double houses on the 2100 block of N Bissell are after photographs, their order along the street is mostly guessed.
- 1967 N Bissell keeps the old front of the Lindau building; the name itself is not on it.
- The turrets of Armitage Avenue have the colours of photographs from 2006 to 2022, whichever was the newest; some have been repainted since (921 was red until about 2010).
- Street trees right in front of the turrets are left out.
