"""Pictures of sound, drawn with Pillow: a piano roll, a spectrogram over pitch, loudness, balance. For people and programs that cannot listen here."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from .dsp import SR
from .theory import NAMES

BG, INK, DIM, LINE = (18, 21, 28), (226, 230, 236), (134, 142, 156), (44, 50, 62)
COLORS = [(255, 176, 92), (110, 190, 255), (150, 220, 130), (240, 120, 150), (190, 150, 255), (255, 225, 110), (90, 215, 200), (235, 145, 90), (170, 180, 200), (120, 160, 90), (230, 170, 220), (100, 130, 230)]


def font(size=13):
    try:
        return ImageFont.load_default(size)
    except TypeError:
        return ImageFont.load_default()


def heat(z):
    """0 to 1 as dark blue, red, yellow, white."""
    z = np.clip(z, 0, 1)[..., None]
    stops = np.array([(18, 21, 28), (40, 40, 92), (120, 40, 120), (220, 80, 70), (255, 180, 70), (255, 250, 210)], float)
    i = np.minimum((z * 5).astype(int), 4)
    u = z * 5 - i
    return (stops[i[..., 0]] * (1 - u) + stops[i[..., 0] + 1] * u).astype(np.uint8)


def spectrogram(x, wide, high, lo=24, hi=132, floor=-72, seconds=None):
    """Loudness over time and pitch, low notes at the bottom, three rows a half step or fewer. Long windows for low notes, short ones above."""
    m = np.atleast_2d(x).mean(0)
    n = int((seconds or len(m) / SR) * SR)
    m = np.pad(m, (0, max(0, n - len(m))))[:n]
    pitchrow = np.linspace(hi, lo, high)
    f = 440 * 2 ** ((pitchrow - 69) / 12)
    out = np.zeros((high, wide))
    for per, a, b in ((8192, 0, 330), (4096, 330, 1400), (1024, 1400, 1e9)):
        rows = np.where((f >= a) & (f < b))[0]
        if not len(rows):
            continue
        at = np.linspace(0, n, wide, endpoint=False).astype(int)
        y = np.pad(m, (per // 2, per))
        w = np.hanning(per)
        for s in range(0, wide, 400):
            S = np.abs(np.fft.rfft(np.stack([y[i:i + per] for i in at[s:s + 400]]) * w, axis=1)) / per * 4
            k = f[rows] * per / SR
            j = np.minimum(k.astype(int), S.shape[1] - 2)
            half = np.maximum(1, (k * 0.03).astype(int))
            out[rows, s:s + 400] = np.stack([S[:, max(0, q - h + 1):q + h + 1].max(1) for q, h in zip(j, half)])
    d = 20 * np.log10(out + 1e-9)
    return heat((d - floor) / -floor)


class Sheet:
    def __init__(self, wide, high):
        self.im = Image.new("RGB", (wide, high), BG)
        self.d = ImageDraw.Draw(self.im)

    def text(self, x, y, s, color=INK, size=13, anchor=None):
        self.d.text((x, y), str(s), fill=color, font=font(size), anchor=anchor)

    def paste(self, a, x, y):
        self.im.paste(Image.fromarray(a), (x, y))

    def graph(self, x, y, w, h, series, lo, hi, marks=(), fmt="{:.0f}", fill=False):
        """Lines of evenly spaced values. `series` are (values, color)."""
        self.d.rectangle((x, y, x + w, y + h), outline=LINE)
        for m in marks:
            q = y + h - (m - lo) / (hi - lo) * h
            self.d.line((x, q, x + w, q), fill=LINE)
            self.text(x - 4, q, fmt.format(m), DIM, 11, "rm")
        for v, c in series:
            v = np.clip(np.asarray(v, float), lo, hi)
            pts = [(x + i / max(1, len(v) - 1) * w, y + h - (q - lo) / (hi - lo) * h) for i, q in enumerate(v)]
            if fill:
                self.d.polygon([(x, y + h), *pts, (x + w, y + h)], fill=tuple(q // 3 for q in c))
            self.d.line(pts, fill=c, width=2)

    def roll(self, x, y, w, h, notes, t0, t1, lo, hi, colors):
        """notes: (start, end, number, how hard, part)."""
        row = h / (hi - lo + 1)
        for m in range(lo, hi + 1):
            q = y + (hi - m) * row
            if m % 12 in (1, 3, 6, 8, 10):
                self.d.rectangle((x, q, x + w, q + row), fill=(23, 26, 34))
            if m % 12 == 0:
                self.d.line((x, q + row, x + w, q + row), fill=LINE)
                self.text(x - 4, q + row / 2, f"C{m // 12 - 1}", DIM, 11, "rm")
        for a, b, m, v, who in notes:
            if b < t0 or a > t1 or not lo <= m <= hi:
                continue
            q, c = y + (hi - m) * row, colors[who]
            g = 0.35 + 0.65 * v
            x0, x1 = x + (max(a, t0) - t0) / (t1 - t0) * w, x + (min(b, t1) - t0) / (t1 - t0) * w
            self.d.rectangle((x0, q + 0.5, max(x0 + 2, x1 - 1), q + max(2, row - 1)), fill=tuple(int(k * g + b_ * (1 - g)) for k, b_ in zip(c, BG)))

    def save(self, path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.im.save(path)


def called(pc):
    return NAMES[pc % 12]
