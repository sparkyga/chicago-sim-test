"""Look at an instrument, since nobody can hear it here: its overtones, how fast it speaks and dies, how even it is.

    python music/audition.py                       the list of instruments
    python music/audition.py felt 36 60 84         numbers for these notes, and a picture in music/out/felt.png
    python music/audition.py felt --how hard=0.3   how hard, seconds, or any option of the instrument
"""
import argparse
from pathlib import Path

import numpy as np

from studio import SR, VOICES, dice, hz, master, name
from studio.picture import COLORS, DIM, INK, Sheet, spectrogram

OUT = Path(__file__).resolve().parent / "out"


def numbers(x, m):
    """Attack, brightness, decay and the first overtones of one note."""
    y = np.atleast_2d(x).mean(0)
    w = np.hanning(max(441, int(3 * SR / hz(m))))  # three turns of a low note, or its own swing looks like a fall
    e = np.sqrt(np.convolve(y ** 2, w / w.sum(), "same"))
    top = int(e.argmax())
    rise = (np.argmax(e > 0.9 * e.max()) - np.argmax(e > 0.1 * e.max())) / SR * 1000
    fall = [next((i / SR for i in range(0, len(e) - top, 441) if e[top + i] < e.max() * 10 ** (-d / 20)), float("nan")) for d in (10, 20, 40)]
    seg = y[top:top + int(0.3 * SR)]
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), 1 << 17))
    f = np.arange(len(S)) * SR / (1 << 17)
    c = (S ** 2 * f).sum() / (S ** 2).sum()
    f0 = float(hz(m))
    tones, at = [], []
    for k in range(1, 13):
        w = (f > f0 * (k - 0.35)) & (f < f0 * (k + 0.35))
        if w.any():
            tones.append(20 * np.log10(S[w].max() + 1e-9)), at.append(f[w][S[w].argmax()])
    cents = 1200 * np.log2(at[0] / f0)
    return rise, fall, c, cents, np.array(tones) - max(tones), at


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("voice", nargs="?")
    p.add_argument("notes", nargs="*", type=int)
    p.add_argument("--how", nargs="*", default=[])
    p.add_argument("--wav", action="store_true", help="write a sound file too")
    o = p.parse_args()
    if not o.voice:
        for k, e in VOICES.items():
            print(f"{k:10s} {e['kind']:5s} {name(e['lo']) + ' to ' + name(e['hi']) if e['hi'] else '':12s} {e['about']}")
        return
    e, how = VOICES[o.voice], {}
    for h in o.how:
        k, v = h.split("=")
        how[k] = float(v) if v.replace(".", "", 1).replace("-", "", 1).isdigit() else v
    hard, long = how.pop("hard_", how.pop("v", 0.55)), how.pop("s", 2.5)
    ms = o.notes or ([e["ref"]] if e["kind"] in ("hit", "field") else [m for m in range(e["lo"], e["hi"] + 1, 12)])
    W, H = 420, 560
    s = Sheet(20 + len(ms) * (W + 20), H + 230)
    got = []
    for i, m in enumerate(ms):
        r = dice("audition", o.voice, m)
        x = {"note": lambda: e["f"](m, hard, long, r, **how), "line": lambda: e["f"]([(0, m, hard, 0.8), (0.8, m + 4, hard * 1.1, 0.5), (1.3, m + 2, hard, long)], r, **how), "hit": lambda: e["f"](hard, r, **how), "field": lambda: e["f"](20.0, r, **how)}[e["kind"]]()
        x = np.atleast_2d(x)
        got.append(x if len(x) == 2 else x[[0, 0]])
        x = x / (np.abs(x).max() + 1e-9)
        X, sec = 20 + i * (W + 20), x.shape[1] / SR
        s.text(X, 6, f"{o.voice} {name(m) if e['kind'] in ('note', 'line') else ''}  {sec:.1f} s  {master.loudness(got[-1]):.1f} LUFS")
        s.paste(spectrogram(x * 0.7, W, H), X, 28)
        env = np.array([np.abs(q).max() + 1e-6 for q in np.array_split(x, W, axis=1)])
        s.graph(X, H + 40, W, 70, [(20 * np.log10(env), COLORS[1])], -72, 0, (-60, -40, -20), fill=True)
        if e["kind"] in ("note", "line"):
            rise, fall, c, cents, tones, at = numbers(got[-1], m)
            print(f"{name(m):4s} rise {rise:5.1f} ms   -10/-20/-40 dB after {fall[0]:.2f} {fall[1]:.2f} {fall[2]:.2f} s   centre {c:6.0f} Hz   {cents:+5.1f} cents   overtones " + " ".join(f"{t:4.0f}" for t in tones))
            s.graph(X, H + 125, W, 80, [(np.r_[tones, [-70] * (12 - len(tones))], COLORS[0])], -70, 0, (-60, -40, -20), fill=True)
    s.text(20, H + 210, "above: loudness over pitch and time, C1 to C10; middle: how it swells and dies, dB; below: overtones 1 to 12, dB", DIM, 12)
    s.save(OUT / f"{o.voice}.png")
    print(OUT / f"{o.voice}.png")
    if o.wav:
        gapped = np.concatenate([np.concatenate((x, np.zeros((2, SR // 3))), 1) for x in got], 1)
        master.wav(OUT / f"{o.voice}.wav", gapped / np.abs(gapped).max() * 0.7)


if __name__ == "__main__":
    main()
