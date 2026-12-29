# Old Town and Gold Coast: the polish round

Files: `src/world/book/oldtown.ts`, `goldcoast.ts`, new `src/landmarks/hoods/oldtown-towers.ts`; changes in `oldtown-lasalle.ts`, `oldtown-wells.ts`, `oldtown-willow.ts`, `goldcoast-towers.ts`. Picture: `polish-oldtown.jpg`, twelve places before and after.

## What was done

- 307 new pages: 190 in Old Town, 117 in the Gold Coast (most of those are the town houses of Sutton Place, 55 W Goethe and 1000 N State). Large plain buildings in Old Town went from 557 to 314, in the Gold Coast 4 are left. `plain.py` also counts some as plain that have a page (lists in `lincolneast.ts`).
- 163 W North, 1015 N Dearborn, 1800 N Mohawk: a rule for long fronts had cut them into two colours; their pages say one wall.

- By hand: 1250 N LaSalle (ribs, balconies, bare ends), Royalton Towers (three gables), 1325 and 1219 N Wells, the brick front of the garage at 230 W North, the glass fronts of the store at 801 W North, an entrance for the supermarket at 424 W Division, street floors for 4 and 10 E Elm, the name on 1516 N Orleans.
- Street by street: Wells, North Avenue, LaSalle, Division and the side streets of Old Town, State, Astor, Dearborn, Clark, Lake Shore Drive: 1,032 views on 53 sheets, looked at by helpers. What they found that was wrong and ours is mended: houses cut in two colours, blank street floors, a stair over the public walk on Willow Street, a brick arch without a way in on Wells Street.
- Shop names were compared with the city's licences of today: Wells Street, North Avenue and State Street are up to date. Added: 1325 N Wells.

## What it rests on

- **Two photos from the Hancock tower of about 2016** (the tower at 1201 LaSalle is being built on them; Commons, "875 North Michigan Avenue Chicago Vista" 11 and 12). The camera was worked out from seven and four known towers, the outlines of the map lie on the roofs within 3 to 20 pixels of 3840, and buildings were cut out one by one. Pages that use them say V. They show south and east sides, at half a metre a pixel: colour, storeys, balconies, not details.
- Street camera (2022) at Wells and Division and on Evergreen only; no ride on LaSalle, North Avenue, State or Dearborn.
- Permits of the city for storeys, materials, year; the county's photo of 2025 for roofs and yards.
- **About two thirds of the new pages have no photo of the front.** They say so, singly or in the line above them. Height, outline, year and storeys are right, windows and brick colour are what such a building of its time has.

## Weak

- 1540 N LaSalle stands behind others in both photos; colour and windows are a guess. So are 343 W Schiller, 1552 N North Park and the entrance of the supermarket (only its name and its outline are known).
- 750 W North had a permit in September 2025. The game shows it finished behind a building fence; whether it is finished was not found out.
- The LaSalle side of Moody Church has 20 m of bare brick between the windows and the front. No photo shows that part, so nothing was added.

## The sidewalks

`tests/tools/narrow.mjs` (new, two minutes) goes along every sidewalk of a part, a point a metre, and measures how much is free. `.v2/bin/walklines.py` makes its list from the map. In 65,500 points of these two parts 114 at 71 places have less than 1.05 m. Sixteen were looked at. Most are trunks (for `trees`) or walks of the map that run through a house or close along one, such as (1133,645), (957,652), (749,846), (1693,1349). One is made by hand and was left: the glazed terrace at Rush Street (1830,2063), where one passes at the curb. The stairs of 316 to 330 W Menomonee took the whole walk; they are shorter now, and one gets by at the curb.

`.v2/bin/who.py` says which buildings, with their page, stand in a view of a tour: it saves looking up places one by one.

## Checks

On the merge with the common branch of 06:15 UTC (`free`, `data` and `skyline` on the one of 06:00): `tsc` clean, `book` 8/8, `houses` 4/4, `fronts` 9/9, `papers` 33/33, `free` 12/12, `data` 17/17, `skyline` in the browser 8/8. The full set was not run. `houses.bin` has to be made again (`build_houses.py`), because pages were added.

## Left for somebody else

- Old Town still has plain large buildings west of Sedgwick Street, mostly new homes on Burling, Howe, Orchard and Mohawk. `plain.py oldtown 100` lists them.
- Triangles: four views in Old Town cost 1,154,000 on average, 1,155,000 before; calls 144.5 against 143.5.
