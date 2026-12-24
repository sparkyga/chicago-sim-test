# Builder "parade": After you

Eighteen musicians have been standing at a green light since 1987, because nobody goes first. Whoever walks in front of them is the drum major. Start after the new bodies, the Mover, `acting` and `street`; stiff legs would kill this one.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, `src/render/people.ts` with `.v2/reports/figure-2.md`, `src/landmarks/street/net.ts` (what the lights show), `src/landmarks/shows/kit.ts` (`line`, `Tune`), `neighbors/things.ts` (things in hands).

## Where, when, how found

The band stands on the sidewalk at Fullerton and Stockton (1178, -620), three files of six, in uniform; Pearl sits in a lawn chair on the promenade by the Theater on the Lake (1650, -806). 580 m apart, along Fullerton, over the harbor bridge and under the Drive at (1554, -680), three to five minutes. Any hour, any weather, any season. Quest pin at the band.
The light turns green. Eighteen feet lift. Nobody goes. It turns red. Gil, trombone: "We follow the drum major. He went ahead to see if the street was clear. In 1987." And: "We are expected at the lake at three."
Pearl: "I am waiting for a concert. They said three o'clock." Nobody tells you that these two belong together.

## What happens

1. Stand in front of the band for two seconds, facing away from it, then walk. A roll on the snare, and they come along.
2. **They go exactly where you go**, three files in your footsteps, around every lamp post you went around. The music follows your feet, two beats a stride: 104 a minute at a walk, up to 176 when you hurry, and then the tuba falls behind and catches up at the next corner. When you stand they mark time; after ten seconds somebody practices scales.
3. At a red light they stop whatever you do, and look left, right and left again, all eighteen at once.
4. They follow into water. It sounds like it. They wait at the foot of a wall until you come down.
5. After sunset each of them carries a paper lantern on a stick: a fish, a moon, a hot dog, an L car, a goose. That is the parade of lights. On the way others join at the back: a dog, two geese that live by the lake, a mail carrier with the bag. None of them in step, all of them serious.
6. **Perpetual motion** (a small find of its own, 50 XP): walk a ring until you meet the last rank, and step out of it sideways. The band marches around behind itself without you, for good, until somebody claps.
7. At the water. Gil: "Is that the lake? They said it was big." Pearl: "You are thirty-nine years late." (The real year minus 1987.) Gil: "There was a light." Pearl: "Sit up straight and play."
8. They stand in a half circle and play the one piece they know, 40 s, once and complete. They have known it very well since 1987. Three gulls, Pearl and you are the audience.
9. Then they go home, each in a different direction, still playing. For two minutes you hear the tuba get smaller across Lincoln Park. Pearl folds her chair. "Worth it. Not all thirty-nine years. But most of them."

**Afterwards.** The hat: wear it, stand at any red light in the city for five seconds, and they are behind you. Clap, or take it off, and they bow and stay where they are until one looks away. The corner at Fullerton is empty from then on; a small brass plate on the lamp post: WAITED HERE.

**Controls.** Walking. While you lead, the pace is a march of 2 m/s, with Shift 3.6. E when standing still: "Send them home". On phones one button for that. Faster than 5 m/s (a bike, a cab) they give up and wait at the next light. After a teleport they are back at the corner: "We turned around and you were gone. It happens to us."

## The march (draft, original; better is welcome)

In B flat, 4/4, twice through while walking, with an ending only at the lake. Tune for the trumpets:

```
F4:.5 F4:.5 Bb4:1 Bb4:.5 C5:.5 D5:1 | C5:.5 Bb4:.5 G4:1 F4:2 | F4:.5 F4:.5 Bb4:1 Bb4:.5 C5:.5 D5:1 | Eb5:1 C5:1 F5:2
G5:1 Eb5:.5 C5:.5 F5:1 D5:.5 Bb4:.5 | Eb5:1 C5:.5 A4:.5 D5:1 Bb4:1 | G4:.5 A4:.5 Bb4:1 C5:.5 D5:.5 Eb5:1 | D5:1 C5:1 Bb4:2
```
Six layers, each a line of its own: snare, bass drum with cymbal, tuba on one and three, two trombones off the beat, trumpets, piccolo above. They enter one after the other in the first 20 s of walking, and each sounds from where its players are (`audio.near`, `pan`). In frost one trumpet is frozen and has a single note left, F, which it plays whenever it fits.
A brass voice for `audio`: sawtooth with a filter that opens with loudness, 30 ms attack, a slow shake on long notes, a little behind the beat, never all exactly together. Notes are planned 0.12 s ahead at the present pace; a change of pace takes one bar.

## Journal

`{ id: 'parade', name: 'After you', xp: 250, x: 1178, z: -620, look: [1186, -622], what: 'A brass band is waiting at the light at Fullerton and Stockton. Nobody goes first.', steps: ["They follow you. They are expected at the lake at three."] }`. A route is not shown; whoever asks the band a second time hears "East. Until it gets wet."
Reward: "Drum major's hat", tall, white, a plume that nods (`need: { quest: 'parade' }`). News: ad "BAND, 18 pieces, seeks somebody who will go first." head "CONCERT BEGINS. 39 YEARS LATE."

## To build

Followers on the recorded path (a point every 40 cm, ranks 1.2 m apart, files 0.9 m, everybody with the ground under their own feet, curbs and stairs too, the Mover for the legs), instruments with playing poses (trumpet, trombone whose slide moves, tuba, snare, bass drum, cymbals, piccolo), marking time, looking left and right, lanterns, Gil, Pearl, the half circle, the ending.
They use only your path and no collision, so they cannot get stuck; for others they are solid enough: cars brake (`moving`), walkers step aside. Uniforms plain dark blue with one white strap.

## Prove it

- Headless: ten different ways to the lake, among them stairs, water, a ring, a ramp of The 606; a player who runs, stops, turns on the spot, rides away, teleports, sits on a train; the ring closed and opened again; red lights all along Fullerton; the hat at ten lights; nobody more than 1 m off the path, nobody in a wall, no frame over budget with 22 figures.
- Strips: the walk from the side with music marks (heel on the beat within 40 ms), marking time, the look to both sides, each instrument.
- Pictures: the corner by day and in snow, the parade of lights under the Drive, the concert at sunset, phone both ways. The sound measured: no clicks, no more than 40 voices at once, phones 24.
- At most 60,000 triangles, 14 draw calls.

Order: path and legs, music, corner, lake and ending, hat, lanterns, ring, those who join.
