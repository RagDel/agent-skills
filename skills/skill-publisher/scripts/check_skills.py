"""Check agent skills before they are published, and compare installed skills with published ones.

  check_skills.py check <repo> [--skill NAME ...] [--word WORD ...]
      Check the files in the working folder while you prepare them.
  check_skills.py outgoing <repo> [--to REF] [--skill NAME ...] [--word WORD ...]
      Check the commits that a push would publish: every commit, author and changed file, plus all of the above.
  check_skills.py compare <installed-skill> <repo>/skills/<name> [--to REF]
      Say which copy is newer, or UNCERTAIN when that cannot be proved.
  check_skills.py record <installed-skill> <repo>/skills/<name> --reviewed FINGERPRINT --commit COMMIT [--to REF]
      After COMMIT was uploaded, remember both copies, so that compare can tell intended differences from new edits.

REF is the published branch, normally found by itself (origin/main). Run "git fetch" first.
FAIL blocks publishing. LOOK needs a person or agent to judge it. Exit code 1: at least one FAIL. 2: could not run.
Only "record" writes, to the clone's .git folder, which is never uploaded. A clean result does not prove that a skill
is safe or free of private details. Needs Python 3.8+ and git. Uses PyYAML if it is installed.
"""
import argparse
import ast
import hashlib
import json
import os
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path, PurePosixPath
from urllib.parse import unquote

try:
    import yaml
except ImportError:
    yaml = None

JUNK = re.compile(r'(^|/)(__pycache__|node_modules|\.DS_Store|Thumbs\.db|Desktop\.ini|\.env(\.(?!example)[^/]*)?)(/|$)|\.(pyc|log|zip|tmp|bak)$', re.I)
# Names that end with one of these words describe a credential instead of holding one: token_type, secretName, PASSWORD_FILE.
ABOUT = set('type types kind style color class role status count limit length len size budget usage name names url uri path file field '
            'label hint placeholder id ids index env var header prefix pattern regex policy expiry expires ttl format'.split())
WORD = re.compile(r'[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+')
KEY_WORD = re.compile(r'password|passwd|secret|(?:api|access|private)key|token(?:$|prod|live|dev|staging|test|base|value|main|backup|old|new)')
KEY_HINT = re.compile(r'(?i)password|passwd|secret|token(?!i[sz])|(?:api|access|private)[_-]?key')
# Only the name and the sign, so that a name inside the value of another one is found as well.
ASSIGN = re.compile(r"""([\w-]{2,80})(?:\\?["'])?\s*([:=])\s*(\\?["'])?""")
VALUE_END = {'"': re.compile(r'["\s<>{}$]'), "'": re.compile(r"['\s<>{}$]"), '': re.compile(r"""[\s"'<>{}$()\[\],;]"""),
             'env': re.compile(r"""[\s"'<>{}$()]""")}
SECRETS = [
    ('private key', re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----')),
    ('GitHub token', re.compile(r'(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})')),
    ('API key', re.compile(r'\b(sk|rk|pk)[-_](?:[a-z]+[-_])*[A-Za-z0-9_-]{24,}')),
    ('AWS key', re.compile(r'\bA[KS]IA[0-9A-Z]{16}\b')),
    ('Google key', re.compile(r'\bAIza[0-9A-Za-z_-]{35}')),
    ('Slack token', re.compile(r'\bxox[abprs]-[A-Za-z0-9-]{10,}')),
]
EMAIL = re.compile(r'(?<![\w.+-])[\w.+-]{1,64}@([\w-]{1,63}\.){1,8}[A-Za-z]{2,}')
SAFE_EMAIL = re.compile(r'(?i)(@|\.)(example\.(com|org|net)|users\.noreply\.github\.com)$|^(no-?reply|git)@')
HOME = re.compile(r'(?i)(?:[A-Z]:[\\/]+Users|/c/Users|(?<![\w.])/Users|(?<![\w.])/home)[\\/]+([^\\/\s"\'`)]+)')
PLACEHOLDER = re.compile(r'(?i)^([<%${[].*|you|user|username|name|me|your[-_]?name|public|shared|\.\.\.|…)$')
TOOLS = {
    'claude': re.compile(r'\b(show_widget|sendPrompt|AskUserQuestion|disable-model-invocation)\b|\.claude/|\$\{?CLAUDE_\w+\}?|\$ARGUMENTS\b'),
    'codex': re.compile(r'\b(sendFollowUpMessage|request_user_input\w*|allow_implicit_invocation)\b|window\.openai|\.codex/'),
}
LOAD_COMMAND = re.compile(r'(?:^|\s)!`[^`]+`|^\s*```+!')
REMOTE_CODE = re.compile(r'(?i)\b(curl|wget|iwr|irm|invoke-webrequest)\b.*\|\s*(sudo\s+)?(ba|z)?(sh|iex|python\d?|invoke-expression)\b')
TEXT_TYPES = ('.md', '.html', '.js', '.py', '.yaml', '.yml', '.sh', '.ps1')


class Stop(Exception):
    """The command cannot give a reliable answer."""


def key_name(name):
    """Is this the name of a credential? API_KEY, accessToken and SECRET_KEY_BASE are; tokenizer, MAX_TOKENS and token_type are not."""
    words = [word.lower() for word in WORD.findall(name)]
    plain = [word for word in words if not word.isdigit()]
    if plain[-2:] == ['secret', 'id']:  # in HashiCorp Vault this is the credential itself
        return True
    if not plain or plain[-1] in ABOUT:
        return False
    pairs = [a + b for a, b in zip(plain, plain[1:]) if b.startswith('key')]
    return any(KEY_WORD.search(word) for word in plain + pairs + re.split(r'[\d_-]+', name.lower()))


def looks_random(value):
    """Does the value, or a part of it, look like a generated key? Covers keys in web addresses, such as password reset links."""
    address = re.match(r'[a-z][a-z0-9+.-]*:(?:\\?/){2}([^/?#\\]*)([^?#]*)(.*)', value, re.I | re.S)
    if address:
        login, path, rest = address.groups()
        if re.search(r':[^@]+@', login):
            return True
        if any(len(part) >= 16 and re.search(r'(?=[a-z]*\d)(?=\d*[a-z])[a-z0-9]{8,}', part, re.I)
               for part in re.split(r'[/&=\\]', path + '/' + rest.replace('#', '/').replace('?', '/'))):
            return True
        value = ':'.join(part.partition('=')[2] for part in re.split(r'[?&#]', rest))
    return any(len(part) >= 16 and re.search(r'\d', part) and re.search(r'[A-Za-z]', part)
               and re.fullmatch(r'[A-Za-z0-9+/=_.~&%-]+', part) for part in re.split(r'[:@,|]', value))


def credentials(text):
    """Find values given to a name like a credential. Yields (start, end, level): 2 is very likely one, 1 may be one."""
    ends = {}
    for match in ASSIGN.finditer(text) if KEY_HINT.search(text) else ():
        name, sign, quote = match.group(1), match.group(2), (match.group(3) or '')[-1:]
        if not KEY_HINT.search(name):
            continue
        start, real = match.end(), key_name(name)
        shell = not quote and real and sign == '=' and name == name.upper()
        kind = 'env' if shell and match.group(0) == name + sign else quote  # NAME=value, as in an .env file
        if ends.get(kind, -1) < start:  # reuse the last end, so that long lines stay fast
            found = VALUE_END[kind].search(text, start)
            ends[kind] = found.start() if found else len(text)
        end = ends[kind]
        value, after = text[start:min(end, start + 2000)], text[end:end + 1]
        if quote and after != quote:  # the closing quote may be of the other kind
            cut = re.search(r"""["']""", value)
            if not cut:
                continue
            end, value, after = start + cut.start(), value[:cut.start()], quote
        if len(value) < 4 or not quote and (after in tuple('<{$([') or after in tuple('"\'') and value.endswith('[')):
            continue
        digit = bool(re.search(r'\d', value))
        mixed, closed = digit and bool(re.search(r'[A-Za-z]', value)), bool(quote) or after not in tuple(')]}>')
        level = 0
        if real and closed:
            if quote:
                level = 2 if mixed and len(value) >= 12 else 1
            elif shell or len(value) >= 8 and digit:
                level = 1
        # Any other name with such a word in it counts if the value looks random.
        if not level and looks_random(value):
            level = 1
        if level:
            yield match.start(), end, level


def hide(text):
    for _, pattern in SECRETS:
        text = pattern.sub('[hidden]', text)
    parts, at = [], 0
    for start, end, _ in credentials(text):
        if start >= at:
            parts += [text[at:start], '[hidden]']
        at = max(at, end)
    return ''.join(parts) + text[at:]


def hide_place(where):
    """Hide secrets in a file name before the line number, which would otherwise look like a part of them."""
    name, number = re.fullmatch(r'(.*?)((?::\d+)?)', where, re.S).groups()
    return hide(name) + number


def say(text):
    print(hide(text))


class Report:
    def __init__(self):
        self.fails = self.looks = 0

    def fail(self, where, message):
        self.fails += 1
        say(f'FAIL  {hide_place(where)}: {message}')

    def look(self, where, message):
        self.looks += 1
        say(f'LOOK  {hide_place(where)}: {message}')


# --- git ---------------------------------------------------------------------------------------------------------

def try_git(folder, *args):
    result = subprocess.run(['git', '-C', str(folder), *args], capture_output=True)
    return None if result.returncode else result.stdout.decode('utf-8', 'replace')


def git(folder, *args):
    out = try_git(folder, *args)
    if out is None:
        raise Stop(f'git {args[0]} failed in {folder}')
    return out


def read_blobs(top, shas):
    """Return {sha: bytes} in one git call."""
    shas = list(dict.fromkeys(shas))
    if not shas:
        return {}
    result = subprocess.run(['git', '-C', str(top), 'cat-file', '--batch'], input='\n'.join(shas).encode() + b'\n', capture_output=True)
    data, at, blobs = result.stdout, 0, {}
    for sha in shas:
        end = data.find(b'\n', at)
        head = data[at:end].split()
        if result.returncode or len(head) != 3:
            raise Stop(f'git could not read object {sha[:10]}')
        size = int(head[2])
        if head[1] == b'blob':
            blobs[sha] = data[end + 1:end + 1 + size]
        at = end + 1 + size + 1
    return blobs


def load_commit(top, commit, prefix=''):
    """Return ({path: bytes}, [links and submodules]) of a commit, with paths relative to prefix."""
    entries, odd = [], []
    for line in git(top, 'ls-tree', '-r', '-z', commit, *(['--', prefix] if prefix else [])).split('\0'):
        if line:
            info, name = line.split('\t', 1)
            mode, kind, sha = info.split()
            if mode in ('120000', '160000'):
                odd.append(name)
            if kind == 'blob':
                entries.append((name[len(prefix):], sha))
    blobs = read_blobs(top, [sha for _, sha in entries])
    return {name: blobs[sha] for name, sha in entries}, odd


def load_folder(root):
    """Files that could be published: tracked, plus new ones that git does not ignore."""
    names = try_git(root, 'ls-files', '-co', '--exclude-standard', '-z')
    if names is None:
        names = '\0'.join(p.relative_to(root).as_posix() for p in root.rglob('*') if '.git' not in p.parts)
    found = sorted({name for name in names.split('\0') if name and (root / name).is_file()})
    return {name: (root / name).read_bytes() for name in found}, [name for name in found if (root / name).is_symlink()]


def published_ref(top, wanted):
    """The branch that other people install from, or None if nothing is published yet."""
    if wanted:
        for ref in (wanted, f'origin/{wanted}'):
            if try_git(top, 'rev-parse', '--verify', '-q', f'refs/remotes/{ref}^{{commit}}') is not None:
                return ref
        raise Stop(f'{wanted} is not a branch of a remote; use one such as origin/main, after git fetch')
    head = try_git(top, 'symbolic-ref', '-q', '--short', 'refs/remotes/origin/HEAD')
    if head:
        return head.strip()
    known = [ref for ref in ('origin/main', 'origin/master') if try_git(top, 'rev-parse', '--verify', '-q', ref) is not None]
    if len(known) == 1:
        return known[0]
    branches = git(top, 'for-each-ref', '--format=%(refname:short)', 'refs/remotes').split()
    if branches:
        raise Stop(f'cannot tell which branch is the published one; add --to with one of: {", ".join(branches)}')
    return None


# --- reading files -----------------------------------------------------------------------------------------------

def decode(data):
    """Return the text, or None if this is not readable text."""
    for mark, encoding in ((b'\xff\xfe', 'utf-16'), (b'\xfe\xff', 'utf-16')):
        if data.startswith(mark):
            try:
                return data.decode(encoding).replace('\r\n', '\n')
            except UnicodeDecodeError:
                return None
    if b'\0' in data:
        return None
    try:
        return data.decode('utf-8-sig').replace('\r\n', '\n')
    except UnicodeDecodeError:
        return None


def simple_yaml(block):
    """Enough YAML for usual frontmatter. Returns (values, problems, unsure)."""
    values, problems, unsure, key = {}, [], False, None
    for line in block.split('\n'):
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        found = re.match(r'([\w-]+):(?:\s+(.*))?$', line)
        if not found:
            if key and line[0] in ' \t-':
                values[key] = (values[key] + ' ' + line.strip()).strip()
            else:
                unsure = True
            continue
        key, value = found.group(1), (found.group(2) or '').strip()
        if re.fullmatch(r'[>|][+-]?\d?', value) or value.startswith('#'):
            value = ''
        elif value[:1] in ('"', "'"):
            quoted = re.match(r'''("(?:[^"\\]|\\.)*"|'(?:[^']|'')*')\s*(#.*)?$''', value)
            if not quoted:
                problems.append(f'{key} has an unclosed or misplaced quote')
            value = quoted.group(1)[1:-1] if quoted else value
        elif value[:1] in tuple('[{&*!%@`'):
            unsure = True
        else:
            value = re.split(r'\s#', value)[0].strip()
            if re.search(r':(\s|$)', value):
                problems.append(f'{key} contains ": "; put the value in double quotes')
        values[key] = value
    return values, problems, unsure


def frontmatter(text):
    """Return (values, problems, unsure) for the block at the top of SKILL.md."""
    match = re.match(r'---[ \t]*\n(.*?)\n---[ \t]*(\n|$)', text, re.S)
    if not match:
        return {}, ['must start with a --- block'], False
    keys = re.findall(r'^([\w-]+):', match.group(1), re.M)
    twice = [f'{key} appears twice' for key in sorted({key for key in keys if keys.count(key) > 1})]
    if yaml is None:
        values, problems, unsure = simple_yaml(match.group(1))
        return values, twice + problems, unsure
    try:
        values = yaml.safe_load(match.group(1))
    except yaml.YAMLError as error:
        mark = getattr(error, 'problem_mark', None)
        hint = f' near line {mark.line + 2}' if mark else ''
        return {}, twice + [f'the top block is not valid YAML{hint}; values that contain ": " need double quotes'], False
    if not isinstance(values, dict):
        return {}, ['the top block must hold "key: value" lines'], False
    return values, twice, False


def blank_code(text):
    """Remove code but keep the line numbers."""
    return re.sub(r'(`{3,}).*?\1|`[^`\n]*`', lambda m: '\n' * m.group(0).count('\n'), text, flags=re.S)


def anchors(text):
    plain = re.sub(r'(`{3,}).*?\1', '', text, flags=re.S)
    found, seen = set(re.findall(r'(?:id|name)="([^"]+)"', plain)), {}
    for heading in re.findall(r'^#{1,6}\s+(.*?)\s*#*$', plain, re.M):
        heading = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', heading)
        slug = re.sub(r'[^\w\- ]', '', heading.strip().lower()).replace(' ', '-')
        found.add(f'{slug}-{seen[slug]}' if slug in seen else slug)
        seen[slug] = seen.get(slug, 0) + 1
    return found


# --- checks ------------------------------------------------------------------------------------------------------

LINKS = (re.compile(r'\]\(\s*(?:<([^>\n]{0,400})>|([^)\s]{1,400}))(?:\s+(?:"[^"]{0,400}"|\'[^\']{0,400}\'))?\s*\)'),
         re.compile(r'^\s{0,3}\[[^\]]+\]:\s*(?:<([^>\n]*)>|(\S+))', re.M))


def check_links(report, files, name, text, inside=''):
    plain = blank_code(text)
    for pattern in LINKS:
        for match in pattern.finditer(plain):
            where = f'{name}:{plain.count(chr(10), 0, match.start(0)) + 1}'
            target = match.group(1) or match.group(2) or ''
            if re.match(r'[a-z][a-z0-9+.-]+:|//', target, re.I):
                if target.lower().startswith('file:'):
                    report.fail(where, 'link to a local file')
                continue
            path, _, anchor = unquote(target).partition('#')
            path = path.split('?')[0]
            goal = os.path.normpath(os.path.join(os.path.dirname(name), path)).replace('\\', '/') if path else name
            if goal not in files and goal != '.' and not any(f.startswith(goal + '/') for f in files):
                other = next((f for f in files if f.lower() == goal.lower()), None)
                report.fail(where, 'link differs from the file name in upper or lower case' if other else
                            'broken link, or a link to a file that will not be published')
            elif inside and not (goal + '/').startswith(inside):
                report.fail(where, 'link leaves the skill folder, so it breaks after installing')
            elif anchor and goal.endswith('.md') and anchor.lower() not in {a.lower() for a in anchors(decode(files[goal]) or '')}:
                report.fail(where, 'link to a heading that does not exist')


def word_pattern(word):
    parts = [re.escape(part) for part in re.split(r'[\s_-]+', word.strip()) if part]
    joined = r'[\s_-]*'.join(parts)
    return re.compile(joined if len(word) >= 6 else rf'(?<![^\W\d_]){joined}(?![^\W\d_])', re.I)


def check_private(report, name, text, words):
    for number, line in enumerate(text.split('\n'), 1):
        where = f'{name}:{number}'
        strong = [label for label, pattern in SECRETS if pattern.search(line)]
        for label in strong:
            report.fail(where, f'possible {label}')
        level = 0 if strong else max((found[2] for found in credentials(line)), default=0)
        if level == 2:
            report.fail(where, 'possible password or key')
        elif level:
            report.look(where, 'may be a password or key')
        if any(not SAFE_EMAIL.search(match.group(0)) for match in EMAIL.finditer(line)):
            report.look(where, 'email address; keep it only if it is meant to be public')
        if any(not PLACEHOLDER.match(match.group(1)) for match in HOME.finditer(line)):
            report.fail(where, 'path with a user name in it')
        for index, word in enumerate(words, 1):
            if word_pattern(word).search(line):
                report.look(where, f'contains private word {index}')


def check_files(report, files, odd, words):
    """Checks for every file, whichever skill it belongs to."""
    for name in odd:
        report.look(name, 'link or submodule; it may not work for other people')
    for name, data in files.items():
        if JUNK.search(name):
            report.fail(name, 'private, local or generated file; remove it or add it to .gitignore')
        check_private(report, f'file name {name}', name, words)
        if len(data) > 1_000_000:
            report.look(name, f'large file ({len(data) / 1e6:.1f} MB)')
        text = decode(data)
        if text is None:
            report.look(name, 'not readable as text, so its contents were not checked; open it yourself')
        else:
            check_private(report, name, text, words)


def agent_of(skill):
    return next((agent for agent in TOOLS if skill.endswith('-' + agent)), None)


def check_agent_text(report, name, text, skill):
    agent, headings, fenced = agent_of(skill), [], False
    for number, line in enumerate(text.split('\n'), 1):
        where = f'{name}:{number}'
        if name.endswith('.md'):
            if line.lstrip().startswith('```'):
                fenced = not fenced
            level = re.match(r'(#{1,6})\s', line)
            if level and not fenced:
                headings = [h for h in headings if h[0] < len(level.group(1))] + [(len(level.group(1)), line.lower())]
        for other, pattern in TOOLS.items():
            if other == agent:
                continue
            found = pattern.search(line)
            if agent and (found or re.search(rf'(?i)\b{other}\b', line)):
                report.look(where, f'{other.title()} wording in the {agent.title()} version')
            elif not agent and found and not any(other in h[1] for h in headings) and not name.endswith('agents/openai.yaml'):
                report.look(where, f'{other.title()}-only "{found.group(0)}" outside a section named after {other.title()}')
        if agent and re.search(rf'(?<![\w/.-])[$/]{re.escape(skill[:-len(agent) - 1])}(?![\w/-])', line):
            report.look(where, f'starts the skill by its name without -{agent}')


def check_openai(report, name, text, skill):
    prompt = None
    if yaml is None:
        report.look(name, 'PyYAML is not installed, so check this file by hand')
        found = re.search(r'^\s+default_prompt:\s*(.+)$', text, re.M)
        prompt = found.group(1) if found else None
    else:
        try:
            data = yaml.safe_load(text) or {}
            prompt = (data.get('interface') or {}).get('default_prompt')
            implicit = (data.get('policy') or {}).get('allow_implicit_invocation', True)
        except (yaml.YAMLError, AttributeError):
            report.fail(name, 'not valid YAML, or not in the expected form')
            return
        if 'allow_implicit_invocation' not in (data.get('policy') or {}) and re.search(r'(?m)^\s*allow_implicit_invocation:', text):
            report.look(name, 'allow_implicit_invocation only works under policy')
        if not isinstance(implicit, bool):
            report.fail(name, 'policy.allow_implicit_invocation must be true or false')
    if prompt and not re.search(rf'\${re.escape(skill)}(?![\w-])', str(prompt)):
        report.look(name, f'default_prompt does not name ${skill}')


def check_skill(report, files, folder):
    skill, prefix = PurePosixPath(folder).name, folder + '/'
    main, own = prefix + 'SKILL.md', [f for f in files if f.startswith(prefix)]
    text = decode(files[main]) or ''
    values, problems, unsure = frontmatter(text)
    for problem in problems:
        report.fail(main, problem)
    if unsure:
        report.look(main, 'the top block uses YAML that could not be checked; install PyYAML or check it by hand')
    description = str(values.get('description') or '')
    if str(values.get('name') or '') != skill:
        report.fail(main, f'the name must be the same as the folder, "{skill}"')
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', skill) or len(skill) > 64:
        report.fail(prefix, 'use lowercase letters, digits and single hyphens, at most 64 characters')
    if not description or len(description) > 1024:
        report.fail(main, f'description must have 1 to 1024 characters, not {len(description)}')
    if re.search(r'[<>]', description):
        report.fail(main, 'description must not contain < or >')
    for key in ('allowed-tools', 'hooks'):
        if key in values:
            report.look(main, f'{key} can run or allow actions without asking; make sure each one is needed')
    for name in own:
        if PurePosixPath(name).stem.lower() == 'readme':
            report.look(name, 'README inside a skill; the main README is the place for it')
        text = decode(files[name])
        if text is None:
            continue
        kind = PurePosixPath(name).suffix.lower()
        itself = PurePosixPath(name).name == 'check_skills.py'
        if kind in TEXT_TYPES and not itself:
            check_agent_text(report, name, text, skill)
            for number, line in enumerate(text.split('\n'), 1):
                if kind == '.md' and LOAD_COMMAND.search(line):
                    report.look(f'{name}:{number}', 'runs a command as soon as Claude loads the skill')
                if REMOTE_CODE.search(line):
                    report.look(f'{name}:{number}', 'downloads code and runs it')
        if kind == '.md':
            check_links(report, files, name, text, inside=prefix)
        try:
            if kind == '.json':
                json.loads(text)
            elif kind == '.py':
                ast.parse(text)
        except (ValueError, SyntaxError) as error:
            report.fail(name, f'does not parse near line {getattr(error, "lineno", "?")}')
        if name == prefix + 'agents/openai.yaml':
            if agent_of(skill) == 'claude':
                report.look(name, 'Codex settings in the Claude version')
            check_openai(report, name, text, skill)


def check_versions(report, files, folders, chosen):
    names = {PurePosixPath(folder).name: folder + '/' for folder in folders}
    for skill, prefix in names.items():
        agent = agent_of(skill)
        if not agent:
            continue
        base, other = skill[:-len(agent) - 1], 'codex' if agent == 'claude' else 'claude'
        twin = f'{base}-{other}'
        if not {base, skill, twin} & chosen:
            continue
        if base in names:
            report.fail(skill, f'"{base}" exists too; keep one neutral skill or two versions, not both')
        if twin not in names:
            report.look(skill, f'has no {twin}')
        elif agent == 'claude':
            mine, theirs = ({f[len(p):]: normal(d) for f, d in files.items() if f.startswith(p)} for p in (prefix, names[twin]))
            for label, found in (('the same in both versions', [f for f in mine if mine[f] == theirs.get(f)]),
                                 ('different', [f for f in mine if f in theirs and mine[f] != theirs[f]]),
                                 ('in one version only', sorted(set(mine) ^ set(theirs)))):
                say(f'INFO  {base}: {label}: {", ".join(found) or "nothing"}')


def check_all(report, files, odd, skills, words):
    folders = sorted(f[:-len('/SKILL.md')] for f in files if f.endswith('/SKILL.md'))
    known = {PurePosixPath(folder).name for folder in folders}
    if not folders:
        raise Stop('no skill folders found')
    for skill in sorted(set(skills) - known):
        report.fail(skill, 'no folder with a SKILL.md in this repository')
    chosen = [folder for folder in folders if not skills or PurePosixPath(folder).name in skills]
    check_files(report, files, odd, words)
    for folder in chosen:
        check_skill(report, files, folder)
    check_versions(report, files, folders, {PurePosixPath(folder).name for folder in chosen})
    readme = next((f for f in files if f.lower() == 'readme.md'), None)
    if not readme:
        report.fail('README.md', 'missing')
    else:
        text = decode(files[readme]) or ''
        check_links(report, files, readme, text)
        for skill in sorted(known):
            if not re.search(rf'(?<![\w-]){re.escape(skill)}(?![\w-])', text):
                report.fail(readme, f'does not mention {skill}')
        for skill in sorted(set(re.findall(r'--skill\s+([\w-]+)', text)) - known):
            report.fail(readme, f'installs "{skill}", which is not in this repository')
        for agent in TOOLS:
            if any(agent_of(skill) in (agent, None) for skill in known) and agent not in text.lower():
                report.look(readme, f'does not say how to use the skills in {agent.title()}')
    licences = [f for f in files if re.match(r'(?i)(licen[sc]e|copying)(\.\w+)?$', f)]
    if not licences:
        report.look('LICENSE', 'missing, so others have no clear permission to reuse the skills')
    for name in licences:
        if len(decode(files[name]) or '') < 500:
            report.look(name, 'too short to hold a full licence text')
    return len(chosen)


def finish(report, count):
    print(f'\n{count} skill(s) checked: {report.fails} FAIL, {report.looks} LOOK')
    return 1 if report.fails else 0


def check(args):
    root = args.repo.resolve()
    if not root.is_dir():
        raise Stop(f'not a folder: {root}')
    report, (files, odd) = Report(), load_folder(root)
    count = check_all(report, files, odd, args.skill, args.word)
    both = sorted(set((try_git(root, 'diff', '--name-only', '-z') or '').split('\0')) &
                  set((try_git(root, 'diff', '--cached', '--name-only', '-z') or '').split('\0')) - {''})
    for name in both:
        report.fail(name, 'the staged version differs from the file that was checked; stage it again')
    print('\nOnly the working files were checked. Run "outgoing" on the commits before you publish them.')
    return finish(report, count)


def outgoing(args):
    top = Path(git(args.repo, 'rev-parse', '--show-toplevel').strip())
    report, ref = Report(), published_ref(top, args.to)
    span = [f'{ref}..HEAD'] if ref else ['HEAD']
    print(f'Would be published to {ref or "a new repository"}, from commit {git(top, "rev-parse", "--short", "HEAD").strip()}:')
    if ref and int(git(top, 'rev-list', '--count', f'HEAD..{ref}')):
        report.fail('HEAD', f'lacks {git(top, "rev-list", "--count", f"HEAD..{ref}").strip()} commit(s) from {ref}; bring them in, then review again')
    people, touched = set(), set()
    for entry in git(top, 'log', '--format=%h%x1f%an <%ae>%x1f%cn <%ce>%x1f%s%x1f%B%x1e', *span).split('\x1e'):
        if entry.strip():
            commit, author, committer, subject, message = entry.strip().split('\x1f')
            people |= {author, committer, *re.findall(r'(?im)^[a-z-]+-by:\s*(.+<[^<>\s]+>)\s*$', message)}
            say(f'  commit {commit}  {subject}')
            touched |= set(git(top, 'diff-tree', '-r', '-c', '--root', '--no-commit-id', '--name-only', '-z', commit).split('\0')) - {''}
            check_private(report, f'message of {commit}', message, args.word)
    for person in sorted(people):
        say(f'  by {person}')
        if not SAFE_EMAIL.search(person.rstrip('>').split('<')[-1]):
            report.look(person, 'this name and email become public')
    empty = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'  # git's empty tree
    parts = git(top, 'diff', '--no-renames', '--name-status', '-z', ref or empty, 'HEAD').split('\0')
    changed = dict(zip(parts[1::2], parts[0::2]))
    for name, state in sorted(changed.items()):
        say(f'  {({"A": "new", "D": "removed"}).get(state, "changed"):8}{name}')
    passing_names = sorted(touched - set(changed))
    for name in passing_names:
        say(f'  history {name} (only in earlier commits of this upload, but public all the same)')
    if not changed and not people:
        print('  nothing')
    if args.skill:
        for name in sorted(set(changed) | touched):
            if '/' in name and not set(PurePosixPath(name).parts[:-1]) & set(args.skill) or \
                    '/' not in name and not re.match(r'(?i)(readme|licen[sc]e|copying|\.git(ignore|attributes)$)', name):
                report.look(name, 'outside the chosen skills; make sure that it belongs in this upload')
    print()
    files, odd = load_commit(top, 'HEAD')
    for name in passing_names:
        if name not in files:
            check_private(report, f'file name {name}', name, args.word)
            if JUNK.search(name):
                report.fail(name, 'private, local or generated file in an earlier outgoing commit')
    count = check_all(report, files, odd, args.skill, args.word)
    final = {line.split()[2] for line in git(top, 'ls-tree', '-r', 'HEAD').splitlines()}
    passing = {}
    for line in git(top, '-c', 'core.quotePath=false', 'rev-list', '--objects', 'HEAD', *(['--not', ref] if ref else [])).splitlines():
        sha, _, name = line.partition(' ')
        if name and sha not in final:
            passing[sha] = name
    for sha, data in read_blobs(top, passing).items():
        name = f'{passing[sha]} (in an earlier outgoing commit)'
        text = decode(data)
        if text is None:
            report.look(name, 'not readable as text, so its contents were not checked')
        else:
            check_private(report, name, text, args.word)
    if git(top, 'status', '--porcelain').strip():
        print('NOTE  there are uncommitted changes; they were not checked and would not be published')
    return finish(report, count)


# --- installed and published copies ------------------------------------------------------------------------------

def normal(data):
    """Ignore Windows line endings, but only in text."""
    if b'\0' in data:
        return data
    try:
        data.decode('utf-8')
    except UnicodeDecodeError:
        return data
    return data.replace(b'\r\n', b'\n')


def installed_files(folder):
    names = sorted(p.relative_to(folder).as_posix() for p in folder.rglob('*') if p.is_file())
    return {f: normal((folder / f).read_bytes()) for f in names if not JUNK.search(f)}, [f for f in names if JUNK.search(f)]


def published_files(top, commit, prefix):
    return {f: normal(data) for f, data in load_commit(top, commit, prefix)[0].items()}


def changes(old, new):
    return sorted(f for f in set(old) | set(new) if old.get(f) != new.get(f))


def distance(old, new):
    """Number of lines that differ."""
    total = 0
    for name in changes(old, new):
        before, after = Counter(old.get(name, b'').split(b'\n')), Counter(new.get(name, b'').split(b'\n'))
        total += max(1, sum(((before - after) + (after - before)).values()))
    return total


def hashes(files):
    return {name: hashlib.sha256(data).hexdigest() for name, data in files.items()}


def fingerprint(files):
    return hashlib.sha256(json.dumps(hashes(files), sort_keys=True).encode()).hexdigest()[:12]


def locate(args):
    installed, target = args.installed.resolve(), Path(os.path.abspath(args.published))
    if not (installed / 'SKILL.md').is_file():
        raise Stop(f'no SKILL.md in {installed}')
    home = next((folder for folder in [target, *target.parents] if folder.is_dir()), target)
    top = Path(git(home, 'rev-parse', '--show-toplevel').strip()).resolve()
    real = target.resolve()
    inside = real.relative_to(top) if top in real.parents else None
    if inside is None or target.parents[len(inside.parts) - 1].resolve() != top:
        raise Stop(f'this path is the repository itself, or a link that leads into another one: {target}')
    store = (top / git(top, 'rev-parse', '--git-common-dir').strip()).resolve() / 'skill-publisher.json'
    return installed, real, top, inside.as_posix() + '/', store


def read_records(store):
    if not store.is_file():
        return {}
    try:
        data = json.loads(store.read_text(encoding='utf-8'))
        good = {key: value for key, value in data.items() if isinstance(value, dict) and isinstance(value.get('commit'), str)
                and isinstance(value.get('installed'), dict)}
        if len(good) == len(data):
            return good
    except (ValueError, AttributeError):
        good = {}
    print('NOTE  the record of earlier uploads is damaged, so part of it is ignored')
    return good


def record(args):
    installed, _, top, prefix, store = locate(args)
    ref, (mine, _) = published_ref(top, args.to), installed_files(installed)
    commit = (try_git(top, 'rev-parse', '--verify', '-q', args.commit + '^{commit}') or '').strip()
    if ref is None:
        raise Stop('nothing is published yet, because there is no remote branch')
    if not commit or try_git(top, 'merge-base', '--is-ancestor', commit, ref) is None:
        raise Stop(f'commit {args.commit} is not part of {ref}; push and fetch first')
    if 'SKILL.md' not in published_files(top, commit, prefix):
        raise Stop(f'{prefix} with a SKILL.md is not in commit {args.commit}')
    if fingerprint(mine) != args.reviewed:
        raise Stop('the installed skill is not the one that was reviewed; run compare again and look at what changed')
    records = read_records(store)
    records[prefix] = {'commit': commit, 'installed': hashes(mine)}
    store.write_text(json.dumps(records, indent=1), encoding='utf-8')
    print(f'RECORDED  {prefix} as published in {ref} (kept in .git, never uploaded)')
    return 0


def compare(args):
    installed, target, top, prefix, store = locate(args)
    mine, skipped = installed_files(installed)
    say(f'Installed copy: fingerprint {fingerprint(mine)}')
    if installed == target:
        print('LINKED  the installed skill is this folder of the clone, so editing one edits both; prepare changes in a separate checkout')
    if git(top, 'status', '--porcelain', '--', prefix).strip():
        print('NOTE  the clone has uncommitted changes in this skill')
    if skipped:
        say(f'NOTE  private, local or generated, so not compared: {", ".join(skipped)}')
    if git(top, 'rev-parse', '--is-shallow-repository').strip() == 'true':
        print('NOTE  this clone is shallow, so older versions are missing; "git fetch --unshallow" gets them')
    ref = published_ref(top, args.to)
    if ref is None:
        print('NOTE  no remote branch was found, so nothing is published yet from this clone')
        if try_git(top, 'rev-parse', '--verify', '-q', 'HEAD') is None:
            print('NEW  this skill is not in the repository')
            return 0
        ref = 'HEAD'
    else:
        print(f'Published copy: {ref}')
        if int(git(top, 'rev-list', '--count', f'HEAD..{ref}')):
            print(f'NOTE  this branch lacks commits from {ref}; start new work from {ref}')
        if git(top, 'rev-list', f'{ref}..HEAD', '--', prefix).strip():
            print('NOTE  this clone has commits for this skill that are not uploaded')
    latest = published_files(top, ref, prefix)
    history = [line.split('\t') for line in git(top, 'log', '--format=%h%x09%cs', ref, '--', prefix).splitlines()]
    if not latest:
        shallow = git(top, 'rev-parse', '--is-shallow-repository').strip() == 'true'
        if not history and shallow:
            print('UNCERTAIN  it is not published under this name now, but the missing history may show that it was before')
        elif history:
            print(f'REMOVED  it was published under this name, then removed or renamed in {history[0][0]} ({history[0][1]}); this is not a first upload')
        else:
            print('NEW  this skill has not been published under this name')
        return 0
    if mine == latest:
        print('SAME  the installed and the published copy match')
        return 0
    last = read_records(store).get(prefix)
    before = published_files(top, last['commit'], prefix) if last and try_git(top, 'cat-file', '-e', last['commit']) is not None else None
    if before:
        here, there = changes(last['installed'], hashes(mine)), changes(before, latest)
        state = ('BOTH CHANGED' if there else 'INSTALLED CHANGED') if here else 'REPO NEWER' if there else 'SAME'
        print(f'{state}  since the last recorded upload ({last["commit"][:7]})')
        private = sorted(f for f, value in last['installed'].items() if value != hashes(before).get(f))
        for label, names in (('changed in the installed skill', here), ('changed in the repository', there),
                             ('already different at that upload, perhaps to keep private details out', private)):
            if names:
                say(f'  {label}: {", ".join(names)}')
        return 0
    closest = (distance(latest, mine), *history[0])
    for commit, date in history[1:]:
        older = published_files(top, commit, prefix)
        closest = min(closest, (distance(older, mine), commit, date), key=lambda item: item[0])
        if older == mine:
            print(f'REPO NEWER  the installed skill is exactly the version from {date} ({commit}); publishing it would undo later work')
            return 0
    print('UNCERTAIN  it matches no published version, so nothing shows which copy is newer; read the differences and merge by hand')
    print(f'  closest published version: {closest[1]} ({closest[2]}); a hint for the merge, not proof')
    for name in changes(latest, mine):
        say(f'  {name}: {"only installed" if name not in latest else "only published" if name not in mine else "different"}')
    return 0


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, 'reconfigure'):
            stream.reconfigure(encoding='utf-8', errors='replace')
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest='command', required=True)
    for name in ('check', 'outgoing'):
        one = commands.add_parser(name)
        one.add_argument('repo', type=Path)
        one.add_argument('--skill', action='append', default=[], help='check only this skill (repeatable)')
        one.add_argument('--word', action='append', default=[], help='private word to look for, such as a name (repeatable)')
    for name in ('compare', 'record'):
        two = commands.add_parser(name)
        two.add_argument('installed', type=Path)
        two.add_argument('published', type=Path)
    two.add_argument('--reviewed', required=True, help='fingerprint of the installed copy that compare showed')
    two.add_argument('--commit', required=True, help='the commit that was uploaded')
    for name in ('outgoing', 'compare', 'record'):
        commands.choices[name].add_argument('--to', metavar='REF', help='published branch, such as origin/main')
    args = parser.parse_args()
    try:
        sys.exit({'check': check, 'outgoing': outgoing, 'compare': compare, 'record': record}[args.command](args))
    except Stop as problem:
        say(f'STOPPED  {problem}')
        sys.exit(2)


if __name__ == '__main__':
    main()
