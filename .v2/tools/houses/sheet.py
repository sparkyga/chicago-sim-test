"""sheet.py out.jpg cols width pic [pic …]    contact sheet with file names; pic=label sets another label. Before and after: name them in pairs with cols 2."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
out, cols, W = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
T, font = [], ImageFont.load_default(15)
for a in sys.argv[4:]:
    p, _, l = a.partition("=")
    m = Image.open(p).convert("RGB") if os.path.exists(p) else Image.new("RGB", (16, 9))
    T.append((m.resize((W, round(m.height * W / m.width)), Image.LANCZOS), l or os.path.splitext(os.path.basename(p))[0]))
H = max(t.height for t, _ in T)
S = Image.new("RGB", (cols * W, (len(T) + cols - 1) // cols * H), (30, 30, 30))
d = ImageDraw.Draw(S)
for i, (t, l) in enumerate(T):
    x, y = i % cols * W, i // cols * H
    S.paste(t, (x, y))
    d.rectangle((x, y, x + d.textlength(l, font) + 8, y + 21), (0, 0, 0))
    d.text((x + 4, y + 2), l, (255, 255, 255), font)
S.save(out, quality=90)
print(out, S.size)
