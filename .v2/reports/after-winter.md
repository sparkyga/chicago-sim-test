# Winter, the first two rounds

Pictures: `after-winter-1.jpg` (six places before and after). Clock set to December 25, 8 am to 10 pm, in clear, cloudy, rain, fog, falling snow and "the day after snow" (12 cm, sun), in third person, and on a phone at 5 pm. Streets: the ten of `streets10.txt`, fifteen sidewalks drawn by lot, parks, the harbor, a platform.

## The worst things, in the order they were mended

| # | What was wrong | Now |
|---|---|---|
| 1 | The player stands in the snow in a T-shirt | In the cold a jacket in the color of the shirt goes over short sleeves, a dark one over a light shirt. Off indoors and in the Look tab. Parka, hoodie, sweater stay as they are |
| 2 | Tire tracks a yard wide and black, read as shadows of trees | As wide as tires, with gray slush in them while it snows |
| 3 | Fog could not be seen: blue sky, clear for 200 m | One milky gray up to the roofs; what is as far away as one can see is gone |
| 4 | Trees on the day after snow looked like cherry blossom | The twigs are white while it falls, afterwards nearly bare |
| 5 | Bare trees carried brown dots and an orange tint like dry leaves | Locust and pear have hardly any, oak half; twigs are grayer |
| 6 | Asphalt navy blue under clouds, with no sign of winter | Gray, with salt that dries whitish at the curb and between the wheels, from December to March |
| 7 | Shopping streets without a light in the trees at five in the evening | Small warm bulbs wound closely round the trunks and single ones in the crowns, on fourteen stretches, end of November to January 5. Not on phones |
| 8 | Snow lumps along walks stood up like paper tents | Flat |
| 9 | Clover and weeds green in the pavement in December | Brown, less than half of the weeds |
| 10 | Few people at five in the afternoon | A third more from 4 to 7 pm, and fewer stay in below 25 F |
| 11 | Shop windows hardly lit the sidewalk before them | A little brighter, a seventh; more looked like daylight on Milwaukee Avenue |
| 12 | Crab apples and hawthorns full of berries, at night a tree in red leaves; with snow on it, pink blossom | A third of the berries by Christmas |
| 13 | Tire tracks blurred at one's feet | Slush breaks off in clumps |
| 14 | Willows far away as yellow-green bushes | Duller. They stay yellower than the others, as their twigs are |

Looked at and left as it is: lines swept free of snow on the tennis courts (made so on purpose, somebody plays there all winter with an orange ball); wreaths hang on their doors; windows differ in color and what stands behind them; steps are shoveled, landings are not; ponds have ice with snow on it, the harbor floes.

## Cost

Measured in the browser at 5:12 pm on December 25 at the ten streets, without people and cars, the tree lights off and on: one draw call more in eight of them, none in the other two (Ukrainian Village, Astor). Wells 148 to 149 calls, 1161 thousand triangles both times. The largest set has 28,756 points (Pierce at Milwaukee). Phones have no tree lights. Triangles by `cost.mjs`: 1263 thousand on average over the ten, the same as the common branch before the last change. Nothing else here adds triangles or draw calls. What the ground costs per pixel on streets in winter was not measured.

## Sources

Reports of the Old Town service area (what the search showed): lamps and trees on Wells Street are decorated for the holidays. For the other streets nothing was found; that they do the same is an assumption, and it says so in `festive.ts`.

## Left, and weak

- Lamp posts have no wreaths (`props.ts` belongs to "cars" and "alleys" at the moment).
- Shop fronts made by hand (Southport) throw no light on the sidewalk: only those made by rule are in the light map.
- The new cars were looked at in snow at dusk on four streets: clear glass in traffic, patches on parked ones, they fit. The light they throw on the road ends in a hard edge now and then; told "cars".
- In half shade on snow a fine weave can be seen: the pattern the soft edge of shadows is made of. It is everywhere, snow only shows it.
- `street` fails now and then, also on the untouched base: cars or feet off the ground, near 1165,-2055 and 1371,-788.
- January 8 in the rain was looked at: the lights are down, nothing else changes. Not looked at: indoors.
- Willows by the ponds still look a little as if in leaf at night.

## For LOG.md

- The holiday lights in the trees hang where the shops stand closest. Only for Wells Street is there a source.
- The jacket a player wears in the cold cannot be chosen. It has the color of the shirt.
