# Critic 5: Bucktown, Wicker Park, Goose Island

Picture: `night-critic-5.jpg`, before and after from the same standpoints. "Before" is the common branch at ae0b113c.

## How it was looked at

1,410 views from the opposite sidewalk, every 26 to 32 m, both sides: Milwaukee (Paulina to Western), Damen, North, Division, Armitage, Webster, Clybourn, Southport and the side streets, on 59 sheets. I read 24 of the sheets, so two of five views were seen by eye. Not read: Shakespeare, McLean, Caton, Le Moyne, Elk Grove, Honore, Winchester, Wolcott, Leavitt south of the trail, and the second half of Damen, North, Division, Hoyne, Clybourn and Southport. 64 fronts with something made by hand on them and 36 of the 55 houses that became shops were looked at from 8 m; the other boards only in passing.

Three records of the city and the county were held against every shop front:
- the city's list of business licenses (December 2026),
- the county's class of every parcel (2025): home, shop with flats, shop,
- names and uses in OpenStreetMap.

## Found and mended

| What was wrong | How much | Now |
|---|---|---|
| Made-up names over nearly all shops of the main streets | 472 stretches of shop front | the name on the license at that number, on a board over the painted one (`hoods/today.ts`) |
| Houses with a licensed shop below, drawn as homes | 55, most of them on North Avenue between Ashland and Western | shop fronts |
| Old corner shops in Bucktown's side streets with made-up shops in them; the county lists them as homes and no license is left | 24 houses, Hoyne and Leavitt above all | the old front with a door, blinds or curtains, no name |
| Windows and hanging signs of another trade: books in a hair salon, BAR beside a bakery | 382 pages say what the shop sells | `sells`, a new field that `fences` added to the pages |
| Davenport's, 1383 N Milwaukee, had lost its name as closed | 1 | tavern and food licenses renewed on December 4, 2026: the name is back |
| Trade words and invented names in Clybourn's shopping centers | 26 signs | names of today where a license gives one |
| Large stores, banks and dealers with an invented name, or drawn as a row of shops | 21 names | Kohl's, Best Buy, Mariano's, Northwestern Medicine, car dealers, banks |
| Loud orange, red and yellow walls | 426 pages | the strongest colours taken back by about two thirds of what was too much; order from pale to bright kept |

Boards cost two triangles each. Six views without a browser against the old state: the same triangles to within 1,000, no more than one draw call more. In the browser, along Milwaukee at eye height, before and after (the common branch's own changes since are in it):

| Milwaukee at | 1300 | 1400 | 1450 | 1500 | 1560 | 1850 |
|---|---|---|---|---|---|---|
| draw calls before | 175 | 177 | 202 | 201 | 229 | 201 |
| after | 170 | 177 | 206 | 203 | 230 | 202 |

## Looked up

- The Violet Hour, 1520 N Damen: closed for good in June 2025 (WGN, Chicago Sun-Times). No sign for it.
- Saint Hedwig: in use, part of Saint Carlo Acutis Parish since 2021. CICS Bucktown: listed as open. Nothing to change on either.
- WhirlyBall: listed as open in November 2026.

## Weak

- **A valid license does not prove an open shop.** It runs two years: the Violet Hour's ran on for 17 months after it closed. 154 of the first 483 names were new or renewed since June 2026, the others are older. Eleven names whose license had run out were taken off again.
- Which of several shops in one building stands where follows from the house number and the point in the list, not from a photo. In long buildings the neighbors without a match keep their made-up names.
- Colours and letters of the boards are ours.
- The 55 new shop fronts are the rules' own; no photo was found.
- The colours were calmed by a rule, not house by house. A few houses that really are bright are now less so.
- On the hand-made fronts of 1932, 1935 to 1939 and 2001 W Division, 1520 N Milwaukee and 1539 N Damen a board has no place, so they carry no name (1935 does).
- Twelve corner shops on Noble, Greenview and Bosworth have the same fault as those on Hoyne. They are in another part; `HOMES` in `today.ts` takes their walls.
- Paint, awnings and doors since the photos of 2008: still unchecked, no newer pictures that are open to us. The empty-pane helper `inside` was not used: the panes of the rules already show goods, and these now fit the trade.
- Schools, parks and churches apart from the two above were not checked again.

## Names in the other parts

Picture: `night-critic-5-2.jpg`. `today.ts` is one file for all parts now. Beside the 472 rows above it has

- 292 rows for Lake View, Roscoe Village and North Center, from a list of 349 names by critic 1. 37 had no wall with a shop near their number, 9 no room beside another shop, 5 lie on houses drawn as homes, and I took off 6 (2847 N Halsted, 3103 N Ashland, 3105 N Ashland, 2205 W Belmont, 3640 N Halsted, 3301 N Southport) whose front leaves no place for a board. All were looked at once on small pictures; many stand behind trees there.
- 36 rows for Ukrainian Village and West Town, by critic 6, who looked at them. I looked at five.
- 193 rows for Lincoln Park and Sheffield, put into the file by critic 3.
- 114 rows for Clark, Broadway and Halsted, by critic 2. Four names on Clark between 2407 and 2417 were in both lists, critic 3's place counts; three beside them were fitted to the stretches of the wall. Nine are off, because their houses are drawn as homes and the board hung over the windows of a flat: 2545 N Clark Bridal Shoes; 2548 N Clark Oishii Asian & Ramen Hub; 2551 N Clark By Britton; 2552 N Clark Frances’ Deli & Brunchery; 2556 N Clark Angelas Burrito Style; 2558 N Clark Epic Snack Shack; 2815 N Broadway Cd One Price Cleaners; 3443 N Broadway Crab King; 3727 N Broadway Quads Gym. With `shop: true` on these houses the boards would have a place. Of the rest I looked at six.

All rows were fitted again after the houses of the survey and the pages of the other critics were in: every one lies on a wall that is there, and no board overlaps another. What stands in the window fits only where the page of the house has `sells`: Laschet's Inn on Irving Park, for one, still shows a hair salon.

Draw calls in the browser, before (b20da193, without the rows of critics 1 and 2) and after:

| | Belmont 1000 | Belmont 1400 | Belmont 1640 | Lincoln 3100 | Lincoln 3330 | Lincoln 3900 |
|---|---|---|---|---|---|---|
| before | 185 | 183 | 169 | 181 | 180 | 160 |
| after | 190 | 184 | 170 | 184 | 181 | 162 |

## Which names on hand-made fronts have no license any more

Every name written in the code outside `today.ts` was held against all licenses since 2014. Only names that ever had one can be judged that way, so this is not complete.

| Place | Name | License until | |
|---|---|---|---|
| 3329 N Lincoln | Dinkel's | February 2023 | the bakery is gone; the upright sign was put on the new house on purpose |
| 1333 W North | Art's Drive-In | November 2022 | not looked into further, for the critic of West Town |
| 538 W Diversey | Everbrook Academy | August 2026 | perhaps not renewed yet |
| 1564 N Milwaukee | Myopic Books | May 2024 | listed as open in 2026, so the name stays |

## Checks

Merged with the common branch at b20da193: `tsc` clean, `book` 5/5, `fronts` 9/9. `houses` 3/4: it names 14 walls beside the fence at the edge of the map and 23 of the new shop fronts and lots of Old Town, the Gold Coast and the Near North Side, which are not in `hung.ts` yet; no name board among them. While these ran, nine boards of critic 2 were taken off; `tsc` and the two scripts for overlaps and walls ran again after that. `free` 12/12 on the state at 2e5302de, `visit` 12/12 earlier. No browser suite was run.

The suite `houses` leaves the name boards out since the conductor changed it, so bays, awnings and hanging signs stay on the houses.

## For LOG.md

- The names over the shops of the main streets are, as far as one was found, those of the city's license list of December 2026. Boards, letters and colours are made up.
- Which old corner shops are homes today follows the county's parcel classes of 2025; their doors and blinds are made up.
