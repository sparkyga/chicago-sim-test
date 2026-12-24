# contact sheet: sheet.py out.jpg cols width file...
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, w, *f = sys.argv[1:]; cols, w = int(cols), int(w)
ims = [Image.open(p).convert('RGB') for p in f]; h = max(round(i.height * w / i.width) for i in ims)
S = Image.new('RGB', (cols * w, ((len(f) + cols - 1) // cols) * h), 'white'); d = ImageDraw.Draw(S)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
except Exception: font = None
for k, (p, i) in enumerate(zip(f, ims)):
    x, y = (k % cols) * w, (k // cols) * h; S.paste(i.resize((w, round(i.height * w / i.width)), Image.LANCZOS), (x, y)); t = p.split('/')[-1].rsplit('.', 1)[0]
    if '--' in p: t = p
    b = d.textbbox((x + 4, y + 2), t, font=font); d.rectangle((b[0] - 3, b[1] - 2, b[2] + 3, b[3] + 2), fill='black'); d.text((x + 4, y + 2), t, fill='white', font=font)
S.save(out, quality=88); print(out, S.size)
