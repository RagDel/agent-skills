# Contact sheet: every picture under the name of its file. Usage: python tools/sheet.py out.png cell_width a.png b.png ... What is higher than 1840 pixels goes on in out2.png, out3.png ...
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding='utf-8')
out, cw, files = pathlib.Path(sys.argv[1]), int(sys.argv[2]), [pathlib.Path(f) for f in sys.argv[3:]]; n = min(len(files), max(1, 1840 // cw)); sheets = [[]]
try: font = ImageFont.load_default(16)
except TypeError: font = ImageFont.load_default()  # Pillow before 10.1
for k in range(0, len(files), n):
    row = [(f.stem, Image.open(f).convert('RGB')) for f in files[k:k + n]]; row = [(t, i.resize((cw - 4, round(i.height * (cw - 4) / i.width)), Image.LANCZOS)) for t, i in row]; h = max(i.height for _, i in row) + 22
    if sheets[-1] and sum(h for h, _ in sheets[-1]) + h > 1840: sheets.append([])
    sheets[-1].append((h, row))
for m, rows in enumerate(sheets):
    s = Image.new('RGB', (n * cw, sum(h for h, _ in rows)), 'white'); g = ImageDraw.Draw(s); y = 0
    for h, row in rows:
        for x, (t, i) in enumerate(row): g.text((x * cw + 3, y + 1), t, 'black', font); s.paste(i, (x * cw + 2, y + 21))
        y += h
    f = out.with_stem(out.stem + str(m + 1)) if m else out; s.save(f, quality=92); print(f, s.size)
