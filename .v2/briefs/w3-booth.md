# Builder "booth": two secrets with your own face

**Owner's wish, in our words:** a few secret quests that show ??? and are found by just playing.

Two small ones that both use the player's own figure a second time. Start after `.v2/briefs/w3-kit.md`, the new bodies and `acting`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/anim/body.ts` and `.v2/reports/figure-2.md`, `src/game/avatar.ts`, `src/ui/photo.ts`, `src/game/{looks,emotes}.ts`.

# A. The fourth picture

A photo booth stands on the sidewalk of Damen Avenue, against the wall beside the club at (-2269.4, 1912.6), under its neon. Lit sign: FOUR FOR A QUARTER. People sit down in photo booths; nothing else points at it. Any hour, any weather, all year. Six strips of 20 seconds, in one go or over days. It belongs to the sidewalk and says nothing about the club; in `places.ts` the sentence about an album cover has no source: make it "There is a photo booth by the door."

1. Curtain, dark glass that mirrors you, a countdown 3 2 1. For each flash choose a gesture (left and right). A strip drops into the slot outside, gray and grainy, with you on it exactly as you look. Three times you. The fourth picture shows a man in a hat on the same stool, very surprised.
2. Next strip. In the fourth picture he holds up a piece of cardboard: WHO ARE YOU. From now on there is cardboard in the booth for you, too, before the fourth flash: A CUSTOMER / WHO ARE YOU / WHAT YEAR IS IT
3. IT IS 1936. WHAT IS IT THERE. You: (the real year) / LATER
4. He has thought about it for a while; there is only one question: DO THE CUBS WIN. You: YES / NOT YET / 2016
5. Whatever you say, it ends with 2016 ("YES" brings WHEN, "NOT YET" brings WHEN THEN). In the next picture he holds no cardboard. He sits there with his hat in his lap.
6. OK. NO RUSH.
7. Step out. In the frame on the side of the booth, among old strips, there has always been a yellow betting slip that nobody looks at (it is there from the first day; check that it can be read before). Now one does: "October 2, 1936. One dollar on the Cubs. Year: 2016." Under it on a typed label: "Nobody ever found out how he knew."
   Next to it a group picture from 1936, twenty-three people with hats. There was a gap in the second row. Now somebody stands in it, in your hat, with your face, and all the others have an arm around them.

True: on October 2, 1936 the Yankees beat the Giants 18 to 4 in the World Series; the Cubs had won 1907 and 1908 and then not until 2016. 108 years. He is called Gus; that is only written on the slip.

**Afterwards** the booth stays a booth, with four pictures of you. Once in twelve strips Gus is in the fourth and waves.
**Controls.** A and D (arrows, stick) choose, Space "Now", E "Get out". `keys`: all three. The last strip can be looked at with E at the frame, and saved like a photo (K).
**Journal.** `{ id: 'booth', name: 'The fourth picture', secret: true, xp: 108, hint: 'Four for a quarter. Look at the last one.', what: 'Met somebody in a photo booth on Damen Avenue, ninety years apart.', steps }`. Hint after the first strip. The strips with him and the group picture are shown on the page of the quest (canvas, drawn again from the look that was worn then: keep looks as short text in `counts`-like keys, or keep the pictures in IndexedDB with a fallback).
News: ad "PHOTOS, four for a quarter. Fourth one not guaranteed." head "1936 BET PAYS OFF. WINNER COULD NOT BE REACHED."

**To build.** The booth (wood and enamel, curtain, stool, lamp, slot, frame); a second figure of the player for the pictures, since the first one hides its head in first person; a small scene of its own, 320 by 240 per picture, one frame each, then gray, grain, a slight tilt and a flash that burns the nose on a canvas; Gus with six poses and a face that can be surprised, think, and be happy without moving much: work longest on this one face. The group: twenty-three figures from the same body, painted flat.

# B. The other one

Alta Vista Terrace, middle of the street (-539.9, -3539.8). True: every house here has its double diagonally across, at the other end of the street. So have you.

- After 22 h until dawn, on foot, inside the block (z -3585 to -3490). At the far end, on the other sidewalk, somebody stands still when you stand still, wears what you wear, walks when you walk, waves when you wave, jumps when you jump: your own figure, turned by 180° around the middle of the street, on their own ground, without a sound and without any delay. In fog and snow one sees only that somebody is there.
- Houses, stairs and trees are not quite the same on both sides. The other one walks through nothing: if their place is blocked they stop, and that is the moment you know that they are real.
- The only place where one can meet is the middle. There they stop, one step in front of you. "High five" (E).
- Then, for once, they do something you do not do. They hold out a boot. Whoever has fished one knows it: size 11, the **left** one. This is the right one. If you have none yet (`fish.junk.boot`), they look at your empty hands and shrug. "Come back with the other." The journal keeps that as a step. With both: a pair of boots for the Look tab.
- When you walk away they walk away. After the boot they are only there on nights when it snows, and they wave first.
- Shadows, breath and footprints in the snow: two pairs. In first person you see yourself come toward you; that is the picture.

**Journal.** `{ id: 'double', name: 'The other one', secret: true, xp: 100, hint: 'On one street everything is there twice.', what: 'Met the other one on Alta Vista Terrace.', steps: ['They have the right boot. The left one is somewhere in the lake.'] }`. Hint when somebody has walked through the street at any hour.
News: ad "BOOT, right, size 11. Have been waiting for the left." head "PAIR OF BOOTS COMPLETE."

**Traps.** Vehicles, water, teleport, a gesture that dances through the middle, sitting, falling: the other one follows every pose or is simply not there (fade within 0.3 s when you are not on foot). Never two shadows for one figure; hats and hair of the look at once when it changes. Second figure only here: no cost elsewhere.

# Prove it

- Headless: all answers in all orders; leaving at every flash; strips on several days; a changed look between strips; without IndexedDB. The double: 10,000 random steps, always mirrored to 1 cm where the ground allows; with and without the boot; at 21:59, 22:00 and sunrise; menu, teleport, vehicle; old save.
- Pictures: all strips as one sheet; Gus in all six poses beside a photo of the time (`ref`); booth by day, at night, in snow; the frame before and after. The double from 90, 40, 10 and 2 m, first and third person, in snow and rain. Phone both ways.
- `exteriors`, `gestures`, `fishing` still pass. Booth at most 12,000 triangles.

Order: booth and strips, Gus, slip and group, then the double. Leave out the once-in-twelve and the snow nights first.
