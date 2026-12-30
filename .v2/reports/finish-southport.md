# Southport, Roscoe Village and Wrigleyville: the finishing round

Files: `src/world/book/southport-seen.ts` (written by `.v2/bin/readings.py` from `.v2/readings/*.jsonl`, never by hand), `src/landmarks/hoods/southport-front-kit.ts` (parts for fronts), `southport-fronts.ts`, `southport-villas.ts`, `southport-civic.ts`, `southport-alta.ts`; changes in `southport-churches.ts`, `wrigleyville-civic.ts`, `wrigleyville-churches.ts`, `wrigleyville-manor.ts`, `northcenter-bell.ts`, `-seeley.ts`, `-village.ts`, `-oakley.ts`, `exteriors/nettelhorst.ts`.

## What was done

| | how many | rests on |
|---|---|---|
| Fronts on Roscoe, Damen, Belmont, Addison west of Southport, Racine, Ashland and Western compared with their photo | 460 | street photos of 2018 to 2024, turned square to the wall |
| of these with a page after the photo | 261 | the same; what fitted stays as it was |
| Side streets of Southport | 883 pages of the photo chain | read by the job photo-factory, taken over here |
| Fronts drawn by hand | about 35 | the photos, sizes measured in them |
| Schools and churches drawn again | 9 | the same |

Schools and churches: Mount Carmel School and its parish school and parish house on Belmont, Nettelhorst on Aldine (wing, tower, gymnasium) and at the corner of Broadway, the hall at Damen and Newport, 701 W Buckingham (a church once, flats now), Broadway Methodist (dark brown brick; it stood there in pale stone), Holy Trinity (its brick was too pink), 2318 W Roscoe, 3800 N Sheffield.

## Forty houses of the chain against their photos

Picked by lot from `southport-photos.ts`. In 38 the photo shows the house: 31 fit, 4 have small faults, 3 were wrong and are drawn or written by hand now (3744 N Wayne, 3255 N Leavitt, 3739 N Janssen). In two the photo shows nothing.

## Where cameras stand

Rides are off along the street, by up to five metres, and not by the same amount on the whole ride: on Damen 4.5 m at School Street, 2 m at Roscoe. `drift.py` lays the roofs of the photo over the roofs of the game and finds it. It cannot tell one lot from the next where all lots are equally wide: on Roscoe between 1413 and 1425 it was one lot off, and the pages there were taken back. Pages of earlier rounds that rest on the tool `street` can have the look of a neighbor for the same reason; on the seven streets above they were compared, elsewhere not.

## Tools

`pairs.py` photo and game side by side from the same standpoint · `drift.py` how far a ride is off · `rows.py` a street house by house · `front.py` the front wall as `k.wall` wants it · `peek.py` any view out of a 360-degree picture · `readings.py` pages out of a helper's lines, how to read stands in `.v2/briefs/reading.md`.

## Weak

- Belmont west of Damen and Western have only oblique photos of 2018 and 2019, the odd side of Belmont west hardly any.
- The pages after photos were looked at on sheets by helpers; I saw about 150 of the 460 pairs myself.
- 1433 W Addison and 2313 W Addison: no usable photo. 1450 W Addison is a garden behind a wall since 2024 at the latest: the house is taken out.
- 2241 W Roscoe, 2208, 2212, 2216 and 2311 W Roscoe differ from their photos in details and are still as an earlier round drew them.
- Loggias and deep balconies are dark fields with a railing, nobody can stand in them.
- The side streets were not walked. Dusk, snow and a phone were not looked at.

## Checks

`tsc`, `book` 10/10, `near` 8/8, `papers` 33/33, `free` 12/12, `fronts` 9/9. `houses` 3/4: `hung.ts` does not know the new places by hand yet. Not run: `walk`, `walkfree`, `green` and the full set.
Six views on Damen, Addison, Roscoe and Belmont with `cost.mjs --near 320`, against the commit this round began with: 640 k triangles on average before and after, two to six draw calls more in a view (part of that comes from other jobs).

## To be made again

`hung.ts` (the suite `houses` names the places), `houses.bin`, `fences.bin`, and `ways.bin` near the houses drawn by hand.
