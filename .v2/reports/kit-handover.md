# kit: handover

All ten points of `.v2/briefs/w3-kit.md` are done, tested and pushed. Nothing is half built. The code is at 2766269; what came after that is only text in `.v2/reports`. The branch is not in the common branch yet; at 8027a30 it merged there without a conflict.

- `kit.md`: what was built, decisions, test results, weak spots, what the lead has to decide.
- `kit-1.md`: the exact interface of points 1 to 6.
- `docs/building.md`, "Shows and secrets": the short version for builders.
- `kit-street.patch`: two small changes for `walkers.ts` of `claude/v2-street`. It is not part of this branch and applies to 405d027.

## Tested

On 2766269: types, data tests, all 49 headless suites (820 of 821 checks, the miss is a goose in `animals` that comes by chance), and in the browser `gestures`, `pad`, `phone`, `ui`, `jobs`, `neighbors`, `wardrobe`, `shows`, `glasshouse`, `beachhouse`, `hands`, `sound`. `figures` passes 5 of 6, as on the common branch.

## Open, in order of importance

None of it blocks a merge.

1. **`claude/v2-street`.** Three conflicts or gaps with this branch, all solved in `kit.md` under "For the lead". Without the patch its passers-by stop for good in front of a player who sits on their bench. Afterwards run `benches`. When its street data are built and benches move, run `WRITE=1 node tests/sim/run.mjs benches` once, then `benches` again.
2. **`claude/v2-rush`** took this branch at b96cc97, where `Act.own` was still a boolean. It is a word now: `own: 'own'`. Merging the newer commits is enough; nobody but the benches used it.
3. **Other branches that change the same lines**: `bugs`, `free`, `golf`, `houses`, `landmarks-west` in `worker.ts` and `world.ts` (each adds something to the job of a chunk: keep all of them); `figure`, `free`, `hoops`, `music`, `riding`, `composer-a`, `composer-c` in `game.ts`; `figure` in `people.ts`; `hud` in `style.css`.
4. **The limit in `figures`**: 2352 triangles against 2300, not from here. Somebody has to decide.
5. **Order of modules.** `benches` comes last in `ALL` (`src/landmarks/index.ts`), and of two calls of `g.world.face` for the same bench the last one counts. So a module cannot turn one of the 52 benches at the water. If one wants to, move `benches` to the front of the list. Nothing else depends on its place.
6. Only if there is time: benches that modules draw themselves (L platforms, Lion House, playgrounds) as seats. `bench()` would need an option that leaves out the drawing. And the feet at two benches on steep banks.

## Traps

- `. .v2/setup` changes into the repository it lies in. In a second worktree do the `cd` after it, or the tests run on the wrong copy. That happened here once.
- A claim belongs to an act only if `take` and the act come in the same frame. After `await later(…)` call `take` and `show` one right after the other.
- Every `People` that is made more than once needs its `dispose()`. `People.at` looks through all that have not been disposed of.
- Benches are turned in the worker. `chunk.raw.pa` has the new angle, the packs on disk have the old one.
- After an act the figure faces where the act has left `avatar.root`. An act that leaves it askew is seen for a moment afterwards.
- On a loaded machine timing checks fail first. `kit` takes the quickest of several batches for that reason.

## How to go on

```
. .v2/setup
git fetch -q origin claude/happy-hawking-wbnfga && git merge FETCH_HEAD && npx tsc --noEmit
node tests/sim/run.mjs kit benches wardrobe        # a minute and a half
game-up; for s in gestures wardrobe murmur; do node tests/browser/$s.cjs; done
node tests/browser/gestures.cjs --picture $OUT/wheel.png
node tests/tools/strip.mjs                         # shows how; the scenes here are bench, benchback, benchsit, benchup, benchwalk, eyesbench
```
