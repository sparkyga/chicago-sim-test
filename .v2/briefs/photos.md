# Houses after street photos, by the thousand

What it is: Mapillary has 360-degree pictures of nearly every street here. The tools in `.v2/photos/` find the best one of every house, make it straight on the wall, put twelve on a sheet, a helper reads a line a house, and a script turns the lines into pages. Tried on `lakeviewwest`: of 2,015 houses without a page after a photo 1,036 have a picture, and 849 got a page. Expect 25 minutes for such a part, most of it waiting. The others keep what they had: no ride went through their street, or trees hide them.

## Do this

```
git fetch -q origin claude/v2-finish-photo-factory && git merge -q --no-edit FETCH_HEAD     # if the tools are not in your clone yet
. .v2/setup; PY=.venv/bin/python; P=yourpart                              # the parts are the names in .v2/hoods, such as wickerpark
$PY .v2/photos/sheets.py $P                                               # 1. sheets: 4 to 9 minutes, so run it in the background
$PY .v2/photos/lines.py $P --jobs                                         # 2. prints one message for each 15 sheets: give each to a helper of its own
$PY .v2/photos/lines.py $P                                                #    is a line there for every house, is the form right
$PY .v2/photos/sheets.py $P AGAIN=1 && $PY .v2/photos/lines.py $P --jobs  # 3. once more, with the second best picture, for the houses that were hidden or wrong
$PY .v2/photos/book.py $P                                                 # 4. pages: src/world/book/$P-photos.ts
game-up; $PY .v2/photos/pairs.py $P N=24                                  # 5. photo and game side by side, seen from the same spot
node tests/sim/run.mjs book near; node_modules/.bin/tsc --noEmit -p .
```

- **Houses that are still left** after both rounds: `sheets.py PART REST=1` (other 360-degree pictures) and `strips.py PART` (ordinary ones, with the row of the survey under the photo), then `lines.py PART-rest --keep`. See `.v2/reports/finish-photo-rest.md`.
- `sheets.py PART ONLY='Damen|Hoyne'` takes some streets only, `NAME=x` makes a set of its own, `HAND=1` takes houses with a page after a photo too (to check them), `AT=file` a list of `x,z`.
- **Helpers: tool `Agent`, type `general-purpose`, model `opus`, effort `low`, up to six at once, all in one message.** They answer "done"; their lines stay in files, so nothing of it lands in your context. Do not look at the sheets yourself. What they get wrong you see in the pairs.
- **Commit `.v2/photos/lines/$P.txt` too.** `book.py` keeps the helpers' lines there as text, so that it can run again for every part when the book learns a new word: `KEPT=1 $PY .v2/photos/book.py $P` needs no sheet and no picture.
- `book.py` can run again at any time: it writes the file of your part anew and keeps what it does not know better. `DRY=1` only counts.
- **`doubt.txt`** (`$OUT/photos/PART/doubt.txt`) lists the houses it left alone because the picture does not fit the survey: floors and height, or a church, a school, a tower. Many are houses with something of their own. Look at those with `photo` and write a page by hand.
- A house that people recognize gets a page of its own in your usual file, and its line goes out of `…-photos.ts`. The end of each line there says what the helper noticed: search it for `turret`, `balcony`, `glass block`, `mural` to find the houses worth drawing.
- The lines have 18 fields now: after the note come the colour of the front door, the colours of a shop front, and the windows of the second floor one by one (`B 1 2`). Older lines with fewer fields stay valid, and a door colour in their note is found.
- **Did a change of the rules or of the drawing help?** Do not trust grades: two helpers gave the same forty houses quite different ones. `pairs.py PART-judged AT=.v2/photos/judged.json AB=before,after` puts the photo beside the game of two commits, in an order drawn by lot. How to go on is in `.v2/photos/judge.md`.
- `.v2/photos/all.sh` builds all parts again from the lines in the repository, about three minutes. Run it after the book has learnt a word or `book.py` a rule.
- **Merge the common branch before you run `book.py`**, so that it sees the pages others have written by hand: they win, and the houses leave your file. If a merge ends in a conflict in a file of the book, take the version of the common branch (`git checkout --theirs FILE`) and run `KEPT=1 book.py` again: it takes the guessed pages out once more. `.venv/bin/python .v2/bin/doubles.py` has to say 0.
- Never run `build_houses.py` in a part: it writes one binary file for the whole city. The conductor does it once at the end.
- No picture goes into the repository. In `$OUT/photos/raw` they stay until the machine is gone; delete the folder if the disk gets full (about 1 MB a house).

## What stays and what goes

A page with `made`, a house in `hung.ts`, a house drawn whole by hand and a page whose `what` tells of something somebody saw (a colour, a bay, a porch) stay as they are. A page counts as guessed if its `what` speaks of records, permits, licences, a guess or no photo, if it only says what kind of house stands where, or if it is in `rest.ts` without a photo. `guessed()` in `pick.py` decides; if the pages of your part speak differently, change it there and tell me. A guessed page is taken out of its file. What it knew and a photo does not show (`high`, `roof`, `sells`) goes along.

## How good it is

I read 60 houses and then 36 more at full size before any helper saw them, and compared field by field (`lines.py SET --proof truth.txt file`).

| helper | floors | wall | bay | door | for 60 houses |
|---|---|---|---|---|---|
| opus, low | 93, then 100 % | 95, then 88 % | 93, then 81 % * | 100, then 96 % | 4,100 tokens written |
| sonnet, medium | 93, then 88 % | 89, then 79 % | 93, then 84 % | 92, then 81 % | 3,700 |
| sonnet, low | 89 % | 84 % | 93 % | 89 % | 3,700 |
| haiku, medium | 85 % | 76 % | 61 % | 12 % | 30,700 |
| haiku, low | 86 % | 77 % | 67 % | 38 % | 18,900 |

\* Five of those six were shallow square bays under a second gable that I had missed, not the helper.

With opus steps and roof are right in more than 95 of 100, the porch in 77, the edge of the roof in 72, the trim in 77 since the prompt was changed. The errors in colour are mostly neighbors: brown and tan, grey and beige.

**Cost.** Six helpers read 1,036 houses: 575,000 tokens of new input (a third of it only the start of each helper, so give them 15 sheets, not 5), 1.9 million from the cache, 69,000 written. Each takes one and a half to two minutes.

## What goes wrong

- **The wrong house.** Rides are up to 5 m off. `register.py` lays the line of roofs against the sky in the picture over the one of the survey and moves the picture; the red marks on the sheets are where the survey has the house. On streets with leaves on the trees that is less sure. If the pairs show neighbors swapped in a whole street, tell me the street.
- Leaves. Of the pictures of April 2024 one in eleven showed too little, of February 2024 one in five, of September 2023 one in seven, of July 2023 two of three. The second round finds something better for some.
- The survey calls one gabled wooden house in four flat, because a dormer or an addition spoils its fit. `book.py` gives them their gable back (`gable`), if the house is narrow and in one piece.
- Low sun makes brick orange, shade makes it brown. The words of the palette are in `prompt.md`, their colours in `src/world/book/photo.ts`.
- Brick below and boards above, or a front of two materials: the page has one colour. The note at the end of the line says so.
- `sheets.py` says "not read": Mapillary did not answer, run it again, what is there is kept.

**New words for pages** (`src/world/book/index.ts`), for pages by hand too. New words of a list go to its end, because every letter in the photo files is a place in a list; `tests/data.test.mjs` watches it. There are: `hip: [eave, ridge, way]` like `gable` for a roof that falls to all sides, `wing: true` the door is in the part of the front that steps back, `gable: [eave, ridge, way]` a pitched roof where the survey has a flat one, `over: 'one'` a single window over the door beside wide groups, `over: 'even'`, `oriel: true` a bay from the second floor on, `attic: 0 to 4` windows in the gable (4: a wide one with a round top) or dormers in a mansard, `doors: 2`, `foot: 'stone'`.

Tell me (session of `photo-factory`) what goes wrong more than twice, with places. I change the tools for all.
