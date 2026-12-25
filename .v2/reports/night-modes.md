# modes: a body that meets a thing

Looked at first: 30 strips of climbs, jumps, stairs, getting on and off, rides, seats, swimming. The worst, in the order in which they were mended:

1. Whoever sits freezes: on a bench only the head moved, on the seats of `kit.sit`, the halls and Wrigley nothing. Now `src/anim/rest.ts`: six ways to sit, four small things in between, weight that shifts, eyes that wander when the player does not look around. Hands or feet that belong somewhere stay. Through one's own eyes the head stays where it is.
2. One vault, always to the same side. Now four by pace and height (hand on top, both hands and knees through, hurdle, one leg after the other), left or right.
3. Up a wall, a step, a fence always with the right leg. Now either, and out of the water mostly with a knee on the edge first.
4. One way onto each vehicle. Now two for bike, scooter, moped, goat, jet ski, boat, swan, hot dog, hovercraft, up and down.
5. Riders at a light or on a long straight way did nothing. `src/game/ride/habit.ts`: look around, over the shoulder, roll the shoulders, shake out a hand, a hand on the thigh, tapping fingers. Back on the bar within a quarter of a second.
6. The crawl at every speed. Now a breaststroke, and the crawl with Shift.
7. One way down on a bench and up again. Now three and two.
8. Hands hovered 5 cm over the thighs in the moves for sitting down (also passengers of the L).
9. A ladder was climbed with a stiff trunk. Hips and shoulders go along now.
10. The strip `scene:ladder` was broken; new strips `kong hurdle astride pullknee stepleft overleft crawl swimfaster`, `ride:bike:on2`, `off2`, `atshake`, `onwayshake` and so on.

Paths, times and reach of climbs are unchanged: the variety is only for the eye.

Suites: bodies (new) 13/13, riding 17/17, figure 16/16, made 32/32, moves 8/8, company 9/9, riders 14/14, guests 8/8, seats 5/5, swing 20/20, over-gates 3/3, benches 14/14. Browser: ride 21/21, walk 7/7. `rides` failed once in two runs (a parked city bus moved 0.3 m in one frame), and passed in the one run of the old commit. Nothing here touches where vehicles stand, but the cause was not looked for. `free` was not run.

Weak, or not done:
- Jumps and landings on foot are gait's (f36e6497 on `claude/v2-night-gait`). That commit merges with this branch without conflicts; tsc, `bodies` and `riding` pass on the two together.
- Sports: 26 scenes of ball games, bat, golf, bags, fishing were looked over by numbers and 14 on strips. They are sound, but for volleyball: heads went back by up to 77 degrees under a high ball (mended, volley 26/26). The foot that slid when somebody got ready for a set or a pass is mended for the most part, see below.
- After a drive in golf the arm touches the head by 3 cm. Stairs were not touched.
- Up a step of about 1 m the leading foot goes very fast, because the climb takes half a second.
- Boats, swan and hovercraft: the second way is the other foot first, no more.
- `strip.mjs` draws the goat turned by 90 degrees under its rider. In the game it is right.

## Second hand-in

- **Landing after a fence**: the figure was handed to the engine as if it stood there already. Now it comes down with soft knees and with its falling speed, sinks, and rises into the first step (`night-modes-landing.jpg`, before above, after below). The foot that slid 19 cm after a vault does not any more. In the game the player is in the air for one more picture; paths and times of climbs are the same.
- **Step up of 1 m**: the knee goes up in front instead of out to the side. The foot is as fast as before, that is the half second.
- **Carrying** (10 scenes): what was held hung still in the air while the body went up and down behind it. `src/anim/burden.ts` lets it go with the steps, a little late: lawn chair, food at the wieners, food on the fourth of July. Things on the table and in the milk scene were sound. The turn down to a basketball took one or two pictures, now about 0.2 s.
- **Cost**, microseconds for one update of the figure, tight loops, fastest of 60 rounds, three runs each, 7ce5f5f3 and after: standing 9.1 and 9.1, walking 10.2 and 10.3, swimming 11.1 and 11.6 (+4 %), bench 10.35 and 11.3 (+9 %), bike 14.0 and 14.35 (+2 %). Rounds in which a rider does something by themselves are not in these numbers, because the fastest round counts. Only the player has any of this.
- **`free`, the swimmer at -639.6, 876.1**: 48 swims from there in all directions, slow and fast, with and without Space, end at the same places on both commits, 31 of 48 ashore within 25 s. Climbing out was not changed by this branch.

Suites on this branch together with gait (ec66ea07) and the common branch (3e0286db), tried in a throwaway worktree: bodies 14/14, riding 17/17, rides 11/11, figure 16/16, july 35/35, wardrobe 11/11, over-gates 3/3, swing 20/20, seats 5/5, volley 26/26. On this branch alone: hoops 12/12, and in the browser jobs 15/15 and wieners 18/18.

**`figure`, "run to fly 31 cm"**: found and mended. A change between two poses asked in every frame whether both feet are near the ground, and lets a foot take a step if so. Under the jetpack the legs sway; with some starts of that sway the foot came near the ground in the middle of the change, and jumped from the straight way to the step. 9 of 800 starts did it, for example at 18.18 s. Now it is settled when the change begins (`between` in `solve.ts`; `avatar.ts`, `people.ts`, `courts/puppet.ts`). Worst case in the same sweep: 7 cm instead of 31. The suite tries 400 starts for walking and running, in two phases of the stride; without the mend it fails every time. The first mend had a gap: which foot steps first was still decided in every frame. With the stronger sway of the critic (78aec6e6) that came to 33 cm. It is settled at the start now, too: `figure` 16/16 on both together.

**Volleyball, the foot that slid into a set**: it was no slide of a standing foot, but a step taken wrongly: up to 39 cm in 5 pictures, 2 cm above the sand, because lift and way of a foot ran at different times, and all of it in a tenth of a second. Now each foot goes up, across and down in its turn, higher the farther it goes, in a quarter of a second; hands are up as early as before. Who brakes out of a run into a pass had a foot jump by up to half a metre in one picture: gone. `volley` counts pictures in which somebody who stands moves a foot fast and flat: 46 before, 6 now (limit 12), most of them single pictures as a throw begins; these are not mended. In film strips the measure still names up to 10 cm in a set and 22 cm in the run-up to a hit. Diving for a ball one skids over the sand on purpose.

## Third round, from the common branch at b6893fa6

Sheets, before above and after below in each pair: `night-modes-throws.jpg`, `night-modes-rides.jpg`.

**Throws, swings, casts.** What was frozen, and what is there now:

| | Before | Now |
|---|---|---|
| Stones | in the lunge until the last hop, over 2.5 s | up after 0.6 to 1 s by way of the knee or at once, then looking after it in one of three ways; taken in two ways each when good, bad, close to the best |
| Golf, full swing | the club over the shoulder until the ball lay | held 0.35 to 0.8 s, after a clean hit 0.75 to 1.2 s, then the club comes down the way it went; three ways to look after the ball, two to be glad, two not to be |
| Bags | the hand in the air until the bag lay | after half a second the hand guides the bag or goes to the hip; two ways when good, two when bad, one at the edge of the hole. The regulars too |
| Basketball | the arm stood still until the ball was there | it sinks a little; off the iron the hands go to the head, now and then a fist or both arms after a good one, from far away more often |
| Fishing | nothing moved after the cast | no two casts alike, from over the head to low at the side; five small things while waiting |
| Batting | four endings, but one way to wait for the pitch | three ways to wait |
| Tennis, volleyball, putting | sound: up to nine reactions by how it went | left alone |

**Riders** (`src/game/ride/sway.ts`, for all vehicles at once): forward over the hands when it brakes, shoulders into the curve, a look over the shoulder before one turns off or sets out, not every time, and shoulders that come down at a stop. A foot goes down at a stop as before. On the scooter it is still the least one sees.

**Jetpack**: the falling speed was only kept in mind on foot, so every landing was one of 1.5 m/s. Now it counts: from 1.5 m up the hips go down to 81 cm, from 13 m to 65. Off the ground with a push of both legs, the knees come up when one turns round, legs swing out to the side, one foot ahead when coming in fast. Falling without the jetpack is gait's and was not touched.

**Checks**: `bodies` has three more: nobody stays in the finish of a throw until it is decided, it is taken in at least six and five ways, and the knees give by how fast one comes down. No check was changed or weakened. New strips: `fishwait`, `ride:jetpack:reverse aside landsoft landhard landfast`.

**Cost** against b6893fa6, tight loops, two runs each: flying 20.7 and 20.6 microseconds, bike 23.1 and 23.4, bench, swimming, standing the same.

**Suites** after merging the common branch at b4a102b8: bodies 17/17, figure 16/16, riding 17/17, stones 19/19, bags 9/9, golf 20/20, lawn 12/12. Before that merge, on the same movement code: hoops 12/12, batting 25/25, ballpark 18/18, tennis 9/9, steps 114/114, landings 6/6, angling 11/11, fishing 18/18; in the browser ride 21/21, golf 13/13, lawn 13/13, hoops 17/17, fishing 34/34. `riding` failed once on its time limit alone, 1.23 ms instead of 0.6, while other suites ran beside it.

For LOG.md:

> People who meet things: six ways to sit and small things in between, four vaults, either leg first, two ways onto nine vehicles, something to do at the lights, a breaststroke, landings from a fence that give, loads that go with the steps, throws that run out and are taken in more than one way, landings with the jetpack by speed. New suite `bodies`.

Pictures: `night-modes.jpg` (new ways), `night-modes-seats.jpg` (80 seconds on three seats, before above and after below).
