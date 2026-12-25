/** Ground surface classes. Ids are written by pipeline/classes.py. */
export const C = {
  NONE: 0, STREET: 1, HIGHWAY: 2, ALLEY: 3, SERVICE: 4, PARKING: 5, SIDEWALK: 6, PLAZA: 7, PATH: 8, TRAIL: 9,
  STEPS: 10, LAWN: 11, GRASS: 12, MEADOW: 13, WOODS: 14, FLOWERS: 15, SAND: 16, ROCK: 17, PIER: 18, PITCH: 19,
  COURT: 20, TRACK: 21, PLAYGROUND: 22, BALLAST: 23, DIRT: 24, PAVED: 25, POOL: 26, LAKE: 27, RIVER: 28, POND: 29,
  PAINT_WHITE: 30, PAINT_YELLOW: 31, PAINT_GREEN: 32, DECK: 33, INFIELD: 34, BUILDING: 35, CITY: 36, BOARDWALK: 37,
  LOT_PAINT: 38, COURT_PAINT: 39, CURB: 40, WALL: 41, TIES: 42, PLATFORM: 43,
  /** Only for the floor of frozen water (landmarks/ice.ts), never on the map itself. */ ICE: 44,
  /** Ribbed plates where the curb is lowered. */ TACTILE: 45,
  /** Only for looks, given to paved ground by landmarks (`repave` with `looks`). They never come from the map. */
  REDBRICK: 46, YELLOWBRICK: 47,
  /** Brick pavers. Not in the map data: landmarks turn paving around them into it. */ BRICKS: 48,
  /** Artificial turf, green all winter. Only for looks, given by `lay`; for everything else it is a PITCH. The ground shader has its color (render/materials.ts), the palette ends before it. */ TURF: 49,
} as const;

/** Surface colours (sRGB hex), indexed by class id. */
export const PALETTE: number[] = (() => {
  const p = new Array<number>(49).fill(0xa9b48c);
  const set = (id: number, hex: number) => { p[id] = hex; };
  set(C.STREET, 0x62646d); set(C.HIGHWAY, 0x6c6d75); set(C.ALLEY, 0x918d87); set(C.SERVICE, 0x84827f);
  set(C.PARKING, 0x70717a); set(C.SIDEWALK, 0xd3ccbf); set(C.PLAZA, 0xd9ccb3); set(C.PATH, 0xe0cfa6);
  set(C.TRAIL, 0x9a938c); set(C.STEPS, 0xc4bdb0); set(C.LAWN, 0x91b76c); set(C.GRASS, 0x84b265);
  set(C.MEADOW, 0xb5b866); set(C.WOODS, 0x5f8f53); set(C.FLOWERS, 0xd98bab); set(C.SAND, 0xf0ddab);
  set(C.ROCK, 0xb3aea4); set(C.PIER, 0xc3beb3); set(C.PITCH, 0x7fae63); set(C.COURT, 0x4d86a8);
  set(C.TRACK, 0xb9583f); set(C.PLAYGROUND, 0x7b927a); set(C.BALLAST, 0x94877b); set(C.DIRT, 0xb7ad9a);
  set(C.PAVED, 0xb7b2a8); set(C.POOL, 0x5fd0e6); set(C.LAKE, 0x3f93bd); set(C.RIVER, 0x5a8f86);
  set(C.POND, 0x5b9c96); set(C.PAINT_WHITE, 0xf4f1ea); set(C.PAINT_YELLOW, 0xf3c64a);
  set(C.PAINT_GREEN, 0x5fae74); set(C.DECK, 0xc9c3b7); set(C.INFIELD, 0xd0a880); set(C.BUILDING, 0xb08a78);
  set(C.CITY, 0xbfb6a6); set(C.BOARDWALK, 0xb08a5f); set(C.LOT_PAINT, 0xe9e6de); set(C.COURT_PAINT, 0xf4f1ea);
  set(C.CURB, 0xddd8cd); set(C.WALL, 0xaaa59b); set(C.TIES, 0x5d5148); set(C.PLATFORM, 0xc6beb0); set(C.ICE, 0xb9ccd6); set(C.TACTILE, 0xa85c45);
  set(C.REDBRICK, 0x8e5546); set(C.YELLOWBRICK, 0xcdb28a);
  set(C.BRICKS, 0xb08672);
  return p;
})();

export const CURB_H = 0.12;
/** On the ground, wall is the steep end of a road under a bridge: no higher than the road, or it would stick out of it. */
const LOW = new Set<number>([C.STREET, C.HIGHWAY, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.WALL]);
/** Height of each class above the terrain grid. */
export const RAISE = new Float32Array(256);
for (let i = 0; i < 256; i++) RAISE[i] = LOW.has(i) ? 0 : CURB_H;

export const isWater = (c: number) => c === C.LAKE || c === C.RIVER || c === C.POND;
