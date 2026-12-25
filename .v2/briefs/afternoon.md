# The afternoon: what one sees everywhere

The morning round is online. The work goes on until the usage limit is reached, then there is one more release. Open street pictures are nearly used up, so this round draws few single houses. It betters what stands in every street, puts wrong kinds of buildings right, and goes once more through what was built first.

Read `.v2/README.md` first, then the top of this file and your job, nothing else in `.v2/briefs` but what your job names.

## Clock and usage

No fixed end. Hand in to the conductor when a piece is done and green, at the latest after 60 minutes, then every 45 minutes. The conductor reads the usage meter. **At 0.275 it tells you to hand in for the last time: ten minutes, nothing new.** What is not green then stays out. When your list is done or gets thin, stop; do not look for work.

## Sources: only these

A builder kept using closed sites this morning, and all it had made stayed out. So there is a list now, not a rule of thumb:
- the street camera of KartaView (`street`), one picture at a time;
- single pages of Wikimedia Commons and Wikipedia (articles, categories, files), single photo pages of Flickr;
- the open data portals of the city and the county (permits, licences, records), the county's pictures from the air (`air`);
- pages of the National Park Service, the National Archives and the Library of Congress: the files of the National Register describe whole districts house by house;
- the own website of the church, school, library or park you are drawing, when its robots.txt and terms do not shut out programs;
- what `WebSearch` itself shows.

**Everything else is closed**, above all every site that sells, rents or lists property, real estate news, Block Club, WBEZ, the assessor's website. No answer, 401, 403, 429 means closed. Do you want another site? Ask the conductor with its robots.txt and the line of its terms, and go on with something else until there is an answer. Write into your report which pages a building rests on (as text, no list of links). Photos never go into the repository.

## For everybody

- What is there and good stays: a page and a thing made by hand win over every rule. A rule job shows ten streets before and after on one sheet, two of them with pages.
- It has to look right **today**: it is the end of December. Look at your work in winter at noon, at dusk and in snow as well as in summer.
- Budgets for a rule job: at most 3 % more triangles and two draw calls more on the ten streets of `.v2/streets10.txt` (`tests/tools/cost.mjs`), nothing more on a phone.
- Nobody gets locked in, nothing new stands in a door, on a walk or in a route.
- One owner a file. Files you share with others are named; send the owner two lines instead of editing.
- Commit and report plainly, no word about what came first or why. Before the first push: `git rev-list --count origin/main..HEAD` has to be small.
- Hand in: merge the common branch, tsc, the suites named, push, one message with the commit, numbers, what is weak. Report `.v2/reports/after-<job>.md`, one sheet under 400 KB.

## Jobs

### civic
The game dresses buildings as churches, schools or other public buildings after an old list of the city, and that list is often wrong: a house of a parish or a flat of a hospital gets a gable and pointed windows. `.v2/new/civic.txt` has 123 places of that kind without a page and without anything from `hoods`. Go through all of them:
1. Already built by hand elsewhere (`src/landmarks/exteriors`, sites of the game): strike it off.
2. An ordinary house, shop, garage or shed: it gets the kind it really has, in the data or by a page (records, permits, address, picture from the air). Look at the whole map for the same fault: small ones, those with an address of flats, those beside a school.
3. A real church, school, fire house, police station, library, field house without a look of its own: build it, by hand what people recognize (portal, tower, name, flag, red doors with the number, playground, fence).
Then the rule itself: what a church or school without a picture looks like by decade.
Files: `hoods/civic*.ts`, `book/civic.ts`; for the kinds of buildings `pipeline/today.json` or whatever `faults` used this morning.

### today-north, today-south
The owner said at the start of the night that some of what was built is old, is not there any more or looks different now. The critics went through the streets of last night. Nobody has gone again through what was made by hand in the first rounds: `src/landmarks/exteriors`, `src/landmarks/hoods` before December 25, the named places on the map (`names.json`, discoveries, quests). Border: Fullerton Avenue. Named in the reports as not looked at again: schools, parks and churches of Bucktown and Wicker Park, the shops on Elston, Three Crosses, Engine Company 22, LaSalle and Newberry schools, Carling and Marshall hotels, the leather works at 1515 W Webster, Southport Lofts, the Theatre School, St. Vincent, St. George, the halls on the campus, shops on Lincoln Avenue.
For every one: does it still stand, still bear this name, still look like this in 2026? One table: place, what was found, source and year, done. Mend what is out of date: name, sign, colour, storey, addition, scaffold, empty shop. What cannot be found out stays and says so. A quest keeps working when its place changes its name.
Files: those the thing lies in; the two of you share none, the border decides.

### alleys
Nearly every block here has an alley with a row of wooden poles, and the game has none. Poles every 30 to 40 m along one side, at the edge, never before a garage door: crossarms, insulators, two to four wires that sag, a gray transformer on every third or fourth, a street light on an arm at the ends of the block, a wire to each house. Wires cost next to nothing: one mesh a block. Then what belongs to an alley: city carts (blue and black, in twos and threes beside garages), a lamp over a garage door, hoops, downspouts, patches in the concrete, a drain in the middle, "no parking" on garage doors, a chair, a ladder, puddles. In winter tracks in the snow. No poles along main streets, in parks, near the L or where the map has none in new blocks around Clybourn.
The jetpack, balls, birds and the helicopter know the poles; wires are only seen. Birds may sit on the wires.
Files of your own (`src/world/build/alleys.ts`), a hook in the worker, `props.ts` in agreement with "cars".

### shops
Main streets by rule: 850 houses with shops still have no page. Look at the pages and the pictures of the street camera first: how many shop fronts are recessed at the door, have transoms, a tiled base, a metal front of the sixties, awnings, blade signs, neon, posters, roll-down grilles, a door to the flats above (missing everywhere so far). Then teach the rules, by decade and street. Signs with their own lettering (a dozen styles, none a real logo) instead of one. Empty shops look empty. At night: which windows are lit until when, by trade.
Files: `rooms.ts`, `signs.ts`, the shop part of `facades.ts` and `walls.ts`. `today.ts` stays as it is.

### courtyards
923 courtyard buildings, 800 of them by rule: the most typical house of the North Side, and here a brick box with a notch. Look at the National Register files and Wikimedia (courtyard apartment buildings, Chicago), then: garden in the court with a path, urns, low walls and a gate at the sidewalk, an entrance with a stone surround and a lamp for every six flats, sun rooms at the corners, limestone bands, green or red tile at the roof edge, brick in two colors, stairs of gray wood at the backs. By decade from 1905 to 1930, and four-plus-ones and plain blocks of the sixties as what they are.
Files: a file of its own beside `houseTrim.ts`, single lines in `look.ts` and `houseTrim.ts` (yours in this round).

### cars
38,000 parked cars and all in traffic look like 1995: sedans and wagons. A street here in 2026 is half crossovers and sport utilities, then sedans, pickups with four doors, minivans, small electric cars, delivery vans. Eight to ten bodies with today's proportions (high belt, big wheels, short hood, slanted rear), wheels, lights, windows as readable as now, no brand. Colors as they are sold: three of four white, black, gray or silver. Older cars stay as one in six. City buses, police cars, garbage trucks, taxis if they look old. Snow on the roof and salt on the sides in winter. Not one triangle more than now a car, one draw call as now, and everything that sits on, drives or hits them still fits: seats, doors, lights at night, plates, collisions.
Files: `bodies.ts`, `cars.ts`, what `traffic.ts` needs. Suites: `traffic street ride* plates` whatever exists.

### winter
You are the owner's eyes today. Set the clock to now and to the next days: morning, noon, the blue hour, night, with snow, after rain, in fog, in third person, on a phone too. Walk the streets people know and everything new since yesterday: fences, stairs, porches, homes by record, shop windows, playgrounds. What looks wrong in winter: green where nothing is green, snow that lies on a wall or not on a step, bare trees like brushes, dark windows all alike, lamps that light nothing, wreaths in the air, a street without anybody at five in the afternoon. Write the twenty worst things down with a picture, mend them in that order. Faults in files of others: two lines to their owner.

### sports
Movement again, this time in the games: basketball, tennis, volleyball, batting, pitching, fielding, bags, golf, fishing, stones, bowling and pinball, skating. Play each for five minutes, film it, write down the ten things that give it away, mend them. Known (`LOG.md`): feet slide by 40 to 58 cm after a shot on the run and after a dive; somebody slides to a ground ball in a crouch; runners and fielders do not avoid each other. Then variation: three ways to take a shot, to miss, to be glad, to wait for one's turn. The opponents too. Rules and difficulty stay, records stay valid.
Files: `src/landmarks/courts/*`, the games in `src/landmarks`. The gait engine (`src/anim/gait.ts mover.ts …`) is nobody's in this round: send the conductor what it lacks.

### animals
Dogs, cats, squirrels, rabbits, rats, pigeons, gulls, geese, ducks, the coyote, the zoo and the farm: how do they start, stop, turn, sit, sleep, fly up, land? Film, ten worst things, mend. Known: no animal sleeps on its side, a small dog's paw hangs in the air at a curb. Then habits by hour and weather: birds on wires and lamp posts, squirrels round a trunk, rabbits at dusk, geese on the lawn, dogs in coats.
Files: `src/landmarks/animals/*`.

### weight
Goes on where it stopped (branch `claude/v2-morning-weight`): one file for each part of the city, fetched when somebody comes near. Missing: a page that is open while a new version goes online must not lose neighborhoods (keep going with what is loaded, try once more, then say in one short line that there is a new version and offer to load it, with the place saved); a check without the features Safari lacks; the last round of tests on top of today's version. Merge the common branch first and bring in what is new.

### conductor
As in the morning. First thing: take in what waited, the fade of poses (`e89da28c` of gestures, with its suites) and the clean last state of `claude/v2-morning-diversey` (as one commit, not its history; 1425 W Fullerton stays out). `weight` as soon as it is green, early rather than last. Meter every half hour. At 0.275 last hand-ins, then two critics look at everything new until 0.295 (the lead starts them), then lists, packs, the full set, the final commit. The lead does the search and `main`.

# Second half (from 17:10 UTC)

What came in until now is on the common branch (a32d69b7): cars of 2026, winter, shop fronts, churches and public buildings, what was built first checked again, animals, the games, courts of apartment houses, the lighter start; alleys with poles and wires follow. Everything above "Jobs" still counts. **Last hand-in at 18:20 UTC**, first one at 17:50. No new places drawn from photos in this half.

### critic-north, critic-south
Border Fullerton Avenue. You have built nothing of this. Forty minutes of looking, forty of mending. Look the way the owner does who opens the site today: third person, winter, at noon, at a quarter past five, at night, in snow; then a summer noon; critic-north also as a phone (`phone` views of `shot.cjs`, stick and buttons), critic-south also ten minutes of nothing but moving: start, stop, jump, stairs with their new railings, bike, a shot at a hoop.
Look at what is new since this morning and nobody but its maker has seen: courts of apartment houses and four-plus-ones, the seven kinds of shop fronts by day and at night (Western, Irving Park, Milwaukee, Chicago, Ashland), empty shops, doors to the flats, stairs along the wall and stairs inside the house, back porches, homes by record, cars at the curb and moving, lights in the trees, poles and wires, churches. Also St. John Cantius and St. Boniface (beyond the southern border, seen from Chicago Avenue) and artificial turf seen from afar.
Write the twenty worst down, by how often one sees them, with a picture; mend them in that order. A fault of a rule is mended in the rule. Leave alone what is only taste.
Then streets that nobody has walked this year: north Racine, Wellington, Barry, Seminary, Wayne; south Racine, Wrightwood, Cleveland, Larrabee, Noble, Augusta.

### trees
120,000 trees come from the laser survey, with kinds by lot. In summer their crowns begin three metres up and hide the houses behind them from every sidewalk; on shopping streets nobody sees a sign. The city trims street trees: free space up to about 4.2 m over the road and 2.5 m over the walk, crowns of old trees start at four to six metres; shopping streets have few and small trees with airy crowns (honey locust, ginkgo, pear) in pits with a grate or a low fence, new ones are thin with two stakes. Measure first: how much of the ground floor and of the first floor one sees from the opposite sidewalk on ten streets, five of them shopping streets. Then: limbs and lowest leaves higher by the size of the tree and the place, crowns one can look through, kinds by street (whole blocks of one kind are normal here), smaller ones on shopping streets where the survey allows it (the height stays within reason), young ones, a stump or an empty pit now and then. In winter: twigs of different density by kind, some dry leaves on oaks only. Everything that knows trees goes on working: birds, squirrels, balls, jetpack, shade, lights in the trees, snow, wind.
Files: `src/render/species.ts grove.ts leaves.ts`, `src/world/build/plants.ts`, the kind of tree in `grow.ts`. Not one triangle more on the ten streets, phone included.

### street
Things that stand on every Chicago street and are missing here: gray pay boxes for parking, one in the middle of each block on shopping streets, with the sign; litter baskets at corners; bus shelters and bus stop signs on the streets where buses run; signs for permit parking, street cleaning and tow zones on poles; speed humps on side streets and in alleys; the round islands on some corners; bike lanes with white posts or a curb on the streets that have them in 2026 (the map knows `cycleway`), green paint at crossings; planters and grates in shopping streets; a few free newspaper boxes; boards on the sidewalk before cafes, not in snow. All by rule and by the map, at the curb side, never in a door, a crossing, a ramp or the way of a walker; cars and buses keep their lanes. Collision for what is hard. Instanced, no draw call more than one a block.
Files of your own (`src/world/build/street.ts`), `props.ts`. Suites: `curbs lanes street walkers visit free riding races`.

### people
Movement, now of those one meets: walkers, couples, children, joggers, who waits, sits, talks, smokes, carries, walks a dog, works, plays, rides a bike, gets on a train. Last night and this morning were about the player. Film twenty of them for a minute each in the usual camera from 5, 12 and 25 metres, look as a strict animator, write down the ten things that give them away by how often one sees them, mend them in that order. Then variation: how somebody is built, how old, in what mood, what they wear for the weather, how groups stand and change, how they step aside for each other and for the player, how they look at what happens (a siren, a train, a ball, a jetpack overhead). Not more people than now, none of them talks more than now, nobody is mistaken for a player.
Files: `src/anim/folk.ts company.ts habits.ts gestures.ts`, `src/landmarks/street/*` but the cars. The engine (`gait.ts mover.ts`) only for a fault, two lines to the conductor.

### service
Vehicles that a street here has and the game does not: police car (blue stripe, no text but POLICE), fire engine and ambulance that pass now and then with lights and siren and others pull over, garbage truck in the alleys in the morning, yellow school bus on weekdays at school hours, mail truck, tow truck, snow plow with salt when it snows and for some hours after (the snow on the street knows it), street sweeper in summer. Bodies like those in `bodies.ts`, as cheap; rare enough to be something. No chase, nobody is arrested, no accident. The sound of the siren soft and far off mostly, off with the setting for sound.
Files: a file of your own in `src/landmarks/street`, lines in `traffic.ts` and `bodies.ts`. Suites: `traffic street street-player riding crossing`.
