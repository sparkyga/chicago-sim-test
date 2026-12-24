# Walk

Branch `claude/v2-walk`. The secret: the man of a walk light has left his lamp, and one walks beside him along the walls of Southport Avenue to the movies. About four and a half minutes at a stroll.

Pictures: `walk-silhouettes.jpg` (ways of walking and what he has instead of words, one row each: sore, as in the lamp, pleased, hurried, unsure, with a daisy, she; foot, hush, toe, point, hips, phew, curb, offer, knock, the letter A), `walk-street.jpg` (sign to bar), `walk-end.jpg` (corner to seventh row), `walk-snow-phone-lamp.jpg`.

## How it goes

1. At Addison Street, after dark, the lamp is lit, white and empty. Four visitors wait at the curb, two of them talk. ("It does not say walk." "It does not say do not.")
2. Round the corner he sits on a NO PARKING sign and rubs a foot. He sees the player, a finger where a mouth would be, hops down. The first steps hurt.
3. The wall ends. He tries the dark with a toe, as one tries cold water, and points at the ground: "Light" (F, or the prompt). He tips over his feet from the wall onto the ground and walks where the light is. Without it he is back at the wall, hands on his hips.
4. On a blue square sits somebody just as flat, and waves. On that lap he does the last thirty metres.
5. Orange light. The other half of the signal, two metres high, comes round the corner on two fingers. Numbers on the wall from 9 to 1. Light on it: the first time it makes a fist, the second time it shows its palm, then it does not care.
6. BAR has a dead letter. He jumps onto the ledge and is the A. The hand reads R, A, B, thinks, and goes in. Its glow stays behind the round window.
7. Pleased with himself to the corner, over Waveland Avenue in the player's light, with a look left, right, left at the curb.
8. He takes a daisy from the window of the flower shop. One is missing from then on.
9. In the lobby of the Music Box there are two doors. The man on the one looks at him, at her, at him, at the wall between them, and knocks on her frame for him. She climbs out. They leave hand in hand through the velvet; two heads sit in the seventh row.
10. From then on there are two in every walk light of the city. Back at Addison Street the four cross. On her plate hangs a note.

## His walk

A real body walks with the engine of `mover.ts`, and its bones are pressed flat, so his feet stand as well as everybody's. On top: elbows at a right angle that swing farther than anybody's, and a head that sits loose on a spring and arrives half a beat late. It has no face, so where he looks is where the head slides. He walks in seven ways: sore, as in the lamp, pleased, in a hurry, not sure of himself, with a flower, and she in hers.
Wherever limbs lie over each other a dark line runs between them. Without it a finger before the face or hands on the hips cannot be seen in a silhouette.

## Decisions

- **On open ground he is slanted**, with his head away from the player and as long as it takes to look upright from there, like chalk on a pavement. Square to his way, as first built, one walking behind him saw somebody lying down. His feet stay nailed either way. On snow he gets a dark ground, white on white was lost.
- **Seventh row, not the first.** Twenty-six metres away two heads were two dots.
- **The plates on the doors are as large as life**, so nobody has to change size and one can follow the looks from the stairs.
- The bar is on the blank end of the long wall, where there are four and a half metres of brick. The two houses behind it have windows everywhere.
- He never takes the player over: no act, all keys stay. The lobby takes the claim `musicbox` for as long as the player is in it and gives it back when they go past him into the hall.
- What has been reached (the long wall, past the bar, over Waveland Avenue, the daisy) is kept in the save. The next evening he sits there.
- The brief's hand sees with its thumb; here it also hurries when he waits for a slow player and never catches him, because it goes by his place and not by time.
- **Left out:** the cab that brakes (the ordinary traffic stops for a player in the street), posters whose eyes move, the bench of made-up shop signs. None was needed for the story.

## Changes to shared files

- `materials.ts`, `props.ts`: the face of a walk light is one sheet; man and hand are drawn by the shader, sharp close by, a spot of light from afar. Fewer triangles than before (2 for 22). New: `U.uWalk`. The times of the lights are untouched. The hand is a deeper orange, it had burnt out to yellow.
- `yards.ts`: a garden gate was put up even where its fence was refused, and stood alone in the lawn. Now it goes with its fence.
- `musicbox/lobby.ts`: one pilaster and its lamp on the landing are gone, the doors are there.
- `clearing` on Southport Avenue: no parked cars in the curb lane from Addison Street to the Music Box, a fence and the trees at the lot, four street trees before the long wall, whose crowns hung down to eye height.

## Tested

- `walk` (9 checks): the table of fronts against the solid walls, the whole story, two in every light, the four crossing, a stroller at 1.35 m/s (293 s) and a runner at 5 m/s (254 s), the hint by day, cost: under 1 µs a frame by day, 60 to 180 µs in Node with him about.
- `walkaway` (5): the whole way with keys (W, mouse, one E) in 257 s; the lamp off 50 times on open ground; left alone in five stretches, then a day, then the next evening; a teleport out of eight moments.
- `walklight` in a browser (17): white on the wall and in the beam by pixel, at most 2,564 triangles and 11 draw calls, set built in 4 ms, nothing left in the scene, a finger on "Light" on a phone both ways.
- A script compared hips and shoulders from picture to picture through the whole story. It found snaps at every sit-down and jump, a ride during which he stood still inside, and a jump of 80 cm at the ledge. All mended; the largest step left is 36 cm, where he sits down on the lap.
- All 132 headless suites once, on the common branch at 034b2e9c merged: 2,406 of 2,414 checks, eight failures in seven suites (animals, free, net, street, tennis, traffic, visit). Repeated on that state and on the plain common branch: `visit` fails alike on both (people drawn into one another at 1 to 2 cm), `free` failed once without this work and not with it, `animals` failed another check each time here and none on the common branch in one run, the other four passed on both.
- Browser: `gpu` 3, `shows` 12, `street` 20, `exteriors` 23, all passed. `sidewalk` fails one check now and then, another one each time, on the common branch too: it counts strollers who come by chance. `skyline` fails two budgets at the zoo and the ponds; not compared with the common branch.
- After the last merge (287e3b18): types, data tests 15, `walk` 9, `walkaway` 5, `walklight` 17, all passed. `houses` 3 of 4: it misses the building of `cards-room` (110.8, 649.5) in `hung.ts`, which came with that merge and is not of this work. The full set was not repeated on it.
- Looked at: every stretch in summer, the first half in snow, the chase in rain, the first stretch in third person, phones both ways.

## Wrong or approximate (for `LOG.md`)

- **Nobody has heard it.** The relay in his steps, the hum of the hand and the notes were set by their numbers. While he is within 30 m the soundtrack is silent.
- **Nobody has played it who did not know it.** Whether people understand without words that he needs light is a guess. The prompt "Light" and the journal help.
- Who walks close to the wall (3 m) sees of the hand mostly the light that creeps along behind him. From 5 m it is in the picture.
- In third person the player's own figure can stand before him; one has to turn the view.
- When he goes from the wall round a bay he moves up to 60 cm toward the street within a step.
- On a lawn blades of grass are lit but do not cover him.
- Sixty metres between Waveland Avenue and the flower shop have nothing but his walk in them.
- The four visitors cross with the light, but turning cars do not know about them.
- Trees and a fence on Southport Avenue are gone that the map has.

## For others

- "The man from the walk light" in `docs/building.md` has what can be used elsewhere: flat figures, `U.uWalk`, a story as generators.
- `node tests/tools/flat.mjs out.png <names>` draws strips in two seconds; `node .v2/tools/walk.cjs out.png --stage 2 chase+4 letter+6` takes pictures at moments of the story.
- `extra`'s poster and marquee are untouched. While somebody is in the lobby with him, `musicbox` belongs to `walk`, and "Take a seat" is not offered; it comes back as soon as they walk past him into the hall.
