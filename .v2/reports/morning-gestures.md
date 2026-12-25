# gestures: more variation

Picture: `morning-gestures.jpg` (on top the wheel, one row a gesture, before and after; then what one does while standing, by place; then the street).

## What is new

**The wheel.** 18 gestures have 48 ways to be made, the six dances not counted; before it was 21. Each keeps its own count, so the second press always shows another one (before, all of them shared one count, and wave after clap could be the same wave again). The first way is the one everybody knows. New among them: applause that is small or that gets faster, a fist that goes up in a jump, hands on the head and then to the sky, a thrown-up shrug, both hands over the face, a bow with a hand on the heart, a curtsy, an archer, stretching to the sides, press-ups with one arm, sitting cross-legged or on the heels, lying on the belly or as an angel in the snow. Loops (goat, guitar, robot, flag, selfie) begin with another part.
- Who sits in the grass, lies on the back or sits on a bench can wave, clap, cheer, shrug, flex and put a hand to the face from there, and goes on sitting. For what needs legs they get up first. Cheer and flex now also go on while walking.
- Who presses while still rolling to a stop finishes the step first.

**Standing.** 22 new things to do, by place: at the water, in the wind, before a shop, on a platform, after a run, in cold, heat and rain, at night, high up, on grass. `src/game/pastime.ts` looks where the player is and remembers for two minutes. Out of breath one does not wait for it: hands on the knees within a second.

**People.**
- Dogs go up to a tree, a hydrant or a lamp and read; their person stops, looks, waits, and goes on when the dog has come away. A dog caught behind a post walks round it.
- Palms that hold each other are 0.6 cm apart in the middle (4.7 before). Nobody carries a bag in the hand that is held, and nobody reaches for a hand that has a leash in it: both were so in the game, too.
- At red lights nobody is closer than 45 cm to anybody: 0 of 25,325 pictures, against 48 of 38,366 with the version from before, same places and seeds (0.13 %). All of it was within a group of its own: when a pair turned round, one walked through the other. They now walk round each other.
- Walkers beyond 18 m turn their shoulders like those close by (`loosen` of `moves`, worked out once, no cost per picture).
- What people do is seen from 35 m if they stand, from 24 m if they walk, and only in the direction one looks. Phones keep 21 m.

## Older faults found on the way

- **Mended:** pointing while walking tore the arms across in one picture (35 cm); getting up from lying (71 cm); the end of the windmill on the guitar (23 cm); the flag (12 cm); two people put on the same spot at a bus stop by a wall.
- **For `moves`, told at 13:33:** when the way to stand changes (arms folded, hands on the hips), the hands jump 30 to 60 cm in one picture. Tried with a two-line change that is not in this branch: 61 cm become 22, and those 22 are a recording. Until it is in, `pastime` is red in its line "no joint changes its speed".

## Numbers

- Triangles and draw calls: browser `street` 37,700 triangles and 10 calls at most for 63 vehicles and people (limits 60,000 and 12), shadows included.
- People and what they do, seen from 35 m against 21 m, in turns on the same street: 0.198 against 0.184 ms on average. Not measured on a phone, where nothing changes.

## Tests

Headless: `figure` 16, `moves` 8, `made` 32, `company` 9, `street-player` 6, `walk` 9, `riders` 14, `guests` 8, `steps` 119, `saves` 12, `wardrobe` 11, `dogs` 11 (seeds 5 to 8), `street` 10 with all 25 spots (seeds 11 and 12), `takes` 13 (new), `passersby` 17. Browser: `gestures` 26, `sidewalk` 14, `street` 20, `phone` 59, `shaders` 3.
`benches`: two of three parts 14 of 14, the middle one 13: the bench of the map at 911.3, -326.4 is gone since Dad's Park was laid out this morning (`parks-greens.ts`), and the suite wants a reason for it. Not from here.
`passersby` is not steady with every seed, before the morning or now: of nine seeds three were red before, and of the last four one now (seed 9: somebody brushes a pair for two pictures). It now measures palms and not wrists.
Browser `sidewalk` can be red on "someone close waves back": tried 168 times without a browser, nobody answered 7 times, each time because the only one near was tying a lace or talking, whom `greet` leaves alone since the night. Red on two lines at once ("undefined m apart"), it found nobody to step around, as in the night.
New suites for `split.md`: `takes` (60 s: every way of every gesture from standing, walking, sitting, lying and a bench; no joint may jump), `pastime` (50 s; `PLACE=shop` for one place).
`strip.mjs emote:clap#2`, `here:horizon`.

## What is weak

- Only the first two or three ways of each; the wheel does not say which one comes.
- Doors of apartment houses count as shops until `houseTrim.ts` writes them down with 0.95 (asked "stoops"): one may peer into their glass.
- Trains and other seats than benches do not take gestures yet (`gestures: true` in an `Act` is all it needs).
- A dog reads about once a minute while its person walks; at hydrants it does the same as at trees.

For `LOG.md`: Every gesture of the wheel can be made in two to four ways, one after the other, and also while sitting in the grass, lying down or on a bench. Whoever stands does what fits the place: looks out over the lake, peers into a shop window, looks down the track, catches their breath, and nothing twice within two minutes. Dogs stop at trees and hydrants, and their people wait.
