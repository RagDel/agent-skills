# Contact sheet. Usage: python tools/sheet.py out.png cell_width a.png b.png ...
import sys, math
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
out, cw, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f).convert('RGB') for f in files]; ims = [i.resize((cw, round(i.height * cw / i.width)), Image.LANCZOS) for i in ims]
n = min(len(ims), max(1, 1840 // cw)); rows = math.ceil(len(ims) / n); ch = max(i.height for i in ims)
s = Image.new('RGB', (n * cw, rows * ch)); [s.paste(i, ((k % n) * cw, (k // n) * ch)) for k, i in enumerate(ims)]; s.save(out); print(out, s.size)
