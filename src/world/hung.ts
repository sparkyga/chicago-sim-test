/** A spot inside every mapped building that carries hand-made signs, doors or ornament. The rules for ordinary houses leave these alone: nothing
 *  sticks out of their walls. With a 1 behind it, it is the middle of a single wall with something close to it. Made by `HUNG=1 node tests/sim/run.mjs houses`; run that again when landmarks have changed. */
export const HUNG: number[][] = [
  [-2416.3, -1163.3], // ext:lathrop
  [-2408.9, -1129.2], // ext:lathrop
  [-2340.8, 1039.3], // ext:sixcorners
  [-2339.4, 1039.3], // ext:sixcorners
  [-2323.1, 1091.2, 1], // station:damen
  [-2319.3, 1094.8, 1], // station:damen
  [-2317.7, 1098.7, 1], // station:damen
  [-2313.8, 1099.9, 1], // station:damen
  [-2303.6, 1107.5, 1], // station:damen
  [-2300.7, 1129, 1], // station:damen
  [-2293.8, 1115.8, 1], // station:damen
  [-2275.4, 1912.9], // ext:rainbo
  [-2274.6, 1899.4], // ext:rainbo
  [-2264.5, 1140.5, 1], // station:damen
  [-2234.9, 1135.9], // ext:sixcorners
  [-2221.9, 1155.9, 1], // station:damen
  [-2213.6, 1083.6], // ext:sixcorners
  [-2076.5, -3777.6, 1], // station:irving-park
  [-2066.3, -3002.8, 1], // station:addison-brown
  [-2060.3, -3007.4, 1], // station:addison-brown
  [-2059.5, -3011.8, 1], // station:addison-brown
  [-2058.9, -3025.9, 1], // station:addison-brown
  [-1852.3, 509.9], // ext:angels
  [-1809.1, -2641.9, 1], // station:paulina
  [-1778.6, -2651.5, 1], // station:paulina, station:paulina:near
  [-1770.7, -2638, 1], // station:paulina, station:paulina:near
  [-1770.1, -2653.1, 1], // station:paulina, station:paulina:near
  [-1681.1, 1662.5, 1], // mouth:blue
  [-1665.3, 1682.6, 1], // mouth:blue
  [-1665.3, 1682.6, 1], // mouth:blue
  [-1665.3, 1682.6, 1], // mouth:blue
  [-1395.2, 1882.6], // ext:chopin
  [-1238, -1760.7], // ext:alphonsus
  [-1238, -1759.3], // ext:alphonsus
  [-1185.8, -220.9], // ext:pequods
  [-1175.3, -1719.1], // ext:athenaeum
  [-1167.2, 320.1], // ext:cortland
  [-1145.6, -3325.4], // musicbox-front, musicbox-lobby, musicbox-hall
  [-1142.3, -3360.3], // ext:southport
  [-1134.2, -2652.8, 1], // station:southport, station:southport:near
  [-1134.1, -2640.3, 1], // station:southport
  [-1129.3, -2182.3], // ext:schubas
  [-1115.3, -2656.5, 1], // station:southport, station:southport:near
  [-1108.1, -2179.6], // ext:schubas
  [-1056.4, 685.4], // ext:hideout
  [-968.9, 1558.1], // ext:kostka
  [-761.2, 1482.3], // ext:saltshed
  [-739.6, -3310.5], // ext:metro
  [-704.1, -3146.6, 1], // courts:19
  [-554.6, -3550.5], // ext:altavista
  [-553.7, -3587.1], // ext:altavista
  [-553.7, -3609.8], // ext:altavista
  [-553.6, -3594.8], // ext:altavista
  [-553.1, -3469.6], // ext:altavista
  [-552.9, -3572.6], // ext:altavista
  [-552.8, -3602], // ext:altavista
  [-552.7, -3557.7], // ext:altavista
  [-552.6, -3565.2], // ext:altavista
  [-552.6, -3579.9], // ext:altavista
  [-552.4, -3506.6], // ext:altavista
  [-552.3, -3528.5], // ext:altavista
  [-552.3, -3543.4], // ext:altavista
  [-552.1, -3491.7], // ext:altavista
  [-551.8, -3521.2], // ext:altavista
  [-551.7, -3513.9], // ext:altavista
  [-551.2, -3499.2], // ext:altavista
  [-551.1, -3484.3], // ext:altavista
  [-549.9, -3477.1], // ext:altavista
  [-548.2, -3204.3], // wrigley:street, wrigley:annex
  [-531.2, -3255.5], // wrigley:roofs0
  [-530.1, -3580.3], // ext:altavista
  [-529.7, -3602.5], // ext:altavista
  [-529.6, -3595.2], // ext:altavista
  [-529.6, -3610], // ext:altavista
  [-529.5, -3551.2], // ext:altavista
  [-529.3, -2946.7], // ext:sluggers
  [-528.4, -3499.8], // ext:altavista
  [-528.2, -3529.3], // ext:altavista
  [-528.1, -3573.4], // ext:altavista
  [-528, -3478.2], // ext:altavista
  [-528, -3521.8], // ext:altavista
  [-528, -3566.1], // ext:altavista
  [-527.6, -3507], // ext:altavista
  [-527.6, -3514.7], // ext:altavista
  [-527.5, -3587.6], // ext:altavista
  [-527.1, -3485.8], // ext:altavista
  [-526.9, -3558.4], // ext:altavista
  [-526.8, -3470.1], // ext:altavista
  [-526.6, -3544.2], // ext:altavista
  [-525.5, -3536.7], // ext:altavista
  [-524.5, -3493.3], // ext:altavista
  [-523.8, -3250.6], // wrigley:roofs0
  [-516.5, -3254], // wrigley:roofs0
  [-493.5, -3249.5], // wrigley:roofs1
  [-485.9, -3240.8], // wrigley:roofs1
  [-478.8, -3245.7], // wrigley:roofs1
  [-457.5, -1562.8, 1], // courts:18
  [-418.3, -3046.8], // wrigley:ring, wrigley:street, wrigley:gallery, wrigley:roof
  [-407.3, -3776, 1], // station:sheridan
  [-407.3, -3776, 1], // station:sheridan:near
  [-391.9, -3049], // wrigley:street, wrigley:gallery
  [-391.7, -3755.1, 1], // station:sheridan
  [-391.7, -3755.1, 1], // station:sheridan:near
  [-386.6, -3754.3, 1], // station:sheridan
  [-332.1, -3095.2], // wrigley:roofs1
  [-331.9, -3085.4], // wrigley:roofs1
  [-330.6, -3208.2], // ext:murphys
  [-318, -3066, 1], // station:addison-red
  [-315, -3060.6, 1], // station:addison-red
  [-314.7, -3047.9, 1], // station:addison-red
  [-314.7, -3047.9, 1], // station:addison-red:near
  [-313.8, -2168.2], // ext:vic
  [-282.4, -1790.6, 1], // station:wellington
  [-272.4, -1368.9, 1], // station:diversey
  [-269.9, -1426.4, 1], // station:diversey
  [-263.4, -1859.6, 1], // station:wellington
  [-263.4, -1859.6, 1], // station:wellington
  [-249.9, -1427, 1], // station:diversey
  [-230.6, 181.9, 1], // station:armitage
  [-230.1, 199.2, 1], // station:armitage
  [-229.6, 194.7, 1], // station:armitage
  [-213.5, 641.3, 1], // mouth:red
  [-213.1, 656.7, 1], // mouth:red
  [-211.6, 649, 1], // mouth:red
  [-208.8, 221.5, 1], // station:armitage, station:armitage:near
  [-207.4, 258, 1], // station:armitage
  [-204, 188.3, 1], // station:armitage
  [-198.5, 612, 1], // mouth:red
  [-198.5, 612, 1], // mouth:red
  [-188.2, 608.6, 1], // mouth:red
  [-188.2, 608.6, 1], // mouth:red
  [-118.2, 228.9], // ext:armitage
  [-107, 234.4], // ext:armitage
  [0.3, -3173.3], // ext:halsted1
  [4.7, -3165.1], // ext:halsted1
  [4.7, -3181.4], // ext:halsted1
  [6, -3054.9], // ext:halsted2
  [15.5, -657], // ext:lincolnave
  [21.3, -724.2], // ext:lincolnave
  [21.3, -724.2], // ext:lincolnave
  [65.1, -967.2], // ext:kingston
  [65.3, -959.9], // ext:kingston
  [71.2, -959.9], // ext:kingston
  [82.5, -3143.7], // ext:halsted1
  [90.9, -3143.7], // ext:halsted1
  [92.5, -2099.3], // ext:briar
  [92.7, -3785.7, 1], // courts:24
  [109.4, 821.4], // ext:steppenwolf
  [112.6, 817.9], // ext:steppenwolf
  [124.2, -3746.5, 1], // courts:24
  [436.4, -2393.7], // ext:nettelhorst
  [698.6, -1466.4], // ext:brewster
  [700.1, -1474.7], // ext:brewster
  [702.2, -1151.3], // ext:dewes
  [730.5, -3547.4], // ext:clocktower
  [918.4, 1054.5, 1], // station:sedgwick
  [1197.1, 927.3], // ext:wells
  [1210.4, 939.2], // ext:wells
  [1212.3, -108.7], // zoo-children
  [1220.3, -753.9], // ext:notebaert
  [1220.3, -753.9], // ext:notebaert
  [1243, 1051.4], // ext:wells
  [1251.7, -128.3], // zoo-children
  [1281.7, -247.8], // zoo-forest
  [1293.1, -222.9], // zoo-forest
  [1294.7, -278.9], // zoo-forest
  [1310, -164.1], // zoo-seals
  [1329.8, -316.9], // zoo-africa, zoo-forest
  [1372.2, -11.8], // zoo-water
  [1383.2, -368.2], // zoo-africa
  [1428.9, 838.5], // ext:moody
  [1533.1, 889.4], // ext:history
  [1604.9, -788.2], // ext:theateronthelake
  [1731.7, 1431.2], // ext:playboy
  [1789.2, 1554.7], // ext:ambassador
  [1789.2, 1554.7], // ext:ambassador
  [1792.5, 1554.7], // ext:ambassador
  [1796.1, 1508.4], // ext:ambassador
  [1868.4, 1040.6, 1], // courts:37
  [1883.1, 1068.7, 1], // courts:37
  [1884.6, 1068.7, 1], // courts:37
  [1899.5, 1039.8, 1], // courts:37
  [1931.8, 1093.5], // ext:surgical
  [1939.2, 1076.8], // ext:surgical
  [1939.2, 1076.5], // ext:surgical
  [1969.8, 2107.2], // ext:esquire
  [1992.7, 2106.1], // ext:esquire
  [1992.7, 2106.1], // ext:esquire
];
