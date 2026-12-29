# Wicker Park, polish round

State at 05:40 UTC: paused by the conductor in the middle of the work. This is enough to go on without looking at every street again.

## Done

- About 240 new pages in `src/world/book/wickerpark.ts`: 95 of the 100 largest plain buildings, about 125 houses built since 2005 by their permits, about 25 shops and corners by licenses and county records.
- By hand, `src/landmarks/hoods/wickerpark-new.ts`: `mid()` puts metal bays, balconies with glass rails, a shop, a lobby and a garage door on a new block of flats. Used at 1325, 1335, 1355, 1509, 1523, 1667 and 1741 N Western, 1628 N Damen, 2351 W North. Own fronts: Lowe's (1360 N Ashland), the storage house behind Wieboldt's (1300 N Ashland), the hall at 1742 N Milwaukee, 2154 W Division, 1940 W North (ground floor), Saint Elizabeth Hospital, Winston Manor, The Linden House, Felt and Tarrant's factory on Paulina and Marshfield.
- 1757-1759 W Division: a hole in the top floor on Wood Street, through which one saw the sky, is closed.

## What it rests on

KartaView has no 360-degree pictures here, and Wikimedia few of these streets. So: outline, heights and roofs from the survey, permits, licenses, county records, the county's photo from the air of 2025. **Colors, windows and the places of bays and balconies are guesses** wherever a page names no photo. The names of permits and licenses are real, the board SHUFFLEBOARD at 1742 N Milwaukee is made up.

## Not checked yet

- Pictures were looked at for the 100 large ones and most hand-made fronts. Not seen in a picture: the 125 permit pages, the 25 shop pages, 1940 W North, 2351 W North after its new page.
- `book` 8 of 8 and `fronts` 9 of 9 on the last state of the code. `houses` was stopped by the pause: no result. `free`, `papers`, cost on the ten streets, winter dusk and snow, summer: not run.
- `hung.ts` was not made again, `houses.bin` neither (new pages: it wants to be).

## Faults still open

Mine, by hand or by page:

| x,z | what |
|---|---|
| -2371,972 | 1639 N Milwaukee: a white box with two windows in a row of shops, the page says only `sells` |
| -1488,1755 | small white box beside 1232 N Milwaukee; see whether the new pages of that row changed it |
| -1764,1661 and -1737,1661 | Hermitage, two plain boxes; the point -1764.6,1660.6 found no house |
| -2084,1641 | 1266 N Wolcott: front is one grey panel in a white frame |
| -2648,1333 | 1437 N Leavitt: the brown roof is cut into points by the walls |
| -1643,1308 | Julian and Paulina, pale plain box, has a new page, not seen |
| -2961,1480 | De Diego, the side on Hirsch Street: a large red wall without windows |
| -2932,1250 | St. Aloysius: long walls without windows on Le Moyne and Oakley; built from photos of the west side only |
| -2460,1285 | Hoyne and Le Moyne, the side of the hand-made house: black panel and an orange chimney that do not belong together |
| -1428.6,1658.8 | 1257 N Ashland: the permit says 24 flats on five floors, the outline on the map is one lot of 152 m2, too small |
| -1549,1494 | Lowe's: the west end toward Paulina is still a long bare wall |

By rule, for their owners (not sent yet):

| x,z | what | owner |
|---|---|---|
| -2968,840; -1845,1652; -1658,835; -2289,680; -1975,930; -2700,790; -2720,798 | the painted name of a factory two or three times on one front (TANNERY NO. 3, HALF INCH BOLT CO., THE WICKER CRAFT CO) | types-old, types-new |
| -1645,1820; -2055,1248 | one shop name over every bay (ONE MORE ROUND, WINTER COATS) | types-new |
| -2020,1845; -1850,1890 | MURDOCK'S TAP three times within two blocks; Layers Clothing, The Long Table, The Slow Elevator come back often on Milwaukee, North and Division | types-old |
| -2366,680 | a bare slab three metres high across the open court of 2008-2050 W Willow | walks or backs |
| -1851,1291; -1686,1205; -1700,1749 | black railings on the front without a balcony floor | joints |
| -2272,1850 | branches across the sidewalk at head height | trees |
| -1614,1780 | a tree before the door of 1648 W Division | trees |
| -2796,949; -2499,575 | loose pieces of iron fence in the strip at the curb, one with a sign post in it | fences |
| -3008,672 to -2907,670 | ceiling of The 606 with a smeared brown pattern, 170 m of bare concrete beside it | viaducts |
| -3091,690 | the girder of the bridge over Western in steps that do not meet | viaducts |
| -3040,681; -2583,656 | plants that hang from the wall of the trail read as chains of brown squares | trees |

Looked at and no fault: the "hole in the ground" and the "beam in the air" at -1614,1780 and the wall at -2370,680 filled the picture because the camera stood inside or against something. "No door" in the lists of the helpers is mostly the long side of a corner house. Thin window bars vanish in small pictures only.

All 1,456 views from the opposite sidewalk were looked at except 1428 to 1447.

## Large plain buildings: what is left

`plain.py wickerpark 60` names them. First ones: 2211 W Wabansia, 1618 N Claremont, 1225 N Paulina, 1512 N Wood, 1617 N Ashland, 1625 W North, 1449 N Wicker Park, 2352 W Bloomingdale, 1142 N Wood, 1635 W Wabansia, 1528 N Claremont, 1616 N Oakley, 2021 W Willow, 1207 N Paulina, 2009 W Concord, 2020 W Pierce, 1234 N Wolcott, 2118 W Churchill, 1552 W North, 2018 and 2028 W Le Moyne (twins, permits of 2016, eight flats each). The Robey stands on the list only because it has no page.

## Next

1. Merge, then `houses`, `free`, `papers`, and `book` and `fronts` again; `hung.ts` if `houses` asks for it.
2. Write the new word `type` (end of `.v2/briefs/hoods.md`, after a merge) into the pages of the large buildings since 1950.
3. One sheet of the permit pages on Western, North and Ashland, mend what looks wrong.
4. The table above, Milwaukee first.
5. Walk along the sidewalks (`WALKS=1`), cost on the ten streets, one sheet before and after for this report.
