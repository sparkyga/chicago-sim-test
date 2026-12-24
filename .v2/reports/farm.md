# farm: Nobody beats Ruth, and They say moo

Branch `claude/v2-farm`. Pictures: `farm-ruth.jpg`, `farm-moods.jpg`, `farm-barn.jpg`, `farm-phone.jpg`.

## Ruth (`src/landmarks/ruth.ts`, `src/landmarks/ruth/`)

- A booth beside the gate of the hen yard, (1339, 308.6), its front to the path from the entrance. Nine lamps in glass, a window, a head board with number wheels, a strip of bulbs, an organ with five tunes of its own.
- Ruth stands behind the glass and walks to the lamp she wants. Only the lamp at the top right is in reach from her window. So it can be seen why she pecks that one when she looks at the cow.
- The cow stands on the lawn behind the booth, in line with the window. Every 27 to 37 seconds she lifts her head, draws a breath of 1.35 s and moos. A lamp set between 0.4 s before the breath and 1.9 s after its beginning is answered without looking.
- She opens on all nine lamps in turn, in the order 5, 1, 2, 9, 7, 6, 3, 4, 8.
- The first win has an ending of 17 s with Otto, his cap and an egg. Later wins are short. The egg stays in the window, the count stays on the board.
- `ruth/rules.ts` has no graphics in it. The hint after ten lost games is in `ruth/otto.ts`.

## The barn (`src/landmarks/moo.ts`, `src/landmarks/moo/`)

- From 22 to 5 the south door is open by a hand's breadth, light falls out, and one hears them. By day a note on the door leads to `later`.
- `talk.ts` has all words: ten talks, six interludes, three beginnings, the end, a line after the hum, Christmas Eve. Six talks, all interludes and the line after the hum are new.
- Every interlude is something one hears and would like to see: it rings, paper rustles, hooves on wood. Who opens their eyes then sees it. The six sights come in the order of the brief.
- When the eyes open, the sentence breaks off. After about a second the player blinks, and then they stand in a row.
- The hum is four voices in three, 39 s. After it: "Is it asleep?" "Let it."
- On a phone the button for the eyes stays. With keys it is held.

## Decisions

- The booth faces north-east, not south as the brief suggests. Visitors see its front from the path, and the cow can stand behind the window.
- Christmas Eve lasts from 22:00 on December 24 to 5:00, not only at midnight, or hardly anybody would meet it.
- Before the end, captions say "Low voice", "Worried voice" and so on. Afterwards they say who it is.
- Ruth is at the barn from 22 to 5, and her booth is empty then. From sunset to 22 she sleeps on one leg.
- One cow fewer in the pasture, for the one behind the booth. The cow from the milking stall is the guest in the barn, so there is no milking then.
- A row without losing goes on over visits. The card shows at 3, 6 and 10 and when she ends it.
- Whoever is in the barn when it strikes ten is put in front of the row, and the door is open.

## Changes in shared files

- `zoo/barns.ts`: the two leaves of the south door are drawn by `moo/doors.ts` now. `DAIRY` and `NAVE` (light of the nave) are exported. A small window is new on the west wall.
- `zoo/life.ts`: `Animal.called` keeps an animal away for the night; `greet` can be mute. `zoo.ts`: the pig says moo after the quest, Otto has three new lines.
- `core/murmur.ts`: `utter(text, voice, level, pan)`, with `stop`.

@@TESTS@@

## Wrong or approximate (for `LOG.md`)

- I could not listen. Tunes, voices and hum were checked by level and spectrum only. Whether the hum is beautiful, somebody with ears has to say.
- Nobody has tested whether people find the way to beat Ruth. The signs are the breath, the head in the window, and Otto.
- The first time through the barn takes about 1:55 until the cow speaks to one, and 39 s more for the hum. That is longer than the two minutes of the brief.
- The pony's glasses are thin and hard to see on a small phone.
- The window in the barn looks onto a wing of the same barn, not outside.
- The pig's hoof does not quite hold the receiver.
- Not tried on a real phone or with a real controller.

## Tools

`.v2/tools/farm/sheet.cjs` (moments on one sheet, code in the page), `.v2/tools/farm/hear.cjs` (sounds into a file).
