# Wicker Park, second part

Files: new `src/world/book/wickerpark-houses.ts`; additions in `src/landmarks/hoods/wickerpark-new.ts`, `wickerpark-schools.ts`, `wickerpark-streets.ts`, `wickerpark.ts`; `shelf.ts`, `near.json`. Picture: `polish-wickerpark-2.jpg`, twelve places, before above after.

## The six places

| place | what |
|---|---|
| De Diego, Hirsch Street | windows in three rows, stone foot, bands and iron cap as on the tower; a bar that floated over the roof is gone (a drawing frame that was not put back). The windows are guessed. |
| Hermitage, two plain boxes | they are 1728-1730 W Potomac (2011) and 1320 N Moorman (2016) by the county. A page each, and one for 1318 N Moorman |
| St. Aloysius | stone piers and narrow colored panes on Le Moyne; the part at Oakley is a parish house with windows and a door. Both guessed: photos show the west side only |
| The store at 1360 N Ashland | the walls to Paulina and to the end of the parking lot have wide panes under awnings, sunk panels and a loading door. Guessed |
| Hoyne and Le Moyne | looked at from six sides: no fault found, nothing changed. The black panel in the small picture was something right before the camera |
| 1257 N Ashland | built by hand already, in `westtown-new.ts` (The Ash). Nothing to do |

## The large plain houses

A page each for 201 houses, sorted by street, main streets first. Of `plain.py wickerpark 200` two are left without one: The Robey and 1257 N Ashland, both built by hand.

- Year, walls and flats from the county, storeys from permits and the survey, pitched or flat and terraces from the county's photo of 2025 (all were looked at from above). Colors of 179 roofs by `roofs.py`.
- **No photo of a front was found for any of them.** Brick color, windows, bays, cornices and balconies are guessed: about twenty designs by year and kind, given out so that neighbors differ. The pages were written by a script from the records, about 45 unusual ones by hand. The head of the file says so.
- Seven of them are villas made by hand that the tool does not see. Their pages give the view from afar the right height and color.
- Ten houses on Churchill Street are drawn as the one builder's row they are; the four rows beside The 606 as town houses. Their year is not known.
- Street doors by hand at ten long fronts (`DOORS`), where the rules put the only door round the corner.

Two have more: **Club Lucky** (1822-1824 W Wabansia), its name in pink neon at the corner, from a description on chibarproject.com that the web search shows; the shape of the sign is a guess. **The JCYS day nursery** (2129 W North) with slate, cast stone and tiles like wood, from a description on architizer.com that the web search shows; which part is where is a guess. Neither page was opened.

## Checks

On the merge with the common branch of 08:33: `tsc` clean, `fronts` 9/9, `papers` 33/33, `near` 8/8 (`near.json` made again).
`book` 7/8: "Flats at 1035 N Damen", (-2231.1, 2158.3), four floors of 2.5 m. It is not in this part and fails on the common branch alone too.
`free` failed once, on foot at (1860.5, 1371.3), 4 km from here, while browsers were running. Run again alone: 12/12 here and 12/12 on the common branch.
`houses` and `aprons` were not run, as told.
Cost of six views against the common branch: 1,399 k triangles on average on both sides, at most one call more.
Looked at: all 201 from across the street in winter by a helper, about twenty mended ones again; sixteen views at dusk, in snow and in summer. Not looked at: phone, night.

**To be made again: `hung.ts`, `houses.bin`.** New with `made: true`: ten pages with doors by hand, the nursery, Club Lucky and seven villas.

## Weak

- Set-back top floors read as thin boxes on the roof: 1627, 1320 N Wolcott, 1720 W Pierce, 1727 W Julian. That comes from the parts the survey gives.
- Houses about 6 m wide with four floors have one column of windows: 1627 W Pierce, 1630 W Julian, 2147 W Potomac.
- 1728 W Potomac has no door on its long side on Hermitage.
- 1526 N Elk Grove: the middle floor seemed without windows behind a tree; not cleared up.
- 1410 N Elk Grove was a building site in the photo of spring 2025, 1757 W Le Moyne is of 2025; what they look like is a guess.
- Nine houses behind trunks or walls were not seen well: 2306, 2310, 2318 W Bloomingdale, 1766 N Wilmot, 1738 N Winchester, 1300 N Wood, 1628 W Julian, 1314 N Wicker Park, 1352 N Paulina.

## Left

`plain.py wickerpark 160` now begins with houses of 150 m2 and three floors; none of them counts as large any more.

## For LOG.md

- Wicker Park: 201 houses in the side streets follow county records, permits and the survey. Their brick, windows, bays and balconies are guesses.
- The north side of De Diego, the street walls of St. Aloysius and the Paulina side of the store on Ashland are guessed.
- The neon sign of Club Lucky is described on the web as pink letters at the corner; its shape is ours.
