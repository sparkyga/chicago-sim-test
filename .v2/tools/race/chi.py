"""Reads the game's map files into arrays. x east, z south, metres. Used by water.py."""
import gzip, json, struct
from pathlib import Path
import numpy as np
R = Path(__file__).resolve().parents[3] / 'public/data'
T = {'u1': np.uint8, 'i1': np.int8, 'u2': np.uint16, 'i2': np.int16, 'u4': np.uint32, 'i4': np.int32, 'f4': np.float32}


def pack(p):
    b = Path(p).read_bytes()
    if b[:2] == b'\x1f\x8b':
        b = gzip.decompress(b)
    assert b[:4] == b'CHI1'
    n = struct.unpack('<I', b[4:8])[0]
    h, base = json.loads(b[8:8 + n]), 8 + n
    return {k: np.frombuffer(b, T[t], l, base + o) for k, (t, o, l) in h['a'].items()}, h['m']


M = json.loads((R / 'manifest.json').read_text())
COL = {0: (235, 235, 235), 1: (250, 250, 250), 2: (246, 223, 164), 3: (240, 240, 236), 4: (240, 240, 236), 5: (225, 225, 225), 6: (235, 230, 215), 7: (235, 225, 200), 8: (233, 211, 164), 9: (233, 211, 164), 10: (200, 200, 190),
       16: (245, 230, 184), 17: (150, 145, 135), 18: (120, 100, 80), 35: (218, 207, 189), 33: (190, 170, 150), 37: (200, 170, 130), 27: (120, 185, 220), 28: (110, 170, 190), 29: (120, 190, 190), 26: (90, 200, 230)}


def classes():
    a, _ = pack(R / 'overview.bin')
    return a['cls'].reshape(M['overview']['h'], M['overview']['w'])


def color(k):
    lut = np.full((256, 3), 215, np.uint8)
    lut[[11, 12, 13, 15, 19]] = (205, 225, 180)
    lut[14] = (180, 208, 160)
    for i, c in COL.items():
        lut[i] = c
    return lut[k]
