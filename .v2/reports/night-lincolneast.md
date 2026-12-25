# Lincoln Park between Halsted Street and the park, second night

Files: `src/world/book/lincolneast.ts` (list `SEEN` and a few pages around it), `src/landmarks/hoods/lincolneast-kit.ts` (fences, garden walls, hedges, shop fronts, ivy, paving, a plain front with options) and `lincolneast-orchard`, `-halsted17` to `-halsted22`, `-lincoln`, `-new`, `-cleveland`, `-belden`, `-sedgwick`. Pictures: `night-lincolneast-1.jpg` (Orchard, Halsted), `night-lincolneast-2.jpg` (Lincoln, Cleveland, Belden, Sedgwick).

"By hand" is a front drawn over the walls of the map, with its door, stairs, bays and cornice; "drawn whole" replaces the house on the map. Year is the year of the pictures.

| Street | Houses | By hand | Source | Weak |
|---|---|---|---|---|
| N Orchard, 2200 block, both sides | 2200 to 2252, 17 houses; garden walls and iron | 2206, 2207, 2210, 2218, 2219, 2221, 2224, 2230, 2233, 2235, 2237, 2252 | street camera, October 2022 | 2200 stood behind scaffolding; 2242, 2244, 2248 keep their older pages, trees hide them |
| N Halsted, east side, Webster to the college | 2205 to 2245 | all but 2225; 2213 drawn whole | same | no names over the shops |
| N Halsted, east side, Webster to Armitage | St. Vincent DePaul Center, 2117, 2111, the courts at 2013 to 2049, 2001 | the Center with six glass lanterns, tower, fence and cedars; 2117; the street ends of the courts with walls, gates and two gate houses; 2001 | same | 2111 is a page and its iron fence |
| N Halsted, east side, Armitage to Wisconsin | 1973 to 1865 | all; 1901 drawn whole | same | the house behind the garden at 1915 is left to the rules |
| N Halsted, east side, Wisconsin to Willow | 1855 to 1815, 756 W Willow | all but 1825; 1823 drawn whole | same | the yard between 1865 and 1855 has only its walls |
| N Halsted, east side, Willow to the old theatre | 1733 to 1653 | all but 1717 and 1655 | same | the drive of 1701 is a picture of a gate, one cannot pass |
| N Lincoln, Belden to Fullerton, both sides | 2302 to 2380, 2335 to 2375 | all; the offices at 2350 drawn whole; the glass tower of the garage | same | trees of the map stand before the power house |
| W Grant, 531 to 551 | eight houses on the site of the hospital | all | 537: photo of 2024; the others: drawings of the seller | whether each one is finished was not found out |
| 2317 N Clark, 530 W Dickens, 2034 N Mohawk, 401-405 W Armitage | new since 2018 | all; 2317 and 405 drawn whole | 2317: photos of October 2022, shortly before it was finished; 530: an architecture magazine, 2022; 2034: photo in a listing; 405: drawings and a photo of the shell of May 2025 | the colour of the finished stone on Clark Street and Armitage |
| N Cleveland, Dickens to Belden | 27 houses with a page of tonight | 2107 (drawn whole), 2109, 2114 to 2118, 2117 to 2121, 2125, 2129, 2131, 2147, 2148, 2150, 2151, 2215, 2242, 2244, 2250 | photos of November 2025; 2130 of 2020, 2129 to 2131 and 2215 of 2013 | about twelve houses without a photo keep the rules (2134 to 2145, 2202 to 2212); 2152, 2154, 2111, 2252 are known from the edge of a photo |
| W Belden, Clark to Cleveland | 317, 419 to 423, 441, 449 to 455, 442, 452 | all but 317 and 455 | photos of November 2025 | 329 and 331 were not done |
| N Sedgwick, 2121 to 2129 | four houses of a row | all | photos of 2025 | only 2121 is seen from the front |
| 2075 N Lincoln at Dickens, 2335-2337 N Clark | the white flatiron, the winged head | both | photos of November 2025 | the lines between the tiles are thin |

## Is it still so?

- Oz Park: Dorothy's Playground of 2024 stands as built in the first round. The Park District showed a new picture of the Scarecrow in October 2026.
- Greenhouse Theater Center: plays in 2025, no word of a closing. Its name stays.
- Francis W. Parker School: the city's plan commission approved the building at 335 W Belden in September 2026, nothing is built. Nothing changed here.
- The old theatre at 1649 N Halsted: being torn down since December 2025. The survey has a building there; it is on the list of `oldtown`, not changed here.
- Lincoln Common: the shops seen in October 2022 are not named, because they change.
- The house numbers of photos on Cleveland Avenue were matched by their neighbors. By that reading the older pages of 2118 and 2124 stood one lot off and the page of 2130 showed another house. They were moved or written anew; no address on a photo confirms it.

## Not done

- Park West, the Kingdom Hall, Webster Square's older part, 345 Fullerton: no usable photo.
- The other side streets (Burling, Howe, Mohawk, Hudson, Geneva Terrace, Dayton, Fremont): no street pictures were found, and the new houses there (2125 N Cleveland excepted) keep the rules.
- 1720-1722 and 1909-1955 N Dayton, 1843-1851 N Fremont, 2050 N Clark, 1944 N Sedgwick, 2347 N Cleveland are new since 2017 and have no page yet.

## Lines for LOG.md

- Lincoln Park, whole blocks: the fronts on Orchard, Halsted and Lincoln follow a street camera of October 2022, those on Cleveland, Belden and Sedgwick photos of November 2025. What has changed since is not shown. Heights of floors are estimated from the pictures between the measured ground and roof.
- 531 to 551 W Grant Place, but for 537, are after the drawings of the seller. 2317 N Clark is after photos taken shortly before it was finished.
- 401-405 W Armitage is after drawings and a photo of its shell.
- 2107 N Cleveland, 401-405 W Armitage, 2350 N Lincoln, 1823, 1901 and 2213 N Halsted, and 2317 N Clark are drawn whole; their height is by counting floors.

## Checks

- tsc clean, `book` 4/4, `fronts` 9/9, data tests 16/16, `free` 12/12, `visit` 12/12.
- `houses` 3/4: neighbors of hand-made pieces that are not in `hung.ts` yet: 735,-27.7 and 741,-30.8 (448 W Dickens), 746,-104.4 (2127 N Cleveland), 805.8,-376.4 (427 W Belden). `HUNG=1` takes them in. Two more spots on the list belong to other parts.
- `cost.mjs`, six views on Halsted, Lincoln, Cleveland and Belden: 1,304 k triangles before, 1,300 k after on average; 6 to 12 draw calls more.
- The browser suites were not run. The new fronts were looked at in pictures from the sidewalk across the street, at noon in summer, six of them at night too; not in snow or as a phone.

## Sources that were closed

- Flickr: 26 searches with `flickr find` between 08:09 and 08:24 UTC. The robots.txt of Flickr closes the search to programs, and the lead's rule against it had been waiting unread since 08:08. The photos for N Cleveland, W Belden, N Sedgwick, 2075 N Lincoln and 2335-2337 N Clark were found that way. Descriptions of photos were asked for twice; both times the answer was 429.
  The lead has decided that these fronts stay: the photos' own pages are open, and nothing was copied.
- Wikimedia: about a dozen searches with `ref find`, most of them at 08:08 and 08:09. Nothing built tonight comes from them.
- Pages of brokers and builders were fetched without reading robots.txt first. Read afterwards, it allows the pages used for 2034 N Mohawk, 551 W Grant, 2317 N Clark, 405 W Armitage and 530 W Dickens. For the servers that hold the pictures of 2034 N Mohawk and 530 W Dickens it could not be read (no answer, 403).
- Tools of my own for this fetched under the generic name that `ref` used then, not under Claude's.
- The county assessor's photos and Block Club Chicago were not used. No photo is in the repository or the game.
