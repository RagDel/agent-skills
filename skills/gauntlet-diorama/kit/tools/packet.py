"""Builds one X/Y packet for a critic. Usage: python tools/packet.py <criterion, such as V1> <revision, such as r1> [packet to repeat with swapped labels] [--old=r1]
The part of the picture that belongs to the criterion comes from tools/checks.json: { "crops": { "V1": [left, top, right, bottom] } }, 0 to 1; the criterion "all" is the whole picture. --old compares with that older revision instead of the image, and prints the path of the image too. The key goes to gauntlet/run/keys.json, never into the packet."""
import sys, json, random, secrets, pathlib
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8'); old = next((a[6:] for a in sys.argv if a.startswith('--old=')), None); args = [a for a in sys.argv[1:] if not a.startswith('--')]
root = pathlib.Path(__file__).resolve().parent.parent; run = root / 'gauntlet/run'; keys = run / 'keys.json'; crit, rev = args[:2]
K = json.loads(keys.read_text()) if keys.exists() else {}; box = [0, 0, 1, 1] if crit == 'all' else json.loads((root / 'tools/checks.json').read_text())['crops'][crit]
ours = random.SystemRandom().choice('XY') if len(args) < 3 else {'X': 'Y', 'Y': 'X'}[K[args[2]]['ours']]
name = secrets.token_hex(4); d = root / 'gauntlet/packets' / name; bar = Image.open(run / 'bar/bar.png').convert('RGB'); w, h = bar.size; still = lambda r: Image.open(run / f'captures/{r}/front.png').convert('RGB').resize((w, h), Image.LANCZOS); new, other = still(rev), still(old) if old else bar; d.mkdir(parents=True)
for lab in 'XY':
    im = (new if lab == ours else other).crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))
    k = min(2, 1000 / max(im.size));  im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS) if k > 1 else im
    clean = Image.new('RGB', im.size); clean.paste(im); clean.save(d / f'{lab}.png')  # no metadata
K[name] = {'criterion': crit, 'revision': rev, 'ours': ours, **({'old': old} if old else {})}; keys.write_text(json.dumps(K, indent=1)); print(d / 'X.png'); print(d / 'Y.png')
if old: clean = Image.new('RGB', bar.size); clean.paste(bar); clean.save(d / 'image.png'); print('the image:', d / 'image.png')
