# Lake View West, the polish round

Every street of the part was photographed from the opposite sidewalk, both sides, 1,345 views, and looked at by helpers. Their lists had about 160 lines. The largest plain buildings and most of the faults rated 3 on the main streets are done. Picture: `polish-lakeviewwest.jpg`, ten places, each before and after.

| What | How many | Where |
|---|---|---|
| Blocks of flats, lofts, town houses and stores drawn whole on the outline of the survey | 176 | `landmarks/hoods/lakeviewwest-flats.ts` (the kit), `lakeviewwest-blocks.ts` (one entry a building) |
| Pages for them, so that the distant view has their height and color | 176, 20 older ones replaced | `book/lakeviewwest.ts` |
| Walls and corners made anew by hand | Whole Foods on three sides, the fire escape at 3160 N Lincoln, a roof over the tables at Grace Street, a drum at the bank on Diversey, a set-back floor and a copper roof at 1645 W School | `lakeviewwest-stages.ts`, `lakeviewwest-blocks.ts` |
| Corner houses that had an almost blank wall on the street | 4 | `southport-homes.ts` (`corner`), `southport-lots.ts` |
| Smaller corrections | the band of the storage house on Irving Park Road between its windows, a page for 3111 N Hoyne | `western-irving.ts`, `book/lakeviewwest.ts` |

## The kit

A row of letters says what stands in a front from left to right, once for the upper floors and once for the ground floor: windows, balconies, bays, shops, doors, garages. It stretches to the length of the wall. Walls toward a yard get plain windows and the grey wooden stairs, walls toward a neighbor stay bare. The top of the file explains every letter. Other parts can use it: outline, letters, colors, done.

## What it rests on

No street camera has been in this part: the two rides in the tool end east of Southport Avenue, and a search round 18 places found nothing. So:

- outline and height from the survey; floors, year and use from the permits of the city and the records of the county;
- names of shops from the licences of December 2026;
- terraces, courts, planted roofs, the round corner of the bank and the turret at School Street from the county's pictures from the air of 2025.

**How a front is divided, the color of its brick and where its balconies hang are guessed** for nearly all of the 176. They look like buildings of their year and size in this city, not like the ones that stand there. An entry whose front rests on even less says "guessed".

## Up to date

- 1613 W Belmont: five floors since 2024, the map had a store of one floor.
- 3029 to 3037 N Lincoln: one block since 2025. 3019 N Lincoln: four floors since 2023.
- 17 more buildings of 2017 to 2026 that had a page and no front of their own.
- 3111 N Hoyne had five floors, because the survey had measured something higher than the house. The records have a house of two.

## Checks

`book` 8/8, `houses` 4/4, `fronts` 9/9, `papers` 33/33 on the branch with the common branch of 06:04 merged in.

Cost, seven views on Ashland, Lincoln, Belmont and Bosworth, counted with 136 of the blocks: 1,192 k triangles on average, 1,203 k before. The count without a browser shows 20 to 50 calls more, because it does not put the solid parts of the groups into one call as the game does. It was not measured in a browser.

`tests/sim/houses.sim.mjs`: whole blocks named `lw-block` are treated like the whole houses named `sph-`, which stand on their own outline too: for a neighbor only the wall next to them has to stay flat. The conductor should know that a check was changed.

The sweep for places without a way out was not run. New solid things on the ground: the posts of the roof at Grace Street, the drum at the bank.

## Weak

- The long sides of Ashland Wellington Plaza and of Jewel-Osco are still plain. So are backs seen across parking lots.
- Five blocks of red brick in a row at 3426 to 3456 N Ashland look alike. An older page says they were built as a row; left as they are.
- Fronts of the kit have flat windows. Close up one sees that nothing is set back.
- The Lincoln Belmont library with its closed bays was not looked at again.

## Left

- Town houses at 2721 to 2733 N Bosworth, 3015 to 3031 and 2816 to 2824 N Greenview, single houses on Wolfram Street, 1645 W Addison.
- 2901 N Clybourn: its long wall on Hoyne Avenue has no door and very small windows. The page belongs to northcenter.
- The gated streets round 2900 N Wolcott: houses stand on the asphalt, single boards of fence stand on lawns at (-1834,-1554), a loose panel lies over a roof at (-1974,-1597).
- A narrow box with a garage door, about ten metres high, stands on the sidewalk at Clybourn Avenue near (-2283,-1290). It was there before; what it is was not found out.
- Rules, for their owners: porches over the sidewalk at (-1771,-2470) and (-2023,-1482); a piece of picket fence alone between two houses at (-1527,-1924); a railway wall that floats over the road at (-1993,-3580).

## Lines for LOG.md

- 176 buildings of Lake View West have fronts drawn after their year, size and use. No photograph was found for them.
- Colors of their brick are guessed.
