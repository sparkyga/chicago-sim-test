# Planes: flicker, banks and tracks, the start

## The start

Measured with `tests/tools/weigh.cjs` on a finished build, until nothing has loaded for six seconds. The 15.8 MB of the last round fit the same count without `beyond/far.bin` (3.5 MB, fetched after the button), so that file was most likely left out: with it the same build is 19.3 MB on a computer.

| | before | now |
|---|---|---|
| phone, by day | 18.5 MB | 13.0 MB |
| phone, by night | 18.5 MB | 13.45 MB |
| computer, by day | 19.3 MB | 13.7 MB |
| computer, by night | 19.3 MB | 14.15 MB |
| phone, until the button | 10.9 MB | 9.6 MB |

What made the difference to the round before (08c618d8, 18.1 MB on a phone): about 0.4 MB, nearly all program: parts of the city near the beach (+0.24), the pages in the worker (+0.05), roofs (+0.06), tiles (+0.03).

- **The build packs every map file once more** (`tools/tight.mjs`, read by `src/world/tight.ts`): steps from one number to the next, bytes in planes. A fifth smaller, 15 MB less in `dist`, and every array the same (suite `tight`; `TIGHT=dist/data` compares a whole build). The files in the repository stay plain, no tool has to know of it. The light of the street lamps was a picture of 0.65 MB; now the lamps are kept and the picture is worked out, with what differs.
- **The city around the map comes in parts** (`pipeline/split_beyond.py`, called by `build_beyond.py`): what is tall at once (0.5 MB), rows of houses and clumps of trees when the eye is close or high enough, lamps and cars when it gets dark, the fine picture of the ground to the horizon when somebody is more than 12 m up or opens the large map. Before, a phone fetched the whole horizon.
- **Neighborhoods that count as seen from afar** are fetched whole before the start. A new list of the map (`laid`, for what modules have paved) was unknown to the suite `near`, so 27 more of them counted: 0.9 MB. Now only those with artificial turf do, which is green from afar.
- `near.json` has to be written again after the last change to the program (`NEAR=1 node tests/sim/run.mjs near`), or changed parts are fetched before the start. The build names them.

## Flicker

- **A rule for everything built by hand and for props** (`src/world/build/apart.ts`, suite `apart`): where two colours lie in one plane the smaller piece comes 5 mm forward, on a detail 10, and what was a little before it makes room. 0.3 microseconds a triangle, 0.8 ms for a group on average, 14 to 23 ms for the largest one (Prairie Avenue houses). Signs hang 8 mm farther out.
- Walls that parts of a building share are found where they stand side by side, not only when both ends fit; curb stones follow the paving behind them.
- By hand: a doubled fence at the bird sanctuary, the party wall at 1836 and 1842 N Western.

| | before | now |
|---|---|---|
| whole map, `planes.mjs`, places | 12,416 (13,342 m²) | 3,980 (8,769 m², of which 5,500 are the stand-in of Wrigley Field, which is never drawn together with the park) |
| hand-built and props (`prop2`) | 7,365 | 959 |
| 240 random views on sidewalks of main streets | not taken with this list | 8 places, 7 of them under 50 pixels |
| 24 views from 60 and 180 m up | not taken with this list | 7 places, 318 pixels, all 120 m away or more |

Of the 75 places left on the list of the last round, about ten still fight in the pictures of the check; those looked at closely are seen only from inside a closed building or from under half a metre. The rest are gone.

## Banks and tracks

`finish-planes.jpg`: ties, seam, corner at Roscoe, bank at -1873,1495; above before, below now.

Helpers looked at 39 places of `open.md` in 110 pictures: 9 clean, 1 not to be told, 29 with a fault, five of them plain to see.

Mended by rule: ties that looked through the wall beside the track; the slit in a wall and the hole in the ground before it where two tiles meet (Ravenswood); gaps between single steep triangles of concrete, and single ones in a bank of grass or gravel. By hand: a wall that stood alone on the corner lawn at Ravenswood and Roscoe; an open box of gravel beside the walk at Wrightwood (-1924,-979), now the natural bank; scraps of lawn between concrete beside the red bridge (-2350,-942).

Tried and taken back: walls that follow their bank down. 720 walls came lower, but below bridges the crumpled bank behind them showed.

No fault for a player: parked cars in the bank of The 606 (-1909,647 · -1899,630) are seen only from inside the bank; Ashland (-1485,345) is smooth in the heights, 0.4 m over ten metres.

Clean when looked at: -3008,672 · -3091,690 · -112,1465 · -2490,-1095 · -1429,-120 · -1972,-2074 · 1720,839 · 1491,1319 · -220,-450 · 851,-3251 · 2175,874.

## Asked for at the end

- **Signs spelled letter by letter** (`spell` in `walls.ts`) with the phone setting, 390 x 780, against the same build without that one branch, both in turn: 0.5 and 0.7 % on two streets, 0.2 and 0.8 % on the two fullest of 16 views straight at shop fronts (4,105 and 3,680 pixels of lettering, 234 and 183 ms a frame). Runs of one view differ by up to 8 %, so all this is within the noise. Drawn in software: that counts the work of the shader, but the cost of reading a texture on the chip of a phone may be another one. Nothing changed.
- **Iron fences as pale sheets over the water** (761,-2949; 693,-3025; 956,-2460): not seen. Summer, noon at 1280 x 800 and 480 x 270, sunset at 1280 x 800 for two of them, from 25 to 50 m: bars everywhere, fewer from afar. Perhaps mended with the railing at Belmont Harbor. Nothing changed. If somebody sees it again, the window size is needed: the rule is code 40 in `glsl.ts`, by metres to a pixel.

## Left

- The bank at -1873,1495 has some teeth left at its lower edge.
- Wall end with an open side: -1967,-2190. Slab over the edge of the bank at 1462,-1400. Wall pieces on the slope at -2621,-418. Green teeth at 1178,-2061.
- Ground: slivers of paving over each other, about half of what there were.
- On a phone nothing was tried, only counted.
- By night a computer is still 0.15 MB over 14. The next large pieces: the main script (2.8 MB packed, all games in it from the start) and the far tiles (3 MB, of which only the tall buildings show from the street).
