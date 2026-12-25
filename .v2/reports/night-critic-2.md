# Critic 2: Wrigleyville, Broadway, Lincoln Park North

Walked in the game at eye height from across the street, on sheets of 10 to 26 views: Clark from Fullerton to Diversey and from Newport to Irving Park, Halsted from Fullerton to Diversey and from Belmont to Grace, Broadway from Diversey to Addison, Addison from west of Racine to Broadway, Sheffield from Clark to Byron, all on both sides. Of the new blocks: Orchard, Arlington, Deming, Oakdale, Barry. Wellington, Kenmore and Clifton were not looked at closely.

Picture: [night-critic-2.jpg](night-critic-2.jpg), before and after. The two pictures of a pair are taken a few metres apart.

## Source for "today"

The city's list of business licences in force (data.cityofchicago.org, `uupf-x98q`), asked on December 25, 2026, for ten streets. It names what trades at an address and until when. It does not list banks, dentists and most offices, and a licence in force does not prove that a shop is open. For the look of Halsted Street the street camera of October 2022.

## Found and mended

| Place | What was wrong | Now |
|---|---|---|
| Halsted, west side, Wrightwood to Diversey | left to the rules, looked like another street: tan blocks without shops, a green gabled house, bay windows that are not there | 23 pages after the street camera; colours, storeys, arches, shops |
| 2600 N Halsted | a dark two-storey savings bank | the low bank with its glass corner and white roof, by hand |
| 2714 N Halsted, Engine Company 55 | a plain front by rule | three red gates, pale band with letters, flags, by hand |
| Clark, Newport to Grace, both sides | black, empty panes in nearly every front | rooms behind the glass |
| Clark and Addison, the block of 2019 | black ground floor, half of the signs missing, a boxing gym without a licence since February 2026 | rooms; cookies on Clark, donuts and chicken, jerseys, trading cards and noodles on Addison, indoor golf on Sheffield |
| 3477 N Clark | name of a bar that was replaced in 2025 | "Sports bar" |
| 3718 N Clark | a name for which no licence was found; the last tavern licence at 3718-3720 ran out in June 2026 | "Wings" |
| 3729 N Clark | "Havana", no such licence | "Mexican grill" and the tobacco shop |
| Tavern on the corner of Clark and Addison, the brick row beside it on Addison, climbing hall, hotel corner, sports bar at the ballpark, three taverns south of Waveland | dark panes | rooms |
| Optima, 3478 N Broadway; 3030 and 3115 N Broadway; clinic at 3501 N Halsted | dark ground floors, two black holes at 3115 | rooms, two rolling gates |
| Covent, 2653 N Clark; corner hotel at 2616 | dark panes | rooms |
| 3425 N Halsted, a body shop | carried the made-up name of a lumber yard | the blue front with its white piers in dark brick, by hand, after the street camera |
| 58 pages on Halsted, Clark and Broadway | the shop sold whatever the lot gave it | `sells` after the licence at the address |

Confirmed by a licence in force and left as they are: Burwood Tap, Galway Arms, Hotel Versey, Majestic, Laugh Factory, Kingston Mines, Billy Goat, Metro, Gman, Murphy's, Bernie's, Kincade's, Merkle's, Old Crow, Stolen Saddle, Hunter's.

## Told to `fences`

The same made-up shop name stood two or three times side by side on one building (478,-2404; 731,-709; -374,-2783). Mended there in 249b25ae.

## Left

- No street picture was found of Broadway and of Clark between Fullerton and Diversey. Their fronts still rest on photos of 2008; only the trades are of today.
- 3042 N Broadway: two licences in force, for Ann Sather and for Stella's Diner. It stays without a name.
- Many fronts on Broadway have no page with a house number; their trades come from the map.
- Trees hide much of the ground floors on Broadway and Clark in summer.

## For the conductor

3425 N Halsted lies in the list of Wrigleyville, but its page stands in `src/world/book/lakevieweast.ts` line 329, which is not my file. That page wants `made: true`, or `hung.ts` made again with `HUNG=1`, because a front by hand hangs on the house now.

## Second hand-in

- Two gaps between houses where somebody could get stuck are closed by a brick wall: behind 642 W Drummond (356.5, -1185.4) and between 2653 and 2657 N Mildred (-83.8, -1182.3). The passage beside the first keeps its ladder at 357.1, -1176.3. Checked by trying every spot 20 cm apart round them, not by the full sweep.
- The paper box at Addison and Sheffield stood against the wall of the shirt shop. It stands at the curb now, 1.8 m further east, and one can stand before it.
- The three places with repeated shop names were looked at again after the mend of `fences`: all signs differ.
- `.v2/new/critic-2-shops.txt`: 127 shops on Clark (Fullerton to Diversey), Broadway (Diversey to Byron) and Halsted (Wrightwood to Diversey) by the names of their licences, as rows for `src/landmarks/hoods/today.ts` of critic 5. Looked at on 50 pictures; afterwards 16 boards on wide fronts were made narrower, which was not looked at again. Three shops named after a person carry their trade. Where one front has several shops, their order follows the house numbers and their widths are equal, which is a guess.

## Cost

Four views on Clark, Clark at Addison, Halsted and Broadway, common branch and this one: 2,587 k and 2,581 k, 2,628 k and 2,629 k, 1,689 k and 1,687 k, 2,037 k and 2,037 k triangles; 238 and 239, 263, 164, 203 draw calls. Not measured on a phone.

## Suites

With the common branch of 9ed61462 merged in: `tsc` clean, `book` 5/5, `fronts` 9/9, `free` 12/12, `visit` 12/12, `houses` 3/4. `houses` names two spots: 349,-3863 (edge:86), which it named before, and 96.6,-2702.2, the body shop above. `free` and `visit` ran before the body shop was added; everything else ran with it. Not run: the suites with pictures and the rest of the headless set.

Second hand-in: `tsc` clean, `echo` 30/30 (29/30 before), `free` 12/12, `houses` 3/4 with the same two spots. `book`, `fronts` and `visit` were not run again.

## Guessed, for LOG.md

- The order of the shops along Addison and Clark in the block of 2019, and which room stands behind which pane there, at Optima, 3030 and 3115 N Broadway and the Covent.
- Halsted, west side: colours are read from one drive past in low sun; backs and sides are by rule. The heights of 2700 (17.2 m instead of the 22.8 m measured) and 2656 to 2658 (16.8 m) follow the storeys in the pictures.
- 2714 N Halsted: the year 1965 is from the map.
