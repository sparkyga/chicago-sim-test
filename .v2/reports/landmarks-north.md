# Landmarks north: Wrigleyville and Lake View against photos

Branch `claude/v2-landmarks-north`, common branch merged (state a8989164). Pictures beside this file: `landmarks-north-1.jpg` and `landmarks-north-2.jpg` (before left, after right, same camera), `landmarks-north-3.jpg` (night and snow).

## Scores

Mean of five marks from 0 to 10: recognisable, proportions, colour, detail against the neighbours, no faults. "Critic" is a second opinion: a helper that saw only the photo beside our picture. It scored before my last round of fixes, so its remarks on Murphy's, Sports Corner, the Gallagher building, the marquee gates, the rat and Bernie's sign are already worked in.

| Place | Before | After | Critic | Weakest point now |
| --- | --- | --- | --- | --- |
| Wrigley Field, marquee and street fronts | 4.6 | 8.1 | 7.8 | long plain wall on Clark Street |
| Bleacher corner, back of the scoreboard | 4.6 | 8.1 | 8.1 | from the street only the top of the clock shows |
| Gallagher Way, hotel, offices | 3.6 | 7.4 | 7.2 | the offices are a very even grid |
| Rooftop houses, Waveland | 4.8 | 7.3 | 7.3 | from the near sidewalk the stands hide behind the parapets |
| Rooftop houses, Sheffield | 4.8 | 7.5 | 7.5 | the same |
| Clark and Addison: Cubby Bear, Sports Corner | 3.4 | 7.9 | 7.7 | Sports World is simple |
| Bars north of the park: Kincade's, Bernie's | 3.4 | 7.5 | 7.4 | Rizzo's after one photo |
| Murphy's | 6.5 | 7.6 | 6.6 | faces in the relief |
| Metro | 7.5 | 7.8 | 7.5 | the display windows |
| Alta Vista Terrace | 7.2 | 8.0 | 8.0 | the mapped trees are too tall for the street, so eight are gone |
| Center on Halsted | 5.7 | 7.9 | 7.8 | the doors are flush, in reality they sit in a porch |
| Music Box Theatre | 5.2 | 8.6 | 8.6 | |
| Mercury Theater | 4.2 | 6.8 | | no photo found, see below |
| Shops along Southport | 3.2 | 7.2 | | |
| Nettelhorst School | 3.2 | 8.4 | 8.4 | |
| Legacy Walk | 4.6 | 7.8 | 7.8 | |
| Wunder's Cemetery | 5.6 | 7.1 | 6.9 | the stones near the gate are few |
| Rat Hole | 5.2 | 7.3 | 7.1 | the hole is painted, not deep |
| Station Southport | 3.6 | 7.1 | 7.1 | the track structure is brown, in reality ochre |
| Station Belmont | 3.6 | 6.8 | 6.8 | the columns stand in the wall, few name signs |
| Station Sheridan | 3.6 | 6.9 | 6.9 | a modern wind shelter that is not there |
| Stations Irving Park, Paulina, both Addisons | 3.6 | 6.6 | 5.6 | stairs come down over the roof of Paulina's house |
| Sluggers, Town Hall Station, clock tower, Hamlin Park | 8 | 8 | | checked, small corrections only |

Below the goal of 7.5 are the stations, the cemetery, the Rat Hole, the Mercury, Gallagher Way and the Waveland rooftops. For one picture of the critic's last line I had taken the wrong station, so 5.6 is a little too low.

My first score for the Center on Halsted, Alta Vista, Metro and Murphy's was 8. That was too kind. The numbers under "Before" are the critic's from its first round.

## What was built, and where

- **Wrigley Field, outside** (`wrigley/street.ts` new; `bay`, `ring`, `front`, `roof`, `flags`, `corner`, `outfield`, `plaza`, `ground`, `concourse`, `clear` changed): stucco with pairs of dark windows, a band of brick, clay tiles over the gates, the green steel frame, iron fences before the ramps. The marquee with its own outline, neon at night, slanted poles with flags. The back of the scoreboard, gate 10, the statue. Brick walls on Waveland and Sheffield. The whole block is paved with brick.
- **Gallagher Way** (`exteriors/wrigleyville.ts` new): hotel, offices with a glass corner and a clock, shops with displays, sportsbook, name board, beds, jets in the paving from May to September, stage, lines of bulbs.
- **Rooftop houses** (`exteriors/rooftops.ts` new): eighteen houses from their mapped outlines, each with its own front and stand.
- **Bars** (`exteriors/taverns.ts` new): both corners of Clark and Addison, the row north of the ballpark.
- **Southport** (`musicbox/front.ts` rewritten, `exteriors/southport.ts` new): the Music Box with marquee and tower sign, the Mercury, seven shops.
- **Lake View** (`exteriors/nettelhorst.ts` new; `northside`, `parks`, `clarkstreet`, `halsted`, `altavista` changed): the school with its yard, the pylons, the cemetery gate, the Rat Hole, corrections at Murphy's, the Center on Halsted and Alta Vista.
- **Stations** (`trains/style.ts` and `trains/fronts.ts` new; `station`, `furnish`, `kit`, `plans` changed): Southport, Paulina, Irving Park and Addison on the Brown Line share the look of their rebuilding. Belmont, Addison on the Red Line and Sheridan have one each. Tracks, trains, stairs, gates and walkways are untouched.

## Decisions

- 3627, 3631 and 3633 North Sheffield have been torn down, and apartments are to follow from 2027. So there is an empty lot with a fence and an excavator, and the board "Eamus Catuli" hangs on 3637. The number AC061010 on it is right until the end of the 2027 season.
- Heights come from the 2017 laser survey, except where it had measured cranes or stands: the rooftop houses, the hotel, 1027 West Addison (28.4 m), Sports World (5.3 m).
- Boards carry plain names, no logos and no web addresses. The face on Murphy's gable became a ball with glasses. The chalk writing on the bricks of Waveland is meant to be there.
- Some mapped street trees before fronts are cleared, eight of fourteen on Alta Vista.

## Changes outside my places

- **Glass** (`open_` in `render/glsl.ts`, used in `render/materials.ts` and `shows/kit.ts`): panes near the ground mirrored the bright horizon and looked pale grey. Now they mirror the houses opposite, which are darker. I compared nine places of other groups with and without it. Only the Hideout changed visibly. To undo it, let `open_` return 1.
- **Moved trees** (`world/build/plants.ts`, `worker.ts`): a tree that makes way for front steps no longer lands on a spot that a landmark has cleared. One stood on the Rat Hole.
- **Bike after a jump** (`game/game.ts`): a jump out of a hall kept "indoors" for up to 0.12 s and refused the bike, 40 of 40 times. Now 0 of 15.
- **Exteriors are drawn by size** (`exteriors/layers.ts`): what is narrower than 1.5 pixels is left out. This is described in `docs/building.md`.
- Ground class 46 (`C.BRICKS`) is new.

## Tests

On my own branch, with the common branch of 06:30 (55acfdf):

- Type check clean, data tests 9 of 9, all 59 headless suites pass. `animals` missed one check under load and passed alone.
- Browser: skyline 8, exteriors 19, wrigley 23, trains 7, trains-cost 3, trains-clear 3, trains-way 9, trains-brown 5, trains-phone 7, trains-ride 10, halls 15, shows 12, shows-walls 5, walls 2, places 5, hunt 19, neighbors 37, fit 23, street 20, phone 47, walk 7, start 15, stream 4, green 14, gpu 3, terrain 7. `sidewalk` 13 of 14: somebody leaves the sidewalk at -51, -2226, which is not one of my places. A production build works.

After the last merge (a8989164) only what is near my work, as asked:

- Type check clean, data tests 14 of 14. Headless: fronts 7, falls 12, lakeview 22, halls 36, visit 12, ballpark 18.
- Browser: exteriors 23, trains-clear 3, trains-cost 3, twelve pictures looked at.
- These fail, and fail in the same way on the common branch without my work: `stations` 4 of 6, `green` 11 of 12, `benches` 13 of 14, `trains` 6 of 7. `skyline` 7 of 8: 45 draw calls around the works site in the West, 40 are allowed. The common branch alone passes 6 of 8.
- The full set has not been run on this state.

Checks I changed:

- `skyline` counts what is drawn instead of what exists, because small parts are now left out from afar. The limits are those of `docs/building.md`, 150,000 triangles and 40 draw calls. Before the merge my places passed with the old limits of 40,000 and 12: 39,455 and 12 at the fullest.
- `falls` has a new spot for the trap behind a railing at Irving Park. My higher roof had moved the old one by 20 cm.
- `green` searched a yard for at most 9,000 cells. The yard at 551.8, −486.2 has its way out after 9,129, so the check failed now and then, on the common branch as well. The limit is now 30,000.
- `exteriors` has one more check: signs that share a sheet are there at once at each of their places.

Cost of a whole picture at 1280×720, common branch of 06:30 against mine:

| Spot | Triangles | Draw calls |
| --- | --- | --- |
| Marquee corner | 2,383k → 2,492k | 267 → 299 |
| Plaza | 2,383k → 2,485k | 232 → 259 |
| Waveland | 2,140k → 2,224k | 206 → 229 |
| Home plate | 2,356k → 2,425k | 280 → 307 |
| Alta Vista | 1,725k → 1,794k | 155 → 173 |
| Music Box | 2,358k → 2,392k | 245 → 261 |
| Belmont station | 2,544k → 2,555k | 217 → 216 |
| Halsted | 2,323k → 2,328k | 218 → 230 |

No graphics card here, so I have no frame rates, and none from a phone.

## Wrong or approximate, for `LOG.md`

- Mercury Theater: no photo and no description of the front, only the year 1912. The front is a guess in the style of the time.
- Sluggers, Yak-Zies, Raw Bar, Ginger Man, Wrigleyville Dogs, Rizzo's and the lobby of the Music Box are simplified. The hot dog on the roof is invented.
- No street photos of the entrances at Paulina, Irving Park, Sheridan and both Addisons were to be found. Their platforms follow photos, their street fronts do not.
- The track structure is brown everywhere. At Southport it is ochre, and only the entrance shows it.
- The halls inside the stations are unchanged. The Purple Line does not run.

## Merge with the other landmarks groups

- Each station has one look, by the group that drew it: `style.ts` for my seven, `dress.ts` for Old Town, `OWN` for Diversey and Wellington, `blueline.ts` for the Blue Line. `Kit.steel` and `Kit.bars` are the common colours, `Kit.look` holds what only my stations use.
- `houses.ts` existed twice. Mine is now `townhouses.ts`.
- Vic, Briar, Schubas, Athenaeum, birds, dog beach and yacht club come from Lake View south. The older versions of Metro, Murphy's, Sluggers, the Mercury, the Center, Town Hall and Alta Vista are gone.
- The parapet of the bleachers has wire mesh all along, instead of boards with two open stretches. One still sees who stands up there.
- Belmont was 5,000 to 7,000 triangles over the limit of `trains-cost` after the merge. Thin bars are flat strips now, and fronts in the shade cast no shadow. It measures 85,000 to 89,000 of 90,000, the common branch 84,000 to 88,000.

## For other builders

- `quarter(g, id, x, z, groups)` in `exteriors/kit.ts` lets neighbouring groups share one sheet of signs, which saves draw calls.
- `exteriors/townhouses.ts` has whole houses (`house`, `stoop`, `sash`, `iron`, `pave`, `shrub`, `bud`). `landmarks/reclass.ts` gives ground another class, drawn and underfoot.
- Whoever paves over grass has to clear it too, or the small plants come up through the paving (`wrigley/clear.ts` shows how).
- One line in `trains/style.ts` gives a station a look of its own.
- `shot.cjs` has a view `eye:x,z,up,tx,tz,tup` with heights above the ground.

## Proposals

1. Watch half an inning from a rooftop stand on Waveland.
2. Write one word in chalk on the bricks of Waveland. It stays until it rains.
3. Tie a ribbon to the fence of Nettelhorst School.
4. Read the plaques of the Legacy Walk, one pylon after the other.
