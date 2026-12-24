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

RESULTS

## Weak spots, for `LOG.md`

- When the player looks away in a train and back again, riders start their loop anew, because cars out of the picture are not worked out.
- Beyond about 15 m people fall back to the simple loops, so a rider with a book becomes one with the hands in the lap.
- Paths inside a car are lines with a corner. Two who come in at once can brush through each other in the aisle.
- A hand on a pole is up to TODO cm off for a moment when the train brakes hard.
- Two talking on the way through the zoo gesture by chance; the words are not related.
- Not measured on a phone or a real graphics card.

## Pictures

`acting-gestures.jpg` (gestures before and now; "before" is the common branch at 0da3ac7, which already had the new body, not version 1 itself), `acting-people.jpg` (two who talk, zoo, Music Box), `acting-train.jpg` (from the game).
