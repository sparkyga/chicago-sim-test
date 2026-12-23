# Log

What was built at each stage, how it was tested, and what is wrong or approximate.

## Data

| Source | What it gives | Date of the data |
| --- | --- | --- |
| OpenStreetMap (BBBike Chicago extract) | Streets, paths, parks, water, most buildings | 19 Dec 2026 |
| City of Chicago building footprints | Storeys, year built, missing buildings | Last updated Aug 2015 |
| USGS LiDAR, Cook County | Ground, roof and tree heights | Flown in 2017 |

The LiDAR is used at about 14 points per square metre. The deepest detail level was skipped to save time and disk.

## Stage 1: flat map, box buildings, WASD

Built: 52,209 buildings as boxes, streets with kerbs, lane lines and crosswalks, parks, water,
walking, running, jumping, wall collision, chunk loading.

Wrong or approximate:

- Everything is flat. Bridges lie at street level and water sits 0.6 m below the streets.
- Building heights are guessed from the number of storeys (3.3 m each). Unknown ones are 9 m, or 3.5 m for garages.
- Street widths come from LiDAR kerb steps where both kerbs were found (2,104 of 3,537 street pieces). The rest use the typical width for that kind of street.
- Lawn and paved yards are told apart by land use, not by imagery.
- Lane lines are drawn from lane counts. Turn arrows, stop lines and bus lanes are missing.
- The map ends 125 m past the boundary streets. Beyond that there is only a flat shoreline shape.

Tested: 4 data checks (every chunk file well formed, no overlapping or upside-down ground) and 11 browser
checks (walk, run and jump distances, 179 random runs with nobody ending up inside a wall or off the map,
chunk loading over a 5.7 km crossing, all four map edges). All passed.
