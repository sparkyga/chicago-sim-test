# Buildings since 1945

Branch `claude/v2-polish-types-new`. Pictures, before above after: `polish-types-new.jpg`, twelve places without a page, in winter.

What was compared: 105 views by lot, by kind and decade, with 30 pictures of the street camera (Halsted, Clark, Southport, Division and others; buildings since 1945 that it passes). A helper listed the faults, the most frequent ones were mended in the rules. Counted with `tests/tools/census.mjs`: about 9,400 buildings since 1945 have neither a page nor anything made by hand.

- **Seven ways to put a building together** (`src/world/build/late.ts`): open balconies in the wall, balconies that stand out, piers, boxes of another colour, floors of concrete that show, windows in bands, a frame with glass. Drawn by decade and size for blocks of flats, new three-flats and concrete towers. A page names one with `type`, and the colour of the boxes with `box`. Before this every wide front had one window over and over.
- **Balconies have a glass door behind them** and stand one over the other.
- **Blocks have an entrance with two leaves** under a slab from 9.5 m of front on, with a window over it. Fronts over 24 m change their brick every few windows.
- **Townhouses of one build** have their doors side by side in pairs.
- **1946 to 1984**: no arches, cornices, quoins and turrets any more; plain brick, wide windows. Boards of cedar only since 2006, mansards not after 2009.
- **Sides of concrete blocks** have the pattern of blocks (a colour before).
- **Roofs that fall to the back** left a blank wall over the windows in front. About 215 houses since 1946 have a flat roof as high as their front.
- **Stores** since 1945 have a shop front also where no shop is on record (15).
- **Car parks**: a ramp along the long sides, a sign, lamps and a stair on the roof.
- **A company's name** hangs over one door of a factory, not over every one.

Houses with a page: 11,105 compared field by field, none changed in what `lookOf` gives (a factory with a page also shows its name once now). They keep the old balconies unless they name a `type`.

Cost on the ten streets, before and after: 1,294 k and 1,295 k triangles, phone 790 k and 791 k, draw calls the same in eight, one more in two.

Suites: `houses` 4/4, `stoops` 5/5, `book` 8/8, `fronts` 9/9, `visit` 12/12, `free` 12/12, `data` 17/17, browser `exteriors` 23/23, `neighbors` 37/37, `shaders`: 10 programs compile, those for phones too.

## Weak

- The shares in `late.ts` are by eye, from the 30 pictures and from what such buildings are; nobody has counted them.
- Townhouses with garage doors on the street are not drawn, though they are common (-211, -2608). They need a page and something made by hand.
- Balconies that stand out are only on the lowest block of a building. Towers on a base have open ones in the wall instead.
- A low store may have a blank upper half (-2897, -1233).
- On 8 houses the wall over the windows is still blank, those with a roof that falls sideways.

## For whoever merges

No tiles and no `.bin` have to be made again.
