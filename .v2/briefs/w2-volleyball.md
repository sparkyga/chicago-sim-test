# W2: beach volleyball, two against two

A new game for one builder, after the new body and walking engine are in. Worth it: the map has 87 nets at North Avenue Beach, where every new player begins, and today one can only kick a ball there. It shares button and ring with tennis and basketball, and it has what they lack: a partner, a jump, a rhythm of three.
Read `.v2/README.md`, `docs/building.md`, `src/landmarks/courts/{rally,cue,cast,tennis}.ts` (use, do not change), `beachhouse/sand.ts`, `src/game/{games,locals}.ts`. `w2-courts/` beside this file holds the moves as key poses (with strips) and `volley.mts` with the odds below; copy it to `.v2/briefs/w2-courts/` in your workspace.
Yours: `src/landmarks/volley.ts` and `volley/*`. From `beachhouse/sand.ts` take `court()` for the nets and leave the game's own courts out of its list.

## The idea

King of the beach: you and Joss, who is always there, stay on the court as long as you win. Games to 5, at 4:4 the next point decides, about a minute each. Whoever loses walks off, claps, and the next pair comes on, a little better. The record is how many pairs you beat in a row.

First ten seconds: Joss and three others play softly at the net. E, "Join in", and one of them sits down for you. The view swings to the side, Joss throws you a ball: "Let go when the rings meet." After three balls (pass, pass, hit) it is 0:0. The lesson comes only once.

## One button, three moments

Run with the stick; hold Space to get ready, the stick aims; let go when the white ring closes onto the thin gold one around the ball. It lights up 0.2 s before, for those who react instead of looking ahead.

1. **Pass.** A ring in the sand shows where the ball comes down, gold if it is yours, grey if it is Joss's (who is nearer takes it). Good ones fly high to the net.
2. **Set.** Joss sets for you; if Joss passed, you set and Joss hits.
3. **Hit.** Hold Space while the set ball rises: run-up and jump. Let go at the top: hit. Aim across, down the line, deep or short.

- **Soft** (`KeyC`): from the air a tip over the front player, from the ground a safe high ball.
- **Block**: within 1.2 m of the net when they hit, Space takes you up; within 0.55 m sideways and 0.12 s of the top it falls on their side.
- **Dig**: a ball 0.9 to 1.9 m away is a dive, quality ×0.6, 0.9 s to get up.
- **Serve**: Space throws it up, Space again when the rings meet.
- They remember: the third ball in a row to the same corner finds somebody waiting.

| | keyboard | phone | controller |
|---|---|---|---|
| ready, let go | Space | Hit (big) | A |
| soft | C | Soft | B |
| run, aim | WASD, arrows, as seen on the screen | stick | left stick |
| view, leave | V, E | View, Leave | Y, X |

## Numbers

Court 16 × 8 m, net 2.24 m. Running 4.4 m/s in sand, 3.8 in snow. Only gravity acts on the ball.

- Error e in seconds, larger by up to 60 % for fast and far balls; q = 1 - (|e|/0.20)^1.4; the ring closes over 0.8 s, up to 0.04 s is perfect.
- Serve 1.35 s in the air, 1.05 when perfect. Pass: top 4.3 m, 1.54 s, to 1.3 m from the net, off by 0.3 + 1.6(1-q) m. Set: top 4.0, 1.19 s down to 2.45, 0.9 m from the net.
- Run-up: full jump after 0.75 s of holding, at least 0.35. Contact at 2.10 to 2.45 m. Ball 13 to 19 m/s by q and run-up, 0.61 s to a point 6.8 m deep; tip 0.95 s. Out or in the net 5 % + 16 %·(1-q).
- Others of level l: run 3.3 + 1.5l, react 0.42 - 0.18l s, dig 0.55 + 0.33l less up to 42 % for pace and distance, set 0.72 + 0.24l, hit 0.62 + 0.28l, corners 15 % + 70 %·l. The first pair has l = 0.05, each next one 0.09 more; Joss 0.5.
- Model, pairs beaten in a row (median): first-timer 3, newcomer 5, ordinary 7, good 8, very good 9; two or three crossings per point. Hit these within one or two.

Rally scoring; whoever wins the point serves; players take turns at serving.

## Record

`volley`: "7 pairs in a row", medals 2, 5, 8, one best for the whole city, with `spots`. Leave while behind and the row ends. Card at the end (the shared one if somebody has built it, else `src/ui/card.ts`): pairs, medal, your kills and saves, a line from Joss; Space again, E leave. Five pairs in a row: 60 XP once; after that Joss wants a high five, on E.

## Places

| | x, z, turn | of its own |
|---|---|---|
| North Avenue Beach | 2234.0, 707.8, 2.612 | last net toward the lake. June to September all nets stand, pairs play on two others. Behind the court: beach house and skyline |
| the same in winter | | October to May this net stays: bulbs from post to post, a fire in an oil drum, parkas, an orange ball, the score trodden into the snow. The beach is empty on a winter evening today; this is the reason to go there |
| Oak Street Beach | 2236, 1893, 2.6 | two nets under floodlights between lake and towers, a handful of people watching: the place for the evening |
| South Field | 1655.3, 412.9, 1.866 | 14 × 8 m in the grass, 35 m from the basketball court: short, so tips and quick hands |
| the quiet end | 1814.9, 237.5, 2.183 | 20 mapped nets, put up this one and the three toward the lake. Seen from the land side; in June the sun comes up right behind the net |

Same net, ball and rules everywhere; only the court at South Field is shorter for both sides.
Each has a bench or towels, a bag, two bottles, a flag that shows the wind. Challengers are drawn from about ten plain pairs with small habits (tall and slow, short and quick, the two who argue); no speech marks. Joss is a `Local`: "I never get tired of this. My knees do."

## View

**From the side**, because height is everything here: 15 m to the lake side (land side at the quiet end), 2.5 m from the net toward your half, 3.4 m up, aimed 1.6 m over the sand just past the net, lens 46°. Your half is on the left. It follows play by a fifth, pushes in slightly for a jump, never cuts during a rally.
On an upright phone the court does not fit: there 7 m behind your own baseline, 5 m up, lens 55°. `KeyV` switches between the two. The stick always means what one sees. Both were tried with figures in place: `w2-courts/volleyball-view.jpg`.
A soft shadow under the ball, a thin line from ball to sand while it is above 4 m, the ring, the ball drawn 1.25 times its size, more on phones. Score written into the sand in front, "3 : 2", and a stroke in a row for every pair beaten.

## Bodies

Numbers in `w2-courts/poses.ts`; seconds from touching the ball, hips in metres.

- `bump`: -0.24 hips 0.68, arms straight, thumbs together; 0 ball on the forearms; +0.16 legs push up, arms hardly swing.
- `set`: -0.3 under the ball, hands over the forehead; -0.05 ball in the fingers; +0.06 on the toes, arms long; +0.2 hands open outward.
- `spike`: -1.05 left, -0.74 long right step on the heel, -0.52 left closes, arms far back, hips 0.70; -0.34 off; -0.14 bow, left arm points; 0 hips 1.36, hand at 2.4; +0.08 wrist over; +0.36 landed deep.
- `block`: -0.36 down, 0 hands over the net, closed. `dig`: long step, chest to the sand, 0.7 s to get up. `float`: the serve. `highfive`.
- Between: knees bent and arms open while waiting (never upright), shuffle sideways, crossover run, brushing off sand, hands on knees, pointing at the server, Joss clapping once for you.
Feet sink 2 cm and throw a little sand or snow. Four people in one draw call or two; far pairs simpler.

## Sound

Two soft thumps for a pass, a light tick for a set, a crack for a hit, sand under feet, net tape, a two-note whistle for "mine", waves, five people clapping at most.

## Prove it

- `volley.sim.mjs`: bots of five skills hit the medians; every court standing free, reachable, in summer and winter; long rallies end; nobody runs into the net or out of the world; nothing left behind after E, teleport, bike, menu, change of season; 30 and 144 frames alike.
- Pictures from the game's own view: summer noon, sunset, winter evening with snow, Oak Street at night; phone upright and sideways; controller. Strips of every move.
- At most 40,000 triangles and 12 draw calls for a court with people. The `beachhouse` suites still pass.

Order: pass, set and hit with Joss against nobody until that alone is fun; then opponents; then the row of pairs; then winter and the other places.
