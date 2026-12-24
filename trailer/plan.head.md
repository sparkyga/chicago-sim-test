# The film: three minutes and four seconds

This page is written by `node trailer/plan.cjs` from `trailer/cut.json` and `trailer/plan.head.md`. Change those, not this.

One day, from the first light to the last train. Whoever has seen it knows how to play and has not noticed a lesson. Calm, dry, exact: the pictures are generous, the words are few.

## Rules for every shot

- **Beat.** 120 beats a minute, a beat is 15 pictures, a bar 2 seconds. Every shot is a whole number of half beats long. Where the plan says "sync", the thing happens at that second of the shot, to the picture.
- **Files.** Camera X writes its shots into `trailer/shots/x.cjs` (`a.cjs`, `b.cjs`, …), with the ids of the plan. Shared tools are in `trailer/kit.cjs` (`way`, `dice`, `first`, `hands`). The model is `202-stride` in `trailer/shots/model.cjs`, and the shots of the first film (`cinema.cjs`, `play.cjs`) show how nearly everything is set up. Nobody but the director changes `rig.cjs`, `layer.cjs`, `cut.json`.
- **Length, caption, keys, fades, interface on or off** come from `cut.json`. Do not write them into the shot. The rig films 10 pictures more than the cut needs.
- **Words are not in the picture.** Full takes are clean, and captions and key caps are laid over them afterwards, so a word can change without a new take. `--every` and `--sheet` draw them in, `--text` always does. Leave them room: a caption stands low in the middle (high in the middle when the interface is on), key caps in the lower right corner (at the bottom in the middle when the interface is on), the name of a chapter at the left edge at half height. No face and nothing that matters there.
- **Key caps go down by themselves** when the shot really presses the key: `R.keys(...)`, `R.tap(...)`, `sim.input.set(...)`, the stick (`thumb`, counts as W A S D), `sim.input.turn` or `aim` (the mouse). So play the shot with keys, and every cap is true. A game's action needs its key even if the camera is your own.
- **Clicks and the pointer**: `hands.mouse(x, y, down)`. **Phone** (`phone: true` in the plan): the rig films a screen of 812 by 375 points with touch. `fingers(t)` in the shot gives a list of `[x, y]` for the thumbs to draw. The phone around it comes in the cut.
- **Picture.** Something moves in the front, the middle and the back. The camera moves slowly and on a curve and never stops dead before the cut. Light from the side: keep to the hours of the plan or move them by an hour, never to noon. People are on their way through. No wall fills the picture, nobody pops up, nothing flickers. A picture has one thing to look at.
- **Hand over.** The movement of one shot goes on in the next: same direction on the screen, the same height, the same speed. Look at your neighbor's shot in the plan.
- **The player** is the same person all day, the default look, with a visible change only in `1001-look`. Third person shows the new way of walking.
- **Interface on** means: exactly what a player sees, tidied with `hands.tidy()`. Messages have to be the game's own. Interface off means nothing at all, except in games whose marks belong to the picture (a ring, a line): decide by eye.
- **Names that belong to the rig** and must not be used for anything else in a shot: `fly`, `alone`, `near`, `frame`, `camera`, `setup`, `fingers`, `points`.
- **Places** are proposals. If another corner is better, take it and say so in one line. What happens and what it teaches is not a proposal. Do not go where the first film went if there is another place as good.
- **Secrets.** Not in any picture: how a secret quest is found, the three keys, the chest, the small door, how a quest ends. If one of them is in the background, turn the camera.

## How to hand in

1. First all your shots rough: `node trailer/rig.cjs <ids> --size 960x540 --every 6 --sheet`. Repair, then push one page per shot as `trailer/sheets/<shot>.jpg` (under 400 KB) by 19:00 UTC, and send the director one message: which are good, which are not, what you changed.
2. Then in full, the ones that are clear first, without waiting for an answer: `node trailer/rig.cjs <ids>`, two or three at once, then `node trailer/clip.cjs <ids>`. That makes `trailer/clips/<shot>.mp4`, `<shot>.sound.json` and `<shot>.keys.json`. Look at each clip at full speed (a strip of every third picture) before you push it. Push after every few clips.
3. A shot that still does not look good after two honest tries: say so early. The director cuts it or gives you another. Cut shots, not care.
