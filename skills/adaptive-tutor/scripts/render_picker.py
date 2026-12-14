"""Instantiate the reusable inline picker in a caller-selected writable path."""
import argparse
import json
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', required=True, type=Path)
for field in ('topic', 'mode', 'minutes', 'depth', 'goal', 'context', 'total', 'participation', 'play'):
    parser.add_argument('--' + field, default='')
args = parser.parse_args()
template = Path(__file__).resolve().parents[1] / 'assets' / 'session-picker.html'
text = template.read_text(encoding='utf-8')
marker = '__ADAPTIVE_TUTOR_CONFIG__'
if text.count(marker) != 1:
    raise SystemExit('Picker configuration marker must occur exactly once')
config = {key: value for key, value in vars(args).items() if key != 'output' and value}
payload = json.dumps(config, ensure_ascii=True).replace('<', '\\u003c')
output = args.output.resolve()
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(text.replace(marker, payload), encoding='utf-8', newline='\n')
print(output)
