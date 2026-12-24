# The film: three minutes that show everything

The game has a trailer of 88 seconds from version 1 (`trailer/`, method in `docs/building.md`, "The trailer"). Now it gets a film of **about 3:00**, 1920 x 1080, 30 pictures a second. It shows every feature of the game, with the feeling of the first cut: wide quiet pictures of the city, then quick cuts on the beat, short captions, music that carries it, a small joke after the end. Longer, with more camera work, more cuts, more text, more music.

It is also a quiet tutorial. Whoever has seen it knows how to play, without having been told that they were taught. So:

- Things come in the order in which one needs them: look and walk, the map and the way to a place, something to ride, people, a game, a quest, records, one's own look, the hidden things.
- When a key matters, its key cap stands small in the picture as part of the design, pressed in the moment it acts: `W` `A` `S` `D`, `Shift`, `Space`, `E`, `G`, `M`, `J`, and so on (the real ones: the page "Controls" in the menu, `src/ui/menu.ts`, README). Once, for three seconds, the same on a phone with a thumb.
- We see the interface react: the pin drops, the route appears, the bar of points fills, the medal lands. Never a sentence such as "press M to open the map".
- Captions are short and plain, sentence case, no sales talk, no exclamation marks. Three to five words, now and then a number that is true.

## What has to be in it

The real city from real data (streets, 60,000 houses, lidar heights, the lake, landmarks by day and night) · walking, running, jumping, climbing, ladders, swimming, sitting down · first and third person · the small map, the big map, pins, jumping to a place, routes, addresses of the grid, neighborhoods and places announced and collected · vehicles from the garage: bicycle, moped, skateboard and what else there is up to boat, hovercraft, jetpack, helicopter, seaplane · points and what they unlock · the L, on the platform and inside, buses, traffic · the time of day, the weather and the season of Chicago as they are now; rain, snow, autumn, sunrise, night · all games at least for a moment: baseball first (at the plate in the big park, balls caught on Waveland, the strike zone on a school wall), basketball, tennis, volleyball, bags, golf, minigolf, skipping stones, fishing in summer and through the ice, pinball, the claw and the rope at the arcade, the wieners stand at rush hour and the others in the journal · races on the water and in the air with ghosts, medals and one's own record · quests: a real place and a little show, the Music Box first · the locals and what they say, gestures, animals, the zoo · looks and what they unlock · the journal with its pages, wildlife, postcards · the music player and its songs · photo mode · options for the interface · the version for phones · the edge of the map as road works · saving and taking progress along.

**Do not give away:** what the secret quests are and how one finds them (the journal shows `???`, a glimpse of one second is allowed), where the three keys and the chest are, how the quests end.

## A first draft of the course

The director may change it, but not lose anything of it. One day, from the first light to the night train.

- **0:00 Dawn (14 s).** The lake, gulls, the skyline out of the haze, low over the water to North Avenue Beach. Almost silent. "Every street. Every house." Then from high up all the roofs in the first sun, with the true number of houses.
- **0:14 First steps (18 s).** Bare feet in the sand. Look around, walk, run, jump, up a lifeguard's chair, a dive, out of the water again. The key caps of walking, each pressed as it is needed. The view changes from the eyes to over the shoulder in mid stride.
- **0:32 The way (16 s).** The small map in the corner fills the picture, a pin drops, a blue line runs through the streets, and one is there: Wrigley Field, its name comes up, a place is counted. The sign with street and address.
- **0:48 Wheels, wings, water (24 s).** The garage opens. A vehicle on every beat, each one going somewhere worth seeing, the picture handed on from one to the next (bicycle passes the moped, the moped the taxi, the train crosses over it, out over the harbor). The bar of points fills, a lock opens. The longest breath: straight up with the jetpack until the city is a map.
- **1:12 People (14 s).** Somebody to talk to, an answer, a wave from the wheel of gestures and one back, a dog, pigeons that fly up through the picture, the zoo.
- **1:26 Games (32 s).** The crack of the bat on the first beat, the ball out over Waveland Avenue and into a glove there. Then everything else, two or three beats each, matched by movement: a throw becomes a serve, a splash becomes a stone on the water, a rolling ball becomes a ball in a pinball table. Records come up: "Your best."
- **1:58 Races (16 s).** Three lights, a boat beside its own ghost, through under a bridge that opens; a seaplane between towers and rings; a medal lands on the page.
- **2:14 Quests (20 s).** Music down. The Music Box by night, the lights go out, the projector starts. Glimpses of two or three others, no ending of any. The journal: names, ticks, and three lines that say `???`.
- **2:34 It is Chicago out there (12 s).** One corner, one camera, the same person walking: rain, autumn, snow, night, and the clock with the real time and weather.
- **2:46 Yours (8 s).** Clothes, the photo mode, a song that starts and its name, switches for the interface, the same city on a phone.
- **2:54 Night (8 s).** The last train over the street, windows lit, the title. After it, two seconds that make one smile.

## Who does what

One session leads (director and editor), one writes the music, four film. Branches `claude/v2-film` (director: `trailer/`), `claude/v2-film-music`, `claude/v2-film-a` to `-d`.

- **Director**, first 40 minutes: write the plan `trailer/plan.md` (chapters with times, every shot with number, seconds, place, hour, season, weather, camera move, what happens, caption, key caps, who films it), `trailer/cut.json` for the new film (keep the old one as `trailer/cut1.json`), key caps, phone frame and chapter titles in `trailer/rig.cjs`, one finished shot as the model for all. About 70 to 85 shots, 1.2 to 6 seconds each, quick ones in bundles on the beat. Push, tell the music and the cameras by message. Then review contact sheets, order retakes, edit, mix, and be the strictest critic of all.
- **Music**: 3:00 to 3:05 of one piece on the theme of the first film (`trailer/music.py`, the new melody), in the plan's chapters: quiet beginning at dawn, first steps, a groove for the vehicles, something playful for the games, air for the lake, the night, a big finish, the small joke. A tempo map with the times of all bars and hits goes to the director within 25 minutes, so that cuts can sit on beats. Then the finished track, sounds of the shots (`sound.cjs`), mix at -14 LUFS, peaks under -1 dB.
- **Cameras** A to D: a quarter of the shots each, written as `trailer/shots/<letter>.cjs`, first as contact sheets (`--every 6 --sheet`), then in full. Rules of thumb: something moves in the front, the middle and the back; the camera moves slowly and on a curve; people walk through on their way; light from the side; no wall fills the picture; nothing pops up; third-person shots show the new way of walking. Check every shot as a film at full speed (strip of every third picture), not only as stills.
- Finished shots go as `trailer/clips/<shot>.mp4` (H.264, crf 14, no sound, each under 40 MB) to the camera's own branch and nowhere else; sound lists as json beside them. These branches are never merged; clips are deleted when the film is done.

Drawing a picture takes seconds without a graphics card. So: first everything small and rough, then in full, two or three browsers at once per machine, and nothing twice.

## Times (UTC)

17:30 start · 18:10 plan and model shot · 18:20 tempo map · 19:15 contact sheets of all shots · 20:15 first rough cut with music · 21:15 all shots in full · 21:35 finished film: H.264, yuv420p, 1920 x 1080, 30 fps, AAC 224k, under 95 MB, on `claude/v2-film` as `trailer/film.mp4`, and a message to the lead with length, loudness, contact sheet and what is weak.
If time gets short, cut shots, not care.
