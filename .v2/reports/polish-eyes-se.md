# Eyes, southeast: the lakefront, bridges, tunnels, flicker

`polish-eyes-se.jpg`: six places, before on the left, after on the right.

## The road tunnel at Oak Street
Two lanes, 74 m, below the Drive (`exteriors/roadtunnel.ts`, `roadtunnel.data.ts`). `World.bore` leaves the ground above whole, `World.carve` cuts it upright before both mouths. The map had graded the ground down behind the walls of both ramps: 503 points of the height grid are put back as the survey has them (`RAMP` in `passages.banks.ts`, written by `pipeline/build_passages.py`). The south ramp has the wall toward the street beside it, which was missing. The spike of old ground is gone, and so is a low wall that stood double in the north ramp.

- 4.2 m of room, one sees through, on foot and by bicycle in both directions, the camera stays below the ceiling. It is part of the suite `passages` as `oakroad`.
- Traffic does not go there. The street net leaves every tunnel out, and a lane by hand would have needed a new merge into the Drive.
- Outline and walls rest on OpenStreetMap and the county's picture from the air of 2025, heights on the survey. How it looks inside is not known from a photo.

## Everything below something
All 1314 views of `under.py` (foot 556, road 234, rail 524) were looked at by helpers on sheets. They named 26 places along the lake, 30 at roads, 31 at walks and 34 at railroads. I looked at about 30 of the worst at full size; several were no fault, or a camera inside of something. The others are only known from the small pictures.

Mended by rule:
- light slits at curbs: where the edge of a bank reaches up to a sidewalk its face was left out (`ground.ts`), the whole map;
- girders below the Kennedy that bent down into the wall at their ends, 35 decks;
- walls and arches below the Drive end with their own bridge and not with the next one.

Mended by hand: arch and edge at LaSalle Drive, trail lines on the banks below the bridge at Diversey Harbor, a hump in Augusta Boulevard. The walk at Fullerton (-2590,-544) is lower now, but still has folds.

With the player's camera: eleven of the twelve tunnels for walkers from inside at noon in snow, and the road tunnel at both mouths; the road tunnel, both at LaSalle Drive, Fullerton, Addison and Oak Street from inside at night. Not looked at: Clybourn, east tunnel, from inside by day, and seven of them at night. The suite walks through each, and rides through those without steps.

## The rest
- Flicker: Moody Church (four walls, 880 m²), the zoo's Cultural Center, the Esquire, roof heads in the Gold Coast.
- Narrow sidewalks: 82 places near the 69 of the list. Most are corners of houses as surveyed. The map tiles pave around most of them since `eyes-sw`; on Kenmore and beside St. Michael it is done by hand (`mends.ts`).
- `free`, seed 380207: the slit at 1800,1650 is closed.

## Numbers
- `free`, seed 380207: 11/12. The gap is mended; red on foot is a terrace of The Whitney, 1705.2,1559 at 13.0 m, from where nobody gets down. It was not red with this seed before the common branch of 09:07 came in. For `ladders.bin`. With another seed before that merge 12/12.
- `passages` 102/102, `lanes` 12/12, `curbs` 6/6, `ramps` 4/4, `landings` 6/6, `green` 14/14, `visit` 12/12.
- Triangles in five views at Oak Street, LaSalle Drive and the Kennedy: 922 k before, 926 k after, at most 4 calls more.

## Not done
- The walk along every sidewalk of the quarter in summer, and the look at sixty new houses at dusk, in snow, at night and from above.
- `trunks`, `fences`, `walks` and `joints` were not run over the quarter; the rest of the flicker list for Lincoln Park, Near North and Old Town is as it was.
- `narrow.mjs` was not run again after the paving.
- What is left below bridges: `polish-faults.md`, under viaducts.
- Not tried on a phone.
