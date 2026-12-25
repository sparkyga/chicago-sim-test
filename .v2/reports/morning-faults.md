# faults: what was known to be wrong

| | What was wrong | Now | Proof |
| --- | --- | --- | --- |
| 1 `comeback` | Not a waiting passenger: with nobody on the platform it happens too. A passing train moves whoever stands on the bed of the tracks to 1.76 m from its middle, and the bed ends at 1.75 m. 38 of 688 arrivals fell to the street | A train moves nobody past the last bit of floor | 0 of 688; new check in `comeback`, 344 arrivals over ten minutes of trains. 20 stands at the platform edge with people waiting, down to 7 cm away: nobody falls |
| 2 `hawk` | The game was right, the check wrong, three times: it began a run inside a tree trunk; it wanted a quest from an earlier round to be gone again; and its rounds with keys shared their dice with the street, so no round was the same twice, and two of four runs failed somewhere | The run begins beside the trunk, a quest stays earned, the rounds have dice of their own. Limits and seeds are the old ones | 53 of 53 in four runs of four |
| 3 Cortland Street | Open to cars | Barricades from curb to curb at both ends, a sign at Clybourn Avenue, cars turn before it, the walks are open. No race and no bus needs it: two races pass under it, the old cab still jumps | `gap` 40 of 40, one new check |
| 4 "Left alone" | 129 places compared by script: height built against height of 2022 | Most were already rebuilt in the night, or a tower the laser misread. 13 houses were too low and have their height now: 2030 N Clark, 2228 W Belmont, 1330, 1636, 1836, 1840 and 2246 N Western, 910 and 912 W Webster, 2739 N Hoyne, 1943 N Mohawk, 1203 W Augusta, 2405 W Berenice | `pipeline/raised.json`, `raised.py`; 12 chunks changed, all others the same to the byte |
| 5 critics | see below | | |
| 6 `traffic` | A new car could appear before one that had swung out in that very step: the guard looked at a list made at the beginning of the step | It looks at the cars themselves | new check in `traffic`: 43 of 43 before, 0 of 44 after |

## The list of the critics

- 1165 N Clark: orange brown brick, rows of narrow windows, big square ones under the roof, the glass front of the pharmacy. 1201 N Clark: grey panels with lighter blocks, four floors of balconies. After one photo on the page of the owner of 1165, which shows both.
- Mark Twain Hotel: goods behind the panes. No names: no licence was matched.
- Sandburg Village: the pool on the garage at LaSalle and Goethe. The two missing tennis courts are on the market roof at Clark and Burton, where all four lie now. The hut, coolers and pipes that stood between them are gone; the photo of 2025 shows none.
- Dad's Park: Grant Place runs into Sedgwick Street and not into Clark. The open roadway there is a walk now, with two beds, trees, benches and the name. No car touched it in 150 s of traffic.
- Shop fronts in the ground: looked at 1640 W Division, 57 and 63 E Oak, the Salvation Army. All stand right since the fourth batch of the survey. Costco and 1230 W Augusta: my pictures did not show their fronts; the survey says they stand right.
- **1558 N Milwaukee stays at one floor.** Listings of the restaurant speak of 16-foot ceilings and a terrace on the roof. The 9 m of 2022 are most likely the cover of that terrace.

## Suites

On the merged state of 14:45: tsc, data 17/17, `book` 5/5, `comeback` 5/5, `gap` 40/40, `hawk` 53/53 twice. On the merge of 14:20: `fronts` 9/9, `exteriors` 23/23 (browser). Before that: `traffic` 10/10, `stations` 6/6, `grounds` 13/13, `tennis` 9/9, `visit` 12/12, `free` 12/12, `riders` 14/14, `falls` 12/12, `crossing` 5/5. `houses` 4/4 on my own state; 3/4 after the merge of 14:20, for spots of other parts (below).
Belmont and Clark for hours: one touch in 6,060 s and none in 6,300 s before, none in 3,180 s after. That is too short to say more than the new check does.
Cost at Clark and Division, Dad's Park, Western Avenue and Cortland Street: at most 0.2 % more triangles and one draw call.

## Not done

- New houses without a page (2050 N Clark, 1944 N Sedgwick, 2347 N Cleveland, 1720 and 1909 to 1955 N Dayton, 1843 to 1851 N Fremont): the open street pictures (`street`) cover none of them, so no pages.
- 1524 N Dearborn, 1925 N Fremont, 1118 W Patterson, 1210 N State: the survey of 2022 is 3 to 8 m higher. Not clear enough on the photo of 2025, or a court of the game stands on the roof.
- The 13 houses have the rules' fronts, but for 2030 N Clark and Webster Avenue. 2246 and 1636 N Western have a shop on the ground floor, as their permits say; what it sells is a guess. The rules give 2246 round arches, which a house of 2020 should not have: told to `records`. The page of 2228 W Belmont is deleted: it spoke of the shop that was torn down in 2021.

## Sources

- **One mistake.** For 1201 N Clark I first looked at a photo on a broker's leasing page (`robots.txt` open), before the rule on listing sites reached me. The house was drawn again from the other photo, the copy is deleted, nothing rests on it.
- Cortland Street: city notice of September 2025, two news reports of 2026. 2030 N Clark: a report on the building permit. Photos from the air of 2025, county records, permits.
- Heights are the middle of the roof in the survey of 2022, so stair heads can add a metre. Years of the 13 houses are from permits and county records; where neither has one, a year or two after the permit.

## For the end

- `houses.bin` is made again here; make it once more after merging (`build_houses.py`). `hung.ts` has one new line, 1165 N Clark. After the merge of 14:20 `houses` misses six more spots, all of `racine` and `western` (`ra-…`, `wt-…`): run it once with `HUNG=1`.
- `renew.py` needs `pip install opencv-python-headless` on these machines.

## Lines for LOG.md

- The bridge at Cortland Street is closed to cars, as it has been since September 2025, for years to come. On foot one gets across.
- Trains push nobody off the elevated tracks.
- 13 houses built since 2017 stood in the city with the height of the shop before them.
- Clark and Division has its two office and apartment blocks, Dad's Park is there, four tennis courts and a pool lie on their roofs.
