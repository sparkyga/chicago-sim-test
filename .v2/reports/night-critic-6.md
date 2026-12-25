# Critic 6: Ukrainian Village, West Town, parks

Branch `claude/v2-night-critic-6`. Pictures: `night-critic-6.jpg`, before on the left, after on the right (for Rowe, Park Lane and Park 598 from two different standpoints).

## How it was checked

- Walked in the game at eye height, on sheets: Division from Western to the expressway, Ashland from North to Augusta, Western, Augusta (north side), Damen, Winchester, Wolcott, Bosworth, Greenview, Cleaver, all on both sides unless named, Noble (west side) and Thomas (north side); and 210 parks, playgrounds, squares and dog runs, one view each. Not walked: Cortez, Milwaukee, Elston, North Avenue, the zoo and the lakefront.
- Today: the city's active business licenses of December 2026 for every address of both neighborhoods, building permits, news, the Park District's page for Park 598, the county's photo from the air of spring 2025. No newer street photo was found: `street` has none here.

## Found and mended

| What | Where | Now |
|---|---|---|
| Lawns paved over. The map build takes a footpath that closes on itself for a paved area | Seward Park's great lawn, the green behind Rowe School, the oval beside the shrine on Deming, Park Lane, Sandburg Village (nine gardens), courts on Surf Street and off Larrabee, round the Goethe and Schiller monuments, and others | 25 lawns and gardens, 11 planted islands in turning circles, each one looked at in the photo of 2025. `pipeline/rings.py`, `parks-rings.ts` |
| Park 598 was drawn before it opened, playground and plaza in the wrong corners | Larrabee Street | open since August 2026. Two playgrounds in the west, the plaza at the corner, the lawn aslant, young trees, after the curbs in the photo of 2025 |
| Empty playgrounds | the play forest in the zoo, a yard on Mohawk Street, the green behind Rowe | wood chips, logs, a hut of branches; a small slide and swings; a small tower on dark rubber |
| Dog run without anything | behind the tower on Pine Grove | gravel, a tap, benches |
| Trades on shop signs came from the map or from lots | whole city | `pipeline/trades.py` lays the licenses on the buildings by house number: 2,471 buildings, the trade of 1,183 changes. Names stay invented; where a house has several shops, only the first carries the trade |
| Saint Stanislaus Kostka Academy | 1255 N Noble | closed in June 2026. The word school is off the wall, the parish's name stays |
| El Barco fish restaurant | 1035 N Ashland | closed, no license, "for rent" in the window |
| Empty shop panes | corner of Division and Ashland, The Ace, The Ash, Division at Winchester and Damen, four fronts on Western | goods, blinds, one "for rent" each at The Ace and The Ash |
| Flat blue panes on every house drawn with the kit of the Gold Coast | Winchester, Wolcott, Damen, Thomas, also Astor, DePaul, Lincoln Park | shades or curtains behind about six of ten, in `goldcoast-kit.ts` |
| Homes drawn as shops, some with a row of five invented shops down the side street | 1224, 1238, 1400, 1410 N Noble, 1239, 1243, 1260, 1301 N Greenview, 1256 and 1459 N Bosworth, 1431, 1835, 1839, 1936 W Thomas | the old front with a door and curtains or blinds, no name (`HOMES` in `today.ts`). The county lists all of them as flats in 2025, none has a license |
| Shops drawn as homes | 1409, 1527, 1547, 1645 N Ashland, 1518 and 1526 N Throop | shop fronts |

## About the school

The letter to the families is of January 15, 2026, the archdiocese confirmed six closings on January 26 (NBC, ABC, CBS, WGN). Nothing was found that says the closing was called off, and nothing about what the building is used for since. The parish's own page did not let me in.

## Left

- Six buildings stand 2 to 4 m too deep, their shop windows half in the ground: 1640 W Division, 57 and 63 E Oak, the Salvation Army at Clybourn, Costco, 1230 W Augusta. Sent to `fences`.
- From afar and on the overview map the lawns above are still paved, until the tiles are built again.
- 1628 W Division: 13 floors permitted in April 2026, a tower crane in June. No source says how far it is, so the game still has the parking lot. It lies on the Wicker Park side.
- Street trees on Division and Ashland are as high as the houses and hide the signs from across the street. That is the rule for all trees.
- Sandburg Village: two of four tennis courts and the pool are missing. The drive at 201, 1270 has a planted bed in the middle that I could not make out.
- Park 598: where the exercise bars, tables and aspens stand is a guess. So are the pieces on the play forest and on the green behind Rowe.
- 1222 N Noble is flats too, but still has its invented shop: the page cannot take the awning off without spoiling the roof. 1400 N Noble keeps its awnings for the same reason.
- 63 more shop fronts in my parts have no license. The county lists most of them as mixed use, condominiums or commercial, so an empty shop, an office or a bank is as likely as a home. They keep a made-up name.
- Two shops of one trade side by side can get the same invented name.
- The pages of the six new shop fronts rest on a license only, no photo.

## Tests

On the state merged with the common branch of 10:30 UTC: `tsc` clean, `yards` 7/7, `parks` 30/30, `playgrounds` 2/2, `bigpark` 14/14. Again after the last change to the pages, with a fresh `houses.bin`: `book` 5/5, `fronts` 9/9, `visit` 12/12.

- `free` 11/12: a spot on a roof at [-1527, -3563, 10.4], north of my parts. The common branch fails at the same spot with the same seed (677679).
- `houses` 3/4: 14 spots are missing in `hung.ts`, all of them backdrop at the border (`edge:124`, `edge:86`). Not compared with the common branch.
- After the fourteen old shops: `book` 5/5, `fronts` 9/9, `visit` 12/12, `houses` 3/4 with one spot missing at [96.6, -2702.2], not in my parts. `benches` 11/14, the same three failures as on the common branch at 9ed61462.
- Browser suites were not run. Cost at four views (Winchester, Astor, Seward Park, Division and Damen): 1,217 k triangles against 1,216 k, one draw call more.

## For the end of the night

- `houses.bin` has to be made again: `build_houses.py` now reads `trades.json`. Not committed here.
- `hung.ts`: a new piece at 1035 N Ashland. `ways.bin`: Park 598 has new paths.

## For LOG.md

- Trades on shop signs follow the city's business licenses of December 2026. A license shows that a business is registered at the address, not that its door is open. Banks, dentists and offices need none and keep the trade of the map.
- Lawns inside closed footpaths: 25 were paved over since the first map.
- Park 598 is drawn after its building site of spring 2025 and the Park District's list.
