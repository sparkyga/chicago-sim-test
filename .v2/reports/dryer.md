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
- **The laundry** is a real room of 13 by 9 m: 12 top-loaders, 10 dryers in two rows, five orange chairs on a rail, change and soap machines, a line of socks without a partner, a board with three of nine cards every real day. By day the blinds are half down (SUN FADES COLORS), and for the film they go all the way.
- **The show.** One sits down on any of the five chairs, the tubes flicker out, a blue cloth rises in the drum, a needle sews the title. Two beats of a sneaker are one turn before the film, eight during it: the angle of the drum is the only clock, for pictures, music and light on the floor. Afterwards the tubes flutter on, the door swings open, and in the drum lies a pair: "Take them". That is the quest (150 XP) and the gesture. From the next visit a card says FOUND: ONE PAIR. THANK YOU.
- **The gesture** pulls a striped sock over the right hand. It talks, looks around, notices the camera and squeaks twice.

## Decisions

- Number 7 is in the upper row (7 over 8), so that one sees it from the street and the sitter looks straight at it.
- Half a heart runs through the film. Two toes that cross make a heart (2). Alone he keeps his half up (3). He shows it to something with red stripes at sea, which is a pyjama sleeve and pats him on the head (6), and to forty lost socks at a fire (13), with the missing half in stitches. In 16 it is whole. In place of "he shows them his stripe" in the brief: nobody understood that from the pictures.
- In 13 a bit of red and white yarn comes down from above, so there is a reason to climb. In 10 the long johns swim past, stop and back up. In 15 they do not meet as dots: the other one comes up out of the lint near enough to be somebody.
- The other voice is heard in turn 2, where there are two, then only as three far bells when he hopes, and again from 16 on. The shoe is silent once, in the white.
- The film counts as seen at its end. The pair waits for as long as it takes, also after the game was closed.
- While the film runs `act.game` is set: a phone then has its screen for the picture, and news waits.
- The canvas is 768 wide on a desktop and 512 on a phone.

## How it was tested

- `tests/sim/dryer.sim.mjs` (new, 26 checks, 48 s): from the sidewalk to the chair with the keys, 96 walks against walls and machines, the whole show at 24, 60 and 144 pictures a second and with stutters (every time the same number of notes, every picture in order), left after each of 104 seconds, teleport, menu, another act, twice in a row, the pair once, the pair after a restart, a new game, the board on ten days, lamps never more than three flashes a second.
- `tests/browser/dryer.cjs` (new, 15 checks): the numbers below, the film on the glass from the chair to the end, no flashing, size and free view on a desktop and on a phone both ways.
- `tests/tools/reel.cjs` (new): contact sheets of a film without the game. The film was looked at picture by picture (1,088 of them) three times. The second time by somebody who got only the pictures and had to say what happens, the third time by somebody who looked only for errors of movement. Both lists were worked off; what they found is in the commit messages.
- NUMBERS
- The common suites: SUITES

## What is wrong or approximate (for `LOG.md`)

- A picture of the film takes the game 0.7 ms (1.2 in the most expensive turn), but the canvas behind it owes more: painted in software, without a graphics chip, it is 3 to 12 ms, most at sea and at the fire. Nobody has seen it on a real phone yet. If one stutters there, `new Film(512)` in `dryer.ts` can become 384.
- The row in the map is 61 m long. The brief asked for four shops; there are six fronts, two of them shutters.
- What is behind the other shop windows is painted.
- The sneaker is heard 56 m far on paper and about 25 m for real, because the street is louder.
- The gesture is made for the right hand and looks best from behind and from the side. From the front the sock hides the mouth of the figure.
- The other builder's check of the gesture wheel had a stand-in named "Sock"; that suite now leaves out gestures that come with quests, so that new ones do not move its pages.

## For others

- `faced()` in `cast.ts`: a head that changes sides looks at us for one picture. Without it, it flips like a page. True for every drawn figure at 12 pictures a second.
- `Pen.stamp`: what is too much work for every picture is drawn three times by the hand that trembles and laid down in turn.
- `tests/tools/reel.cjs --js "…"` puts any canvas on a sheet; `tests/sim/scenes.mjs` has `dryer` and `sock`.
