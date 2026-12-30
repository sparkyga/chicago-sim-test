# names: what hangs over the shops, and what is lit when

Counted with `node tests/tools/names.mjs` (new, 10 seconds, reads the files of the map without a world). It counts what the rules paint on walls; signs drawn by hand are not in it.

| | before | after |
|---|---|---|
| pairs of the same invented name within 600 m, on two houses | 117,800 | 0 |
| of them within 150 m | 12,603 | 0 |
| shops with a double within 600 m | 13,487 | 0 |
| invented names, shops | 86 | 1,372, 24 to 132 for a trade |
| invented names, factories | 8 | 60, once on each side of a building |
| names of today from the licenses (`today.ts`) | 1,576 | 1,743 rows, 101 of them homes |

The count before was made with the same tool on the common branch as it was at 02:14. Part of the fall is not new names but fewer signs: 10,159 walls carry an invented name now, 14,002 did. The others were narrow walls beside a sign, and long side walls of houses with one face all round, or fronts under a gable, where one name was painted again for every 6.5 m. Such a wall now has the name once on each side of the house, and behind the other panes is the same shop (`flank` in `shops.ts`).

## How it works now
- `src/render/shopnames.ts`: the lists. Checked against the 53,096 rows of active licenses of the city: none is the name of a business there. Five begin like a longer real name (THE CLAY OVEN, THE POTTING BENCH, LAW OFFICE, WASH & DRY, LOOM & LINE) and were left. Companies outside the city were not checked.
- `src/render/signs.ts`: the picture holds single letters in the twelve styles, and for each name how it is spelled. 2048 by 1792 instead of 2048 by 2048. The build is 19 KB larger (gzip), 0.3 %.
- `src/world/build/spread.ts`: where in each list a block of the map begins. It is made. **After a merge that changes many shops, or after a change of the names, run `WRITE=1 node tests/tools/names.mjs`.** Nothing breaks if it is forgotten: 205 more boards and a merge made 53 pairs, none within 150 m.
- A new trade goes to the end of `TRADES`, and its list into `shopnames.ts` before that of the factories. The merge of the photo pages (140eb13e) made 100 pairs, 5 within 150 m, until the list was made again.
- After a change of `today.ts` still `python3 -I pipeline/boards.py` first. No tiles or packs have to be made again.

## Light
- Homes: how many windows are lit follows a curve over the 24 hours and no longer jumps at full hours. Windows and shops light up in the last hour of the sun, before the street lamps.
- Schools, city buildings and workshops go dark between 16:30 and 19:30; one large store in four keeps a light at night.
- Shops keep their hours by trade. The hours and the curve are guesses.

## Names of today
244 licensed shops were put on the building of their license by a script, 77 taken out again: 38 by the outlines of what is drawn by hand, 39 after looking at each on contact sheets (hidden by a front made by hand, or across two shops). Where a building has several shops, which one hangs where follows from the house numbers and is a guess.

## From open.md
- Crossed out: repeating shop names (line 16), names of workshops (61), the same sign across Western (the sign half of 14), no window lit at sunset (131), the same laundry sign on two blocks at -2314,-695 (185), 1835 W Thomas (first two points of 230: homes behind old shop fronts, with curtains).
- Not mine, still open: the door half in the ground at -3149,-1875 (14).
- Also crossed out: the other points of 230. All were looked at: homes behind old shop fronts, shops with a name, or side walls.
- Not done: awnings that reach past their shop on Belmont (84); lamps in awnings (126); shop fronts made by hand throw no light on the walk (169); Clybourn Center and Commons without names (188).
- 678 licensed shops found no building and 514 a building without a shop front; they have no name on the map.

## Checked
`tsc`, data tests 17/17, `book` 10/10 (four new checks on the names), `switches` 79/79, `fronts` 9/9, `houses` 4/4 (both before the last merge, the others after it, but `switches` and `zoo-walls` before the last changes to walls), `zoo-walls` 17/17, `shaders` 3/3. Seen at noon, at sunset and at night. Speed on a real phone was not measured: the wall shader now looks up letters one by one, only on the pixels of a sign.
