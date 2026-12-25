# Critic 3: Sheffield and DePaul, Lincoln Park west and east of Halsted

Branch `claude/v2-night-critic-3`. Picture: `night-critic-3.jpg`, before on the left, after on the right.

Walked in the game, both sides: Lincoln (Dickens to Wrightwood), Halsted (Willow to Wrightwood), Clark (Armitage to Fullerton), Armitage, Webster, Fullerton, Sheffield, Racine, Clybourn; Seminary, Kenmore, Clifton, Bissell, Fremont, Dayton, Belden, Lill, Altgeld, Cleveland, Orchard, Grant. About 870 pictures on 32 sheets.

## Found and mended

| What was wrong | Where | Now |
|---|---|---|
| Shop windows of the new fronts were empty grey panes, while the houses by rule beside them have shelves and lamps. The newest blocks looked the most dead | Lincoln 2300 to 2380 and 2400, 2518; Halsted 1727 to 1733, 1925 to 1973, 2001, 2117, 2201 to 2209, 2441 to 2557; Clark 2300 to 2337; Fullerton at Sheffield; 1970 N Halsted; 2075 N Lincoln; 401 W Armitage | something behind every pane on the ground floor. New: desks, machines to train on, mirrors with chairs (`lincolneast-indoors.ts`) |
| No word over the shop fronts | same | 49 boards say what is sold, in plain letters, no names. Kind and trade come from the city's list of active business licences of 25 December 2026. Where none was found: desks, blinds or "for rent" |
| 2376 N Lincoln, the white corner at Fullerton | licence of May 2026 | a restaurant at the point |
| 1961 N Halsted | licence of October 2026 | a wine bar |
| School of Saint James, 2101 N Fremont: a hole in the top floor, a stump of wall alone at the corner | storey added, opened April 2025 (news); its wing on Fremont has a new roof in the aerial photo of 2025, not in that of 2022 | the fourth storey is there |
| 2045 to 2053 N Seminary: five houses, forty metres of wall, no door | records of the county: five addresses | five doors with steps |
| 1835 N Halsted had no way in | street camera, October 2022 | wide arch with a black gate |
| 756 W Willow: bare wall | same | the large pane of glass blocks, two bricked up arches |
| 2142 and 2119 N Seminary: building sites that looked like two green bins on a lawn | | boards down both sides, bare earth, cabin, permit board |
| 822 W Altgeld: the old yellow house, built by hand | permits of August and November 2022, aerial photo of 2025 (hint of `survey`) | the three storeys that stand there, with steps, a deck and a pergola; the front is a guess |
| 910 W Webster and 2218 N Halsted: pages of houses of 1891 and 1886 | permits of 2019 and 2017, aerial photo of 2025 | the new houses. Found by holding every address in the three books against the permits to tear down |
| 421 W Belden: a corner between steps and bay that nobody got out of (found by the sweep of the conductor) | | filled with stone |
| Black holes in the front of the Apollo | | cases with posters |
| Yellow and golden brick came out as mustard | 31 colours in three books | less strong; painted houses stay as they are |

## Names for the shops by rule

193 rows in `src/landmarks/hoods/today.ts` (the list of critic 5): Lincoln, Halsted, Armitage, Webster, Clark, Clybourn and five more streets. Glascott's, the Athenian Room, Kelly's Pub, McGee's, Floriole, Lilliput Books and so on stand where they are. Every name has a licence in force on 25 December 2026. Looked at from 28 places; in about ten of them trees, cars or a bad standpoint hid the boards.

Weak:
- Which shop stands where follows from the house numbers, not from a photo: in long buildings a name can be one window off.
- A valid licence does not prove an open shop.
- The rules' own hanging signs and windows do not know the new names: BAKERY hangs beside a pasta restaurant at 1966 N Halsted. `sells` in a page would mend it house by house.
- Shops named after a living person say their trade instead. Shops without a match keep the invented name.

## Still so

Licences in force: Kingston Mines, Lincoln Hall, Greenhouse Theater Center, Victory Gardens (Biograph), Apollo, Pequod's, the tapas restaurant at 2024 N Halsted, Steppenwolf.

## Left

- Guessed: how the new storey of Saint James looks and how high it is (19 m); where the doors of 2045 to 2053 N Seminary sit; which of two shops in one building is which, where a licence gives only the address.
- 2551 N Halsted, the hardware store: its licence ran out in April 2025 and no news of a closing was found. It keeps its shelves, without a name.
- The Porter, 2411 N Lincoln, and the ground floor of 2518 N Lincoln: most tenants unknown.
- Not found out: Holy Covenant and Saint Teresa of Avila, whether anything changed since 2022. Their names stay.
- Fronts that rest on photos of April 2008 (Seminary, Kenmore, Clifton, Bissell, Fremont, Dayton): what was painted since is still not known. No newer open photo of these side streets was found.
- New houses without a page (2050 N Clark, 1944 N Sedgwick, 2347 N Cleveland, 1720-1722 and 1909-1955 N Dayton, 1843-1851 N Fremont): not reached, they stand as the rules draw them.
- 2033 N Sheffield, 419 W Armitage, 1726 N Clybourn and 2034 N Fremont have permits of 2026 to tear them down and no other proof. They stand, as `survey` decided.

## Sources

Business licences and permits of the city (data.cityofchicago.org), records and aerial photos of the county, street camera of October 2022 (`street`). Web searches for eight places. One news page (abc7chicago.com) refuses Claude by name in its robots.txt and was not opened; the year of the storey comes from the search result.

## Seen elsewhere

- `free` with `SIM_SEED=110867`: a bus at [514, -1006] cannot be moved. The common branch of 09:50 fails the same way, so it does not come from here.
- `free` with `SIM_SEED=611416`: [1036.7, -167.6] at y 7.8, the closed court inside the flats at Clark and Dickens, and the slit at [410.5, 627.8] between a house and the new one north of Willow Street that `survey` put in. Nothing made by hand is near either. They want a door or a ladder, and those are the lead's.
- One outline on the map can be several houses; the rules then give one door or none. Found here only at 2045 to 2053 N Seminary.

## Checks

- Merged with the common branch of 11:13: tsc clean, `visit` 12/12, `houses` 3/4 (one spot, [96.6, -2702.2] `w:bodyshop`, not from here). On that of 11:26: tsc clean, `book` 5/5, `fronts` 9/9.
- `free` 10/12 with `SIM_SEED=611416`, the same on both and three times over: two places nobody gets out of, see above. An hour earlier, with other seeds, it was 12/12.
- Ten views before and after: 0.2 % more triangles at most, 0 to 2 draw calls more. Four of them again with the names and the last merge: no more triangles or draw calls than at the start. Looked at by day in summer and, six, at night. Browser suites not run.
- After the last merge all 193 boards were held against the walls the rules draw: each has its stretch.

## Lines for LOG.md

- Lincoln Park and Sheffield: the names over most shops, and the trades on the fronts made by hand, follow the business licences of December 2026. Boards, letters and colours are made up.
- The fourth storey of Saint James School is there since April 2025. Its look is a guess.
