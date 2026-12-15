"""Render a learner-visible question; solutions remain with the tutor."""
import argparse
import json
from pathlib import Path


def validate(config):
    allowed = {'id', 'topic', 'mode', 'question', 'responseMode', 'options',
               'reasonPrompt', 'placeholder', 'progress'}
    if not isinstance(config, dict) or set(config) - allowed:
        raise ValueError('Use only documented learner-visible configuration fields')
    for key in ('id', 'topic', 'question', 'responseMode'):
        if not isinstance(config.get(key), str) or not config[key].strip():
            raise ValueError(f'{key} must be a nonempty string')
    for key, value in config.items():
        if key != 'options' and not isinstance(value, str):
            raise ValueError(f'{key} must be plain text')
    if config['responseMode'] not in ('choice', 'short'):
        raise ValueError('responseMode must be choice or short')
    if config['responseMode'] == 'choice':
        options = config.get('options')
        if (not isinstance(options, list) or not 2 <= len(options) <= 5
                or any(not isinstance(x, str) or not x.strip() for x in options)):
            raise ValueError('Choice questions need 2–5 nonempty text options')
        if len({x.strip().casefold() for x in options}) != len(options):
            raise ValueError('Options must be distinct')
    elif 'options' in config or 'reasonPrompt' in config:
        raise ValueError('Short answers do not use options or reasonPrompt')
    return config


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    try:
        config = validate(json.loads(args.config.read_text(encoding='utf-8-sig')))
    except (ValueError, OSError) as error:
        parser.error(str(error))
    template = Path(__file__).resolve().parents[1] / 'assets' / 'answer-card.html'
    fragment = template.read_text(encoding='utf-8')
    marker = '__ADAPTIVE_TUTOR_ACTIVITY__'
    if fragment.count(marker) != 1:
        raise SystemExit('Activity configuration marker must occur exactly once')
    payload = json.dumps(config, ensure_ascii=True).replace('<', '\\u003c')
    output = args.output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(fragment.replace(marker, payload), encoding='utf-8', newline='\n')
    print(output)


if __name__ == '__main__':
    main()
