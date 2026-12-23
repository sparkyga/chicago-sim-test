/** Small round clearing about a point, as corners for World.clearing. */
export const ring = (x: number, z: number, r: number, n = 8): [number, number][] => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, z + Math.sin((i / n) * 6.2832) * r]);
