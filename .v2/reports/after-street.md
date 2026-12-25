# Street: what stands on every street here

Sheet: `after-street.jpg`. Ten streets before and after, five in winter and five in summer, and a last row at dusk and in snow.

## What is there now

- 533 pay boxes, one on each side of a block on shopping streets, near its middle: dark, with a gray face toward the walk, screen, buttons and a small solar panel, and a sign on its own post beside it.
- 8,336 signs on posts, with words one can read: permit parking and street cleaning in turns beside houses, about 58 m apart; snow route, tow zone and taxi zone on main streets, about 76 m apart. They look toward the cars that come along their curb. A phone draws plate, colors and post, but no letters.
- 494 litter baskets at the corners of shopping streets, 299 planters, 184 newspaper boxes in twos and threes (mostly beside the L), 241 boards before cafes, bakeries and florists. The boards are gone when snow lies.
- 454 speed humps, 7.5 cm high: 65 where the map has them, 281 in alleys and 108 on quiet side streets by rule. They reach from curb to curb, or to the parked car. One stands on them, not in them.
- 5.5 km of low concrete curbs with white posts between bicycles and cars, along the lines of the bikeways that the map calls separate: Milwaukee, Elston, Clybourn, Augusta, Logan, Roscoe, Division. 749 green bars where these cross a street or a drive.

Bus stops, their signs and shelters were there already and stay as they are. So were the pits of the street trees, with soil and a low fence: there are no grates over them.

## By rule, not by survey

Only the bikeways, their crossings, 65 humps and the shops and cafes come from the map. Everything else follows a rule: which side, how far apart, what the sign says. Nobody should read a parking rule off these signs. What a pay box looks like: the photo in the Wikipedia article on Chicago Parking Meters. The wording and colors of the signs are from general knowledge, not from a photo; the manual of the city is on a closed site. That the bikeways have curbs of concrete with posts rather than posts alone is also from general knowledge.

## Left out

- Round islands. Only one small roundabout of the map lies inside the line, at -3178, 1683. The lanes of the traffic lead straight through its middle, so an island would stand in the way of the cars.
- Curbs where the game parks cars in the bike lane, where a lane of the traffic comes closer than 1.6 m, or a line of the bicycles closer than 0.8 m. That is why Milwaukee has 70 % of its length, Clybourn 77 %, Elston half, and Augusta only a tenth.

## Nothing in the way

`pipeline/build_street.py` keeps everything off doors, drives, alleys, ramps, crossings, the L, hand-built places and the lines on which people walk in the game. `tests/tools/things.mjs` then goes over the finished game and finds what stands in something or before a door; the script looks for other spots until nothing is left. 261 spots are ruled out that way (`pipeline/street.json`). Two minutes; with `--new` only what no run has found good. It has to run again when somebody builds beside a street.

## Cost

Ten streets of `streets10.txt` against the common branch of 18:03 (36037043): +1.2 % triangles on average, the most +2.0 % (Clark near Diversey), one draw call more on one street and two fewer on another. On a phone (`--near 320`, four of the streets) 707 instead of 706 thousand, +0.2 %, no draw call more.

`street.bin` is 58 KB. Everything is drawn into the block's own mesh, no draw call of its own.

## Weak

- The curbs beside the bikeways are only solid as something one steps on. A car drives over them.
- Bicycles in the game keep to their own lines, which are not everywhere those of the map behind these curbs. None of their lines crosses or touches a curb (measured); on which side of it they run was not looked at.
- The planters are the same all year: small evergreens.
- Looked at in a browser that draws in software, not on a phone.

## Tests

On the state merged with 36037043: tsc, things 7/7 (new), curbs 4/4, street 10/10, races 54/54, visit 12/12, riding 18/18, alleys 12/12. On the state merged with c1912f9e before that: free 12/12, lanes 10/10, street-player 6/6, shaders 3/3. `street` with three seeds gave the same on this branch and on the common one without it. After the last merge only what the hand-in names was run again. The line of `alleys.sim.mjs` about the index knows now that a phone draws no letters. There is no suite called walkers.
