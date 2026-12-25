# Trees along the streets

Picture: `after-trees.jpg` (ten streets from the opposite sidewalk, before and after; the last row young trees and a stump).

## Measured

`tests/tools/facades.cjs` (new) stands on the sidewalk of ten streets, four standpoints each, looks straight across and counts how much of the walls over there no leaf, limb or trunk covers. Cars and people are left out. Ground floor: 0.3 to 4 m above the walk. Floor above: 4 to 7.5 m.

| | Ground floor, before | after | Floor above, before | after |
|---|---|---|---|---|
| Southport | 76 % | 91 % | 27 % | 61 % |
| Wells | 88 | 96 | 61 | 77 |
| Clark near Diversey | 91 | 95 | 74 | 85 |
| Armitage | 92 | 95 | 67 | 83 |
| Milwaukee | 92 | 95 | 73 | 86 |
| Fremont | 88 | 88 | 79 | 84 |
| Pierce | 87 | 90 | 39 | 63 |
| Roscoe | 91 | 92 | 66 | 72 |
| Wolcott | 98 | 98 | 71 | 82 |
| Wellington | 85 | 91 | 54 | 63 |
| **five with shops** | 88 | 95 | 60 | 78 |
| **five without** | 90 | 92 | 62 | 73 |

In winter, with bare twigs: with shops 94 and 79 % before, 95 and 87 % after; without 92 and 82 % before, 93 and 86 % after (measured before pears got some of their leaves back).

## What changed

- **Crowns begin higher.** Each tree by a street is trimmed by its height: lowest leaves of a 6 m tree at 2.6 m, of a 10 m tree at 4.0 m, of a 15 m tree at 5.7 m, on shopping streets at 2.8, 4.5 and 6.6 m. Before, a 10 m maple began at 3.0 m and a pear at 1.7 m. At least half of the tree stays crown. Pears are narrow and keep more: 4.1 m free at 10 m, 5.5 m at 15 m before shops. Yards and parks: 2.3 m free, crab apples, hawthorns and willows as they were. The trunk and the limbs go up with the leaves, in every distance and in the shadow.
- **Shopping streets** (`src/world/shopping.ts`: 65 stretches, from the shops, restaurants and banks of the map, seven or more on 250 m, and the streets with lights): honey locust, ginkgo, pear, a few elms and maples, up to 14 % lower and up to 20 % narrower than in the survey.
- **Crowns to look through:** gaps between the leaves by kind, wide in honey locust and ginkgo, hardly any in maple and pear. Within a few steps the gaps close again and single leaves make them, or a crown looks like torn paper.
- **Whole blocks of one kind** a little more often (68 instead of 62 of 100 trees follow the block).
- **Young trees:** six of ten street trees under 6.6 m are thin ones with a small crown between two stakes. **Stumps and empty pits:** 6 of 1,000 street trees under 14 m each.
- **Winter:** a ginkgo has half of the twigs of an elm, locust and cottonwood three quarters. Dry leaves on oaks only.
- Squirrels, birds and home runs know where the crown begins now, squirrels and the lights wound round the trunks also how thick it is. Squirrels used an older measure and ran a few centimetres inside the bark.

- **A trunk between the lens and the player** (asked for by critic-north): in third person wood and leaves within half a metre of the line from the lens to the player thin out to a quarter of their pixels. One uniform (`uMe` in `render/leaves.ts`, set in `main.ts`), no pass, off in first person and when the lens is more than 14 m away. The shadow stays whole. Looked at behind four trees, on foot.

## Cost

Triangles on the ten streets: 1,276 thousand on average before and after (`cost.mjs`, both with the poles of the alleys); at the detail of a phone 785 thousand before and after (measured before the poles came in). No draw call more for the trees. The table of shapes grows by two shapes (young tree, stump) on 24, a few milliseconds at the start. In the picture each crown reads its noise once as before; the gaps are one comparison more.

## Suites

Green: `green` 13/13 (one check is new: the crowns of 2,959 street trees leave room for trucks and people), browser `green` 14/14, `zoo-walls`, `bigpark`, `animals`, `dogs`, `steps`, `curbs`, `free`, `walk`, browser `exteriors` 23/23.

- `hawk` (home runs over the streets) 53/53: one check compares the median of 14 rounds with that of 72. Its number for Sheffield was old: 72 rounds give 13 for who waits for the ring on the untouched version too, not 11. Played again 72 times with the new trees: 13, 16, 27 of 31 points (listed were 11, 16, 26). The list has the new numbers, the tolerance is the same. In the 14 rounds of the suite it was 16, 19, 26.
- browser `trains-clear` is red, not from trees: two poles of the alleys stand in the way of the L, for example at (-563, -3882) and (-565, -3957), 11 m high.

## Weak, and left

- The shadow of an airy crown on the ground is still that of a full one.
- Which kinds stand where is a rule, not a record; the city has no open list of its street trees that was used here.
- From more than 560 m (320 m on a phone) trees are drawn from another list: stumps and missing trees still stand there, and crowns are not lifted. It cannot be seen at that distance.
- Grates over the pits are left to "street". Pits have soil and some a low fence, as before.
- Trees that somebody planted by hand on a shopping street (`world.plant`) become a little smaller there like the others.

- A trunk between the lens and the player: the camera steps aside for it now (critic-north). A second way, thinning the trunk out in the shader, was tried and taken out again, so that there is only one; it is commit 5c624dfb.

## For LOG.md

- Trees by streets are trimmed, smaller and airier before shops; `facades.cjs` measures how much of the houses one sees.
