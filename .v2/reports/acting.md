# acting: everybody else lives

Branch `claude/v2-acting`. Two sessions worked on it. The first made the gestures, the walks and the locals; the second everything from "People who are only there" on.

## What is there

**Gestures** (`src/anim/gestures.ts`, `src/game/emotes.ts`): the ten old ones are redone or trimmed, and there are nine new ones: bow, facepalm, lie back, selfie, stretch, jumping jacks, push-ups (win the lakefront sprint), air guitar (talk to ten locals), robot (2,000 XP). "Dance" goes through several recorded dances. "Sock", "Hold it" and "Ork" belong to their quests.

**Walks** in the Look tab, each at its own pace, shown on the spot by the figure.

**Locals** (`src/game/trades.ts`, `manners.ts`, `src/anim/habits.ts`, `speech.ts`): each has work, notices the player with the eyes first, talks with the hands, listens, looks after whoever leaves.

**People who are only there** (`src/anim/company.ts`, new):
- Ways to sit: out of the window with the chin on a hand, phone, book, dozing until the head jolts up, arms crossed, hands in the lap, five ways to hold the legs.
- Ways to stand: a look down the track, a look at the watch, cold hands, newspaper over the head, taking a picture, pointing, reading a sign.
- Two who talk: they take turns, whoever listens nods or doubts.
- Popcorn, applause and laughing for audiences, each person with a beat of their own.
- Phones, books, newspapers and popcorn in the hands (`src/render/held.ts`), one draw call for each kind in a crowd, none if nobody close by has one.

**The L** (`src/landmarks/trains/crowd.ts`): standing riders hold the nearest pole. All riders tip back when the train starts, ahead when it brakes, outward in a curve. Before a stop some get up from their seat and walk to the door; whoever comes in looks for a seat, turns round and sits down. On the platforms people sit on the benches and get up when the train comes in, wait, freeze, talk in pairs, and turn their heads to the train.

**Zoo** (`zoo/guests.ts`): visitors come alone or in twos. Children are never alone; before, one visitor in five was a child on their own. They stop, point, take pictures, read signs, talk. In the rain they hurry.

**Music Box** (`musicbox/audience.ts`): talking and reading before the film, phones away when the lights go down (one stays on too long), laughter at nine moments of the film, applause. The organist plays with hands and feet.

**Elsewhere**: neighbors on folding chairs at the park fields read or eat popcorn between hits. At the beach, whoever's flash goes off during the plane show now holds up a phone.

**The player is noticed** (`src/game/passing.ts`, `g.passing.mind`) by riders, zoo visitors and the audience: a glance, sometimes a nod, a start when somebody races past, a look up at a jetpack, a wave back.

## Repaired on the way

- Trains of two lines could have the same number for their riders. A figure could then be shared between two trains. Fixed.
- Whoever boarded with the player vanished when the station was 95 m away. They stay now.
- In `flow.ts` a hand that a key holds still could not be moved on top, so some small hand movements of the locals (wiping, tapping, waving) were never seen. `loose: true` allows it; all loops of the locals and bystanders use it.
- Shoes of the simple body had no sole and looked like spikes when a heel came up. Four triangles more per figure.
- People sank 10 cm into the seats of the trains and the Music Box.

## Decisions

- No shopping bags for riders and zoo visitors: the bag hangs on the left hand and floated in front of the chest as soon as that hand did something.
- `life` 0 now also means no visitors at the zoo.
- Left out: a wave through the bleachers and the crowd at Wrigley Field (somebody else's), hoods (there is no shape for one), audible laughter.
- `STAND` in `trains/car.ts`: four places moved by up to 16 cm, closer to the poles.

## Tests

New headless suites: `company` (9 checks: nothing jerks, loops close, feet stay up, the player is noticed 7% of the time), `riders` (14), `guests` (8). All pass.

- `npx tsc --noEmit` clean, data tests 10 of 10.
- The whole headless set, 99 suites, with the common branch up to 9691453 merged: 1,578 checks passed, 17 failed in 14 suites.
  - `hall`, `halls`: mine. One had to wait until a local had finished a long sentence before asking again. Repaired, both pass.
  - `airraces` (slalom at the Gold Coast), `grounds`, `hawk`, `over-gates`, `river`, `tinker`: fail in the same way on the common branch without my work.
  - `meet-shows`, `meetfishing` ("1 more things in the scene"): come and go, on the common branch too.
  - `green`, `odds`, `stations`: failed once with the machine full, passed when run again.
  - `animals`: the goose, known from the kit report. Not run again.
- Browser: `gestures` 27 of 27, `figures` 6 of 6 (the simple body has 418 triangles, the limit is 420), `neighbors` 37 of 37, `zoo` 14 of 14, `trains` 7 of 7, `trains-ride` 10 of 10. `phone` 49 of 49. `zoo` and the trains ran before the last small repairs. `ui` was not run.
- Checks that were changed: `gestures` worked with exactly ten gestures in the game. It now takes the first ten and its own sixteen for the pages, finds "Fly the W" by name, and has one check more, that every open gesture can be made.
- After a second merge of the common branch (091efea and what came with it) again: 14 suites near this work, all pass but `stations`, which fails twice in the same way on the common branch (a triangle at Sheridan in the way of the cars, two legs of the track at Diversey). A third one there, a pedestrian at Diversey, failed once and passed when repeated.
- `trains-cost`: with a train in, Belmont has 98,000 triangles and Wellington 95,000, the limit is 90,000. On the common branch without my last commits: 98,000 and 91,000. Draw calls 25 at most, as allowed. The time the riders take per frame was not measured.

## Weak spots, for `LOG.md`

- When the player looks away in a train and back again, riders start their loop anew, because cars out of the picture are not worked out.
- Beyond about 15 m people fall back to the simple loops, so a rider with a book becomes one with the hands in the lap.
- Paths inside a car are lines with a corner. Two who come in at once can brush through each other in the aisle.
- A hand on a pole is up to 20 cm off for a moment (more than 8 cm in 0.1% of the pictures, 1.5 cm on average).
- Two talking on the way through the zoo gesture by chance; the words are not related.
- Not measured on a phone or a real graphics card.

## Pictures

`acting-gestures.jpg` (gestures before and now; "before" is the common branch at 0da3ac7, which already had the new body, not version 1 itself), `acting-people.jpg` (two who talk, zoo, Music Box), `acting-train.jpg` (from the game).
