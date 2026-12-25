# Street: what stands on every street here

Sheet: `after-street.jpg`, ten streets before and after.

## What is there now

- 533 pay boxes, one on each side of a block on shopping streets, near its middle: dark, with a gray face toward the walk, screen, buttons and a small solar panel, and a sign on its own post beside it.
- 10,396 signs on posts, with words one can read: permit parking and street cleaning in turns beside houses, about 46 m apart; snow route, tow zone and taxi zone on main streets, about 62 m apart. They look toward the cars that come along their curb.
- 494 litter baskets at the corners of shopping streets, 299 planters, 2,855 grates round trees that stand in the pavement there, 180 newspaper boxes in twos and threes (mostly beside the L), 241 boards before cafes, bakeries and florists. The boards are gone when snow lies.
- 454 speed humps, 7.5 cm high: 65 where the map has them, about 290 in alleys and 100 in pairs on quiet side streets by rule. They reach from curb to curb, or to the parked car. One stands on them, not in them.
- 5.6 km of low concrete curbs with white posts between bicycles and cars, along the lines of the bikeways that the map calls separate: Milwaukee, Elston, Clybourn, Augusta, Logan, Roscoe, Division. 749 green bars where these cross a street or a drive.

Bus stops, their signs and shelters were there already and stay as they are.

## By rule, not by survey

Only the bikeways, their crossings, 65 humps and the shops and cafes come from the map. Everything else follows a rule: which side, how far apart, what the sign says. Nobody should read a parking rule off these signs. What a pay box looks like: the photo in the Wikipedia article on Chicago Parking Meters. The wording and colors of the signs are from general knowledge, not from a photo; the manual of the city is on a closed site. That the curbs are concrete with posts rather than posts alone is also from general knowledge.

## Left out

- Round islands. The map has seven roundabouts in and around it and only one small one lies inside the line, at -3178, 1683. The lanes of the traffic lead straight through its middle, so an island there would stand in the way of the cars. It needs new lanes first.
- Curbs where the game parks cars in the bike lane, or where a lane of the traffic comes closer than 1.6 m. That is why Milwaukee has 70 % of its length, Clybourn 77 %, Elston half, and Augusta only a tenth.

## Nothing in the way

`pipeline/build_street.py` keeps everything off doors, drives, alleys, ramps, crossings, the L, hand-built places and the lines on which people walk in the game. `tests/tools/things.mjs` then goes over the finished game and finds what stands in something or before a door; the script looks for other spots until nothing is left.
