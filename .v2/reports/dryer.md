# dryer: Dryer No. 7

Branch `claude/v2-dryer`. A laundry on N Broadway that is open all night, and an animated film of 91 seconds behind the round window of dryer number 7: "The Other Sock". No words. Pictures: `dryer-street.jpg`, `dryer-film.jpg` (four pictures of every turn), `dryer-seat.jpg`, `dryer-phone.jpg`.

## What it is, and where

| part | file (`src/landmarks/dryer/`) |
| --- | --- |
| registers sites, quest, news, prompts, the pair, the notice board | `../dryer.ts` |
| the row of shops, plan of the room, the room | `row.ts`, `plan.ts`, `room.ts`, `cards.ts` |
| sitting, lamps, drum, door, pair, sounds of the room | `show.ts` |
| the film: pen for cloth, actors, props, 17 scenes, fin and rim | `cloth.ts`, `cast.ts`, `props.ts`, `line.ts` (1 to 4), `sea.ts` (5 to 8), `deep.ts` (9 to 11), `fire.ts` (12 to 14), `snow.ts` (15 to 17), `film.ts`, `tumble.ts` (what turns before) |
| music and noises | `score.ts` |
| one's own outline in the dark glass | `mirror.ts`, `face.ts` |
| the gesture "Sock" | `puppet.ts` |

- **The row** `w210329591` is drawn by hand: a front that once sold typewriters (FOR RENT, ASK NEXT DOOR), a shoe repair with one sneaker in the window, a key shop whose owner is locked out, the laundry, and two shutters. Brick at the back and the side, a roof with vents.
- **The laundry** is a real room of 13 by 9 m: 12 top-loaders, 10 dryers in two rows, five orange chairs on a rail, change and soap machines, a line of socks without a partner, a board with three of nine cards, others every real day. By day the blinds are half down (SUN FADES COLORS), and for the film they go all the way.
- **The show.** One sits down on any of the five chairs, the tubes flicker out, a blue cloth rises in the drum, a needle sews the title. Two beats of a sneaker are one turn before the film, eight during it: the angle of the drum is the only clock, for pictures, music and light on the floor. Afterwards the tubes flutter on, the door swings open, and in the drum lies a pair: "Take them". That is the quest (150 XP) and the gesture. From the next visit a card says FOUND: ONE PAIR. THANK YOU.
- **The gesture** takes a striped sock out of a pocket and pulls it over the right hand. It talks, looks around, notices the camera and squeaks twice.

## Decisions

- Number 7 is in the upper row (7 over 8), so that one sees it from the street and the sitter looks straight at it.
- Half a heart runs through the film, in place of "he shows them his stripe" in the brief, which nobody understood from the pictures. Two toes that cross make a heart (2). Alone he keeps his half up (3). He shows it to something with red stripes at sea, which is a pyjama sleeve and pats him on the head (6), and to forty lost socks at a fire (13), with the missing half in stitches. In 16 it is whole.
- In 13 a bit of red and white yarn comes down from above, so there is a reason to climb. In 10 the long johns swim past, stop and back up. In 15 the other one does not stay a dot on the horizon, but comes up out of the lint near enough to be somebody.
- The other voice is heard in turn 2, where there are two, then only as far bells when he hopes, and again from 16 on. The shoe is silent once, in the white.
- The film counts as seen at its end. The pair waits for as long as it takes, also after the game was closed. Whoever has it finds an empty drum the next time, and can watch as often as they like.
- While the film runs `act.game` is set: a phone then has its screen for the picture, and news waits.
- The canvas is 768 wide on a desktop and 512 on a phone.

## How it was tested

- `tests/sim/dryer.sim.mjs` (new, 26 checks): from the sidewalk to the chair with the keys, 96 walks against walls and machines, the whole show at 24, 60 and 144 pictures a second and with stutters (the same number of notes every time, all pictures in order), left after each of 104 seconds, teleport, menu, another act, twice in a row, the pair once, the pair after a restart with an old save, a new game, the board on ten days, lamps never more than three flashes a second. The common suite `seats` breaks it off as well.
- `tests/browser/dryer.cjs` (new, 15 checks): the numbers below, the film on the glass from the chair to the end, no flashing in it, size and free view on a desktop and on a phone both ways.
- The film: contact sheets with `tests/tools/reel.cjs` (new). Four rounds of looking and correcting: sheets of all turns; then all 1,088 pictures; then a helper who got only the pictures and had to say what happens; then another who went through all of them for errors of movement and brought a list of twenty. After the last corrections I looked again at the changed places, both sides of all 16 cuts, and nine of the turns in full.
- Numbers: 19,129 triangles in 17 pieces for row and room, at most 19 draw calls with shadows. Built in 10 ms (row) and 19 ms (room), medians of seven, worst 14 and 26. A picture of the film takes the game 0.7 ms, 1.3 in the most expensive turn. What the film needs is prepared while the drum slows down, in 107 steps of at most 24 ms. The window fills 88 percent of the shorter side on a desktop, 92 on an upright phone, 88 on its side, and nothing lies on it.
- Common suites after the last merge: The whole headless run (96 suites, a good hour by now) was made on the common state `9691453b`: 83 passed. Twelve of the others fail in the same checks with my module taken out: `airraces`, `free`, `grounds`, `hall`, `halls`, `hawk`, `meet`, `meetfishing`, `over-gates`, `river`, `stations`, `tinker`. `soak` missed its number of places because the machine was overloaded, and passes on a quiet one.
  After the next merge (`f7c230ad`) only what is near my change was run: `dryer`, `soak`, `seats`, `kit`, `pins`, `visit`, `fronts`, `people`, `figure`, `wardrobe`, `seams`, `saves`, and in the browser `dryer`, `gestures`, `shows`, `fit`, `ui`, `phone`, `neighbors`. All pass but one check in `visit`: one can walk 0.33 m into Maxine, who belongs to the record shop on Belmont. `pad` and `figures` passed on the state before.

## What is wrong or approximate (for `LOG.md`)

- **Nobody has heard it.** Music and noises were checked by their levels (peak 0.54, the quiet part 15 dB below the rest) and by a spectrogram, not by ear.
- A picture of the film takes the game under 1 ms, but the canvas behind it owes more: painted in software, without a graphics chip, it is 3 to 15 ms, 7 on average, most at sea and at the fire. The brief asks for less than 3. Nobody has seen it on a real phone. If one stutters there, `new Film(512)` in `dryer.ts` can become 384.
- The row in the map is 61 m long. The brief asked for four shops; there are six fronts, two of them shutters. Only the laundry can be entered, the other windows are pictures.
- The brief wants the sneaker to be heard from 25 m. It sounds up to 56 m from the dryer, which stands 13 m behind the glass; 24 m in front of the shop a thump has a twelfth of the level it has inside.
- The gesture looks best from behind and from the side. From the front the sock hides the figure's mouth.

## For others

- `faced()` in `cast.ts`: a head that changes sides looks at us for one picture. Without it, it flips like a page. True for every drawn figure at 12 pictures a second.
- `Pen.stamp`: what is too much work for every picture is drawn three times by the hand that trembles and laid down in turn.
- `tests/tools/reel.cjs --js "…"` puts any canvas on a sheet; `tests/sim/scenes.mjs` has `dryer` and `sock`.
- `tests/browser/gestures.cjs` is about the wheel and now always starts with the ten first gestures. It had stopped working with the new ones: digits and pages had moved, and its stand-ins copied only `pose`.
