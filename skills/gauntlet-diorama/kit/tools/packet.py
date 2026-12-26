"""Builds one X/Y packet for a critic. Usage: python tools/packet.py <criterion, such as V1> <revision, such as r1> [packet to repeat with swapped labels]
The part of the picture that belongs to the criterion comes from tools/checks.json: { "crops": { "V1": [left, top, right, bottom] } }, 0 to 1. The key goes to gauntlet/run/keys.json, never into the packet."""
import sys, json, random, secrets, pathlib
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
root = pathlib.Path(__file__).resolve().parent.parent; run = root / 'gauntlet/run'; keys = run / 'keys.json'; crit, rev = sys.argv[1:3]
K = json.loads(keys.read_text()) if keys.exists() else {}; box = json.loads((root / 'tools/checks.json').read_text())['crops'][crit]
ours = random.SystemRandom().choice('XY') if len(sys.argv) < 4 else {'X': 'Y', 'Y': 'X'}[K[sys.argv[3]]['ours']]
name = secrets.token_hex(4); d = root / 'gauntlet/packets' / name; d.mkdir(parents=True); bar = Image.open(run / 'bar/bar.png').convert('RGB'); w, h = bar.size
for lab in 'XY':
    im = (Image.open(run / f'captures/{rev}/front.png').convert('RGB').resize((w, h), Image.LANCZOS) if lab == ours else bar).crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))
    k = min(2, 1000 / max(im.size));  im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS) if k > 1 else im
    clean = Image.new('RGB', im.size); clean.paste(im); clean.save(d / f'{lab}.png')  # no metadata
K[name] = {'criterion': crit, 'revision': rev, 'ours': ours}; keys.write_text(json.dumps(K, indent=1)); print(d / 'X.png'); print(d / 'Y.png')
