# Lake View south of Belmont Avenue, the polish round

Branch `claude/v2-polish-lakevieweast-2`. Between Belmont, Diversey, Greenview and Orchard. Picture: `polish-lakevieweast-2.jpg`, twelve places, each before and after.

Files: `src/world/book/lakevieweast-south.ts` (new, a part of its own in `shelf.ts`), `src/landmarks/hoods/lakevieweast-south.ts` (new), one side of 1255 W Diversey in `diversey-lakewood.ts`, names in `today.ts`.

## What was done

| | how many | rests on |
|---|---|---|
| Houses of the list of the 700 largest that had no page | 210 pages | year, walls and flats from the county and the city, new houses from their permits, height and roof from the survey, color of the roof from the picture from the air of 2025; two after the street camera |
| Smaller houses on Diversey, Southport, Lincoln, Sheffield and Halsted | 174 pages, 79 with an address on Diversey | the same |
| Names over shops on Clark, Halsted, Lincoln, Sheffield, Southport, Diversey | 48 boards, 10 more on the fronts by hand | licences of December 2026 |
| 3001 to 3025 N Clark at Wellington | by hand: a low row of shops that bends round its car park. Before, its middle was a blank wall and its names were invented | shape from the air, names from the licences |
| Drug store, 740 W Diversey | by hand: one store. Before, six shops with invented names | licence and shape from the air |
| Sheffield and Barry, the tavern on the corner | by hand: round bay and oriel of slate grey metal, black front, awning. Before, a blank red wall on Barry | street camera of October 2022 |
| 1255 W Diversey, the side on Lakewood | by hand anew: fields of pale stone, broad windows, glass doors behind rails, entrances, gardens | street camera of October 2022 |

Diversey: of the 35 buildings that had been taken out, those on Diversey itself have a page again, 22 from the first builder of this part and the rest here. Those on Wrightwood, Fullerton, Lincoln, Dayton, Greenview and Fletcher belong to other parts and were not looked at.

## Tool

`node tests/tools/twins.mjs` lists houses side by side that look the same and are no row, in four seconds. `BOX=x0,z0,x1,z1` for a part of the map, `LOOSE=1` also those that differ in their windows. Here 8 of 1,279 pairs are alike; all of them were built as a row or are seen so in a photograph. On the whole map 161 of 20,231.

## Looked at and left

- The blank panels of the Point at Clark, the open car deck at 3000 N Halsted and the green panes at 2831 to 2841 N Halsted are so in the pictures of the street camera.
- The high wall behind 2803 N Southport is the side of the new house at 1354 W Diversey.
- The glass on the ground floor of the outpatient building on Sheffield has its bars. They are left out in the distance.
- About 290 smaller houses on Barry, Oakdale, Racine and Wellington have no page. The rules read year, walls and flats for them already, and the tool finds no two alike among them but five pairs in a loose sense.
- 2816 to 2828 N Burling stands on stilts over its cars. The rule draws that better than a page.

## For the owners of the rules

From the sidewalks, every third view, in summer:

- trees: trunks on the pavement or in front of a door at (-137,-1763), (-174,-1500), (252,-1427), (-804,-2093), (-952,-1806); a crown through the parking sign of the garage at (-245,-1819); a trunk through the deck of the L at (-280,-2098).
- fences: iron across steps at (-443,-1895), (-543,-1890), (-728,-1982), (-1102,-1479), (-1302,-1392); chain link that ends free at (64,-1738), (-42,-1622), (-132,-1560), (-238,-1498); two pieces over each other at (286,-2116), (-844,-2009).
- joints: steps on the walk at (-715,-1518), (-801,-1403), (-1309,-1493); a lamp in the canopy at (-96,-1924).

## Weak

- Everything marked "no photo" is a building of that year, size and use, no portrait: brick, windows, bays and doors are guesses. That is nearly all of the 384 pages.
- The records call a house by one year. Where a house of 1890 was made into flats in 2000, the text says so, but how much of the old front is left nobody knows.
- Shops are at their address. How wide each is was divided evenly along the front, and names between those of the list are still invented.
- What stands behind the glass at 3001 N Clark and in the drug store is invented.

## Lines for LOG.md

- Lake View south of Belmont: 380 houses follow the records of the county and the city without a photo. Their brick, bays and windows are guesses.
