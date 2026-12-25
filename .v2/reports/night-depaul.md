# Sheffield and DePaul, second night

Branch `claude/v2-night-depaul`. Pages: `src/world/book/depaul.ts`. By hand: `src/landmarks/hoods/depaul-*.ts` (`seminary`, `belden`, `belden2`, `kenmore`, `fullerton`, `halsted`, `lill`, `altgeld`, `site`).
Pictures: `night-depaul-1.jpg` (Seminary, Kenmore, Belden, Clifton, the building site), `night-depaul-2.jpg` (Fullerton, Halsted, Lill, Altgeld).

About 175 houses have a front of their own now, built after a photo; 20 more have a page.

## By street

| Street | What | Seen in | By hand | By page only | Score |
|---|---|---|---|---|---|
| N Seminary, Webster to Belden, both sides | whole block | photos of 2022 and 2026 for 16 houses, the county's of 2008 for the rest | 27 | 2209 | 8 |
| N Kenmore, Webster to Belden, west side | whole block but for 2200 | county 2008, 2218 also 2021 | 11, with the wing of 2218 that the map lacks | 2236 (2022): brick and limestone after a listing, no photo | 8 |
| W Belden, Halsted to Fremont, south side | whole block | county 2008, five houses also 2017 to 2024 | 16 | | 8 |
| W Belden 911 to 959, 1037, 1055, 1057, 1121 | the houses with a photo | county 2008, 1055 and 1057 also 2010 | 12 | 1035; 919 (new in 2024), 1039 to 1047 and 1119 by rule | 7 to 8 |
| N Clifton 2225 to 2245 | the houses with a photo | county 2008 | 6 | 2215, 2233 | 7 |
| W Fullerton 828 to 924, north side | the stretch from the L to Halsted | county 2008 | 13 | 832, 910, 926; 908 (new) by rule | 7 to 8 |
| N Halsted, Montana to Wrightwood, both sides | two blocks | street camera, October 2022 | 30 | 2542, 2539 | 7 to 8 |
| W Lill, Halsted to Sheffield, both sides | whole block | county 2008, nine houses April 2024 | 35 | 850, 855, 866, 874, 823, 871; 840, 841, 843, 878 by rule | 7 to 8 |
| W Altgeld, Halsted to the L, both sides | whole block | county 2008, ten houses June 2020 | 28, turrets on 2475 N Lincoln | 818, 832, 919; 815, 929 by rule | 7 to 8 |

Scores are my own, ours beside the photo. Steps, porches, bays, gables, cornices and iron fences with their gates are built, not drawn on.

## Is it still so?

- 2300 to 2316 N Sheffield: five old houses came down from July 2026 on for a sports building of the university (permits of 20 to 29 July and 6 August 2026, news of July 2026). Ours is a building site. No photo of it was found: machines, fence and sign are made up. When it opens is not on the sign, the sources differ (fall of 2027, or two years after the demolition).
- 949 W Belden: gone (permit 2022, bare lot in the aerial photo of 2025). An empty lot with pallets of brick.
- The art museum at 935 W Fullerton closed to the public on 30 June 2026 (newspaper, 26 June 2026); the collection stays in the house. Its name is off the wall, the name of the university is there instead. Whether the letters are really gone I do not know.
- Kingston Mines, 2548 N Halsted: blue below, not orange (street photos of October 2022). Three colours in `landmarks/exteriors/stages.ts`.
- The house south of 2503 N Halsted reaches the sidewalk; the map has only its back half. Built whole.
- 2542 N Halsted: permit of December 2025 to tear it down, but two lists of demolitions of early 2026 do not have it. It stands.
- Apollo Theater: open, with shows booked in 2026 ([BroadwayWorld](https://www.broadwayworld.com/article/GOING-BACHARACH-THE-SONGS-OF-AN-ICON-To-Play-Chicagos-Apollo-Theater-20260327)). Library on Fullerton: open; a budget that would have closed it was dropped on 22 December 2026 ([WTTW](https://news.wttw.com/2026/12/22/opposition-coalition-drops-budget-proposal-would-have-caused-mass-layoffs-18-library)). Biograph: the house stands, few shows since 2022 ([CBS](https://www.cbsnews.com/chicago/news/chicago-theater-community-building-closures-stage-futures)). Their names stay.
- Not checked again tonight: the parks, St. Vincent, St. George, Holy Covenant (a search found nothing on it), the campus halls, the smaller shops on Lincoln Avenue.

## Sources

County photos (`house`, `county`), street camera (`street`), aerial photos (`air`), Flickr pictures titled with their address (their years are read from the numbers of the pictures, not from a date), permits, and these pages: [Fox 32](https://www.fox32chicago.com/news/depaul-begins-demolishing-historic-lincoln-park-buildings-new-50m-basketball-facility), [Chicago YIMBY](https://chicagoyimby.com/2026/07/depaul-begins-demolitions-for-new-athletic-center.html), [the university](https://offices.depaul.edu/president/notes-from-rob/2024-2025/Pages/athletics-facility-updates-25.aspx), [Sun-Times on the museum](https://chicago.suntimes.com/art/2026/06/26/depaul-art-museum-collections-to-stay-on-campus-as-day-to-day-operations-cease), [Preservation Chicago, January](https://www.preservationchicago.org/spotlight-on-demolition-january-2026/) and [March 2026](https://www.preservationchicago.org/spotlight-on-demolition-march-2026/), listings for [2219 N Seminary](https://www.atproperties.com/9598053/2219-n-seminary-avenue-chicago-illinois-60614-nei) and [2236 N Kenmore](https://compass.com/listing/2236-north-kenmore-avenue-unit-2-chicago-il-60614/1269123179796685609).
Until about 08:15 UTC I used `flickr find` some fifty times, before the rule against it; not since. The county's house photos are the main source of these blocks. I loaded them until about 08:30 UTC, before the lead closed that source at 08:38; not since. One page of a listing site was read without looking at its robots.txt first. Nothing of all this is in the repository.

## Weak

- The county's photos are from 2008. Paint, doors and awnings may have changed since; the houses themselves were held against the permits.
- Backs and sides are those of the map.
- Fences by rule stand behind mine until `hands.mjs` and `build_fences.py` have run again.
- The blocks are plainer in the 2600s and 2700s (Mildred, Wilton, Kenmore, Dayton), on Montana, Wrightwood, Diversey and on Lincoln north of Altgeld: nothing done there.

## Checks

- On the merged state: `book` 4/4, the sweep over the whole map (`scan,flood,try,sum`). It leaves seven places without a way out in this part, none of them in a yard, on a porch or on the building site made tonight: courts and gaps between houses of the new outlines, the largest at (-78, -879) and (75, -882). They want the phases `ladders,keep --add`.
- Before the last merge: `fronts` 9/9, `visit` 12/12, `free` 12/12, `papers` 33/33, `houses` 3/4: its one failure names three spots at (349, -3863), site `edge:86`, not in this part.
- Nine views in these streets: triangles up by half a percent, draw calls up by 4 on average, 9 at most (looking south on Halsted at Wrightwood). Every group builds in 12 ms or less.

## For LOG.md

- Sheffield: whole blocks of Seminary, Kenmore, Belden, Fullerton, Halsted, Lill and Altgeld after photographs of 2008 to 2026, house by house. Guessed: the look of the building site at Sheffield and Belden; 2236 N Kenmore; the flats at 850, 855, 866 and 874 W Lill and 818 and 832 W Altgeld.
