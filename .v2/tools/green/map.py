"""A map picture made from public/data alone: ground classes, houses, trees, a 100 m grid. For choosing viewpoints.
  .venv/bin/python -I .v2/tools/green/map.py out.png x0 z0 x1 z1 [pixels per metre]     x metres east, z metres south
`read(path)` gives the arrays of any chunk file (near: cls, tx, ty, th, tr, vxy ...; see pipeline/write_chunks.py)."""
import gzip, json, re, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
R = Path(__file__).resolve().parents[3]; D = R / "public" / "data"
T = dict(u1="u1", i1="i1", u2="<u2", i2="<i2", u4="<u4", i4="<i4", f4="<f4")
def read(p):
    b = Path(p).read_bytes(); b = gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b; n = struct.unpack_from("<I", b, 4)[0]; h = json.loads(b[8:8 + n])
    return {k: np.frombuffer(b, T[t], c, 8 + n + o) for k, (t, o, c) in h["a"].items()}, h["m"]
if __name__ == "__main__":
    out, (x0, z0, x1, z1), s = sys.argv[1], map(float, sys.argv[2:6]), float(sys.argv[6]) if len(sys.argv) > 6 else 1.0
    man = json.loads((D / "manifest.json").read_text()); C = man["chunk"]; src = (R / "src/world/classes.ts").read_text()
    ids = {n: int(v) for n, v in re.findall(r"(\w+): (\d+)", src[:1300])}; pal = np.full((256, 3), 255, np.uint8)
    for n, h in re.findall(r"set\(C\.(\w+), 0x([0-9a-f]{6})\)", src): pal[ids[n]] = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    im = Image.new("RGB", (int((x1 - x0) * s), int((z1 - z0) * s)), "white"); d = ImageDraw.Draw(im); X = lambda v: (v - x0) * s; Z = lambda v: (v - z0) * s; packs = []
    for i, j, *_ in man["chunks"]:
        a, b = man["x0"] + i * C, man["z0"] + j * C
        if a > x1 or a + C < x0 or b > z1 or b + C < z0: continue
        A, _m = read(D / "c" / f"{i}_{j}.bin"); packs.append((a, b, A))
        if "cls" in A: im.paste(Image.fromarray(pal[A["cls"].reshape(512, 512)]).resize((int(C * s) + 1,) * 2, Image.NEAREST), (int(X(a)), int(Z(b))))
    for a, b, A in packs:
        for k in range(len(A.get("bstyle", []))):
            r = A["pr0"][A["bp0"][k]]; q = A["vxy"][A["rv0"][r] * 2: A["rv0"][r + 1] * 2].reshape(-1, 2) / 100 + C / 2
            d.polygon([(X(a + u), Z(b + v)) for u, v in q], fill=(150, 90, 70))
        for x, z, r in zip(A.get("tx", []) * (C / 65535), A.get("ty", []) * (C / 65535), A.get("tr", []) * 0.05): d.ellipse((X(a + x - r), Z(b + z - r), X(a + x + r), Z(b + z + r)), outline=(20, 80, 20))
    for v in range(int(np.ceil(x0 / 100) * 100), int(x1), 100): d.line((X(v), 0, X(v), im.height), fill=0); d.text((X(v) + 2, 2), str(v), fill=(200, 0, 0))
    for v in range(int(np.ceil(z0 / 100) * 100), int(z1), 100): d.line((0, Z(v), im.width, Z(v)), fill=0); d.text((2, Z(v) + 2), str(v), fill=(200, 0, 0))
    im.save(out); print(out, im.size, len(packs), "chunks")
