"""Shared constants and helpers for the data pipeline.

World frame used by the app:
  x = metres east, z = metres south (three.js: -z is north), y = metres up.
The pipeline works in (E, N) metres in a local Transverse Mercator centred on
the map, so street directions stay true to within a few millimetres per km.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pyproj

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
WORK = ROOT / "data" / "work"
OUT = ROOT / "public" / "data"
WORK.mkdir(parents=True, exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)

USER_AGENT = "chicago-walk-sim/0.1 (local data build)"

# Centre of the local projection.
LAT0, LON0 = 41.9200, -87.6500
PROJ_LOCAL = (
    f"+proj=tmerc +lat_0={LAT0} +lon_0={LON0} +k=1 +x_0=0 +y_0=0 "
    "+ellps=GRS80 +units=m +no_defs"
)
WGS84 = "EPSG:4326"

# Download window (lon/lat): the requested area plus a margin.
FETCH_W, FETCH_E = -87.6960, -87.5950
FETCH_S, FETCH_N = 41.8940, 41.9605

_to_local = pyproj.Transformer.from_crs(WGS84, PROJ_LOCAL, always_xy=True)
_to_wgs = pyproj.Transformer.from_crs(PROJ_LOCAL, WGS84, always_xy=True)


def ll_to_local(lon, lat):
    return _to_local.transform(lon, lat)


def local_to_ll(x, y):
    return _to_wgs.transform(x, y)


def log(*a):
    print(*a, file=sys.stderr, flush=True)


# ---------------------------------------------------------------- region ----
# Vertical datum: y = 0 is the hydro-flattened Lake Michigan surface in the
# USGS DEM (175.60 m NAVD88). Streets sit about 4-6 m above it.
LAKE_Z = 175.60

# Playable area, local (E, N) metres. The land sides follow the centrelines of
# Western, Irving Park and Augusta/Oak (fitted from OSM), pushed out 14 m so both
# sidewalks of the boundary streets can be walked. The east side is open water,
# 1.3 to 2 km off the shore: room for boat races and for aircraft to turn.
PLAY = [
    (-3207.0, 3795.0),  # Western & Irving Park
    (500.0, 3861.0),    # Irving Park & the lakefront
    (2700.0, 3903.0),   # offshore, Irving Park line
    (3300.0, 1900.0),   # offshore, south of Belmont
    (3800.0, -600.0),   # offshore, 1.3 km past the North Avenue pier
    (3850.0, -1400.0),  # offshore, north of Division
    (3560.0, -1840.0),  # the light at the harbor entrance
    (3400.0, -2142.0),  # offshore, Oak line
    (2200.0, -2150.0),  # Oak Street Beach underpass
    (1546.0, -2174.0),
    (430.0, -2226.0),
    (-250.0, -2242.0),
    (-3076.0, -2304.0),  # Western & Augusta (1000 N)
]
# The part with map data. On the lake it ends where nothing stands in the water any more: from there on
# the app makes up the water by itself (World.classAt), and no chunks are needed.
MAPPED = [*PLAY[:2], (1750.0, 3885.0), (2300.0, 2272.0), (3050.0, -2142.0), *PLAY[8:]]
CONTENT_MARGIN = 368.0  # the city goes on in full detail this far past the edge of MAPPED; build_beyond.py takes over there

# Buildings drawn by hand in the app, by OSM id. The ground under them is kept
# and paved, and the client leaves out its own walls for them.
CUSTOM = {
    "r17238872": "Wrigley Field",
    "w209908896": "Music Box Theatre",
    "r2826708": "Elks National Memorial",
    "w23986733": "Lincoln Park Conservatory",
    "w210686223": "Kovler Lion House",
    "w417380833": "North Avenue Beach House",
    "w210321765": "The Wieners Circle",
    "w186667195": "South Pond pavilion",
}

# What has a shape of its own in src/landmarks/skyline/, over the same outlines. Nothing else draws it.
HAND = {
    "w31064573": "875 North Michigan", "w380868216": "Willis Tower", "w64594680": "Trump Tower", "w64388609": "Aon Center",
    "w464802811": "St. Regis", "w64388666": "Two Prudential", "w64627674": "Water Tower Place", "r19385699": "Lake Point Tower",
    "w150408224": "Lake Point Tower", "w284822929": "Marina City", "w1177923716": "Marina City", "w230613007": "Chase Tower",
    "w210671717": "150 North Michigan", "w64398410": "Franklin Center", "w686996484": "Centennial Wheel",
    # Navy Pier, in pier.ts
    "w752899916": "Family Pavilion", "w752899914": "Crystal Gardens", "w741288462": "Pier Park", "w742046949": "parking", "w753474606": "Shakespeare Theater",
    "w752904676": "Festival Hall", "w741288423": "loading dock", "w752904679": "Lakeview Terrace", "w151989533": "Grand Ballroom",
}

CHUNK = 256.0
CX0, CY1 = -3584.0, 4352.0  # west edge, north edge of chunk (0, 0)
NCX, NCY = 28, 28           # columns (east), rows (south)

# Extent of the working rasters (heights, LiDAR): the grid plus a margin.
RX0, RX1, RY0, RY1 = -3712.0, 3584.0, -2816.0, 4416.0

OUTER_HALF, OUTER_RES = 14000.0, 40.0  # coarse lake / land map around the city

# The city around the map (build_beyond.py): simple houses and blocks, seen but never reached. Local metres (W, S, E, N).
BEYOND = (-10240.0, -11264.0, 6144.0, 11264.0)
BEYOND_NEAR = 2500.0  # this far past the detailed map every house stands by itself; farther out a row is one block
HORIZON = 16384.0  # the ground goes on this far to all sides
PLAN_BOX, PLAN_RES = (-6144.0, -6400.0, 4608.0, 6912.0), 4.0  # W, S, E, N and metres per cell of the fine ground plan around the map
NEAR_BOX = (-6272.0, -6272.0, 4352.0, 6912.0)  # bounds of that belt and of downtown


def play_polygon():
    import shapely

    return shapely.Polygon(PLAY)


def content_polygon():
    import shapely

    return shapely.Polygon(MAPPED).buffer(CONTENT_MARGIN, join_style="mitre")


def inner_polygon():
    """The map without most of its outer strip. Whatever is numbered or drawn by lot starts in here, so that it stays the same
    when the strip changes: doors, games and quests have been placed between these parked cars."""
    import shapely

    return shapely.Polygon(MAPPED).buffer(125, join_style="mitre")


def chunk_box(i, j):
    """(minx, miny, maxx, maxy) of chunk column i, row j in local metres."""
    x = CX0 + i * CHUNK
    y = CY1 - j * CHUNK
    return x, y - CHUNK, x + CHUNK, y


def is_canopy(b):
    """A roof on posts, as over the pumps of a gas station: there is ground under it."""
    return b["tags"].get("building") in ("roof", "carport") and b["h"] < 14


def footprint(b):
    """The part of a building that stands on the ground. LiDAR can show less than the city's outline."""
    import shapely

    return shapely.union_all([p for ps, lo, _ in b["parts"] if lo is None for p in ps])


class Grid:
    """North-up raster in local metres with nearest / bilinear sampling."""

    def __init__(self, a, x0, y1, res):
        self.a, self.x0, self.y1, self.res = a, x0, y1, res

    def bilinear(self, x, y):
        a = self.a
        h, w = a.shape
        c = np.clip((np.asarray(x) - self.x0) / self.res - 0.5, 0, w - 1.001)
        r = np.clip((self.y1 - np.asarray(y)) / self.res - 0.5, 0, h - 1.001)
        c0, r0 = c.astype(int), r.astype(int)
        fc, fr = c - c0, r - r0
        return (
            a[r0, c0] * (1 - fc) * (1 - fr) + a[r0, c0 + 1] * fc * (1 - fr)
            + a[r0 + 1, c0] * (1 - fc) * fr + a[r0 + 1, c0 + 1] * fc * fr
        )

    def nearest(self, x, y):
        h, w = self.a.shape
        c = np.clip(((np.asarray(x) - self.x0) / self.res).astype(int), 0, w - 1)
        r = np.clip(((self.y1 - np.asarray(y)) / self.res).astype(int), 0, h - 1)
        return self.a[r, c]
