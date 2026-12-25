# civic: churches, schools, fire houses

## The list was wrong, the game mostly right

`.v2/new/civic.txt` read the outlines of the chunks in steps of 2 cm instead of 1 cm. So every one of the 123 places lies twice as far from the middle of its chunk as in reality, and address, name and size are those of whatever stands there. With the factor taken out all 123 fall on a building of that style, as listed none does. The file now holds the right list.
Inside the border 275 buildings have the style of a church or of a public building. 167 have a page, most of the other 108 are built by hand in `exteriors` or `hoods`. What was left:

| Place | Before | Now | Rests on |
| --- | --- | --- | --- |
| Engine Company 57, 1244 N Western | gray block with sashes | drawn whole: brown brick, concrete band, two red doors, yard, flags, planters, picnic table | photo of 2022 (Flickr), county's picture from the air 2025, city's list of buildings: two doors, 1973 |
| Ogden School, 24 W Walton | rows of windows by rule | drawn whole: corner block on piers, slanted bay of glass, forecourt with steps and play lot, court on the green roof | one photo on Flickr, one on Wikimedia, air 2025, sign permits of 2011 |
| Fire house, 1732 W Byron | brick house | narrow fire house with a stone cornice | air 2017 and 2025 for outline, cornice, chimneys; **the front is a guess** after others of 1900 to 1910 |
| Cornelia Avenue Baptist, 3450 N Paulina | low box | broad gable, round corner tower with a cone, small gable over the door, hall behind | air 2017 and 2025 for all roofs; **brick and windows are a guess** |
| Galilee Baptist, 2958 N Damen | gable over the whole width | gable, five-sided end, green lantern, low rooms at the corner | the same |
| Seminary Avenue church, 1110 W Lill | gable by rule | steep roof, low tower, buttresses, Tudor doors | the same, and one line of a library catalogue: Tudor, there by 1923 |
| 1754 N Clark, once Hermon Baptist | gable by rule | coping, pointed windows, garden | air for roof and coping; **windows are a guess**. No name on it, see below |
| North Side Baptist, 836 W Aldine | sashes in a long wall | one low floor, glass doors, name, cross | air for the outline; **the front is a guess** |
| 1621 N Western | chapel with a gable | plain house of two floors with a cross | air: a flat roof. A church by the county's records |

Not what the map says, now by a page: 2040 N Elston (shop building of 1874), 2180 N Elston (nursery, one floor), 811 W Wellington (dental center, 1957, one floor), 710 W Belmont (house of the parish), 2222 W Division (doctors, 1996).

## Decided, or not known

- 1754 N Clark: news of 2017 and 2018 says a dance company bought it. Its own contact page (one page read, with the conductor's yes; no photo of the front on it) gives another address now, its licence for Clark Street ended in 2022, and there is no permit for a renovation. Who is in it today I could not find out, so nothing is written on it.
- The street camera has no picture of any of the nine.
- Engine 57 has two doors to the north as well: the map has a drive there, how many doors is a guess.

## Suites and cost

`book` 5/5, `parts` 43/43, `fronts` 9/9, `near` 8/8 on the merge of 16:10. Before the merge `free` 12/12, `houses` 4/4.
`papers`: 32/33 once, while three other heavy things ran on the machine (something in the road at 1041, 694, far from all of this); alone 33/33 on my branch and 33/33 on the common branch.
Five views before and after: at most 0.2 % more triangles, one to three draw calls.
`houses.bin` is not made again, for the binary would collide with others: run `build_houses.py` once after merging.
