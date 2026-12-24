/** Building colours by style. Chosen by hand to suit Chicago's housing stock;
 *  the per-building pick is a stable hash, not survey data. */
export const STYLE = {
  GARAGE: 0, FRAME: 1, BRICK: 2, GREYSTONE: 3, COURTYARD: 4, STORE: 5, MODERN: 6, INDUSTRIAL: 7, BIGBOX: 8,
  CIVIC: 9, TOWER_OLD: 10, TOWER_CONCRETE: 11, TOWER_GLASS: 12, CHURCH: 13, DECK: 14, CANOPY: 15,
} as const;

const hex = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const W: number[][][] = [
  /* garage */ [0xd9d2c5, 0xc9b8a2, 0xb98a70, 0xa8a39a, 0xe6e1d6, 0x9f6f5a].map(hex),
  /* frame */ [0xefe9dc, 0xd7dfe0, 0xb9c9c4, 0xe8d7a8, 0xc7b8a6, 0xa9b9a0, 0xf4f0e8, 0x9fb1bd, 0xd8b9a4].map(hex),
  /* brick */ [0xa85a43, 0x93493a, 0xb56b4e, 0x7f4a3b, 0xc08458, 0x9c6249, 0x864034, 0xcaa06f, 0xa46c55].map(hex),
  /* greystone */ [0xc3bfb3, 0xb6b2a7, 0xcfc9bb, 0xaaa79f].map(hex),
  /* courtyard */ [0xb07050, 0xc79f70, 0x9a5442, 0xd2b48a, 0x8c5243].map(hex),
  /* store */ [0xa65f47, 0xb98d63, 0x8f4b3d, 0xc9b18b, 0x9b7763, 0xb7a999].map(hex),
  /* modern */ [0xb8755a, 0x8d5b4c, 0xcdbfa9, 0x77706b, 0xa98f7a, 0xe2dccf, 0x9a6750].map(hex),
  /* industrial */ [0xa8705a, 0xb9a78f, 0x9b948a, 0xc4bcae, 0x8b6252].map(hex),
  /* bigbox */ [0xd6cbb8, 0xc2b7a6, 0xb58f74, 0xdcd6ca].map(hex),
  /* civic */ [0xb98762, 0xc9b697, 0xa66a50, 0xd3c8b3].map(hex),
  /* tower_old */ [0xb0785a, 0xc8a67c, 0x9a5f4b, 0xd4c09c].map(hex),
  /* tower_concrete */ [0xd8cfbf, 0xc7bfb2, 0xb9a995, 0xe0d9cc, 0xb48a70].map(hex),
  /* tower_glass */ [0x9db8c4, 0xaebfc6, 0x8aa6b3, 0xc2ccce].map(hex),
  /* church */ [0xc2b59c, 0xb2795c, 0xd0c4ac, 0xa8674f].map(hex),
  /* parking */ [0xcbc5ba, 0xbdb7ac].map(hex),
  /* canopy */ [0xdedad1, 0xc9c5bc].map(hex),
];

export function buildingColor(style: number, seed: number): number[] {
  const p = W[style] ?? W[2];
  const c = p[(seed * 7919) % p.length];
  const j = 0.94 + (((seed * 31) & 127) / 127) * 0.12;
  return [Math.min(255, c[0] * j), Math.min(255, c[1] * j), Math.min(255, c[2] * j)];
}

const S = [0xb08c72, 0xa88a74, 0xbb9a7c, 0x9c7f6d, 0xc0a184].map(hex);
/** Side and rear walls of masonry buildings are common brick, not face brick. */
export function sideColor(style: number, seed: number, front: number[]): number[] {
  if (style === STYLE.BRICK || style === STYLE.GREYSTONE || style === STYLE.STORE || style === STYLE.COURTYARD) {
    const c = S[(seed * 131) % S.length], k = style === STYLE.GREYSTONE ? 0.1 : 0.35;
    return c.map((v, i) => v * (1 - k) + front[i] * k);
  }
  return front;
}

const FLAT = [0xa9a59d, 0x918d87, 0x757370, 0xbab7af, 0x877f76].map(hex);
const PITCH = [0x6d625b, 0x7a6a5e, 0x5b5a5e, 0x82756a, 0x6a5048, 0x55605e].map(hex);
export function roofColor(style: number, seed: number, pitched = false): number[] {
  const p = pitched ? PITCH : FLAT;
  void style;
  return p[(seed * 53) % p.length];
}

/** Paints of cars, the common ones several times. Yellow is for taxis. */
export const PAINT = [0xe9e8e4, 0x23262b, 0x8d9297, 0xe9e8e4, 0x23262b, 0x5a6068, 0xc4c8cb, 0x23436b, 0xe9e8e4, 0x23262b, 0x5a6068, 0xc4c8cb, 0x8d9297, 0x7d1f22, 0x2f5f86, 0x23262b, 0x3a4d42, 0xb9ad96, 0xa33d2a];

/** Sizes of car bodies: length, half width, height. In this order: sedan, SUV, hatchback, pickup, minivan, delivery van. */
export const CARS: [number, number, number][] = [[4.75, 0.92, 1.45], [4.65, 0.94, 1.72], [4.15, 0.89, 1.53], [5.7, 0.99, 1.88], [5.1, 0.98, 1.78], [5.9, 1.02, 2.55]];
/** Which body a number between 0 and 255 stands for. The same rule as in pipeline/build_curbs.py. */
export const carOf = (v: number) => { const q = (v * 7) % 100; return q < 36 ? 0 : q < 72 ? 1 : q < 83 ? 2 : q < 91 ? 3 : q < 97 ? 4 : 5; };
