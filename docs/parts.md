# Ready-made pieces for schools, churches, parks and streets

`src/landmarks/hoods/parts.ts`. One call each, every option has a default that looks right, all colours come from you. The suite `parts` builds each of them (`node tests/sim/run.mjs parts`). All of them in one picture: [parts.jpg](parts.jpg).

```ts
import { clearWall, group } from '../exteriors/kit';
import * as P from './parts';

export function depaul(g: Game) {
  clearWall(g, ax, az, bx, bz, 5); // no mapped shrubs, trees and doors before this wall
  group(g, 'oscarmayer', x, z, 260, (k) => {
    const p = k.wall(ax, az, bx, bz); // corners from look.py: +x points out of the wall, z runs along it, the reader's right is -z
    P.portal(p, { doors: 3, name: 'OSCAR MAYER SCHOOL', trim: P.CREAM });
    P.flagpole(k.at(fx, fz)); // free-standing: angle 0 looks east, Math.PI / 2 north, -Math.PI / 2 south
    P.ironFence(k, [[x0, z0], [x1, z0], [x1, z1]], { gates: [[gx, gz]] }); // fences take world metres
  });
}
```

If a wall piece appears inside the building, swap the two corners of `k.wall`. Pieces on a wall have `x` (how far out from it), `z` (along it) and mostly `y`. Everything solid is solid already. Groups over 100 m long are split; signs that stand close together go into one `quarter`.

Colours: `SAND` limestone, `CREAM` terra cotta, `RED` and `BUFF` brick, `SLATE`, `GREEN` old copper, `IRON`, `PALE` concrete. `wall` goes with a surface `code`: `P.B` brick (default), `P.ST` cut stone, `M.HEWN` rough stone. Take `wall` from the page of the building, so that both match. Arches: `'flat'`, `'round'`, `'pointed'`, `'tudor'`.

## Schools

| Call | What | Options worth knowing |
|---|---|---|
| `portal(p, o)` | entrance with doors, steps, lamps; returns its height | `doors` 1 to 3, `w` `h` of a doorway, `arch`, `columns`, `gable` (height), `name`, `steps` (threshold over the ground, 0 for none), `lamps`, `d`, `x`, `z`, `trim`, `door` |
| `nameStone(p, 'NAME', o)` | letters cut into the wall, `\n` for a new line | `y`, `h` (of a letter), `plate` (colour of a slab under them), `ink`: light letters on dark brick want `ink: '#e8dfc8', edge: ''` |
| `pavilion(p, o)` | projecting bay to the roof with windows and top piece | `w`, `d`, `h`, `floors`, `base`, `bays`, `corners`, `door: true` leaves the ground floor free for `portal(p, { x: d })`, `great` for one tall arched window, `top: { shape }` or `false` |
| `parapet(p, o)` | top piece on the edge of a roof | `y` (the edge), `w`, `h`, `shape` `'stepped'` `'curved'` `'gable'` `'flat'`, `medallion`, `name` |
| `schoolSign(p, o)` | brick sign in the yard, both sides, looks along +x | `name`, `lines` (two or three, short) |
| `flagpole(p, o)` | flag in the wind of the day | `h`, `flag` `'us'` `'city'` `'both'`, `y` on a roof |
| `annex(p, o)` | newer part: glass link or gym, solid | `kind` `'link'` `'gym'`, `w`, `d`, `h`, `door` |
| `mural(p, o)` | painted wall | `seed`: 0 flowers, 1 birds, 2 city, 3 waves, 4 circles, 5 hills and sun, 6 leaves, 7 triangles; +8 for other colours; `w`, `h`, `y` (middle) |

## Houses of worship

| Call | What | Options worth knowing |
|---|---|---|
| `steeple(p, o)` | square tower with belfry and top; returns the height of its tip | `w`, `h` (end of the walls), `foot` (roof height if it grows out of a roof), `top` `'spire'` `'pyramid'` `'dome'` `'onion'` `'battlements'` `'gables'` `'flat'`, `rise`, `copper`, `roof`, `bells` 0 to 3, `open` (height of the openings), `clock`, `slits`, `bands`, `pins`, `finial`, `arch`, `wall`, `code`. Its front stands on the place; `x` moves its middle |
| `gableFront(p, o)` | whole front with gable, window, portal | `w`, `eaves`, `peak`, `window` `'rose'` `'arch'` `'three'` `'none'`, `at` and `size` of it, `door` (options of `portal`, or `false`), `piers`, `finial` |
| `buttresses(p, o)` | piers along a wall | `n` over `w`, or places `at`; `h`, `d` |
| `copperCross(p, o)` | what stands on top | `kind` `'latin'` `'celtic'` `'orthodox'` `'ball'` `'vane'` `'star'` `'crescent'`, `y`, `h`, `turn` |
| `parishSign(p, o)` | board on two posts | `name`, `lines` |

A steeple has to be seen from far: give its group a radius of 500 or more, and set `high` on the page of the building, or the mapped box stands around it.

## Parks

| Call | What | Options worth knowing |
|---|---|---|
| `parkSign(p, o)` | name board at the entrance, both sides | `name`, `lines` |
| `ironFence(k, line, o)`, `chainFence(k, line, o)` | along world points, follow the ground; return the middles of their gates | `h` (iron 1.4, chain 1.8, courts 3 to 3.6), `closed`, `gates` (world points near the line, or metres along it; one in the middle of the longest side by itself), `gap`, `leaves: false` |
| `playground(p, o)` | rubber ground, tower, slide, swings, spring animals; steps, deck and slide can be walked | `size` 1 (12 by 9 m), 2 (18 by 13), 3 (25 by 17, with net and bars), `seed` for the colours, `w` `d` for the ground; x is the long side. Look first that no tree stands on it, `clear(g, x, z, r)` |
| `fieldhouse(p, o)` | whole building with tiled hip roof; the place is the middle of its front, it reaches `d` back. Replaces the mapped one: `clear(g, x, z, r, { buildings: true })` | `w`, `d`, `h` (eaves), `rise`, `wall`, `roof`, `arch`, `front` `'portico'` `'portal'` `'none'`, `name`, `door` |
| `backstop(p, o)` | behind home plate, which lies about 4 m along +x | `w`, `h`, `wing` |
| `bleachers(p, o)`, `bench(p, o)` | one looks along +x and can sit down | `w`, `rows` |
| `sprayPool(p, o)` | hoops, mushroom, nozzles; water from spring to autumn | `r`, `seed` |
| `drinkingFountain(p)`, `bikeRack(p, { n })` | small things | |

Playgrounds nobody has built by hand stand in the list `LOTS` in `src/landmarks/hoods/playgrounds.ts`. Whoever makes a better one for such a place takes its line out; the suite `playgrounds` says when two stand on the same patch.

## Streets

| Call | What | Options worth knowing |
|---|---|---|
| `cornerTurret(p, o)` | eight sides, windows; the place is the corner, +x points out into the crossing | `r`, `y0` (0 stands on the ground), `y1`, `floors`, `top` `'cone'` `'dome'` `'flat'`, `copper` |
| `canopy(p, o)` | roof over an entrance | `kind` `'steel'` `'cloth'`, `w`, `d`, `y`, `name` |
| `theatreMarquee(p, o)` | letter boards on three sides, upright sign | `name`, `lines`, `up` (letters of the upright sign) |
| `waterTank(p, o)` | on a roof | `y` (height of the roof), `legs`, `h`, `r` |
| `paintedWall(p, o)` | worn advertisement for something invented | `seed`, `text`, `w`, `h`, `y` (middle) |

## What it costs

Triangles with defaults: portal 260 (three doors with columns, name and high steps 730), pavilion 530, steeple 370 to 610, church front 850, playground 450, 800 or 1,270, field house 1,450, turret 680, spray pool 860, signs under 80, fences 5 to 7 a metre.

## What to look out for

- The threshold of a portal is `steps` over the ground at the wall. On a slope the stairs reach down by themselves.
- A fence is a wall for people: never close a yard without a gate at every path that leads in.
- `cast`: a group with only signs and fences sets `k.cast = 0`.
