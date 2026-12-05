#!/usr/bin/env node
// check-test-plan.mjs: keeps the feature test plans (docs/**/testing.md) and the test titles in one loop.
// From the organizing-project-tests skill. Copy it to scripts/check-test-plan.mjs, wire it as
// `"t:plan": "node scripts/check-test-plan.mjs"`, and edit SUITES below to match the repo. Nothing else.
//
//   node scripts/check-test-plan.mjs             check everything, exit 1 on any error
//   node scripts/check-test-plan.mjs --summary   also print the derived "Test summary" table and test-case tree per plan
//
// Errors it reports:
//   - a test file that no suite runs, or a test title that does not start with `PREFIX-NN: `
//   - a test file that reads process.env, or imports an `env` object, instead of importing each variable by name
//     from the suite's envalid module
//   - a test file that imports by relative path (`./x`, `../x`) instead of an alias
//   - a test ID that no plan defines, or a test file the plan's Implementation row does not list
//   - a scenario block with a missing or invalid field, or an Implementation path without a test carrying the ID
//   - a scenario missing from the requirement coverage, the test-case tree or the per-level summary counts
// Node 18+, no dependencies.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Every test suite of the repo: which files it runs (repo-relative path) and which plan levels its tests may carry. */
const SUITES = [
  { name: 'backend unit', levels: ['Unit', 'Integration'], match: /^apps\/api\/src\/.+\.unit\.spec\.ts$/ },
  { name: 'backend API', levels: ['API', 'Integration'], match: /^apps\/api\/test\/api\/.+\.api\.spec\.ts$/ },
  // The web app has no src/: tests sit next to the file under test in app/, components/ and lib/.
  { name: 'frontend', levels: ['Unit', 'Integration'], match: /^apps\/web\/(?:app|components|lib)\/.+\.spec\.tsx?$/ },
  { name: 'E2E', levels: ['E2E'], match: /^e2e-testing\/tests\/.+\.spec\.ts$/ },
];
const PLAN_FILE = /^docs\/(?:.+\/)?testing\.md$/;
/** `import { env } from '#test/env'` or `import * as env from '@env'`: the env module is imported as an object. */
const ENV_OBJECT_IMPORT = /import\s*(?:\{[^}]*\benv\b[^}]*\}|\*\s*as\s+\w+)\s*from\s*['"](?:@env|[^'"]*\/env)['"]/g;
/** `from './x'`, `import '../x'`, `import('./x')`: a relative import. */
const RELATIVE_IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]\.{1,2}\//g;
const ROOT = process.env.TEST_PLAN_ROOT ?? join(dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------------------------------------------------------
const LEVELS = ['Unit', 'Integration', 'API', 'E2E'];
const TECHNIQUES = ['ECP', 'BVA', 'STATE', 'CONTRACT', 'INVARIANT'];
const ID = String.raw`[A-Z][A-Z0-9]*(?:-[A-Z][A-Z0-9]*)*-\d+`;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', 'reports', 'playwright-report', 'test-results', '.turbo', '.next']);
const TEST_FILE = /\.(spec|test)\.[cm]?[jt]sx?$/;
// it('…') / test('…') with .only/.skip/.fixme/…, and .each(…)('…') / .each<Row>(…)('…') / .for(…)('…');
// describe/step/extend/hooks are not tests.
const TITLE = /\b(?:it|test)(?:\.(?:only|skip|todo|concurrent|sequential|fixme|fail|fails|slow))*(?:\.(?:each|for)\s*(?:<[\s\S]*?>)?\s*(?:\([\s\S]*?\)|`[\s\S]*?`))?\(\s*(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
const LEADING_ID = new RegExp(`^(${ID})(?:-[a-z])?: \\S`);
const ANY_ID = new RegExp(`\\b${ID}\\b`, 'g');
const SCENARIO_HEADING = new RegExp(`^(?:\\*\\*|#{3,5} )(${ID}): (.+?)(?:\\*\\*)?\\s*$`);
const REQUIRED = ['technique', 'level(s)', 'side', 'priority', 'type', 'implementation'];

const errors = [];
const error = (where, msg) => errors.push(`${where}: ${msg}`);
const posix = (p) => p.split(sep).join('/');
const list = (v) => v.replace(/`/g, '').split(/\s*,\s*/).map((s) => s.trim()).filter(Boolean);
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(posix(relative(ROOT, full)));
  }
  return out;
}

/** `A-3..A-5`, `A-3–A-5` and `A-3 to A-5` in coverage tables count as A-3, A-4, A-5. */
function expandIds(text) {
  const ids = new Set(text.match(ANY_ID) ?? []);
  const range = new RegExp(`(${ID})\\s*(?:\\.\\.|–|—|to)\\s*(${ID})`, 'g');
  for (const [, from, to] of text.matchAll(range)) {
    const [pa, a] = [from.replace(/-\d+$/, ''), Number(from.match(/\d+$/)[0])];
    const [pb, b] = [to.replace(/-\d+$/, ''), Number(to.match(/\d+$/)[0])];
    if (pa === pb && b >= a && b - a < 500) for (let n = a; n <= b; n++) ids.add(`${pa}-${String(n).padStart(String(from.match(/\d+$/)[0]).length, '0')}`);
  }
  return ids;
}

// ---------- plans ----------------------------------------------------------------------------------------------
const files = walk(ROOT);
const scenarios = new Map(); // id -> scenario
const plans = [];

for (const planPath of files.filter((f) => PLAN_FILE.test(f))) {
  const text = readFileSync(join(ROOT, planPath), 'utf8');
  const lines = text.split('\n');
  const plan = { path: planPath, title: (lines.find((l) => l.startsWith('# ')) ?? '# ' + planPath).slice(2).trim(),
    prefixes: new Set(), scenarios: [], tree: null, coverage: null, summary: null };
  plans.push(plan);

  for (const [, p] of text.matchAll(/`([A-Z][A-Z0-9]*(?:-[A-Z][A-Z0-9]*)*)-NN`/g)) plan.prefixes.add(p);
  if (plan.prefixes.size === 0) error(planPath, 'no scenario ID prefix declared (e.g. **Scenario ID prefix:** `CMT-NN`)');

  let section = '';
  let group = '';
  let current = null;
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const where = `${planPath}:${i + 1}`;
    if (line.startsWith('```')) inFence = !inFence;
    if (!inFence && /^## /.test(line)) { section = line.slice(3).toLowerCase(); current = null; continue; }
    if (!inFence && /^### /.test(line)) { group = line.slice(4).trim(); current = null; }

    if (/test case tree|test-case tree/.test(section)) {
      plan.tree ??= [];
      const m = line.match(new RegExp(`(${ID}): .*\\[([^\\]]+)\\]\\s*$`));
      if (inFence && m) plan.tree.push({ id: m[1], levels: list(m[2]), where });
      continue;
    }
    if (/requirement coverage|coverage matrix|traceability/.test(section)) {
      plan.coverage ??= new Set();
      for (const id of expandIds(line)) plan.coverage.add(id);
      continue;
    }
    if (/test summary/.test(section)) {
      plan.summary ??= {};
      const m = line.match(/^\|\s*\**(Unit|Integration|API|E2E|Total[^|]*?)\**\s*\|\s*\**(\d+)\**\s*\|\s*\**(\d+)/);
      if (m) plan.summary[m[1].startsWith('Total') ? 'Total' : m[1]] = { scenarios: Number(m[2]), implemented: Number(m[3]), where };
      continue;
    }

    const heading = line.match(SCENARIO_HEADING);
    if (heading) {
      current = { id: heading[1], title: heading[2].trim(), plan, group, where, fields: {} };
      if (scenarios.has(current.id)) error(where, `${current.id} is already defined at ${scenarios.get(current.id).where}`);
      else scenarios.set(current.id, current);
      plan.scenarios.push(current);
      if (![...plan.prefixes].some((p) => current.id.startsWith(`${p}-`))) error(where, `${current.id} does not use a prefix this plan declares (${[...plan.prefixes].join(', ') || 'none'})`);
      continue;
    }
    const field = current && line.match(/^\|\s*\*\*(.+?)\*\*\s*\|\s*(.*?)\s*\|\s*$/);
    if (field) current.fields[field[1].toLowerCase()] = { value: field[2], where };
  }
}

// ---------- scenario blocks ------------------------------------------------------------------------------------
for (const s of plans.flatMap((p) => p.scenarios)) {
  const at = s.where;
  for (const key of REQUIRED) if (!s.fields[key]) error(at, `${s.id} has no **${key === 'level(s)' ? 'Level(s)' : key[0].toUpperCase() + key.slice(1)}** row`);
  const f = (k) => s.fields[k]?.value ?? '';
  const bad = (k, allowed) => list(f(k)).filter((v) => !allowed.includes(v));
  if (s.fields.technique && (bad('technique', TECHNIQUES).length || !list(f('technique')).length)) error(at, `${s.id} Technique must be one or more of ${TECHNIQUES.join('/')}, got "${f('technique')}"`);
  if (s.fields.side && (bad('side', ['FE', 'BE']).length || !list(f('side')).length)) error(at, `${s.id} Side must be FE and/or BE, got "${f('side')}"`);
  if (s.fields.priority && !['P0', 'P1', 'P2'].includes(f('priority').replace(/`/g, ''))) error(at, `${s.id} Priority must be P0, P1 or P2, got "${f('priority')}"`);
  const type = f('type').replace(/`/g, '');
  if (s.fields.type && !['Positive', 'Negative'].includes(type)) error(at, `${s.id} Type must be Positive or Negative, got "${type}"`);
  if (s.fields.type && (type === 'Negative') !== s.title.startsWith('N. ')) error(at, `${s.id} Type is ${type} but the title ${type === 'Negative' ? 'does not start' : 'starts'} with "N. "`);
  s.levels = s.fields['level(s)'] ? list(f('level(s)')) : [];
  if (s.fields['level(s)'] && (!s.levels.length || bad('level(s)', LEVELS).length)) error(at, `${s.id} Level(s) must be one or more of ${LEVELS.join('/')}, got "${f('level(s)')}"`);

  // Implementation: one entry per level, e.g. `Unit: [path](../../path) · API: _planned_`
  s.impl = new Map(); // level -> [repo-relative test paths]
  if (!s.fields.implementation) continue;
  const planDir = dirname(s.plan.path);
  for (const entry of f('implementation').split(/\s*(?:·|;|<br\s*\/?>)\s*/).filter(Boolean)) {
    const m = entry.match(/^\**_?(Unit|Integration|API|E2E)_?\**\s*:\s*(.*)$/);
    if (!m) { error(at, `${s.id} Implementation entry "${entry}" must start with a level, e.g. "API: [path](…)" or "E2E: _planned_"`); continue; }
    const [, level, rest] = m;
    if (!s.levels.includes(level)) error(at, `${s.id} Implementation lists ${level}, which is not in its Level(s)`);
    if (s.impl.has(level)) error(at, `${s.id} Implementation lists ${level} twice`);
    const targets = [...rest.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)|`([^`]+\.(?:spec|test)\.[cm]?[jt]sx?)(?::\d+)?`/g)].map((t) => t[1] ?? t[2]);
    const paths = [];
    for (const t of targets) {
      const fromPlan = posix(normalize(join(planDir, t)));
      const p = existsSync(join(ROOT, fromPlan)) ? fromPlan : posix(normalize(t));
      if (!existsSync(join(ROOT, p)) || !statSync(join(ROOT, p)).isFile()) { error(at, `${s.id} ${level} → ${t}: no such file`); continue; }
      paths.push(p);
    }
    if (!paths.length && !/planned|blocked|deferred/i.test(rest)) error(at, `${s.id} ${level} entry has neither a test path nor "planned"/"blocked"/"deferred"`);
    s.impl.set(level, paths);
  }
  for (const level of s.levels) if (!s.impl.has(level)) error(at, `${s.id} lists ${level} in Level(s) but has no "${level}: …" entry in Implementation`);
}

// ---------- tests ----------------------------------------------------------------------------------------------
const testsById = new Map(); // id -> Set(file)
for (const file of files.filter((f) => TEST_FILE.test(f))) {
  const suite = SUITES.find((s) => s.match.test(file));
  if (!suite) { error(file, 'no suite runs this file (wrong name or folder, see SUITES)'); continue; }
  const src = readFileSync(join(ROOT, file), 'utf8');
  for (const m of src.matchAll(/\bprocess\.env\b|import\s*\{[^}]*\benv\b[^}]*\}\s*from\s*['"](?:node:)?process['"]/g)) {
    error(`${file}:${lineOf(src, m.index)}`, "reads process.env: import the variable by name from the suite's envalid module (test/env.ts, e2e-testing/env.ts)");
  }
  for (const m of src.matchAll(ENV_OBJECT_IMPORT)) {
    error(`${file}:${lineOf(src, m.index)}`, "imports an `env` object: export each variable by name from the env module and import it as is, e.g. `import { CI } from '#test/env'`");
  }
  for (const m of src.matchAll(RELATIVE_IMPORT)) {
    error(`${file}:${lineOf(src, m.index)}`, 'relative import: use a tsconfig alias (@test/*, @web/*, @env) or a package.json `#…` import');
  }
  for (const m of src.matchAll(TITLE)) {
    const where = `${file}:${lineOf(src, m.index)}`;
    const title = m[2];
    const lead = title.match(LEADING_ID);
    if (!lead) { error(where, `test title must start with "PREFIX-NN: " (got "${title.slice(0, 60)}")`); continue; }
    const id = lead[1];
    if (!testsById.has(id)) testsById.set(id, new Set());
    testsById.get(id).add(file);
    const s = scenarios.get(id);
    if (!s) { error(where, `${id} is not defined in any docs/**/testing.md`); continue; }
    const listed = [...s.impl.entries()].filter(([, paths]) => paths.includes(file)).map(([level]) => level);
    if (!listed.length) error(where, `${id} test is not listed in the Implementation row of ${s.where} (add "${suite.levels.join('/')}: [${file.split('/').pop()}](…)")`);
    for (const level of listed) if (!suite.levels.includes(level)) error(where, `${id} is listed under ${level}, but the ${suite.name} suite only carries ${suite.levels.join('/')}`);
  }
}
for (const s of plans.flatMap((p) => p.scenarios)) {
  for (const [level, paths] of s.impl) for (const p of paths) {
    if (!testsById.get(s.id)?.has(p)) error(s.where, `${s.id} ${level} → ${p} has no test titled "${s.id}: …"`);
  }
}

// ---------- derived views: coverage, tree, summary --------------------------------------------------------------
function derive(plan) {
  const rows = Object.fromEntries(LEVELS.map((l) => [l, { scenarios: 0, implemented: 0 }]));
  let done = 0;
  for (const s of plan.scenarios) {
    for (const l of s.levels) { rows[l].scenarios++; if (s.impl.get(l)?.length) rows[l].implemented++; }
    if (s.levels.length && s.levels.every((l) => s.impl.get(l)?.length)) done++;
  }
  rows.Total = { scenarios: plan.scenarios.length, implemented: done };
  return rows;
}

for (const plan of plans) {
  const ids = plan.scenarios.map((s) => s.id);
  if (!ids.length) { error(plan.path, 'no scenario blocks found (heading line "**PREFIX-NN: title**" followed by a field table)'); continue; }

  if (!plan.coverage) error(plan.path, 'no "## Requirement coverage" section');
  else for (const id of ids) if (!plan.coverage.has(id)) error(plan.path, `${id} is not mapped to any requirement in "Requirement coverage"`);

  if (!plan.tree) error(plan.path, 'no "## Test case tree" section');
  else {
    const leaves = new Map(plan.tree.map((t) => [t.id, t]));
    for (const s of plan.scenarios) {
      const leaf = leaves.get(s.id);
      if (!leaf) error(plan.path, `${s.id} is missing from the test case tree`);
      else if (leaf.levels.join(', ') !== s.levels.join(', ')) error(leaf.where, `${s.id} tree leaf says [${leaf.levels.join(', ')}], the scenario says [${s.levels.join(', ')}]`);
    }
    for (const t of plan.tree) if (!ids.includes(t.id)) error(t.where, `${t.id} is in the tree but has no scenario block`);
  }

  const want = derive(plan);
  if (!plan.summary) error(plan.path, 'no "## Test summary" table (Level | Scenarios | Implemented)');
  else for (const [level, w] of Object.entries(want)) {
    const got = plan.summary[level];
    if (!got && (w.scenarios || level === 'Total')) error(plan.path, `Test summary has no ${level} row (expected ${w.scenarios} | ${w.implemented})`);
    else if (got && (got.scenarios !== w.scenarios || got.implemented !== w.implemented)) error(got.where, `Test summary ${level} says ${got.scenarios} | ${got.implemented}, the catalog gives ${w.scenarios} | ${w.implemented}`);
  }
}

// ---------- output ---------------------------------------------------------------------------------------------
if (process.argv.includes('--summary')) {
  for (const plan of plans) {
    const rows = derive(plan);
    const pct = (r) => (r.scenarios ? ` (${Math.round((100 * r.implemented) / r.scenarios)}%)` : '');
    console.log(`\n${plan.path}\n\n| Level | Scenarios | Implemented |\n|---|---|---|`);
    for (const l of LEVELS) if (rows[l].scenarios) console.log(`| ${l} | ${rows[l].scenarios} | ${rows[l].implemented}${pct(rows[l])} |`);
    console.log(`| **Total** | **${rows.Total.scenarios}** | **${rows.Total.implemented}${pct(rows.Total)}** |\n\n\`\`\`\n${plan.title.replace(/\s*[—-]\s*Test Plan$/i, '')}`);
    const groups = [...new Set(plan.scenarios.map((s) => s.group))];
    groups.forEach((g, gi) => {
      const last = gi === groups.length - 1;
      console.log(`${last ? '└──' : '├──'} ${g || '(no group)'}`);
      const items = plan.scenarios.filter((s) => s.group === g);
      items.forEach((s, si) => console.log(`${last ? '    ' : '│   '}${si === items.length - 1 ? '└──' : '├──'} ${s.id}: ${s.title} [${s.levels.join(', ')}]`));
    });
    console.log('```');
  }
}

for (const e of errors) console.error(`ERROR ${e}`);
const total = plans.reduce((n, p) => n + p.scenarios.length, 0);
const done = plans.reduce((n, p) => n + derive(p).Total.implemented, 0);
console.log(`${errors.length ? 'FAIL' : 'OK'}: ${plans.length} plan(s), ${total} scenarios, ${done} fully implemented, ${testsById.size} IDs in tests, ${errors.length} error(s)`);
process.exit(errors.length ? 1 : 0);
