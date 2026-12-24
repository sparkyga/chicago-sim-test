# The city past the edge

Merged with the streets on `wt/street`. Pictures: `beyond-day.jpg`, `beyond-night.jpg` (the first view was taken before the surroundings had loaded; the horizon is empty there).

## What is there

- 368 m past the line in full detail, then single houses, rows of houses and clumps of trees, then only tall buildings, to the haze at 9 to 16 km.
- Downtown as 682 towers, lamps and moving car lights at night, both harbor breakwaters solid.
- Clumps of trees now have the species and the year of the trees on the map; grass past the edge has the color of the day.

## Decisions

- Traffic goes 125 m past the line, people farther. With more, the big gates of the border would have to stay open.
- Single cells of lake in the edge of a pier or quay become ground (802 cells, lake only).

## Numbers

28 fixed views, counted without a browser and without shadows:

| | version 1 | now |
|---|---|---|
| "Far", triangles, mean | 1,087,000 | 1,163,000 |
| "Far", draw calls, mean / most | 79 / 124 | 163 / 259 |
| phone, triangles, mean | 707,000 | 662,000 |
| phone, draw calls, mean / most | 63 / 113 | 109 / 168 |

Measured before the last merge of the common branch (93e9c422). Suites: `beyond` 8/8, `over-land`, `over-wet`, `over-gates` 3/3 each, `stream` 4/4, `phone` 49/49, `gpu` 3/3. `skyline` 6/8: too much around the zoo, from the landmarks.

## For whoever works on speed

In the widest view (about 255 calls) the surroundings and the far side of the map take about 63 calls for trees, 50 for rows of houses, 32 for single houses, 18 for land, 14 for tall buildings, 8 for bridges. Trees and rows are the ones worth merging: each tile is one call because each tile is thinned out by its distance. One call for all of them means sorting about 100,000 rows and 128,000 clumps by tile in one buffer and copying the visible tiles together whenever the eye has moved some metres. That is an estimate, not tried: roughly 100 calls less, for a few megabytes copied each time. Making the pieces larger is used up: it saved 14 calls and cost 2 % more triangles.

## Wrong or approximate (for LOG.md)

- Until the surroundings have loaded, the horizon is a plain sheet of land.
- Sunset, a real flight and the view over the outer breakwater were not looked at.

## Disk

- May go: `run/street/data-old`, `run/street/base` is already gone, `run/street/sim*`, `sweep`, `vite`, `run/beyond`.
- Has to stay while the pipeline may run again: `wt/street/data/work`, and in `wt/beyond/data` the folders `raw` and `work/ras`, `work/ras_beyond` (14 GB together): `wt/street/data` links to them. Without them the next run downloads and rasterizes again.
