# The polish round: hand-ins

Began on fe95a354, December 29, 04:57 UTC.

| Job | Commit | What | Open |
| --- | --- | --- | --- |
| hawk, from the afternoon | with this commit | the test empties the street before its made-up rounds, as a real round does; 53/53 | |
| `sites.ready`, from the afternoon | with this commit | the distance to a place is asked before anything is looked up: the same answers, the animals at the beach take 0.73 ms in place of 0.81 (mean of three runs each) | |
| lincolneast, a tool | f4715d63 | `plain.py` finds pages written in lists and loops too; before it counted two of three as plain | |
| types-new, a word | 35369402 | `type` in a page for buildings since 1950, see `.v2/briefs/hoods.md`; nothing is drawn yet | |
| flicker, a tool | 0ac465d0 | `tests/tools/flicker.cjs` finds surfaces up to half a millimetre apart that fight for one place; 91 views of Wicker Park: 4 small places | surfaces of nearly the same color and lines one pixel wide are missed |

## Tiles, packs and lists

Map tiles are made here, one after the other: viaducts, walks, trees, on the tiles as they are on main. Each in a commit of its own.

## Usage

| UTC | seven days |
| --- | --- |
| 04:38 | 0.35 |
| 05:06 | 0.37 |
| 05:12 | 0.38 |
| 05:24 | 0.39 |

## Tests on the way

- `animals-ready.patch` stays out: `animals` was red once in three runs with it, a pigeon in a wall, and green three times without. `sites.ready` also says yes while the ground is not loaded yet. Kept for half a second, that yes lets birds settle where a wall is about to come. The faster `sites.ready` takes its place, `animals` 28/28 three times.

## What waits
