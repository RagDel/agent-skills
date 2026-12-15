"""Fill a tutor template (question, path or setup) with learner-visible JSON."""
import argparse
import json
from pathlib import Path

MARKER = '__TUTOR_CONFIG__'
TEMPLATES = {'question': 'question-card.html', 'path': 'path.html', 'setup': 'setup-form.html'}
STATUSES = {'done', 'now', 'todo', 'shaky', 'miss'}
GROUPS = {'topic', 'mode', 'level', 'tone', 'about'}


def need(condition, message):
    if not condition:
        raise ValueError(message)


def is_text(value):
    return isinstance(value, str) and bool(value.strip())


def fields(value, required, optional, where):
    need(isinstance(value, dict), f'{where} must be a JSON object')
    unknown, missing = set(value) - required - optional, required - set(value)
    need(not unknown, f'{where} has unknown fields: {sorted(unknown)}')
    need(not missing, f'{where} is missing: {sorted(missing)}')


def check_question(config):
    fields(config, {'mode', 'step', 'question', 'options'}, {'hints', 'takeaway', 'labels'}, 'The question')
    need(config['mode'] in ('check', 'send'), 'mode must be check or send')
    need(is_text(config['step']) and is_text(config['question']), 'step and question must be text')
    options = config['options']
    need(isinstance(options, list) and 2 <= len(options) <= 4, 'Use 2 to 4 options')
    if config['mode'] == 'send':
        need('hints' not in config and 'takeaway' not in config, 'Send mode must not contain hints or a takeaway')
        for option in options:
            fields(option, {'text'}, set(), 'A send-mode option')
    else:
        need(is_text(config.get('takeaway')), 'Check mode needs a takeaway')
        hints = config.get('hints')
        need(isinstance(hints, list) and 1 <= len(hints) <= 3 and all(map(is_text, hints)),
             'Check mode needs 1 to 3 hints')
        for option in options:
            fields(option, {'text'}, {'correct', 'nudge'}, 'An option')
            need(isinstance(option.get('correct', False), bool), 'correct must be true or false')
            need(option.get('correct') or is_text(option.get('nudge')), 'Every wrong option needs a nudge')
        need(sum(option.get('correct', False) for option in options) == 1, 'Exactly one option must be correct')
    need(all(is_text(option['text']) for option in options), 'Options must be text')
    need(len({option['text'].strip().casefold() for option in options}) == len(options), 'Options must be distinct')


def check_path(config):
    fields(config, {'steps'}, set(), 'The path')
    need(isinstance(config['steps'], list) and config['steps'], 'steps must be a nonempty list')
    for step in config['steps']:
        fields(step, {'name', 'status'}, set(), 'A step')
        need(is_text(step['name']) and step['status'] in STATUSES,
             f'Each step needs a name and a status from {sorted(STATUSES)}')


def check_setup(config):
    fields(config, set(), {'known', 'labels'}, 'The setup')
    known = config.get('known', {})
    need(isinstance(known, dict) and not set(known) - GROUPS and all(map(is_text, known.values())),
         f'known must map {sorted(GROUPS)} to text')


CHECKS = {'question': check_question, 'path': check_path, 'setup': check_setup}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('template', choices=sorted(TEMPLATES))
    parser.add_argument('--config', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    try:
        config = json.loads(args.config.read_text(encoding='utf-8-sig'))
        CHECKS[args.template](config)
        labels = config.get('labels', {})
        need(isinstance(labels, dict) and all(map(is_text, labels.values())), 'labels must map names to text')
    except (ValueError, OSError) as error:
        parser.error(str(error))
    template = Path(__file__).resolve().parents[1] / 'assets' / TEMPLATES[args.template]
    fragment = template.read_text(encoding='utf-8')
    if fragment.count(MARKER) != 1:
        raise SystemExit('The template must contain the configuration marker exactly once')
    payload = json.dumps(config, ensure_ascii=True).replace('<', '\\u003c')
    output = args.output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(fragment.replace(MARKER, payload), encoding='utf-8', newline='\n')
    print(output)


if __name__ == '__main__':
    main()
