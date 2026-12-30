# DePaul and Lincoln Park east, finishing round

Branch `claude/v2-finish-depaul`. Main streets after street photos, house by house, then the ordinary houses with the chain of `photo-factory`.

## How the main streets were done

`same.py` puts the street photo of a building beside the game from the very same standpoint with the same lens. Helpers read 650 fronts on Halsted, Lincoln, Clark, Armitage, Webster, Diversey, Sheffield, Lincoln Park West, Fullerton and Racine from such sheets and wrote down facts in shares of the front: storeys, windows, bays, cornice, doors, shops, signs (`facts.fronts.md` is what they were told). `facts.fronts.py` lays these facts on the wall of the survey and writes `depaul-fronts.data.ts`; `depaul-fronts.ts` draws them all with the same few parts. So a front with three narrow windows and a pink cloth over the shop is a line of numbers, not a drawing of its own. `facts.sh` runs it all again; what was decided by hand stands in `.v2/new/fronts-fix.json` (left out, drawn although long), `fronts-more.json` (pages of the houses in `depaul-fronts.more.ts` and `lincolneast-photo.ts`).

Names: what the city's licences of December 2026 say hangs on the new fronts; where a photo shows a shop without a licence today, the board says what was sold there.

## Drawn by hand after photos

| where | what was wrong before |
|---|---|
| 1646 N Halsted, the round theater of Steppenwolf (2021): drum, climbing white band, glass, slate tower; mosaic on the garage | a block of flats of seven floors with shops |
| 322 W Armitage, Park West: black walls, white leaning marquee, flags, pylon | a guess in grey stone; the canopy is no guess any more |
| 2103-2115 N Clark, the row by Silsbee: shared gables, round dormers, the corner tower with its dome | brown gables on every house, wrong brick, no shared porches |
| 2338 N Clark | a shop of one floor stands before the house |
| 2344 N Lincoln Park West | plain brown brick; now stone strips, round bay, the glass drum on the roof |
| 2136-2154 N Lincoln, 2119 N Larrabee | brick boxes; they are houses with leaning glass fronts |
| 2114 N Lincoln | a red house with a gable; it is a villa with a mansard and a stepped tower |
| 2741 N Sheffield, 1157 W Diversey, 339 W Webster | round glass towers and a round corner were missing |
| 356 W Armitage | the bank had no lantern at its corner |
| 1818-1828 N Halsted, 2014 N Lincoln, 333 and 651 W Armitage, 1200, 811, 628 and 1217 W Webster, 801 and 1111 W Diversey, 2500 N Sheffield, 2200 N Lincoln, 1804, 2024, 2601 and 2700 N Halsted | rows in `depaul-fronts.more.ts` |
| Kingston Mines | orange again: the street photos show it blue until October 2022 and orange since November 2022 |

## From open.md

- Canopy of Park West: done after a photo of July 2023.
- 801 W Diversey: a market hall, empty since 2024 (no licence); 1111 W Diversey: a clinic. Both after photos of March 2024.
- 2633 N Halsted: compared with a photo of September 2023, it fits (wall, green posts, red cloths, sign). The door in the round corner is not in that photo.
- 1561 N Fremont and 750 W North: no ride went past them, no photo since. Left as they are, still guesses.
- 1800 N Halsted: the card house keeps its turret; the photo of 2023 shows tan brick, stone bands and a black iron shop front and no turret.

## Numbers

- 239 fronts by facts, 24 rows by hand, 38 ordinary pages from the same facts, 136 and 78 pages of ordinary houses from the chain. About 245 older pages of the same houses are gone; the colour of their roofs, read from the air, went along.
- Looked at by helpers beside the photos: all fronts twice (88 complaints among 277, then 39 among 247; most of them mended after that, not looked at a third time). Of 44 ordinary houses picked at random 16 fit, 21 have one thing wrong (most often the side of the door or a porch), 6 look like another house; two of those six are mended.
- Seven views on Halsted, Clark, Lincoln, Diversey: 1,261 k triangles on average, 1,266 k before; 6 to 13 draw calls more (231 against 218 at Lincoln and Webster).
- Suites: `book`, `near` on the last state; `fronts`, `papers`, `parts`, `stoops` before the last mending; `visit`, `free` and `houses` (with `HUNG=1`) before the ordinary houses came in.

## Weak

- Lincoln Avenue north of Fullerton, Racine and much of Fullerton: the pictures are of 2018 to 2020, a house or two off and often dark. Nothing was drawn after them.
- Fronts are flat fields on the walls of the survey. Set-back upper floors (2030 to 2038 N Halsted) stand flush with the street.
- Where a tree hid windows, they were set in the rhythm of the others. Heights and widths are read by eye, three in a hundred of the height.
- `doubt.txt` of the chain: 38 houses whose floors in the photo do not fit the survey keep what they had.
- Large houses of the side streets without a photo (about 60 in `depaul`, 110 in `lincolneast`) follow the rules, which know their year, walls and flats.

Picture: `finish-depaul.jpg`, twelve places in the game, before above after.

## Side streets at sunset and in falling snow

338 views from the opposite sidewalk, every 300 m of the streets of both parts, looked at by a helper: 34 lines.
- Mended: black fronts that read as holes (Park West, 2350 N Clark, 1111 W Diversey are a dark grey now), thin frames of the glass houses, 715 to 723 W Armitage (three licensed shops hung on a house without shop windows). Not looked at again at sunset.
- For others: lit windows of the towers at Clark and Lincoln Park West are bright patches off any grid at sunset, 1128,98 and 95,-565 (`names` or `planes`); narrow bright strips on fronts at 1010,-228, 719,-497, 209,-398; a green crown in a bare tree at -286,-606 (`green`); round shrubs without snow in the park, 1274,-377 and 1312,-232 (`green`); openings of the garage at -589,-480 are plain black.
- Views from inside the zoo's houses (1313,-380; 1389,-314; 1297,-58; 1325,-328) show no floor and snow falling indoors. Whether one can walk in there was not checked.
- Not looked at: the streets between these points, night, a phone.

## Next

1. Large plain houses of the side streets without a photo (`plain.py`), pages from the records.
2. `doubt.txt` of the chain (make it again with `book.py depaul`, `book.py lincolneast`): 38 houses, most on Mildred Avenue.
3. Long blocks nobody drew yet: 2020 to 2068 and 2246 N Lincoln, 2247 N Halsted, 2145 and 2349 N Clark, 550 W Webster (six floors with bands of windows, not eight).
4. Set-back upper floors at 2030 to 2038 N Halsted, the shingled roof of the grocery at 2343 N Clark.

## Lines for LOG.md

- Main streets of Lincoln Park and DePaul: some 260 fronts stand after street photos of 2020 to 2024. Windows a tree hid follow the others; shops have the names of the licences of December 2026.
- 801 W Diversey stands empty since 2024; 1561 N Fremont and 750 W North have never been seen in a photo.
