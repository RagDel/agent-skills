#!/usr/bin/env node
// Shows the global skills of Claude Code and Codex, also the ones that are switched off, and adds
// switched-off ones to the current project only, for the app that runs it (or the one after --only).
// It never changes anything global and never overwrites a skill. Needs Node.js 20.12 or newer.
//   node skills.mjs list [text] [--project <folder>]
//   node skills.mjs add <name> [<name> ...] [--only claude|codex] [--project <folder>]
//
// Codex switches a skill off by the path of its SKILL.md, so a copy in the project is on: `add` copies the folder.
// Claude Code switches it off by name, so a copy would stay hidden: `add` sets "on" in .claude/settings.local.json.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const HOME = os.homedir();
const CODEX = process.env.CODEX_HOME || path.join(HOME, '.codex');
const CLAUDE = process.env.CLAUDE_CONFIG_DIR || path.join(HOME, '.claude');
const SOURCES = { claude: [path.join(CLAUDE, 'skills')], codex: [path.join(CODEX, 'skills'), path.join(HOME, '.agents', 'skills')] };
const LABEL = { claude: 'Claude', codex: 'Codex' };

const git = (cwd, ...args) => spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
const read = (p) => { try { return fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
const stop = (text) => { console.error(text); process.exit(1); };
const real = (p) => (fs.existsSync(p) ? fs.realpathSync.native(p) : p);
const within = (p, base) => [base, real(base)].some((b) => same(p, b) || p.toLowerCase().startsWith(`${b}${path.sep}`.toLowerCase()));
// The app that runs this copy of the script, by the folder it is installed in. That folder can be a link into the other app's
// folder, so the path it was started with counts first. Skills that only the other app has are not offered.
const appOf = (dir) => Object.keys(SOURCES).find((tool) => SOURCES[tool].some((base) => within(dir, base)));
const APP = appOf(path.dirname(path.resolve(process.argv[1]))) ?? appOf(real(import.meta.dirname));
const OTHER = { claude: 'codex', codex: 'claude' }[APP];

const [command, ...rest] = process.argv.slice(2);
const option = (name) => { const at = rest.indexOf(name); return at < 0 ? undefined : rest.splice(at, 2)[1] ?? ''; };
const only = option('--only') ?? APP; const chosen = option('--project');
if (only !== undefined && !SOURCES[only]) stop('--only needs claude or codex.');
if (chosen !== undefined && !(chosen && fs.statSync(chosen, { throwIfNoEntry: false })?.isDirectory())) stop(`--project needs a folder that exists${chosen ? `, and this one does not: ${path.resolve(chosen)}` : ''}. Nothing was changed.`);

/** The folder that the session belongs to, from the app's own record of the session, or null when that is not certain.
 *  The shell's folder does not count: an agent moves it with cd, and the app does not look there for skills. */
function sessionFolder() {
  const id = process.env[APP === 'codex' ? 'CODEX_THREAD_ID' : 'CLAUDE_CODE_SESSION_ID'];
  if (!APP || !/^[\w-]+$/.test(id ?? '')) return null;
  let found = [];
  try {
    if (APP === 'codex') { // sessions/<year>/<month>/<day>/rollout-<time>-<id>.jsonl: the last folder that was set
      const base = path.join(CODEX, 'sessions'); const file = fs.readdirSync(base, { recursive: true }).find((f) => f.endsWith(`-${id}.jsonl`));
      const set = read(path.join(base, file)).split('\n').filter((l) => /"type":"(session_meta|turn_context)"/.test(l.slice(0, 200)));
      found = set.map((l) => JSON.parse(l).payload.cwd).filter(Boolean).slice(-1);
    } else { // projects/<the session's folder, with a dash for every other character than a-z and 0-9>/<id>.jsonl
      const base = path.join(CLAUDE, 'projects'); const coded = (p) => p.replace(/[^a-z0-9]/gi, '-').slice(0, 200).toLowerCase();
      for (const dir of fs.readdirSync(base).filter((d) => fs.existsSync(path.join(base, d, `${id}.jsonl`)))) {
        for (const m of read(path.join(base, dir, `${id}.jsonl`)).matchAll(/"cwd":("(?:[^"\\]|\\.)*")/g)) {
          const p = JSON.parse(m[1]); if (coded(p) === dir.slice(0, 200).toLowerCase() && !found.some((x) => same(x, p))) found.push(p);
        }
      }
    }
  } catch { return null; }
  return found.length === 1 && fs.statSync(found[0], { throwIfNoEntry: false })?.isDirectory() ? real(found[0]) : null;
}

const HERE = fs.realpathSync.native(process.cwd());
const SESSION = sessionFolder();
const START = chosen ? fs.realpathSync.native(chosen) : SESSION ?? HERE;
const top = git(START, 'rev-parse', '--show-toplevel');
const inGit = top.status === 0;
if (!inGit) for (let d = START; ; d = path.dirname(d)) { // a Git project that Git cannot read now is not a plain folder
  if (fs.existsSync(path.join(d, '.git'))) stop(`${d} is a Git project, but Git does not answer: ${(top.error?.message ?? top.stderr).trim()}\nNothing was changed.`);
  if (d === path.dirname(d)) break;
}
// Codex looks for skills up to the top of the Git project. Claude Code reads settings.local.json in the session's own folder only.
const TOP = inGit ? fs.realpathSync.native(path.resolve(top.stdout.trim())) : START;
const ROOT = APP === 'claude' && (chosen || SESSION) ? START : TOP;
const COPIES = path.join(TOP, '.agents', 'skills');
const LOCAL = path.join(ROOT, '.claude', 'settings.local.json');
const inTop = (p) => path.relative(TOP, p).replaceAll('\\', '/');

/** Names the project, and says when it is not certain or not where the command ran. */
function showProject() {
  console.log(`Project: ${ROOT}`);
  if (chosen) { if (SESSION && !same(SESSION, START)) console.log(`NOTE: This session belongs to another folder, ${SESSION}. What is added here does not show up in this session.`); }
  else if (!SESSION) console.log('NOT CERTAIN: The folder of this session was not found, so the folder where this command ran was used. If the session belongs to another folder, run this again with --project "<that folder>".');
  else if (!same(HERE, SESSION)) console.log(`NOTE: This command ran in ${HERE}, but the session belongs to the project above, so that one is used.`);
}

function readJson(file) {
  const text = read(file);
  if (text === null || !text.trim()) return {};
  try { return JSON.parse(text); } catch (e) { return stop(`${file} is not valid JSON (${e.message}). Nothing was changed.`); }
}

/** The [[skills.config]] entries of Codex: [{ path, name, enabled }]. */
function codexSwitches() {
  const out = []; let entry = null;
  for (const line of (read(path.join(CODEX, 'config.toml')) ?? '').split(/\r?\n/)) {
    if (/^\s*\[/.test(line)) { entry = /^\s*\[\[\s*skills\.config\s*\]\]/.test(line) ? {} : null; if (entry) out.push(entry); continue; }
    const m = entry && /^\s*(path|name|enabled)\s*=\s*(?:'([^']*)'|("(?:[^"\\]|\\.)*")|(true|false))/.exec(line);
    if (m) entry[m[1]] = m[2] ?? (m[3] ? JSON.parse(m[3]) : m[4] === 'true');
  }
  return out;
}

function description(file) {
  const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(read(file) ?? '')?.[1] ?? '';
  const m = /^description:[ \t]*(.*(?:\r?\n[ \t]+.*)*)/m.exec(head);
  const text = (m?.[1] ?? '').replace(/^[>|][+-]?\s/, '').replace(/\s+/g, ' ').trim().replace(/^(["'])(.*)\1$/, '$2');
  return text;
}

/** The first sentence, cut when it is long. */
function short(text) {
  const first = /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;
  return first.length > 150 ? `${first.slice(0, 147)}...` : first;
}

/** name -> { claude: { dir, state }, codex: { dir, state } }. state: on, off (globally), project (added here). */
function readSkills() {
  const switches = codexSwitches(); const all = new Map();
  const global = readJson(path.join(CLAUDE, 'settings.json')).skillOverrides ?? {};
  const here = { ...readJson(path.join(ROOT, '.claude', 'settings.json')).skillOverrides, ...readJson(LOCAL).skillOverrides };
  for (const tool of ['claude', 'codex']) for (const base of SOURCES[tool]) {
    if (!fs.existsSync(base)) continue;
    for (const name of fs.readdirSync(base)) {
      const dir = path.join(base, name); const file = path.join(dir, 'SKILL.md');
      if (name.startsWith('.') || !fs.existsSync(file)) continue;
      let state = 'on'; let byName = false;
      if (tool === 'claude') { if (global[name] === 'off') state = 'off'; if (here[name]) state = here[name] === 'off' ? 'off' : state === 'off' ? 'project' : 'on'; } else {
        for (const s of switches) if (s.name === name || (s.path && same(s.path, file))) { state = s.enabled === false ? 'off' : 'on'; byName = s.name === name; }
        if (state === 'off' && fs.existsSync(path.join(COPIES, name))) state = 'project';
      }
      const entry = all.get(name) ?? all.set(name, {}).get(name);
      if (!entry[tool] || (entry[tool].state === 'off' && state !== 'off')) entry[tool] = { dir, state, byName };
    }
  }
  return new Map([...all].sort(([a], [b]) => a.localeCompare(b)));
}

/** Shows what matters in the app that runs this: what can be added, what was added, what is on already. */
function list(text = '') {
  const groups = { off: [], project: [], on: [], other: [] };
  for (const [name, e] of readSkills()) {
    const about = description(path.join((e[APP] ?? e.codex ?? e.claude).dir, 'SKILL.md'));
    if (!`${name} ${about}`.toLowerCase().includes(text.toLowerCase())) continue;
    const states = (APP ? [APP] : ['claude', 'codex']).map((tool) => e[tool]?.state);
    groups[APP && !e[APP] ? 'other' : states.includes('off') ? 'off' : states.includes('project') ? 'project' : 'on'].push({ name, about });
  }
  const line = (title, g) => { if (g.length) console.log(`\n${title}: ${g.map((x) => x.name).join(', ')}`); };
  showProject();
  console.log(`\n${groups.off.length ? 'CAN BE ADDED:' : `NOTHING TO ADD${text ? ` for "${text}"` : ''}`}`);
  groups.off.forEach(({ name, about }, i) => console.log(`${i + 1}. ${name}: ${short(about)}`));
  line('ADDED TO THIS PROJECT', groups.project);
  line('ALREADY ON', groups.on);
  if (text) line(`ONLY FOR ${LABEL[OTHER]}, cannot be added from ${LABEL[APP]}`, groups.other); // only for who searches for one
}

/** Keeps a path of this project out of commits, on this PC only. */
function hide(rel) {
  if (!inGit) return;
  const r = git(TOP, 'rev-parse', '--git-path', 'info/exclude');
  if (r.status !== 0) stop(`Git does not answer: ${r.stderr}`);
  const file = path.resolve(TOP, r.stdout.trim()); const text = read(file) ?? '';
  if (text.split(/\r?\n/).includes(`/${rel}`)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, `${text && !text.endsWith('\n') ? '\n' : ''}/${rel}\n`);
}

/** Says which of the added files Git sees all the same, for example because of a rule in .gitignore. */
function warn(rel) {
  if (!inGit) return;
  const r = git(TOP, '-c', 'core.quotePath=false', 'ls-files', '--cached', '--others', '--exclude-standard', '--', rel);
  if (r.status !== 0) console.log(`  WARNING: Git could not say whether it ignores ${rel}. Check git status before you commit.`);
  else if (r.stdout.trim()) console.log(`  WARNING: Git sees these files, so they can end up in a commit:\n${r.stdout.trimEnd().split('\n').map((l) => `    ${l}`).join('\n')}`);
}

const isLink = (p) => { const s = fs.lstatSync(p, { throwIfNoEntry: false }); return !!s && (s.isSymbolicLink() || (s.isFile() && s.nlink > 1)); };
const linkIn = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).find((e) => e.isSymbolicLink());

/** Both return the reason when the skill could not be added, and nothing when it was. */
function addCodex(name, skill) {
  if (skill.byName) return 'It is switched off by name in config.toml, so a copy would stay off too.';
  const dest = path.join(COPIES, name);
  const link = linkIn(skill.dir);
  if (link) return `The skill contains a link to another place: ${path.join(link.parentPath, link.name)}`;
  hide(`.agents/skills/${name}/`);
  fs.mkdirSync(COPIES, { recursive: true });
  fs.mkdirSync(dest); // fails when it is there already, so nothing is ever overwritten
  try { fs.cpSync(fs.realpathSync(skill.dir), dest, { recursive: true, filter: (p) => path.basename(p) !== '.git' }); } catch (e) { fs.rmSync(dest, { recursive: true, force: true }); throw e; }
  return null;
}

function addClaude(name) {
  const settings = readJson(LOCAL);
  hide(inTop(LOCAL));
  fs.mkdirSync(path.dirname(LOCAL), { recursive: true });
  fs.writeFileSync(LOCAL, `${JSON.stringify({ ...settings, skillOverrides: { ...settings.skillOverrides, [name]: 'on' } }, null, 2)}\n`);
  return null;
}

function add(names, only) {
  if ([ROOT, TOP].some((dir) => same(dir, real(HOME)) || [CLAUDE, CODEX, path.join(HOME, '.agents'), ...SOURCES.codex, ...SOURCES.claude].some((base) => within(dir, base)))) stop('This is your home folder or a global skill folder, not a project. Nothing was changed.');
  const linked = [path.dirname(COPIES), COPIES, path.dirname(LOCAL), LOCAL].find(isLink);
  if (linked) stop(`${linked} is a link to another place, so this could change something outside the project. Nothing was changed.`);
  const all = readSkills(); const unknown = names.filter((n) => !all.has(n));
  if (unknown.length) stop(`There is no global skill called: ${unknown.join(', ')}. Nothing was changed. Run list to see the names.`);
  const foreign = names.filter((n) => APP && !all.get(n)[APP]);
  if (foreign.length) stop(`Only for ${LABEL[OTHER]}, not adapted for ${LABEL[APP]} yet: ${foreign.join(', ')}. Nothing was changed. To use it in ${LABEL[OTHER]}, add it from there.`);
  let added = false;
  showProject();
  for (const name of new Set(names)) {
    const tools = ['claude', 'codex'].filter((tool) => all.get(name)[tool] && (!only || only === tool));
    if (!tools.length) { console.log(`${name}: NOT ADDED. ${LABEL[only]} does not have it.`); continue; }
    const off = tools.filter((tool) => all.get(name)[tool].state === 'off');
    if (!off.length) console.log(`${name}: already on here, left as it is`);
    const done = off.filter((tool) => {
      const problem = tool === 'codex' ? addCodex(name, all.get(name).codex) : addClaude(name);
      if (problem) console.log(`${name}: NOT ADDED for ${LABEL[tool]}. ${problem}`);
      return !problem;
    });
    if (done.length) { added = true; console.log(`${name}: added for ${done.map((tool) => LABEL[tool]).join(' and ')}`); }
    for (const tool of done) warn(tool === 'codex' ? `.agents/skills/${name}` : inTop(LOCAL));
  }
  if (added) console.log('It can take a few seconds until a skill shows up. If it does not, start a new session in the project above.');
}

if (command === 'list') list(rest.join(' '));
else if (command === 'add' && rest.length) add(rest, only);
else stop('Usage: skills.mjs list [text]   or   skills.mjs add <name> [<name> ...] [--only claude|codex]   Both take --project <folder>.');
