# Light: sky, sun, water, night and weather

Branch `claude/v2-light`, common branch merged. Pictures: `light-before-after.jpg` (20 views, old on the left of each pair, the same place, minute and weather).

## What a painter would do, and what was done

| | Before | Now |
|---|---|---|
| fine day | a gradient with specks of cloud | clouds with a body that drift with the wind, high streaks two days in three |
| summer afternoon | the same | clouds that tower, a pale yellowish sky when it is hazy |
| evening | orange all around, grey shade | warm toward the sun, pink across from it, gold on the walls, cool shade |
| grey day, November | streaks | broad billows in soft tones, darker in winter |
| on the ground | everything hovers | less light from the sky at the foot of walls, under crowns, the L, bridges, cars and the player |
| lake | flat blue with stripes | color by season and weather, turquoise over sand, gusts, glitter, foam that runs up the beach, spray on walls |
| ponds, river | the bright horizon in them | the trees of the far bank |
| night | dark blue, even orange streets | pools of light, shop windows on the sidewalk, halos round the lamps, strokes of light on the lake, a turning beam beside the Drake |
| rain | darker ground | puddles at the curb, rings, lamps drawn out on wet streets, drops that light up below lamps |
| snow, cold | (good already) | flakes under lamps, loose snow that snakes over the street in wind, breath |
| fall, June | (good already) | leaves on the wind, fluff of the cottonwoods |
| storm | the sky flashes | also a bolt far out over the lake |

## Where

- `src/render/atmosphere.ts`: `KEYS`, all colors of the sky by the height of the sun; `heavens` (sun, moon, stars, clouds), `waters` (colors of lake, river, ponds, banks, mist). `src/render/clouds.ts`: one mesh in the world, sorted so that a clear sky draws only a few.
- `skyAt` in `glsl.ts` knows the side of the sun (`uDawn`, `uSkyWarm`). `uTone` is the last touch on colors, added to the middle tones only, so black and white stay. It is zero indoors.
- `gSky` (`glsl.ts`), 1 under the open sky: any `lambert` material may set it in `color`. Ground and walls do, from the cover map. `contactMaterial` (`contact.ts`): a dark patch under something that stands on the ground.
- Cover map (`build/cover.ts`): under decks the last channel is dim like behind a house. On hard ground the channel for woods holds the light of shop windows; it stays 1 m away from soft ground.
- `water()` in `materials.ts`; the surface is as flat as before, so whatever floats sits where it did. `mirrored` and `rainRings` in `glsl.ts` for wet streets. `src/render/halos.ts`, `src/render/searchlight.ts`, `src/game/breakers.ts` (spray, breath).
- The sky is drawn last of all that is not see-through (`renderOrder` 900). Something opaque that writes no depth would vanish behind it; there is nothing like that now.
- Phones: `LITE` in water and ground, about half the clouds, fewer leaves.

## Tools

`.v2/tools/light/sheet.cjs` (places by moods, or `place:mood` pairs, on one sheet), `cost.cjs` (time per picture, two servers one after the other), `pair.py` (before beside after).

## Cost

Software drawing at 480x270, phone settings (`viewRadius` 320), old against new, each the quickest of many pictures. Shares count, not milliseconds. **Nothing was measured on a real phone or graphics card.**

| View | Change |
|---|---|
| side street: noon, night, rainy night | -5.7 %, -2.9 %, -6.3 % |
| Clark and Belmont: noon, night, rainy night | -7.1 %, -1.8 %, -3.6 % |
| South Pond: noon, golden hour | +1.9 %, +0.9 % |
| lake from a boat: noon, golden hour | +7.2 %, -1.8 % (one run each) |
| North Avenue Beach: noon, golden hour | +5.7 %, +4.5 % (best of 8 series; single series lie between -0.3 % and +16 %) |

- Streets got cheaper because the sky is drawn last and only where the city leaves it open. Where half of the picture is sky and there is little else, the limit of 5 % is just reached or slightly passed. The first things to cut there: the high streaks (`uHigh`), then the glitter.
- The streets and the pond were measured before the last merges and before the phone version was made shorter once more. About 10,000 to 12,000 triangles and 3 calls more: clouds, car shade, halos. No extra pass.

## Tests

- New headless suite `light`, 17 checks. It found two mistakes: clouds that grew by 40 % within a minute at noon, and moonlight that came on at once (that one was there before).
- After the last merge: `tsc`, data 15 of 15, `light` 17, browser `shaders` 3, `green` 14. Before it, with the same code of the light: `visit` 12, browser `stream` 4, `phone` 54 of 55: the card of the clock and its daylight fail on the common branch too.
- All 132 headless suites once, on commit 8ad91943 (before the last merge, three at a time beside browsers): 126 passed. The other six: `city`, `guests`, `net`, `traffic` and `visit` pass when they run alone; `stations` misses its 25 ms (25 to 31 ms here, 32 ms without any of this work). The full set was not run again after the last merge.
- Earlier today: `glasshouse` 19, `live` 13, `places` 5. Failing on the common branch as well: `terrain` (two railings and wading at the beach, already on bc298de9) and `photo` (the button on the page with the controls).
- The browser suite `green` failed by one point: it wants more than 12 colored points between hedges with and without their lights in December, and there were 82 to 70. The halos of the lamps are fainter on clear nights now, and it is 83 to 70. That is still right at the limit, here and on the common branch: any change of the light at dusk can tip it.
- Looked at: a season patch, a blackout with `g.lamps.dark`, third person, phone settings. The time-lapse (`turning`) was not watched.

## Decisions, and what is not right

- The low sun never stands lower than 15° for shadows and light on the ground, or evening streets would be black. The disc in the sky is where it belongs.
- Clouds throw no shadow on the city. That would cost something in every pixel.
- Only cars and the player have the soft patch below them. People and animals do not: one more draw call for every crowd.
- What a wet street mirrors are lamps and the nearest shop window, blurred, from the lamp raster of 4 m. Signs, traffic lights and cars are not in it. The strokes on the lake at night are made up, not a picture of the real windows.
- Trees in the ponds are made up as well, in the color of the season. From high above their edge can look like a line.
- No drops on the camera, no shimmer over hot streets (both need another pass), and headlights are as they were.
- The beam beside the Drake stood on the Palmolive Building from 1930. Its height and pace are guessed. The Hancock has no beam.
- Breath is only seen in third person. Leaves are 260 at most and come from no tree in particular.
- Lit drops and the strokes on the lake take no notice of painted or darkened lamps.
