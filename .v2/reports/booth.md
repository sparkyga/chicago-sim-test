# booth: the fourth picture, and the other one

Pictures: `booth-strips.jpg` (all strips of one way through the story), `booth-group.jpg` (the regulars before and after), `booth-place.jpg` (day, snow, the glass, the first strip), `booth-double.jpg`.

## The fourth picture

| File | What it does |
| --- | --- |
| `src/landmarks/booth.ts` | the session: curtain, countdown, flash, strip, frame, journal page |
| `booth/rules.ts` | who says what after what, and a strip as one line of text |
| `booth/lens.ts` | a camera that draws corner by corner without the graphics card: one flash, one shadow |
| `booth/studio.ts`, `gus.ts`, `sitter.ts`, `group.ts` | the player on the stool, the man with the hat, the twenty-three regulars |
| `booth/darkroom.ts` | works all of it out a few milliseconds at a time |
| `booth/box.ts`, `frame.ts`, `pane.ts` | the box, the frame beside the slot, the glass and the strip on the screen |

- All as in the brief, with six strips if the player says 2016 at once and seven otherwise. The brief asks for six of 20 s; one left alone takes 22 s, with Space about 10.
- **The pictures do not use WebGL.** They are worked out from the same skins on the processor. So there are no shader stalls, a strip looks the same on every device, and it is a function of its text. That is why the save keeps about 70 letters per strip (`strips`, a new list in the save) and no IndexedDB is needed.
- What I added to the brief: answers to the player's own card ("SAME HERE.", "ASKED FIRST."); two cards after the hat in the lap (SORRY, THEY DO WIN), since somebody has to say something then; one old strip in the frame is his own, with an empty fourth picture that afterwards shows the player with the 2016 card; TAKEN 100:1 on the slip.
- Whoever gets out after the fourth flash finds the strip in the slot later. Before it nothing counts.
- The sentence about the album cover is gone from `places.ts`, and the search word that belonged to it.

## The other one

`src/landmarks/double.ts` and `double/`. The middle of the turn is (-540.5, -3539.8), 60 cm west of the brief: with that both sidewalks land on each other. Parked cars are cleared for 22 m each way around it, or nobody would be seen across them.

- They copy the solved body of the player's figure in the same picture (`Avatar.mimic`), so there is no delay and the feet stand as firmly as the player's.
- Where something is in the way they stop, then walk around it with the ordinary walking engine and catch up. After 3.5 s without a way they fade and are there again.
- The words "Come back with the other." are a notice, not speech. The line about the lake replaces the hint in the journal, because the journal shows ??? for a secret until it is done.
- The pair is `Jeans and boots` among the bottoms.

## Shared files I touched

- `game.ts`: `g.posed`, a list like `g.each` that runs right after the player's figure has its pose; K belongs to an act that lists it in its `keys`.
- `avatar.ts`: `mimic(other, dt)`. `tread.ts`: `mark()`, prints without a sound. `body.ts`: `arms` and `NECK` are exported. `save.ts`: `strips`.

## Tested

- New headless suites: `booth` 45 checks (all 36 ways through the answers, out at every flash, other clothes and saves between strips, damaged lists), `double` 28 checks (10,000 random steps, the hours, both meetings, broken off at 14 moments). Seven new moments in `scenes.mjs` and `meet-shows`. New browser suite `booth`, 8 checks, reads the developed paper.
- Browser: `booth` 8/8, `exteriors` 23/23, `fishing` 34/34, `phone` 49/49. `npx tsc --noEmit` clean, data tests 15/15.
- The full headless set once, 121 suites, before the last two small commits (stronger faces, shaders made ready): 11 suites fail: `benches`, `bugs`, `green`, `hawk`, `music`, `pages`, `plane`, `stations`, `street`, `traffic`, `visit`. The same 11 fail on 17e170c4 of the common branch without my work. The findings are the same in seven of them. `green`, `hawk`, `street` and `traffic` differ from run to run in what they find, so for those four I can only say that they fail either way. `double` was run again after the last commit.
- After the last merge of the common branch (15a6d5c2: silent film, parade, local snow) I ran again: `booth`, `double`, `saves`, `booth` in the browser, three moments of `meet-shows`, tsc. All pass. The full set was not repeated on that merge.
- The browser suite `gestures` stops with an error (`m.e.pose is not a function`), on the common branch as well. It adds gestures of its own and counts on places in the wheel; the likely cause is the gesture that came with the sea lions.
- Looked at: all strips, day, night, snow and fog, first and third person, a phone upright and sideways in the browser's emulation.

## Wrong or approximate (for `LOG.md`)

- The booth on the sidewalk, the slip, the bet, the odds and the regulars are made up. True: October 2, 1936 was the day of the 18 to 4 in the World Series; the Cubs won in 1908 and then in 2016.
- The booth stands in the sidewalk that `ways.bin` was surveyed with. The suite `finder` passes with it, so I did not build the survey anew, which would have collided with other branches.
- The background behind the glass is not quite that of the pictures: live one sees the wall and the curtain at the sides.
- The faces in the group are one family: one head with other proportions, hair, glasses and mustaches.
- The frame is only developed when somebody on foot is within 20 m. For the first seconds its pictures are brown.
- At 40 m and more the other one is a few dots high. Nothing points at them; whoever does not look down the street misses them.
- A random walker who runs into houses and climbs cars has the other one exactly opposite two thirds of the time; the rest they are behind an obstacle or on the way. On the sidewalks it is nearly always.
- Never tried on a real phone. In software on this machine the slowest picture of the game while a strip is developed took 24 to 58 ms.
