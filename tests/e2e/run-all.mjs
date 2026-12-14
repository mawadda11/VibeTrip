// Runs every end-to-end suite one after another and prints a short summary.
// Needs the dev server running (npm run dev) and a filled-in .env file.
// Usage: npm run test:e2e        (set E2E_FULL=1 to search all 8 cities x 4 moods)
// Firestore rules must be published first (rules + groups-rules suites test them).
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const suites = [
  'rules.test.mjs',
  'groups-rules.test.mjs',
  'auth.test.mjs',
  'explore.test.mjs',
  'profile.test.mjs',
  'groups.test.mjs',
  'responsive.test.mjs',
  'edge-cases.test.mjs',
];
const summary = [];

for (const suite of suites) {
  console.log(`\n===== ${suite} =====`);
  const result = spawnSync(process.execPath, [join(here, suite)], { stdio: 'inherit' });
  summary.push({ suite, passed: result.status === 0 });
}

console.log('\n===== Summary =====');
for (const { suite, passed } of summary) console.log(`${passed ? 'PASS' : 'FAIL'}  ${suite}`);
process.exitCode = summary.every((item) => item.passed) ? 0 : 1;
