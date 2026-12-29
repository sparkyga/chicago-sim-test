# Lake View between Southport Avenue and Broadway, the polish round

Branch `claude/v2-polish-lakevieweast`. Picture: [before and after](polish-lakevieweast-1.jpg), twelve places, each pair one above the other.

| Place | What was wrong | What was done |
|---|---|---|
| The largest plain buildings, first 155 of the list | windows in a grid, one colour, sheds where lofts stand | 133 pages: height, court and roof from the survey and the picture from the air, year and number of flats from the county, use from permits and licences. The rest were drawn by hand already or are drawn better by the rule for houses on stilts |
| The Point at Clark, where Clark, Halsted and Barry meet | a tan block over a row of invented shops | drawn whole: round tower of green glass with its red crown, strips of green glass, the band with the names, blank panels and the holes of the car deck behind |
| 3833 N Broadway; Viridian, 734 W Sheridan; 2831 to 2841, 2859 and 2940 to 2944 N Halsted; 867 W Buckingham; 3046 N Halsted | black, white or orange boxes | drawn whole after the street camera, with roofs after the picture from the air |
| Belray Apartments, Racine and Belmont | an orange box | drawn whole after what its owners and architects say of it |
| Clark and Halsted, 3047 N Clark | a thin tower with a split top | the survey had measured a billboard: a low brick house, the billboard on posts over it |
| 3245 N Halsted | a brown shed | the black glass front with the rainbow |
| Addison at the L | the Sports Corner in giant blocks of stone, its neighbours by rule | pale brick with thin bands; pages for 932 to 936, 948 and 950 after the street camera |
| Diversey, Orchard to Greenview | 22 houses whose pages had been taken out | 22 pages from records and the roof from the air |
| 30 corner houses and rows | the long side to the street a bare wall | pages with `round`: windows, cornice and bays go round the corner |
| 1255 W Diversey, the market at Halsted, the outpatient building | shop windows that looked like shutters | dark glass with bars, doors |
| Belmont, Sheffield, Southport, Lincoln | some 85 houses by rule | a page each from the county's records; new houses say how they are put together (`type`); neighbours differ |
| Roofs | dark on every page that did not say otherwise | 1,200 roofs in the colour they have from the air in 2025, most of them white (`roofs.py`) |
| 20 shops on Belmont, Lincoln, Southport, Clark, Halsted | invented trades | the trade of the licence |

## Sources

Street camera of October 2022: the houses named "after the street camera", 0 to 60 m away. Everything else has no photograph that is open to us, and its page says so. Known there: outline, height, year, flats, use, roof, court. Guessed: brick, windows, doors, balconies. For the Belray only the words that a search shows were read, not a picture. No closed site was used.

## Checks

Triangles at six views of this part: 1,369 k before, 1,370 k after, draw calls 0 to 3 more. `book` 8/8, `near` 8/8, `fronts` 9/9, `papers` 33/33, `houses` 4/4. `free` 12/12, but with `SIM_SEED=912855` a boat at 1592,-101 cannot be boarded again; so it is on the common branch of 06:14 without this one.

## Weak

- 3252 N Kenmore was a church; it stands as a brick house with round heads, without its two corner towers.
- 3200 N Clark at Belmont was a building site when the camera passed. It keeps its front from the permit.
- 74 smaller houses on Racine and those on the side streets have no page and stay with the rules.
- The 85 pages on Belmont, Sheffield, Southport and Lincoln were looked at on sheets, not one by one, and rest on no photograph.
- The walk along the sidewalks (`WALKS=1`) was not done in this part.
- Seen and left: 829 W Belmont (3200 N Clark) has flat grey panes in its ground floor; 3225 N Southport shows a bare narrow end to the street.
- The mural on Clark at Buckingham is left out.

## For LOG.md

- Guessed: all of the Belray but the arches, the glazed brick and the green roofs; the backs of the houses on Halsted and Broadway; brick and windows of most large flats between Halsted and Pine Grove.
