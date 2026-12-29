# Wicker Park, polish round

Files: `src/world/book/wickerpark.ts`, `src/landmarks/hoods/wickerpark-new.ts` (new), 34 names in `today.ts`. Picture: `polish-wickerpark.jpg`, twelve places before and after. The builder stopped here because its context had passed 400,000 tokens; the lists below are for whoever goes on.

## Done

| | rests on |
|---|---|
| About 180 large plain buildings, a page each, with `type` for those since 1950 | heights of the survey, permits, records of the county, the county's photo from the air; no photo |
| 34 shops on Western, Ashland, North and Division where the game had homes, with their names | licences of December 2026 |
| Shops and corners on Milwaukee, North, Ashland, Western | licences, county records |
| New blocks by hand (`mid()`: metal bays, balconies with a glass rail, shop, lobby, garage door): 1325, 1335, 1355, 1509, 1523, 1667, 1741 N Western, 1628 N Damen, 2351 W North | permits; which part stands where is a guess |
| By hand: 1360 N Ashland (Lowe's), the storage house behind Wieboldt's, the hall at 1742 N Milwaukee, 2154 W Division, ground floors of 1940 W North and of the hotel at North and Ashland, Saint Elizabeth Hospital, Winston Manor, The Linden House, the Comptometer factory on Paulina and Marshfield | names from licences and sign permits, the rest is a guess |
| 1757-1759 W Division: a hole in the top floor on Wood Street is closed | |
| Color of 714 roofs | county photo of 2025, by `roofs.py` |

Wrong use or age, now right: 1642 N Honore is a factory of 1912 and was a block of flats; 1714 N Marshfield is a part of the old factory and was a glass tower; 1256 N Milwaukee is of 2014, not 1905; 1631 to 1637 N Western are of 2017 and 2018 and were greystones.

82 pages of new houses that I had made from their permits were taken out again: the county has year, walls and flats, and the rule for houses since 1945 reads them.

KartaView has no 360-degree pictures here. **Colors, windows, bays and balconies are guesses wherever a page names no photo.** The board SHUFFLEBOARD is made up.

## Checks

On the merged state of 06:40: `tsc` clean, `book` 8/8, `fronts` 9/9. `papers` 33/33 before the merge. `free` 12/12 on the merged state; before the merge it had failed twice, on a goat at [-1572, 107], which is not in this part, and one run on the common branch failed in another place.
`houses` 2/4. Unknown to `hung.ts`: `wp:elizabeth` at [-2954.7, 1336.1] and [-2942.6, 1439.6], `wp:hotel` at [-1436, 1066.4]; the other names on its list and the six stoops and porches belong to other parts.
Cost of six views in this part against the common branch: 1,433 k triangles on average on both sides, at most two calls more. `hung.ts` and `houses.bin` were not made again; both want to be.
Looked at in winter at noon only. Not looked at: dusk, snow, summer, phone, the walk along the sidewalks.

## Faults still open

Mine, by hand or by page:

| x,z | what |
|---|---|
| -1764,1661 and -1737,1661 | Hermitage, two plain boxes; the point -1764.6,1660.6 found no house |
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

`plain.py wickerpark 130`: about 180 more that count as large, nearly all houses of three floors in side streets. For most the county has year, walls and flats, and the rules read these. The Robey stands on the list only because it has no page.

## Next

1. The table above, Lowe's west end and De Diego's side on Hirsch Street first.
2. After the rules for walks and joints are in: along the sidewalks (`WALKS=1`), what overlaps and is made by hand.
3. Dusk, snow and summer at the fronts of `wickerpark-new.ts`.

## For LOG.md

- Wicker Park: about 180 large buildings follow permits and county records without a photo. Their brick, bays and balconies are guesses.
- The new blocks on Western Avenue have their floors, flats, shop and garage from the permits; where the bays, doors and balconies are is a guess.
