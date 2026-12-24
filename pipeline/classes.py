"""Ground surface classes. Ids are shared with src/world/classes.ts."""
NONE = 0
STREET, HIGHWAY, ALLEY, SERVICE, PARKING = 1, 2, 3, 4, 5
SIDEWALK, PLAZA, PATH, TRAIL, STEPS = 6, 7, 8, 9, 10
LAWN, GRASS, MEADOW, WOODS, FLOWERS = 11, 12, 13, 14, 15
SAND, ROCK, PIER = 16, 17, 18
PITCH, COURT, TRACK, PLAYGROUND = 19, 20, 21, 22
BALLAST, DIRT, PAVED, POOL = 23, 24, 25, 26
LAKE, RIVER, POND = 27, 28, 29
PAINT_WHITE, PAINT_YELLOW, PAINT_GREEN = 30, 31, 32
DECK, INFIELD, BUILDING, CITY = 33, 34, 35, 36  # CITY: land outside the map
BOARDWALK, LOT_PAINT, COURT_PAINT = 37, 38, 39

WATER = (LAKE, RIVER, POND)
LOW = (STREET, HIGHWAY, PAINT_WHITE, PAINT_YELLOW, PAINT_GREEN)  # 12 cm below the kerb
CURB = 0.12
WALL = 41  # bare concrete, as on the sides of a bridge
TIES, PLATFORM = 42, 43  # rail deck and station platform
TACTILE = 44  # ribbed plate in the sidewalk at a crosswalk
