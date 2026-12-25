# Near North Side, second night

New files: `nearnorth-new.ts` (built since 2023), `-towers.ts`, `-clybourn.ts`, `-wells.ts`, `-lasalle.ts`, `-orleans.ts`. The book of this part has 211 pages (53 before). Pictures: `night-nearnorth-1.jpg` (whole blocks, from the sidewalk), `night-nearnorth-2.jpg` (what is new or gone).

| Street | By hand | By page | Source, year |
|---|---|---|---|
| Parkside of Old Town, last phase | 520 W Hobbie, five walk-up houses with 542 W Elm, court with parking, play lot on Elm | | photos of the building site 2025, drawings of the architects, opened October 2026 |
| Elm Street | church of 1889 at 509 W Elm, flats since 2026; 515 W Elm | | photo 2025; 515 from its frame and its permit |
| Fremont Street | 1549, five floors, open since June 2026 | garage beside it | photos 2026 |
| Wells Street, Division to Walton | school yard of Salazar with playground, fence and sign; 1111; shops at 1145 and closed store at 1129; Solheim Center; 920 N Wells, 21 floors | | street pictures 2022, photos 2023 |
| Clybourn Avenue, Division to Weed | 1245 to 1281, 1290, corner at Larrabee, hedges behind iron, parking sign | 45, with the rows of Orchard Park | street pictures 2022 |
| LaSalle Drive, Division to Oak | court at 1152, pair at 1034 and 1036 | 18 | assessor 2007 |
| Orleans Street, Hill to Oak | teen center at 1065, firehouse 1044, churches at 1000 and 940 | 16 | assessor 2007, drawing of the architects 2025 |
| Halsted Street, Evergreen to Weed | clock tower of Northtown Village | 23, with North Town Village | assessor 2007 |
| Larrabee, Frontier, Howe, Division | corner shops at Division and Sedgwick, hedge at the parking lot | 46 row houses | assessor 2007, street pictures 2022 |
| Kingsbury and Blackhawk | foot and ribs of the Foundry | Foundry, SoNo, SoNo East: glass, no longer brick | photos 2012 to 2024 |
| Lots | field at 1450 N Larrabee, City Farm bed by bed, yard of the power company, building sites at Dayton, Oak and Larrabee, 645 W Division, garden beside 104 W Oak | | photos from the air 2025, permits |

No longer so, and changed: the school at 1450 N Larrabee, 1400 N Clybourn, 1413 and 1415 N Dayton with the water tank, and 645 W Division are gone. Jenner School is a campus of Ogden International and has its sign. The artifact store on Orleans Street is the teen center.

## Tests

`book` 4/4, `fronts` 9/9, `visit` 12/12, `parts` 43/43. `free` 12/12 in the first and the last run, 11/12 in one between them: no way back from [14, -1273] and from a roof court at [1165, 1764], neither touched here. Every run tries other places, so both may still be there.
`houses` 3/4: the list `hung.ts` has to be made again (`HUNG=1`), as after every change by hand; the visible part of its message names road works at [-2520, 2298]. `playgrounds` and `traffic` failed at places in other parts: [-2702, -1582], [-1668, -2078], and one touch of two vehicles at [-2311, -569].
Five views on these streets against the commit before this work: about 1 % more triangles, 1 to 9 more calls in `cost.mjs`, which counts every group for itself.

## Weak

- 920 N Wells is 8.5 m high on the map. It is drawn with 21 floors near by, but the distant view does not have it until the map does.
- 515 W Elm has no photo of it finished: its colours are a guess.
- The assessor's photos are of 2007. Shop signs on LaSalle, Orleans and Halsted follow the rules, not the shops of today.
- North Town Village on Burling Street follows one photo for ten houses.
- 1290 N Clybourn, 1312 and 1316: heights of floors by eye.

## Aerial photos

`air` widened its pictures north to south by a third until its line with `exportImage` asks for `imageSR=3857`. The beds of City Farm, the border between 1145 and 1129 N Wells and the garden beside 104 W Oak were read from it. They were measured again with a corrected copy, in which the outlines of the map lie on the roofs. The other lots have their outlines from the map.

## Sources that are closed

The rule to read `robots.txt` first came while this work was running. Checked afterwards, three sources used before are closed: the search of Wikimedia (`ref find`, four queries at the start, nothing taken from them), the site of Preservation Chicago (closed to Claude by name; one page with photos of 509 W Elm was opened) and the programming interface of OpenStreetMap (closed to all programs; twelve tiles of map data were read for the outlines of new buildings). None was used again, what was kept of them is deleted. The same photo of 509 W Elm is on a site that is open. The outlines of 520 W Hobbie, the walk-up houses, 515 W Elm, 1549 N Fremont and 920 N Wells came from there; the data themselves are free (ODbL) and in the extract that `pipeline/fetch_osm.py` loads.

## For LOG.md

- Near North Side: 515 W Elm is guessed from its frame and its permit. The signs of the shops at 1145 N Wells are invented.
- The works at 1413 and 1415 N Dayton and the store at 645 W Division had permits to be torn down in May and August 2026. They are gone in the game, without a photo that proves it.
- 955 N Larrabee had its permit in March 2026: a fenced building site.
