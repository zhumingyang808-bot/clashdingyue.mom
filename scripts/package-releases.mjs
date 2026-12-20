import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const releasesDir = path.join(root, 'releases');
const prodDir = path.join(root, 'dist-prod');
const stageRoot = path.join(releasesDir, '_staging');

fs.rmSync(stageRoot, { recursive: true, force: true });
fs.mkdirSync(releasesDir, { recursive: true });
fs.mkdirSync(stageRoot, { recursive: true });

const EXCLUDE_TOP = new Set([
  'node_modules',
  'dist',
  'dist-prod',
  'dist-preview',
  'reports',
  'private',
  'releases',
  '.git',
]);

function copyFiltered(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (src === root && EXCLUDE_TOP.has(entry.name)) continue;
    if (entry.name === 'cache' && src.endsWith(path.join('docs', '.vitepress'))) continue;
    if (entry.name === 'dist' && src.endsWith(path.join('docs', '.vitepress'))) continue;
    if (entry.name.startsWith('.env') || entry.name.endsWith('.log') || entry.name.endsWith('.zip')) continue;

    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyFiltered(s, d);
    else fs.copyFileSync(s, d);
  }
}

function zipDir(sourceDir, outZip) {
  fs.rmSync(outZip, { force: true });
  const psCmd = `Compress-Archive -Path '${sourceDir}\\*' -DestinationPath '${outZip}' -Force`;
  const res = spawnSync('powershell.exe', ['-NoProfile', '-Command', psCmd], { stdio: 'inherit' });
  if (res.status !== 0) {
    throw new Error(`Failed to create zip: ${outZip}`);
  }
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

// 1. GitHub Source Package V1.1 FINAL
const srcStage = path.join(stageRoot, 'github-source');
copyFiltered(root, srcStage);
const githubZip = path.join(releasesDir, 'clashdingyue-mom-github-source-v1.1-final.zip');
zipDir(srcStage, githubZip);

// 2. Apache Static Package V1.1 FINAL
const apacheStage = path.join(stageRoot, 'apache-static');
fs.cpSync(prodDir, apacheStage, { recursive: true });
fs.rmSync(path.join(apacheStage, '_headers'), { force: true });
const apacheZip = path.join(releasesDir, 'clashdingyue-mom-apache-v1.1-final.zip');
zipDir(apacheStage, apacheZip);

// 3. Cloudflare Pages Static Package V1.1 FINAL
const cfStage = path.join(stageRoot, 'cloudflare-pages');
fs.cpSync(prodDir, cfStage, { recursive: true });
fs.rmSync(path.join(cfStage, '.htaccess'), { force: true });
const cfZip = path.join(releasesDir, 'clashdingyue-mom-cloudflare-pages-v1.1-final.zip');
zipDir(cfStage, cfZip);

fs.rmSync(stageRoot, { recursive: true, force: true });

// 4. SHA256SUMS-v1.1.txt
const archives = [githubZip, apacheZip, cfZip];
const lines = archives.map((f) => `${sha256File(f)}  ${path.basename(f)}`);
fs.writeFileSync(path.join(releasesDir, 'SHA256SUMS-v1.1.txt'), `${lines.join('\n')}\n`, 'utf8');

const summary = archives.map((f) => ({
  file: path.relative(root, f).replace(/\\/g, '/'),
  sizeMB: Number((fs.statSync(f).size / (1024 * 1024)).toFixed(2)),
  sha256: sha256File(f),
}));

fs.writeFileSync(path.resolve(root, 'reports/release-packages-v1.1.json'), JSON.stringify(summary, null, 2));
console.log('[package-releases-v1.1]', JSON.stringify(summary, null, 2));
