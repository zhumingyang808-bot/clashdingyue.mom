import fs from 'node:fs';
import path from 'node:path';

const prodDir = path.resolve(process.cwd(), 'dist-prod');
const previewDir = path.resolve(process.cwd(), 'dist-preview');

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

const FORBIDDEN_FRONTEND = [
  '未核实',
  '未测试',
  '商业指定顺序',
  '非实测排名',
  '本站尚未独立实测',
  '尚未实测',
  '规则待核实',
  'Answer-First',
  'SEO战略',
  '关键词矩阵',
  '资料库V7.2',
  'Phase 00',
  '项目建设中',
  '规划文章',
  '内部验收',
  '工程版本号',
];

const files = walkHtml(prodDir);
const titles = new Map();
const descs = new Map();
const issues = [];
let indexableCount = 0;
let noindexCount = 0;
let h1Errors = 0;
let forbiddenHits = 0;

for (const file of files) {
  const rel = path.relative(prodDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const is404 = rel === '404.html';

  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  const h1Matches = html.match(/<h1[\s>]/gi) || [];

  const title = titleMatch ? titleMatch[1].trim() : '';
  const desc = descMatch ? descMatch[1].trim() : '';
  const robots = robotsMatch ? robotsMatch[1].toLowerCase() : '';

  if (robots.includes('noindex')) {
    noindexCount++;
    if (!is404) issues.push(`Unexpected noindex in prod: ${rel}`);
  } else {
    indexableCount++;
    if (is404) issues.push(`404.html missing noindex in prod`);
  }

  if (!title) issues.push(`Missing <title>: ${rel}`);
  else {
    if (titles.has(title)) issues.push(`Duplicate <title> "${title}" in ${rel} and ${titles.get(title)}`);
    titles.set(title, rel);
  }

  if (!desc) issues.push(`Missing meta description: ${rel}`);
  else {
    if (descs.has(desc)) issues.push(`Duplicate description in ${rel} and ${descs.get(desc)}`);
    descs.set(desc, rel);
  }

  if (h1Matches.length !== 1) {
    h1Errors++;
    issues.push(`H1 count=${h1Matches.length} in ${rel}`);
  }

  // Strip scripts & styles for visible text forbidden-word scan
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  for (const word of FORBIDDEN_FRONTEND) {
    if (visible.includes(word)) {
      forbiddenHits++;
      issues.push(`Forbidden frontend phrase "${word}" in ${rel}`);
    }
  }
}

// Check preview build has noindex everywhere
let previewNoindexMissing = 0;
if (fs.existsSync(previewDir)) {
  for (const file of walkHtml(previewDir)) {
    const html = fs.readFileSync(file, 'utf8');
    if (!/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) {
      previewNoindexMissing++;
    }
  }
}

const report = {
  totalProdHtml: files.length,
  indexableCount,
  noindexCount,
  duplicateTitles: files.length - titles.size,
  duplicateDescriptions: files.length - descs.size,
  h1Errors,
  forbiddenHits,
  previewNoindexMissing,
  pass: issues.length === 0 && previewNoindexMissing === 0,
  issues,
};

fs.mkdirSync(path.resolve(process.cwd(), 'reports'), { recursive: true });
fs.writeFileSync(path.resolve(process.cwd(), 'reports/audit-seo.json'), JSON.stringify(report, null, 2));
console.log('[audit-seo]', JSON.stringify({ ...report, issuesCount: issues.length }));
if (!report.pass) {
  console.error(issues.slice(0, 20).join('\n'));
  process.exit(1);
}
