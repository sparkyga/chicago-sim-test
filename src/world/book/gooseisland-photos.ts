import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-981.8, -224.3, '30e-10---21-0--0-5-0q0-', { kind: 'garage', high: 4.6, floors: 1, flat: true }], // -: wide garage door, wooden pergola on the roof terrace
  [-939.1, -206, '200380-00120050404-372-'], // -: recessed balconies on both sides of a central entrance, iron fence
  [-1284.3, -631.2, '201-30000---0--504-362-'], // -: pale stone bands between floors, iron rail at tall lower windows
  [-1549.5, -416.6, '60r--5--500-0--0-2-360-', { made: true, shop: false }], // 2312 N Ashland: red slab tower through a low dark glass box
  [-1486.2, -601.9, '30c--2-5521-08-1-2g360-'], // 2401-2411 N Ashland: pale stone shopfront under a band of red brick
  [-604.9, 338.9, '80j--405500-0--0-2-290-'], // 1935-1965 N Clybourn: long low white row with square dark openings
  [-696.3, 282.3, '506--105500-0--1022360-'], // 1983-1989 N Clybourn: low corner building with dark cornice band and red window lights
  [-1329.4, -639.4, '20033041050-083204-3600'], // 2416 N Greenview: pale stone quoins, small gabled brick porch, oval door glass
  [-1287, -641.2, '10m281-2450-0204-4-3610'], // 2417 N Greenview: double door under a low pediment, shallow bow window
  [-1333.1, -647.5, '10s29412650-0804-4-3611', { gable: [7.4, 10.9, 1] }], // 2420 N Greenview: open ground level under the raised front, white stair rails
  [-1286.4, -648.7, '10j28500550-221c-4-360-'], // 2421 N Greenview: dark hipped roof, tall black windows, dark stone base
  [-1329.4, -655, '10y-72-5500-2204-5-360-', { high: 12.1 }], // 2422 N Greenview: tall wood-clad box with large glass beside beige recessed part
  [-1282.8, -656.7, '200277-0030-080004-362-'], // 2423 N Greenview: stone hood over the door, iron fence
  [-1332.3, -662.8, '20229412650-022404-3611'], // 2424 N Greenview: white wooden porch and stair rails, darker brick base
  [-1283.7, -664, '10p29410650-0214-4-3620', { gable: [8.1, 11.7, 1] }], // 2425 N Greenview: white door surround, wide stairs
  [-1270, -701.9, '30c292-20120080c-4-368-'], // 2435 N Greenview: shallow stone bay on ground floor, panelled cornice, stone gate posts
  [-1331.4, -704, '10j274-0650-1820-4-3640'], // 2438 N Greenview: small pediment over the porch, white stair rails
  [-1331.6, -711.4, '10k26410650-1824-4-3601'], // 2440 N Greenview: shed porch roof running into the bay, iron fence
  [-1289.5, -709.7, '10j27502550-0204-4-3600'], // 2441 N Greenview: plain front with a horizontal strip window, iron fence
  [-1331.9, -718.5, '10k29410650-1820-4-3641'], // 2442 N Greenview: iron fence, white porch, small gable over the bay
  [-1290.1, -717.2, '10v2c412650-0214-4-3611'], // 2443 N Greenview: round window in gable, raw wood stairs turning along the front
  [-1332.2, -725.7, '10k294--650--820-4-3601'], // 2444 N Greenview: iron fence, white wooden stairs
  [-1290.4, -732.6, '20622112550-1--004-3642'], // 2447 N Greenview: small gable over the wide bay, pale side wall
  [-1332.2, -733.1, '20327000021-0--605-362-', { high: 10.6 }], // 2448 N Greenview: stone quoins, broad central chimney, iron spiral stair, ornate fence
  [-1291, -741.8, '10p29410650-1240-4-3641'], // 2451 N Greenview: half round window in gable, long white wooden stairs
  [-1283.1, -685.3, '60y22302500-0800-4-360-'], // 2433 N Greenview Ave: deep slanted roof frame over glass front, modern
  [-1285.2, -701.5, '30e-7002500-2800-5-364-', { high: 12.1 }], // 2439 N Greenview Ave: modern stone frame round a dark glass box, wood panels
  [-1123, -273.8, '204294100---182404-370-'], // 2228 N Southport Ave: white pedimented porch on columns, stone stairs
  [-1131, -635.8, '20432005050-28-004-3700', { gable: [10, 12.6, 1] }], // 2414 N Southport Ave: large black gridded windows, balcony under the gable
  [-890.3, -598.2, '20037002070-020404-291-'], // 2400 N Surrey Court: stone arch over the door, corner house
  [-969.4, -243.4, '201-7000021-182405-0q0-', { high: 13.2 }], // 2217 N Wayne: stone balustrade on top, set back upper floor, pedimented porch on columns
  [-1382, -544.8, '500--502500-0--002-360-'], // 1521-1525 W Fullerton: low corner building, dark tiled false roof, red edge line
  [-1425.7, -596.6, '500--0420---02-002-360-'], // 1534 W Fullerton: recessed balconies on the left, black awning over the shop
  [-1443.5, -596, '40p4-154500-0--0-2-360-'], // 1542 W Fullerton Ave: wide steel and glass grid on a low brick base
  [-855.3, -159.4, '206290004120082404-372-'], // 1251 W Webster: panelled pale cornice, white porch columns, iron fence
]);
