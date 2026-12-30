import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-1414.6, 445.9, '704423-1-00-0--000-2x0--00--5', { roof: 0xcfccc4, round: true }], // 1854 N Besly Court: big old factory block, iron fire stairs on the left side
  [-1335.5, 399.4, '70p2-105500-0--1-2-2x0--00--2'], // 1855-1859 N Elston: modern block, large slanting glass corner window, orange stripe between floors
  [-1854.1, -139.7, '500--405500-0--102b370--00--1'], // 2196 N Elston: low corner building with a broad white band on top
  [-1971.6, -225.8, '504--315500-0--002-1v0--00--3'], // 2230-2234 N Elston: low long building behind a parking lot, taller parts behind
  [-2261.9, -507.4, '504--305300-08-002-291--00--2'], // 2372 N Elston Court: plain low brick front, taller brick wall behind
  [-1761.6, 656.3, '20032000021-0--100-0q0--00--4'], // 1757-1759 N Hermitage: rounded corner, pale stone bands across the front
  [-1958.5, 687.7, '200210100---08000c-0q2-e90--3'], // 1749 N Honore: two brown doors with fan lights, glass blocks over the right door
  [-1956.6, 675.8, '20026003021-080504-0q0--10--3'], // 1755 N Honore: broad pale stone bands, large dark windows below with iron rail, iron fence
  [-2005.5, 631.8, '205213123---020004-1z1--10--2'], // 1800 N Honore: rounded corner, cream door niche, ground floor filled with redder brick
  [-2670.5, 638.3, '20239412500-020404-0q1--10--2'], // 1803 N Leavitt: dark red ribbed metal tower, small balcony, white panels, top set back
  [-2670.6, 632.7, '20232715500228-004-0q4--00--2'], // 1805 N Leavitt: dark red ribbed metal boxes between orange brick, top floor set back
  [-1974, -198.6, '40041011-00-0-6000-370--00--8', { roof: 0xe6e4dd, round: true }], // 2211 N Lister: big old factory loft on a corner, brick tower on the roof
  [-2894.9, -322.5, '200320020---0--104-2j0--00--1'], // 2235 N Oakley: pale stone bands, black iron fence
  [-2894.7, -392.3, '200210005---0--104-2j2--00--3'], // 2301 N Oakley: rounded corner, stone sill band on small blocks, ground windows bricked smaller
  [-2896.8, -400, '200284---50-086404-2j00a00-0-', { gable: [7.5, 10.1, 2] }], // 2303 N Oakley: red cloth awning over the stairs, iron railing
  [-1656.6, 621.9, '20032412500-0--004-0q0--00--1'], // 1801-1803 N Paulina: plain modern brick block, pale edge along the top
  [-2713.5, 603, '20621554500-080000-0qg--10--2'], // 1802 N Wilmot: modern building, large black metal box between tan brick parts
  [-2763.7, 560.8, '60n29732550-0214-4-0q01a00--1', { gable: [7.6, 9.2, 48] }], // 1822 N Wilmot: dull red half-timber boards, half-round window in gable, yellow siding on side
  [-2159.7, 697, '200270000---0--404-0q2--00--3'], // 1747 N Winchester: orange brick round the upper windows, four tall windows below, iron fence
  [-2160, 688.3, '202260230---080404-0q0-f10--3'], // 1749 N Winchester: green awning over upper balcony, wooden door, dark green frames
  [-1857.1, 665.9, '200270020---021d04-0qh--00--1'], // 1755 N Wood: pale stone base, broad stone bands, iron fence
  [-1900.9, 629.4, '20819410050-080004-1z20-00--2'], // 1800 N Wood: painted brick, black iron stairs, wooden addition behind
  [-1902, 598.7, '30c22200221-0--0-4-1z0--00--5'], // 1810 N Wood: row of round arched windows, small balcony in larger arch, dormers
  [-2931.5, -394.1, '10m-3412550-2804-4-2j0--10--1'], // 2300 W Belden: row house, smooth white bay, door under overhanging upper floor
  [-2937.1, -393.8, '60j-34125---2804-4-2j0--00--1'], // 2302 W Belden: row house, white bays between tan siding, black iron stairs
  [-2942.3, -393.7, '60j-34125---2804-4-2j0--00--1'], // 2304 W Belden: row house, white bays between tan siding, black iron stairs
  [-1591.7, 597.8, '10n21413550-0800-4-2x0--00--2'], // 1634 W Bloomingdale: long plain house, skylight in roof, wooden stairs at left side
  [-1669.1, 415.6, '5002-015021-08-002-1z0--00--1'], // 1658 W Cortland: cut-off corner, side of old tan brick, small brick teeth under cornice
  [-2820, -1393.3, '4004-012300-0--002-1j0--00--3', { high: 15.6, roof: 0xc9c7c0, round: true }], // 2222 W Diversey Parkway: corner loft block, balconies at left, wide low arches on ground floor
  [-2992.2, -524.7, '205321120122022104-291--00--2'], // 2321 W Fullerton: white porches at both ends, stone bands, high iron fence
  [-2999.8, -524.4, '20632110500-0-2104-290--00--2'], // 2323 W Fullerton: striped brick bands at the top floor, row of brick teeth above
  [-3007, -524.3, '20132310500-0-2104-290--00--2'], // 2325 W Fullerton: patterned brick band below the top, white porch roof
  [-2963, -274.1, '30d260105---1820-4-2j0-e00--4'], // 2313 W Lyndale: white porch roof, dark double door
  [-2971.1, -276.1, '30c232105---1820-5-2j0-000--4', { high: 8.6 }], // 2315 W Lyndale: rough pale stone, thin white metal porch, dark red wooden door
  [-3095.9, -1550, '400-2013521-0--004-1r0--00--3', { roof: 0xe9e8e3, round: true }], // 2336-2358 W River Loft Court: almost blank wall, small square windows staggered, top set back
  [-1714.2, -141.3, '20671501500-0--000-370--00--c', { roof: 0xdcdad3 }], // 1701 W Webster Ave 610: huge apartment block, two wings, balconies and dark blue glass between
]);
