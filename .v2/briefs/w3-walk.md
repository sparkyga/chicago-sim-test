# Builder "walk": Walk

**Owner's wish, in our words:** a few secret quests that show ??? and are found by just playing.

The little white man of a walk signal has left his lamp, and one walks beside him to the movies. No words after the first minute. Start after `.v2/briefs/w3-kit.md`, `street` and `houses`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`; from `street`: `P.SIGNAL` in `src/world/build/props.ts`, code 14 in `src/render/materials.ts`, `light()` in `src/landmarks/street/net.ts`; `src/landmarks/musicbox/{hall,front}.ts`; the beam (`uBeamP`, `uBeamD`).

## Where, when, how found

Southport Avenue, east side, from the light at Addison (-1161, -3008) to the Music Box (-1156, -3321): 313 m, the way everybody takes from the L to the movies. Any season, after dark (sun below -6°). Four to five minutes.
Walls: a corner house of 25 m, none for 56 m (alley, parking lot), a long low shop front (58 m), four houses, Waveland Avenue, then 100 m of brick up to the marquee.
Every crossing with a signal has a walking man now. At this one the lamp is lit, white, and empty. Four people stand at the curb, no car far and wide. "It does not say walk." / "It does not say do not." They are visiting. They wait.

## What happens

1. Around the corner, on the wall, flat as paint and white as light, somebody with a round head sits on the edge of a NO PARKING sign and rubs a foot. He sees you. He lays a finger where a mouth would be.
2. He walks. It is all he can do, but that he can: 1.6 m/s, over brick, glass and doors. He looks round to see whether you come.
3. **The parking lot.** The wall ends. He stands at the edge, looks at you, points down. He needs something bright to be on. Shine on the ground (F, prompt "Light"), and he steps down into the beam, long and slanted across the pavement, and goes where you point it. If the light gets away from him he is back on the last wall, hands on hips.
   In the middle of the lot, on the blue square, sits somebody just as flat, in a wheelchair, and has been watching. A wave of the hand. He sits down on the lap, and they do the last thirty meters in three seconds. That one is the fastest of them all.
4. **The long wall.** Orange light comes round the corner. Then a hand, as big as a car, walking on two fingers, feeling along the shop front: the other half of the signal. It wants him back. On the wall stand numbers: 9, 8, 7. He walks faster. He cannot run. Your light on the hand makes it close for two seconds, and it does not like it a second time.
   Over the last door hangs a neon sign with a dead letter in the middle: B R. At 1 he stands in the gap, legs apart, arms across. BAR. The hand arrives and feels one letter after the other. It thinks. Then it goes in. Through the window one sees it glow at the counter. It has been a long shift.
5. **Waveland Avenue.** He stops at the curb and waits for the light. There is none here, and if there were, it would be him. Left, right, left. Over in your beam, in front of a cab that brakes.
6. **The flower shop,** daisies painted on the window. He takes one. There is a gap in the row from now on.
7. **The lobby of the Music Box.** Along the wood panels, past the posters, which look after him, to two doors that this lobby lacks so far. On one door the plate with the man. He stands. He has always only stood. On the other the plate with the one in the skirt, and she has been standing there for as long as he has been walking.
   He holds out the daisy. She looks at it. The standing man looks at him, at her, at the wall between them, and does the one thing he can do: he reaches over and knocks on her frame for him. She climbs out. The plate is blue and empty.
8. They go along the wall and through the velvet, and for a moment two flat heads sit in the front row, black against the light of the screen.
9. When you are back at Addison the light says walk. Two people, hand in hand. The four cross the street. From tonight there are two of them in every light of the city, for good. The orange hand now and then forgets itself, and waves.

**Nobody can lose him.** He waits after 20 m, sits down where he is after 40 (legs dangling from a sill) and is there again the next evening. The countdown runs by his place, not by time: the hand always arrives when he stands in the gap.
**Controls.** Walking, looking, the light: F, RB, on phones the prompt "Light".

## Journal

`{ id: 'walk', name: 'Walk', secret: true, xp: 400, hint: 'At one corner the light has nobody in it.', what: 'Walked somebody to the movies on Southport Avenue.', steps: ['He is on the wall. He needs something bright to walk on.', 'They have him almost. Keep going north.', 'He is in the lobby of the Music Box.'] }`. The hint shows after a green light at that crossing by day (he is already gone, but it is too bright to see where).
Reward: a tee with the two on it, and a change on every corner of the city. On the empty plate hangs a note in Dot's hand: "Ladies: she is out. Same door." News: ad "MISSING from his post: one pedestrian. White. Last seen walking." head "HAND SEEN AT BAR. 'LONG SHIFT.'"

## To build

- **The lamp:** `street` draws man and hand as a few small blocks on each mast. Make each one quad whose figure is drawn in the pixel shader from ten round strokes, sharp from 1 to 60 m. Uniforms: `uWalk` (1 or 2 figures) and one place where it is empty. At the end they swing their legs, two pictures a second.
- **The same figure with joints** for walls and ground: a bright flat mesh of round strokes, 5 cm in front of the outermost edge of the wall, with a soft light on the bricks around it. Poses: walk, wait, look back, finger to the mouth, point, hands on hips, sit, ride, squeeze, pick, hold out. He is the actor: every pose reads as a silhouette at 15 m.
- **The path:** measured from the real walls when the site is built (rays from the sidewalk every 50 cm, 1.6 m high; bays he steps around). In the lot he lies on the ground, feet at the near edge of the light.
- The hand with fingers that walk and feel; numbers, wheelchair, neon, five signs of shops that do not exist, posters whose eyes move, two doors, three plates, the four at the curb.
- Sound: his steps are tiny clicks of a relay, the hand hums at 60 Hz, the neon buzzes. `music: 'none'`.

## Traps

- At most three flashes a second for everything orange.
- Keep parked cars out of the curb lane for these 313 m (`clearing`); he waits while somebody stands in front of him.
- "extra" owns the marquee, you own the two doors. `claims` on `musicbox` for the lobby.

## Prove it

- Headless: follow at every speed, run ahead, walk away at each stretch, come back tomorrow, daylight in the middle, teleport, menu, vehicle; light off at the worst moment 50 times; old save; signals keep their timing.
- `street`, `sidewalk`, `shows`, `exteriors`, `gpu` still pass.
- Pictures of each stretch at eye height, dry, in snow and rain, first and third person, phone both ways; a strip of each pose; the lamp at 3, 15 and 50 m.
- At most 20,000 triangles, 12 draw calls; no cost by day.

Order: lamp, figure with joints, walls 1, 2 and 7, lot, hand and neon, crossing, plates, front row, people at the curb, flower. Leave out from the end; the parking lot last of all.
