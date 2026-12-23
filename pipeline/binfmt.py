"""Chunk container: gzip( 'CHI1' | u32 header length | JSON header | arrays ).

The header maps a name to [dtype, byte offset, element count]. Arrays start at
multiples of 4 bytes, so the browser can view them without copying.
"""
import gzip
import json
import struct

import numpy as np

DT = {"uint8": "u1", "int8": "i1", "uint16": "u2", "int16": "i2", "uint32": "u4", "int32": "i4", "float32": "f4"}


def pack(arrays, meta=None):
    head, body, off = {}, [], 0
    for k, a in arrays.items():
        a = np.ascontiguousarray(a)
        b = a.tobytes()
        head[k] = [DT[a.dtype.name], off, int(a.size)]
        pad = -len(b) % 4
        body.append(b + b"\0" * pad)
        off += len(b) + pad
    j = json.dumps({"a": head, "m": meta or {}}, separators=(",", ":")).encode()
    j += b" " * (-len(j) % 4)
    return gzip.compress(b"CHI1" + struct.pack("<I", len(j)) + j + b"".join(body), 9, mtime=0)
