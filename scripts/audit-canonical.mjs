import fs from 'node:fs';
import path from 'node:path';

const prodDir = path.resolve(process.cwd(), 'dist-prod');
const SITE_ORIGIN = 'https://clashdingyue.mom';

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === 'assets') continue;
      walkHtml(full, list);
    } else if (entry.name.endsWith('.html')) {
      list.push(full);
    }
  }
  return list;
}

function expectedCanonical(rel) {
  if (rel === 'index.html') return `${SITE_ORIGIN}/`;
  if (rel.endsWith('/index.html')) return `${SITE_ORIGIN}/${rel.slice(0, -'index.html'.length)}`;
  return `${SITE_ORIGIN}/${rel}`;
}

const files = walkHtml(prodDir);
const errors = [];
let checked = 0;

for (const file of files) {
  const rel = path.relative(prodDir, file).replace(/\\/g, '/');
  if (rel === '404.html') continue;
  checked++;
  const html = fs.readFileSync(file, 'utf8');
  const matches = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
  const exp = expectedCanonical(rel);
  if (matches.length !== 1) {
    errors.push(`Canonical count=${matches.length} in ${rel}`);
  } else if (matches[0][1] !== exp) {
    errors.push(`Canonical mismatch in ${rel}: got ${matches[0][1]}, expected ${exp}`);
  }
}

const report = { checked, errorsCount: errors.length, pass: errors.length === 0, errors };
fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-canonical.json'), JSON.stringify(report, null, 2));
console.log('[audit-canonical]', JSON.stringify({ checked, errorsCount: errors.length, pass: report.pass }));
if (!report.pass) {
  console.error(errors.slice(0, 20).join('\n'));
  process.exit(1);
}
