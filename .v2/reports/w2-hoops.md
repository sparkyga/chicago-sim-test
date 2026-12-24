# hoops: basketball for version 2

Branch `claude/v2-hoops`. Everything of the brief is in: the repairs, the bodies, five crates, Goat against six regulars, the six places. Left out: one-on-one (as the brief says) and wiping hands.

Pictures beside this file: `w2-hoops-moves.jpg` (every move), `w2-hoops-places.jpg` (the six places, summer day and snowy night, from where the map puts you), `w2-hoops-goat.jpg` (the first three calls of a game, one picture every two seconds), `w2-hoops-phone.jpg`.

## What there is

- **Shoot around**, at every court. The ball bounces once a step at a walk and once every two at a run, changes hands in a sharp turn, sits on the hip when nobody does anything. Jump shot, underhand, hook, backwards on C; catch and shoot, layup and dunk come by themselves. Whoever stands bends down for a ball on the ground, whoever walks dips for it. A ball that comes back is caught with both hands. After a shot over the head one turns round, with steps.
- **Five crates** at five of the six places. Median points of simulated players with a spread of 120, 85, 60, 42, 30 ms: 7, 10, 13, 17, 21, as planned.
- **Goat** at all six. A spread of 60 ms beats Curtis, Milo, Noor, Theresa, Lou, Arlene in 94, 91, 83, 60, 43, 30 of 100 games (planned 93, 87, 81, 58, 43, 26; about 580 games each). A game takes 9 to 13 calls. For whoever skips the walking that is 65 to 85 s, for whoever watches everything 8.5 s a call.
- **Regulars** walk, dribble, shoot, fetch the ball and dress for the weather by themselves. In a game they make room, go after their ball as soon as it is on their side, and choose their next call while they are still busy with the last one. At Seward Park two more people play on the courts beside.
- **Places**: bench with bottle, towel and jacket (gone in winter, somebody wears it), crates, chalkboard with the best result, chain-link toward the street with open gates, floodlights. Balls bounce off the chain-link. At Clybourn Park a passing train shakes rims and gold; at Inter-American School one hears the ballpark while a game is live.
- **Records** `hoops` (4, 8, 14 in a row), `crates` (10, 16, 22 of 30, dark medal at 27), `goat` (1, 3, 6 regulars). Secret quests `heave` and `shaken`, 150 XP each, with hints.

| file in `src/landmarks/courts/` | |
| --- | --- |
| `moves.ts`, `motion.ts`, `doll.ts` | key poses as rows of numbers, palms solved onto the ball; what the body does in the middle of a shot; the player's figure |
| `shots.ts`, `throw.ts`, `drive.ts`, `ball.ts` | ways to shoot and the size of their gold; letting go, also with a result decided before; the last two steps; flight, glass, chain-link |
| `hoops.ts` | the act. A game plugs in as a `Round` |
| `crates.ts`, `rack.ts`, `goat.ts` | the two games |
| `puppet.ts`, `shooter.ts`, `regulars.ts` | a body on the walking engine that holds a ball; somebody who plays by themselves; who they are and everything they say |
| `parks.ts`, `nook.ts`, `corner.ts` | the six places as a list; what stands there; what goes on there |

## For others

- `src/ui/card.ts`: the shared card, see `w2-hoops-1.md`. `src/ui/blink.ts`: a moment of black to set something out.
- `Local.led`, `g.locals.extra`, `dismiss`: people who move by themselves, `docs/building.md`. Speech marks are gone while a small game runs.
- `Act.own`: what is drawn of the player's body in first person while an act runs. `'legs'` is new: without arms, for games that draw their own.
- `rig.right`, `rig.up` move the view aside and up for a game, in metres, as far as there is room. Set them back to 0 at the end.
- `courts/look.ts`: `furnish(group, more)` lets something be drawn along with a group of courts, with no draw call of its own; `link` draws chain-link that fades to an even veil.
- `Shooter` scripts are generators: `r.run(r.shoot('hook', true))`. A release that does what was decided is searched live, so the picture is true.
- **For phones, every game:** the first key of an act is the big button under the thumb. If the list gets shorter in the middle of a game, the next key moves there, and a tap meant for "Shoot" was "Stop". Keep the places fixed. And a button whose word had nine letters or more vanished on phones, in every game (`.long` in `style.css` hides something else); that is repaired in `touch.ts`.

## Decided

- E or "Stop" in the middle of a game asks once ("E again ends the game") and forgets about it after 2.6 s. Shooting around ends at once, as before.
- The rules of Goat are said out loud before the very first game, and the first letter explains itself.
- The gold of a shot off the glass and of a layup is fitted to throws that really go in from there; so is its half in time. Aim 4.5 cm past the middle everywhere.
- A run counts from 4 m (13 feet). Closer baskets keep it alive, a miss from under 1.8 m does not end it. Nobody shoots from under the rim: they step back to 1.02 m.
- The hook of the brief had the shooting arm at the hoop; it is turned round, the left shoulder leads. The dunk jumps higher than in the brief (hips 1.555 m), or the hand does not reach the ball.
- With the ball a sprint is 70 % as fast. Catch and shoot only in free play.
- Goat begins behind a moment of black with both in front of the hoop. The regular picks spots that the player's own back does not hide, and the view moves to the side where they shoot. If the player still stands on the X, the regular shoots from one step beside it. A call counts from the paving only: the other one has to get there too.
- Each of the two has a ball of their own. One ball and passing it would take 2 s more per call.
- A dunk or layup called in Goat has no X; the chance of the regular counts as from 3.5 m.
- At Audubon School, with its one hoop, Milo makes room while somebody else plays.
- News about unlocked things, speech marks and secret quests wait until the game is over.
- In first person the ball is held where it shows while one stands, and dribbled on the way.
- No dark medal for `hoops`: old records were made under easier rules and would get it for nothing.

## Tested

| | |
| --- | --- |
| Type check, data tests | clean, 9 of 9 |
| All 63 headless suites, on `dce2796a` | 62 pass. `benches` fails on the common branch without me as well (`227cec2d`): one bench of 279 cannot be reached |
| Again after the last merge | `hoops` 12/12, `goat` 5/5, `crates` 3/3, `courts` 5/5 (108 of 108 well-timed shots at 54 baskets go in), `people` 5/5, `both` 8/8 |
| `meet` after the last merge | 4 of 5 when two suites run at once: it counts map pieces (`ext:fullertonbridge` and others) that load near its home street, not something left by a game. All 5 pass alone |
| Browser | `courts` 29/29, `hoops` 17/17, `tennis` 22/22, `phone` 47/47, `pad` 14/14, `hands` 9/9, `ui` 25/25. `courts-phone` 26 of 27: now and then one tap on "Stop" does not end tennis |
| Gold | both halves worth 80 to 99 %, never more than 10 points apart, for every way to shoot from 2.5 to 6 m |
| Frame rates | five crates give 16, 16, 16 points at 30, 60, 144; the same press is 27 to 35 ms late at 30, 60, 90, 144 |
| Stopping | at 22 moments in 6 ways (E, teleport, bike, running away, a menu, a phone call): nothing stays behind |
| Old saves | 48 in a row from the old game stays the best result |
| Drawing | shooting around 13,374 triangles in 8 calls with shadows, Goat and crates 12,444 in 5, the other places at most 16,826 in 5, walking past 4,070 in 7 |

An independent critic played everything from pictures and on an emulated phone and brought 24 findings. 22 are repaired. Two only partly: Goat is faster (10.4 s a call before, 8.5 s now) but has no sudden death, because that would change the odds; and the letters beside the key are wider now, but from the far side they still lie across.

Checks that changed because the game did: `courts` (first person holds the ball while standing, baskets count from 4 m, the way off the court), `courts-phone` (hands), `hoops` and `meet` (E asks once). None was loosened. The three failures of `courts` that round 2 of the tester could not explain were one: right after a menu the test pressed E before the game had the mouse again, and from there on everything was the wrong way round. It waits now.

## Wrong or approximate (for `LOG.md`)

- The regulars, the crates, the boards, benches and fences are made up. The courts themselves, their size and where they lie are mapped; floodlights at South Field, Clybourn Park, Audubon and Inter-American School are not on the map, and neither is the low rim.
- Chain-link stops balls and people, but a ball that goes over it comes back by itself. In Goat the ball of a regular does too, after 4 s or 2 m off the paving.
- Two balls pass through each other. So do a ball and a person.
- A regular's shot is decided before it leaves the hand.
- In first person the arms are a pair of their own, not those of the body; legs and trunk are.
- Nobody has heard the sounds: fence, crowd, timer, chalk are checked by their numbers only. Phones and controller are emulated, and all players were simulated.

## Weak spots

- When a regular's ball rolls behind the camera, the regular goes after it and for up to four seconds there is nothing to see. Space skips it.
- At Audubon the school wall is close to the hoop. Whoever shoots from there has the camera at their shoulder.
- There are two people called Lou now: mine at Clybourn Park, from the brief, and a bus driver at the edge of the map (`border/life.ts`).
