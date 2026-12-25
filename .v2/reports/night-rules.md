# Building rules, second night

Branch `claude/v2-night-fences`. Pictures, before beside after: `night-rules.jpg`, and `night-rules-twenty.jpg` with twenty houses from ten parts of the map (1 to 10 stairs, 11 to 20 bays; some do not change or stand behind a tree) and, last, the corner at -2282, 66 without its turret.

- **Stairs.** A page that names a `base` gets it as far as the steps end before the sidewalk, counted from the short landing: 0.75 m on a yard of 1.5 m, 1.35 m on 2.5 m. In eight circles of 420 m, 196 of 2,681 pages have a higher door than before. Houses by rule are as they were.
- **Bay under a pitched roof.** 211 pages asked for one and got none (154 in southport). It ends 55 cm under the eave with a board and a small lid, and begins on the second floor over a sidewalk. A `turret` becomes a slanted bay there. Houses with one floor get none, and neither do walls on which more floors stand. By rule there is none either: of about eight gabled houses in the photos of the fences job not one has a bay.
- **Turret over a cut corner.** None where a page says `bay: 'none'`, always where it says `turret`, by lot as before where it says nothing or another bay. In eleven circles of 420 m seven turrets went and two came. The three corners named by bucktown had none any more, before the change either.
- **`flat: true`** works alone. Without `floors` the roof ends at most 1.2 m over the eave of the pitched one, with `floors` halfway up. 38 pages have a pitched part; half of them were flattened already.
- **`head: 'none'`** on brick and stone is a plain row of bricks, unless the records of the city give a year from 1946 to 1979. The front with glass blocks and coolers is `head: 'fifties'` now. Nine pages that mean such a house, but whose year is not on record, were changed to that word: five on N Pine Grove (broadway), 1104 N Oakley and 2343 W Haddon (ukrainian), 1535 N Wicker Park and 2015 W Willow (wickerpark).
- **Empty lots** are pale gravel with twice the weeds. The colour is that of bare earth everywhere on the map: lots, building sites, banks of ponds.

Cost on the ten streets, common branch and this one: 1,255 k and 1,256 k triangles, phone 781 k and 782 k, draw calls the same in all twenty.

Suites after the last merge: `stoops` 5/5, `book` 4/4, `visit` 12/12, `free` 12/12, `fronts` 9/9. `houses` 3/4: the list of buildings with something made by hand lacks `edge:86` at 349, -3863. The common branch fails the same check at the same place without these changes; the list has to be made again (`HUNG=1`).

## Weak

- 1322 and 1356 N Greenview and 1344 N Bosworth look as before: their pages are not on the common branch yet, only with westtown.
- A two-flat whose page gives no `floors` may show three rows of windows under a flat roof (1064 N Hermitage). `floors: 2` in the page mends it.

## Third hand-in: windows, brick, signs

Pictures, before beside after: `night-rules-windows.jpg`.

- **No window beside the door.** On a narrow front the window stood in the middle of the wall and was left out where it came too close to the door. Now it moves into the wider half beside the door and is as wide as fits: three parts, a pair, or a single one. Only where the ground floor would have no window at all. Up to 719 pages with `pair`, `wide` or `triple`, no bay and a front under 6.35 m, and houses by rule.
- **Second brick on long fronts of kind `modern`.** The rule changes the brick every few windows. A page that gives a `wall` keeps one colour from end to end, whatever its `head`.
- **Signs with `cut` and `lit`.** Lit letters were painted only onto what was there already, so on cleared ground there was nothing. They are painted now, and glow at night (20 boards).

Suites: `stoops` 5/5, `book` 4/4, `fronts` 9/9, `visit` 12/12, `free` 12/12, browser `exteriors` 23/23, `neighbors` 37/37, `places` 5/5, `shaders` 3/3. `houses` 3/4, as above: the list has no entry for the wall at 349, -3863 (`edge:86`). Ten streets: 1,256 k triangles before and after, phone 783 k and 783 k, draw calls the same in all twenty.
