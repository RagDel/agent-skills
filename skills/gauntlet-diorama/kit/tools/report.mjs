// Writes the run report, one page for whoever improves the skill: "Run reports/<Name>.md" beside the project folder, or in the folder "Other" next to "Dioramas" if the reports are there. It stays on this PC.
// Time and tokens come from the session logs of Claude Code or Codex. Usage: node tools/report.mjs   once, when all is finished: measures, then prints what to answer
//   node tools/report.mjs --later="<what U asked for>"   after a later change: adds one line. For old runs: --project= --session= --from= --until= --out=
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import readline from 'node:readline';
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || true]; })), ROOT = path.resolve(opt.project ?? path.join(import.meta.dirname, '..')), read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const ENV = JSON.parse(read(path.join(ROOT, 'tools/env.json')) || '{}'), run = ENV.run ?? {}, HOME = os.homedir(), OUT = path.resolve(opt.out ?? ['../Run reports', '../../Other/Run reports'].map((d) => path.join(ROOT, d)).find((d) => fs.existsSync(d)) ?? path.join(ROOT, '../Run reports')), file = path.join(OUT, path.basename(ROOT) + '.md'), old = read(file);
const ids = [...new Set([opt.session ?? process.env.CLAUDE_CODE_SESSION_ID ?? process.env.CODEX_THREAD_ID, !opt.session && run.session].filter(Boolean))], ms = (t) => new Date(t).getTime(), stamps = [...old.matchAll(/until (\d{4}-\d\d-\d\dT[\d:.]+Z)/g)];
const until = opt.until ? ms(opt.until) : Date.now(), from = opt.later && stamps.length ? ms(stamps.at(-1)[1]) : ms(opt.from ?? run.at ?? fs.statSync(ROOT).birthtime);

// One log = one agent: when it worked, when it got an order, and its tokens: new ones (read for the first time or written) and those read again from the cache.
const list = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } }, lines = (f) => readline.createInterface({ input: fs.createReadStream(f), crlfDelay: Infinity });
async function claude(f, name, critic) {
  const a = { app: 'Claude', name, critic, at: [], orders: [], use: new Map() };
  for await (const l of lines(f)) {
    if (!l.includes('"type":"assistant"') && !l.includes('"type":"user"')) continue; let o; try { o = JSON.parse(l); } catch { continue; } const t = ms(o.timestamp), m = o.message; if (!t || !m || !['user', 'assistant'].includes(o.type)) continue; a.at.push(t);
    if (m.usage) { const u = m.usage; a.use.set(m.id, [a.use.get(m.id)?.[0] ?? t, (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.output_tokens ?? 0), u.cache_read_input_tokens ?? 0]); }
    else if (typeof m.content === 'string' && !/^(<system-reminder>|<task-notification>|\[Image: |This session is being continued)/.test(m.content)) a.orders.push(t);
  } return a;
}
async function codex(f, name) {
  const a = { app: 'Codex', name, at: [], orders: [], use: new Map() }; let last = [0, 0];
  for await (const l of lines(f)) {
    const t = ms(l.match(/"timestamp":"([^"]+)"/)?.[1]); if (!t) continue; a.at.push(t); if (l.includes('"type":"task_started"')) a.orders.push(t); if (!l.includes('"type":"token_count"')) continue;
    let u; try { u = JSON.parse(l).payload.info?.total_token_usage; } catch { } if (!u) continue; const now = [u.total_tokens - u.cached_input_tokens, u.cached_input_tokens]; if (now[0] + now[1] > last[0] + last[1]) a.use.set(t, [t, now[0] - last[0], now[1] - last[1]]); last = now;
  } return a;
}
const main = [], helpers = [], isCritic = (n) => !/build|repair/i.test(n) && /critic|fault|judge|verdict|old or new/i.test(n);
const base = path.join(process.env.CLAUDE_CONFIG_DIR ?? path.join(HOME, '.claude'), 'projects'), sessions = path.join(process.env.CODEX_HOME ?? path.join(HOME, '.codex'), 'sessions');
for (const id of ids) for (const d of list(base)) {
  const f = path.join(base, d.name, id + '.jsonl'), sub = path.join(base, d.name, id, 'subagents'); if (fs.existsSync(f)) main.push(await claude(f, 'main'));
  for (const s of list(sub)) if (s.name.endsWith('.jsonl')) { const m = JSON.parse(read(path.join(sub, s.name.replace('.jsonl', '.meta.json'))) || '{}'), n = m.description ?? s.name; helpers.push(await claude(path.join(sub, s.name), n, m.agentType === 'gauntlet-critic' || isCritic(n))); }
}
if (!main.length) {
  const logs = []; for (const e of fs.existsSync(sessions) ? fs.readdirSync(sessions, { recursive: true }) : []) { const f = path.join(sessions, e); if (!e.endsWith('.jsonl') || (!ids.some((id) => e.includes(id)) && fs.statSync(f).mtimeMs < from - 864e5)) continue; /* Windows shows the old time of a file that is still open */ for await (const l of lines(f)) { try { const p = JSON.parse(l).payload; logs.push({ f, id: p.id, cwd: p.cwd, by: p.source?.subagent?.thread_spawn, t: fs.statSync(f).mtimeMs }); } catch { } break; } }
  // Without an id: the session that worked last in the folder that holds this project.
  if (!ids.length) { const m = logs.filter((l) => !l.by && l.cwd && [path.dirname(ROOT), ...(path.basename(path.dirname(ROOT)) === 'Dioramas' ? [path.join(ROOT, '../..')] : [])].includes(path.resolve(l.cwd))).sort((a, b) => b.t - a.t)[0]; if (m) ids.push(m.id); }
  for (const l of logs) if (ids.includes(l.id)) main.push(await codex(l.f, 'main')); else if (ids.includes(l.by?.parent_thread_id)) { const n = path.posix.basename(l.by.agent_path ?? l.by.agent_nickname ?? 'helper').replaceAll('_', ' '); helpers.push({ ...await codex(l.f, n), critic: isCritic(n) }); }
}

// Adding up. Pauses of more than 20 minutes in which nobody worked, such as waiting for U, don't count as work.
const within = (a, b) => (t) => t >= a && t <= b, sum = (as, a, b) => as.flatMap((x) => [...x.use.values()]).filter((u) => within(a, b)(u[0])).reduce((s, u) => [s[0] + u[1], s[1] + u[2]], [0, 0]);
const work = (as, a, b) => { const t = as.flatMap((x) => x.at).filter(within(a, b)).sort((x, y) => x - y); let s = 0; for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] < 12e5) s += t[i] - t[i - 1]; return s; };
const min = (x) => Math.round(x / 6e4), tok = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : Math.round(n / 1e3) + ' k'), all = [...main, ...helpers], iso = new Date(until).toISOString(), day = iso.slice(0, 10), known = main.length ? '' : 'NOT MEASURED: the log of this session was not found. ';
if (opt.later) {
  if (!old) throw new Error('there is no report yet: run node tools/report.mjs first'); const [n] = sum(all, from, until);
  fs.writeFileSync(file, `${old.trimEnd()}\n- ${day}: ${String(opt.later).replace(/\s+/g, ' ')} (${known || `${min(work(all, from, until))} min, ${tok(n)} new tokens; `}until ${iso})\n`); console.log('added to ' + file); process.exit();
}
const rows = [], row = (what, a, m, u) => rows.push(`| ${what} | ${a} | ${m} | ${tok(u[0])} | ${tok(u[1])} |`), groups = { 'Main agent': [0, 0, 0], Building: [0, 0, 0], 'Repairs after a round': [0, 0, 0], Critics: [0, 0, 0] }, add = (g, m, u) => { const s = groups[g]; s[0] += m; s[1] += u[0]; s[2] += u[1]; };
const jobs = helpers.flatMap((h) => { const at = h.at.filter(within(from, until)); if (!at.length || h.at[0] < from) return []; const o = h.orders.filter((t, i) => within(from, until)(t) && (!i || t - h.orders[0] > 5e3)); if (!o.length) o.push(at[0]); return o.map((t, i) => { const end = (o[i + 1] ?? until + 1) - 1; return { h, i, t, end: h.at.filter(within(t, end)).reduce((x, y) => Math.max(x, y), t), m: work([h], t, end), u: sum([h], t, end) }; }); }).sort((a, b) => a.t - b.t);
const first = jobs.find((j) => !j.h.critic)?.t ?? until, last = Math.max(first, ...jobs.map((j) => j.end)), froze = list(path.join(ROOT, 'gauntlet/run/revisions')).filter((d) => /^r\d+$/.test(d.name)).map((d) => fs.statSync(path.join(ROOT, 'gauntlet/run/revisions', d.name)).birthtimeMs).filter((t) => t <= until), rounds = {}, builders = {}, stage = (t) => froze.filter((x) => x < t).length;
for (const [what, a, b] of [['Main agent: plan and frame', from, first - 1], ['Main agent: beside the helpers', first, last], ['Main agent: after the last helper', last + 1, until]]) { const m = work(main, a, b), u = sum(main, a, b); row(what, min(a - from), min(m), u); add('Main agent', m, u); }
for (const j of jobs) {
  const n = j.h.critic || j.i || /repair/i.test(j.h.name) ? stage(j.t) : 0, r = j.h.critic ? (rounds[n] ??= { n: 0, t: j.t, m: 0, u: [0, 0] }) : (builders[j.h.name + (n ? `: repairs after r${n}` : '')] ??= { t: j.t, m: 0, u: [0, 0] }); r.n++; r.m += j.m; r.u = [r.u[0] + j.u[0], r.u[1] + j.u[1]]; add(j.h.critic ? 'Critics' : n ? 'Repairs after a round' : 'Building', j.m, j.u);
}
for (const [what, r] of [...Object.entries(builders), ...Object.entries(rounds).map(([n, r]) => [`Critics ${+n ? 'on r' + n : 'before r1'}: ${r.n}`, r])]) row(what, min(r.t - from), min(r.m), r.u);
const total = sum(all, from, until), tests = read(path.join(ROOT, 'gauntlet/run/tests/times.txt')).trim(), measured = `Measured ${day}, until ${iso}. ${known}Skill version ${run.skill ?? 'unknown'}. Keywords: ${['quick', 'world', 'cinematic', 'drive'].filter((k) => ENV[k]).join(', ') || 'none'}. Earshot: ${run.earshot ?? 'unknown'}. Frozen revisions: ${froze.length}. App: ${main[0]?.app ?? 'unknown'}.

**${(work(all, from, until) / 36e5).toFixed(1)} hours of work, ${tok(total[0])} new tokens** (and ${tok(total[1])} read again from the cache, which is much cheaper).

| Kind of work | Minutes, added up | New tokens | Read again |
|---|---|---|---|
${Object.entries(groups).map(([g, s]) => `| ${g} | ${min(s[0])} | ${tok(s[1])} | ${tok(s[2])} |`).join('\n')}

| Step | Began at minute | Minutes | New tokens | Read again |
|---|---|---|---|---|
${rows.join('\n')}
${tests ? '\nTests:\n' + tests.split('\n').map((l) => '- ' + l).join('\n') + '\n' : ''}`;
const answers = `## Answers

1. What cost the most time or tokens without making the result better? …
2. Which critic remarks led to a visible improvement, and which were wrong or useless? …
3. What in the skill or kit was unclear, missing or broken, and what did you do instead? …
4. Which one change to the skill would help most? …

## What U asked for after the run
`;
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(file, `# ${path.basename(ROOT)}\n\n${measured}\n${old.includes('## Answers') ? old.slice(old.indexOf('## Answers')) : answers}`); console.log(`${known}Written: ${file}\nNow replace each … under "Answers" with one honest line: facts from this run, no praise.`);
