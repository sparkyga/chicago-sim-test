"""Puts the music and the sound of the shots together into the track of the film.

    .venv/bin/python trailer/mix.py [--music out/music.wav] [--cut cut.json] [--sounds out/sound] [--out out/track.wav] [--loud -14]

The cut is a list of { "shot": id, "seconds": n }, one after another (or each with a "start"). The sound of a shot is out/sound/<shot>.wav (sound.cjs), and
the backgrounds that run across the cuts are listed in out/sound/over.json. Four more words are possible in the cut: "gain": 1.5 makes
the game louder in this shot, "from": 0.5 leaves out the beginning of the shot, "dip": 3 lowers the music by 3 dB for all of
it, and "tail": 0.8 lets its sound ring on over the next shot for so many seconds (one at most).

The music stays in front. Quiet shots are brought up and loud ones held, half of the way. When something happens in the game
(a bat, a splash, a bleat) the music steps back by itself, by 4.5 dB at most. Then everything goes to -14 LUFS, with true
peaks below -2 dB, so that they stay below -1 when the film is packed.
"""
import argparse
import json
import re
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d
from scipy.signal import lfilter

from music import SR, band, db, limit, soft, write

HERE = Path(__file__).resolve().parent
IN, OUT = 0.03, 0.06  # seconds in which a shot fades in after its cut, and out after the next one
FRONT = {"101": (0.3, 0), "102": (0.55, 0), "103": (0.6, 0), "104": (0.6, 0), **{str(k): (1.5, 2) for k in range(201, 205)}, "205": (1.1, 0), "206": (1.5, 2), **{str(k): (1.1, 0) for k in range(207, 210)}, "302": (1.3, 0), "505": (1.7, 5)}  # by the number of a shot: how much louder the game, and how many dB the music gives way. At dawn all is quiet, on the beach the feet lead
LONG = {"505": 0.5}  # the roar goes on for so many seconds over the next picture
QUIET = [(138.6, 140.5), (173.5, 176.0)]  # nobody may be heard in the dark cinema, and on the phone only the phone, softly
STEP = 480  # loudness is followed in steps of 10 ms
DIP = {"408-platform": 3, "409-inside": 1.5, "305-hood": 1.5}  # trains have something to say for as long as one sees them, in dB. "dip" in the cut comes first


def read(path):
    rate, x = wavfile.read(path)
    if rate != SR or x.ndim != 2:
        raise SystemExit(f"{path}: {rate} Hz, {x.ndim} dimensions, but 48000 Hz in stereo is needed")
    return (x.T / {"int16": 2 ** 15, "int32": 2 ** 31}.get(x.dtype.name, 1)).astype(np.float32)


def weigh(x):
    """As the ear does, by ITU-R BS.1770, for 48 kHz."""
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    return lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], y)


def follow(x, window):
    """Loudness (LUFS) every 10 ms, over windows of so many seconds, centred."""
    p = (weigh(x) ** 2).sum(0)
    p = np.pad(p, (0, -len(p) % STEP)).reshape(-1, STEP).mean(1)
    n = max(1, int(round(window * SR / STEP)))
    s = np.cumsum(np.pad(p, (n // 2 + 1, n - n // 2 - 1)))
    return -0.691 + 10 * np.log10(np.maximum((s[n:] - s[:-n]) / n, 1e-12)) if n > 1 else -0.691 + 10 * np.log10(np.maximum(p, 1e-12))


def loudness(x):
    """Of the whole, silence left out."""
    l = follow(x, 0.4)[20:-20:10]
    mean = lambda v: 10 * np.log10(np.mean(10 ** (v / 10))) if len(v) else -99.0
    l = l[l > -70]
    return mean(l[l > mean(l) - 10])


def meter(path):
    """What ffmpeg measures: loudness, range, true peak."""
    t = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [float(re.findall(rf"{k}:\s+(-?[\d.]+|-inf)", t)[-1]) for k in ("I", "LRA", "Peak")]


def dull(x):
    """Heard with the head under water."""
    return (band(x, None, 480, 1) * 1.8).astype(np.float32)


def under(folder, n):
    """The backgrounds that run on across the cuts."""
    out, f = np.zeros((2, n), np.float32), Path(folder) / "over.json"
    for o in json.loads(f.read_text()) if f.exists() else []:
        x = band(read(Path(folder) / f"over-{o['id']}.wav"), 70).astype(np.float32)
        i, k = int(o["start"] * SR), int(o["seconds"] * SR)
        x = x[:, :min(k, n - i)]
        x = x * soft(x.shape[1], o["in"], o["out"]) * db(o["loud"] - follow(x, 0.4).max())
        out[:, i:i + x.shape[1]] += x.astype(np.float32)
    return out


def place(cut, shots, music):
    """The sound of all shots along the film, and what was done to each."""
    game, loud, notes = np.zeros((2, music.shape[1]), np.float32), follow(music, 0.4), []
    dips = np.zeros(len(loud))  # how far the music is lowered for whole shots, in dB
    for c in cut:
        f, t, n = Path(shots) / f"{c['shot']}.wav", c["start"], c["seconds"]
        i, k = int(round(t * SR)), int(round(n * SR))
        if not f.exists():
            notes.append((c, None, "no sound yet, run sound.cjs"))
            continue
        x = read(f)[:, int(round(c.get("from", 0) * SR)):]
        if c["shot"].startswith("207"):
            x = dull(x)
        made = HERE / "clips" / f"{c['shot']}.sound.json"
        old = made.exists() and f.stat().st_mtime < made.stat().st_mtime
        more, less = FRONT.get(c["shot"][:3], (1, 0))
        dip = dips[i // STEP:(i + k) // STEP] = c.get("dip", DIP.get(c["shot"], less))
        l = follow(x[:, :k], 0.1)
        top = l.max()
        want = min(-18, -19 + 0.45 * (top + 22))
        if loud[min(len(loud) - 1, i // STEP + int(l.argmax()))] < -45:
            want += 5  # nobody else is playing
        if top > -34 and top - np.median(l) < 5 and not dip:
            want -= 2.5  # an engine that runs all the time stays further back
        if top < -65:
            notes.append((c, None, "nothing to hear"))
            continue
        g, tail = db(min(14, want - top)) * c.get("gain", more), c.get("tail", LONG.get(c["shot"][:3], OUT))
        m = min(x.shape[1], k + int(tail * SR), game.shape[1] - i)
        game[:, i:i + m] += (band(x[:, :m], 80) * g * soft(m, IN, tail)).astype(np.float32)
        notes.append((c, top, f"{20 * np.log10(g):+.1f} dB" + (", OLDER THAN ITS clip" if old else "")))
    return game, dips, notes


def room(game, music, dips):
    """How far the music steps back, in dB every 10 ms: `dips`, or more when something happens. The game begins to count when it
    is 12 dB below the music and has all its room at 4 dB below. What is quiet by itself, such as waves, never counts, and what
    goes on for a while, such as an engine, counts for a third."""
    l = follow(game, 0.1)
    new = np.clip((l - follow(game, 2.0) - 2) / 5, 0, 1)
    d = np.clip((l - np.maximum(follow(music, 0.4), -45) + 12) / 8, 0, 1) * np.clip((l + 29) / 5, 0, 1) * (0.33 + 0.67 * new) * 4.5
    d = np.maximum(d, dips)
    d = maximum_filter1d(d, 9)  # it is out of the way 40 ms early
    for i in range(1, len(d)):
        d[i] = max(d[i], d[i - 1] - 0.12)  # and back at 12 dB a second
    return np.convolve(np.pad(d, 3, "edge"), np.hanning(9)[1:-1] / np.hanning(9).sum(), "valid")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--music", default=HERE / "out/music.wav")
    p.add_argument("--cut", default=HERE / "cut.json")
    p.add_argument("--sounds", default=HERE / "out/sound")
    p.add_argument("--out", default=HERE / "out/track.wav")
    p.add_argument("--loud", type=float, default=-14)
    o = p.parse_args()
    music, cut, t = read(o.music), json.loads(Path(o.cut).read_text()), 0
    for c in cut:  # without a start, a shot follows the one before
        c.setdefault("start", t)
        t = c["start"] + c["seconds"]
    n = int(round(t * SR))  # exactly as long as the pictures
    music = np.pad(music, ((0, 0), (0, max(0, n - music.shape[1]))))[:, :n]
    music *= db(o.loud - loudness(music))  # the shots are set against music as loud as it will be
    game, dips, notes = place(cut, o.sounds, music)
    for a, b in QUIET:
        i, k = int(a * SR), int(b * SR)
        game[:, i:k] *= db(-7) if a > 170 else 0
    d = room(game, music, dips)
    game += under(o.sounds, n)
    x = music * np.interp(np.arange(n), np.arange(len(d)) * STEP + STEP / 2, db(-d)).astype(np.float32) + game
    g = o.loud - loudness(x)
    for _ in range(4):
        y, held = limit(x * db(g), db(-2))
        g += o.loud - loudness(y)
    y = np.clip(y, -db(-1.9), db(-1.9))
    write(o.out, y)
    back, lm = follow(music, 0.4), follow(game, 0.1)
    print("  from  shot            game  music  the music steps back")
    for c, top, note in notes:
        a, b = int(c["start"] * SR / STEP) + 12, int((c["start"] + c["seconds"]) * SR / STEP)
        print(f"{c['start']:6.1f}  {c['shot']:<14}" + (f"{lm[a:b].max():6.1f} {back[a:b].max():6.1f}  {d[a:b].max():4.1f} dB   level {note}" if top is not None else f"     -        {note}"))
    print("game and music from second to second, LUFS: " + " ".join(f"{s}:{lm[s * 100:s * 100 + 100].max():.0f}/{back[s * 100:s * 100 + 100].max():.0f}" for s in range(0, 48, 2)))
    i, r, pk = meter(o.out)
    print(f"{o.out}: {n / SR:.3f} s, {i:.1f} LUFS, range {r:.1f} LU, true peak {pk:.1f} dB, held back at most {-20 * np.log10(held.min()):.1f} dB")


if __name__ == "__main__":
    main()
