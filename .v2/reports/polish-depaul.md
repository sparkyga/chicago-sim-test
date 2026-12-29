# DePaul and Lincoln Park west, polish round (hand-in of 06:30 UTC)

Branch `claude/v2-polish-depaul`. 1,151 street views were looked at by four helpers, 260 plain buildings one by one.

## Done

- **231 large plain buildings have a page** (118 `book/depaul.ts`, 113 `book/lincolnwest.ts`, under "The large and the plain ones along the streets"). Year, use and number of flats are the county's open records, permits and licences the city's. No photo was seen: colour, windows and roof edge are those of such a building of its year (`loft`, `walkup`, `court`, `old`, `later`, `today` ... at the top of each file). Two in five looked like the wrong century before.
- **105 shops have their name** from the licences of December 2026 (`today.ts`, `boards.ts` made again); 47 more small pages say what the shop sells.
- **Drawn whole**, `lincolnwest-stores.ts`: 939 W North (shops, garage, offices), 1000 W North (North and Sheffield Commons), 908 and 900 W North, 1623 and 1714 N Sheffield, 1720 N Marcey; signs on 1930 N Clybourn. `depaul-stores.ts`: 2455 N Sheffield, the power station at 1141 W Diversey. Outline, height and roof are the survey's and were held against the aerial photo of 2025, the walls are from memory or guessed.
- The end walls of the McCormick row houses had no windows; they have now.

- **After the pause**: `roof` read from the aerial photo of 2025 for some 1,200 pages (`roofs.py`; three in four roofs are white or pale), a `type` for all pages of `today` and `fifties`, 24 more houses whose year the map lacks or has wrong by more than 30 years. 1828 N Maud, 1925 N Maud and the row on N Poe had torn walls (roof slopes the survey guessed); they are whole now. Picture: `polish-depaul.jpg`, twelve places before and after.

## Checks

tsc clean, `book` 8/8, `fronts` 9/9, `visit` 12/12, `papers` 33/33, `free` 12/12. **`houses` 3/4**: `hung.ts` does not know three new sites yet, [-568.2, 469.2] `lw:lockup`, [-321.9, 991.2] `lw:north1000`, [-232.7, 987.3] `lw:container`; it is made once for everybody at the end (`HUNG=1`), so it was left alone. The last four pages (Maud, Poe, 1111 W Diversey) were changed after `fronts`, `visit`, `papers`, `free` and `houses` ran; `book` ran after them.
Cost in five views before the pause, new against the common branch: triangles the same (1,283 k against 1,284 k), draw calls 0 to 8 more, the most on North Avenue at Sheffield (156 against 148). Not measured again since.
All 260 fronts were looked at again by a helper after the change; what it called floating (balconies at 2757 N Lincoln, a canopy at 2440 N Racine) belongs to houses beside the camera, checked in a second picture.

## Open: seen by the helpers, not checked or not mended

| x,z | what | bad |
|---|---|---|
| -543,672 and -561,643 | the sign of one warehouse painted over and over (Kingsbury) | 3 |
| -693,-604 and -694,-638 | the sign "Crooked Oak Lumber" four times in a row (Racine) | 3 |
| -40,1021 to -13,1020 and -99,1094 | blank pale boxes south of North Avenue | 3 |
| -334,539; 5,951 | long blank grey walls to the street | 2 |
| -560,-1228; -471,-1248 | long side walls without windows on Lincoln | 2 |
| -254,832 to -81,902 | dim strip of shops with nothing in them | 1 |
| -165,-875; 55,-638 | "FOR RENT" along a whole front | 2 |
| -196,1024 | a tree through a sign (the sign is new now, look again) | 2 |
| -512,603 | a wire fence across the road and the corner (rule: fences) | 2 |
| -379,408; -683,-203 | a black rail in the air or in the road (rule: fences or joints) | 2 |
| -383,-242 | a black box over a garage (rule: backs) | 2 |
| -385,-343 | an evergreen in a house wall (rule: trees) | 1 |
| -201,-1087; -206,-1255 | the same house four or five times in a row (Wilton) | 1 |
| -88,3 to -76,-77; -175,-41 | long runs of one house; the Bissell row of 1883 is a real row | 1 |

Looked at and right as they are: Centennial Hall is papered over because it is being rebuilt, 990 W Fullerton has pale panes in its photos. Many "walls in front of the camera" were the camera standing under an awning or in a gangway.

## Next, in this order

1. The open table above (none of it was mended after the pause), then the sidewalks (`WALKS=1`), not done yet.
2. Licence but no name: 2554 and 2652 N Halsted, 1118 W Fullerton, 1128 W Armitage; second names at 849 and 908 W Armitage and 2642 N Lincoln.
3. Large and plain, pages only: 1111 and 801 W Diversey, 1845 N Clybourn, 1764 N Kingsbury, 865 W North.
4. About 150 smaller houses are left on the list of `plain.py`. The rules read year, walls and flats of these from the same records, a page would say nothing new.

The street camera has pictures here only on Halsted and on Webster and Lincoln beside it; everything else rests on records and the aerial photos.

## Lines for LOG.md

- Lincoln Park west and DePaul: the 255 pages that name a year and a number of flats rest on open records, their colours and windows are guessed. The stores on North Avenue between Kingsbury and Clybourn are drawn from their outlines, the aerial photo and the list of licences.
- 1840 N Marcey still stands: two towers were approved in July 2025, no permit to begin was found.
