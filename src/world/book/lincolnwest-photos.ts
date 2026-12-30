import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [-66.7, 811.6, '20122000021-0--004-372--00--2'], // 1678 N Bissell: row house, pale stone caps over windows, small pale squares under the cornice
  [-70, 808.4, '201-2000021-0--004-372--00--2'], // 1700 N Bissell: row house, pale top floor set back behind a terrace
  [-73.3, 805.2, '201-2000021-0--004-372--00--2'], // 1702 N Bissell: row house, top floor in pale panels set back behind a terrace
  [-104.1, 776.1, '20122000021-0--004-372--00--2'], // 1714 N Bissell: row house, small pale squares under the brick cornice
  [-107.6, 772.9, '200-2000021-080004-372--00--3'], // 1716 N Bissell: row house, white terrace rail, small square stones under the parapet
  [-111, 769.4, '20121000021-020004-372--00--3'], // 1718 N Bissell: row house, pale door, white terrace rail on top, low iron fence
  [-114.6, 766, '200320100---0--004-372--00--2'], // 1720 N Bissell: row house, white sashes, iron fence
  [-118.1, 762.6, '20121000021-020004-372--00--3'], // 1722 N Bissell: row house, low iron fence
  [-95.7, 738.1, '20131005021228-804-37c--00--1'], // 1723 N Bissell: pale stone bay with iron balcony, pale stone ground floor with garage
  [-121.7, 759.2, '20131000021-0--004-372--00--2'], // 1724 N Bissell: row house, pale top floor set back, low iron fence
  [-125.2, 755.7, '20131000021-020005-372-000--2', { high: 9.8 }], // 1726 N Bissell: row house, pale top floor set back, red door, low iron fence
  [-128.6, 752.5, '20131000021-020004-372--00--2'], // 1728 N Bissell: row house, pale top floor set back, spiral stair on the terrace
  [-132.2, 749.1, '200-2000021-020004-372--10--3'], // 1730 N Bissell: pale top floor set back, white terrace rail, black spiral stair
  [-135.9, 745.5, '20131000021-080004-372--00--2'], // 1732 N Bissell: row house, pale top floor set back, small pale squares under the cornice
  [-139.8, 741.7, '200-1000021-080004-372--10--2'], // 1734 N Bissell: row house, low iron fence, pale top floor set back
  [-146, 733, '20031050021-08000c-372-400--3'], // 1738 N Bissell: ivy up the front, green double doors
  [-152.6, 728.9, '20426102521-280005-370--10--2', { high: 8.601 }], // 1740 N Bissell: dark blue-grey wooden bay, plants on the roof terrace
  [-154, 664.3, '5003-010012238-002-374--00--4', { roof: 0xdcdad3 }], // 1801 N Bissell: black metal corner turret, ivy over the top, white door
  [-455.7, 500.9, '50a--505500-05-002k360--00-d2'], // 1871-1873 N Clybourn: all black low front, black awnings
  [-38.8, 783.2, '20q29505521-051004-370--00--3'], // 1707 N Fremont: large grid window over the door, wide steps, tall evergreen
  [-41.3, 775, '60p221155---0800-4-370--10--1'], // 1709 N Fremont: tall gridded windows, wooden fence
  [-101.6, 663.2, '20022713500-0--004-370--00--4', { roof: 0xc3c0b8 }], // 1800-1810 N Fremont: long low plain brick building behind an iron fence
  [-71.7, -167, '40441012530-050004-2x0--00--2', { roof: 0xdcdad3 }], // 2147-2151 N Fremont: battlements and a pointed stone gable, two garage doors
  [-290, 587.1, '20035010000-022404-370--00--5', { high: 11, roof: 0xdcdad3 }], // 1828 N Maud: white columned entry, French windows with iron rails, stair windows between floors
  [-456, 442.1, '200-2410050-38-004-290--00--4', { hip: [6, 9.1, 45] }], // 1900 N Maud: corner turret in pale boards, ivy along the eave
  [-239.7, 902.9, '5004-010030-08-002-372--00--3', { roof: 0xdcdad3 }], // 1701 N Sheffield: round-headed windows on top floor, corner store in pale stone
  [-239, 861.8, '2044200306000--004-3700-00--2', { roof: 0xdcdad3, high: 14.501 }], // 1713-1715 N Sheffield: grey slate top floor with roof terrace
  [-285.9, 646.4, '200390100600080404-3720a00--3', { high: 11.501 }], // 1802-1808 N Sheffield: steep brown shingle top floor, wooden stairs, white double door
  [-285.8, 640.4, '10p26411650-0-00-4-3700-00--1'], // 1810 N Sheffield: white window boards, lattice at the foot of the front
  [-286.9, 634.7, '10q23410650-0800-4-3720-00--3'], // 1814 N Sheffield: dark narrow boards, white window frames, low iron fence
  [-285.1, 621.5, '20021000012208000c-37g-400--3'], // 1818 N Sheffield: large cream bracketed cornice, green double doors, right part set back
  [-246.3, 627.2, '5003-000012012-002-374--00--4'], // 1819 N Sheffield: dark blue-black metal bay with ornament, pointed peak in cornice
  [-248.9, 619.8, '200380100---020404-372--10--3'], // 1821 N Sheffield: dark double door, iron fence
  [-291.7, 601.6, '20035018000-052404-370--00--5', { roof: 0xdcdad3 }], // 1822-1828 N Sheffield: white columned entry, iron rails at French windows, wide block
  [-242.6, 612.7, '20436008021-085004-370--00--2', { roof: 0xc3c0b8 }], // 1823 N Sheffield: deep brick balconies, top floor set back
  [-249.1, 597.3, '20737110000-182c04-37g--00--4'], // 1829 N Sheffield: stone base, porch with small shingled roof, metal rail
  [-242.6, 591.4, '60m32303530-0--0-4-370--00--1'], // 1831 N Sheffield: modern stepped terraces of brown brick behind a brick wall
  [-250.7, 583.9, '20611762050-020004-3702-00--1'], // 1833 N Sheffield: clipped gable, dark red woodwork, low iron fence
  [-248.9, 573.3, '20441301530-120004-37h--10--4', { roof: 0xdcdad3 }], // 1837-1839 N Sheffield: two shallow bays, arched door, barred ground windows
  [-244.7, 547.5, '201-20---00-080004-370--10---'], // 1845 N Sheffield: very dark, trees before the front
  [-292.5, 514.9, '20622411150-0--004-3704-00--1', { gable: [7, 9.1, 1] }], // 1852 N Sheffield: round window in the gable, white eaves, iron fence, stands at an alley
  [-288.2, 502.2, '20935002521-080404-371--10--2', { roof: 0xdcdad3 }], // 1856 N Sheffield: modern, pale stone frames round all windows
  [-290.9, 480.4, '200350100---082504-372--00--3'], // 1864 N Sheffield: white columned doorway, stone bands
  [-248.8, 479.5, '2002e010412202040c-372--00--3'], // 1867 N Sheffield: long stairs to cream double doors, blue-grey cornice, full garden floor
  [-295.9, 465, '200330000---020105-372--10--3', { high: 14.1 }], // 1868 N Sheffield: pale stone bands, low iron fence
  [-250, 474.2, '20321002150-02000c-3711e00--2'], // 1871 N Sheffield: two red-brown doors in stone frames, wide curved-top window
  [-251.4, 466.3, '200310100122080004-372--00--3'], // 1873 N Sheffield: white cornice with peak, wooden gable over storefront window
  [-294.3, 448.7, '20023000012008000c-372-f00--3'], // 1874 N Sheffield: varnished wooden double doors, dark cornice
  [-252.1, 458.4, '5003-000430-08-003-372--004-3', { high: 14.2, roof: 0xdcdad3 }], // 1875 N Sheffield: tall stepped gable, green storefront woodwork
  [-295.6, 442.1, '204310100--2180004-374--00--4', { roof: 0xdcdad3 }], // 1876 N Sheffield: dark red metal bay, later darker brick on ground floor
  [-298, 431.4, '40036003021-055404-370--00--4', { roof: 0xc3c0b8 }], // 1878 N Sheffield: deep brick balconies on both sides, top floor set back
  [-255.4, 433, '201360011120142404-370--00--4', { roof: 0xdcdad3 }], // 1901-1903 N Sheffield: two pointed peaks in the dark cornice, symmetrical front
  [-295.9, 419.8, '10o284006---0200-4-372--00--2'], // 1904 N Sheffield: white wooden stairs, low iron fence
  [-299.6, 411.9, '200350500---080104-372--00--3'], // 1906 N Sheffield: stone bands, iron fence
  [-247.6, 419.9, '200370100122026404-372--00-43'], // 1907 N Sheffield: green awning, red stairs
  [-299.3, 404.7, '200370--0---082804-370--00---', { roof: 0xdcdad3 }], // 1908 N Sheffield: large black gridded window with stone frame, white stairs, pale stone base
  [-254.2, 415, '204350020---021404-37h--00--2'], // 1909 N Sheffield: wide arched ground window in rough stone, iron fence
  [-299.4, 396.2, '20035050000-08010c-372--00--3'], // 1910 N Sheffield: wooden fence of a terrace on the roof, rough stone band
  [-250.9, 407.4, '10n29200550-0214-4-3720-20--2', { gable: [7.2, 8.6, 2] }], // 1913 N Sheffield: small gabled cap over the door, long stairs, iron fence
  [-297.2, 383.8, '5003-010021214-002-374--00--8', { roof: 0xc3c0b8 }], // 1914-1916 N Sheffield: round stone arch over the door, grey-green metal bays
  [-252.7, 397.6, '10j15412650-0200-4-3701-00--1'], // 1915 N Sheffield: broad sunroom-like window, lattice at the foot, arched iron gate
  [-252.9, 391.5, '20226010000-02000c-372--00--3'], // 1917 N Sheffield: plain front, cream double doors
  [-245.8, 381.5, '40035008021-020c04-378--10--4', { roof: 0xc3c0b8 }], // 1919 N Sheffield: pale stone ground floor with round arched windows, iron rails
  [-248.1, 370, '20027011000-0--d04-370--00--1'], // 1923 N Sheffield: plain modern front, stone bands, stone base, iron fence
  [-255.8, 364.1, '201373100---02040c-372-d10--3'], // 1927 N Sheffield: black double doors, chain fence
  [-294.8, 347, '200210004122080104-372--10--3'], // 1928 N Sheffield: blue-grey cornice, pale stone caps, brick band between floors
  [-255.1, 355.1, '200360100---02000c-372-a00--3'], // 1929 N Sheffield: white double doors with oval glass
  [-297.6, 339.9, '5002-010012205-002-372--00b-3'], // 1930 N Sheffield: cream storefront with thin columns, small dormer on the roof
  [-256.8, 348.1, '202220054620020004-3712-00--2', { high: 8.001 }], // 1931 N Sheffield: orange-brown shingled mansard with two dormers, black cornice
  [-251.3, 342.4, '201350120---120504-37h--10--2'], // 1933 N Sheffield: broad stone bands, stairs
  [-256.3, 334.2, '207311000122080004-372--00--3'], // 1935 N Sheffield: plain pale front, black windows
  [-293.8, 324.9, '30d3500002131804-4-374--10--4'], // 1936 N Sheffield: round arched doorway, cream ornate metal bay, rough stone
  [-296.5, 318.3, '30d380000---1804-4-370--00--4'], // 1938 N Sheffield: rough stone, brown wooden stairs
  [-256.5, 323.7, '204383000---120404-370--00--6', { roof: 0xdcdad3 }], // 1939-1941 N Sheffield: wide double house, stone stairs at each end
  [-248.6, 300.4, '400310100402140004-374--10--8', { roof: 0xdcdad3 }], // 1945 N Sheffield: grey-blue metal corner bays, tan ground floor with arched door
  [-297.1, 296.3, '200370000---08050c-372-a00--3'], // 1946 N Sheffield: white double doors, rough stone bands, right part set back
  [-300.1, 289, '30c3220802100--0-4-3700-00--3', { high: 10.401 }], // 1948 N Sheffield: slate mansard with dormer, iron rails, French manner
  [-300.3, 282.1, '30c29200021-1204-4-370--10--4', { high: 9.101 }], // 1950 N Sheffield: smooth pale stone, black stairs, low stone wall before the garden
  [-248.8, 289.8, '502--705500-05-003-370--00--1', { high: 5.2 }], // 1951 N Sheffield: low garage with one large open door
  [-256.1, 281.5, '10l27410650-0204-c-3720a00--3', { gable: [6.9, 9.6, 1] }], // 1953 N Sheffield: white pair of doors, curved window heads below
  [-296.3, 274.3, '20022000050-08010c-3721-00--3'], // 1954 N Sheffield: dark carved boards along the gable, stone bands
  [-255.3, 274.4, '10v27210650-0824-c-3720020--3'], // 1955 N Sheffield: dark red double doors, gabled porch, fan ornament in the gable
  [-304.5, 266.8, '200290120120080004-371--10--2'], // 1956 N Sheffield: dark bracketed cornice, wooden stairs, red maple before the front
  [-299.3, 259.7, '200410000122321004-370--00--4', { roof: 0xc3c0b8 }], // 1958 N Sheffield: corner turret with black shingled top floor, arched windows, ivy
  [-256.2, 260.3, '10o27410650-0800-4-3724-00--2'], // 1961 N Sheffield: round window in the gable, door with fan light, wooden stairs
  [-259.1, 253.6, '5004-0080---0--002-370--00--3', { roof: 0xdcdad3, sells: 'gym' }], // 1963 N Sheffield: iron balconies at wide middle windows, stone keystones
  [-310.3, 133.7, '200280110---08640c-371-a00--2'], // 2022 N Sheffield: dark curved awning over white double doors, iron fence
  [-253.7, 132.8, '20037010012202000c-372--00--3', { roof: 0xdcdad3 }], // 2023 N Sheffield: grey bracketed cornice, cream double doors
  [-256.9, 124.7, '20737012030-0--404-370--00--1'], // 2025 N Sheffield: pointed parapet, curved head over the top window
  [-310.4, 121.8, '200360100---080d04-372--10--3', { roof: 0xdcdad3 }], // 2026 N Sheffield: rough stone base, pale stone bands, iron fence
  [-305.5, 91.3, '20037012050-081d04-371--00--2'], // 2034 N Sheffield: small panes, round-headed side windows, stone ground band
  [-259.3, 86.7, '20b22400150-0--004-3721-00--3'], // 2037 N Sheffield: steep gable with black eaves, tall black window below, chain fence
  [-306.4, 76.5, '20037012050-081d05-371--00--2', { high: 14.7, roof: 0x9c9a95 }], // 2038 N Sheffield: small panes, round-headed side windows, stone ground band
  [-259.4, 77.4, '200350000122020404-372--10--3'], // 2039 N Sheffield: stone cap over a wide doorway, right part stands out
  [-313.4, 68.3, '200270001---180c04-37g--00--4'], // 2040 N Sheffield: rough stone basement, iron fence
  [-256.4, 69.1, '200380100122020404-37g--10--3', { roof: 0xdcdad3 }], // 2043 N Sheffield: stone stair walls, orange-brown cornice, wide ground window
  [-305.9, 61.2, '30d2801001201814-4-37g--00--4', { roof: 0xdcdad3 }], // 2044 N Sheffield: dark cornice, heavy dark cap over the door
  [-260.3, 59.7, '200370220122222404-37h--20--2'], // 2047 N Sheffield: pyramid roof on the bay, ornate gabled porch, large stone arch
  [-306.4, 53.8, '20032002030-0--004-370--00--3'], // 2048 N Sheffield: modern, small panes, shallow stepped-out middle
  [-261.3, 48.2, '200387200122120504-37g--10--4'], // 2049 N Sheffield: wooden stair rails, brown stone bands
  [-306, 44.6, '200380000122022404-37g--00--3'], // 2050 N Sheffield: white columned porch and white wooden stairs
  [-259.2, 38.7, '5004-010012228-002-374--00--3', { roof: 0xdcdad3 }], // 2053 N Sheffield: dark grey ornate metal bay with three arched top windows
  [-260.5, 30.4, '30d3701001201224-4-37g--00--4'], // 2055-2057 N Sheffield: stone porch with balustrade, black cornice
  [-260, 21.3, '5003-001021-0--002-370--00--2', { roof: 0xdcdad3 }], // 2059 N Sheffield: corner building, dark red metal bay on the side
  [-311.4, -12.5, '2002a5025502182404-374--00--3', { roof: 0xdcdad3 }], // 2102 N Sheffield: black metal bay, two tiny arched windows, long pale stairs
  [-308.7, -20.3, '200310125---020004-371--10--2'], // 2106 N Sheffield: banded brick ground floor, barred window, second door with grille
  [-304.6, -29.2, '30d2701001201865-4-370--00--4', { high: 8.801 }], // 2108 N Sheffield: heavy black cornice, striped metal awning
  [-307.5, -34.1, '200260--2---080004-37g--10---'], // 2110 N Sheffield: wide arched window on the ground floor
  [-263.3, -36.2, '30d39010021-1204-4-370--10--4'], // 2111 N Sheffield: long black iron stairs, banded stone top
  [-309.8, -42.8, '30d270--0---0--4-4-370--00---'], // 2112 N Sheffield: one very wide window below, ivy on the neighboring wall
  [-261.5, -44.8, '200360002122180c04-370--10--4'], // 2113 N Sheffield: round stone hoods over upper windows, rough stone basement
  [-249.5, -57.8, '40036002021-220404-37h--10--2', { roof: 0xdcdad3, kind: 'courtyard' }], // 2117-2121 N Sheffield: large arched ground window, round arches on top floor
  [-262.8, -73, '30d36005030-2224-4-37h--00--2', { roof: 0xdcdad3 }], // 2123 N Sheffield: stone entry with balustrade, arched top window
  [-308.9, -82.3, '30d35010021-1815-4-370--00--4', { high: 11.801 }], // 2126 N Sheffield: smooth grey stone, stepped bands at the top
  [-262.5, -82, '200380122122220404-37h--10--2', { roof: 0xdcdad3 }], // 2127 N Sheffield: two arched windows one over the other, carved stone panels
  [-260.5, -89.7, '30d37015030-2204-4-37h--10--2', { roof: 0xdcdad3 }], // 2129 N Sheffield: rough stone, large arched ground window
  [-315.9, -96.3, '209-20080122085004-370--00--1'], // 2130 N Sheffield: deep brick balconies, stone posts, top floor set back
  [-263.2, -97.3, '30d3600101202220-4-37h--00--2'], // 2131 N Sheffield: stone entry with balustrade, black cornice, red maple
  [-309.1, -104.4, '20235000021-126504-370--00--4', { roof: 0xdcdad3 }], // 2132 N Sheffield: striped awning over the door, stone stairs
  [-261, -104.9, '200330100122120104-37g--10--4', { roof: 0xdcdad3 }], // 2133 N Sheffield: brown-red bracketed cornice, stone bands
  [-310.1, -111, '200270104122180404-370--10--4', { high: 8.801 }], // 2136 N Sheffield: white stone caps over tall windows
  [-264.3, -112.8, '200360022120220004-370--10--2'], // 2137 N Sheffield: two arched windows one over the other, tall black cornice
  [-313.3, -118.7, '30e21505500-0860-4-371--00--2'], // 2138 N Sheffield: rubble stone front, slanting dark canopy, garden wall of stone
  [-264.9, -127.8, '200350022122220404-37h--10--2'], // 2141 N Sheffield: arched middle window, iron fence, trees before the front
  [-313.9, -136.9, '20039000321-020605-37g--10--3', { high: 14.3, roof: 0xa39885 }], // 2142-2144 N Sheffield: arched doorway, raised brick quoins, white cornice
  [-308.4, -58.2, '30d38000021-1804-4-370--10--4', { roof: 0xdcdad3 }], // 2118 N Sheffield Ave: rough stone, round arches over door and ground floor window, tall bay like a tower
  [-240, 560.7, '20536005021-025004-370--00--1', { roof: 0x9c9a95 }], // 1841 N Sheffield Ave 1841-3: deep brick balconies, top floor set back behind a terrace
  [-308.1, 83.6, '20037012050-081d04-371--00--2', { roof: 0x9c9a95 }], // 2036 N Sheffield Ave 2: small panes, round-headed side windows, stone ground band, iron fence
  [-161.3, -217.9, '20122310000-0--004-2x2--00--2'], // 920 W Webster: plain low front set back behind an iron fence
  [-21.1, 703, '2003a0104122020404-372--00--3'], // 849 W Willow: narrow and tall, pale stone caps, iron rails on stairs
  [-33, 666.5, '20321002021-0--104-370--00--3'], // 850-854 W Willow: wide garage opening, pale stone band with blocks, iron fence
  [-92.9, 709, '201310020212240804-364--10--1'], // 903 W Willow: tall pale stone bays with iron balconies, garages in a pale stone base
  [-100.9, 709.7, '201310020212240804-364--10--1'], // 905 W Willow: tall pale stone bays with iron balconies, garages in a pale stone base
  [-123, 667.7, '20q33412500-020004-360--10--1'], // 914 W Willow: narrow modern box, dark brick garden wall with white gate
  [-131.2, 671, '20032700030-02-104-37g--00--3'], // 916 W Willow: rough stone bands at the windows, hedge behind iron fence
  [-183.4, 668.4, '20031010070-050004-370--00--6', { roof: 0xdcdad3 }], // 932-938 W Willow: large round arched windows on top floor at both ends, smooth ground floor
  [-223.6, 674.7, '2002c4106---02-4-4-362--00--2', { upper: 0xd8cb98 }], // 948 W Willow: red brick ground floor under pale boards, long stairs on the left
  [-319.8, 794, '502--705500-05-002-370--00--5'], // 1017 W Willow Ave: long low building behind a parking lot, brick piers, dark awnings
]);
