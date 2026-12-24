# Builder "ballhawk": home runs on Waveland Avenue, and Strikeout at a painted box

Two new games. Read `.v2/README.md`, `docs/building.md`, `w2-baseball.md`. Both stand on its shared parts in `src/landmarks/baseball/` (flight, swing, moves, cues, `catch.ts`, radio): take them from its branch, change them only together with "baseball".
`w2-baseball/model.ts` has the batters and pitches of Strikeout (`Hitter`, `THROW`, `hang`), `moves.ts` the bodies (`overhand`, `catchHigh`, `catchBig`, `dive`, `scoop`), `fields.json` the measured walls.

# Ballhawk

Regulars stand at Waveland and Kenmore on every game day. They do not run fast. They listen to a radio, watch the people along the back wall of the bleachers, and know where to stand. That is the game: hear it, read it, get under it.

## A round: nine balls, one an inning, about 90 s

A folding chair, a radio, a spare glove: "Pick up the glove". Balls are real launches in the live wind, flown through `Park`: 104 to 118 mph, 24 to 36° up, pulled to this side; draw ahead of time until one comes down in the zone of the place. They stay up 5.4 to 6.6 s.

| second | what one gets |
| --- | --- |
| -2.5 | the murmur of the radio, now and then a line: "A lefty up. Visitors." |
| 0.4 | the crack, dull, from the plate |
| 0.6 to 1.8 | the roar grows; for one ball in four it dies in a groan: caught at the wall |
| 1.2 | six plain figures at the rail behind the bleachers turn round and point, right within 4 m |
| then | the ball in sight, with a trail; its shadow once it is over the street |
| last 2.2 | a ring closes on the spot (radius 1.1 m), 0.12 s later with every ball |

**Where to stand is the skill.** Measured: 8 m from the wall the ball shows for 1.3 to 2.7 s, at the corner 2.9 to 4.3, up Kenmore 3.8 to 5.2. Stand back and run in.

## Catching

- Within 1.1 m when the ring closes one catches it. Space in the last 0.35 s reaches 1.2 m farther: stretch, leap or dive (1 s to get up). Too early closes an empty glove for 0.8 s.
- On the fly 3 points, after one hop 2, picked up 1. It bounces high off the pavement, among parked cars and front steps. Crowns slow it and drop it straight down, a car roof booms and its alarm goes, under a car it takes a second of fishing.
- Two regulars play along (5.2 m/s, 0.9 s after the ball shows). They leave you every fly within 3 m of you, and tip the cap.
- Two of nine are the visitors' (the radio says so, the park groans). Catch one and the bleachers chant: hold Space, let go when the ring closes. Over the wall is 2 points and the loudest cheer; a bad throw comes back. E keeps the ball. Nobody says anything, which is worse.
- From 10 to 15 h in clear weather the sun swallows the ball for 0.4 s, except for those who wear sunglasses.

## Movement and camera

Always at running pace. The camera is 3.6 m behind; while the ball is up it tips so that figure and ball are both in the picture (lens to 78°), and comes down to the ring in the last 0.8 s. It turns at most 60°/s, so that keys keep their meaning. After a catch one second from the front, then the ball goes into the bucket.
During a round the street is closed: sawhorses at both ends, no traffic (`street/traffic.ts`) on `w1088129614` (Waveland) or `w1088129615` (Sheffield), at most eight parked cars, all to be vaulted.

## Places (record `hawk`: 12, 19, 26 of 31)

| place | start x, z | balls come down in | its own |
| --- | --- | --- | --- |
| Waveland and Kenmore | -463, -3236 | x -505 to -438, z -3262 to -3221 | the classic; long ones go up Kenmore |
| Sheffield Avenue | -354, -3150 | x -367 to -338, z -3180 to -3105 | lefties, trees, in sight 1.2 to 3.3 s |
| Left field bleachers | -480, -3217.5, up 12.95 | x -496 to -440, z -3221 to -3208 | 94 to 108 mph, bare hands, benches, fans who reach too, the basket |
| Lincoln Park | 586, -3465 | within 26 m | the big soft ball hit from field 1, 3 to 3.6 s up, lake wind |

# Strikeout

Chicago's schoolyard game: a box painted on a brick wall, a rubber ball, one batter, no bases. Here one pitches.

## The yard

The box is 0.52 m wide, 0.48 to 1.12 m high, with an X, flaking, older ones showing through. Around it a bay with bricked-up windows (3.4 by 2.6 m, 4 cm in front of the wall), mesh over the windows beside it. A line 13.7 m out, chalk arcs at 18, 34 and 48 m marked 1B, 2B, 3B; the fence or the far curb is a homer. `clearing` for the trees in front.

## One pitch, about 4.5 s

1. **Pitch**: F goes through heater 0.56 s, let-up 0.80, curve 0.72 (drops 0.5 m), slider 0.64 (breaks 0.42 m); the name stands on the button. Digits 1 to 4 too.
2. **Spot**: keys or stick put a chalk dot on the wall, absolutely: 0.42 m to each side, 0.30 to 1.30 m up.
3. **Throw**: hold Space, the wind-up runs, a ring closes on the dot in 0.95 s, let go at the moment. Up to 20 ms off it goes where it should; beyond that it hangs: slower, and drawn to the middle by up to 80 %.

**The batter remembers.** They expect a mix of the last pitches, 0.55 of the way to the newest, in time and place; what they see on the way corrects 5 % more with every batter, 75 % at most. So the same pitch twice gets hit, slow after fast gets a swing at air, a ball off the corner with two strikes gets chased. The first are kids who swing at anything, the tenth is somebody's uncle. Hint after the first hit: "They had seen that one. Slower, or somewhere else."

**In play**: a ball back at you brings a ring; Space within 0.16 s, in the air or after one bounce, is an out. Otherwise the arcs count and ghost runners walk. Four balls are a single. After three runs it is over.

The ball rolls back from the wall to your foot: scoop, look in, go. Each strikeout is chalked on the wall as a K, mirrored for a batter who only watched. The row of Ks is the score.

## Camera and sound

3.4 m behind the pitcher, 0.9 to the right, 1.75 up, lens 30° (upright phone 5 m, 27°). On contact cut to the wall, 3 m beside the box, 2.2 up, looking out: the ball flies over the pitcher across the arcs. Rubber on brick thocks and echoes, mesh rattles, a school bell on the hour.

## Places (record `strikeout`: 4, 8, 11)

| place | box x, z, wall faces | its own |
| --- | --- | --- |
| Prescott School, 1632 W Wrightwood | -1583.6, -1001.8, 89° | red brick, 88 m of room; off a parked car is an out |
| Mayer School, 2250 N Clifton | -628.8, -317.2, 269° | a courtyard: the side walls are in play |
| LaSalle II, 1148 N Honore | -1997.7, 2004.4, 269° | the biggest yard, wind |
| Nettelhorst School, 3252 N Broadway | 409.7, -2387.2, 179° | small: across the street is gone |

# Both

- W A S D, arrows, left thumb, left stick: run, or the spot. Space, A, the big button: reach, throw. F (RB): pitch. V view, E leave. All in `keys`; `body.playing` hides the rest.
- Result card (`src/ui/card.ts`, shared by all games): score, medal, best, the street or yard from above with a mark for every ball. Space again.
- Quests: "Glove work": five on the fly in one round. Secret "Return to sender": throw a visitors' ball back over the wall. Secret, only if all else is done, "It takes a smaller ball": after dark at home plate, for those who know the driving range, "Tee it up" (`lawn/drive.ts`, driver) at the hand-turned scoreboard. No baseball has ever hit it, a golf ball did in 1951; tried: a clean driver of ours does.

# Proof

Headless: 200 balls at every place come down in its zone; medians in nine balls: a bot that waits for the ring 12 to 15, one that starts when the ball shows 15 to 24, one that follows the people at the rail 25 or more; nobody gets stuck between cars or benches; the street opens again after leaving at any moment. Strikeout (`odds.sim.mjs`): only heaters down the middle 0, any pitch to the corners 3 to 5, thinking 5 to 9. Same at 30, 60, 144 fps and with every input; old saves.
Browser: one ball as eight pictures per place, day, night, snow, phones both ways; a strikeout, a hit across the arcs, the card. At most 12 people, 15,000 triangles, six draw calls more than the street has.
Order: `catch.ts` and Waveland, Strikeout at Prescott, then the other places. Drop places before polish.
