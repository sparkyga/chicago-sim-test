# Builder "extra": Extra wanted

One plays in a silent comedy on an empty lot, and afterwards sits in the Music Box and watches oneself in it. Rather two perfect scenes and the premiere than four half ones. Start after `.v2/briefs/w3-kit.md`, the new bodies, the Mover and `acting`: here the body is the joke.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, all of `src/landmarks/musicbox/` (hall, curtain, organ, film ageing, `Board` in `front.ts`), `src/ui/photo.ts`, the lion in `src/landmarks/zoo/{kinds,lions}.ts`, `.v2/reports/figure-2.md`.

## Where, when, how found

Empty corner lot at Byron and Western, (-3154, -3558), 28 by 29 m, any hour, any weather. Three house fronts stand along its east edge, painted on the side toward Western Avenue, held up from behind by timber, nothing else. Camera on a tripod at the west edge. The crew is there from 9 to 23, later "Night for day. Nobody will know." and an arc lamp.
True: from 1907 to 1915 a film studio filled the block across Byron Street (its corner still stands, (-3114, -3602)). In 1909 it filmed a lion hunt in Africa right here, and people took it for real.
Quest pin at the lot. Dot in the booth has a new line: "They are shooting again over on Byron Street. They never have enough people who can fall down."

## The shoot, about 2:30

Cleo, director, megaphone: "You. Can you walk?" (Yes / It depends) "Can you walk into things?" From now on one sees through the film camera: 4 to 3, black and white, twelve pictures a second, dark corners, a crank that rattles; Lem turns it and hums to keep the speed. One moves inside the frame, left and right, as on a stage. No sound from the actors, but Cleo.

1. **The plank, 25 s.** Two carpenters carry a five-metre plank past your mark. "Lunch!" They turn around. "Not yet!" They turn back. The plank comes at head height at 4, 7.2 and 9 s, and at 13.5 s from behind, because a policeman says good morning and the front man lifts his hat. C ducks for as long as it is held; 0.6 s of shadow on the ground announce it. A hit turns you once around, hat first, and you are back on your mark in 1.2 s. The card in the film depends on it. No hit: SOME PEOPLE LOOK BOTH WAYS. One: SOME PEOPLE LOOK ONE WAY. More: SOME PEOPLE.
2. **The house, 20 s.** "Stand on the cross. The other cross." Timber cracks, and the whole middle front, 6.5 m high, falls on you, slowly for 1.1 s and then not. Its open attic window, 1.2 by 1.4 m, goes over whoever stands within 40 cm of the white cross, 4.6 m out. Everybody else leaves a hole in their own outline, hat included, and is fine. Dust. Cards: MOVING DAY. / IT FIT PERFECTLY.
3. **Africa, 35 s.** Card: AFRICA, and small below it (BYRON STREET). Two potted palms, a painted mountain, a lion on loan from the zoo, due back by five. "Creep up on it. Show us fear." Walk while it looks away, stand still while it looks (1.4 to 3 s each); moving under its eye sends you back four metres. It yawns, lies down and puts its chin on your shoe. Now nobody can leave. "Fear! More fear!" When it snows here it snows in Africa, and the card adds AN UNUSUAL WINTER.
4. **The chase, 40 s.** Eight policemen, three doors. You pick a door, run in and come out of another. So do they, and the plank, and the lion, and a bride. Six rounds; meet in a door and both sides lift their hats and go back in. At the end all eight run off the wrong way.

"That was terrible," says Cleo. "Print it." Lem: "Opens tonight."

## The premiere, 1:45

The marquee of the Music Box has a new title, made from what you wore: THE GOAT TEE, THE JANUARY PARKA. (You own the letters of that front: `Board` gets `say(lines)`, by day the times of the shows stay on the side boards.) Dot: "No ticket for you. You look taller on the poster."
Seat, lights, organ, curtain as always; "The goat, or you?" once there is a choice. Then 75 s of your own takes, cut to the moments where something happened, with cards, scratches, iris and the piano in the pit. The nine others laugh in the right places, one of them late. After THE END they turn around and look at your seat. E takes a bow. C slides down until only the hat shows.
One can shoot again and keep the better film ("Keep the old one / Use the new one").

## How the film is made

- During the shoot a render target of 320 by 240 is drawn twelve times a second from the film camera, read back one frame later and packed as gray JPEG in a worker. With it a log: time, reel, what happened.
- The cutter takes from each reel 2 s before the first event, every event with 1.2 s around it, and the last 3 s, puts a card before each reel and one after the best moment. Never longer than 75 s, never shorter than 45.
- The film (5 to 6 MB) lives in IndexedDB, not in the save; the title and the log are in `counts`. Missing on another device: Dot says "The print is at the laboratory. It has been there for a while," and shows the goat.
- Try the reading back on a phone first. If it costs more than 4 ms a picture: 240 by 180 and ten a second.

**Controls.** A and D or the stick, C "Duck", Space "Jump", E "Door" and "Bow", hold E "Leave". On phones four round buttons. Controller B, A, X.

## Journal

`{ id: 'extra', name: 'Extra wanted', xp: 300, x: -3154, z: -3558, what: 'They are shooting a silent film at Byron and Western. They need somebody who can fall down.', steps: ['The film opens at the Music Box tonight. Dot is expecting you.'] }`. Done when the curtain closes over your film.
Reward: a straw boater, a poster with your figure in the lobby for good. News: ad "EXTRA WANTED. No lines. Bring own hat." head with the title of the film: "'THE GOAT TEE' OPENS. LION UNAVAILABLE FOR COMMENT."

## Traps

- Five trees and a parked car stand in the lot: `clearing`. The road works of "border" begin across Western.
- Everything is seen from one camera: build only what it sees, at the quality of the Music Box film. Timing of plank and house is worked out to a twelfth of a second: strips first, then sounds.
- `musicbox` is also home of the goat film and of sea lion no. 2 (row 5, seat 11): use `g.claims`.
- In first person as in third the shoot is seen through the film camera.

## Prove it

- Headless: every reel with a bot that does everything right, nothing, and random things; the cutter with 200 random logs gives 45 to 75 s with all cards; leave, teleport, menu at every second; no IndexedDB; old save; second shoot.
- `shows` and `shows-walls` still pass; the goat film is untouched.
- Browser: shoot and premiere once completely, pictures of each reel in color from the street and through the camera, day, night, snow, rain; phone both ways. Strips of plank, hit, house, hole, bow.
- At most 40,000 triangles and 20 draw calls for the set.

Order: plank, house, recorder, cutter, premiere; look at that ten times. Then Africa. Then the chase. Stop wherever the time ends.
