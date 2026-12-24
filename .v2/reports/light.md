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

