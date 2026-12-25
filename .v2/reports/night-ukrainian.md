# Ukrainian Village and East Village, second night

143 buildings built by hand from photographs, most of them in whole blocks with gardens, fences and stairs; LaSalle II mended. Pictures: `night-ukrainian-1.jpg` (Winchester, Damen, Wolcott), `night-ukrainian-2.jpg` (Cortez, Thomas, Western, Augusta, Division).

## By street

| Street | What stands there now | Photos of | Score |
|---|---|---|---|
| Winchester, Thomas to Division, both sides | 26 houses: cottages with carved boards, flats with stone caps, four greystones, the house behind the board fence at 1107 | May 2025 | 8 |
| Winchester, Augusta to Thomas | 18: the row of gables on the west side, 1023, 1009 and the glass house 1011, four new apartment houses | May 2025 | 7 |
| Damen, Thomas to Division, both sides | 19: the mansion with the round tower and green iron at 1115, stone fronts 1108 to 1114, the red house with the witch hat at 1102 | April 2025 | 8 |
| Wolcott, Thomas to Division, west side | 16: green copper zigzag at 1108, porch with a sun at 1106, blue doors at 1124 | April 2026 | 8 |
| Wolcott, Augusta to Thomas | 12, among them the new building at 1057, the sculptor's studio at 1007, the new flats at 1005 | April 2026 | 7 |
| Cortez at Saint Volodymyr | rectory with copper dormer, community house with flags, five houses | November 2023 | 7 |
| Oakley and Leavitt | nine houses, among them the Sylva apartments at Augusta | November 2023 | 7 |
| Thomas, Leavitt to Western | 17: the row of two-flats 2215 to 2247, the house with blue tiles at 2319 | November 2023 | 7 |
| Western, Augusta to Thomas | the brick substation (the game had a white office tower), the music bar at Cortez, the corner of Thomas, nine shop fronts | November 2023 | 7 |
| Augusta, Saint Helen School | school and hall anew: brown brick, arched door, apron of slates | November 2023 | 7 |
| Division | the keyhole front at Damen, four fronts at Winchester | April and August 2024 | 7 |
| LaSalle II | walls lowered to 18.5 m, green hipped roof up to the 22.6 m of the survey, iron fence and banner on Division | June 2025, April 2026 | 7 |

Scores from 0 to 10 are my own. Checked by one person against the photos, no second critic.

## Is it still so?

| Place | Found | Source |
|---|---|---|
| Saint Mary Hospital | open, name kept, new owner since March 2025 | news 2025, 2026 |
| Saint Stephen King of Hungary | open as a Hungarian mission | parish lists 2025 |
| Saint Helen School | holds a city license; one map service calls it closed. Left open | licenses December 2026 |
| Tavern at 1801 W Division, Rainbo Club, Inner Town Pub, Gold Star Bar, Dusty Groove, bakery works at 1011 N Damen, Kasama, athletic club, drive-in, music bar at Western, garage at Augusta and Paulina | all licensed at their address | licenses December 2026 |
| Gallery at 1010 N Ashland | no license any more. The game shows no name there | licenses December 2026 |
| Moorish Science Temple, San Marco Church | nothing found either way, left as they are | search |
| 1057 N Wolcott | low shop torn down, three floors built, shop still boarded in April 2026 | permits 2023, photo 2026 |

License records: active business licenses of the city, dataset uupf-x98q. A license shows that a business is registered at the address, not that its door is open.

## How houses were matched to photos

The photos carry a position. I first turned it into map metres with a fixed factor, which is 4 to 5 m off here. After the conductor's note I went through the matches again: they rest on readable house numbers, on the shape of the outline (which side the bay is on), or on the neighbors in the same picture. One was wrong and is mended (1005 N Wolcott, first put at 1006).

## Weak

- Seen only from the side or in part: 1109 and 1103 N Damen, 1022 and 1026 N Winchester, 2243, 2231 and 2217 W Thomas, 2230 W Cortez, 1103 N Leavitt. Their windows and doors are partly guessed.
- Rear and side walls everywhere come from the page and the rules, not from photos.
- The north and east sides of the substation are after one picture, its west and south sides are guessed.
- Left as before, no photo found: 1142, 1143, 1123 and 1101 N Winchester, 1028, 1042 and 1044 N Winchester, 1101 N Damen, most of Honore, Wood, Hermitage, Paulina and Marshfield, Haddon, and most of Division.
- New buildings of `.v2/new/ukrainian.md` other than those named above have no page.
- 1029 N Winchester has permits of 2025 to tear down and to build three floors. No photo shows it, so the old house stands.
- Scaffolds seen in 2023 at Saint Helen School are left out.

## For the end of the night

- The walk lies 1 to 1.5 m closer to the curb on the west side of Winchester (Augusta to Division) and Wolcott (Thomas to Division), and is narrower on Damen (Thomas to Division). `ways.bin` and `fences.bin` have to be made again.
- `houses.bin` was not touched.

## For LOG.md

- Ukrainian Village: 143 houses, schools and shops after photographs of 2023 to 2026. Guessed: what no photo shows, which is most side and rear walls, and the parts named above.
- Murals, banners and signs are own designs with plain words. The music bar and the shops carry no names of their own.
- Saint Helen School is shown as open. The evidence for that is its license.

## Tests

- On the state handed in: `tsc` clean, `book` 4/4.
- `houses` 3/4: 17 spots are missing in `hung.ts`, all of them backdrop south of Augusta (12 of `edge:137`, 5 of `edge:133`), none of this part. They were in the list before it was made again on the common branch. Before that merge `houses` was 4/4.
- `fronts` 9/9, `free` 12/12, `visit` 12/12: run after the merge with the common branch, before one house was moved from 1006 to 1005 N Wolcott, and not again since.
- Cost, four views on Winchester, Damen and Wolcott against the common branch of 07:56 UTC, before Thomas, Western and Division were built: triangles +0.1 % on average. `cost.mjs` counts up to 16 more draw calls, because it runs without the module that joins these groups in the browser. Draw calls in a browser were not measured.
- Browser suites were not run.
