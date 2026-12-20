import { spawnSync } from 'node:child_process';
import path from 'node:path';

const full = process.argv.includes('--mode=full');
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const fastScripts = [
  'scripts/audit-brands.mjs',
  'scripts/audit-brands-content.mjs',
  'scripts/audit-plans.mjs',
  'scripts/audit-content.mjs',
  'scripts/audit-duplicates.mjs',
  'scripts/audit-keywords.mjs',
  'scripts/audit-seo.mjs',
  'scripts/audit-canonical.mjs',
  'scripts/audit-sitemap.mjs',
  'scripts/audit-schema.mjs',
  'scripts/audit-links.mjs',
  'scripts/audit-affiliate.mjs',
  'scripts/audit-search.mjs',
];

const fullScripts = [
  ...fastScripts,
  'scripts/audit-browser.mjs',
  'scripts/audit-performance.mjs',
];

const list = full ? fullScripts : fastScripts;

for (const script of list) {
  console.log(`\n>>> Running ${script} ...`);
  const res = spawnSync(npxCmd, ['tsx', path.resolve(script)], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    console.error(`FAILED: ${script}`);
    process.exit(res.status ?? 1);
  }
}

console.log(`\n=== ALL ${list.length} AUDITS PASSED ===\n`);
