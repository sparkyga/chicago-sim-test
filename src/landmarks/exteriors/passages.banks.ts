/** Written by pipeline/build_passages.py: for each tunnel, stretch and point the height of the ground behind the left and the right wall, null where there is none. */
export const BANKS: Record<string, (readonly [number | null, number | null])[][]> = {
  "north": [[[null, null], [null, null], [4.01, 4.07], [3.94, 4.02], [3.79, null], [3.71, 3.4], [3.81, 3.81]], [[3.94, 3.93], [4.38, 4.32]], [[4.29, 3.76], [null, null]], [[4.3, null], [4.22, null], [3.68, null], [null, null]], [[null, 3.93], [null, 3.73], [null, 3.22], [null, null]], [[3.98, 3.98], [null, 4.03]], [[null, 4.01], [null, 3.62]]],
};
