# Builder "wrigley": Nothing to nothing, and a lever

**Owner's wish, in our words:** a few secret quests that show ??? and are found by just playing.

A love story between two numbers, told at night by the hand-turned scoreboard, and next door a lever that says do not. Start after `.v2/briefs/w3-kit.md`, `.v2/briefs/w3-switches.md` (the ring of lit windows), "baseball" and "ballhawk" (both use the same park and the same street), and `landmarks-north` (the firehouse).
Read `.v2/README.md`, `docs/building.md`, those two briefs, `src/landmarks/wrigley/{faces,plan}.ts`, `wrigley/game/{board,openings,crowd,folks}.ts` in their newest version, `src/landmarks/musicbox/show.ts` (lean), `firehouse` in `src/landmarks/exteriors/rooftops.ts`.

# A. Nothing to nothing

**Where, when.** A folding chair in center field, (-417, -3170), 48 m in front of the scoreboard (-384.6, -3204.6). After dark, all year, when nobody bats and nobody plays (`claims` place `wrigley`): else the chair is folded and leans on the wall. 1:50, as often as one likes. By day a tag on the chair, "AFTER DARK", and `later()`.
**Found by.** Quest pin at the chair. The ballpark is open in winter, and in the middle of the snow stands one chair with a blanket and a thermos. It faces away from home plate. From the street one hears steel plates clack inside the scoreboard. Emmett, up there: "In winter I do other work. There is a chair."

Ten large slots in a row, nine for the innings and one for an extra inning, and under them a field of 240 small plates (30 by 8). Hands in the openings hang them. Every plate clacks.

| second | seen | heard |
| --- | --- | --- |
| 0 | All blank. NOTHING TO NOTHING. A LOVE STORY. | wind |
| 8 | A 0 hangs in the tenth slot, where nobody ever looks. A hand comes out and straightens it. | one clack |
| 16 | On the left the others arrive in pairs, 2 and 3, 4 and 5. They stand close and leave together. | two by two |
| 26 | The 0 puts on a belt and is an 8. The 7 looks over. The belt gives. | a snap |
| 36 | A 6 moves in next door. The hand turns it the right way up. It was a 9. It goes. | a long squeak |
| 44 | In the middle a year: 1908. Then 1909, 1910, faster and faster, and for each of them one more 0 in the field below, 107 in the end. In 1945 one plate is a G, for goat, for one beat. | a roar of steel, then nothing |
| 62 | The stretch. Seven sevens come out and lean left, then right. | four bars of organ |
| 70 | Rain. Every plate is blank, and the lamps for ball, strike and out fall slowly down the board. Seventeen seconds for seventeen minutes. | drops on tin |
| 87 | 2016. A 1 comes in on the far left and walks right, slot by slot. It stops at the seventh, goes back one, comes on. It stands beside the 0. Ten. | steps of steel, no hurry |
| 98 | All 240 plates turn over in a wave and are one 10, as large as the board. The W flag goes up the mast in the dark. | the wave, then the halyard |
| 106 | THE EDN. A hand. THE END. | clack, clack |

True: 108 years, the seventeen minutes of rain, the tenth inning of the last game.
Afterwards the board shows what it showed before. Emmett: "You stayed for the tenth. Most people leave after nine."

**Controls.** E sits down and stands up. Space claps, alone among 41,000 seats: it echoes, and at the end somebody in the upper deck claps back, once. V from the pitcher's side with the figure small in front of the board.
**Journal** `{ id: 'zero', name: 'Nothing to nothing', xp: 150, x: -417, z: -3168, look: [-385, -3205], what: 'There is a chair in center field at Wrigley, and it faces the wrong way.' }`. The zero tee: plain, with a 0. News: ad "ZERO, tenth inning, seeks same or better." head "ONE AND ZERO SEEN TOGETHER. THAT MAKES TEN."

**To build.** One painter for the board (`PAINT_FACE.board`, 1280 by 480) with plates that turn over in 0.15 s (squash in width, dark back, a shadow), and that knows only what changed: at most 60 plates are painted in one frame, the wave of 240 goes in diagonal lines. Numbers are actors: weight, lean, a small look (they turn by 4°), anticipation. Hands come out of the real openings as 3D hands with sleeves, three pairs. The chair with blanket and thermos; the player's figure pulls the blanket up when it is cold.
From the chair the board is 24° wide: `lean` until it fills the view; the large plates carry the story, the small ones only the crowd, or phones cannot read it.

# B. It is only the South Side

**Where, when.** The firehouse of 1915 on Waveland Avenue behind left field, front at z -3237, lever beside the gate, (-541, -3235). From 22 to 4 h, any season. One minute. Not while "ballhawk" plays (`claims` place `waveland`).
**True.** On September 22, 1959, at half past ten at night, the fire commissioner let all air raid sirens howl for five minutes, because the team from the South Side had won the pennant. Thousands thought it was the end.
**Found by** the lever itself, under thirty coats of paint: SIREN. DO NOT. By day it is stuck. At night: hold E for a second, it gives.

1. The siren on the roof winds up, one long breath, 14 s, with two seconds of swelling and never louder than an ambulance that passes.
2. Window by window the lights go on, a ring of light that runs outward at 90 m a second until all of Lake View is awake (`g.lamps.wake(-541, -3238, 90)`), and dogs, in the same order.
3. On the steps along Waveland people in bathrobes look at the sky: seven of them, one with a toothbrush, one with a trophy. Silence.
   "Is it the Russians?" / "No. It is the South Side. They won the pennant." / Silence. / "That is worse."
4. They go in. The lights go out again, one after the other (`g.lamps.sleep(12)`), the last one slowly.
5. Afterwards the sign says SIREN. DO NOT. and below it, new: AGAIN. It can be pulled once a night. The second time only one window lights up, and somebody says "We know."

**Journal** `{ id: 'siren', name: 'It is only the South Side', secret: true, xp: 75, hint: 'There is a lever that says do not.', what: 'Woke up the North Side for a pennant.' }`. The hint shows after one has tried the lever by day. News: ad "WHOEVER PULLED IT: we were asleep." head "SIREN AT NIGHT. NOT THE END. WORSE."

**To build.** Lever and sign (they fit the new front), the siren (two square-ish tones a fourth apart that glide from 60 to 460 Hz and back, through an echo of house fronts), seven figures with bathrobes that come out of real doors along Waveland (z about -3236, x -600 to -520, places measured on the new houses), dogs, the talk with `talk()`.

# Prove it

- Headless: chair with batting, ballhawk, a day game, sea lion no. 3 on the mound, dusk, sunrise in the middle; up at every second; the board afterwards equals the board before, pixel for pixel; clap at any time; lever by day, at 21:59, twice, during the show next door (sound of the siren pauses the chair: "Not now," says a hand); teleport, menu; old save.
- `wrigley`, `ballpark`, `batting`, `batting-phone`, `exteriors`, `sound` still pass.
- A contact sheet of the story, one picture every two seconds, from the seat, at 1280 and on a phone both ways: can somebody retell it who has not read this? Correct until they can. Pictures of the ring of light from the street and from 150 m up, in snow.
- The board costs at most 3 ms in any frame; the wave does not stutter on a phone.

Order: plates and hands, story to second 60, all of it, chair and Emmett; siren, ring, people. Leave out the trophy.
