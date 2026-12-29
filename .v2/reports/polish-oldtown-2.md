# Old Town, second part

Files: new `src/world/book/oldtown-houses.ts`, `src/landmarks/hoods/oldtown-drives.ts`, `oldtown-bank.ts`; small changes in `oldtown.ts` (book and hoods), `oldtown-shops.ts`, `shelf.ts`. Picture: `polish-oldtown-2.jpg`, twelve places, before above after.

## What was done

- **324 pages** for the large buildings that stood there by rule alone. `plain.py oldtown 320` lists six of them still: five of the zoo and Piper's Alley are built by hand in a way the tool does not see, and City Commons has a page whose point the tool does not match. The first builder's guess that a third of the list had pages was wrong: it was these six.
- **The year was wrong for many.** The map often has the year of the house torn down before. Old Town had homes of 1998 to 2020 drawn like houses of 1890. Year, walls and flats now come from the county, storeys from permits and from the main roof of the survey (not from its stair houses), pitched or flat from the county's photo of 2025.
- 15 houses have a newer year at the county and no permit for a new house, and their storeys fit the old year. They stay old ("made over" in the page).
- **Garages in ten fronts** (North Park Avenue, Wieland, Mohawk), where no alley runs behind the lots: known from permits and from the paving in the photo.
- **100 W North Avenue**, the bank at Clark Street (1961, Naess & Murphy), was red brick with shop fronts. It is drawn by hand now: steel frame, white panels, glass, the roof over the drive.
- From the first report's list: 1540 N LaSalle (1974, concrete, 19 storeys), Than Tower (fibre cement, balconies) and 750 W North (still being built, first tenants in 2027, so no shops in it) corrected after what the web search shows.

## A rule for the whole map, taken in by the conductor

`.v2/patches/houses-outgrown.patch` for `pipeline/build_houses.py`: if the map's storeys would each have to be over 5 m high to fill the measured walls, the house of the map's year is gone and the county's year (1985 or later) counts. On the whole map that is 554 homes without a page. Twelve by lot were looked at before and after: all became newer houses, none looked wrong. Side effect: neighbours in the same rows draw other colours. It belongs to the owner of the house rules.

## Weak

- **Hardly any page has a photo of the front.** Two were seen by the street camera (1625 N Halsted, the side of a house on Clybourn), the bank and nothing else on Commons. Brick colour, windows and roof edge are what such a house of its year has. The pages of the houses street by street were written by a script from the records, with designs by time and kind that differ from the neighbours'; the 59 unusual ones by hand.
- The panes and doors of the bank toward the two streets are a guess, only the west side has a photo.
- What the garage doors look like is a guess.
- 1712 N Mohawk: the outline on the map does not fit the photo of 2025; the house is wider and stands farther east.
- 1552 N North Park, the entrance of the supermarket on Division Street and the LaSalle side of Moody Church: nothing new was found.

## Checks

On the merge with the common branch of 07:06 UTC: `tsc` clean, `near` 8/8, `book` 8/8, `fronts` 9/9, `papers` 33/33, `free` 12/12, `data` 17/17. `houses` 2/4, with the same places as the common branch alone (f36bff5b): 15 things made by hand in other parts, and six steps or porches, one of them at (505,974) at the house 1604 N Larrabee of `lincolneast.ts`. The full set was not run. Five views in Old Town: 1,244 k triangles on average before and after, draw calls the same.
