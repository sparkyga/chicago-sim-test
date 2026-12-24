# Towers around the park, Fullerton Avenue to Oak Street (towerssouth)

The towers east of x 1450 and south of z 990 went to the Gold Coast builder. What is left are about 50 tall buildings, from Fullerton Parkway and Lincoln Park West over Clark, Wells and LaSalle to Oak Street. 41 pages in `src/world/book/towerssouth.ts` (39 for buildings of the list, two for neighbors that touch them), 14 drawings by hand in `src/landmarks/hoods/towerssouth.ts`. James House and Hotel Lincoln have their pages in `oldtown.ts`.

Pictures: `hood-towerssouth-before-after.jpg` (pairs, before on the left), `hood-towerssouth-near.jpg`. Scores are my own, 0 to 10, beside photos. Nobody else has judged them.

| Building | Source | What was done | Before | After |
|---|---|---|---|---|
| Belden-Stratford, 2300 Lincoln Park West | four photos | cream walls, slate mansard with round-headed dormers, cornice, tall arched windows, entrance with glass canopy in the court | 2 | 8 |
| Hemingway House, 1850 Clark | five photos | the survey had two towers, there is one: built by hand, with steps, dark window strips, cream corners, bands to the park, pool, name on the brick | 1 | 8 |
| Eugenie Terrace, 1730 Clark | three photos | white piers, dark glass, rim that swings around the roof terrace | 2 | 7 |
| 2020 Lincoln Park West | two photos | pale grid, columns of half round balconies | 2 | 7 |
| 2150 Lincoln Park West | one photo | tan brick, white top and base, arches at the street | 3 | 8 |
| 399 Fullerton | two photos | red brick, two green copper mansards | 3 | 7 |
| 2314 Lincoln Park West | three photos | blank pale sides, balconies to the park | 2 | 7 |
| 2130, 2140, 2144 Lincoln Park West | one photo | brick colours, gables on 2130 | 3 | 6 |
| 345 Fullerton | three photos | dark glass in a grey grid | 1 | 7 |
| 411, 415 Fullerton | one photo from the air | cream and tan brick | 4 | 6 |
| 2000 Lincoln Park West | two photos from far away | cream stone | 3 | 6 |
| 1960 Lincoln Park West | one photo from far away | pale cream grid | 2 | 5 |
| 1936 Clark | one photo from the air | yellow brick, white trim | 2 | 7 |
| 1920 Clark | one photo from the air | pale pink, blank sides | 3 | 7 |
| Kennelly Square, 1750 Wells | three photos | tan panels in a white frame | 3 | 7 |
| Eugenie Square, 1660 LaSalle | four photos | buff mullions and dark glass | 2 | 6 |
| Americana Towers, 1636 Wells | three photos | white, blank north and south walls | 1 | 7 |
| Webster Square, 540 Webster | two photos | red-brown brick, white cornices | 1 | 7 |
| North+Vine, 633 North | one photo | tan brick, large windows | 1 | 6 |
| Flannery Apartments (2) | three photos | orange-brown brick | 3 | 6 |
| 1309, 1225, 1212 Wells; 1212 LaSalle | street pictures | colours, balconies, base | 2 | 6 |
| Old Town Park (4 buildings) | street pictures | pale glass with white floors on both towers, brown brick on the low blocks | 2 | 6 |
| The Venetian, 155 Elm, 150 Maple, Morningside North, Jenkins Hall | street pictures | colours, storeys | 2 | 6 |
| Xavier, 625 Division | one photo | blue glass over a grey base, still darker than the photo | 4 | 5 |
| 2120 Lincoln Park West | one photo from far away | grey-brown stone | 2 | 4 |
| Montgomery Ward catalog house, 600 Chicago | one photo of a corner | white concrete, wide windows; seen in the game only from a distance and over other roofs | 2 | 5 |

## Not done

No usable photo: The Pierre (2100 Lincoln Park West), 300 W North, 1540, 1250, 1211 and 1100 LaSalle, Niche 905 and the two towers of Lincoln Common. They follow the rules. The tower at 1457 N Halsted (Newcity) has its page in `nearnorth.ts`; it should be blue glass: `kind: 'towerGlass', wall: 0x7ea3b5, roof: 0xa3a8a8, round: true, marks: []`.

## For LOG.md

- Hemingway House: the survey left a thin slice 86 m high over the low wing. The page keeps the wing, the tower is a drawing.
- Guessed: the stone of 2120 Lincoln Park West, how many balconies 2020 Lincoln Park West has on each side, the west side of Kennelly Square, everything about the backs of the towers, the size and exact place of the pool of Hemingway House.
- Old Town Park, 224 W Hill: the survey gives the whole block the height of the tower. In photos the tower is slimmer. Left as it is.
- The light shaft between 1918 and 1920 N Clark (1189.8, 323.3) is filled up to the roof of 1918: whoever fell into it did not get out.

## Checks

- `book` 4/4, `fronts` 9/9, `skyline` 8/8 (before the last merges). `houses` 3/4: hand-made things of other parts that no page knows, none of this part. It ran before the shaft was filled.
- Sweep of the whole map at 20:22 UTC: nothing left in this part. Three places without a way out in the Gold Coast part: (1855.3, 1619.3), (1802.8, 1281.3), (1696.8, 1187.3).
