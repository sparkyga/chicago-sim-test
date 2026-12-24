# fishing, part 1: ice one can walk on, and room for small games on a phone

Both are on `claude/v2-fishing` and usable now. The rest of the job follows in part 2.

## `src/landmarks/ice.ts`, for the stones builder (North Pond) and whoever else

```ts
import { iceAt, sweep, frozen, onIce, SHEETS, OVER } from './ice';
iceAt(x, z)              // height of the ice at a point right now, or null: no ice there, or not the season
const undo = sweep(x, z, 1.6, 0.16);   // no snow within 1.6 m (a hole of 0.16 m in the middle, or leave it out). Ten spots at most, the oldest goes
frozen(date)             // December 15 to March 5 in Chicago; winter in the settings is January 20
onIce.push((sheet, there) => …)        // a sheet has formed or melted; everybody has been brought to safety before
```

- Two sheets: the slip between docks H and I in Diversey Harbor, y 0.18, and all of North Pond, y 3.37. They appear by themselves with the ground.
- It is a floor of the new class `C.ICE` (44), 18 cm over the water: `world.floor(x, z, y)` gives kind `deck`, `world.surface(x, z)` still says water. Swimmers get up onto it by pushing, boats bump into it, bikes ride on it, footsteps crunch (`step-ice`).
- When it forms, a boat in the slip is moved to open water and a swimmer stands on top. When it melts, people and bikes are put on real land, not on a dock.
- Geese and ducks keep off by themselves (`Land.wet` asks for slabs).
- `tests/sim/ice.sim.mjs`, 6 s. One draw call per sheet, 0.1 and 1.6 thousand triangles.

## `game: '<id>'` of an act

A small change in `game.ts` and `style.css` that every small game can use: while `act.game` is set, `body` has the class `playing`, unlock messages wait (`progress.quiet`) and are told afterwards, and on a phone the small map, XP, street sign and the buttons at the top are gone. Nothing in the game set `game` before, so nothing else changes.
