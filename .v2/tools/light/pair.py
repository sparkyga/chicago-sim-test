"""Old and new light side by side: pair.py out.jpg cols label1=before1.jpg,after1.jpg:n ...   Sheets are single rows or columns of equal pictures made by sheet.cjs."""
import sys
from PIL import Image, ImageDraw
out, w, h, cols, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5].split(','), sys.argv[6].split(',')
cut = lambda fs: [im.crop((x, y, x + w, y + h)) for f in fs for im in [Image.open(f)] for y in range(0, im.height - h + 1, h) for x in range(0, im.width - w + 1, w)]
A, B = cut(a), cut(b); n = min(len(A), len(B)); g = 6; rows = -(-n // cols)
S = Image.new('RGB', (cols * (w * 2 + g) - g, rows * (h + g) - g), 'white')
for i in range(n): x, y = i % cols * (w * 2 + g), i // cols * (h + g); S.paste(A[i], (x, y)); S.paste(B[i], (x + w, y))
S.save(out, quality=int(sys.argv[7]) if len(sys.argv) > 7 else 82); print(out, S.size, n)
