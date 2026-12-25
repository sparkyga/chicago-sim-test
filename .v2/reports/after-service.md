# Service

Sheet `after-service.jpg`: the nine vehicles from the front and from behind (police, fire engine, ambulance; plow, garbage truck, school bus; mail, tow truck, sweeper), then a plow in snow, a fire engine at night, the garbage truck in an alley.

## What is new
- Nine vehicles with bodies of their own (`src/landmarks/street/rigs.ts`), 428 to 840 triangles, all in one draw call, nothing while none is there. The police car is the big sport utility of traffic with a white coat, a blue band and checks.
- When they come (`service.ts`): plows while it snows and as long as snow lies, two at most, day and night; garbage truck Monday to Friday 6 to 14, only in alleys; school bus on school days, 7 to 9 and 14 to 16:30, not in the holidays; mail Monday to Saturday; sweeper on weekdays from April to mid November; tow truck and police car now and then. No mail and no garbage on Christmas and New Year.
- A call: every four to eight minutes a fire engine, an ambulance or a police car with lights and siren. Cars ahead pull over where the block is long enough, those that come towards it slow down, nobody drives into its junction, and whoever stands before it at a red light goes over it once nobody comes. It does the same itself, slowly.
- The garbage truck finds its alley by itself: 47 m or longer in the tests, tried with the whole body before it comes, always with 85 cm free on one side. It drives a few metres, stops, packs with the blade, drives on, stops for whoever stands before it, and goes when nobody looks.
- The plow throws snow to the curb and salt behind. Beacons flash with a halo, after dark with a pool of light on the road.
- Sound: a siren up and down once in four seconds, soft, up to 420 m; the scraping of the plow, brushes, the engine and the press of the garbage truck. All through `audio`, so off with the setting, and muffled indoors.

## Decided
- They count among the cars there should be, so there are not more vehicles than before.
- Long ones keep to streets with bus lines, because only there two of them can pass each other. So plows clear the main streets and not the side streets.
- Words: POLICE, FIRE, AMBULANCE, STREETS, SCHOOL BUS, MAIL, TOWING. No emblem, no number, no name.
- Looks rest on: Wikimedia categories "Automobiles of Chicago Police Department", "Ambulances of the Chicago Fire Department" and "Fire engines of Chicago" (contact sheets); for the light blue of the plows, what the web search showed. The other bodies are drawn from general knowledge.
- `StreetLife.service.siren` is the vehicle on a call, or null. While there is one, walkers within 45 m hear of it (`doings.notice` of people), as soon as that is there.
- Lines outside my files: `life.ts` (seven places), `cars.ts` (one more batch), `traffic.ts` (`big` instead of "is a bus" where length counts, `siren`, `pushed`, `wary`, `yields`). `bodies.ts` is unchanged.

## Numbers
- One vehicle in the picture at night: 856 triangles and 2 draw calls more (76 to 78), with shadows on.
- Fire engine on a phone (iPhone 13 in the test browser, Clark and Addison, no shadows): noon 83 to 84 calls and 759 k to 760 k triangles, night 85 to 86 calls and 729 k to 730 k. One call and about 850 triangles more in a moment between two flashes; the halo while the lamps are lit is one call more. Triangles and calls only, no frame rate: the browser here draws in software.
- Ten streets with `cost.mjs`, before and after: 1276 k triangles on average both times, the same draw calls everywhere. That tool runs without cars and people, so it says that the city itself is unchanged, not what a vehicle costs.
- After the merge with alleys: service 17/17 (new), traffic 15/15, riding 18/18, crossing 5/5, data 17/17. Before the merge: street 10/10, street-player 6/6, traffic at 20 places 15/15, in the browser street 20/20 and shaders 3/3. After it phone 59/59.
- In tests a vehicle on a call makes 11 to 15 mph on average and stands 16 to 34 % of the time (five runs of the last rule).

## Weak
- `street` depends on its dice. One earlier run of mine failed "nobody walks through walls" at -1177,-3105 (Southport). The map before my work has a wall reaching over the walk there (walk 18526, from z -3018 to -3199), so this is not from the vehicles, but it is a real fault. The old state fails with the same dice at another place: "wheels are on the ground" at 1160,-2055.
- The limit in the new suite for a siren that stands still is 60 s, one round of the lights. I began with 40 s, which was a guess; at six corners one stood for 43 s.
- The garbage truck has no crew and lifts no carts. It appears and goes away in the alley, it never turns into the street.
- The street behind a plow is not cleared: snow on the road is the same everywhere.
- The school bus does not stop for children, the mail truck parks only in the second row like other deliveries, the tow truck tows nothing.
- I have not listened to the sounds, there is no loudspeaker here. Levels are set by comparison with the horn and the tyres.
