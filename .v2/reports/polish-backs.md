# Backs: roofs, side and back walls, porches, garages

Sheet: `polish-backs.jpg`, twelve places from the air, before and after, winter at noon.

## What is there now

- **Roofs have the colour they have.** `pipeline/fetch_roofs.py` gets the county's picture from the air of spring 2025 (158 squares, one request at a time), `pipeline/build_roofs.py` measures every roof in it: the colour in the sun, without trees and shadows, brought down to 31 colours, and how much stands on it. 58,416 of 60,073 buildings are measured, the others keep the old rule. The result is `public/data/roofs.bin` (56 KB), in the order of `houses.bin`; without the file the game falls back to the old colours. Half of the flat roofs are nearly white, which the old palette did not have.
- **Flat roofs** (`src/render/backs.ts`, in the shader, no triangles): rolls of felt with seams, a border of tar or silver paint along the walls, mended squares, the drain and the stain round it. Skylights, more vents, a second chimney, now and then panels tilted to the south or an old aerial.
- **Wooden stairs behind the flats** (`src/world/build/backs.ts`): wider and deeper where there is room, a stairwell with a landing between two floors beside the open floor, braces, railings along the flights, and a door on every floor where there was a window. One can stand on the upper floors. New flats (since 1978, two to five floors) get decks with sliding doors.
- **Decks** on roofs and garages (`src/world/build/rooftop.ts`), mostly where the picture shows a busy roof, with railing, table, tubs, some with a pergola or a grill; on garages with stairs from the garden where a wall without a door is free.
- **Old brick at the sides**: less orange, eleven tones instead of seven, one wall in eleven painted; tops laid anew, soot, bricked-up windows on walls without windows, patches, vents, downspouts. The bricks fade with distance instead of ending at a line.
- Water tanks only on one old factory in ten and one old tower in three. The map knows four in the whole area.
- A tree that would stand in a porch is left out.

## Numbers

`node tests/tools/backs.mjs` goes over the whole map in twenty seconds: 16,137 wooden stairs, 5,670 decks behind new flats, 2,504 steps behind cottages, 2,146 decks on roofs, 1,691 on garages, 888 stairs up to these. Floors that stand in a house or on pavement: 3.

Ten streets of `streets10.txt` against the common branch of 05:48: on average 1305 instead of 1294 thousand triangles (+0.9 %), the most +1.7 % (Ukrainian Village). With `--near 320`, as on a phone, 792 instead of 791 (+0.1 %), but +2.4 % in one street (Wellington, Lake View west). Railing bars, doors, braces, vents and furniture are only drawn close by.

## By measure, by rule

The colours are measured. That a busy roof is a deck is a guess from the unrest of the picture; on crops of garages it looked right for most, not for all. Where on the roof the deck lies, what stands on it, which stairs turn, and all marks on the walls follow dice.

## To be made again

`roofs.bin` when `houses.bin` is made anew (`build_roofs.py`, 40 seconds, needs the picture). `ways.bin`: porches have floors now that one can stand on.

## Weak

- Light wells are only there where the outline of the house has them.
- A deck on a garage has a railing all round, also where its stairs arrive.
- Long back walls of schools and big stores are still plain.
- Porches within three metres of the edge of a tile that would reach over it are left out, because a tile does not know what stands in the next.

## Tests

On 37ac34f3: houses 4/4, free 12/12, yards 7/7, fronts 9/9, book 8/8, near 8/8, alleys 13/13. After the last merge: tsc, data 17/17, shaders 3/3, `backs.mjs`. `fences.mjs`, on 37ac34f3: 1 fence in a porch (62 in the report of the fences), 44 in walls (40), 16 in trunks (17), 7 on the walk (8). The suites of the first line were not run again after the last merge, which brought work on houses since 1950 into the same files. Not run: the full set. Looked at in winter at noon, at dusk, in snow and in summer, in a browser that draws in software, not on a phone.
