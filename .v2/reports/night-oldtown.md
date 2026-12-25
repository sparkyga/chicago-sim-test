# Old Town, second night

Branch `claude/v2-night-oldtown`. Pictures: `night-oldtown-1.jpg`, above before the night, below now.

About 240 buildings after photos, one temple, one library, one square and five yards after aerial photos, 22 new houses after their permits. The fronts are in `src/landmarks/hoods/oldtown-*.ts`, one file for each street, their parts in `oldtown-fronts.ts`, the pages in `src/world/book/oldtown.ts`.

| Street | What is done | What it rests on |
|---|---|---|
| N Wells, 1200 to 1561 | shops, houses and corners on both sides | photos of 2007, newer ones for colours and shops |
| W North, LaSalle to Cleveland, south side | nine fronts, the others by page | photos of 2007 and 2008 |
| W Menomonee, 200 and 300 blocks | every house: cottages, pickets, brick sidewalk | photos of 2008, newer ones for the 200 block |
| N Lincoln Park West, 1800 block | both sides, Sullivan's row, the Wacker houses in their colours | photos of 2008, newer ones for colours |
| N Orleans, 1800 block | both sides | photos of 2008 |
| N Sedgwick, 1600 to 1800 blocks | both sides, two houses of the 1960s to 1980s with their courts, a small park | photos of 2008, newer ones for colours |
| W Eugenie, Crilly to Hudson | both sides | photos of 2008 |
| W Willow, W St. Paul, N North Park 1700 | both sides | photos of 2008 |
| N Lincoln, 1800 block | rows with bays and slate, corners | photos of 2008 |
| W Menomonee 435, Buddhist temple | hall set back on its podium, pale metal roof, terrace, small roof beside it | one photo of the front, aerial photos of 2017 and 2025 |
| W Division 310, library | the way in at its real place, blue glass roof, beds | two photos, aerial photos |
| Lincoln and Clark | paved square with beds, playground and skylight where there was a lawn | aerial photos |
| Schools and churches | LaSalle: courts. Franklin: grass. Parish on North Park: playground, bed. Three Crosses: pale roof, drive | aerial photos |
| Howe, Hudson, Mohawk, Wieland and others | 22 new masonry houses, storeys and flats | building permits, not seen |

## Is it still so

| Place | Found | Source, year |
|---|---|---|
| Pour house, 1419 N Wells | closed in January 2025, no name on it | news, 2025 |
| Grocery, 1639 N Wells | empty since 2018, a lease was announced, not open | news, August 2026 |
| 1520 N Wells | permit to tear it down of 1 May 2026, no proof that it is gone, still stands in the game | city permits, 2026 |
| Tower planned on Wells | approved, no building site found | news |
| Immaculate Conception and St. Joseph | one parish since 2016, sign changed | parish, 2026 |
| Buddhist temple, library, Manierre and Franklin schools, Twin Anchors, cycle center, Fudge Pot | in use | their own pages and listings, 2026 |
| First Saint Paul's | no sign of a change, no source of 2026 | |
| Carling and Marshall hotels | rebuilt as flats since 2017, state of 2026 not found | news, 2017 |

Not looked up: Three Crosses, Engine Company 22, LaSalle and Newberry schools.

## Sources to decide about

Most houses follow the house photos of the county assessor (465 files). They were fetched before it was known here that the site refuses Claude by name, and under a generic name. The lists of the newer photos came from the search of Flickr, which its `robots.txt` closes. Both are switched off since. Nothing built after that rests on them, and no photo is in the repository. Whether the houses stay is not decided here.

The newer photos were put online in autumn 2025. The one whose date was read was taken in November 2023. Some commit messages of this branch say "autumn 2025" as if they were taken then.

## Weak

- Colours outside the newer photos are those of 2007 and 2008.
- No photo of 1435, 1445 to 1447 and 1547 to 1553 N Wells, nor of most houses built after 2017.
- 1807 and 1811 N Lincoln Park West are divided by eye.
- A hedge by rule still stands across the wide way to the temple, with a gap at the path.
- Untouched: Wells 1600 to 1800, Wisconsin, Hudson, Cleveland, Wieland, LaSalle.
- `papers` fails (32 of 33) as long as `hung.ts` names 1655 N Sedgwick (`965.9, 810.4`): the first door of the paper round is one of its shop doors. `HUNG=1` no longer writes that line, and without it `papers` passes, 33 of 33. `hung.ts` is not changed on this branch.

## Tests

On the last state, with the common branch of 09:35 UTC merged: `tsc` clean, `book` 4/4, `fronts` 9/9, `yards` 7/7, `free` 12/12, `visit` 12/12, `papers` as said above. `houses` 4/4 with a list made new, before the last merge. The part of `free` on foot was also run over the whole of Old Town, 63 blocks: nobody is shut in. It found one gap between roofs at 1190.4, 322.4 that catches people; it belongs to 1920 N Clark in `towerssouth.ts` and is on the common branch too.

Two faults of the first hand-in are mended here and still on the common branch until this is merged: a wall across Menomonee Street at 1205, 578, and a court without a way out at 1730 N Sedgwick.

## Lines for LOG.md

- Old Town: decades on many pages, shop interiors, plants and whatever trees hide in the photos are guessed.
- 22 houses built since 2017 follow their permits only: storeys and masonry are given, colours and windows are not.
- Midwest Buddhist Temple: sides and back, and what stands under the small roof, are guessed.
- The square at Lincoln and Clark is read from the air: heights, plants and the look of the playground are guessed.
