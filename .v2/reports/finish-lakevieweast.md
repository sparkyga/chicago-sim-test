# Lake View East, the finishing round

Branch `claude/v2-finish-lakevieweast`. Picture: `finish-lakevieweast.jpg`, street photo left, game right, from the same spot.

## Main streets
Belmont, Halsted, Clark, Lincoln, Southport, Diversey, Racine, Roscoe, Wellington, both sides: 932 fronts were read off street photos of 2018 to 2024 beside the same view of the game (`.v2/bin/pairs.py`, `.v2/briefs/reading.md`).

| | |
|---|---|
| fronts with a page after a photo | 749, in `book/lakevieweast-seen.ts`; most were guesses from records before |
| already right | 57 |
| hidden by trees or trucks in the first two pictures | 77 |
| drawn by hand before, left alone | 38 |
| photo older than the house, or an empty lot | 10 |

Drawn by hand, one line of data each:
- `lakevieweast-oriels.ts`: bays of painted metal or stone, corner towers, domes and cones, small gables, arched doors, iron balconies, on the walls of a page. Lines in `.v2/oriels-lakevieweast.txt`, made into code by `.v2/bin/oriels.py`.
- `lakevieweast-decks.ts`: flats over shops with open balconies deep between piers of brick, the sort of house that stands on every main street here. Lines in `.v2/decks-lakevieweast.txt`, `.v2/bin/decks.py`.
- The Belray at Racine and Belmont anew: it was drawn from words and looked quite different on the photo.
- The old church at Kenmore and School with its spire, the garage of the hospital in brick, the red strip of 1039 W Belmont, the orange band at 3524 N Clark.

`.v2/bin/lve` makes all of it again from the lines and readings.
