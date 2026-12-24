# Hand-over: landmarks-lakeview

The job is finished. Scores, files, decisions and tests are in `landmarks-lakeview.md`. This note is for whoever goes on from the branch. It replaces the note of the first session.

## State

- Everything is on `claude/v2-landmarks-lakeview`, and the type check is clean. The common branch had taken over everything up to `d8a9080`. New since then: the flags in the Elks hall cannot be climbed, two suites wait until a person has finished speaking, the report, this note, two tools.
- The full round ran on `d8a9080`. After two more merges only the suites near this work ran. They passed, but for one check (below).

## Open, most important first

1. `node tests/browser/exteriors.cjs`: "boats: 779 in summer, 559 in winter" fails. It counts every repeated part of the harbor, and the new docks stay in winter. It should count boats only (`src/landmarks/exteriors/harbors.ts`).
2. One full round on the newest common branch.
3. For the lead: steel of the L in ochre or not, and the marker at Halsted and Briar.
4. Wellington: the exit stairs to Nelson Street at the north end are missing.
5. Diversey Yacht Club: the side to the drive is a guess. A photo of it would settle that.
6. Elks: the ring in the hall shows the four virtues instead of the real sentence. The back of the building is a guess.
7. Faces of the statues are simple from less than two metres.
8. The museum's lobby is closed. Ideas for quests are at the end of the report.

## Traps

- All places of a group share one drawing frame. After `k.at`, `k.wall`, `walk`, `rock` or `bench`, call `p.frame()` on the first place before drawing on it again. `chair` from `shows/furniture.ts` moves that frame too.
- `p.board` ignores a turned frame. It takes coordinates of the place.
- Ground laid with its corners the wrong way round shades itself and shows ripples.
- The ground under a mapped building has the shape of its roof. Measure along the front before setting the height of a floor. The highest point there decides.
- `k.wall(a, b)` faces the side (-(bz-az), bx-ax), and the reader's right is -z.
- After every merge look for surface codes and clearing flags that are taken twice. Git does not report it when they stand in different lines.
- Players pull themselves up 2.4 m now. A solid that is taller than what is drawn becomes a step in thin air.
- Yards of the garden builder grow wherever no clearing keeps them out. After a merge look at every place once.
- A picture taken right after a jump may lack modelled statues. Add `--wait 3`.
- Time only with `work()` in headless suites, and take the best of several runs in the browser.

## Comparing with photos

`.v2/tools/landmarks/compare.py` puts a photo beside ours from the same spot, `telephoto.py` does it for long lenses. Both explain themselves at the top.

Where the photos were:

- `ref cat:` Vic Theatre, Brewster Apartments, The Wieners Circle, Goethe Monument (Chicago), Alexander Hamilton Statue (Chicago, Il), Richard Oglesby Monument, Chicago Nature Museum, Exterior and Interior of Elks National Veterans Memorial, St. Alphonsus Church, Chicago. `ref wiki:` Kwanusila, A Signal of Peace, The Alarm (Boyle), Francis J. Dewes House.
- Briar: preservationchicago.org. Schubas and Tied House: gensler.com, cbsnews.com, timeout.com. Lathrop: architectmagazine.com, sah-archipedia.org, bdcnetwork.com. AIDS Garden: aidsgardenchicago.org. Theater on the Lake: burnhamnationwide.com, chicagoparkdistrict.com, choosechicago.com, partyslate.com. North Pond restaurant: enjoyillinois.com. Diversey Yacht Club: chicagoharbors.info (from the air), diverseyyachtclub.net (the bar). Stations: chicago-l.org, subwaynut.com.
- These refuse, so leave them alone: chicago.gov, chicagomonuments.org, digital.library.uic.edu, jbachrach.com.
