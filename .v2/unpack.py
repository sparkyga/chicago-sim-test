"""Map look-up data for pipeline/look.py: buildings, map objects and ground heights."""
import lzma, sys
from pathlib import Path
import numpy as np
a, b = map(Path, sys.argv[1:3])
for n in ("osm.pkl", "buildings2.pkl"): (b / n).write_bytes(lzma.decompress((a / f"{n}.xz").read_bytes()))
q = np.frombuffer(lzma.decompress((a / "dem.xz").read_bytes()), np.int16).reshape(6780, 6920)
np.save(b / "dem.npy", (np.cumsum(q, axis=1, dtype=np.int32) / 50).astype(np.float32)); np.save(b / "dem_meta.npy", np.array([-3520.0, 4160.0, 1.0]))
