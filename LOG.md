# Log

What was built at each stage, how it was tested, and what is wrong or approximate.

## Data

| Source | What it gives | Date of the data |
| --- | --- | --- |
| OpenStreetMap (BBBike Chicago extract) | Streets, paths, parks, water, most buildings | 19 Dec 2026 |
| City of Chicago building footprints | Storeys, year built, missing buildings | Last updated Aug 2015 |
| Cook County Assessor | Year, wood or brick, flats, cellar, closed back porch and garage of 33,475 homes | Tax year 2025 |
| USGS LiDAR, Cook County | Ground, roof and tree heights | Flown in 2017 |

The LiDAR is used at about 14 points per square metre. The deepest detail level was skipped to save time and disk.

## Stage 1: flat map, box buildings, WASD

Working copy: commit `f26ea4e`.

Built: 52,209 buildings as boxes, streets with kerbs, lane lines and crosswalks, parks, water,
walking, running, jumping, wall collision, chunk loading.

Wrong or approximate:

- Everything is flat. Bridges lie at street level and water sits 0.6 m below the streets.
- Building heights are guessed from the number of storeys (3.3 m each). Unknown ones are 9 m, or 3.5 m for garages.
- Street widths come from LiDAR kerb steps where both kerbs were found (2,104 of 3,537 street pieces). The rest use the typical width for that kind of street.
- Lawn and paved yards are told apart by land use, not by imagery.
- Lane lines are drawn from lane counts. Turn arrows, stop lines and bus lanes are missing. At six-way junctions the
  stripes of the crosswalks overlap.
- 414 houses stand right at the roadway on the map. A two-metre sidewalk was laid in front of them, so the street is
  narrower there than mapped.
- The map ends 125 m past the boundary streets. Beyond that there is only a flat shoreline shape.

Tested: 4 data checks (every chunk file well formed, no overlapping or upside-down ground) and 11 browser
checks (walk, run and jump distances, 179 random runs with nobody ending up inside a wall or off the map,
chunk loading over a 5.7 km crossing, all four map edges). All passed.

## Stage 2: heights, terrain and lake

Working copy: commit `3b2c8ae`.

Built: ground heights from the USGS terrain model, building heights and roof shapes from LiDAR (49,338 of
52,209 buildings), 163 raised decks (road bridges, expressway ramps, footbridges, L platforms), 82 km of
rail with L structure, 120,000 trees from LiDAR, 38,000 parked cars, street lamps, signals, stop signs,
the lake, river, harbors and lagoons, sun and moon positions, weather, seasons, and lit windows at night.

Wrong or approximate:

- The data is from different years. LiDAR is 2017, city footprints are 2015, OpenStreetMap is December 2026.
  Buildings finished after 2017 get a height from OpenStreetMap or from their number of storeys.
- Wall materials, colours, windows, doors, bay windows, stoops, back porches, chimneys and rooftop boxes are
  drawn by rule from building age, use, size and height. They are not copies of the real facades.
- Shop signs are abstract. Real business names are not shown.
- Posts under canopies and gas station roofs are placed by rule. The pumps are missing.
- A tree and the house behind it can lie in two pieces of the map that do not know each other. In a few places such a tree stands in the front steps.
- Parked cars are placed by rule along streets that allow parking. Lamps are placed by rule except 292 that are mapped.
- Trees come from laser returns. A few are still something else, such as a tall sign. Species are not known.
  The laser sees the top of a crown, not the trunk. Trunks that would stand in a road, in a wall or against one
  were moved to the nearest lawn or curb. About 9,000 returns over roofs and expressways had no such spot and were left out.
- 59 buildings stand on only part of the city's outline. The rest of the outline was open ground when the LiDAR was flown.
- The surveyed ground has holes beside some bridge ends. 36 plates of pavement cover them. Their outer edges have no railing.
- Traffic signals all share one 60-second cycle.
- Depths of the lake, river and harbors are made up. Beaches shelve, everything else drops off.
- Land outside the map is a made-up street pattern with no buildings beyond about 125 m.
- Frame rate was not measured on a real graphics card. The machine this was built on has none.

Tested: 5 data checks (now with terrain edges matching between chunks), 11 walking checks and 7 terrain checks
(walks over the river on the North Avenue bridge, 58 railings hold, stands on the L, wades and swims from
North Avenue Beach, stands on 251 roofs). All passed.

## Stage 3: bike, jetpack and boat

Working copy: commit `85b09ad`.

Built: bike, jetpack and motorboat to call up anywhere they fit, ten more vehicles that XP unlocks and a hidden one, a person to
play as, first and third person view, a ceiling of 320 m (1,050 ft) for everything that flies.

Wrong or approximate:

- Vehicles follow simple rules, not real physics. They do not tip over, take damage or run out of fuel.
- The ceiling is a game rule. The tallest building on the map reaches 249 m.
- One personal vehicle at a time. Calling another one, a teleport, or walking 180 m away removes the old one.
- Boats can beach anywhere the water ends. Docks have no moorings.
- Cars, the bus and the helicopter treat fences and railings as walls, and drive through hedges and small signs.

Tested: 21 riding checks (getting on and off, height limit, no boats on land, no bikes on water, driving at walls,
nothing left behind after a teleport). All passed.

## Stage 4: landmarks, and things to do

Working copy: commit `c0dcc6e`.

Built:

- Places to walk into: Wrigley Field (gates, concourse, all tiers of seats, field, bleachers, a room in the scoreboard),
  Lincoln Park Zoo with 27 kinds of animals, the Lion House, a farm and a carousel, the Lincoln Park Conservatory, the
  Elks National Memorial, the Music Box Theatre, the North Avenue beach house and The Wieners Circle.
- The outside of 78 more landmarks, the downtown skyline, and Lake Shore Drive's and The 606's underpasses.
- Fourteen L stations and the trains of the Red, Brown and Blue Lines, all of them to ride.
- Traffic, pedestrians, buses, eleven kinds of city animals, and people to talk to.
- XP, fifteen quests, a hunt for three keys, clothes, gestures, a journal, a map with search and teleport.
- Batting practice, basketball, tennis, bags, mini golf, a driving range, skipping stones and fishing.
- A phone version with touch controls.

Wrong or approximate, everywhere:

- Nothing was tried on a real phone, a real graphics card or with a real controller. Phones were emulated.
- Nobody has listened to the sounds. They are made in code. Only their level, length and rhythm were measured.
- In this stage no photographs were used. Outlines and heights are measured. Colours, ornament, signs and most interiors come from
  general knowledge or are invented.
- Facts on signs and in people's lines come from general knowledge. Most were not looked up.
- The games were tuned with simulated players, not with people.

Wrigley Field:

- The shape is from 2017 LiDAR and the 2026 map. Later changes to the building may be missing.
- Suites, press box, clubhouses, kitchens and offices are closed. The room in the scoreboard is invented.
- Section numbers are simplified. There is no net behind home plate and there are no bullpens.
- Batting practice has a pitcher and three outfielders, no infield and no base running. Drag and lift are round figures.
  A long run without a home run gives a little hidden help.
- The small green door is made up.

The L:

- A train comes every 150 seconds in each direction, day and night. The Purple Line is missing.
- North of Belmont the Brown Line crosses the Red Line's tracks on the level. The map is older than the new bridge there.
- The slope of the Red Line into its tunnel is set by hand, because the map had it wrong.
- To keep trains and platforms clear, 9 demolished houses, 35 back porches and 45 lamps and signals were left out, and
  16 buildings beside the tracks were lowered.
- Station houses are simplified. Escalators stand still. Elevators and second exits are missing. Irving Park's entrance
  is on the south side, because the map ends north of it.

Zoo and Conservatory:

- Fences, rocks, shelters and planting are guessed. The Primate, Small Mammal, Ape, Bird, Antelope and Children's Zoo
  houses are closed. The train ride is missing. The carousel has 19 figures instead of 48.
- Which plant stands where in the Conservatory is made up. So are the dates when the flower beds change.

Music Box, Elks memorial, beach house, Wieners Circle:

- The lobby and the hall of the Music Box are invented from descriptions. The second, small screen is missing.
- The paintings, statues and reliefs in the memorial are my own designs, not copies. Both wings are closed.
- The beach season is June to September by date.
- The Wieners Circle's kitchen, menu and yard are guesses. It never closes.

Other landmarks:

- They have no inside. Signs use plain lettering instead of logos, and marquee texts are invented.
- The Rat Hole still shows the print. The city took the slab away in 2024.
- Some Legacy Walk pylons stand a few metres off to keep the sidewalk free, one of them about 30 m.
- The graves in Wunder's Cemetery are generated.

Street life:

- Signals and stop signs come from the map, with guesses where it says nothing. At six-way junctions two streets have
  green together. Nobody turns right on red. Buses do not stop at bus stops.
- Racine, Elston and Augusta by the river and a piece of Milwaukee have no traffic, because the terrain climbs a bank there.
- Pedestrians do not enter buildings and turn round at bridges.
- Numbers and places of the animals are guesses. The carts in the alleys are invented. Rabbits, mallards and monarchs are
  gone in winter; real rabbits and many mallards stay.

Fishing:

- Which fish live where follows what is generally known about Illinois waters, partly checked. How common they are, how they
  fight and what they pay is invented.
- Fishing is probably not allowed at North Pond and South Pond in reality. I did not verify it.
- The water is opaque, so fish and shadows are flat shapes on its surface. Shadows are drawn about twice as long as the fish,
  or nobody would see them.

Small games:

- Mini golf has nine holes of my own design. The real course has 18. The driving range ends at a net 248 yards out.
- Courts stand where the map has them. Colours, paving and most masts follow rules. Four rooftop courts are missing.
- A tennis ball is drawn up to 2.6 times its size, or nobody would see it. Shots get a little quiet help.

Quests:

- The keys, the chest, the slalom, the rings and the playground equipment at Walsh Park are invented.
- The 606 is only the mile east of Western Avenue. The real trail is 2.7 miles long.

Tested: 7 data checks, 21 suites in which a simulated player walks, rides, jumps, talks and plays without a picture
(267 checks), and 59 suites in a real browser, as a desktop and as an emulated phone (about 670 checks). AI agents played
it as users would and wrote down more than 120 faults. Those are repaired or listed above. An hour of simulated travel did
not make the page use more memory.

## Version 2

Built: a new figure with a skeleton and recorded movement, animals with joints, houses dressed one by one, trees by kind,
yards, landmarks after photos, streets with real widths, the city around the map, a composed soundtrack, coordinates and routes,
races on the water and in the air, more courts and games, and many more quests and secrets.

True for all of it:

- Nothing was tried on a real phone, a real graphics card or with a real controller. All of that was emulated.
- Nobody has listened to music or sounds. They were judged by scores, level, length and spectrum.
- No person has played the new games. Medals and difficulty come from simulated players with a reaction time, an aim and a memory.
  First rounds of real people will be worse than the simulated ones.
- Free photos were the source for the landmarks. Sides that no photo shows are guessed and follow the rules of the front.

People and animals:

- Walking, jogging, idling and most gestures come from recordings. The sprint is made from the fastest run. In six recordings the hands were put in place afterwards.
- At 15 pictures a second a foot can slip up to 3.7 cm for one picture in a sprint. On stairs toes dip up to 5 cm into a step.
- Whoever climbs from the water into the seaplane rises 3.3 m in under a second. That is quicker than a person.
- Beyond about 15 m people on trains fall back to simple movements, so a book or a phone vanishes. When one looks away and back, they begin anew.
- People in cars are drawn within 30 to 46 m. They do not get in or out.
- A hand on a pole of a train is up to 20 cm off for a moment. Two who come in at once can brush through each other.
- Getting off the hovercraft, the helicopter or the plane, a forearm goes through the body for about 0.15 s.

Houses, yards and trees:

- Material and color of a house are inferred from its year and place; the city records neither. Windows, doors, bays, porches
  and roofs stand by rule. Murals, old advertisements, shop names and flags are invented. Numbers without an entry come from the address grid.
- Schools and clinics share one kind of entrance. Long halls by the river and concrete towers are plain from close by.
- 18 of 20,667 stoops have steps higher than 36 cm, because the sidewalk begins right before the house.
- Yards are made up by rule. They fit the lot, not the real garden of an address.
- A house on the border of a block is unknown to the next block, so a shrub or a fence can end in its wall there.
- Snow lies equally deep everywhere and does not drift against walls. The ice at the edge of the lake is only drawn: who walks onto it swims.
- Back porches are only drawn. Ladders in courts stand where they work, not where a house would have them.

Edge of the map:

- 85 streets end at road works, ten stay open for traffic. Flaggers do not hold traffic, and tape stops nobody. The signs joke; they state no facts.
- Six of the ten open streets have traffic in one direction only, because the street data has no more.

Landmarks:

- The steel of the L is brown everywhere. In reality it changes from cream to ochre by station.
- The entrances at Paulina, Irving Park, Sheridan and both Addisons follow no photo. The halls inside the stations are simplified. The Purple Line does not run.
- Mercury Theater, North Pond's back, the clubs' inner rooms, Pequod's and the back of The Robey are guessed. The hot dog on a roof on Clark Street is invented.
- Zoo: lamps, crags, bowls and planting are placed by eye. Farm: beds, beehives, scarecrow and wagon are invented.
- The 606: the murals, the sculpture on the plaza and the rise of the arch at Milwaukee are our own. The look-out in Walsh Park is missing.
- Damen: the lamps of the porch are simplified. Western: the transfer bridge, the elevators and the second stairs in the west are missing.
- A few windows of The Robey flicker when one sees it from a mile away.
- Most sentences on boards were compared with one source. A few come from memory.
- In a few places on the river the next way out of the water is more than 35 m away. From everywhere else one gets out sooner.
- 46 sidewalks go level under railroads and Lake Shore Drive, because the laser survey had buried them in the banks. Their walls, tiles and lamps are guessed.
- At (452, -3856) a slit of sky shows at the foot of a bank.
- At Ashland Avenue and Cortland Street gray triangles show on the railroad bank, and the top of a wall lies across the tracks.
- Now and then two cars touch at a corner, or one stands still for no reason. It happens in about every second hour of driving around.

Weight and speed:

- After 30 jumps across the map the game holds about twice the memory of version 1 (379 MB against 171, phone settings, development server). It does not grow without end.
- Landmarks are built in one go while one comes near. That took up to 50 ms on the test machine, so a phone can stutter there for a moment.
- Traffic and people with a bicycle close by take 14 draw calls. The goal was 12, and the browser suite `street` stays red for it.

Finding the way:

- Half of the house numbers are off by less than 6 m. Routes know no one-way streets and no traffic. From an enclosed spot such as a roof the first meters can be wrong.

Music:

- All instruments are computed. A horn alone sounds a little like an organ, the choir on "oo" is nearly a pad, and a long ride cymbal lies over a song like haze.
- Houses and busy streets by day have three songs that were written for them. After those come songs that were meant for other places.
- Only Chromium was tried. Whether music goes on beside other apps on an iPhone is unknown. On the loudspeaker of a phone the songs lose bass.
- Thunder needs 4.7 seconds a mile, not the five that the song counts.

Races, seaplane, boats:

- Gates, courses, rings and pylons are invented. In winter the boat courses run on open water.
- The trusses of the bridges are only for the eye: one flies through their lower beams. Decks and piers are solid. The plane bounces off, and nothing breaks.
- The bridge at Cortland Street opens in the game. In reality it has been closed since September 2025. Its counterweights and motors are missing.

Games:

- Baseball: runners and fielders do not avoid each other. Only Hamlin Park and Wrigley Field have lights at night. The left field bleachers have no ballhawks.
- Basketball: two balls pass through each other, and so do a ball and a person. The regulars and a low rim are invented.
- Tennis and pickleball: only drop shots have spin. The two rooftop courts and the hall are guesses inside their mapped outlines.
- Volleyball: net faults and double touches do not exist. The ball flies through spectators.
- Mini golf: the ninth hole is easier for very good players than planned. Nobody else plays.
- Skipping stones: the wind does nothing to a stone, and the stone does not meet the single waves one sees.
- Fishing: only one slip of Diversey Harbor and North Pond freeze, on fixed dates.
- Pinball: tuned with 450 whole games of made-up players.

Quests and secrets:

- Characters, letters, shops and machines are invented, and so are the insides of their houses. Outlines and heights are from the map.
- Whether hints are enough, jokes land and tricks fool anybody is a guess. Everybody who tested them knew the answer.
- A flashlight 54 miles away would be below the horizon. The postcard from Lake Erie comes against the stream.
- In the postcards of 1909 streets are bare of cars and houses that came later sink into the ground. What stood in their place is not shown. A tavern keeps its modern sign.
- The ride above the four stars turns on about 15,000 lamps that the city does not have, or the picture would not show. The stars and their roofs are invented.
- The clock of the device decides how long a bottle has been on its way, and how late it is for those who only work at night.
- The snowman takes trees, people and cars for air when it asks whether somebody is looking. Farther than 62 m nobody counts as looking.
- In a silent film only the moves are kept. It shows the set, not the street, the hour or the weather around it.
- In tight turns somebody in the marching band takes an extra step and is off the beat for a moment. Their lanterns light nobody up.
- Rain and snow stop while the candles of the wedding are out.
- On the open car people at the windows are painted flat, in eight kinds for 45 windows.
- On the table in the tower heights are 1.6 times too large, and rows of houses share one height.
- Passenger pigeons fly 34 m/s here. Real ones did about 27.
- At the edge of a patch of another season a bare tree can carry clumps of leaves that seem to float.

### The city past the edge

Built: past the line the real city goes on to the horizon. First 370 m in full detail, like the map itself. Then 36,900
single houses with their real outlines, heights and roofs up to about 2.5 km from the map, 106,000 rows of houses and
128,000 clumps of trees up to 11 km, streets, parks, rivers, rail yards, bridges and the real shore as ground, and 682 towers
downtown with their setbacks. At night 113,000 street lamps, cars on the expressways, lit windows and red lamps on
the towers. The big map and the minimap show the same city, paler outside the line.

Wrong or approximate:

- Heights come from the 2017 laser survey for 301,000 of 317,000 buildings. For the rest they are guessed from use and size,
  or come from the map. What was built since 2017 has a height only if the map gives one.
- Farther than about 2.5 km from the map houses are not drawn one by one. Houses that stand close together become one block with
  the average height; lots, colours, windows and pitched roofs are painted on it by rule. Blocks and house lots do not line up exactly.
- Seen from the street, blocks end about 2.8 km away and from the air 7.6 km (on phones 1.5 and 3.4 km). Beyond that there
  are only buildings over 12.5 m and the painted ground. The haze closes between 9 and 16 km, a little more than on a clear day.
- Past 10 km there are no houses in the data, only streets and land use. Roofs there are scattered at random.
- Bridges and raised tracks around the map are plain ribbons without pillars. Expressways lie on the ground except where the map has a bridge.
- Street lamps stand by rule, as on the map. Their light on the ground is a pattern, not one pool per lamp.
- Of the towers downtown 14 were drawn by hand, 125 have parts mapped by somebody, 381 got their setbacks from the laser and 176 are
  plain outlines. Colours of all but the best known are by rule from age and height.
- Navy Pier is drawn by hand, without its shops, railings and trees. Marina docks are bare.
- Nothing out there is solid, except the end of the outer breakwater, which reaches over the line.
- Trains run on for about 600 m past the line and then stop being drawn, while the tracks go on.
- The strip of 370 m made a few streets near the old edge up to 3 m wider or narrower, because more of each street could be measured.

## The neighborhoods

After version 2, 23 parts of the city were gone through with photographs, landmark reports and public records, building by building: schools first, then parks, houses of worship, landmarks and the rows on the main streets.

- 11,048 buildings have a page of their own in `src/world/book`. Several hundred carry something built by hand (`src/landmarks/hoods`): portals, towers, signs, fences, playgrounds, or stand there drawn whole. All other buildings follow the rules.
- A page can rest on a photo, on a written description, or only on a year and a number of storeys. What it is says `what`; pages without a photo mostly have guessed colours.
- Homes: year, wood or brick, flats, cellar, closed back porch and garage of 33,475 homes are from the records of the Cook County Assessor (2025), `pipeline/homes.py`. 3,995 homes have a guessed year, the middle one of the old houses around them. Homes without a record are still by lot. Siding over wood is not known.
- `flat` in a page only works together with `high`. 873 pages say `flat` without it and still show the roof of the survey, often a gable.
- Of the pages of the last round, made from catalogs and photos in bulk, one in two to one in five was looked at in the game, and about 100 were corrected. The others can still hold such mistakes: a loud colour, a shop front too many, a new house on the outline of an old one.
- Doors in the air: the map is built in blocks of 256 m, and where a house looks across the seam of a block, no steps can be built. At 1,189 houses the door is at the ground now. 97 more at the seams keep the height that their page gives, and 422 raised doors have other causes and are as they were.
- Small faults seen and left: 1932 W School shows half a gable. In the row at 1755 N Hermitage all houses follow the rules again, because only one of them had a page.
- The check in `street` that vehicles do not touch allows one pair and finds one or two, by chance.
- The draw of colours, porches and bays stays with the rules wherever no page says otherwise.
- Backs, and sides that no photo shows, are guessed nearly everywhere. Photos are from 1910 to 2026, so a shop or a coat of paint can be older or newer than its neighbor's.
- Where two people had drawn the same house, the one who had the neighborhood was kept.
- Synagogues, the mosque and the temples had been given a cross by the rules for churches. They have none now (`NO_CROSS` in `src/world/book/index.ts`).
- Some places people come to see are heavier than planned, 7,000 to 14,000 triangles from close by. Twelve dense streets, measured in a browser before the last round of pages, cost 230 draw calls instead of 228, 0.1 % more triangles and about 3 % more time per picture. No real phone was at hand.

What is guessed, by part of the city:


### Lakeview East and Broadway

- Temple Sholom: colours (the photos have none), the lamps, and the side toward the alley, which is plain.
- Chicago City Day School: the west wing beyond the photo, and the height of the clock tower.
- Anshe Sholom: the colour of its brick. St. Peter's: the upper windows of the tower; its old pyramid roof is left off because later descriptions only mention battlements.
- Century: what the street level looks like today; the plain north half of the front.
- Everbrook is drawn after pictures from before the work, not after the finished building.
- Meekerville: brick colours of 303 W Barry, 333, 335 and 341 W Wellington (the pictures are black and white).
- Backs and sides everywhere, plants, which windows are lit at night.
- The number of storeys of 510-520 W Wellington's taller part and of 540 W Oakdale, counted in photos that trees half cover.

### Bucktown

- Saint Hedwig: heights are reckoned from one photo of the front and the 31 m of the survey. The west side repeats the east side.
- Drummond School: only one side is known from a photo. The front on Cortland Street, its door and the name over it are guessed.
- Pulaski School: the sides away from McLean Avenue. The tiles round the door are a drawing of our own. The annex has no photo.
- Engine 35, Ehrler Park, the school of Saint Mary of the Angels and the front of Covenant Church follow descriptions and outlines, not photos.
- Triangle Square, 1701 W Webster, 1880 N Milwaukee and 2044 N Damen are younger than the survey. Their heights are counted in floors. 1880 N Milwaukee follows the architects' picture, not the finished house.
- 1951 W Dickens stands as it was in 2025. A permit for a new house there was given in 2026.
- 1655 W Cortland, the shop fronts and the signs show the years of their photos, 2009 to 2026.
- On Western Avenue and Damen Avenue several photos show only the shop front or one side; the rest of those houses follows the rules.
- 1802 N Damen: that the green wall in one photo and the red front in another belong to the same house is a conclusion from where they were taken.
- From far away the new houses on Elston Avenue show only when their block of the map has loaded.

### Sheffield and DePaul

- Heights of the two towers of St. Vincent de Paul are measured in photos against the width of the front: eaves at 34 m, crosses at 42 m. Levan and O'Connell get the same height (20.6 m), as in the photo; the survey has 24.9 and 15.5 m.
- St. George: the front on Sheffield is in no photo that was found.
- Elevate is 35.4 m high here, from ten storeys; the survey has 51.6 m. The Porter (19 m) and 2700 N Sheffield (20.4 m) are counted in storeys, because they are newer than the survey.
- The gatehouse on the north side of the quad is on the map without a picture. Ours is an open shelter like the one beside the academic center.
- Mayer School: year, storeys and materials from the survey of the school board, colour of the brick guessed.
- The mural on McCabe Hall, the figures in St. Vincent's Circle and the tops of the Eagle Columns are designs of our own.
- The rows on Belden and Fullerton follow the plan of those on Chalmers Place, which are the ones in the photos.

### Gold Coast

- Gold Coast: walls that no photo shows (sides, backs) are plain, in a colour that goes with the front. Upper floors behind trees were filled in from the floors below.
- Gold Coast: colours of brick were taken from sunny photos and then made duller, because the light of the game makes red stronger.
- 1117 N Dearborn: the floors above the sixth repeat the lower ones, the photo ends there. The door under the awning is a guess.
- 33 E Bellevue: the attic and the round gables were set by proportion, not by measurement.
- Saint Chrysostom's: the windows of the parish house are a guess.
- 1221 N Astor is higher than in the survey, after a photo.
- Mariano Park: number and place of the tables are a guess.
- Four ladders out of light wells had lost their wall, since roofs are now as high as on the photos and lower than in the survey. Brick heads on those roofs bring the ladders back. A slit of half a metre behind 15 E Burton was closed.
- Towers: colours come from one panorama on a cloudy day. The north end wall of 1212 is taken to be like the south one.

### Goose Island and Clybourn

- Goose Island and Clybourn: about 50 shops, banks and workshops have the right number of storeys and the right age, but guessed colours.
- 909 W Bliss: six storeys are estimated from its height; the photo shows only a corner of its walls.
- Goose Island: the colours of 900 and 1111 W Division and 1229 N North Branch are guesses; only use, year or number of storeys are known.
- Saint Josaphat: heights are measured in a photo of 1913 against the mapped width of the front (towers 31 m, spires 40 m). The figure in the niche and the glass of the rose are simplified.
- The Theatre School and 1515 W Webster: floors are taken from photos, the back sides are invented.
- 1237 W Fullerton: the south side is invented.
- The Ludlow: the photo shows the wall to the southeast; the other walls repeat it. A fourth storey in the middle of the Clybourn front is missing.
- Webster Place looks as it did before the clinic moved in; no photo of the finished rebuilding was found.
- The map had a tower at [82, 2492] and a shed at [-88, 2374] in the stone yards. The 2024 photo shows no tower, so both are taken out. If the tower is real and newer than the photo, take out the loop with `lowerFar` in `hoods/gooseisland.ts`.
- Barges, tug and heaps lie where similar ones lie in photos of 2014 and 2024, not where they lie today.

### Lake View, Southport to Broadway

- Gill Park field house: its look is guessed. It is known that it was built in the 1970s and has several storeys.
- Greeley School: the entrance is real, its place on the front is guessed.
- The outpatient building at Wellington and Sheffield is newer than the survey. Its outline is that of the garage before it, its height is estimated from photos.
- Wellington Avenue: the street photos are off by up to 10 m, so single houses may have changed places with a neighbor.
- Murals, mosaics and painted doors at the schools and in Weisman Park are our own drawings in the spirit of the real ones.
- Letter boards at schools and churches carry made-up notices.

### Lake View west of Southport

- Hamilton School, St. Alphonsus School and the YMCA follow pictures of 1910 to 1928. Later changes that no picture shows are missing.
- The colors of brick at Hamilton School, the YMCA and the 3300 block of Lincoln Avenue are guessed: the photos are black and white or tinted. So is the whole of St. Andrew School except that it is of brick.
- Guessed without a picture: the backs of all these buildings, the low hall behind St. Alphonsus School, the heights of the tower at Lincoln and Ashland between roof and top, where exactly the aisle of St. Luke ends, the south side of the library.
- Wood or brick for the homes here is what the county assessor's records of 2025 say, where the city's own records had no material. Colors and shapes of these homes are still by the rules. A house whose wood was covered with brick, or the other way round, can be wrong in the records. The six houses on Marshfield Avenue that a photo shows agree with them.
- The sculptures of the yearly exhibit change. "Being There" stands where it stood in 2010 and still is on the map.

### Lincoln Park, Halsted to the park

- Lincoln Park High School: heights of the floors are estimated from one photo; the sides toward the yard are simplified.
- St. Paul's: the spire is 41 m high by proportion in a drawing, not by measurement. Its doors are a guess.
- Lincoln Common: the south tower (76 m) and The Orchard (26 m, a floor set back above it) are newer than the survey. Heights by comparison with the north tower and by counting floors in one aerial photo.
- The townhouses between Larrabee Street and Lincoln Avenue all look like the two of which there are photos.
- Lincoln Elementary: the place and form of the portal are a guess after a small drawing.
- The playgrounds of Lincoln School, Lincoln Common and Park No. 535 are of ready-made pieces, not after photos.
- Second round, houses that got a page because they stand in a row with one in a photo, and are taken to look the same: 500-510 W Armitage, 341-359 and 546-558 W Belden, 501-511 W Grant, 1604-1648 N Larrabee, 1607-1637 N Larrabee (odd), 2235-2243 N Cleveland, 2013-2019 and 2151-2159 N Sedgwick, 1600-1630 N Mohawk, 625-659 W Willow.
- Second round, houses known only from the edge of a neighbor's photo: 544 and 638 W Belden, 1728, 1732, 1836, 1921, 1930 and 2214 N Cleveland, 1637 and 1641 N Hudson, 1822, 1840, 1923 and 1927 N Hudson, 1867, 1873, 1875, 1925, 1934 and 2031 N Howe, 1714 and 1720 N Burling, 1925 and 1929 N Sedgwick, 2242 N Orchard, 347 W Dickens.
- New houses on lots where the survey still has the lower old one keep the old height: 1854 N Howe, 1913 N Burling, 1830 N Mohawk, 1942 N Orchard, 648 W Webster, 622 W Willow.
- Years in the pages come from the brokers' pages. "1870s", "1880s" and so on without a year are by the look of the house.

### Lincoln Park north of Fullerton

- Guessed: the front of St. Bonaventure on Diversey Parkway, the upper walls of St. Clement School, the front of Alcott School on Orchard Street, the east side of St. Clement, nearly all of the concrete house on Wrightwood Avenue, and all heights read off photos.
- Guessed: home plate in Wrightwood Park lies in the southeast corner; the equipment of all playgrounds is ready-made and not that of the real ones.
- Second Church is shown as in the summer of 2026: the dome is gone, flats stand inside the old walls. The survey still has the old height.
- A photo of "Louisa May Alcott Elementary School" on a neighborhood website shows another school of that name and was not used.

### Lincoln Park west of Halsted

- Lincoln Park west of Halsted: the tower of Saint James is 26 m high, 33 m with its spirelet, by estimate from a photograph, the survey only gives the roof. The map draws the church with a block before its front that no photograph shows; it is left out.
- The upper floors of Saint James School are guessed: the only photograph shows its corner on the ground.
- The fronts of the double houses on the 2100 block of N Bissell are after photographs, their order along the street is mostly guessed.
- 1967 N Bissell keeps the old front of the Lindau building; the name itself is not on it.
- The turrets of Armitage Avenue have the colours of photographs from 2006 to 2022, whichever was the newest; some have been repainted since (921 was red until about 2010).
- Street trees right in front of the turrets are left out.

### Near North Side

- Near North Side: guessed are the colours of the store at Division and Larrabee, the fountain at Division and Orleans, the rows of City Farm, and which corner of the Parkside houses has a blue or a purple bay.
- Post Chicago on Blackhawk Street stood half built when the laser flew over. It has the height of its nine floors, 29.6 m.
- The great mural of 1972 on Stranger's Home Church is painted over today. The faint pattern there is our own.
- The church at 1000 N Orleans, the school pavilion at 1409 N Ogden and about a dozen other buildings have no photo behind them: they follow the rules or the style of their year.
- Signs of shops are plain letters. No logos.
- The basketball courts in Seward and Stanton Park are red and green in reality, blue in the game.

### North Center

- St. Benedict: heights of the tower (41 m with its cross) and the eaves are measured in photos; the long sides, the arms and the back are guessed.
- Bell School: the west side, the north end and the Waveland Avenue side of the new wing. The wing follows a drawing made before it was built.
- Jahn School: door, name over it and the north and east sides. Alcott: the south and east sides, and that the old name hangs on the Hoyne side.
- Epiphany: every height. The survey gives 5.8 m, the photos show a tall gable, so the survey is not used.
- Hamlin Park: how the pool deck is laid out, the kind of playground, places of benches. Wood Park and Filbert Park: the equipment.
- Both flags, all plants, where lights burn at night.

### Old Town

- Old Town: about 170 houses follow written descriptions, their colours are guessed. The fronts of Franklin, Manierre and Newberry schools are guessed from year and materials.
- Park No. 598: what is in it comes from the Park District, where it stands is a guess.
- Midwest Buddhist Temple: seen from the front only. First Saint Paul's: windows, cross and lettering are guesses.
- The words on the school signs are made up. The horse on the panels of the Marshall Field Garden Apartments is a drawing of our own.
- LaSalle Towers and the steel store on North Avenue were made without a photo. The painted walls are a simple drawing of our own in the manner of the mural, not a copy.

### The big park and the lakefront

- Which way Altgeld, Schiller, Franklin, La Salle, Andersen, Swedenborg and the Garibaldi plinth face. Shakespeare, Field, G. V. Black and Sheridan follow from what stands behind them in photographs or from the map.
- The archery range: number of targets, distances, and that one shoots north. Hole numbers on the golf course.
- Spacing and shape of the lamps and benches along the paths. The map has only 36 lamps in the whole park.
- Shape and colours of the playground towers; what the taco, bicycle and cafe hatches offer.
- Mileposts: the map gives a number for six of 18, the others follow from the street grid. Two that the map calls 2800 N stand at about 2600 N and say so.
- The gates of the bird sanctuary stand open here; in reality they are locked but for guided walks.
- Base of Charitas, posture of the bison, number and place of the market tents (they stand every day of the warm months, not only on market days).
- Left out: "Dragon" on the South Field, Rites of Spring, the plates for Meeker and Reva Logan. No picture or description was found.

### Southport and Roscoe Village

- Audubon: the mural on the annexe is a picture of our own in the spirit of the real one, and so is the painted wall at Southport and Roscoe. The annexe stands 4 m in front of the mapped wall, because the map has no low part there. Which porch belongs to which wall was read from two photos taken from one corner.
- Blaine: the heights of the turrets, the two chimneys and the north side are guessed. The names over the doors of both schools are not in the photos.
- The church at Cornelia and Wolcott: height of the tower (15.6 m) and the back are guessed.
- Southport Lanes closed in 2020 and looks different on the ground floor today. It is shown as it was for decades.
- The factory at 1800 W Roscoe has five floors in photos; the map's block in the court is higher than the real entrance hall.
- On Southport Avenue some shops were matched to their houses by the order in which they were photographed: 3426, 3428, 3432, 3434, 3440, 3446, 3450, 3518. Number 3401 to 3409 is newer than the map; its height is counted from its floors.

### Main streets north of Fullerton

- Klee Brothers, the Goldblatt store and Citizens State Bank follow photographs of the 1950s to 1990s. The colors of what is only seen in black and white are guessed.
- 3316 N Lincoln follows a photo of the 1990s.
- Guessed without a picture: the backs and the sides toward alleys of all these houses, most shop windows and their signs, and the exact heights of cornices, bays and towers.
- 829 W Belmont: outline from the newer map, height and the long sides from photos of its two corners.
- Shop signs name a kind of shop, or the old name of the building, and not who is in it today.

### Main streets south of Fullerton

- Windows, trim and cornice of Milwaukee Avenue houses that no picture shows follow their year and the words of the catalog ("store and loft", "re-fronted in the 1920s"). Brick colors there are typical ones.
- The words BELL THEATER on the parapet of 1539 N Milwaukee. The stone panels of 1463 are a design of our own in the same spirit, and so are both old advertisements at 1418 and 1440 N Milwaukee, for goods without a maker.
- The mezzanine windows at 1229 N Ashland and everything above the picture's edge there. The upper floors of 2256 N Orchard repeat the second.
- 853 W North: only its blue wall and the arrow are known, the piers between the shops are guessed.
- No trees stand before 23 fronts that people come to see, although the map has some there.

### Towers, Irving Park to Fullerton

- Guessed: storeys and heights of bands where a photo shows only part of a tower; the colours of 545 W Cornelia, Four50 and 3600 N Lake Shore Drive, known only from far; that 2414 and 2555 N Clark are the two cream grids in the roof pictures of 1997; The Kenwood, said to be much like 3130.
- The Cornelia has a brown mansard here, as in the newest photo. An older one shows it green.
- Colours of all pages that say guessed, see the second round.
- Saint Joseph Hospital is drawn after a photo of 1997, without its name.
- The west side of the harbor was matched to one photo by working out where the camera stood; the fit is good to about two degrees.

### Towers, Fullerton to Oak Street

- Hemingway House: the survey left a thin slice 86 m high over the low wing. The page keeps the wing, the tower is a drawing.
- Guessed: the stone of 2120 Lincoln Park West, how many balconies 2020 Lincoln Park West has on each side, the west side of Kennelly Square, everything about the backs of the towers, the size and exact place of the pool of Hemingway House.
- Old Town Park, 224 W Hill: the survey gives the whole block the height of the tower. In photos the tower is slimmer. Left as it is.
- The light shaft between 1918 and 1920 N Clark (1189.8, 323.3) is filled up to the roof of 1918: whoever fell into it did not get out.

### Ukrainian Village and East Village

- Saint Volodymyr: the long sides, the arms and the choir. Only the front is in the photo.
- LaSalle: the upper floors toward the yard and the door of the old block. Clemente: the roof.
- Ginsburg: the new name on the front. The photo of June 2024 still shows the old one.
- Saint Nicholas: the proportions of the domes. Hospital: the rhythm of windows on the health center. 1801 W Division: the rear half.
- Cottages and flats: the shade of the brick, the kind of porch and the edge of the roof of each single house. The catalogs give only type, floors, material and year.
- The 235 pages in bulk: windows, porch, cornice and shade of each house. Only type, floors and year come from a source.
- 1035 N Western: how many windows, and where the door is.
- 1112 N Damen and 1103 N Hoyne: that the photos show these addresses.
- 1042 N Damen: everything but its use and age. 1137 to 1141 N Leavitt: the whole look.
- All mosaics and murals are own designs, not copies.

### West Town

- West Town: the backs of most schools, the side of the settlement house on Noble Street, the north wings of the Kostka school and the hall of the Montessori school are guessed from their fronts.
- West Town: no photo was found of Lozano School and of the hall at 1010 N Noble; brick and windows are made up.
- West Town: the brick of the priory behind St. Stanislaus Kostka is brown because the only photo is black and white.
- West Town: the pictures on the walls of the loft at Ashland and of Lewis Towers are our own, others are there in reality.

### Wicker Park

- Every height that the survey does not give: belfries, spires and gables are measured in photos.
- Backs and most long sides of all churches and houses that are drawn whole. Kirkeby, Thorp, Gehrke and Nelson stand two metres farther back than on the map, or their steps would lie on the sidewalk.
- St. Aloysius: the doors on Le Moyne and the walls on the other three sides.
- De Diego: which stair tower carries the old doorway, how many gables there are south of the hall, the sign's place.
- First Bethlehem: the front on Le Moyne east of the tower. Pritzker: the side on Schiller.
- Library: which corner of the outline is the round one. Clock Tower Lofts: where along Wabansia the tower stands.
- Lines on boards such as WELCOME, OPEN HOUSE and service hours are made up. The paintings at Pritzker are our own.
- Dean Playground: kind and place of everything.
- 1336 N Hoyne, 2115 W Evergreen, 2146 W Pierce, 2133 W Le Moyne and the pair 2123 and 2127 were matched with their photos by the position given for the picture and by outline, not by a number on the door.
- Houses without an address on their photo were matched by the photographer's position, the neighbors and the outline: all of Schiller and Evergreen, 1265 and 1241 N Wolcott, 1220 and 1222 N Damen, the four corners, 2052 and 2147 W North. Least sure: 2025 or 2023 W Evergreen for the mansard with the spire, 2052 or 2060 W North for the grey wall with round windows.
- 2147 W North has a flat roof here because the survey says so; the real one has a great gable. 2143 W Evergreen: the photo shows only the porch.

### Wrigleyville and Northalsted

- Wrigleyville: guessed are the height of the towers of Mount Carmel (28 m to the parapet, measured in two photos), the sides and backs of all churches, which side of the Tilt house looks where (the porch lies on the south, as its outline and the sun in the photos suggest), and the beds of the Ann Sather Garden.
- The wall between Kelly Park and Graceland is on the map. Its height, its panels and its openings are ours: there is no gate there in reality, but nobody should have to walk around the cemetery.

## The second night

The map brought from 2017 to the end of 2026, fences, better movement, and thousands of houses more after photographs, permits and records. What is guessed, by part:

### Movement

- Movement: starts, stops, turns and landings take work; three jumps and leaps; everybody stands and walks in their own way; ground and weather change the walk (`src/anim/ways.ts`, `src/game/underfoot.ts`).
- Mended: jogging at walking pace, a twitch of the shin in a quick walk, a foot that tapped at an edge for ever.
- The suite `steps` measures a dozen people instead of one.
- Stairs: one foot on every tread at a walk, slower, now and then with a hand on the railing. Feet and hips follow slopes and bumps. All of the night's movement costs 4 to 8 % more a figure than the version online.
- Figures: shoulders turn and dip while jogging and walking, stops end with the feet under the hips, heads stay level when they turn, nobody crouches on sand. Everybody has a stance of their own, there are four new ways to stand, and the player does small things on a long run.
- People who meet things: six ways to sit and small things in between, four vaults, either leg first, two ways onto nine vehicles, something to do at the lights, a breaststroke, landings from a fence that give, loads that go with the steps, throws that run out and are taken in more than one way, landings with the jetpack by speed. New suite `bodies`.
- People in the street have something to do: they drink coffee, read and talk on the phone, put up umbrellas, hold children by the hand, stop at shop windows, tie their shoes, meet somebody they know and sit down on benches properly. They walk differently by age, shoes and weather. The player has ten more idles, two more waves and another shrug.

### The map brought up to date

- Houses: outlines of 2015 and heights of 2017 are brought up to 2022 by survey and to the end of 2026 by permits and photos. Houses built since spring 2022 have the outline that new houses here usually have on their lot, and the height that goes with their floors. The year is a guess where neither permit nor assessor names one.
- A house with nothing but a permit to tear it down still stands.
- Empty lots: grass or gravel as in the photo of spring 2025; where a new house was allowed in December 2025 or later there is a building site.

### Fences, walls and gates

- Fences, walls and gates: 187 km from the map and by rule, and more at the houses. The rule decides what stands where the map is silent, so a single fence may be of another kind than the real one. Kinds were counted on photographs of 18 front gardens, the share of gardens with a fence is an estimate.

### Parks and playgrounds

- Playgrounds, fields and small squares: outlines, colors of the ground and the places of towers, swings and nets are traced from aerial photos of 2024 and 2025. Heights of decks, colors of posts and the kind of small pieces are guessed. So are tiers and jets of the fountains in Mid-North and Lincoln Central Park.
- Plates of Holstein, Oz, Hamlin and Pulaski follow from the backstops in the photo; bases are 18.3 m apart everywhere.
- The city resurfaces its courts now and then: colors are those of spring 2025.
- The turning net of Walsh Park's quest place stands where the real climbing frame is; the quest itself is unchanged.

### Bucktown

- 2115 and 2129 N Damen, 1950 and 1951 W Dickens, 2022 W Moffat, 1827 N Milwaukee: fronts from pictures, sides and backs guessed, heights counted in floors.
- 1864 to 1870 N Damen and 23 houses built from 2009 to 2017 follow their permits only. Their colors are made up.
- The ridge of the 67 added roofs: from the height of the survey and the width of the house.
- Backs, sides and the insides of porches everywhere.

### Goose Island and Clybourn

- 931 N Halsted is shown as it was photographed in October 2026. Foundry Park is bare and worked on, as it is; where the machines and heaps stand is made up.
- 2240 N Clybourn: the house of 2025 is gone, what is being built there is guessed.
- Clybourn and Southport between Fullerton and Cortland: fronts after street pictures of October 2022, shop names made up for the trade.

### Gold Coast and the towers along the lake

- Lake Shore Drive: the sides of the towers that do not face the lake are guessed from the front. Floors were counted on photos where trees did not hide them.
- 1240 N Lake Shore Drive: the survey has a narrow strip as high as the tower before its middle; it was closed to a shallow bay that the real house does not have.
- The Viceroy: its glass stands flush with the old front, the real one stands a few metres back.
- The Drake: the letters are plain, the real ones are Old English.
- 1000 to 1010 N Lake Shore Drive: the bronze figure on the green wall is a design of our own.
- The searchlight in `game.ts` starts at the mast of the Palmolive Building, at 166 m.

### Lakeview East and Broadway

- Lakeview East, houses after photos of 2008: whatever changed since without a permit is not known. Colors are read from those photos.
- 508 Diversey and 3115 Broadway follow drawings, not the finished buildings.
- 3130 Broadway: the dark wood below is a guess.
- Shrubs, hedges and the exact place of fences in front gardens are ours where a car or a tree hid them.
- Lake View has the new bed tower of Illinois Masonic, Lakeview Landing and nine more buildings of the last years, after photos or their architects' drawings. Halsted from Aldine to Roscoe, Clark from Belmont to School and seven fronts on Belmont are built house by house. 562 houses on side streets have a page of their own.
- Guessed: the look of 3262 N Clark, the brick of 3322 N Halsted, the state of the building site on Sheffield.
- Shop names on these streets are plain words or made up.

### Lincoln Park

- Lincoln Park, whole blocks: the fronts on Orchard, Halsted and Lincoln follow a street camera of October 2022, those on Cleveland, Belden and Sedgwick photos of November 2025. What has changed since is not shown. Heights of floors are estimated from the pictures between the measured ground and roof.
- 531 to 551 W Grant Place, but for 537, are after the drawings of the seller. 2317 N Clark is after photos taken shortly before it was finished.
- 401-405 W Armitage is after drawings and a photo of its shell.
- 2107 N Cleveland, 401-405 W Armitage, 2350 N Lincoln, 1823, 1901 and 2213 N Halsted, and 2317 N Clark are drawn whole; their height is by counting floors.
- Guessed in Lincoln Park north of Fullerton: backs and most sides of the houses made by hand; the door of 2466 N Orchard; the colours of 537 W Drummond; where the shafts stand on the lot at 2600 N Clark; the layout of the pit at 671 W Wrightwood; the finished look of the top floor of 2701 N Clark, of which the photo shows the frame.
- 2452 N Geneva Terrace has no photo: three storeys after its height, kind and colour after the house beside it.
- Pages that say "at the edge of a photo" rest on a part of the front only.
- Shops on Halsted and Clark whose present tenant is not confirmed carry the word of a trade and no name.
- 2503 and 2517 N Halsted stand at the sidewalk after the aerial picture of 2025.
- Lincoln Park west of Halsted: colours and windows of most old houses are after photographs of April 2008. What was painted since is not known.
- Guessed fronts, because no photo was found: 2117 and 1958 N Fremont, 2025, 2051 and 2133 N Kenmore. Only their size, storeys and material come from permits, records and aerial photos. 1943-1945, 2022 and 2053 N Fremont, 2054 N Clifton, 2106 N Kenmore and 2139 N Seminary have guessed colours.
- 1904 N Fremont looks like 2121 N Fremont, a house by the same builder, whose picture its listing shows.
- 2119 N Seminary (permit of February 2026) and 2142 N Seminary (October 2025) are building sites. In the photo from the air of spring 2025 both houses still stood.
- 1800 N Clybourn: torn down by its permits of June 2026; the new shops are not built in the game.
- 2230 N Dayton was a grey stone house here until tonight; a photo of 2024 shows red brick.

### Near North Side

- Near North Side: 515 W Elm is guessed from its frame and its permit. The signs of the shops at 1145 N Wells are invented.
- The works at 1413 and 1415 N Dayton and the store at 645 W Division had permits to be torn down in May and August 2026. They are gone in the game, without a photo that proves it.
- 955 N Larrabee had its permit in March 2026: a fenced building site.

### North Center and Lake View west

- Two new buildings of North Center stand on outlines read from an aerial picture, good to about half a metre.
- The flats at Roscoe and Bell follow a drawing, not a photograph.
- Twelve buildings of 2021 to 2026 follow drawings by their architects, five of them in a color of our choice.
- Fronts of a few frame houses are guessed from records.
- Shops on Roscoe Street and at Clybourn carry plain words such as coffee or cleaners. One restaurant has its own name.

### Old Town

- Old Town: decades on many pages, shop interiors, plants and whatever trees hide in the photos are guessed.
- 22 houses built since 2017 follow their permits only: storeys and masonry are given, colours and windows are not.
- Midwest Buddhist Temple: sides and back, and what stands under the small roof, are guessed.
- The square at Lincoln and Clark is read from the air: heights, plants and the look of the playground are guessed.

### Sheffield and DePaul

- Sheffield: whole blocks of Seminary, Kenmore, Belden, Fullerton, Halsted, Lill and Altgeld after photographs of 2008 to 2026, house by house. Guessed: the look of the building site at Sheffield and Belden; 2236 N Kenmore; the flats at 850, 855, 866 and 874 W Lill and 818 and 832 W Altgeld.

### Southport and Roscoe Village

- Whole houses between Southport and Leavitt: material, color, bay, porch, stairs and side of the door after the county's photo of each address, mostly of 2008. Porch depth, steps, bushes and some door colors are guessed.
- 3542, 3647 and 3714 N Southport: outline and height are measured or in the permits, how the fronts look is guessed.
- The restaurants in the old bowling alley: last source of 2023.
- The church at Damen and Newport: photo of 2008; the back and the side to the south are guessed.

### Ukrainian Village and West Town

- Ukrainian Village: 143 houses, schools and shops after photographs of 2023 to 2026. Guessed: what no photo shows, which is most side and rear walls, and the parts named above.
- Murals, banners and signs are own designs with plain words. The music bar and the shops carry no names of their own.
- Saint Helen School is shown as open. The evidence for that is its license.
- West Town: houses follow the assessor's photographs of 2007 and 2008 where nothing newer was found; paint, awnings and shops may have changed.
- West Town: the place of the public toilet inside the Polish Triangle is a guess, that it stands there is not.
- West Town: 1321 N Ashland follows its drawings, no photo of the finished house was found.
- West Town: the terraces and the hall under the Ally building are simplified, the slope with its stairs to the river is missing.

### Wicker Park

- The back of 1950 to 1958 W North, its ground floor on Damen and the antennas' places are guessed. The turret was measured in one photo.
- The water tower behind 1425 N Milwaukee: its height is measured, its place is read from three photos, good to about 5 m.
- Painted wall at 1537 N Damen, posters at 1460 N Milwaukee and flags at 1530 N Damen are our own.
- Corner towers: heights of the cones are guessed from the photos.

### Wrigleyville

- Wrigleyville is shown as of December 2026: Champions Gate and Founders' Clock beside the ballpark, posts along the curbs, Clark Street from Newport to Byron house by house. Guessed are the exact places of gate, clock and name board, the plaques' words (ours, not the real ones), the front of 3500 N Clark, and the paint of houses whose only photo is from 2008.

### Looked at a second time by somebody else

- 81 houses in North Center and Lake View have a shop front because the city licenses a shop there, December 2026. How these fronts look is up to the rules.
- Theater Wit's front is a guess, and so is the place of the planted walls at Ashland and Belmont.
- Bricks in the pages of Southport and Lake View East were softened together, by a rule, not one by one.
- The order of the shops along Addison and Clark in the block of 2019, and which room stands behind which pane there, at Optima, 3030 and 3115 N Broadway and the Covent.
- Halsted, west side: colours are read from one drive past in low sun; backs and sides are by rule. The heights of 2700 (17.2 m instead of the 22.8 m measured) and 2656 to 2658 (16.8 m) follow the storeys in the pictures.
- 2714 N Halsted: the year 1965 is from the map.
- Lincoln Park and Sheffield: the names over most shops, and the trades on the fronts made by hand, follow the business licences of December 2026. Boards, letters and colours are made up.
- The fourth storey of Saint James School is there since April 2025. Its look is a guess.
- Gold Coast, Old Town, Near North Side: shops carry the names in the city's list of business licences of December 2026. Where in a long building each one is, is guessed.
- 400 Lake Shore Drive is drawn in `skyline/towers.ts`; the plain block of the survey is left out in `skyline.ts`.
- The names over the shops of the main streets are, as far as one was found, those of the city's license list of December 2026. Boards, letters and colours are made up.
- Which old corner shops are homes today follows the county's parcel classes of 2025; their doors and blinds are made up.
- Trades on shop signs follow the city's business licenses of December 2026. A license shows that a business is registered at the address, not that its door is open. Banks, dentists and offices need none and keep the trade of the map.
- Lawns inside closed footpaths: 25 were paved over since the first map.
- Park 598 is drawn after its building site of spring 2025 and the Park District's list.

### Known, and left as it is

- About 200 houses have a permit to be torn down and no proof that they are gone. They stand.
- Many old houses follow photographs of 2007 to 2010, checked against the permits since. Paint, doors and awnings may have changed.

## The morning after

### Homes and stairs

- Homes without a page: which windows, bays, porches and colours they have is drawn by lot, with the shares that houses of the same decade have on the pages. No row of street photos stands behind these shares.
- Front stairs: heights of houses without a photo follow the share of heights on 1,500 pages with one. Where the map leaves no yard the steps are drawn inside the house, at 4,042 houses; about a thousand of them only because they stand at the edge of a map tile. In reality some of these houses have a narrow yard.
- Known: where the yard is very short some front stairs are so steep that one cannot walk up. 44 of 24,322 flights in the city have steps of more than 36 cm. Of 309 that were tried 5 cannot be climbed: 3706 N Kenmore, 164 and 166 W Eugenie, 1620 and 1624 N LaSalle.
- Back porches: how many houses have one, and their colours are guessed; which are closed is on record for most.

### Streets

- Irving Park Road shows its houses as they were in September 2017, with the shops of today where a license names them. 1002, 2053 and 2139 W Irving Park have permits of 2026 to be torn down. They stand.
- Two buildings of 2021 and later on the 1800 block of Western stand on the old outlines of the lots. The balconies of the newer blocks on Irving Park Road are drawn flat on the wall, not cut into it. The upper floors of the house beside the trail step up and down as on the photo of 2023; the number of bays is ours.
- Southport from Webster to Wrightwood, Lakewood from Wrightwood to Wellington and Sheffield from Wellington to Roscoe, 190 houses: front, colors, bays, doors, stairs and fences after street pictures of October 2022; outline and height from the survey. Depth of porches, number of steps, plants and most of the long side walls are guessed, and so are parts of a few fronts behind trees.
- Racine, Ashland, Magnolia and Wayne between Irving Park and North, Belmont, Addison and Western for the most part have no open street pictures and stay as the rules draw them.

### Places

- The bridge at Cortland Street is closed to cars, as it has been since September 2025, for years to come. On foot one gets across.
- 13 houses built since 2017 stood in the city with the height of the shop before them. They have the height of the survey of 2022 now.
- Clark and Division has its two office and apartment blocks, Dad's Park is there, four tennis courts and a pool lie on their roofs.
- Trains push nobody off the elevated tracks.

### Movement

- Whoever stands carries the weight on one leg and no longer leans past it, stops and landings give in the knees, the first step is lifted, a sprint turns in the shoulders. Nobody whirls round any more when they get off a vehicle or climb a wall from the side, and with Space held one hops instead of standing in the air.
- Every gesture of the wheel can be made in two to four ways, one after the other, and also while sitting in the grass, lying down or on a bench. Whoever stands does what fits the place: looks out over the lake, peers into a shop window, looks down the track, catches their breath, and nothing twice within two minutes. Dogs stop at trees and hydrants, and their people wait.
- Left as it is: jogging up steep front steps a knee moves unevenly, by up to 25 cm from one picture to the next. Getting on and off boats is abrupt.

## The afternoon

### Places as they are at the end of 2026

- The state of the places north of Fullerton Avenue is that of December 2026, by permits, licences, the photo from the air of spring 2025 and news. Guessed there: the walls of the Parish Commons, how the two artworks of 2026 look in detail, the street side of the third screen of the Music Box, the builders' yard at Lathrop, the place of Greeley's sign. For about a dozen small churches no word of a change was found.
- South of it the same. The Esquire is drawn as it has stood since 2012, without its marquee; how its curved wall divides into glass and brick is a guess, and so is the look of the two new floors of the Ludlow. Centennial Hall is a building site at street level, as it has been since the summer of 2026. Nothing was found out about Three Crosses, Engine Companies 4 and 22, Saint Hedwig, the Carling and the Marshall.
- Engine 57 and Ogden School follow photos. Of the churches Cornelia Avenue Baptist, Galilee, Seminary Avenue, North Side Baptist and 1754 N Clark, and of the old fire house at 1732 W Byron, only roofs and outlines are proven. The years of eleven churches and schools past the southern edge are from memory.
- Wrightwood between Lakewood and Southport follows pictures of October 2022. Guessed: backs, most sides, what stands in the shop windows. Turner Hall on Diversey and the bowling alley at the river follow single photographs of 2011 and 2022. 3026 to 3036 N Lincoln look as in March 2018. The market at Halsted and Diversey has its name since October 2024, its building is that of 2022.

### By rule, in every street

- Courts of apartment houses: outline, walls and doors follow the map, the garden, the gate and the lamps are by rule. Four-plus-ones are recognized by year, height and number of flats.
- Fronts, awnings, trades and hours of the shops by rule are made up, in shares counted on street pictures of October 2022. What the windows under the names of today show follows from the name.
- Poles in the alleys stand by rule; nobody publishes where they are. Houses drawn by hand get no wire, and none runs where most houses were built after 1985.
- Cars are of twelve bodies, in shares as a street of 2026 has them, by estimate. No brand is meant.
- Trees by streets are trimmed, smaller and airier before shops, with kinds by street that no record names. Beyond 560 m crowns still begin low.
- The holiday lights in the trees hang where the shops stand closest, until January 5 and not on phones. Only for Wells Street is there a source.
- Pay boxes, signs, litter baskets, planters, boards before cafes and speed humps stand by rule; bikeways with posts where the map has them. What a sign says and where it stands is made up.
- Strips of lawn narrower than a foot between two slabs of sidewalk, 107 km of them in the map, are closed when a block is built.
- Police, fire engine, ambulance, plow, garbage truck, school bus, mail, tow truck and sweeper come by rule and by the clock. The road behind a plow does not get clearer, and side streets are not plowed.

### Movement

- Games: hands reach for a ball instead of jumping to it, feet stay where they stand until they step, a shot, a miss, a wait and a good or bad end have several ways each. In volleyball a foot slides now and then after a dive.
- People on the street: in winter they wear quilted jackets, long coats, scarves and gloves, and hands go into pockets. They speed up, brake and turn like bodies with weight, fall in behind each other where it gets narrow, and look over when a horn or a siren sounds. Children run ahead and wait.
- Lions, pigs, wolves and ponies sleep on their side or curled up. Dogs wear coats in winter, squirrels chase each other round trunks, geese sit out the cold, and there are cats in the alleys.
- The jacket a player wears in the cold cannot be chosen. It has the color of the shirt.
- Whoever steps off a roof into a slot between two houses is carried across, also where a tree stands in it. That happens only under open sky, between two buildings, and never through a wall. One such place is left, too narrow for a ladder, at 2326 m west and 2395 m south of the middle of the map.
- A ball that bounced once and went over the edge of a tennis court on a roof froze the game for good. It had done so since December 24.

### Loading

- Every part of the city is a file of its own, fetched before the first block that needs it. A file that never comes ends in houses by the rules after 12 to 45 seconds. This was tried in Chromium, also without what Safari lacks, but never in Safari or Firefox themselves.

## The second round of late December

### Places

- About 5,000 more buildings have a page of their own, nearly all of them after the records of the county, permits, the survey of heights and the picture from the air of 2025, without a photo of the front. Year, flats, height, outline and the color of the roof are real, storeys mostly. Brick, windows, bays, balconies and doors are what a building of that year and size has here. Each page says what it rests on.
- Drawn whole the same way, with fronts made up for their year and use: about 350 blocks of flats, halls, stores and storehouses in Lakeview West, West Town, on Elston and Clybourn and in the north; the new blocks on Western, Damen and North in Wicker Park have floors, flats and garages from the permits.
- Guessed: the substation on Clybourn, Costco, Menards and Jewel but for their plans; the Belray but for its arches and glazed brick; Park West's front and canopy; the north side of De Diego and the street walls of St. Aloysius; the bank at North and Clark but for its west side; the height of 1237 W Division; the look of 1540 N LaSalle. The dealer of cars at 1561 N Fremont follows its outline and the licences.
- 750 W North stands finished and 3600 N Southport is a building site; how far both are is a guess. 1840 N Marcey still stands, though two towers are approved there. What stands behind the glass of new blocks is invented.
- About 700 homes that the map still dated from the house torn down before them have the county's year.

### Below the ground and the bridges

- Every crossing below the Drive that the map has is built now. Twelve paths for walkers and bikes run below the Drive, LaSalle Drive, Stockton Drive and the platforms at Clybourn, and the road tunnel at Oak Street has two lanes. Inside, the paths look alike, after a single photo; their depth is worked out from both ends. Cars use the road tunnel, people and dogs ten of the twelve paths. Two bus stops at Division Street, where stairs go down, are left out.
- Walls, beams and lamps below the Drive, the Kennedy and the railroads are drawn as such bridges are built, not after pictures of each. Which of the two tunnels at LaSalle Drive has the murals is a guess, and the murals are our own drawings of the real subject.

### By rule, in every street

- The color of 58,000 roofs is measured in the picture from the air of 2025. Which roof has a deck is guessed from how busy it looks there.
- Trees come from the survey, but step aside: to the curb, out of walls, steps, doors and drives, out of back porches into the yard. About 4,000 of 131,000 found no place and are gone. From 560 m on, 320 on a phone, they stand where the survey has them.
- Fences end at houses, steps, trunks and poles, front walks are one sheet from the last step to the sidewalk, curbs dip at alleys, drives and crossings, and 370 signs, racks, lamps and hydrants stand beside the place where the map has them.
- Houses since 1945 are put together in seven ways and houses before it have round towers, high bays and crests, in shares judged by eye on a few dozen street pictures.
- A garage has one car door toward the lane. 276 back stairs have no room to come down beside the porch and end below it.

## The finishing round, December 30

### Fronts after street pictures

- About 9,500 of the 22,000 buildings that have a page of their own say that they rest on a street picture, most of them from 2023 and 2024, some from 2016 to 2020. 5,700 of these are houses in rows: somebody read storeys, wall, bay, door, porch, windows and roof off a picture, line by line, and a script made pages of the lines.
- How true they are was counted. Photo, the game before this round and the game after it lay side by side, the last two in an order drawn by lot, for 118 such houses in North Center, Old Town and DePaul: the new one followed the photo more closely 105 times, the old one 5 times, 8 times there was no difference. That is a count of houses with a picture, not of the city, and closer is not right: a strict eye still calls 15 to 22 of 40 of them clearly different or another house. Most often the porch, the color of the wall or the roof is off.
- A camera's place is off by up to half a lot, on some drives by a whole one. Where that was not certain the house was left alone, but some pages will stand one door too far.
- The southwest has fewer pictures, many of them from 2018 and 2019 and seen at a slant. About 1,900 houses in Bucktown, on Goose Island and west of Halsted have none.
- 268 large buildings have a page after records alone. It is a likely front for their year and size.
- 404 pages in Lincoln Park and on Goose Island rest on photos in listings of real estate, 25 on the text or record of one; they are from an earlier round. What they carry over are facts of the front, no picture and no text.

### By rule, in every street

- The shares of ordinary houses, old and new, were set after 493 fronts on street pictures, nearly all of them on the north side.
- The number of windows side by side follows the picture on about three homes in four that have one; homes without a picture get it by lot after 1,900 counted fronts.
- Porches are as wide as they are built here, those of brick have a closed parapet. Some have no room for their stairs and stay small.
- Shops have 1,372 invented names, none twice within 600 metres. None of them is in the city's list of active licences. The hours of light in shops, homes and schools are guesses.
- One sidewalk is known to be narrower than a metre without a way round, at the pier of The 606 on Wood Street. 65 fronts step back from the curb, by a metre at most places; no picture proves that the front was wrong and not the curb.
- The columns of the L hardly stand in the lanes of alleys any more: 300 were set beside them, 173 are left out, and nine at the ramp of the Red Line stay, because a train runs where they would go.

### Loading

- To start takes 13 MB on a phone and 14 on a computer, 18.5 and 19.3 before. The city around the map comes in parts, its lamps and cars when it gets dark.

## The trailer

88 seconds, 29 shots, made by the scripts in `trailer/`.

- Every shot was filmed picture by picture from the running game. The smoothness of the film says nothing about the
  frame rate on a real computer.
- Moments were chosen and timed: the pitch and the hit at Wrigley Field, the fish, the basket. The game did the rest.
- The shot of the green door was filmed at dusk and made lighter in the cut.
- Two shots run faster than the game: the traffic in the time lapse 3 times, the goat 1.55 times as fast.
- A few sounds were moved by up to a quarter of a second or made louder, so that they fit the picture and can be heard over the music.
- The music is made in code, like the sounds. It was measured, not heard.
