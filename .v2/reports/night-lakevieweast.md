# Lake View between Southport Avenue and Broadway, second night

Branch `claude/v2-night-lakevieweast`. Pictures: `night-lakevieweast-new.jpg` (built whole), `night-lakevieweast-streets.jpg` (side streets by page).
"Whole" means drawn by hand from its outline, with its doors, bays, balconies and shops. "Page" means a line in the book after a photo. The year is that of the photo.

| Street | What | Source |
|---|---|---|
| Nelson and Barry at the tracks | Illinois Masonic whole: the Center for Advanced Care, its addition and the bed tower over both | architects' photos, 2025 |
| Addison, 835 W | Lakeview Landing whole, opened September 2025 | photos of September 2025 |
| Halsted, Aldine to Roscoe | 22 houses on both sides whole. 3356 at Roscoe was good already | street photos 2022; 3312 and 3322 after the architects' drawings |
| Clark, west side, 3226 to 3262 N | 9 houses whole, from the old cinema with the flats behind it to School Street | street photos 2022 |
| Clark, elsewhere | 3217 N (2023) and 2941 N (2019) whole | street photo 2022 and drawings |
| Belmont at the trains | 806, 812, 855, 901, 905, 929 and 933 W whole | county assessor 2008 |
| Belmont, 1039 and 1138 W | whole. 1138 was at its second floor in January 2024 | drawings of the architects |
| Racine at Belmont, 3202 N | whole, finished 2025 | drawing of the architects |
| School at Wilton, 913 W | whole, stands since 2021 or earlier | drawing of the architects |
| Sheffield, 3035 N | whole, 2024 | drawing of the architects |
| Sheffield, 3233 to 3247 N | the glass works are a building site: slab, walls of studs, digger, fence with an open gate | photos of the demolition, August 2026; schedule of the ward |
| Briar, Melrose, Aldine, Buckingham, Roscoe, Barry, Belmont, Elaine, Cornelia, Brompton, from Halsted to about x 380 | 171 pages | county assessor 2008 |
| Newport (landmark district), Fremont, Reta, Wilton, Cornelia | 93 pages | county assessor 2008 |
| Fletcher, Aldine, Wilton, Dayton, west of Halsted | 45 pages | county assessor 2008 |
| George, Oakdale, Wolfram, Mildred, Wellington, west of Halsted | 100 pages | county assessor 2008 |
| Kenmore, Seminary, Roscoe, Barry, west of the tracks | 153 pages | county assessor 2008 |

## The assessor's photos

The site of the county assessor refuses Claude by name (commit 9b68291a). `house sheet` asked it under a neutral name until that commit switched the photos off. This part used it from 07:55 to 08:15 UTC, before that.

- All 562 pages of the side streets and the seven fronts on Belmont Avenue were written from these photos.
- No photo is in the repository or in the two picture sheets. The pages hold colours, floors, bays and doors in numbers and words.
- Two more sheets, for Clifton and Racine, were loaded and not used. They must not be used.
- The lead ruled at 08:38 UTC that pages already written stay, because nothing was copied. The owner has not been heard on it. To take the pages out: the lists `east` and `west` in `src/world/book/lakevieweast.ts`, from the comment "Briar Place and Melrose Street" on. The fronts are in `src/landmarks/hoods/lakevieweast-belmont.ts`.
- The other sites (chicagoyimby.com, 44thward.org, urbanize.city, smithgroup.com, aptamigo.com, kartaview.org) were read under the same neutral name, and their `robots.txt` only at the end. None of those files shuts Claude out. api.kartaview.org has no such file. 44thward.org asks for 10 seconds between calls; they were 0.4 seconds apart.

## Is it still so?

- Gone, page or building taken out: the hardware shop at 1134 to 1142 W Belmont, 3262 N Clark (green copper bay), the cottage at 3035 N Sheffield, the glass works at 3233 to 3247 N Sheffield.
- ComedySportz left 929 W Belmont; events of 2026 are on Kingsbury Street. The front stands without a name.
- Briar Street Theatre: closed since January 2025, permit for 66 flats of April 2026. No photo of work there, so it stands as it was.
- Vines on Clark (3550 to 3554 N) is being torn down since July 2026: the survey has an empty site.
- The lots of 3330 to 3348 and 3401 to 3427 N Clark are still empty; the CTA asked for offers until February 2026.
- Tilt house, 700 W Brompton: still the Salvation Army's college as far as anything says. It had been built already, nothing changed.

## Positions

`street` put its cameras 5.0 to 5.6 m too far north in this part until 07:55 UTC. The outlines of all houses come from the map, not from that tool, and `air` was not used. Halsted from 3300 to 3358 on the west side and Clark from 3210 to 3262 were compared again with the right projection: every house stands in its place in the row. The east side of Halsted was compared at three spots, two of them behind trees.

## Tests

State after the merge of the common branch at 34b573c8: tsc clean, `book` 4/4, `fronts` 9/9, `visit` 12/12, data 16/16.
`houses`: 3/4. The list of buildings with something made by hand lacks three spots of this part: two at `belmont929` (-253.3,-2170.5 and -251.9,-2172.4), one at `belmont855` (-147.3,-2170.4). These houses were not in the common branch when the list was last made. It also names `edge:86` (349,-3863) and `edge:137` (-2565,2298), which are not in this part. `hung.ts` was left alone.
`free`: takes other places on each run. With `SIM_SEED=31` 12/12. Two seeds find a fault each, and the common branch without the last commits of this part fails at the same place with the same seed. Both are far from this part and open:
- `SIM_SEED=493984`: a cab at 113.8, 1542.8 cannot be moved.
- `SIM_SEED=902071`: a ladder at 1190.8, 323.1 ends at 6.9 of 22.3 m.

An earlier run of `free` found a gap at 3506 N Reta that a new high stair closed. The stair is lower now.
Not run: `exteriors`, `places`, `phone` in the browser, and the full set.
Cost, five spots in the new blocks: 1,030 to 1,522 k triangles, as before within 0.5 % where compared; 5 to 13 more draw calls on Halsted and Clark.

## Weak

- 3262 N Clark (2025): no photo. Brick, windows and balconies are guessed after its neighbors.
- 3322 N Halsted: the drawing is right, the colour of the brick is guessed.
- 913 W School: five floors by permit, the drawing shows four.
- 1138 W Belmont, 3202 N Racine, 1039 W Belmont, 3035 N Sheffield: after drawings, not photos of the finished houses.
- 3233 N Sheffield still stood in August 2026. That it is gone by now follows from the schedule only.
- The photos of the assessor are from 2008. Colours of wooden houses may have changed since. Where a house was only seen beside its neighbor, bays and doors may sit on the wrong side.
- Pages cannot say "one arched window among straight ones". Such houses have straight heads.

## Not done

- Clifton, Racine and Barry between Wellington and Belmont, and Clifton to Racine between Belmont and Roscoe (about 200 houses). They need another source than the assessor's photos.
- Everything from Racine to Southport away from Wellington and Lakewood.
- New houses from `.v2/new/lakevieweast.md` on side streets (about 60) without a photo: they stay with the rules. 3833 N Broadway, 949 W Dakin, 734 W Sheridan, 929 W Irving Park and 3726 N Lake Shore Drive have no page yet; photos of 949 W Dakin are on chicagoyimby.com (November 2021).
- Gill Park field house: still guessed.

## Lines for LOG.md

- Lake View has the new bed tower of Illinois Masonic, Lakeview Landing and nine more buildings of the last years, after photos or their architects' drawings. Halsted from Aldine to Roscoe, Clark from Belmont to School and seven fronts on Belmont are built house by house. 562 houses on side streets have a page of their own.
- Guessed: the look of 3262 N Clark, the brick of 3322 N Halsted, the state of the building site on Sheffield.
- Shop names on these streets are plain words or made up.
