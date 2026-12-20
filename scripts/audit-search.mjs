import fs from 'node:fs';
import path from 'node:path';

const prodDir = path.resolve(process.cwd(), 'dist-prod');
const pfDir = path.join(prodDir, 'pagefind');
const hasJs = fs.existsSync(path.join(pfDir, 'pagefind.js'));
const hasEntry = fs.existsSync(path.join(pfDir, 'pagefind-entry.json'));

let pagesIndexed = 0;
if (hasEntry) {
  const entry = JSON.parse(fs.readFileSync(path.join(pfDir, 'pagefind-entry.json'), 'utf8'));
  for (const lang of Object.values(entry.languages || {})) {
    pagesIndexed += Number(lang.page_count || 0);
  }
}

const report = {
  pagefindDirExists: fs.existsSync(pfDir),
  hasPagefindJs: hasJs,
  hasEntryJson: hasEntry,
  pagesIndexed,
  pass: hasJs && hasEntry && pagesIndexed >= 100,
};

fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-search.json'), JSON.stringify(report, null, 2));
console.log('[audit-search]', JSON.stringify(report));
if (!report.pass) process.exit(1);
