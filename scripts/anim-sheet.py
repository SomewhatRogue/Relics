# Lays scripts/anim-sheet.cjs's frames out as one labelled sheet: a row a move, its frames left to right.
import json, sys
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1] if len(sys.argv) > 1 else 'shots/anim'
rows = json.load(open(f'{d}/index.json'))
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
w, h = Image.open(rows[0][1][0][1]).size
cols = max(len(r) for _, r in rows)
out = Image.new('RGB', (cols * w, len(rows) * (h + 64)), (13, 14, 17))
g = ImageDraw.Draw(out)
for y, (label, row) in enumerate(rows):
    top = y * (h + 64)
    g.text((6, top + 4), label, fill=(240, 200, 120), font=f)
    for x, (t, file) in enumerate(row):
        out.paste(Image.open(file), (x * w, top + 64))
        g.text((x * w + 6, top + 34), t, fill=(240, 230, 204), font=f)
out.save(f'{d}/sheet.png')
print(out.size)
