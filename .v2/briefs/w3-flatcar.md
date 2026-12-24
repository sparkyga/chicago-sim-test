# Builder "flatcar": Not in service

In the middle of an ordinary evening train rides a car without walls or roof, with bulbs around it, and what is on it changes every month. One may get on. Start after `.v2/briefs/w3-kit.md`, the new bodies and `acting`.
Read `.v2/README.md`, `docs/building.md`, `.v2/briefs/w3-kit.md`, all of `src/landmarks/trains/` (`fleet.ts`, `ride.ts`, `car.ts`, `Boards` in `furnish.ts`, `crowd.ts`), `src/landmarks/fishing/` (the bite), `src/render/people.ts`.

**True.** Since 1992 a train covered in lights has run on the L before Christmas, and in the middle of it is an open flatcar with Santa Claus, his reindeer and some trees. No logos, no name of the transit company.

## Where, when, how found

Brown Line to the Loop (route 1), every fourth train (`run % 4 === 0`, that is every ten minutes), from 17 to 23 h by the clock of the world. The third car (index 2) is the flatcar. Everybody who looks at the same moment sees the same train, because it follows from `fleet.clock`. One gets on at any station of the route before Sedgwick; Belmont to Sedgwick are 7:10 over the roofs, Diversey to Sedgwick 5:15.
Quest pin at Diversey station (-259.4, -1388). The board there and at the other stations says NOT IN SERVICE and the minutes for that train. One sees it coming from far off, because it is the only one that lights up the houses. By day: `later()`: "Not in service comes after five." and "Make it evening".
A voice on the platform when it stops: "This train is not in service. Please board."

## The car

Planks, 14.6 by 2.7 m, railing 1.1 m with gates where the doors would be, 220 bulbs on two strings that really light the planks and the walls one passes (one soft light that follows, no more). Its two neighbors are dark and empty. Walk about, lean on the rail, sit on what is there. The wind is real, second floors go by at eye height, and people in lit windows see you: some wave. Snow and rain fall on it. Nobody can fall off: the gates are shut while it moves.
Everything on it leans with it in curves (`sway`), and loose things slide.

## The months (build in this order)

1. **December.** Santa in a sleigh that is bolted to the floor, six plywood reindeer, forty small trees. "I do the roofs later. Tonight I do the platforms." You get the bell: ring it before a station (E) and everybody on the platform waves. "Have you been good?" (Mostly) "That is what Armitage said." At every stop a candy cane, up to six, stuck in your collar. At Fullerton he holds on to his hat *before* the wind comes.
2. **January.** An ice fisherman on a bucket, a lantern, a round hole sawn in the floor; through it the street goes by, six meters down. Norb: "Nothing since Wellington." He lets you hold the rod. It bites: a wool hat, a parking ticket, a bagel, at Armitage a whole trout. "Fresh. Somebody was carrying that home."
3. **July.** A swimming pool as long as the car, a lifeguard on a high chair, two who float. In the curve the whole pool goes to one side and comes back. "No running." Get in, if you like: the city from an air mattress.
4. **October.** Eleven people in evening dress play something slow by the light of their music stands. Nobody looks up. At Sedgwick there are eleven chairs, and the lamps are still warm.
5. **May.** A lawn. A man mows it, end to end, smell of grass included in the caption: "It smells like Saturday." At Armitage he is done and turns round. It has grown.
6. If there is time: **November**, a family at Thanksgiving, eight chairs, one free: "You are late. Sit. Pass the potatoes *before* the curve." In every curve all the dishes slide to one end, and whoever sits there eats. You sit at the end. Left and right lift your corner of the tablecloth. **June**, a wedding: "If anybody knows a reason why these two should not be married …" The wheels scream in the curve for six seconds, and down in the street somebody runs alongside, waving both arms and shouting. "… then I pronounce you."

A month without a scene shows the nearest one before it. The season in the settings counts too (winter = January, spring = May, summer = July, autumn = October), so all of them can be seen without waiting a year.
At Sedgwick it empties, the bulbs go out one after the other, and it is only a train again. Whoever stays rides to the end of the line, as in every train.

**Controls.** As in any car: walk, E "Get off" at a stop, Space sit, V outside (seen from beside and above, 9 m); the month's own thing is the nearest prompt and has E while the train moves. Same buttons on phones and controller.

## Journal

`{ id: 'flatcar', name: 'Not in service', xp: 100, x: -259, z: -1388, look: [-259, -1384], what: 'Some evenings the board at the Brown Line says NOT IN SERVICE. It stops anyway.', steps: ['Ride it to Sedgwick.'], count }`; `count` shows the months seen: "2 of 5 months". 40 XP for each further month (`g.progress.gain`, `counts['flatcar:7']`).
With the second month a conductor's cap, dark red, brass badge without letters (`need` through `best` or a second hidden quest). News: ad "RIDERS WANTED for train that is not in service." head by month: "TROUT LANDED AT ARMITAGE."

## To build

- In `Fleet`: which run and which car; that car is not drawn by the instanced meshes at any distance, far away it is a dark slab with a string of light; `carAt`, `onCar`, seats, doors and the crowd at stations stay as they are.
- In `Ride`: other walls (`free`), no room light, open air for sound (wheels, wind, bulbs that hum; the inside sound of the car is off).
- One frame group that is moved with the car, in which months are built with `Shape`, `People` and their own `update(car, dt, curve)`. Only the present month exists.
- Curve strength: the turn of the track per second times speed, smoothed over 0.4 s; the pool's surface is a plane that tilts by up to 14° with a second slosh, dishes and bell follow the same number.
- Houses along the track: 40 lit windows at eye height with a person in them who waves (put them where `U.uNight` lights windows anyway; one instanced quad each).
- Songs of the months: Santa's bells only; the band in October plays four minutes of a slow waltz (`Tune`), original.

## Traps

- `Fleet.known` drops trains beyond 1,150 m: the scene must come back as it was (state from the clock, not from memory).
- Another builder may have changed `ride.ts` (Window seat, `.v2/briefs/w3-company.md`): one act, two extensions; keep your part in `trains/flatcar.ts`.
- Shadows and the lamp light of the street at 6 m height; the third rail does not matter to anybody.
- Fast phones and slow ones: at most 25,000 triangles and 8 draw calls for a month.

## Prove it

- Headless: twenty runs from each station; get on and off everywhere; get off while something is held; stay past Sedgwick; teleport, menu, death of the evening (22:59 to 23:00 while aboard), change of season while aboard; other trains behind it hold their distance; old save.
- `trains`, `trains-ride`, `trains-clear`, `trains-cost`, `trains-phone` still pass. Boards show the right minutes.
- Pictures of every month on the car, from the platform, from the street and from outside, in snow and rain; phone both ways. A strip of ten pictures through the curve before Sedgwick: pool, dishes, bell and people move together.

Order: car and boards, bulbs and ride, December, January, July, October, May. Two perfect months are better than five.
