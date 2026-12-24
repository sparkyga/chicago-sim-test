# Extra wanted

A silent comedy is shot on the lot at Byron and Western with the player in it, and then it runs at the Music Box. Three scenes and the premiere. The chase was left out: with three scenes the film already takes up to 75 seconds, which was the limit, and the third one ends better than a chase would.

Pictures: `extra-film.jpg` (one film, from a player who does nothing right), `extra-lot.jpg`, `extra-premiere.jpg`.

## How it goes

1. Cleo asks two questions. From then on one looks through Lem's camera: 4 to 3, black and white, 16 pictures a second, a crank that rattles.
2. **The plank.** A carpenter turns round whenever somebody shouts "Lunch!". Three times the plank comes at the height of the head (C), once at the knees (Space). Each of the four hits is a fall of its own, and the hat takes part in all of them. Whoever ducks the last one leaves it to the policeman behind them. Whoever does not is inspected by that policeman, who bends down at just the right moment.
3. **The house.** Two crosses, one window. Whoever stands right is missed by the house and then found by a geranium. Whoever stands wrong leaves a hole with a hat, which one sees when the front is pulled up again. Behind it the carpenter has lunch, in both cases.
4. **Africa.** Creep while the lion looks away. Caught, one jumps out of one's hat. In the end it comes over, yawns, and goes to sleep on one's shoe, also for somebody who never moved.
5. The marquee has the title (what one wore), Dot has no ticket, the film has cards, a piano and nine people who laugh. Then the lights come on and they all turn around. E bows, C slides down until only the hat is left.

Reward: 300 XP, the boater, and a poster in the lobby with a still from one's own film. The outline stays in the house front on the lot. One can shoot again and choose which film to keep.

## Decisions

- **No pictures are recorded.** The brief wanted 5 to 6 MB of JPEG in the browser's database. Only the keys of every sixtieth of a second are kept (100 to 500 letters, field `film` in the save), and the scenes play again on a little stage of their own. So the film is sharp, can cut to faces, costs nothing to read back, works on another device and moves with the save. The price: the city around the lot is not in it, there is a painted sky behind the houses.
- If the timing of a scene is changed later, `VERSION` in `takes.ts` has to go up. Old films are then "at the laboratory", as the brief had it for lost ones, and the goat runs.
- One carpenter in place of two: one sees who turns the plank, and why. "Lunch!", "Not yet!" and "Good morning, officer." are cards in the film, always just before the plank.
- 16 pictures a second and not 12: at 12 the hits could not be read. The film runs 12 percent faster than the shoot.
- The crew is there at any hour, with a lamp and "Night for day. Nobody will know." after dark. Otto, the carpenter, sits behind the scenery and is a third person to talk to.
- The old stock swallowed dark skin at first. Faces now get more light the darker they are, as with a white board on a set.
- When it snows on the lot it snows in the film, and Africa has "An unusual winter."

## Where

`src/landmarks/extra.ts` (quest, who asks what, marquee, poster) and `src/landmarks/extra/`: `moves` (13 falls and poses, keyed), `reel`, `plank`, `house`, `africa`, `lion`, `cast` (costumes and hats), `set`, `studio` (the camera and the film stock), `takes`, `cutter`, `cinema`, `shoot`, `premiere`, `score`, `lot`, `poster`.
Outside: `Show` in `musicbox/show.ts` takes a `Bill`, `Board.say`, `Audience` can laugh at other seconds and turn around, `Seat.busy` in `shows/kit.ts` (E may do something else first), `Stage.instead`, `Save.film`.

## Tested

- `extra` (16 checks): every scene with a bot that does it right, one that does nothing and one that does something at all times; how early and late one may duck and jump; 200 films from random players, all 45 to 75 s long, with all cards and everything that happened in them, and each plays again exactly as it was shot; damaged and foreign films.
- `extraday` (25): question, shoot, broken off at 16 moments by E, teleport and from outside, marquee, Dot, premiere, sliding down, bow, leaving in the middle, the goat again, a second film with either answer, an old save, a film that this version cannot show.
- `extra` and `extrabow` are in the list of `meet-shows`.
- Browser `extra` (11): shaders, tones of the picture, the buttons of an iPhone both ways up, the film on the screen, no errors. `shows` 12, `shows-walls` 5, `wardrobe` 4 pass: the goat film is untouched.
- All headless suites once, in two parts, before the last merge. `benches`, `bugs`, `green`, `hawk`, `music`, `pages`, `plane`, `stations`, `stones`, `traffic` and `visit` failed, and fail the same way on the common branch without this one (921c8989). `tennis` failed once and passed three times when repeated.
- Cost: 0.15 to 0.25 ms a picture for the actors; the stage has up to 39,000 triangles and 52 draw calls with shadows, and while one shoots the city is not drawn at all.

## Wrong or approximate (for `LOG.md`)

- **Nobody has heard it.** Piano, drum, crank and the lion were written from numbers. That needs a pair of ears first.
- Not tried on a real phone or with a real controller, only on emulated ones. The film needs render targets with half floats; every browser with WebGL 2 on phones has them as far as I know.
- Whoever changes the timing of `plank`, `house` or `africa` must raise `VERSION`.
- The film shows nothing of the street, the weather apart from snow, or the hour.
- The mouths of the figures always smile a little. A straight face would be funnier, but the figure has only this one.
- The set is 35 to 52 draw calls, more than the 20 of the brief, because every hat, plank and actor is a thing of its own.
- In the lobby the poster covers the first of the four.
- The studio at Byron and Western and the lion hunt of 1909 are from the brief; I did not look them up again.
