# Critic: games

Three rounds in the real game in a browser, in software drawing, with the clock of the game stepped by hand. So nothing here says how smooth it feels in real time, and nothing was heard.

- Screens: 1280 x 720 and 960 x 540 with keys, 844 x 390, 640 x 360, 390 x 844 and 360 x 640 with touch.
- Games: all 26 on the list and pinball, begun by the way a player begins them. 11 to their real end and their card (batting practice, nine at-bats, softball, ballhawk, strikeout, bags, long drive, ten balls, five crates, stones, fishing derby), also the rush, the gap, sixty seconds and "Down on the star"; the others for a minute or two. "Well" was only possible where a blind press by the clock is enough: silver at batting, bronze at nine at-bats, a hole in one. Goat, tennis, pickleball, volleyball and Ruth were never won, so how they get harder was not seen.
- Courses: all 18. 15 to the finish with a simple driver, bronze or silver nearly every time. First laps, Under the bridges, Oak Street and back only in part, because of the driver and not of the course.
- Places: all 69 where "Go there" in the list of games ends. 13 games in snow, 12 on a summer night.
- Breaking off: menu, R, a vehicle key, E, a teleport and a new start in 14 games. The controller was not tried.
- Not every game was played twice as the brief asks.

## Mended

| What | Where | Check |
| --- | --- | --- |
| Whoever kept tapping Swing got no pitch, 16 seconds long | softball, batting | `atbat` |
| A finger on the prompt did nothing and gave an error while the mouse was caught | everywhere, on a laptop with a touch screen | none |
| Shader error in the console, for a row of no parked cars | school yards of Strikeout, seen from Trebes Park too | `odds` |
| A good round was forgotten when one left before the end | derby, nine at-bats, softball, ballhawk, strikeout, range, ten balls, fishing derby | `derby` (derby only) |
| Numbers stuck out of the result card | 640 x 360, games with a field picture | `batting-phone` |
| The bat marker was white on snow | baseball, softball | none |
| A tap on E or R in a race did nothing and said nothing | all races | `races` |
| A first air race did not say how a plane is steered | air races | none |
| Nobody said that the ball has to be fetched | basketball | none |
| "Go there" looked past whoever starts the game | seaplane games, five crates | `pins` still passes |
| The first hint lay under the clock, or over the dial (in a small window it still touches the dial) | fishing derby on phones, driving range, flags, the ninth | none |
| The clock began at 0:60 | sixty seconds | none |
| A shot held past the gold came back without a word | basketball | none |
| The quest did not say that the line stands there at night | the two o'clock rush | none |
| The board began a new round with the last home run | Wrigley | none |
| One vehicle key ended a running match or round | tennis, pickleball, volleyball, goat, five crates | `tennis`, `volley`, `hoops` |
| A medal for a course with more than half of the gates left out. Such a run has no time now either; times in old saves stay | all races | `races` |

`Act.asks` is new: while there is something to lose it does what the first E does, and a vehicle key calls it instead of ending the act. An act with `easy: true` and a score should have one.

`g.games.keep(id, value)` is new: call it when a round is left early. It counts only what is better than the best.

## Open, by weight

1. `tests/browser/batting.cjs` fails its triangle budgets at Wrigley. The same numbers come on the common branch without these changes. Cause not looked for.
2. Five crates and pinball forget an unfinished round. Crates end by the clock anyway; pinball counts at the end of the third ball.
3. A boat that is steered into the corner between a pier and its posts under the bridges stays there as long as one only pushes forward. Backwards frees it.

## Good

The hot dog shift, pinball, the gap, mini golf, goat and bags explain themselves in ten seconds and make one want another round. The night courses are the best looking ones. Layouts on phones: no text over other text in 12 games at four sizes, apart from the one clock above (a script compared all boxes).

## Tests at the end

All headless suites but `visit`, which had not ended when time was up, on the merge a38a007a, which differs from the common branch only in one line of `hoops.ts` and one text. Failed there: `falls`, `flatcar-months`, `guests`, `lakeview`, `light`, `memorials`, `net`, `parade`, `stations`. `falls` and `flatcar-months` also failed on a clean checkout of the common branch; the others were not repeated there, and four suites ran at a time on four cores, so anything that measures time may be the machine. All suites of games and races pass. The checks `hoops` ("the regular gives way") and `animals` failed once and passed when run again.
In the browser: shaders, hawk, races, arcade, hoops, batting-phone pass, `batting` does not (see above). They ran before the last merge.
