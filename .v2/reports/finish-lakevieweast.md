# Lake View East, the finishing round

Branch `claude/v2-finish-lakevieweast`. Picture: [before and after](finish-lakevieweast.jpg), twelve places, each pair from the same spot.

| | |
|---|---|
| Pages after street photos, main streets (`book/lakevieweast-seen.ts`) | 739 |
| Pages after street photos, the chain (`book/lakevieweast-photos.ts`) | 1,047 |
| Fronts drawn over or anew by hand | 103 (71 with pieces on their walls, 32 with open balconies), and the Belray |
| Houses of the chain left alone, because photo and survey do not fit | 54 |

## Main streets
Belmont, Halsted, Clark, Lincoln, Southport, Diversey, Racine, Roscoe, Wellington: 932 fronts were read off photos of 2018 to 2024 that stood beside the same view of the game. 57 were right already, 77 are hidden by trees or trucks, 48 stay as somebody had drawn them or went to the chain, 10 photos show an older house, a building site or an empty lot.

By hand, one line of data for each house:
- `lakevieweast-oriels.ts`: bays of painted metal or stone, corner towers, domes and cones, small gables, arched doors, timber on plaster, a striped diner. The lines are in `.v2/oriels-lakevieweast.txt`. Where the survey has the bay in its outline, it stands exactly there.
- `lakevieweast-decks.ts`: flats over shops with open balconies deep between piers of brick. The lines are in `.v2/decks-lakevieweast.txt`.
- The Belray at Racine and Belmont anew: it had been drawn from words and looked quite different on a photo of 2024.
- The old church at Kenmore and School with its spire, the hospital's garage in brick, the red strip of 1039 W Belmont, the band at 3524 N Clark, 1325 W School with its gable.

`.v2/bin/lve` makes pages and drawings again from the lines. It needs the folders of `lve-pairs.py` in `$OUT`; the readings themselves are kept in `.v2/read-lakevieweast`.

## Checked
- Doubtful neighbors: on parts of Racine, Roscoe and Wellington the camera stood a lot off. 78 houses were read a second time by the chain, which takes the drift off. It saw 48 of them well: 40 agree, 8 did not, among them 3111 to 3121 N Racine, one lot off. For these the chain counts.
- Forty houses of the chain, picked at random, beside their photos: 31 agree in storeys, stuff, color, roof and bays. Nine do not: 1231 W Cornelia, 1226 and 1323 W Henderson (mansards: the storey in the roof stands as a wall, or windows are missing), 1208 W Wellington and 1115 W Barry (one storey too many), 3531 and 3639 N Wilton (bay missing or in the wrong place), 933 W Irving Park (two gable ends), 1241 W Melrose (two gables became one).
- That sheet was made before the last version of the chain, which treats wings, lower ends and gables better. It was not made again.

## Suites
With the common branch of 04:05 merged in: tsc, `book` 10/10, `near` 8/8, `papers` 33/33, `free` 12/12, `fronts` 9/9, `data` 18/18. Six views in this part: 1,320 k triangles before, 1,314 k after, 2 to 6 draw calls more each.

`houses` 3/4, red, run before the last merge: 27 places with hand-made things are not in `hung.ts`, 23 of them neighbors that touch a front of this part, 4 in other parts. The list is made for the whole city: `HUNG=1 node tests/sim/run.mjs houses` once after all merges, then `build_houses.py`.

## Weak
- The windows of a page share a wall evenly. Where a photo shows a wide one beside narrow ones, the main street pages do not.
- The bays stand over the shops, but where the survey has them in the outline the ground floor below keeps their shape.
- Signs are by rule or from `today.ts`. No name was taken from a photo.
- 727, 828, 1333 and 1360 W Belmont or Diversey, 747 and 1435 W Diversey were measured and left out: the pieces did not fit their walls, or the photo did not show enough.
- 3208 N Halsted lacks its corner porches, 926 W Diversey its carved front.
- The walk along the side streets was not done.

## For LOG.md
- Guessed in Lake View East: fronts without an open photo, mostly Nelson, Fletcher, Wolfram, Burling, Briar and parts of Oakdale and Kenmore.
