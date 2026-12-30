#!/usr/bin/env python3
"""reroof: roofs.bin goes by the order of the houses in houses.bin. When tiles with buildings were made anew, this puts the colours measured before into the new order, without the county's picture.
.venv/bin/python .v2/bin/reroof.py OLD_houses.bin      a house is known by its tile and number; what is new takes what is left over in its tile, else no colour"""
import collections, sys
from pathlib import Path
sys.path.insert(0, 'pipeline')
import numpy as np
from binfmt import pack
from build_houses import unpack
from build_roofs import OUT
import json, struct, gzip
O, N, R = unpack(Path(sys.argv[1])), unpack(OUT / 'houses.bin'), OUT / 'roofs.bin'
raw = R.read_bytes(); raw = gzip.decompress(raw) if raw[:2] == b'\x1f\x8b' else raw
n = struct.unpack('<I', raw[4:8])[0]; head = json.loads(raw[8:8 + n]); old = unpack(R)('roof'); a, b, s, t = O('at'), N('at'), O('seed'), N('seed'); assert len(old) == len(s), (len(old), len(s))
out = np.zeros(len(t), old.dtype); moved = fresh = 0
for c in range(len(b) - 1):
    have = collections.defaultdict(list)
    for i in range(a[c], a[c + 1]): have[int(s[i])].append(i)
    miss = []
    for k in range(b[c], b[c + 1]):
        if have[int(t[k])]: i = have[int(t[k])].pop(0); out[k] = old[i]; moved += i - a[c] != k - b[c]
        else: miss.append(k)
    left = [i for v in have.values() for i in v]
    for k in miss: fresh += 1; out[k] = old[left.pop(0)] if left else 0; print('new in tile', c, 'number', k)
R.write_bytes(pack({'roof': out}, {'colours': head['m']['colours']})); print(len(out), 'houses,', moved, 'in another place of their tile,', fresh, 'new')
