"""Holds a finished track against the clock of tempo.json, since nobody can hear it here: does something happen at every hit, is it quiet where it must be, how loud and how wide is every chapter?

    .venv/bin/python trailer/listen.py [out/music.wav]
"""
import json
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "music"))
from studio import SR, master  # noqa: E402

BANDS = ((30, 150), (150, 600), (600, 2500), (2500, 12000))


def rises(x, n=2048):
    """How much every band grows from one moment to the next, in dB, every 5 ms: (bands, moments)."""
    hop = SR / 200
    m = np.pad(x, ((0, 0), (n // 2, n)))
    k = int(x.shape[1] / hop)
    w, f, out = np.hanning(n), np.fft.rfftfreq(n, 1 / SR), []
    for i in range(0, k, 4000):
        at = (np.arange(i, min(k, i + 4000)) * hop).astype(int)
        S = sum(np.abs(np.fft.rfft(c[at[:, None] + np.arange(n)] * w)) ** 2 for c in m)
        out.append(np.array([S[:, (f >= a) & (f < b)].sum(1) for a, b in BANDS]))
    e = 10 * np.log10(np.concatenate(out, 1) + 1e-4)
    d = np.zeros_like(e)
    d[:, 8:] = e[:, 8:] - e[:, :-8]  # against 40 ms before
    return d, e


def main():
    f = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "out/music.wav"
    x, T = master.load(f), json.loads((HERE / "tempo.json").read_text())
    all_ = master.loudness(x)
    print(f"{f.name}: {x.shape[1] / SR:.2f} s, {all_:.1f} LUFS, peak {master.peak(x):.1f} dB, range {master.span(x):.1f} LU")
    print("\nchapter                     LUFS  loudest second  left and right alike   lows  mids  highs (share of the energy, dB)")
    for c in T["chapters"]:
        y = x[:, int(c["start"] * SR):int(c["end"] * SR)]
        o = master.octaves(master.balance(y))
        p = lambda a, b: 10 * np.log10(np.sum(10 ** (o[a:b] / 10)))
        print(f"{c['name']:<26}{master.loudness(y):6.1f} {master.blocks(y, 1.0, .25).max():10.1f} {np.corrcoef(y)[0, 1]:18.2f} {p(0, 3):14.1f} {p(3, 6):5.1f} {p(6, 10):6.1f}")
    d, e = rises(x)
    fine, bad = 0, []
    for h in T["hits"]:
        i = int(h["at"] * 200)
        if h["strength"]:
            w = d[:, max(0, i - 4):i + 16]  # from 20 ms before to 80 ms after
            usual = np.percentile(d[:, max(0, i - 200):i + 200], 75, axis=1)
            got = (w.max(1) - np.maximum(usual, 0)).max()
            need = (0, 4, 6, 6)[h["strength"]]
            fine += got >= need
            if got < need:
                bad.append(f"  {h['at']:6.1f}  strength {h['strength']}: rises only {got:.1f} dB more than usual   {h['what'][:60]}")
        else:
            l = master.blocks(x[:, int((h["at"] + .15) * SR):int((h["at"] + .5) * SR)], .1, .05).min()
            fine += l < all_ - 9
            if l >= all_ - 9:
                bad.append(f"  {h['at']:6.1f}  room: still {l:.0f} LUFS   {h['what'][:60]}")
    print(f"\n{fine} of {len(T['hits'])} hits can be found in the sound" + (":" if bad else "."))
    print("\n".join(bad))


if __name__ == "__main__":
    main()
