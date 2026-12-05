// Writes a JUnit report as a table of tests to the GitHub Actions job summary, so each test's result shows on the run
// page instead of only inside a step's log. A test whose scenario has a "Known defect" row in its plan
// (docs/**/testing.md) is marked as such: it passes because it is expected to fail (it.fails / test.fail).
//
//   node scripts/junit-summary.mjs <junit.xml> <title>
//
// Appends to $GITHUB_STEP_SUMMARY, or prints to stdout outside Actions. Never fails the job. Node 18+, no dependencies.

import { appendFileSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [junitPath, title = 'Tests'] = process.argv.slice(2);
const out = (text) => (process.env.GITHUB_STEP_SUMMARY ? appendFileSync(process.env.GITHUB_STEP_SUMMARY, text) : process.stdout.write(text));

const ID = /^([A-Z][A-Z0-9]*(?:-[A-Z][A-Z0-9]*)*-\d+)(?:-[a-z])?: /;
const decode = (s) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const cell = (s) => s.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();

/** Scenario IDs whose plan block carries a "Known defect" row. */
function knownDefects() {
  const ids = new Set();
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name === 'testing.md') {
        let current = null;
        for (const line of readFileSync(path, 'utf8').split('\n')) {
          const heading = line.match(/^\*\*([A-Z][A-Z0-9-]*-\d+): /);
          if (heading) current = heading[1];
          else if (current && /^\|\s*\*\*Known defect\*\*/.test(line)) ids.add(current);
        }
      }
    }
  };
  if (existsSync(join(ROOT, 'docs'))) walk(join(ROOT, 'docs'));
  return ids;
}

if (!junitPath || !existsSync(junitPath)) {
  out(`### ${title}\n\nNo JUnit report at \`${junitPath}\`: the tests did not run.\n\n`);
  process.exit(0);
}

const defects = knownDefects();
const xml = readFileSync(junitPath, 'utf8');
const rows = [];
const counts = { passed: 0, failed: 0, skipped: 0, defect: 0 };

for (const m of xml.matchAll(/<testcase\b([^>]*?)(\/>|>([\s\S]*?)<\/testcase>)/g)) {
  const attrs = Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map(([, k, v]) => [k, decode(v)]));
  const body = m[3] ?? '';
  const name = attrs.name.split(' > ').pop();
  const id = name.match(ID)?.[1] ?? '';
  const where = attrs.classname ?? '';
  const time = attrs.time ? `${Number(attrs.time).toFixed(2)} s` : '';
  let status;
  if (/<(failure|error)\b/.test(body)) { status = '❌ failed'; counts.failed++; }
  else if (/<skipped\b/.test(body)) { status = '⏭️ skipped'; counts.skipped++; }
  else if (defects.has(id)) { status = '⚠️ known defect'; counts.defect++; }
  else { status = '✅ passed'; counts.passed++; }
  rows.push(`| ${status} | ${cell(id)} | ${cell(name.replace(ID, ''))} | ${cell(where)} | ${time} |`);
}

const totals = [
  `${counts.passed} passed`,
  counts.defect && `${counts.defect} known defects (expected to fail)`,
  counts.failed && `${counts.failed} failed`,
  counts.skipped && `${counts.skipped} skipped`,
].filter(Boolean).join(' · ');

out(
  `### ${counts.failed ? '❌' : '✅'} ${title}: ${totals}\n\n` +
    '| Result | ID | Test | File | Time |\n|---|---|---|---|---|\n' +
    `${rows.join('\n')}\n\n`,
);
