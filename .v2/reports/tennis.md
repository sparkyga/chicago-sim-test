# Tennis, and pickleball as its small brother

Branch `claude/v2-tennis`. Two pictures beside this file: `tennis-strokes.jpg` (version 1 on top, below it the new strokes with the same camera), `tennis-places.jpg`.

## What there is now

- **The stroke.** Hold Space: feet set, racket back, the stick aims and a chalk cross shows where. Let go when the white ring meets the gold one. A tap plays the friendly ball to the middle. C is the soft one: a lob, with back held a drop shot. Overhead above 1.9 m, volley before the bounce, one may go to the net. Controller A, B, left stick, X. Phone: Swing, Soft, Stop.
- **Just hitting** and **Points** (to 7, two ahead, 9 : 8 at the latest), chosen at the net or after a word with a regular; the last answer comes first. Three balls with Dana the first time: when, where, how hard; she says what was wrong and nobody has to repeat one more than once.
- **Bodies.** Every stroke is a line of key poses bent to this ball: height, side, how far away. The racket turns toward a ball that is out of reach, and only what is still missing the hips do. Own feet for steps, the walking engine for runs, no slide between them. Split step, clay slide. Between points: they bounce the ball before a serve, pull the strings straight, fist, shrug, clap on the strings, a finger for out. Whoever waits for a game lifts a ball with racket and foot, keeps it up on the strings, bounces it.
- **Pickleball** with strokes, serve and numbers of its own on every court one can reach (35 of 41; the six at Wells Street lie beyond the edge of the map).
- **Places.** See the table.

| place | with | of its own |
|---|---|---|
| Waveland, `courts:29` | Irene | fence with screens, umpire's chair, benches |
| Hamlin Park, `courts:5` | Dana | first lesson; the basket of the hunt is as it was |
| Diversey, `courts:36` | Oskar | green clay: higher and slower bounce, slides, every ball leaves a mark |
| hall on Elston, `courts:hall` | Dev | three indoor courts, fast floor, echo, no weather |
| roof at Clark and Germania, `courts:34` | Etta | real wind on the ball, a flag, gone over the edge |
| roof by the ballpark, `courts:19` | somebody else every day | pickleball 16 m up |
| Throop Street, `courts:12`, `courts:13` | anybody | pairs that play |

## Decisions

- **The opponents are tuned anew.** In the model of the brief the serve lands in the wrong half now and then (a sign), which gave a fifth of the points away as aces. Without that everybody won far too often. The numbers in `rally.ts` (`ODDS`, and `PICKLE.odds`) come from searches with the model players of `tests/sim/rackets.mjs`; the results are below. What is new against the brief: long points cost nerves (after about five strokes the window closes a little with each one), a badly timed full swing scatters more, somebody at the net makes the other one err more.
- **Short presses.** Under 0.2 s nobody can say whether pressing or letting go was meant, above all at the net, where there is time for 0.1 s. What was nearer to the right moment counts, in a window of 78 %.
- **Drop shots** have backspin and are noticed: after some of them the other one stands closer. An overhead whose ball is behind the back already is a miss.
- **No points against strangers**, as asked, only hitting. On pickleball courts there is somebody else every day for both.
- **After a word with a regular** comes the question whether one wants to play (`then`), Dana included. The first time she offers three balls.
- **Balls stay where they roll**, up to three. Pins end where a game can begin; for the roofs at the foot of the stair, for the hall at its door.
- **Nobody runs through a bench**: at the start the game measures how much room there is beside the court and around the net post.

## How it was tested

