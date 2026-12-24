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
| The board began a new round with the last home run | Wrigley | none |

`g.games.keep(id, value)` is new: call it when a round is left early. It counts only what is better than the best.

## Open, by weight

1. `tests/browser/batting.cjs` fails its triangle budgets at Wrigley. The same numbers come on the common branch without these changes. Cause not looked for.
2. A vehicle key (1 to 9) in the middle of a tennis or volleyball match ends it at once. In tennis that also skips the question "are you sure" that E asks when a row is at stake. The suites `tennis` and `volley` want the bicycle to end it. Proposal: only while just hitting, and "Finish the match first" when points are played.
3. Five crates and pinball forget an unfinished round. Crates end by the clock anyway; pinball counts at the end of the third ball.
4. The two o'clock rush by day: the pin leads to the window, where one can only order. The quest says there is a line, but not when. Proposal: "late at night" in its text.
5. Basketball: holding the button past the gold takes the shot back without a word.
6. Bronze is given for getting round: with 10 of 18 gates missed in Knife and butter, 6 of 20 in Rough water. That may be meant.
7. A boat that is steered into the corner between a pier and its posts under the bridges stays there as long as one only pushes forward. Backwards frees it.

## Good

The hot dog shift, pinball, the gap, mini golf, goat and bags explain themselves in ten seconds and make one want another round. The night courses are the best looking ones. Layouts on phones: no text over other text in 12 games at four sizes, apart from the one clock above (a script compared all boxes).
