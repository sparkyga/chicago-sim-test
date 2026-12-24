"""Plays a score, checks it, and writes what the game needs: public/music/<id>.mp3 and src/core/songs/<id>.json.

    python music/render.py late-train                  play, check, picture in music/out/late-train.png; files for the game if nothing is wrong
    python music/render.py late-train --only felt pad  some parts by themselves, into music/out
    python music/render.py late-train --stems          every part as a sound file too
    python music/render.py --all                       everything again

Parts that did not change since the last time are not played again.
"""
import argparse
import json
import sys
import time

import check
from studio import master


def song(name, t, x):
    """What the player in the game reads about a track."""
    f = {k: v for k, v in t.fits.items() if v not in ({}, 0, False) and not (k == "rare" and v == 1)}
    d = dict(title=t.title, seconds=round(x.shape[1] / check.SR), **({"line": t.blurb} if t.blurb else {}), **f)
    p = check.SONGS / f"{name}.json"
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d) + "\n")


def one(name, o):
    t0, t = time.time(), check.load(name)
    say = print if not o.quiet else lambda *a: None
    print(f"\n{name}")
    x, facts = t.render(only=o.only, stems=check.OUT / name if o.stems else None, say=say, jobs=o.jobs)
    if o.only:
        f = check.OUT / f"{name}-{'-'.join(o.only)}"
        master.mp3(x, f.with_suffix(".mp3"), t.title)
        for k in o.only:
            t.excuse(k, "alone")
        t.parts = {k: p for k, p in t.parts.items() if k in o.only}
        _, r, ns, M, got = check.whole(t, x, facts)
        check.picture(t, f.with_suffix(".png"), ns, M, x, got, facts)
        return True
    made = check.OUT / f"{name}.mp3"
    master.mp3(x, made, t.title, getattr(t, "quality", 5))  # a score may ask for a smaller file: t.quality = 6 saves about an eighth
    y = master.load(made)  # what the browser will get, not what went in
    _, r, ns, M, got = check.whole(t, y, facts, show=not o.quiet)
    if o.quiet:
        r.show(False)
    check.picture(t, check.OUT / f"{name}.png", ns, M, y, got, facts)
    kb = made.stat().st_size
    print(f"  {t.seconds:.0f} s, {kb / 1e6:.2f} MB, {kb * 8 / t.seconds / 1000:.0f} kbit/s, made in {time.time() - t0:.0f} s, picture {check.OUT / f'{name}.png'}")
    if r.errors:
        print(f"  {len(r.errors)} ERRORS, nothing written for the game")
        return False
    check.FILES.mkdir(parents=True, exist_ok=True)
    (check.FILES / f"{name}.mp3").write_bytes(made.read_bytes())
    song(name, t, y)
    return True


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("names", nargs="*")
    p.add_argument("--all", action="store_true")
    p.add_argument("--only", nargs="*", help="these parts")
    p.add_argument("--stems", action="store_true")
    p.add_argument("--quiet", action="store_true", help="only what is wrong")
    p.add_argument("--jobs", type=int, default=4, help="parts played at a time")
    o = p.parse_args()
    good = [one(n, o) for n in (check.names() if o.all else o.names)]
    sys.exit(0 if good and all(good) else 1)


if __name__ == "__main__":
    main()
