# Critic: quests

Played on December 24 from 12:20 UTC on, on the common branch as it grew. Desktop 1280 x 720 with key events, iPhone 14 Pro upright and sideways with touch events, in a browser that draws in software. Time was stepped, not real: I jumped over long walks, over mail days and over the thirteen middle sea lions, and put a boot into the save instead of fishing for it. So nothing here says how long a quest feels, how it sounds, or how smoothly it runs.

## What was played

| To the end | Where |
| --- | --- |
| Ruth, moo, dryer, table, gap, gapbus, extra, siren, thirteen, zero, snowman, haircut, flag | desktop |
| bottle, cards, booth, wedding, double, flatcar (one month of seven), walk, parade, seventeen, eighteen, fourteen | phone |

Only begun: records (one of eight on each device), postcards (one of eight), the paper round (rode off its way), rush, rope, window (one move), nine benches (one of nine). Not played: perpetual, five, and the older ones. The suites of these play them through.

Odd orders: the menu, a jump, a hidden tab, a turned phone, a bicycle, a reload, leaving in the middle. Nothing got stuck, no controls were lost. The film is the exception, see below.

## Mended

By weight:

1. **Secrets that had begun did not say what comes next.** The journal showed the first hint for good; wedding, walk and thirteen had steps nobody could ever read. Now the step stands below the ???.
2. **The journal said things that were not so.** After a reload or a jump the band "follows you" and the key "is in the beak of a gull". Now it says where to take it up again. Nine quests say something else once they are done, such as Ruth, who had "not lost since 1994".
3. **Arrivals.** The jump to the bridge ended behind a girder, without a bell in sight; the one to the chair at Wrigley on top of it.
4. **Not said:** that the night shift begins after ten, which end of the beach the snowman means, on which street the thing from the table stands, that the postcards are in mailboxes and in which neighborhoods. The hint for the bus over the bridge was never switched on; the one for the 14th floor not for whoever answered at once.
5. **Phone upright:** buttons lay over the fourth picture of the booth and over the invitation; sixteen empty ??? made a page of their own.
6. A quest at its last step had a full bar, as if done. XP lines wrote "ruth". Two quests by different hands had something happen in 1987; the cab was towed in 1979 now. What a secret says once it is found is in the past tense everywhere.
7. Buttons on a phone: where the row broke between them, "Right" stood to the left of "Left", as with the frisbee of the dog. The four red stars say how many are lit. Over the newspaper lay the aiming dot, and on a phone an empty box, which every act without a title had.
8. **Suite `parade`** was red on the common branch: a new bench plate begins between two spots the suite steps between, its helper waited for it as after a jump, and the band went home. The helper stands there first now. No check was loosened.

## Open

- `parade`: one full run after that had 63 of 65 (a car touched a trombone under the Drive; one stop in front of a car), the next one 65 of 65. Those two parts alone passed every time. Chance traffic is my guess, not a finding.
- `animals`: 27 of 28 once ("3 flocks walked into: 2 go up"), 28 of 28 the next time.
- The whole headless set was stopped after 16 suites: more than an hour on this machine beside the browsers. Run for my changes: see the last lines.
- **The film of "Extra wanted" and memory.** In the software browser the page goes from about 1.1 GB to 1.7 GB during a full showing, with peaks above 2 GB where a new reel begins, and after a full showing it died every time the poster in the lobby was painted (5 to 6 GB, half a minute and more inside calls of the graphics driver, one `readPixels` alone 18 s). Watching only the last minute it survives. Sitting in the same seat without a film stays at 1.3 GB. The quest itself is counted before that. I moved the painting to after the player has got up, and it uses the stage of the film instead of building a second one; **the page still dies here**. Most likely the software driver chokes on compiling, but I could not test a real graphics chip. Somebody should watch the whole film on a phone, or leave out the still.
- Two quests play tic-tac-toe, the hen and the window of the train. They become different games after the first round, so I left both.
- Three look for the other one of a pair: a sock, a boot, a shoe. Pete's left shoe on the beach may be taken for the left boot that Alta Vista Terrace asks for.
- 54 quests were worth 12,343 XP before the postcards, the paper and the stars, and everything is unlocked at 10,000. After eight or nine quests most vehicles are there.
- "Five in a row" gives 60 XP for five won matches, less than any other open quest but the first fish. Its medals pay as well.

## Good

The texts sound like one voice, all 800 lines of them. Quests know of each other: Leopold sees the boot and the organ in one's hand, the duck from the table stands in the snowman's picture of the lake. At the start nothing calls for the first ninety seconds, and then one thing at a time (`claims.ts`). Secrets keep their names everywhere, also in the wardrobe. The newspaper prints three small ads a day and no more.

![Arrivals, journal and phone after the repairs](critic-quests.jpg)

## Tests

After the changes, each on its own or in small groups: pages 14, zero 24, visit 12, table, wedding, snowman, records, booth, double, seventeen 20, dryer 26, farm 17, extra 16, extraday 25, papers 33, pins 5, parade 65, animals 28, moo 21, flatcar 32, thirteen 53, rush 37, walk 9, gap 39, fourteen 51, postcards 14, all green. In the browser: phone 59, hawk-phone 25, batting-phone 21, courts-phone 27, fit 23, extra 11, flag 7. On the last commit but the report: ui 27, echo 14 (one timing check was over its limit once, with two browsers running). New checks in `pages`, `parade`, `thirteen`, `gap` and the browser suite `phone`. These ran as the branch grew, not all of them again on its last commit. No rendering was changed, so `shaders.cjs` was not run.
