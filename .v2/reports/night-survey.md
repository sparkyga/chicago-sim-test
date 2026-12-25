# survey: the map brought up to date

Found besides OpenStreetMap (which has almost nothing newer: 331 more outlines, 7 with a year): a laser survey of Cook County of spring 2022 at one foot, outlines of buildings of 2022, photos from the air of every year up to spring 2025, lots with addresses, years of the assessor. All public. The survey of 2022 and that of 2017 agree to 4 cm in the median, so a changed roof is plain to see.

| | houses | garages |
|---|---|---|
| gone | 1,336 | 1,217 |
| new, measured in 2022 | 927 | 878 |
| new since, by lot, permit and photo | 430 | 260 |
| old, grown or measured again | 444 | 10 |
| old, but missing on the map before | 150 | 575 |
| empty lots: grass 134, bare 54, building sites 142, parking 9 | | |

469 of 715 chunks changed, the others are the same to the byte. 60,102 buildings (59,785 before).

How sure: every kind of decision was looked at on sheets of photos of 2022 beside 2025, about 900 places. Pages of the book that call a house new name the year this found, within one, wherever they name one. 118 pages went because their house is gone; pages from sales listings stay where they show the new house.

## Second batch

Findings of the builders, each held against permits, the photo of 2025 or news before it went in: 6 houses on Hoyne, Roscoe 2341 to 2349 and 2237, 2300 to 2316 N Sheffield, 1415 N Dayton, 645 W Division, 917 N Franklin, 949 W Belden, 1649 N Halsted, 1951 W Dickens, 1235 N Ashland, 920 N Wells (69 m), 1549 N Fremont, Elm and Hobbie, and 13 houses drawn by hand that were too low from afar. 39 chunks changed.

- Left as it was: 1400 N Clybourn. It stands in the photo of spring 2025 and there is no permit.
- Mistakes of the first hand-in, mended: a garage at [778, 537] was 15 m high, and three garages were missing at [-2613, -2387], [-2951, -4106] and [-2230, 506]. A parked trailer had become a house at [-1884, 1440].

## Third batch

The northwest builder read 37 places on the photo of 2025 where another house stands than on the map. The cause: a permit was looked up among the lots of today, and a number that no lot has any more was lost. Now it is also matched with the numbers the old houses carry on the map, and a permit to build goes with the one to tear down beside it. All 37 places are right after that, and about 150 more old houses are gone in all parts.

- **Nine houses that stand had been taken away** in the first two hand-ins, because the permit of a neighbour was pinned on a house with a new roof. They are back: 1132 W Wolfram and the house behind it, 1651 W Irving Park and the one behind it, 1337 N Western, 2318 W Lyndale, 2143 W Belmont, 3451 N Leavitt, 3829 N Wayne.
- Permits for a part of a house (33 for a coach house in the yard, one for the addition of a church) no longer count for the house.
- Every house taken away since the photo of spring 2025 has a permit for the whole house under its own number. Permits from November 2026 on do not count: the house may still stand (13 houses).
- 822 W Altgeld was left alone: the old yellow house is drawn by hand there, though it was torn down in 2022 or 2023 and another one stands.
- 23 more pages went with their houses, and the awning of the rug shop at 3029 N Lincoln.

## Fourth batch

- **31 houses stood too deep**, up to 3.6 m, with half the shop window under the ground: their lot was an open building pit when the ground was measured in April 2017. They and the ground around them are now at the height of 2022. Among them 1640 W Division, 57 and 63 to 65 E Oak, and the big new blocks at [-1367, -109], [-1794, -1056], [56, -3576], [44, -576] and [1519, 2473]. Tops stay where they were measured, so the houses are lower by that much.
- Three of the six that were named stand right: the Salvation Army at [-1473, -311] (yard at 5.1 m, the 8.7 m is the ramp of the street beside it), Costco at [-2276, -1029] (4.5 m all around in both surveys) and 1230 W Augusta (3.9 m, the 7.7 m is the bank of the expressway).
- About 260 other houses, most of them old ones in West Town, stand 0.8 to 1.5 m below the ground of 2022 and were left: the survey of 2022 draws one plane over their narrow yards, that of 2017 shows the low yards.
- 1930 N Orchard was still the old house of 1881. It is a new one of four storeys, built after 2017 (assessor: 2020). A pair of numbers in the station code, the size of a sign, had been taken for a place there.
- 2435 N Clybourn is as wide as in the photo of 2025: it stands on two lots.
- The old shop at 2600 N Clark is gone from the distant view too (permit of January 2026; the pit there is drawn by hand).
- 2238 and 2240 N Clybourn are one building site. The permit to tear down speaks of "a 1 and 2 story masonry building", which is both outlines, and the new house has its permit under 2240.
- **The works at 934 N North Branch, [-20, 2230], still stands.** The laser of 2022 has its flat roof 6.4 m over the ground, and the photo of 2025 shows the very same roof with the same seams and stains, and its shadow. The game takes it away and draws a bare concrete floor there (`pointslab` in `gooseisland.ts`): the roof was taken for a floor. The house is still in the map data, so the clearing, the group and `lowerFar` there only have to go.
- Not done: closed footways and squares are filled as paving where only the path is meant (`build_layers.py`), as on the lawn of Seward Park, behind the Rowe School and on Lincoln Park West. The distant view shows it still.

## Weak

- Built after spring 2022: outline by rule on the lot, height from the floors of the permit. In the photo of 2025 they lie right in the samples, courtyards and set-back tops are missing.
- 20 large ones are outlined by eye or from OpenStreetMap (`pipeline/drawn.json`).
- About 80 houses with a permit to tear down stand on, for want of proof (`paper` in `.v2/new`). Most of those of 2025 and 2026 will be gone in reality.
- About 150 places where something made by hand stands and the survey says otherwise were left alone: "Left alone" in `.v2/new/<part>.md`. Among them 3647 and 3649 N Southport (the shop fronts SUSHI and TOYS belong to houses that are gone, four floors stand there now), the old fronts at 3226 N Clark and 2030 N Clark with new flats behind them, and the four floors that Illinois Masonic put on its building of 2015.
- About 200 small courts between houses are new. The sweep of the whole map put up 97 more ladders and 3 doors; 2 places are still closed. It ran before the second round's houses came in, so it has to run again at the end.

## Lines for LOG.md

- Houses: outlines of 2015 and heights of 2017 are brought up to 2022 by survey and to the end of 2026 by permits and photos. Houses built since spring 2022 have the outline that new houses here usually have on their lot, and the height that goes with their floors. The year is a guess where neither permit nor assessor names one.
- A house with nothing but a permit to tear it down still stands.
- Empty lots: grass or gravel as in the photo of spring 2025; where a new house was allowed in December 2025 or later there is a building site.
