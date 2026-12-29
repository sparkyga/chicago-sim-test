import type { Passage } from './passages.data';

/** The ramp of two lanes from Oak Street that dives under the Drive and comes up beside the beach. Outline and walls: the survey of OpenStreetMap and the county's picture from the air of 2025, which agree;
 *  heights of the road at both mouths and of the ground above from the survey. How it looks inside is not known from a photo: concrete, as such ramps are built. Used by pipeline/build_passages.py too. */
export type XZ = [number, number];
/** Cross-sections from the mouth in the south to the one in the north: foot of the wall on the left and on the right, the line between the lanes, height of the road, underside of the ceiling. */
export const TUBE: { l: XZ; r: XZ; c: XZ; y: number; roof: number }[] = [
  { l: [2174.2, 2006.6], r: [2185.8, 2008.85], c: [2180.2, 2007.75], y: -0.32, roof: 4.08 },
  { l: [2176.7, 1996.5], r: [2187.85, 1998.4], c: [2182.55, 1997.6], y: -0.42, roof: 3.9 },
  { l: [2178.9, 1986.4], r: [2189.9, 1987.9], c: [2184.44, 1987.27], y: -0.53, roof: 3.72 },
  { l: [2180.5, 1970.6], r: [2191.5, 1971.1], c: [2186.09, 1970.87], y: -0.69, roof: 3.54 },
  { l: [2181.0, 1952.4], r: [2191.95, 1952.4], c: [2186.25, 1952.5], y: -0.86, roof: 3.36 },
  { l: [2181.25, 1934.53], r: [2192.3, 1934], c: [2186.45, 1934.29], y: -1.03, roof: 3.18 },
];
/** The cut before each mouth, from the portal outward: left and right as above, height of the road. The first piece has a floor of its own. */
export const MOUTHS: { l: XZ; r: XZ; c: XZ; y: number }[][] = [
  [{ l: [2174.2, 2006.6], r: [2185.8, 2008.85], c: [2180.2, 2007.75], y: -0.32 }, { l: [2173.55, 2009.6], r: [2185.75, 2011.7], c: [2179.6, 2011], y: -0.31 }, { l: [2172.5, 2014.1], r: [2185.1, 2015.4], c: [2179.2, 2015], y: -0.24 }],
  [{ l: [2181.25, 1934.53], r: [2192.3, 1934], c: [2186.45, 1934.29], y: -1.03 }, { l: [2180.95, 1931.2], r: [2192.1, 1930.8], c: [2186.22, 1931], y: -1.02 }, { l: [2179.6, 1922], r: [2191.6, 1922], c: [2185.4, 1922], y: -0.86 }],
];
/** The rest of both ramps as the cut goes on between the walls that the map has: left, right, height of the road. In the south as far as the wall of the path. */
export const RAMPS: { l: XZ; r: XZ; y: number }[][] = [
  [[2172.65, 2013.4, 2185.2, 2014, -0.24], [2171.2, 2020, 2184, 2021, -0.02], [2168.9, 2031.2, 2181.7, 2032.2, 0.5], [2167.4, 2038.4, 2180.2, 2039.4, 0.8], [2166.1, 2044.6, 2178.9, 2045.6, 1.12], [2164.85, 2050.6, 2177.7, 2051.6, 1.42], [2163.6, 2056.6, 2176.6, 2057.6, 1.73], [2162.3, 2062.7, 2175.7, 2063.7, 2.06], [2161.05, 2068.7, 2174.9, 2069.7, 2.37], [2159.8, 2074.8, 2174.2, 2075.8, 2.66], [2158.5, 2080.9, 2173.5, 2081.9, 2.9], [2157.5, 2085.5, 2172.8, 2086.5, 3.1]],
  [[2179.6, 1922, 2191.6, 1922, -0.84], [2178.6, 1915.6, 2190.6, 1915.3, -0.64], [2177.4, 1908.9, 2189.5, 1908.7, -0.42], [2176, 1902.2, 2188, 1901.9, -0.16], [2174.6, 1895.6, 2186.5, 1895, 0.12], [2172.6, 1888.4, 2184.8, 1888.4, 0.4], [2170.6, 1881.2, 2183, 1881.8, 0.67], [2168.3, 1874.1, 2181.2, 1875.2, 1], [2165.8, 1867.1, 2179, 1868.8, 1.32], [2163.2, 1860.1, 2176.7, 1862.4, 1.66], [2160.5, 1853, 2174.2, 1855.9, 1.96]],
].map((R) => R.map(([a, b, c, d, y]) => ({ l: [a, b], r: [c, d], y })));
/** Walls the map does not have, foot by foot (x, z, height of the ground before it), the bank to the right for 1 and to the left for -1. Beside the south ramp one stands between it and the street next to it. */
export const WALLS: [side: 1 | -1, line: [number, number, number][]][] = [
  [1, [[2174.2, 2006.6, -0.32], [2173.55, 2009.6, -0.3], [2172.65, 2013.4, -0.25]]],
  [1, [[2168.9, 2031.2, 0.5], [2167.4, 2038.4, 0.8], [2166.1, 2044.6, 1.1], [2164.85, 2050.6, 1.4], [2163.6, 2056.6, 1.7], [2162.3, 2062.7, 2.05], [2161.05, 2068.7, 2.35], [2159.8, 2074.8, 2.65], [2158.5, 2080.9, 2.9], [2157.5, 2085.5, 3.1]]],
  [1, [[2179.3, 1920, -0.8], [2180.3, 1926.6, -0.95], [2181.25, 1934.53, -1.03]]],
  [-1, [[2191.95, 1927, -0.95], [2192.1, 1930.8, -1.0], [2192.3, 1934, -1.03]]],
];
/** Where the ground was graded down behind the walls: outline of the two cuts, so that the script finds the points of the height grid around them. `not`: no point nearest to these sides, where the road goes on or the path has its own ramp. */
export const CUTS: { ring: XZ[]; not: [XZ, XZ][] }[] = [
  { ring: [[2174.2, 2006.6], [2172.65, 2013.4], [2168.9, 2031.2], [2157.5, 2085.5], [2168.5, 2088], [2172, 2079], [2184.6, 2018], [2185.8, 2008.85]], not: [[[2168.5, 2088], [2172, 2079]], [[2172, 2079], [2184.6, 2018]], [[2184.6, 2018], [2185.8, 2008.85]], [[2157.5, 2085.5], [2168.5, 2088]]] },
  { ring: [[2181.25, 1934.53], [2179.65, 1922], [2177.2, 1903.88], [2173.39, 1887.65], [2166.67, 1867.53], [2155.09, 1837.59], [2165.66, 1833.35], [2178.63, 1867.51], [2183.96, 1885.24], [2189.96, 1913.81], [2192.3, 1934]], not: [[[2155.09, 1837.59], [2165.66, 1833.35]]] },
];
/** The same as one of the tunnels for walkers, for the suite that goes through them. The router knows nothing of it: nobody is sent through on foot. */
export const AS_PASSAGE: Passage = { id: 'oakroad', what: 'The ramp from Oak Street below the Drive', at: [2184.4, 1984], runs: [
  { half: 5, roof: [TUBE[0].roof, TUBE[TUBE.length - 1].roof], at: TUBE.map((t) => [...t.c, t.y]) },
  { half: 4.4, at: [[2170.9, 2056.6, 1.7], [2173.6, 2044.4, 1.1], [2176.2, 2032.3, 0.47], [2179, 2015, -0.24], [2180.2, 2007.75, -0.32]] },
  { half: 4.4, at: [[2186.45, 1934.29, -1.03], [2185.5, 1922, -0.86], [2183.4, 1910, -0.47], [2180.1, 1894.3, 0.15]] },
] };
