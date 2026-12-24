# Builder "bottle": Bottle post

**Owner's wish, in our words:** more fun things to do, spread across the map.

A child on the other side of the lake writes. The live wind is the mail. It takes about a week of real days, two minutes at a time, and ends with a light on the horizon. Start after `.v2/briefs/w3-kit.md`; the water of `free` should be merged.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `w3-bottle/letters.md` beside this file (all texts), `src/core/live.ts` (wind), `src/landmarks/lawn/stones.ts` (the throw), `src/game/quests.ts`, `src/core/prompts.ts`, `src/ui/hud.ts`.

## Where, when, how found

The edge of the water on North Avenue Beach, (2146, 601), 95 m from where a new game starts. The far end is Bridgman, Michigan, straight across, 54 miles. Every hour, weather and season; in deep winter the bottle lies on the rim of ice. The last night needs the dark and a clear sky.
From the path one sees a glint every four seconds and hears a glassy clink in the surf from 30 m. A clear bottle with a paper in it, a red mitten tied around its neck. Glint and clink only while `g.claims.calls('beach', 'bottle')`; the bottle itself is always there. The quest is in the journal from the start, with a pin.

## How the mail works

1. Pick up the bottle: the letter opens. Turn the page, choose an answer (two or three, one of them may depend on the save), and it goes back into the bottle with your note. "Throw it": hold Space, let go; any throw counts, a good one flies farther. It bobs, drifts and is gone after 20 s.
2. The notice reads the wind: "Wind from the west, 14 mph. This will be quick." / "East wind. It may be back before it is gone." / "No wind at all. Winnie will have to wait."
3. **Reckoning.** One way is ten hours of calm. Each hour of real time counts as `1 + w / 8` hours, at most 4, where `w` is the live wind in mph along the direction the bottle travels (yours goes east, hers comes west; wind against it counts as 0). So an answer takes 5 to 20 hours. While nobody plays, the wind of the last look is used. Use `stamp` and `since` (`days.ts`): a clock set back never makes the wait longer.
   The very first answer takes 15 minutes of play (or the next session, whatever comes first): "It found a current." Whoever stays for one evening has had two letters, and that is a nice evening too.
4. When there is mail at the start of a session, once, no marker: "Something glints at the water's edge on North Avenue Beach."
5. The next letter's first sentence answers what you wrote. Six letters, all in `letters.md`.

## The last night

Letter 6 has a hat in it and a plan. With sun below -9°, cloud under 60 %, sight over 8 miles, standing within 6 m of the water between z 560 and 660 and looking east (within 35°): the prompt "Blink three times" (F works too; the flashlight is there already).
On, off, on, off, on, off. Three seconds of surf. Then, on the horizon, one yellow point: on, off, on, off, on, off. A pause. Then it goes completely wild, eleven blinks in four seconds, none faster than three a second. Then one long one, swung from side to side. Then dark. No text for six seconds; then only: "Bottle post. 54 miles."
Not dark or not clear: the journal says "Not tonight. One has to see far." and `later()` offers "Make it a clear night" (this uses the settings, as N does).
From then on she blinks back on every clear night, for good. Thirty real days later one last bottle with a postcard.

**Controls.** E picks up, turns the page and closes, answers as in `g.ask` (with the letter still in view), hold and release Space to throw, F or the button "Blink". On phones everything is a button. Whoever closes a letter without answering finds it in the sand again.

## Journal

`{ id: 'bottle', name: 'Bottle post', xp: 300, x: 2143, z: 601, look: [2160, 601], what: 'A bottle keeps washing up on North Avenue Beach. There is a letter in it.', steps: ['The answer is on its way across the lake.', …, 'Stand at the water on a clear night and look straight across.'] }`. Steps by letter; while one waits the step says how far the bottle is: "About halfway. The wind is from the east." All letters can be read again on the quest's page.
Reward: "Lake hat", blue with a gray stripe, knitted. News: ad "KETCHUP BOTTLE, empty, gladly returned. Bridgman, Mich." head "LIGHT SEEN OVER LAKE. WITNESS: 'IT WAVED.'"

## To build

- Six letters and a postcard as pictures: lined paper with folds and a water stain, a **pencil alphabet of our own** (single strokes with a wobble that differs per letter instance, better than any installed font), crayon drawings with a real child's logic (what is important is large; the sun has a face only once). Work on these longest: they are the quest.
- The bottle: glass with paper inside, mitten, rolls on the swash with the waves, lies on ice, floats after the throw, fades 60 m out.
- The point of light: 0.6° above the horizon line of the lake at 6 km, only a tenth of the haze, a short streak on the water under it. The skyline and the crib light stay darker than it.
- Sound: clink, paper, cork, pencil; at the end nothing but surf.

## Traps

- One new thing at the beach per visit: `calls`. The courts and the boat race are next door.
- The waterline moves with lake level and season: find it at run time along z 601 (land to water), not with a fixed x. In summer swimmers and towels: `clearing` r 2.
- Text size on a phone held upright: 34 letters a line at 360 pixels.
- No internet: calm counts. A new device with the same save goes on.
- It must stay a child writing. If a line sounds like a greeting card, cut it.

## Prove it

- Headless: a simulated week with west, east, no wind, no internet, a clock set back and forward, two sessions a day and one a month; all answers; leave the letter at every page; full journey in one test; the thrown bottle in ice, waves, fog; the last night with cloud from 0 to 1; old save.
- Pictures: the bottle at noon, dusk, night and on ice from the path; all letters on phones of 360 and 412 pixels and at 1280; the light on the horizon at night with K. A strip of the light.
- `lawn`, `phone`, `start` still pass. At most 6,000 triangles.

Order: letters 1 and 2 with alphabet and drawings, throw, reckoning, the last night, letters 3 to 6, postcard. First to go: the variants of the first sentence.
