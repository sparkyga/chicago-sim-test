# Builder "july": One car length of July

One sits down in the lawn chair of the quest "Dibs", in the snow, and July goes out from it like a ring. In July it is January. Start after `.v2/briefs/w3-kit.md`, `.v2/briefs/w3-switches.md` (`g.patch`, `g.spell`), `street` and `acting`.
Read `.v2/README.md`, `docs/building.md`, those two briefs, `src/landmarks/jobs/dibs.ts` (all of it), `src/render/people.ts`, `.v2/reports/figure-2.md`.

## Where, when, how found

The parking space on Newport Avenue, (-1040.85, -2708.48), `SPOT` in `dibs.ts`. Any hour, weather and season. Two and a half minutes, again as often as one likes.
It exists once `dibs` is done: then the quest is added to the journal, with a pin, so there is a reason to go back.
From the sidewalk one sees a square of grass under the chair, 1.5 m wide, with a dandelion, in the middle of the snow (or of bare asphalt), and hears one cricket: `g.patch` at r 0.8 while the player is within 80 m. In the warm months a snow shovel leans on the chair, and the square is snow that does not melt.
Seven more spaces are kept free of parked cars for good (`clearing`), and all winter each is saved by a thing: north curb x -1067, -1054, -1028 (z -2708.3), south curb x -1071, -1058, -1040.6, -1028 (z -2701). Kitchen chair, piano stool, ironing board, two cones with a plank, stroller, beach recliner, bar stool. In summer they stand on the porches.
The old prompt "Move the chair" stays and is joined by "Sit down".

## What happens (seconds)

| | |
| --- | --- |
| 0 | You sit, facing the street. Snow, your breath. A drop falls off a gutter. Another. |
| 4 | The ring goes out, r 0.8 to 60 m in 14 s, slow at first. Asphalt gets dark and dry, snow slides off the cars, lawns turn green, trees leaf from the bottom up. The spell brings ten past eight on an evening in July with it. |
| 9 to 17 | As the white passes each saved space somebody sits there, in the thing that saves it, as if they had been there all along: twelve neighbors, feet on the asphalt, paper plates. That is what the chairs are for. Nobody ever told you. |
| 19 | The first firefly. Eddie, next to you, in shorts and snow boots: "You are the one who put the chair back." |
| 25 | "I shoveled this spot on the second of January. My wife said, Eddie, that is enough. I did not think so." |
| 32 | "Under the snow was ice. Under the ice was the street. Under the street was grass, and under the grass was July." He looks up and down the block. "We do not tell the city. They would put a meter on it." |
| 42 | "Burger or hot dog?" Then "Ketchup?" (Yes / No). Yes: the crickets stop. All of them. Twelve faces. Three seconds. "On the burger," says Eddie, for you, and it goes on. On a hot dog he only shakes his head. |
| 52 to 128 | Nothing in particular; see below. The light goes, very slowly. |
| 129 | One snowflake. Everybody looks up. "It does that," says Eddie. "January wants the spot back." |
| 133 to 146 | They fold their chairs without hurry. The white comes in from both ends of the street, house by house, and stops at your feet. |
| 148 | You sit in the snow with a popsicle in your hand. The notice has the real temperature: "It is 19 degrees. It will keep." Above freezing: "It is 41 degrees. Eat faster." |

For two minutes after getting up every step leaves a green print with a daisy in it, and behind you it snows shut.

**Nothing in particular**: six out of ten, each 8 to 15 s, wordless, seen from the chair without turning more than 60°. A sprinkler. A dog that runs through it, looks surprised, and runs through it again. A child on a bike with a playing card in the spokes. The organ from the ballpark, 700 m off. An ice cream truck two streets away that never comes. Somebody's radio, eighth inning. Two who play cards on the ironing board. A baby asleep on a very large man. Sparklers. All twelve swat the same mosquito, one after the other, down the row.

**In summer** everything the other way round: frost goes out, the sprinkler freezes into a fountain, the child comes back on a sled, the same twelve in parkas with steam over their cups, the same dog. Eddie: "In July I miss it. Do not tell my wife." At the end a slush in your hand.

**Later visits.** One of six lines instead of the story: "You again. Good. Hold this." (a plate) / "The ironing board is from her mother." / "Somebody parked in it once. In 2011. We do not say the name." / "It is always this evening. I checked." / "My wife knows. She sits over there." (she waves) / "Same time tomorrow? It is a figure of speech."

**Controls.** E sit and get up (the ring closes in four seconds, whenever), answers as always, look round, V from across the street. On phones: Get up, View. Nothing to fail.

## Journal

`{ id: 'july', name: 'One car length of July', xp: 300, x: -1041, z: -2706, look: [-1041, -2709], what: 'Something is green under that chair on Newport Avenue. Sit down.' }`, added when `dibs` is done. `music: 'none'`; `g.claims.take('newport', 'july')`.
Clothes: "Shorts and snow boots" (`bottom`). News: ad "PARKING SPACE, one car length. Not for sale. Do not ask what is under it." head "IT WAS WARMER ON NEWPORT. NOBODY WILL SAY WHY."

## To build

Twelve people with seats and small habits (leaning back, plate on the knee, fanning, laughing at something we do not hear, one asleep); the seven things; grill with smoke, sprinkler, dog, bike and sled, fireflies (30 points), sparklers; food in hand from `wieners/food.ts` (`Carry`); prints; sounds: crickets, gutter, sprinkler, card in the spokes, truck jingle far off, screen door.
There already: chair, note, heaps of snow (they belong to the patch), `show`, `Cues`, `talk`, ring and hour.

## Traps

- The ring carries it: its edge must be beautiful in the first ten metres, seen from the chair. From above one sees that the rest of the city stays white, and that is fine.
- Nobody but Eddie speaks, no speech marks, plain clothes, nobody looks at the player for longer than a second but in the ketchup scene.
- If two of the twelve sit alike the picture is dead.
- No traffic enters the block meanwhile; walkers pass on the sidewalk.

## Prove it

- Headless: with and without `dibs`; up at every second; teleport, menu, vehicle, night, storm, season change during it; ten times in a row; both versions; the chair is where it was; an old save with `dibs` done gets the quest at once. Cars never park in the seven spaces. `jobs`, `street`, `sidewalk`, `neighbors` still pass.
- Pictures from the chair at 2, 8, 14, 20, 50, 90, 131 and 148 s in snow at noon and at 11 pm, phone both ways, summer version; the block in January without the show. Strips of the twelve.
- At most 45,000 triangles and 16 draw calls more; nothing when it is away.

Order: ring and hour, the twelve, Eddie, the ending, small things one by one, summer version, prints. Leave out from the end.
