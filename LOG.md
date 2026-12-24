# Log

What was built at each stage, how it was tested, and what is wrong or approximate.

## Data

| Source | What it gives | Date of the data |
| --- | --- | --- |
| OpenStreetMap (BBBike Chicago extract) | Streets, paths, parks, water, most buildings | 19 Dec 2026 |
| City of Chicago building footprints | Storeys, year built, missing buildings | Last updated Aug 2015 |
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
- Here and there a curb has a hole the size of a hand, for example across the street from the Biograph Theater.
- The surveyed ground has holes beside some bridge ends. 36 plates of pavement cover them. Their outer edges have no railing.
- Traffic signals all share one 60-second cycle.
- Depths of the lake, river and harbors are made up. Beaches shelve, everything else drops off.
- The pedestrian tunnels under DuSable Lake Shore Drive are not modelled. Use a bridge or a crosswalk. Where a path dips
  toward one, such as at the Chess Pavilion, the edge of the pavement is ragged.
- A railing can block the point where stairs meet a footbridge. You can jump it.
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
- Coming back to the game puts you on the ground, even if you left it on an L platform or a roof.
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
- No photographs were used. Outlines and heights are measured. Colours, ornament, signs and most interiors come from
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
- The beach season is June to September by date. Volleyball courts stand only near the beach house.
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

## Version 2: the city goes on past the edge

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

## The trailer

88 seconds, 29 shots, made by the scripts in `trailer/`.

- Every shot was filmed picture by picture from the running game. The smoothness of the film says nothing about the
  frame rate on a real computer.
- Moments were chosen and timed: the pitch and the hit at Wrigley Field, the fish, the basket. The game did the rest.
- The shot of the green door was filmed at dusk and made lighter in the cut.
- Two shots run faster than the game: the traffic in the time lapse 3 times, the goat 1.55 times as fast.
- A few sounds were moved by up to a quarter of a second or made louder, so that they fit the picture and can be heard over the music.
- The music is made in code, like the sounds. It was measured, not heard.
