# Switches: a spell, a patch, a hold, lamps and windows

All five are in and on the game object: `g.spell` and `g.truth`, `g.patch`, `g.hold`, `g.lamps`. The calls are in `docs/building.md` under "Doing things"; details of the spell in `switches-1.md`. "Out" (`g.lamps.dark`) is in as well, but has only been tested headless, not looked at.

## Where

- `src/game/spell.ts` mixes two sets of conditions, `Game.outside` lays the result over the truth.
- `src/render/patch.ts` holds all new shader code. `lambert` sends each shader through `seasoned`: uniforms that follow the calendar (`uSnow`, `uWet`, `uLeaf`, `uDay`, `uDeep`, the colors of soft ground and so on) become values that `seasonNow(p)` sets for the spot. The same step makes `LAMP`, `uLitP` and `uNight` a matter of the place. So existing shaders, also those of landmarks, follow without a change.
- `src/game/patch.ts`, `src/game/lamps.ts`, `src/game/tryout.ts` (keys `[ ] \ ; ' /` in the debug view, `F3`).
- `tests/sim/switches.sim.mjs`, and `tests/tools/same.cjs`, which compares pictures of two versions.

## Decided

- A teleport takes back everything, not only the spell. A show has to turn its switch on after it has arrived.
- Nothing is stacked. The second spell replaces the first; when it ends the truth comes back.
- Days go the short way through the year, but from winter to summer always through spring, and from summer to winter through autumn. The moon glides, or it would flicker through six months in four seconds.
- Summer without a word about the weather takes the snow away. `land: false` leaves the ground alone, for use with a patch.
- High up the patch comes later, by up to 5 m: a tree turns from the bottom, a roof after its walls. Its middle is as high as the ground there.
- The edge strays by at most 0.6 m and less in small patches. Phones draw it straight and without the wet rim.
- While the world is held, sounds that last fall silent, but not the engine of what the player rides. Music goes on.
- Falling rain and snow is now carried by a sum of the wind instead of wind times time. Before, all drops jumped when the wind changed, which a fade does in every frame.
- Painted lamps are street lamps only. Lamps on houses, and the glow of the street on walls far away, keep their color.
- Bells, clocks, opening hours, trains and the hour in the fishing log go by `g.truth`.

## Who read the real clock and moved something by it

- Changed to `U.uTime`: the lamps on the ice (`fishing/icefield.ts`), the lines of the ice fishers (`fishing/places.ts`), the blinking sign of the hen (`ruth.ts`).
- Stand still anyway, because they return when no time passes: the buoy (`seventeen/buoy.ts`), the things on the table (`table/out.ts`).
- Left alone: time budgets for work, pauses of the interface (`setTimeout` in `rush.ts`, `gap.ts`, `hunt/keys.ts`, `bottle/view.ts`, `table.ts`), the moment of a key press in ball games, days and dates.

## Measured

- Ordinary pictures (`same.cjs`, before the last merges): 11 of 12 places are the same pixel for pixel as in the version I began with. The view over the city from 300 m differs in 55 pixels; two runs of the old version differ there in 262.
- Hold: two pictures five seconds apart, camera fixed, differ in 0 pixels in a snowfall, in rain at a crossing, on the beach and at the place with pigeons. Without it 3,000 to 137,000 pixels change there in one second.
- Cost with nothing turned on: a frame drawn in software took 765 ms before and 749 ms after (middle of 7, noise is larger than the difference). An earlier run on a busy machine said 1,218 and 1,366. The largest shader has 9 samplers instead of 8 and 152 uniforms instead of 133. No pass was added. Shader instructions were not counted: there is no graphics card here.
- Spell from noon in January to ten past eight in July in four seconds: the sun moves by 0.45 degrees a frame at most.
- `switches` 79 of 79. Browser: shaders, exteriors, stream, phone, gpu, live, sound, green pass; animals passes alone (one time limit failed once on the busy machine).
- All 126 headless suites ran once. `benches`, `free` (with the seed that was drawn) and `green` fail, and in the browser `terrain`, `street` and `trains`: each fails in the same checks on the common branch without this work (ed4bba0a).
- After the last merge of the common branch (142 commits) only the types, `switches` and the shaders in the browser ran again. All other results are from before it, the pictures of `same.cjs` and the hold from before the merge ahead of that.
- `stations` fails now and then: "pedestrians get past the fronts", always walk 3196 at Diversey. 5 of 18 runs here, 2 of 27 on the common branch, seeds and order of the runs differed. I found nothing in this work that touches it while nothing is held, but the numbers are not equal, so somebody should look at that walk.

## Weak spots

- A small game that begins while a patch lies on its ground does not know: `U.uSnow` in code is still that of the whole city (courts, ball games, seasonal dress of people). Only steps, tires, skids, the depth of snow and the crickets go by the place.
- The first time a patch reaches a tree, the trees get other shaders. How long a real graphics card takes for that is not known. Set a small patch before the show begins, but under a crown, or the change comes with the show.
- While a patch reaches a tree, all trees near the player are drawn with leaves and twigs, which costs more triangles.
- At the edge of a patch a bare tree can carry single clumps of leaves that seem to float, because its twigs are left out inside.
- Plants at the very edge sink into the ground instead of being cut.
- A roof higher than 14 m counts as 14 m: towers inside a wide patch turn as a whole.
- A second spell in the middle of a fade lets the moon jump.
- `light` changes `atmosphere.ts` and `stage.ts` too: a trial merge has a conflict in both. In `stage.ts` keep `still`; in `atmosphere.ts` keep `turning`, `plants`, `se.fallen`, `se.bloom`, `se.ice` and `uBlown`.

## Not done as asked

- The patch that walks with somebody through Old Town was only tested headless, not photographed; the still one there was. The pictures of the spell are nine moments of one fade.
- Shows of others that turn on a switch are not in `meet-shows` yet. That belongs to each show.

Pictures: `switches-spell.jpg`, `switches-patch.jpg` (from the air at 60 m, r 3 in the street, Old Town), `switches-lamps.jpg` (red lamps from the ground and the air; below, every window awake).
