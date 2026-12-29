# Houses by rule until 1945

Branch `claude/v2-polish-types-old`. Pictures, before over after: `polish-types-old.jpg`. Twelve places, in winter.

Looked at: random samples of about 180 houses by rule, beside photos from Wikimedia (Ukrainian Village, Old Town, Bissell Street, Winchester Avenue, Logan Square) and a few pictures of the street camera. What the samples showed, counted on the whole map with `node tests/tools/oldhouses.mjs --faults`:

| what gave the rule away | before | after |
|---|---|---|
| windows of the upper floors that do not go with the door | 3,568 | 221 |
| wooden houses whose boards go down into the ground | 2,823 | 0 |
| wooden houses with a flat roof and a bare edge | 774 | 243 |
| stone gables edged with black tin | 220 | 0 |
| fronts of flats over 40 m, all of one piece | 56 | 0 |
| fronts that end under a falling roof | 12 | 0 |
| gables that break where the front under them steps back (houses since 1945 too) | 424 | 0 |
| gables whose point a slope cuts off | 5 | 0 |

12,045 homes are by rule and until 1945. The 221 and 243 are left on purpose: some houses are like that.

- **Windows go with the door.** One over the door, the others in what is left beside it: narrow over the door and a pair, three or a wide one beside it, or three alike. Two and more flats over each other have their stair behind the door, and its windows lie lower. A wide window of those years is a big pane under a low one. Windows beside a door keep clear of it; some narrow fronts with two doors had none at all.
- **Wooden houses** stand on common brick, rough stone or red brick, on all sides. With a flat roof four in five have a cornice (the shares had been counted on pages with a gable too, which say nothing about it). Some have boards with a point over the windows, and eaves that come round the corner.
- **New shapes, by lot:** 326 round towers with a pointed roof on houses with a gable of 1886 to 1907, 488 bays that begin on the second floor, 731 cornices with a small gable or arch, brick houses with a ground floor of stone or with sunk rows of bricks, tiles over the edge of the roof in the twenties, four kinds of windows in the gable.
- **Gables** stand in one plane, that of the foremost wall, and hang over what lies back, with a ceiling under them. Before, the wall under a gable stepped back up to its point, and from the street one half of it was higher than the other (`build/gables.ts`).
- **Rows on record** keep their common plan, but every house has a brick of its own, most have their own window frames, and some another porch or edge of the roof. Large wooden houses are less loud than small ones.
- **Long fronts of flats** are divided into houses of about 28 m with their own brick, a pipe and a pier between them, and have bays. Old factories have a door every 40 m instead of every 14. That a factory says its name once is the work of types-new.

Pages: all 11,247 buildings with a page or something made by hand have the same look, field by field. Forty of them compared picture by picture: the houses are the same; what differs beside them are houses by rule.

Cost on the ten streets: 1,294 k triangles before, 1,295 k after; phone 790 k and 791 k. The branch alone had the same draw calls in all twenty views; with the common branch of 05:45 merged in, eight views differ by one to five.

Suites before the merge of 06:05: `houses` 4/4, `fronts` 9/9, `free` 12/12, `visit` 12/12. After it: `stoops` 5/5, `book` 8/8, all ten programs compile. In that merge three files that types-new had changed too were put together by hand; fifteen houses since 1945 compared picture by picture are as on the common branch.

## Weak

- 150 houses with a page and 11 made by hand have the same broken gable. They were left, because pages were to stay as they are; in `facades.ts` it is one condition (`const G =`).
- Names of made-up shops repeat within sight on Irving Park Road and Western: `shops.ts` draws them by lot and does not look at its neighbors.
- Long side walls at street corners have an even grid of windows and no side door.
- The towers, the crests and the bays from the second floor on have shares by eye. No count of real houses stands behind them.
- In the distance the 12 houses with a falling roof keep the slope; it goes when one comes near.
- 71 old buildings by rule that count as stores but have no shops get none of this: they are drawn by the program for shops.
