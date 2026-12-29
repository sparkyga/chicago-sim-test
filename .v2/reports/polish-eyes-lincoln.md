# Eyes: Lincoln Park east, DePaul, Lincoln Park west

763 views along the sidewalks in summer (every third of 2,289), looked at by three helpers: 122 lines. Of these, 24 places of the old list and 66 new ones were looked at again, at 640 by 400 and 800 by 500. Most were no fault: a camera inside a wall or a bay, a house at the edge of the walk as surveyed, a planter one walks past. Forty large houses drawn this round in winter: 15 at sunset, 15 in snow, 10 at night.

## Mended

| where | what |
|---|---|
| 147.5,812, Halsted | iron fence down the middle of the walk before the stairs at the corner; it begins behind them now |
| 137.3,410 to 138.3,433, Halsted | two garden fences stood half a metre out on the walk |
| -482,-168, Seminary at Webster | twelve stair rails hung in the air; they have posts and end above their own steps |
| -597,493; -549,631; -521,611, the works on Marcey | wire fence flat before walls and doors, and a piece on the walk at the corner |
| -262,-768, Lincoln at Altgeld | furniture store: nearly the whole front was one lit surface at night; panes with bars now, most of them dark |
| 1145,-65, Lincoln Park | a piece of the playground's fence with a gate, alone on the lawn |
| 24,-392, Belden | a trunk in a gate; the tree is gone |
| -371,340, and the rule for it | a bicycle in a front yard stood with a wheel through the fence: `yards.ts` gives it the room it needs |

## The forty houses

No black boxes, no floors that do not meet, no roof that floats. At night the windows are lit in part, except at the furniture store (mended) and the World Market at -224,945, where nearly all of the ground floor is lit. At sunset nearly no window is lit yet, on all houses alike.

## Left, with places

In `polish-faults.md`: trunks in a fence at -319,-926 (Jonquil Park) and 823,-310, a door above the lawn at -492,-729, an awning post in stairs at -7,-820, a path to a closed wall at -117,-918, the lawn over the foot of the Sanctuary Townhomes at -384,-545.
Narrow sidewalks: `narrow.mjs` finds 24 places here under a metre (every second point, before the merge), 9 of them with no way round on the paving. By hand: 865,-434 (the Cobden, 0 m), 847,-520 (Reebie), -673,-598 (1150 W Fullerton), -400,599 (tower on Clybourn), 86,-886 (2521 N Halsted). Parked cars or posts: 746,-309 and 876,-312. None of them was mended: the houses stand as surveyed.
Not looked at: the other two thirds of the sidewalk views, and any of this on a phone.

## Checks

Seven suites ran on the merge of 1bbe9fe4; the tree at Jonquil Park was put back after that, and the last two commits of the common branch were merged after that.
- `houses` 4/4 on the last merge. tsc clean, `visit` 12/12, `green` 14/14, `book` 8/8, `yards` 7/7, `parks` 30/30. `near` 8/8 on the last merge; `near.json` is made again.
- `free`: seeds 2907, 11, 700001 12/12. Seed 380207 11/12: the terrace of The Whitney, 1705,1559, known. Seed 51234 11/12: a moped at 309.69,-1998.10 does not move; the same on the common branch without this work, so for whoever has Lakeview East.
- `free`, seed 2907, was red once before the merge (swimming, and a jet ski at 1397,-893) on a machine with a load of 14, green on the state before this work and green after the merge. It was not found out why.
