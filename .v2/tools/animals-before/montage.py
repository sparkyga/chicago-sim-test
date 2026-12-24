import sys
from PIL import Image
out, w, cols, *fs = sys.argv[1:]; w = int(w); cols = int(cols)
ims = []
for f in fs:
    im = Image.open(f).convert('RGB'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); ims.append(im)
hs = [0] * cols; pos = []
for im in ims:
    c = hs.index(min(hs)); pos.append((c * (w + 6), hs[c])); hs[c] += im.height + 6
S = Image.new('RGB', (cols * (w + 6), max(hs)), 'white')
for im, p in zip(ims, pos): S.paste(im, p)
S.save(out)
print(out, S.size)
