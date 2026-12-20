import { spawnSync } from 'node:child_process';
import path from 'node:path';

const mode = process.argv[2] === 'preview' ? 'preview' : 'prod';
const isProd = mode === 'prod';
const npmCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function run(cmd, args, extraEnv = {}) {
  const res = spawnSync(cmd, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, ...extraEnv },
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

console.log(`\n=== Building clashdingyue.mom (${mode.toUpperCase()}) | PUBLIC_INDEXABLE=${isProd} ===\n`);

run(npmCmd, ['tsx', path.resolve('scripts/generate-brand-pages.mjs')]);
run(npmCmd, ['vitepress', 'build', 'docs'], {
  PUBLIC_INDEXABLE: isProd ? 'true' : 'false',
});
run(npmCmd, ['tsx', path.resolve('scripts/postbuild.mjs'), mode]);
