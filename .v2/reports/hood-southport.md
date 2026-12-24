# Southport Corridor and Roscoe Village

Files: `src/world/book/southport.ts` (pages), `src/landmarks/hoods/southport-*.ts` (made by hand). Pictures: `hood-southport-1.jpg`, `hood-southport-2.jpg`.
Scores are my own, 0 to 10 for "would somebody from there recognise it", from pictures beside the photographs.

| Building | Source | What was done | Before | After |
| --- | --- | --- | --- | --- |
| Blaine School | photos of 1908, 2013, 2014, 2016, 2019, a news drawing of 1965 | drawn whole: red brick on rough stone, green cornice, three turrets, doorway on Southport, low wing of 1964 (the map gave it 18 m), garden, playground, sign | 2 | 8 |
| Audubon School | photos of 1995, 2013, 2026, a postcard | page; main door on Hoyne, two white porches, chimney, painted annexe, fence with letters, sign, playground | 5 | 8 |
| Sheil Park | 3 photos of the Park District, 9 of the playground | west front with slits, awnings and corner door; playground with red arches | 2 | 8 |
| Fellger Park | 4 photos | climbing frame, train, swings, spray post, fence with five gates, sign | 1 | 8 |
| Juniper Park | 1 photo, a description | turning net, stone seats, water table, climbing wall, fence, sign | 1 | 7 |
| Church at 1901 W Cornelia | 2 photos | drawn whole: tower with glass crosses, slate roof, porch | 2 | 8 |
| Southport Lanes and the low house beside it | 7 photos | drawn whole: tower, gable, oriel, globe, black shop front | 2 | 8 |
| Beat Kitchen | 3 photos | drawn whole: tower, bays, side door, sign | 2 | 8 |
| Pub at 2159 W Addison | 2 photos | drawn whole: cut corner, round arches, signs | 2 | 7 |
| Factory at 1800 W Roscoe | 2 photos | piers and windows on the street sides, entrance hall, water tank | 3 | 8 |
| Railroad bridge on Roscoe | 1 photo | red plates with the greeting | 1 | 8 |
| Poster column on Roscoe | 1 photo | made by hand | 0 | 7 |
| Southport Avenue 3258 to 3657, about 45 houses | a photo walk of October 2026, others of 2014 and 2019 | pages for the walls, 40 shop fronts, two corner towers at Roscoe, 3401 drawn whole | 3 | 7 |
| 3708 to 3756 N Southport, 12 houses | 4 photos | pages; four gables with balconies, a tavern under an iron balcony | 3 | 7 |
| Grocery at 3630 N Southport | 1 photo, a drawing | long blank wall turned into a front with a bowed middle | 1 | 7 |
| Cafe Tola, 3612 N Southport | 2 photos | made by hand | 1 | 6 |
| Roscoe Street: 1845, 2055, 2132, 2142, 2211 to 2217 | 1 photo each | pages, two hanging signs | 4 | 6 |
| Roscoe Street: nine more shops | addresses in the news | only that there is a shop | 4 | 5 |
| Liberty Lounge, 3341 N Western | a description, no photo | page, front by hand | 3 | 5 |
| Catherwood Apartments | 1 photo that may show a sister building | page | 4 | 5 |

## Not done
No photo and no description found, so the rules still draw them: Christian Fellowship Free Church, Seventh Day Adventist Church, Newport Children's Academy, Lakeview Post Office, the shops of Western Avenue, most houses of Roscoe Street. Wikimedia gave the first photos and then answered 429; it was not asked again after the third time.

## What to know
- **The man from the walk light.** He goes along the east fronts of Southport from Addison to the Music Box, 9 cm before the walls. The new fronts there (3601, 3647, 3651, 3655) are flat (`thin` in `southport-shops.ts`), and 3637 with the bar door is as it was. A flower mural that belongs on that wall was left out for him. `walk` passes, and so did `walklight` before the last merge.
- **Budget.** Blaine costs about 10,800 triangles close by, the factory 7,500; the target is 6,000. All others are below.
- **Signs** say what is sold, in plain letters. Names are used only for taverns, schools and parks.
- **Suites**, with the common branch of 19:05 merged: `book` and `walk` pass (`walklight` and `visit` passed before that merge). `fronts` fails for `terracotta` only: `ext:terracotta` is registered twice (exteriors.ts and hoods/lincolnnorth.ts), and a landing near it never ends. `ext:andersen` is registered twice too. My own clash (`gables`, with oldtown.ts) is repaired. `houses` names a list of buildings of other parts, and `walk-street` at 3637 N Southport (-1134.6, -3134.9), the bar door of the walk light. That door is older than this work, but only now does the suite get to see it. A page with `made` would silence it and take away the dentist's front that he walks around, so it was left.
- No place to get stuck in 24 blocks of 160 m around what was built.

## Lines for LOG.md
- Audubon: the mural on the annexe is a picture of our own in the spirit of the real one, and so is the painted wall at Southport and Roscoe. The annexe stands 4 m in front of the mapped wall, because the map has no low part there. Which porch belongs to which wall was read from two photos taken from one corner.
- Blaine: the heights of the turrets, the two chimneys and the north side are guessed. The names over the doors of both schools are not in the photos.
- The church at Cornelia and Wolcott: height of the tower (15.6 m) and the back are guessed.
- Southport Lanes closed in 2020 and looks different on the ground floor today. It is shown as it was for decades.
- The factory at 1800 W Roscoe has five floors in photos; the map's block in the court is higher than the real entrance hall.
- On Southport Avenue some shops were matched to their houses by the order in which they were photographed: 3426, 3428, 3432, 3434, 3440, 3446, 3450, 3518. Number 3401 to 3409 is newer than the map; its height is counted from its floors.
