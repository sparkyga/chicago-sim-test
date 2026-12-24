# Builder "baseball": batting at Wrigley Field, and ball fields in the neighborhoods

Read `.v2/README.md`, `docs/building.md`, `src/landmarks/wrigley/plan.ts` and `wrigley/game/*`. This game is liked best of all. What stays: the closing ring, one button, ten pitches, the air and wind of `flight.ts`, ivy, basket, poles and streets of `park.ts`, the hand-turned scoreboard, the organ, the quest.
`w2-baseball/` holds `model.ts` (the numbers of the hit), `odds.sim.mjs` (made-up players who tried them), `moves.ts` (key poses of all moves, corrected in film strips on the new body), `fields.json` (measured fields and school walls) and pictures (`moves.jpg`, `cameras.jpg`, `phone-now-and-then.jpg`). Start from them.

## Wrong today

- **Luck**: 6 ms off is a home run, 12 ms never. That is half a frame. Aim does nothing: the 24° it starts with are the best. One watches the ring, never the pitch.
- One mode, one number to beat, no result card.
- The batter is a statue, then swings in 7 frames. The pitcher lets go at the belly, the ball appears over the head.
- The camera follows from behind: no arc, a white thread, "Right on it" covering the ball. The board says PLAY BALL until it lands. Empty stands.
- With no infield nearly every grounder is a hit; caught flies count as longest. First person shows no bat. A press on a controller is dated a whole frame back (`pressed.t`; take half a frame). Place cards lie over the first pitches.
- City diamonds are beach sand with dunes; the laser took backstops for trees, so eight home plates have one growing on them.

## 1. Shared parts first: `src/landmarks/baseball/`

`flight.ts` (moved here; balls `hard`, `big`: radius 0.065, 0.28 kg, drag 0.43, no lift, bounce 0.32 up, 0.66 along; `rubber`: 0.0365, 0.145 kg, drag 0.40, bounce 0.62, 0.8), `swing.ts` (the model), `moves.ts`, `cues.ts` (ring, trail, shadow, words), `catch.ts` (get under a ball), `radio.ts`, `field.ts`. Commit early, report the interface: "ballhawk" builds on it.

## 2. The at-bat

- **Bat mark**: a soft bar the size of the barrel over the plate, faint until moved. Keys or stick place it absolutely (middle 0 / 0.80 m, reach 0.26 sideways, 0.30 up and down, glide 14/s); let go and it returns. The mouse moves it freely.
- The ring appears where the ball will cross and turns golden at the moment. An assist takes the bat 60 % of the way, so one button is still enough.
- Bat under the ball lifts it (7 cm is best), over it makes a grounder. Early pulls. Full power within 10 ms, 92 % at 30, 74 % at 60, miss from 135: a window of 50 ms for a home run. Within 6 ms and centered: "Flush", +5 %.
- No hidden help any more, except half of a headwind.
- Six pitches (`PITCH`) with one arm motion; one reads the hump out of the hand, the seams, the trail. The ring has their color and a notch toward which they break. Draw the ball 1.5 times its size all the way, so that it grows.
- F changes sides: mirrored moves, box and pull, remembered.
- Verdict in two parts ("A hair early, under it") in the lower third, never on the ball.

## 3. Bodies (`moves.ts`, t = 0 is contact, release or catch)

- **Swing**: knee up (-0.50), stride (-0.24 to -0.15), hips before hands (-0.08), contact with a firm front leg and eyes on the ball, both arms long (+0.03), top hand off, bat round the shoulder (+0.29). The stride goes by the pitch; from -0.15 on the button rules, 0.11 s. No swing: the foot comes back. Barrel 60 mph, feet planted within 0.5 cm. The left wrist still flips at +0.05: roll it over. Follow height and depth as `stance.ts` does. A miss stumbles; 100 ms off, one sits down.
- **Overhand** 1.3 s: lets go 1.25 m ahead, 1.62 m up. The ball starts in that hand.
- **Watch**: the bat slides away at 0.55, one breath, trot. **Underhand, scoop, catches** for the fields. Outfielders use the common walking engine, look up, reach.

## 4. Camera, sound, crowd (f toward second base, r right of it, metres)

- **Batting**: from f -9.5, r 0.5, up 1.75 toward f 18, r -0.3, up 1.1, lens 24° (now 41°): the pitcher a third larger, both boards whole. Upright phone: f -10, r 0.3, up 2.2 toward r -0.5, up -0.4, 28°. First person shows arms and bat.
- **Flight**: glide in 1.2 s to f -7, up 10.3, 16.5 m to the side opposite the ball; lens to 44° in 0.8 s, then to 20° from 1.4 to 4 s; look 3 m under the ball. Tried: a whole arc against the sky. Grounders: stay and turn.
- **Out of the park**: cut to Kenmore Avenue (-463, 2.6 up, -3246, toward -463, 17, -3221, 58°) or Sheffield (-355, 2.6 up, -3096, toward -364, 13, -3140, 52°): it comes over the wall, bounces, two ballhawks run, a car alarm.
- **After a homer** 2.2 s from f 5.5, r -2.6, up 1.1, 34°: the batter watching, the stands behind. Space skips.
- **Contact**: 70 ms of stillness, then 0.12 s at 0.3 speed. Click, wood (pitch by quality), thump, two echoes from the stands (0.19, 0.34 s); thin contact buzzes; rumble. The crowd rises with the ball and groans at the wall.
- **Crowd**: practice as now. For derby and nine the seats fill during the title: one instanced mesh, at most 1,800 figures of 28 triangles (phones 600), rising and reaching around the place where the ball comes down; afterwards they leave.
- **Call**: `radio.ts`, a tinny murmur (a filtered tone per syllable) that rises with the forecast, plus about 40 dry lines of your own for homers, catches at the wall, strikeouts. No famous phrases, never two in 8 s.
- The big board counts the feet while the ball flies, then shows speed, angle, length.

## 5. Modes

The first time practice starts at once, later `g.ask`: practice, derby, nine at-bats.

- **Practice**: ten pitches. Hints: the ring; after two "Put the bat where the ring is"; after four "A little under it flies farther".
- **Derby**: ten outs, every swing that is no homer is one. A coach behind a screen throws every 3.4 s, up to three balls in the air, the camera only leans. Harder with every homer up to 25: assist 0.60 to 0.35, spread 0.15 to 0.27 m, change-ups from 8, curves from 16. At the last out balls are gold and count double.
- **Nine at-bats**: one an inning, nine pitchers with nickname and one line each, two pitches at first, six at last. Balls, strikes, fouls; the ring shows later every inning, in the ninth only for the last 45 % of the way. Four infielders. The catcher is a mattress (0.8 m high at f -2.5, or it hides the ball). Bases count, a walk is one; the scoreboard hangs nine plates.

## 6. Fields

`field.ts` draws dirt, chalk, bags, backstop, benches (12,000 triangles at most) over the sand of the map; `clearing` takes the trees. In snow the infield is shoveled. Turn: compass heading over second base. Over the line on the fly is a homer.

| place | home x, z, turn | game | its own |
| --- | --- | --- | --- |
| Lincoln Park, clock tower | 560.6, -3422.1, 31° | 16-inch, 90 mph, line at 66 m | lake wind 3 m/s in the face |
| Lincoln Park, south | 1661, 641.5, 134° | 16-inch, 87, 66 m | the skyline beyond right field |
| Trebes Park | -673.2, -253.4, 134° | 16-inch, 62, 41 m | houses: over the fence is out |
| Wicker Park | -2161.9, 1348.1, 177° | 16-inch, 72, 45 m | over the path is one base |
| Clemente field | -3038.5, 1796.6, 44° | practice, derby, speed × 0.90 | turf, fence 94 to 110 m (edge of `w39170444`) |
| Hamlin Park | -2366, -1796, 314° | derby, × 0.93, fence 104 m | lights, neighbors on folding chairs |

**16-inch**, Chicago's own: a ball like a melon, no gloves. One inning, three outs, ghost runners, four fielders ("We are short"). Underhand from 11.6 m, 2.2 to 3.8 m high, 1.10 to 1.58 s: the higher, the longer one waits. The pitcher may fake twice (it is in the rules); swinging at a fake is a strike. Timing `big`. Fielders start after 0.55 s, run 4.4 m/s, drop 12 % of flies, 45 % of hard liners. You run by yourself as far as is safe (first at 3.3 s, then 2.9 s each); Space at a bag goes for one more, a ring there closes when the throw comes.

## 7. Records, card, keys

- `homer` (longest in feet, as before) 380, 420, 445; `derby` (homers) 4, 9, 18; `nine` (bases) 6, 13, 20; `sixteen` (runs) 3, 6, 11. One record each over all `spots`.
- Result card (`src/ui/card.ts`, shared by all games: build it if nobody has): big number, medal, best, hardest hit, a small field with every ball as a dot. Space again, 1 to 3 modes, E leave.
- `body.playing` hides sign, minimap, XP, clock, hints, on phones all buttons but Menu; title cards wait. Agree with "hud".
- W A S D, arrows, mouse, left thumb, left stick: bat. Space, click, Swing or a tap, A: swing. F side, V view, E leave.
- Quests: `homerun` stays; "Short-handed": 16-inch in three parks; secret: one out of the park while it snows.

## 8. Proof

Headless: windows and odds (new 1, okay 3, good 8, ace 18 homers in a derby, within a third); ball in the hand at release and on the bat at contact, both sides; 400 random hits on every field come to rest; leaving at any moment; same scores at 30, 60, 144 fps and with every input; old saves. `batting.sim.mjs` and `batting*.cjs`: change what no longer fits, say so. Browser: swing, flight, card at 16:9 and on phones both ways, night, snow; cost.
Order: 1, 2, 3, 4, practice, derby, card, 16-inch, fields, nine. Drop from the end, never polish.
