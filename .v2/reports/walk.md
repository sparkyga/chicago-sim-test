# Walk

Branch `claude/v2-walk`. The secret: the man of a walk light has left his lamp, and one walks beside him along the walls of Southport Avenue to the movies. About four and a half minutes at a stroll.

Pictures: `walk-silhouettes.jpg` (his seven ways of walking and what he has instead of words, as strips), `walk-street.jpg` (the way in the game), `walk-end.jpg` (bar, daisy, lobby, lamps), `walk-snow-phone.jpg`.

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
