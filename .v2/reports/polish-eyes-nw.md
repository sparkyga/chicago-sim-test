# Eyes in the northwest, and the rules for trees and fences

Sheet: `polish-eyes-nw.jpg`, twelve places, above before, below after.

## Rules

- **Trees of the yards are back.** What the survey has in a back porch steps into the yard before it (`Stands.yard` in `trunks.ts`): up to five metres, on lawn, earth or a bed, with room to walk between porch and trunk if there is any, not over a fence of the map, not before a door or a garage, two metres from the next tree. Without such a place it goes. `fell` in `worker.ts` is gone. Crowns are narrower beside porches as they are beside walls.
- **A hand of grass between trunk and walk** (`Stands.shy`): the raster knows walks to half a metre only, so trunks on the lawn stood on the slabs.
- **On paved walks at the curb**: `trunks.mjs --list` also takes trunks that stand nearer to a front than to the curb. Wells, Milwaukee, Clark and Broadway: 20 views, no tree at a front.
- **Chain link keeps its mesh** (`yard.ts`): from afar it counted 0.16 of a pixel, less than one sample of four, so only the top rail was left.
- **No boards or planks before the front of a house** (`ahead` in `yards.ts`): they came from the rule for alleys, at the ends of rows.
- **No chain link on the slabs along a wall** (`idle`), where it shut the doors of works.
- Fences know the doors of garages from `gates` in `look.ts`.

## Counted

| | before | after |
|---|---|---|
| trunks on the map | 119,727 | 126,580 |
| nearer to a front than to the curb, on paving | 109 | 9 |
| in a fence | 136 | 76 |
| walk shut | 164 | 165 |
| in the middle of the walk | 67 | 64 |
| in a house | 7 | 13 |
| all faults of the old kinds | 553 | about 390 |
| trunk on grass that touches a walk (new line) | 1,183 on a sixth of the map | 2,057 on all of it |
| crown more than 0.5 m in a house | 16,429 | 16,863 |
| more than 1.5 m | 3,780 | 3,648 |
| boards before a front, 900 m around (-2000,-2600) | 61 | 0 |
| sidewalks under a metre here, `narrow.mjs` | 63 places | 48, before the library and Hoyne were mended |

## By hand

Ashland (-1544,-2740): hedges stood on the bare walk, now in beds along the wall. Addison (-1931,-3001): planters across the walk, now along the front. The pillar of the library on Melrose (-1701,-2276) and the bushes of the market on Hoyne (-2550,-1599) stood in the walk. Barry (-2528,-1979): an iron fence closed the walk in. Berenice (-2022,-3505): the old walk ran into the new house, a new one lies before it.

## Looked at

1,434 views along the sidewalks (every third), by helpers; some 90 of the worst again from close up. More than half were no fault: views from inside a house, building sites at the border, gates that stand open. Sixty new large houses at sunset, in snow and at night, twenty views from 25 metres: no black boxes, windows neither all lit nor all dark, nothing floats.

## Weak, and left

- 2,057 trunks still touch a walk, most on strips too narrow for more.
- Most of the narrow places left are lines of the map that run inside a house, with a free walk beside it.
- Lone panels of boards beside an alley, before a side wall without a door, are still there: `polish-faults.md`.
- `--list` of `trunks.mjs` has to run again when walks or things made by hand change.
