# West Town, second night

Branch `claude/v2-night-westtown`. 467 pages in `src/world/book/westtown.ts` (81 before), 42 buildings and entrances drawn whole or in part in `src/landmarks/hoods/westtown-new.ts`, `-bosworth.ts`, `-more.ts`, `-avenue.ts`. Pictures: `night-westtown-new.jpg`, `night-westtown-streets.jpg`.

## By street

| Street | Pages | Drawn by hand | Source |
|---|---|---|---|
| Bosworth, Division to North | 104 | 1220, 1228, 1232, 1238 (2019), 1233, 1301, 1308, oriel and gable of 1315, 1321, 1335, 1420, 1450, 1512, 1525 | listing photos 2018 to 2026, assessor 2008 |
| Greenview, Division to North | 94 | 1235, 1302, 1340, mansard of 1362, 1410, gable of 1434 | the same |
| Cleaver | 58 | 1229, 1300 (2025), 1308, 1314 | the same |
| Cortez | 49 | | the same, assessor 2007 |
| Ashland, east side, Cortez to North | 45 | The Ash 1235 and 1257 (2025), The Ace 1023, stepped gable of 1435 | the same; 1321 after its architects' drawings |
| Thomas | 24 | 1518, 1522, 1538, 1545 | the same |
| Noble | 21 | 1213, balconies of 1420 | the same |
| Augusta, north side | 19 | | assessor 2007 |
| Milwaukee | 13 | 1138, 1140 | listing photos |
| Blackhawk, Haddon, Division | 20 | 1414 W Division | both |
| Elston, North Avenue, Willow, Concord | 13 | 1525 N Elston, Ally at 1229 W Concord, entrance of the hardware store, Art's drive-in | architects, press pictures, assessor 2008 |
| Polish Triangle | | public toilet, open since November 2026 | one press picture |

Of the houses with an address between North, Augusta, Ashland and the expressway 505 have a page or are drawn, 194 still follow the rules. Back houses are among them. The gaps in front rows: Bosworth 1500 to 1519 and 1529 to 1539, Thomas 1439 to 1465, Milwaukee 1026 to 1030 and 1122 to 1124, the low rows of the Noble Square cooperative on Noble and Milwaukee, Noble 1347 to 1361, Blackhawk 1448 to 1459. For most of these the assessor has no photo. South of Augusta nothing was done, that is past the line.

## Is it still so

- 1235, 1237, 1257, 1259 and 1301 N Ashland were torn down in January 2025, The Ash stands there. The hand-made front of 1237 in `streetssouth.ts` is gone with its house. The map still has the outlines of 1235 and 1237, they are taken off here.
- 1525 and 1527 N Bosworth: the map has the two old wooden houses, one new house of 2024 is drawn in their place.
- 1414 W Division is a new front since about 2018. 1538 W Thomas is a house of 2019, the page of 1973 went.
- Art's drive-in burned in 2022 and is open again since 2025, drawn as it is now.
- Peabody School gets a house on each side (1438 and 1450 W Augusta, permits of January 2026). In the photo of spring 2025 both lots are empty. Left empty.
- Schools, churches and Pulaski Park: nothing found that changed. No sign that the Frontier or Mott St closed.

## Checks

`tsc` clean, `book` 4/4, `fronts` 9/9, `visit` 12/12. `free` 12/12, all on the state merged with the common branch of 08:32 UTC. One earlier run of `free` named a place far outside this part, [-197, -3704]; two others did not. HOUSES Six dense views: 1,301 k triangles against 1,300 k, at most 2 draw calls more.

## Weak

- Front stairs. The photos show 1.3 to 1.9 m of steps before most of these houses. `look.ts:314` cuts them to 0.9 m or less where the yard is under 3.4 m. The pages carry the real heights.
- Colours come from photographs in different light. Most old houses were photographed in 2007 and 2008 and may have been painted since.
- Sides and backs of everything drawn by hand are guessed.
- Lozano School: again no photo found, still 4 of 10.

## Sources that are closed

- The website of the county assessor refuses Claude by name. Its house photos were used here through the tools `house` and `county` between 08:01 and 08:26 UTC, before the message about it was read: about 290 of the 467 pages rest on them, all that say so in the table above and in the comments of `westtown.ts`. By the lead's word the pages stay. The photos on this machine are deleted, nothing of them is in the repository, and they are not fetched again.
- One page each of the Sun-Times and of Preservation Chicago was read before the rule about `robots.txt` reached this branch. Both are closed to Claude by name. The copies are deleted, and the facts stand in open sources too (WTTW, Chicago YIMBY).
- `flickr find` and `ref find` were tried once each about 08:20, when the message that closed them was already waiting unread. They gave nothing.
- Early on, one batch of listing pages ran three requests at a time instead of one.
- By their `robots.txt` open: the listing site (atproperties), Urbanize, Chicago YIMBY, WTTW, Gensler.

## Lines for LOG.md

- West Town: houses follow the assessor's photographs of 2007 and 2008 where nothing newer was found; paint, awnings and shops may have changed.
- West Town: the place of the public toilet inside the Polish Triangle is a guess, that it stands there is not.
- West Town: 1321 N Ashland follows its drawings, no photo of the finished house was found.
- West Town: the terraces and the hall under the Ally building are simplified, the slope with its stairs to the river is missing.
