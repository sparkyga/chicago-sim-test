# North Center, finishing round

Picture: `finish-northcenter.jpg`, twelve places before and after, game only.

## Done, first hand-in (04:15)

- **Main streets by hand after street photos, 161 fronts** on about 140 buildings: Lincoln from Addison to Irving Park, Western from Nelson to Irving Park, Belmont, Clybourn, Damen, Addison, Irving Park south side. Files `landmarks/hoods/northcenter-ave*.ts` (Lincoln, Western, Belmont with Clybourn, Damen with Addison and single places, Irving Park).
- They are lists, not programs: `northcenter-front.ts` draws a front from the wall's two ends, the height, rows of windows (`middle:width*sashes` in hundredths of the width), a ground floor as letters (`| ww d ww | D |`), parapet, cornice, bays, open balconies, awnings, signs. What the list cannot say is a small function beside it. The skin stands 6 cm before the mapped wall; `body` replaces a mapped house whose outline or height is wrong. Another part can use it.
- **Pages: 256 in `book/northcenter-streets.ts`** (main streets, looked at one by one, 131 of them for hand-drawn fronts) and **1,071 in `northcenter-photos.ts`** (the chain, two rounds, 1,457 pictures of 1,201 houses read, 1,072 houses seen well enough). `.v2/photos/lines/northcenter.txt` keeps these 1,072 and photo-factory's readings of 153 more; `northcenter-own.txt` keeps every line of mine, the unusable ones too. No house has two pages.
- Names on the boards are those of the licences of December 2026 where there is one. A name read off a photo of 2018 to 2024 stands only where the trade is still plausible.
- **Bell School**: the wing toward Claremont and Waveland after photos of April 2024. **Galilee Church**: brown roof, green needle, the way in at the corner. **St. Benedict parish hall** was a PUBLIC SCHOOL of tan brick, is a gable of brown brick with a pointed doorway.
- Tools: `sideby.py` (photo and game side by side, ten houses a sheet), `walls.py` (the street walls of a house as `k.wall` wants them).

## Crossed out in `open.md`

Looked at, no fault any more or none in reality: awning -2018,-3108; slab -2049,-3118; fin -2827,-1855; HALF INCH BOLT; bank with floating blocks (drawn anew); slanted beam -2389,-3621; green wall -2004,-2097; store -2570,-1632; Wolcott -2163,-2362 and -2396, -2147,-2463; white wall -1976,-2400; barn -2786,-2969; yellow boxes -2768,-2058 and -2321,-1559; ICE & COLD STORAGE and its fence; plank fence on Berenice; firs -2460,-1500 and -2151,-3096; St. Benedict's steps. **True to the photos**: the row of garages before shops at -2359,-2128; the red wall with five small windows at -2531,-1961; the long plain wall of the drugstore at -2978,-3740 (its brick is brown now). Bell's wing, parish hall and the dark block on Irving Park (its side toward the tracks): done.

## Checked

Houses of the chain against their photos, three times forty, by helpers that knew nothing of the pages (0 fine, 1 small, 2 clearly different, 3 like another house):

| | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| after the first run | 1 | 13 | 20 | 6 |
| after photo-factory's new rules, other houses | 0 | 9 | 22 | 9 |
| with hips, gables and wings, other houses again | 0 | 16 | 19 | 5 |

No gain can be shown: the third count is a little better than the first, by no more than chance gives with forty houses. In every count more than half are clearly different or worse. (The first line stood here as 1/14/19/6, miscounted.) Third count: wide porch became a narrow one 17 of 40, wall colour 15, attic or upper window 6, porch missing 5, roof shape 5, parapet lost 5, black cornice 4, bay 4. Prompt, places and all verdicts: `.v2/photos/judge.md`. Right in most cases: storeys, material, side of the bay. Wrong most often in the second count: porch missing or too small 17 of 40, windows wrongly grouped 8, wall colour 7, raised entrance lost 6, hip roofs 5 of 5, stairs as a slot in the wall 5, heavy black cornice 5. The list with places went to photo-factory.
`book` 10/10, `fronts` 9/9, `free` 12/12, `near` 8/8, `papers` 33/33, `visit` 12/12, data 17/17, `tsc`. `fronts`, `free`, `papers`, `visit` and the data tests ran before the last merges, `book`, `near` and `tsc` after the lines went in. One of several runs of `free` was 11/12 (430.6,-1268.6, outside this part; not looked into). `houses` not run here. Flicker on 45 views of the main streets: two places of 20 pixels, both from the rules. Triangles in six views of the main streets 0 to 4 % fewer than before, one view 0.5 % more; up to five more draw calls.

## For the conductor

- `build_houses.py` has to run (about 1,300 pages). `near.json` is made anew on this branch.
- 3651 N Damen (-2347.4,-3153.4) is a new house of three floors in the photo of 2024; the survey has 5.5 m. It stands as a body of its own here; the conductor has put it into `raised.json`.
- Lines of other files taken out because a house was drawn here: `rest.ts` 3, `western.ts` 13, `southport.ts` 1, `lakeviewwest.ts` 1, `lakeviewwest-blocks.ts` one entry (2857 N Clybourn).

## Weak or open

- **Folded gables, eleven seen on 360 views of the side streets**: on wooden houses whose mapped front has a bay, the gable follows the outline and comes out split, spiked or overhanging. Eye points: -3095,-3673.9; -2977.6,-3739.5; -2417.5,-2975; -2688.7,-3467.4; -2973.3,-3535.6; -2771.7,-3500.7; -2291.1,-2267.9; -2469.6,-3177.1; -2297.2,-3180.4; -2673.9,-3634.4; -2247.9,-3684.6. A rule, not mended here.
- Strips and patches of glass block (rule) read as a teal plate over a window from across the street: -2448.9,-1650.1; -2558.4,-3275.3; -2941.7,-1946.2; -2130.4,-2086.1; -3064.7,-3091.1; -2474.3,-3704.9; -2148,-2979.4.
- Blank upper fronts: -2290.6,-3279.9; -1944.2,-3203.1; -2073.6,-2896. The first and the last stand in `open.md` too, I had crossed them out after one look in winter; they are still faults. Large blank wall at the alley: -2659.7,-2929.3. The same red two-flat with a bay five times in a row: -2963.8,-3093.9 (the photos show such rows there, but not five alike).

- Irving Park: most photos are taken from the walk, so floors over the shops are the survey's and the records'.
- North of Clybourn, 1911 W Irving Park and 3738 N Lincoln: a squashed row of windows over the shops, no usable photo.
- Of 14 houses the chain left in doubt five have a page by hand, 3651 N Damen is drawn new; three were still being built in the photo, the others are hidden by trees.
- Belmont 1808, 1906, 2230, 2232, Damen 2835, 3023: every picture blocked.
- Lane Tech stands on the other side of Western, in no part of this list.
