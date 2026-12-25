# Cars

Sheet `after-cars.jpg`: ten streets of `.v2/streets10.txt` on a winter noon, left before and right after; then every body in traffic, from the front and from behind (the ten streets and the snow were taken before the faces were calmed); then four streets in snow.

## What is new
- Twelve bodies instead of six. Today: sedan, crossover, small crossover, pickup with four doors, minivan, delivery van with a high roof, electric crossover with a sloping back, sport utility with three rows, small electric car, a square one with a spare wheel. From the nineties: the old sedan and the old sport utility.
- Today's bodies have a high belt that rises to the back, a blunt nose, bigger wheels with dark rims and light spokes, lamps as slits, black pillars, black plastic round the wheels of crossovers, roof rails, a lip over the rear window. Four faces: a slit with an opening low down (sedan, small crossover, minivan), a small grille (crossover, three rows), two slots (pickup, van, square one), smooth (the electric ones).
- At the curb, by rule: 50 % crossovers and sport utilities, 17 % sedans, 6 % pickups, 2 % minivans, 4 % small electric cars, 3 % vans, 17 % old. About the same in traffic, plus taxis.
- 78 % of the new paints are white, black, gray or silver; old cars have colors of their own. Over all cars 73 %.
- Winter: snow lies as a cap on the roofs of cars that have not been driven, and in patches on their windows; others are swept but for the roof. Windows of cars and buses on the road are clear. Salt on the sides, a different amount on each car. On moving cars the snow no longer slides over the paint.
- Halos of the lamps at night sit at the height of the lamps of each body. Wheels roll by their own radius.
- The backs of moving cars no longer have stripes of shadow: what throws the shadow is a hand smaller than the car.

## Decided
- The map keeps a place of one of six sizes for every parked car. These places stay, no car was moved; a body only stands where it fits. So no pole, door or route is touched, and no map data had to be built again.
- There are no police cars or garbage trucks in the game, so none were changed. Buses keep their look; they only get salt. Taxis are today's sedan.
- Proportions are drawn from general knowledge of such cars, not from a page. Two pictures of the KartaView camera near Clark and Addison and near Diversey (2022) to compare. No brand, no logo.

## Numbers
- Triangles for a car: 610 close by, 110 in the street, 34 far away (before 616, 110, 34). Ten streets: 1262 k triangles on average as before, the same draw calls.
- The picture with all bodies in the memory of the graphics card grows from 1.6 to 3.2 MB.
- Suites: traffic 15/15 (five new checks: fits its place, shares, no two alike in their measures, triangles, size), street, street-player, crossing, ramps, riding, plates, data 17/17; in the browser street, shaders, gpu, phone.
- hawk 52/53, see below.

## Weak
- hawk: "the first is ready after 4.1 s at worst" (limit 3.2). The first ball is drawn by lot until one fits. In 700 rounds on Sheffield Avenue it takes longer than 3.2 s in 3, with these cars and without them. The new shapes move the dice of the suite onto such a round. The game only waits a moment longer. The file belongs to "sports", who has two lines about it.
- Whoever stands on the back of a sloping roof floats up to 7 cm above it. In the bed of a pickup one stands at the height of the rails, as before.
- The cap of snow is flat from 46 m on.
