# critic-south: what stands south of Fullerton, looked at again

Branch `claude/v2-after-critic-south`. Picture: `after-critic-south.jpg`, before on the left, after on the right.

## How it was looked at

About 190 views, clock set to December 25 at 12:10, 1 pm in snow, 4:50 pm in snow, 5:15 pm and 9:30 pm, and July 10 at 12:30. Most in third person from the sidewalk, houses and courts also from eye height without the player. Streets: Milwaukee, Division, Ashland, Western, Damen, Halsted, Clark, Wells, Armitage, Webster, Fullerton, Racine, Wrightwood, Cleveland, Larrabee, Noble, Augusta, Wolcott, Hoyne, Paulina, Hudson, Orchard, Burling, Seminary, Bissell, Dayton, Orleans, Sedgwick, Thomas; twelve courts, four four-plus-ones, six alleys. Moving as strips of pictures: start, stop, run, jump, turns, up and down front steps, bike, a shot at a hoop.

The brief asked for the twenty worst. I found five faults worth mending and seven that are left; I did not fill the list up with matters of taste.

## Mended, by how often one sees it

| # | What was wrong | Now | Where |
|---|---|---|---|
| 1 | Hairlines of lawn between two slabs of sidewalk, bright green in summer: 107 km of strips narrower than 30 cm on the whole map, 88 km of them under 10 cm | Up to 30 cm they become part of the walk beside them, up to 60 cm where there is a walk on both sides. Pieces that lie along the edge of a block stay as they are | `slivers.ts` (new), one line in `worker.ts` |
| 2 | Lights on hedges: dots 12 cm wide in a grid, often on half a hedge only, pale spots by day | Bulbs of 4 cm, spread, over the whole hedge or fence; not to be seen at noon | `yard.ts` |
| 3 | Two fences in one line where the lots of neighbors overlap: mostly under 1 % of the fences of a block, 5 % in the worst one seen | The second ends where the first begins | `yards.ts` |
| 4 | Rose hips in December as red blossoms the size of a hand | A third of that | `sprigs.ts` |
| 5 | A heap 1.3 m high across the north sidewalk of Willow Street at -2400,683, with a loose piece of wall | Gone, the lawn goes on evenly | `mends.ts` |

All sidewalks of the map were searched for heaps like the last one. What else stands out belongs to viaducts, bridges, the trail or the bank of a street. Nineteen of the others were looked at, none needs mending; two of those pictures showed only the underside of a bridge.

Closing the strips takes 2 ms a block in the worker here, 13 ms at worst (179 blocks measured).

## Looked at and fine

Shop fronts by day, at dusk and at night, empty shops, courts with their gates in all light, poles and wires, four of the ten four-plus-ones south of Fullerton, churches on Noble and Hoyne, cars, trees with lights, walking and riding. St. John Cantius is there, but small: 340 m behind the boards at the edge one sees the clock tower beside a high-rise. Chicago Avenue itself lies past the edge of the map, so both churches were looked at from Augusta Boulevard and Noble Street. St. Boniface is mostly hidden behind houses from there.

## Left, and weak

- Courts that lie across the edge of a block of the map have doors but no walk to them (13 on the map, two of them seen here: 1000,-479 and -497,-35). The ground beyond the edge is not known to the block that builds the house. It needs the heights of the neighboring block.
- Three large courts have lawn and no walk. The rule for courts leaves these houses out, I think because a page or something made by hand is on them, but did not trace it: 815,-416, 1113,-371, -2147,1283.
- Buses drive with dark windows at 5:15 pm. Real ones are lit inside. `bodies.ts` belongs to "service".
- A front walk on a steep lawn comes out of the ground in pieces: -1375,1130.
- The fine weave in half shade is the pattern three.js makes soft shadows with. Left alone.
- In third person a parked car between camera and player hides the legs.
- The bays under the four-plus-ones are black sheets, as their maker says.
- Not looked at: stairs along the wall and inside the house as such, artificial turf from afar, lights on hedges on a phone.

## Checks

On the merge with the common branch at 18:06 (b56667ae): `tsc` clean, `free` 12/12, `visit` 12/12, `curbs` 4/4, `near` 8/8. `yards` 7/7 on the merge before it, without the strips of lawn. Browser: `gpu` 3/3. `houses` ran into my time limit on a full machine and is being repeated alone; the result comes with a message.
Triangles were not compared before and after: nothing was added to the picture, fences became fewer. No shader error in any of the views.

## Lines for LOG.md

- Strips of lawn narrower than a foot between two slabs of sidewalk are closed when a block is built. The map has 107 km of them.
- Lights on hedges are small bulbs over the whole hedge.
