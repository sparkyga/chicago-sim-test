# Lakeview East and Lincoln Park north of Fullerton, the finishing round

Picture: [before and after](finish-lincolnnorth.jpg), twelve places, before on the left, both from the standpoint of a street photo.

| What | How many | Where it stands |
|---|---|---|
| Fronts on the main streets held against a street photo: Broadway, Clark, Halsted, Diversey, Belmont, Clybourn, Sheridan, Lake Shore Drive, Pine Grove, Southport, Ashland, Fullerton | about 550 | `.v2/bin/beside.py` makes the sheets |
| of these changed | 359, 80 of them had no page | the book files, new ones in `book/lincolnnorth-main.ts` |
| Parts on the wall: bays, turrets, mansards, cornices, gables, awnings, boards | 183 fronts | table `hoods/lincolnnorth-main.ts`, drawn by `hoods/lincolnnorth-dress.ts` |
| Drawn anew or brought in line by hand | 3212, 3174, 3030, 3000, 2904, 2873 Broadway, 508 Diversey, 2401 and 2442 Clark, 2710 Clark, 3531 Broadway, 2816 Pine Grove, 2960 Lake Shore Drive | their old files |
| Ordinary houses by the chain of `photos.md` | 176 pages, 35 guessed ones gone | `book/lincolnnorth-photos.ts` (150), `book/broadway-photos.ts` (26) |
| Gone in the picture from the air of 2025 | a roof on Clybourn, a hut at Wolcott, two tents on Wayne | `hoods/lincolnnorth-rest.ts` |

Every change on the main streets was looked at a second time by helpers, which led to 171 corrections. After those I looked at two sheets of twenty houses myself, not at all of them.

## Tools that stay

- `beside.py list|sheet`: photo and game from the same standpoint, ten buildings a sheet.
- `fronts.py`: the walls of a building toward streets, with its page.
- `dress.py answers.jsonl`: turns what helpers write (`.v2/briefs/photos-helper.md`) into pages and parts. It holds the parts against the real outline: a bay that the survey has is covered, not doubled, and a field that would hide a shop's name is left out. **It writes pages again from the answers**, so do not run it on old answers after changing pages by hand.

## To run by the conductor

`pipeline/raised.json` has three new lines: 2960 N Lake Shore Drive (only the south half is a tower), 1646 W Diversey, 2461 N Clybourn. They need `raised.py`, `renew.py --from d0c2adcb`, all scripts after them, `build_houses.py`. Until then 2960 has its old slab over the new low wing, and the other two are too low.

## Checks

tsc, `book` 10/10, `near` 8/8, `fronts` 9/9, `papers` 33/33. HOUSES Triangles in six views of these parts: 1,132 k before, 1,127 k after, three to five draw calls more. `visit` and `free` were not run to the end.

## Weak

- Some 400 houses, nearly all in Lincoln Park north, have only pictures of an ordinary camera from 2020, about 30 m away. The chain takes 360-degree pictures only, so they stay by rule. `beside.py` can show them.
- Photos of March 1, 2024 are from dusk: the brick of Clark south of Oakdale and Broadway south of Wellington is judged, not read.
- A photo is off by up to four metres. On the long fronts bays and awnings may stand a metre beside their place.
- 437 W Roslyn: the round bay is black metal, in the photo stone. A bay from the second floor on is metal by rule. Yellow brick from the chain comes out as mustard (2834 and 2838 N Orchard).
- 3711 N Pine Grove has one bay to the left instead of a middle part that stands out. 2827 N Cambridge lacks its four brown arches.
- 2703 N Clark keeps the floor of 2026 that the street photo of 2024 does not have.
- Known fault of the rule: a half row of windows over shops (sent to `fronts`).

## For LOG.md

- Seen on street photos of 2018 to 2024 (Mapillary contributors, CC BY-SA 4.0): the fronts named above. The year stands in each page.
