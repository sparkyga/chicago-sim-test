# Ukrainian Village and East Village

240 pages in `src/world/book/ukrainian.ts`: 18 for buildings with parts made by hand (`src/landmarks/hoods/ukrainian-*.ts`), 222 by page alone. Saint Nicholas has no page, because it stands past the edge of the map. Pictures: `hood-ukrainian-schools-churches.jpg`, `hood-ukrainian-houses-corners.jpg`.

Scores from 0 to 10 are my own, from comparing with the photos. A dash means that I kept no picture from before, so there is nothing to score.

| Building | Source | What was done | Before | After |
|---|---|---|---|---|
| Saint Volodymyr Cathedral, 2250 W Cortez | one photo of the front, article; ridge height by laser | drawn whole: two unequal towers with copper, three doors, mosaic, great window, stairs, side walls | 2 | 8 |
| Moorish Science Temple, 1000 N Hoyne | photos of 2015 | drawn whole: corner tower, pointed windows, buttresses, hedge, flags | 3 | 8 |
| Roberto Clemente High School, 1147 N Western | photo from the southwest | drawn whole: dark frame on columns, orange bands, sign, flagpole; the bridge over Division as a truss | 2 | 7 |
| Ruth Bader Ginsburg School, 1003 N Leavitt | photos from Augusta and from the yard | drawn whole: red front with stone bands, low wing, murals, playground, fence | 4 | 8 |
| LaSalle II (old Andersen School), 1148 N Honore | photos of 2009 to 2011 | block of 1894 with its round corner, wing of 1953 with mosaic wall, cone of pebbles, fence | 2 | 7 |
| Saint Helen Church, 2315 W Augusta | one photo from the corner | drawn whole: oval nave, tower with spire, statue, sign | - | 7 |
| Saint Helen School | old postcard, one photo | pages, details at the entrance | - | 6 |
| Saint Stephen of Hungary, 2015 W Augusta | postcard, photo of 2021 | drawn whole: gable with two great windows, tower without spire, parsonage | - | 8 |
| Saint Nicholas Cathedral, past the edge | photo of 2006, outline | silhouette with its domes, seen down Oakley | - | 6 |
| Saint Mary of Nazareth Hospital, 2233 W Division | photos | tower with rounded shafts, floors at its foot, canopy, health center, boiler house and chimney | - | 7 |
| Brewery tavern, 1801 W Division | landmark report of 2011 with photos | drawn whole: corner turret, bays, gable, belt without the brand | - | 8 |
| 1611 W Division | photos | drawn whole: glass tower, picture of bark on the west wall | - | 7 |
| Pure Dairy, 1938 W Augusta | photo | drawn whole: white glazed front, flats of 2020 behind | - | 7 |
| House at Damen and Haddon, 1124 N Damen | photo | drawn whole | - | 7 |
| Tavern, 1059 N Wolcott | photo | page and details | - | 7 |
| Kasama, 1120 N Ashland, 1048 N Honore, 1036 N Hoyne | one photo each | pages | - | 6 |
| 18 houses of East Village, among them greystones at 1113 to 1121 N Winchester | landmark report of 2005 with photos | pages | - | 6 |
| 1112 N Damen, 1103 N Hoyne | photos in the report of 2002 that name only the block | pages; the address follows from the outline and the neighbors | - | 5 |
| 87 workers cottages | landmark catalogs: type, material, year | pages: brick, gable to the street, stairs | - | 5 |
| 81 flats west of Leavitt | catalog of 2006: floors, year; photos of the rows | pages: dark brick, slanted bays, stepped edges, porches | - | 5 |
| Other flats of the district | the same catalogs | pages, floors or material put right | - | 5 |
| 1042 N Damen, former synagogue of 1902 | text only | page: hall with round windows | - | 3 |
| 1137, 1139, 1141 N Leavitt | article of 2014 about the plan | pages: new brick condominiums where a church stood | - | 3 |

## Left to the rules

- No photo found that surely shows the building: San Marco Church (2032 W Augusta), Bear Stewart, Fatpour, Wicker Park Athletic Club, Wendy's, 1707 W Division, 1010 N Ashland, Sylvia, the garage at Augusta and Paulina, 1005 N Western, and most of the rows on Division Street.
- Chicago Avenue lies 400 m past the edge of the map. Nothing was made there.

## For LOG.md: what is guessed

- Saint Volodymyr: the long sides, the arms and the choir. Only the front is in the photo.
- LaSalle: the upper floors toward the yard and the door of the old block. Clemente: the roof.
- Ginsburg: the new name on the front. The photo of June 2024 still shows the old one.
- Saint Nicholas: the proportions of the domes. Hospital: the rhythm of windows on the health center. 1801 W Division: the rear half.
- Cottages and flats: the shade of the brick, the kind of porch and the edge of the roof of each single house. The catalogs give only type, floors, material and year.
- 1112 N Damen and 1103 N Hoyne: that the photos show these addresses.
- 1042 N Damen: everything but its use and age. 1137 to 1141 N Leavitt: the whole look.
- All mosaics and murals are own designs, not copies.

## Checks

- On the state handed in: `tsc` clean, `book` 4/4, `fronts` 9/9. `houses` 3/4: the 24 spots it names are all in other parts.
- Before the last merges: `free` 12/12, `visit` 12/12. `visit` also ran before three pages were moved to the right houses.
- Full sweep for places nobody gets out of, with everything built by hand here, but before those three pages were moved: 20 places, none in this part. Of 79,528 spots in gaps between houses all have a way out.
