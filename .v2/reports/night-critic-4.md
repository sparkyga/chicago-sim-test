# Critic 4: Old Town, Gold Coast with the lakefront skyline, Near North Side

Picture: `night-critic-4.jpg`, above before, below now. New files: `src/landmarks/hoods/goldcoast-shops.ts` (the shop front all three parts use), `oldtown-shops.ts`, `nearnorth-shops.ts`.

Walked on sheets, both sides, from the sidewalk across: Wells, North, Sedgwick, Lincoln, Clark, LaSalle, Dearborn, State, Astor, Rush, Oak, Division, Clybourn, Halsted, Larrabee, Orleans, Elm. Skyline from North Avenue Beach, Oak Street Beach, Belmont Harbor and the lake. Side streets of the Triangle, Burton Place and the rows west of Larrabee were only seen in passing.

## Found and mended

The houses are good. What a neighbor would laugh at was the ground floor: on every shopping street the names were made up by the rules.

| Street | Was | Is |
|---|---|---|
| Rush, Cedar to Delaware | five times TWO FORKS where Gibsons stands; a gap in the row at 1043; a brown brick front at 1031 | Gibsons, the new house of 2024 with Carmine's upstairs (open since January 2026) and The Bellevue (2023) by hand; 1045 with its great window; the other shops by name |
| Oak, State to Michigan | made-up names | 25 shops by name |
| Division, State to LaSalle | made-up names on the bars | the bars and shops by name; the supermarket in the foot of the Sinclair with its glass hall |
| State, Dearborn, Clark, LaSalle | the same; blank panes at State and Division | names, goods behind the panes, car dealers on Clark |
| Wells, Division to Eugenie | half of the shops without a name, half with a wrong one | names on both sides |
| North, Clark to Larrabee | the same | names where the list has one |
| Clybourn, Halsted, Division west | dark panes at NewCity and at 1200 and 1275 N Clybourn | shops, goods, blinds |
| 1528 N Wells | a lawn with trees | a gravel lot with a rail and grasses, as on the aerial photo of 2025 |
| 1417 N Wells | a closed hall | The Scout, licensed since September 2025 |
| Astor, 1400 block | boards 1.8 m high along a front garden | iron |
| 435 W Menomonee, the temple | a hedge by rule across the wide way in; the sign hung in the air once it was gone | open, the sign on a foot |
| 641 W Division | a slot between bay and steps that nobody got out of | a planter of brick in it |
| Skyline | 400 Lake Shore Drive a plain pale box | stepped, blue, 261 m, closed on the outside since July 2026 |

## Sources

- Names: active business licences of the city (data.cityofchicago.org), read in December 2026, and its permits for signs. A shop in neither has no name.
- 1043 N Rush: two photos of March 2024. The Bellevue: the same photos, and a drawing from before it opened for the side on Bellevue Place. Gibsons: photos of 2007 and 2013. 400 Lake Shore Drive: two photos of its architects, 2026.
- For each new site `robots.txt` was read first.

## Weak

- A licence gives the address, not the place of the door. In long buildings (NewCity, 1234 and 1565 N Halsted, 900 N Michigan, 25 E Oak, 1639 N Wells) the order of the shops is a guess. A licence can also outlive a shop.
- Names are in plain letters without marks or lettering of their own. Shop fronts have the right name but colours of my own; only the three houses at Mariano Park follow photos. Two walls of Gibsons rest on a photo of 2007.
- FOR RENT stands in a few windows where the list has nobody. That is a guess too.
- 1520 N Wells has a permit to be torn down of May 2026. It stands, without a tenant.
- Not done: the towers of 1201 N Clark and 1165 N Clark are drawn as plain glass; the foot of the Mark Twain Hotel has empty panes; one shop at Orleans and Oak and a few on Lincoln, Sedgwick, Delaware and at Division and Wells keep names of the rules.
- From both beaches One Bennett Park stands before 400 Lake Shore Drive; one sees its steps from the lake.

## For others

- `inside()` in `northcenter-shops.ts` stayed dark at night: it cut with the colour of the reflection. The conductor has mended it.
- Names of other parts are in `today.ts` as boards. Here the names are part of the drawn shop fronts, with their glass and doors, so they stay in the three files.
- To "fences": nothing.

## Checks

- On the last state, common branch up to 2e5302de merged (houses torn down since 2022 are off the map): `tsc` clean, `book` 5/5, `fronts` 9/9, `free` 12/12, `visit` 12/12, `papers` 33/33. All 119 walls that carry a shop front here still have their house. `skyline` in the browser 8/8 was run before that merge.
- `houses` 3/4, also before that merge: the list `hung.ts` has to be made again (`HUNG=1`), some 30 spots of these parts are new. One it names is not from here: [349, -3863], edge:86.
- `cost.mjs`, six views on Rush, Oak, Division, Wells and Halsted Street against c6f87ee7: 3 to 8 draw calls more a view (it counts every group for itself), triangles the same.

## Lines for LOG.md

- Gold Coast, Old Town, Near North Side: shops carry the names in the city's list of business licences of December 2026. Where in a long building each one is, is guessed.
- 400 Lake Shore Drive is drawn in `skyline/towers.ts`; the plain block of the survey is left out in `skyline.ts`.
