import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [571.6, -2277.1, '60p111--500-0--0-4-1z0--00---'], // -: open parking deck, high wire fence on its roof
  [630, -1527.1, '406-1315500-020004-3e0--10--4'], // 2827 N Cambridge: four tall dark brick arches framing the window columns
  [255.8, -1527.1, '30e38000000-1824-4-3e0--00--4'], // 2832 N Orchard: porch and stairs of pale green wood
  [256.3, -1535.7, '20737100000-126505-3e0--00--4', { high: 12.101 }], // 2834 N Orchard: corbelled brick band under third floor, red brick base
  [255.9, -1547.7, '20738100000-182505-3e0--00--4', { high: 12.301 }], // 2838-2840 N Orchard: corbelled brick band under third floor, black porch
  [256.7, -1587.4, '20028400150-080004-3e21-00--3'], // 2850 N Orchard: wide white eaves, brick stairs
  [251.8, -1596, '20822710550-0840-4-3e21-00--3', { upper: 0x6e5645 }], // 2854 N Orchard: weathered upright boards, dark red balcony, cream brick ground floor
  [648.9, -1672.5, '40a41405500-050004-3e0--00--8', { roof: 0xdcdad3 }], // 2920-2930 N Pine Grove: dark front with broad white upright panels, small lights along base
  [680.8, -2444.8, '20141002021-180104-3d0--10--4', { roof: 0xdcdad3 }], // 449 W Aldine: stone balustrade on roof, stone stripes, curved stone balconies
  [454.6, -2871.3, '206-2505500-050104-3d0-000--1'], // 559 W Cornelia: red door, black band under long window strip, brick chimney right
  [439.9, -2864.5, '206-3505500-050104-3d0--10--1'], // 561 W Cornelia: dark band under long window strip, chimney left, hedges, iron gate
  [413, -2903.9, '408-10--500-0--004-3f0--00---'], // 606 W Cornelia: dark red brick recessed parts between pale brick piers
  [682.5, -2315, '203410000---080804-3d8--10--1', { roof: 0x9c9a95 }], // 457 W Melrose: balconies set into the left side, pale stone ground floor, iron fence
  [615.5, -2320.3, '400-17-5500-0--104-3d0--00--7', { roof: 0xdcdad3 }], // 515-519 W Melrose: green glass, green glass band across right half
  [965.2, -1714.1, '40061715500-050004-3e0--10--9'], // 331 W Oakdale: taller middle part, lower wings
  [962.6, -1760.2, '20135000030-020004-3e2--10--3'], // 338 W Oakdale: battlements, round stone door arch, tall round window, stone balcony
  [337.6, -1751.9, '30d32010421-1260-4-3e0--00--5'], // 640 W Oakdale: dark cornice, half round window over the door
  [326.2, -1753.2, '20032012521-0--004-3e0--00--2'], // 644-646 W Oakdale: dark overhanging cornice, raised brick rectangles, tall evergreen hedge
  [314.4, -1757, '200370--0---02-c04-380--00---'], // 648 W Oakdale: rough stone base, large tree before the front
  [504.9, -2798.3, '208-1015500-056004-3d0--00-54'], // 555 W Stratford Place: long dark green canopy across the ground floor
  [472.4, -2834.6, '206-3405500-050104-3d0--10--1'], // 558 W Stratford Place: orange wood band under long window strip, low stone garden wall
  [492.5, -2791.8, '205-1215500-020004-3d0--10--4'], // 561 W Stratford Place: beige panels between dark brick piers, blue grey ground floor
  [473.7, -2782.7, '408-1315500-050004-3d0--10--7'], // 567 W Stratford Place: brown panels under some windows
  [388.7, -1625.3, '200480080---080404-3e0--10--3'], // 627 W Surf: wide recessed balconies with brick posts, top floor set back, iron fence
  [898.4, -1824.9, '20b-2405500-0--104-3e0--00--1'], // 357 W Wellington: long dark window band upstairs, low rough stone wall
]);
