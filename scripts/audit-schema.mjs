import fs from 'node:fs';
import path from 'node:path';

const prodDir = path.resolve(process.cwd(), 'dist-prod');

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

const files = walkHtml(prodDir);
const errors = [];
let totalSchemas = 0;

for (const file of files) {
  const rel = path.relative(prodDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const matches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (matches.length === 0) {
    errors.push(`Missing JSON-LD in ${rel}`);
    continue;
  }
  for (const m of matches) {
    totalSchemas++;
    try {
      const parsed = JSON.parse(m[1]);
      const raw = JSON.stringify(parsed);
      if (raw.includes('localhost') || raw.includes('127.0.0.1')) {
        errors.push(`Localhost leaked in JSON-LD: ${rel}`);
      }
      if (raw.includes('AggregateRating') || raw.includes('ratingValue')) {
        errors.push(`Fabricated rating found in JSON-LD: ${rel}`);
      }
    } catch (e) {
      errors.push(`Invalid JSON-LD syntax in ${rel}: ${e.message}`);
    }
  }
}

const report = { pagesChecked: files.length, totalSchemas, errorsCount: errors.length, pass: errors.length === 0, errors };
fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-schema.json'), JSON.stringify(report, null, 2));
console.log('[audit-schema]', JSON.stringify({ pagesChecked: files.length, totalSchemas, errorsCount: errors.length, pass: report.pass }));
if (!report.pass) {
  console.error(errors.slice(0, 20).join('\n'));
  process.exit(1);
}
